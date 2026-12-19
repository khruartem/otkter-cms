# PostgreSQL Schema

Актуальность: main `cfd0252c265c4703a612f697030cccecf7e6930f` (19.12.2026, PR #139). Источник физической реализации — `prisma/schema.prisma` и SQL-миграции вместе. CHECK и partial indexes могут быть определены только в SQL. Документ не утверждает, что все описанные модели уже имеют API.

## 1. Общие принципы

- PostgreSQL используется как основная реляционная СУБД.
- Идентификаторы сущностей имеют тип `UUID` и по умолчанию генерируются PostgreSQL через `gen_random_uuid()`.
- Временные метки хранятся как `TIMESTAMPTZ`; при обмене используются UTC/явный offset. Календарный день события определяется отдельно.
- Имена таблиц и колонок — в `snake_case`.
- Для обязательных полей используется `NOT NULL`.
- Связи между таблицами задаются через `FOREIGN KEY`.
- Для уникальных бизнес-идентификаторов используются `UNIQUE` constraints.

## 2. Owner strategy

Для сущностей, которые могут принадлежать одному из нескольких типов владельцев, используются отдельные nullable foreign keys.

Пример для `photo`:

- `project_id`
- `service_id`
- `person_id`
- `product_id`

Каждый внешний ключ ссылается на соответствующую таблицу. На уровне PostgreSQL используется `CHECK`, гарантирующий, что заполнен ровно один внешний ключ владельца.

```sql
CHECK (
  num_nonnulls(
    project_id,
    service_id,
    person_id,
    product_id
  ) = 1
)
```

### Почему выбран этот подход

- сохраняется ссылочная целостность средствами PostgreSQL;
- допустимые типы владельцев задаются явно;
- не требуется дополнительная техническая сущность;
- схема остаётся простой и прозрачной.

### Почему не `owner_type + owner_id`

Такой подход не позволяет использовать обычный `FOREIGN KEY`, потому что `owner_id` может ссылаться на разные таблицы. Проверку существования владельца пришлось бы переносить в application layer или триггеры.

### Почему не общий supertype

Вариант с общей сущностью вроде `ContentEntity` отклонён: добавляет дополнительный технический уровень модели, усложняет связи и запросы, не решает полностью проблему допустимых типов владельцев. Например, если `Characteristic` может принадлежать только `Project` или `Service`, обычный FK на `ContentEntity` не запретит связать её с `Person`.

### Компромисс

При добавлении нового типа владельца потребуется миграция: добавить nullable FK и обновить CHECK. Это допустимый компромисс ради явной структуры и строгой ссылочной целостности.

## 3. Image strategy

Все изображения хранятся как отдельные записи в таблице `image`. Image представляет физический медиа-объект и не привязан напрямую к конкретному типу сущности. Метаданные: `id`, `storage_key`, `mime_type`, `width`, `height`, `size`, `created_at`.

Другие таблицы ссылаются на image через foreign keys. Например, `project.image_id`, `poster_id`, `preview_id`, `icon_id` имеют собственный смысл и ссылаются на `image.id`.

### Галерея

`Photo` — использование изображения в галерее, а не физическое изображение. Таблица `photo` имеет `image_id` и nullable `sort_order`. `alt` и `caption` пока не реализованы.

### Почему отдельная таблица `image`

- изображения не дублируются между таблицами;
- метаданные файла хранятся централизованно;
- проще управлять заменой и удалением файлов;
- одна модель хранения используется для всех типов изображений;
- можно независимо менять способ формирования публичного URL.

### Почему `storage_key`, а не полный URL

В БД хранится ключ объекта в S3-compatible storage, например `images/<uuid>.webp`. Публичный URL формируется приложением или CDN. Это позволяет менять домен, bucket или CDN без обновления записей в БД.

### Компромисс

Добавляется отдельная таблица и дополнительные foreign keys ради централизованного управления медиа и независимости от storage URL. Используется Yandex Object Storage, один публичный бакет для MVP. API обрабатывает изображения через Sharp, сохраняет WebP в S3, затем метаданные в PostgreSQL. При ошибке записи метаданных выполняется компенсационное удаление из S3. При физическом удалении Image сначала удаляется запись БД, затем файл. Атомарности между системами нет; риск объектов-сирот зафиксирован в техническом долге.

## 4. Publication strategy

Состояние публикации хранится отдельно от признака бизнес-активности:

- `draft` — черновик, может содержать неполные данные;
- `published` — опубликованная сущность, доступная публичному сайту.

Поле `publication_status` имеет PostgreSQL enum `publication_status` и `DEFAULT 'draft'`.

### `is_active` в проекте

`publication_status` отвечает за публикацию проекта. `is_active` — за отображение как действующий/завершённый. `publication_status = published` и `is_active = false` означает опубликованный завершённый проект. У Event отдельного `is_active` больше нет.

### Проверка при публикации

Черновик может содержать неполные данные. Обязательные для публикации поля проверяются на уровне application layer при переходе из `draft` в `published`. NOT NULL используется для структурно обязательных данных. Статус меняется отдельной операцией, не CRUD. Валидатор, операции публикации и запрет удаления published ещё не реализованы.

### Применение

Поле применяется к `project`, `service`, `person`, `product`.

## 5. Delete policy

- `CASCADE` — для зависимых сущностей, не имеющих смысла без владельца;
- `RESTRICT` — если удаление родителя недопустимо при существующих зависимостях;
- `SET NULL` — возможная стратегия для других типов связей, но не для ссылок на Image.

С миграции `20261107205650_restrict_image_deletion` все FK на `image` используют RESTRICT, включая nullable-ссылки. Отвязка изображения допускается независимо от запрета его физического удаления.

| Связь | ON DELETE | Почему |
|---|---|---|
| `project/service/person/product.image_id → image.id` | RESTRICT | Используемое карточочное изображение нельзя удалить |
| `project/service/person/product.(poster_id, preview_id, icon_id) → image.id` | RESTRICT | Сначала необходимо удалить ссылку |
| `service.category_icon_id → image.id` | RESTRICT | Используемая иконка защищена |
| `category.icon_id → image.id` | RESTRICT | Используемая иконка защищена |
| `photo.image_id → image.id` | RESTRICT | Photo требует Image |
| `action.icon_id → image.id` | RESTRICT | Используемая иконка защищена |
| `social_media.icon_id → image.id` | RESTRICT | Используемая иконка защищена |
| `characteristic.icon_id → image.id` | RESTRICT | Используемая иконка защищена |
| `media_mention.image_id → image.id` | RESTRICT | MediaMention требует Image |
| `cta.icon_id → image.id` | RESTRICT | Используемая иконка защищена |
| `photo.(project_id, service_id, person_id, product_id) → root.id` | CASCADE | Фото принадлежит владельцу |
| `action.(project_id, service_id, product_id) → root.id` | CASCADE | Action принадлежит владельцу |
| `characteristic.(project_id, service_id) → root.id` | CASCADE | Характеристика принадлежит владельцу |
| `social_media.person_id → person.id` | CASCADE | SocialMedia зависит от Person |
| `cta.service_id → service.id` | CASCADE | CTA зависит от Service |
| `event.project_id → project.id` | CASCADE | Event зависит от Project |
| `product_characteristic_list.product_id → product.id` | CASCADE | Список зависит от Product |
| `product_characteristic.characteristic_list_id → product_characteristic_list.id` | CASCADE | Элемент зависит от списка |
| все FK в `*_category` | CASCADE | Join-row зависит от обоих участников |
| все FK в `*_media_mention` | CASCADE | Join-row зависит от обоих участников |
| `project_person.project_id → project.id` | CASCADE | Участие зависит от проекта |
| `project_person.person_id → person.id` | CASCADE | Участие зависит от персоны |
| `service_person.service_id → service.id` | CASCADE | Участие зависит от услуги |
| `service_person.person_id → person.id` | CASCADE | Участие зависит от персоны |

## 6. Index strategy

Индексы создаются исходя из реальных сценариев чтения, соединения и удаления данных.

- `PRIMARY KEY` и `UNIQUE` автоматически создают индексы;
- дополнительные индексы для таких колонок не создаются без отдельного основания;
- PostgreSQL не создаёт индекс автоматически для `FOREIGN KEY`;
- наличие FK само по себе не является достаточной причиной для создания индекса;
- FK индексируется исходя из сценариев чтения, JOIN, удаления и ожидаемого объёма данных;
- для polymorphic owner columns допускаются partial indexes с условием `IS NOT NULL`;
- для составных PK учитывается порядок колонок;
- индексы по boolean-полям не создаются без подтверждённого сценария;
- сложные и partial indexes добавляются под конкретные запросы и проверяются через `EXPLAIN ANALYZE`.

Существующие отдельные индексы владельцев Photo/SocialMedia сохранены в миграциях наряду с составными UNIQUE; необходимость их оптимизации оценивается по запросам, не предполагается автоматически.

## 7. UUID generation strategy

UUID генерируется PostgreSQL с использованием `gen_random_uuid()`.

```sql
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
```

## 8. Timestamp strategy

- `created_at` устанавливается при создании записи;
- `updated_at` устанавливается при создании записи и обновляется application layer (Prisma `@updatedAt`) при каждом изменении сущности.

```sql
created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
```

## 9. Integrity strategy

### PostgreSQL

На уровне БД гарантируются первичные/внешние ключи, уникальность бизнес-идентификаторов, допустимые значения ограниченных полей, ровно один владелец polymorphic owned entities, уникальность пары идентификаторов в join-таблицах с составным PK (категории и упоминания в СМИ), корректное каскадное удаление и запрет удаления используемых Image. Сортируемые позиции — NULL либо целое число >= 1. Уникальность позиций действует в областях, перечисленных в разделе 12. `project_person` и `service_person` имеют собственный UUID и не имеют UNIQUE на паре владельца и персоны; общее правило о запрете повторяющихся join-строк к ним не применяется.

### Application layer

Проверяются полнота данных при переходе `draft → published`, наличие обязательных изображений, минимум одной категории у Project/Person/Product, наличие category_icon_id у Service и остальные требования матрицы публикации. Непрерывность порядка и атомарность операций сортировки обеспечиваются OrderingService, а не CHECK или UNIQUE. Бизнес-правила публикации пока не реализованы.

## 10. Статусы

### Статусы для публикации `publication_status`

```sql
CREATE TYPE publication_status AS ENUM ('draft', 'published');
```

### Статусы для действий `action_type`

```sql
CREATE TYPE action_type AS ENUM ('primary', 'secondary');
```

## 11. Список Таблиц

### Таблица `project`

#### Назначение

Хранит информацию по проектам.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| slug | TEXT | Нет | UNIQUE | Уникальный slug |
| title | TEXT | Нет |  | Заголовок |
| short_description | TEXT | Да |  | Короткое описание |
| description | TEXT | Да |  | Основное описание |
| sort_order | INTEGER | Да | UNIQUE, CHECK >= 1 | Порядок |
| image_id | UUID | Да | UNIQUE, FK → image.id | Картинка карточки |
| poster_id | UUID | Да | UNIQUE, FK → image.id | Постер |
| preview_id | UUID | Да | UNIQUE, FK → image.id | Превью |
| icon_id | UUID | Да | UNIQUE, FK → image.id | Иконка |
| is_main | BOOLEAN | Нет | DEFAULT false | Отображение в секции проектов главной страницы |
| is_active | BOOLEAN | Нет | DEFAULT true | true — действующий, false — завершён |
| category_is_attention | BOOLEAN | Нет | DEFAULT false | Специальное отображение блока категорий |
| created_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата создания |
| updated_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата изменения |
| publication_status | publication_status | Нет | DEFAULT 'draft' | Состояние публикации |

#### Связи

```text
project.image 0..1 ↔ 0..1 image
project.poster 0..1 ↔ 0..1 image
project.preview 0..1 ↔ 0..1 image
project.icon 0..1 ↔ 0..1 image
```

#### Ограничения

- `slug` уникален.
- `image_id` уникален в пределах этой таблицы и роли.
- `poster_id` уникален в пределах этой таблицы и роли.
- `preview_id` уникален в пределах этой таблицы и роли.
- `icon_id` уникален в пределах этой таблицы и роли.
- `CHECK (sort_order >= 1)`; NULL допускается.
- `publication_status` принимает только `draft` или `published`.
- `sort_order` уникален в пределах таблицы.
- `is_main` и `category_is_attention` по умолчанию false, `is_active` — true.

#### Индексы

- уникальный индекс по `slug`;
- уникальный индекс по `sort_order`;
- уникальный индекс по `image_id`;
- уникальный индекс по `poster_id`;
- уникальный индекс по `preview_id`;
- уникальный индекс по `icon_id`;

---

### Таблица `service`

#### Назначение

Хранит информацию по услугам.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| slug | TEXT | Нет | UNIQUE | Уникальный slug |
| title | TEXT | Нет |  | Заголовок |
| short_description | TEXT | Да |  | Короткое описание |
| description | TEXT | Да |  | Основное описание |
| sort_order | INTEGER | Да | UNIQUE, CHECK >= 1 | Порядок |
| image_id | UUID | Да | UNIQUE, FK → image.id | Картинка карточки |
| poster_id | UUID | Да | UNIQUE, FK → image.id | Постер |
| preview_id | UUID | Да | UNIQUE, FK → image.id | Превью |
| icon_id | UUID | Да | UNIQUE, FK → image.id | Иконка |
| category_icon_id | UUID | Да | UNIQUE, FK → image.id | Иконка категории |
| created_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата создания |
| updated_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата изменения |
| publication_status | publication_status | Нет | DEFAULT 'draft' | Состояние публикации |

#### Связи

```text
service.image 0..1 ↔ 0..1 image
service.poster 0..1 ↔ 0..1 image
service.preview 0..1 ↔ 0..1 image
service.icon 0..1 ↔ 0..1 image
service.category_icon 0..1 ↔ 0..1 image
```

#### Ограничения

- `slug` уникален.
- `image_id` уникален в пределах этой таблицы и роли.
- `poster_id` уникален в пределах этой таблицы и роли.
- `preview_id` уникален в пределах этой таблицы и роли.
- `icon_id` уникален в пределах этой таблицы и роли.
- `category_icon_id` уникален в пределах этой таблицы и роли.
- `CHECK (sort_order >= 1)`; NULL допускается.
- `publication_status` принимает только `draft` или `published`.
- `sort_order` уникален в пределах таблицы. `Service.sortOrder Int? @unique` в Prisma. Индекс добавлен миграцией `20261205112427_unique_service_sort_order`; CHECK `service_sort_order_positive_check` уже существовал с 25.11.2026.

#### Индексы

- уникальный индекс по `slug`;
- уникальный индекс `service_sort_order_key` по `sort_order`;
- уникальный индекс по `image_id`;
- уникальный индекс по `poster_id`;
- уникальный индекс по `preview_id`;
- уникальный индекс по `icon_id`;
- уникальный индекс по `category_icon_id`;

---

### Таблица `person`

#### Назначение

Хранит информацию по персонам.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| slug | TEXT | Нет | UNIQUE | Уникальный slug |
| title | TEXT | Нет |  | Заголовок |
| short_description | TEXT | Да |  | Короткое описание |
| description | TEXT | Да |  | Основное описание |
| sort_order | INTEGER | Да | UNIQUE, CHECK >= 1 | Порядок |
| image_id | UUID | Да | UNIQUE, FK → image.id | Картинка карточки |
| poster_id | UUID | Да | UNIQUE, FK → image.id | Постер |
| preview_id | UUID | Да | UNIQUE, FK → image.id | Превью |
| icon_id | UUID | Да | UNIQUE, FK → image.id | Иконка |
| created_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата создания |
| updated_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата изменения |
| publication_status | publication_status | Нет | DEFAULT 'draft' | Состояние публикации |

#### Связи

```text
person.image 0..1 ↔ 0..1 image
person.poster 0..1 ↔ 0..1 image
person.preview 0..1 ↔ 0..1 image
person.icon 0..1 ↔ 0..1 image
```

#### Ограничения

- `slug` уникален.
- `image_id` уникален в пределах этой таблицы и роли.
- `poster_id` уникален в пределах этой таблицы и роли.
- `preview_id` уникален в пределах этой таблицы и роли.
- `icon_id` уникален в пределах этой таблицы и роли.
- `CHECK (sort_order >= 1)`; NULL допускается.
- `publication_status` принимает только `draft` или `published`.
- `sort_order` уникален в пределах таблицы.

#### Индексы

- уникальный индекс по `slug`;
- уникальный индекс по `sort_order`;
- уникальный индекс по `image_id`;
- уникальный индекс по `poster_id`;
- уникальный индекс по `preview_id`;
- уникальный индекс по `icon_id`;

---

### Таблица `product`

#### Назначение

Хранит информацию по товарам (мерч).

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| slug | TEXT | Нет | UNIQUE | Уникальный slug |
| title | TEXT | Нет |  | Заголовок |
| short_description | TEXT | Да |  | Короткое описание |
| description | TEXT | Да |  | Основное описание |
| price | NUMERIC(10,2) | Да | CHECK >= 0 | Цена |
| sort_order | INTEGER | Да | UNIQUE, CHECK >= 1 | Порядок |
| image_id | UUID | Да | UNIQUE, FK → image.id | Картинка карточки |
| poster_id | UUID | Да | UNIQUE, FK → image.id | Постер |
| preview_id | UUID | Да | UNIQUE, FK → image.id | Превью |
| icon_id | UUID | Да | UNIQUE, FK → image.id | Иконка |
| requires_characteristics | BOOLEAN | Нет | DEFAULT false | Требуется непустой список характеристик |
| is_available | BOOLEAN | Нет | DEFAULT true | Доступность для покупки |
| created_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата создания |
| updated_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата изменения |
| publication_status | publication_status | Нет | DEFAULT 'draft' | Состояние публикации |

#### Связи

```text
product.image 0..1 ↔ 0..1 image
product.poster 0..1 ↔ 0..1 image
product.preview 0..1 ↔ 0..1 image
product.icon 0..1 ↔ 0..1 image
```

#### Ограничения

- `slug` уникален.
- `image_id` уникален в пределах этой таблицы и роли.
- `poster_id` уникален в пределах этой таблицы и роли.
- `preview_id` уникален в пределах этой таблицы и роли.
- `icon_id` уникален в пределах этой таблицы и роли.
- `CHECK (sort_order >= 1)`; NULL допускается.
- `publication_status` принимает только `draft` или `published`.
- `sort_order` уникален в пределах таблицы (Product.sortOrder Int? @unique); миграция `20261209112608_unique_product_sort_order`. CHECK уже существовал.
- `CHECK (price >= 0)`; NULL допускается для черновика.
- `is_available` по умолчанию true, `requires_characteristics` — false.

#### Индексы

- уникальный индекс по `slug`;
- уникальный индекс `product_sort_order_key` по `sort_order`;
- уникальный индекс по `image_id`;
- уникальный индекс по `poster_id`;
- уникальный индекс по `preview_id`;
- уникальный индекс по `icon_id`;

---

### Таблица `category`

#### Назначение

Хранит информацию по категориям.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| icon_id | UUID | Да | FK → image.id | Иконка |
| text | TEXT | Нет |  | Заголовок |

#### Связи

```text
category.icon 0..1 → 1 image
```

#### Ограничения

Нет дополнительных ограничений.

#### Индексы

Нет дополнительных индексов (кроме автоматически создаваемых PK/UNIQUE).

---

### Таблица `project_category`

#### Назначение

Хранит информацию о связи project с категориями.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| project_id | UUID | Нет | FK → project.id | Ссылка на project |
| category_id | UUID | Нет | FK → category.id | Ссылка на category |

#### Связи

```text
project_category 1 ─── 1 project
project_category 1 ─── 1 category
```

#### Ограничения

- `PRIMARY KEY (project_id, category_id)`

#### Индексы

- `CREATE INDEX idx_project_category_category_id ON project_category (category_id);`

---

### Таблица `person_category`

#### Назначение

Хранит информацию о связи person с категориями.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| person_id | UUID | Нет | FK → person.id | Ссылка на person |
| category_id | UUID | Нет | FK → category.id | Ссылка на category |

#### Связи

```text
person_category 1 ─── 1 person
person_category 1 ─── 1 category
```

#### Ограничения

- `PRIMARY KEY (person_id, category_id)`

#### Индексы

- `CREATE INDEX idx_person_category_category_id ON person_category (category_id);`

---

### Таблица `product_category`

#### Назначение

Хранит информацию о связи product с категориями.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| product_id | UUID | Нет | FK → product.id | Ссылка на product |
| category_id | UUID | Нет | FK → category.id | Ссылка на category |

#### Связи

```text
product_category 1 ─── 1 product
product_category 1 ─── 1 category
```

#### Ограничения

- `PRIMARY KEY (product_id, category_id)`

#### Индексы

- `CREATE INDEX idx_product_category_category_id ON product_category (category_id);`

---

### Таблица `photo`

#### Назначение

Хранит информацию по фотографиям.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| project_id | UUID | Да | FK → project.id | Ссылка на project |
| service_id | UUID | Да | FK → service.id | Ссылка на service |
| person_id | UUID | Да | FK → person.id | Ссылка на person |
| product_id | UUID | Да | FK → product.id | Ссылка на product |
| image_id | UUID | Нет | FK → image.id | Ссылка на изображение |
| sort_order | INTEGER | Да | CHECK >= 1 | Порядок |

#### Связи

```text
photo.project_id 0..1 → 1 project
photo.service_id 0..1 → 1 service
photo.person_id 0..1 → 1 person
photo.product_id 0..1 → 1 product
photo.image 1 → 1 image
```

#### Ограничения

- `CHECK (num_nonnulls(project_id, service_id, person_id, product_id) = 1)` — ровно один владелец.
- `CHECK (sort_order >= 1)`; NULL допускается.
- `UNIQUE (project_id, sort_order)` (`photo_project_sort_order_key`)
- `UNIQUE (service_id, sort_order)` (`photo_service_sort_order_key`)
- `UNIQUE (person_id, sort_order)` (`photo_person_sort_order_key`)
- `UNIQUE (product_id, sort_order)` (`photo_product_sort_order_key`)

#### Индексы

- `CREATE INDEX idx_photo_project_id ON photo (project_id) WHERE project_id IS NOT NULL;`
- `CREATE INDEX idx_photo_service_id ON photo (service_id) WHERE service_id IS NOT NULL;`
- `CREATE INDEX idx_photo_person_id ON photo (person_id) WHERE person_id IS NOT NULL;`
- `CREATE INDEX idx_photo_product_id ON photo (product_id) WHERE product_id IS NOT NULL;`
- `CREATE INDEX idx_photo_image_id ON photo (image_id);`
- уникальный индекс `photo_project_sort_order_key`
- уникальный индекс `photo_service_sort_order_key`
- уникальный индекс `photo_person_sort_order_key`
- уникальный индекс `photo_product_sort_order_key`

---

### Таблица `action`

#### Назначение

Хранит информацию по действиям.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| project_id | UUID | Да | FK → project.id | Ссылка на project |
| service_id | UUID | Да | FK → service.id | Ссылка на service |
| product_id | UUID | Да | FK → product.id | Ссылка на product |
| icon_id | UUID | Да | FK → image.id | Ссылка на image |
| url | TEXT | Нет |  | Ссылка |
| text | TEXT | Нет |  | Лейбл |
| type | action_type | Нет | primary / secondary | Тип действия |

#### Связи

```text
action.project_id 0..1 → 1 project
action.service_id 0..1 → 1 service
action.product_id 0..1 → 1 product
action.icon 0..1 → 1 image
```

#### Ограничения

- `CHECK (num_nonnulls(project_id, service_id, product_id) = 1)` — ровно один владелец.

#### Индексы

- `CREATE INDEX idx_action_project_id ON action (project_id) WHERE project_id IS NOT NULL;`
- `CREATE INDEX idx_action_service_id ON action (service_id) WHERE service_id IS NOT NULL;`
- `CREATE INDEX idx_action_product_id ON action (product_id) WHERE product_id IS NOT NULL;`

---

### Таблица `social_media`

#### Назначение

Хранит информацию по социальным сетям.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| person_id | UUID | Нет | FK → person.id | Ссылка на person |
| icon_id | UUID | Да | FK → image.id | Ссылка на image |
| url | TEXT | Нет |  | Ссылка на ресурс |
| text | TEXT | Нет |  | Текст |
| sort_order | INTEGER | Да | CHECK >= 1 | Порядок |

#### Связи

```text
social_media 1 ─── 1 person
social_media.icon 0..1 → 1 image
```

#### Ограничения

- `UNIQUE (person_id, sort_order)` (`social_media_person_sort_order_key`)
- `CHECK (sort_order >= 1)`; NULL допускается.

#### Индексы

- `CREATE INDEX idx_social_media_person_id ON social_media (person_id);`
- уникальный индекс `social_media_person_sort_order_key`

---

### Таблица `characteristic`

#### Назначение

Хранит информацию по характеристикам.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| project_id | UUID | Да | FK → project.id | Ссылка на project |
| service_id | UUID | Да | FK → service.id | Ссылка на service |
| icon_id | UUID | Да | FK → image.id | Ссылка на image |
| title | TEXT | Нет |  | Заголовок |
| value | TEXT[] | Нет |  | Значения |

#### Связи

```text
characteristic.project_id 0..1 → 1 project
characteristic.service_id 0..1 → 1 service
characteristic.icon 0..1 → 1 image
```

#### Ограничения

- `CHECK (num_nonnulls(project_id, service_id) = 1)` — ровно один владелец.

#### Индексы

- `CREATE INDEX idx_characteristic_project_id ON characteristic (project_id) WHERE project_id IS NOT NULL;`
- `CREATE INDEX idx_characteristic_service_id ON characteristic (service_id) WHERE service_id IS NOT NULL;`

---

### Таблица `media_mention`

#### Назначение

Хранит информацию по упоминаниям в СМИ.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| image_id | UUID | Нет | FK → image.id | Изображение СМИ |
| title | TEXT | Нет |  | Название СМИ |
| text | TEXT | Нет |  | Заголовок статьи |
| url | TEXT | Нет |  | Ссылка на материал |

#### Связи

```text
media_mention.image 1 → 1 image
```

#### Ограничения

Нет дополнительных ограничений.

#### Индексы

- `CREATE INDEX idx_media_mention_image_id ON media_mention (image_id);`

---

### Таблица `project_media_mention`

#### Назначение

Хранит связи упоминаний в СМИ и project.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| project_id | UUID | Нет | FK → project.id | Ссылка на project |
| media_mention_id | UUID | Нет | FK → media_mention.id | Ссылка на media_mention |

#### Связи

```text
project_media_mention 1 ─── 1 project
project_media_mention 1 ─── 1 media_mention
```

#### Ограничения

- `PRIMARY KEY (project_id, media_mention_id)`

#### Индексы

- `CREATE INDEX idx_project_media_mention_media_mention_id ON project_media_mention (media_mention_id);`

---

### Таблица `person_media_mention`

#### Назначение

Хранит связи упоминаний в СМИ и person.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| person_id | UUID | Нет | FK → person.id | Ссылка на person |
| media_mention_id | UUID | Нет | FK → media_mention.id | Ссылка на media_mention |

#### Связи

```text
person_media_mention 1 ─── 1 person
person_media_mention 1 ─── 1 media_mention
```

#### Ограничения

- `PRIMARY KEY (person_id, media_mention_id)`

#### Индексы

- `CREATE INDEX idx_person_media_mention_media_mention_id ON person_media_mention (media_mention_id);`

---

### Таблица `event`

#### Назначение

Хранит информацию по однодневным событиям.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| project_id | UUID | Нет | FK → project.id | Ссылка на project |
| place | TEXT | Нет |  | Место проведения |
| date_time | TIMESTAMPTZ | Нет |  | Дата и время |
| label | TEXT | Да |  | Подпись |

#### Связи

```text
event 1 ─── 1 project
```

#### Ограничения

- Колонка `is_active` удалена миграцией `20261119203515_remove_event_is_active`. Состояние вычисляется по календарной дате; часовой пояс предстоит уточнить.

#### Индексы

- `CREATE INDEX idx_event_project_id ON event (project_id);`

---

### Таблица `cta`

#### Назначение

Хранит информацию по CTA.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| service_id | UUID | Нет | UNIQUE, FK → service.id | Ссылка на service |
| icon_id | UUID | Да | FK → image.id | Ссылка на image |
| text | TEXT | Да |  | Подпись |

#### Связи

```text
cta.service_id 1 → 1 service
cta.icon_id 0..1 → 1 image
```

#### Ограничения

- `UNIQUE (service_id)`

#### Индексы

Нет дополнительных индексов (кроме автоматически создаваемых PK/UNIQUE).

---

### Таблица `project_person`

#### Назначение

Хранит информацию по связи project с персонами.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| project_id | UUID | Нет | FK → project.id | Ссылка на project |
| person_id | UUID | Нет | FK → person.id | Ссылка на person |
| role | TEXT | Да |  | Роль |
| extra | TEXT | Да |  | Пояснение |

#### Связи

```text
project_person 1 ─── 1 project
project_person 1 ─── 1 person
```

#### Ограничения

- Нет UNIQUE на паре владельца и персоны; каждая запись участия имеет собственный UUID.

#### Индексы

- `CREATE INDEX idx_project_person_project_id ON project_person (project_id);`
- `CREATE INDEX idx_project_person_person_id ON project_person (person_id);`

---

### Таблица `service_person`

#### Назначение

Хранит информацию по связи service с персонами.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| service_id | UUID | Нет | FK → service.id | Ссылка на service |
| person_id | UUID | Нет | FK → person.id | Ссылка на person |
| role | TEXT | Да |  | Роль |
| extra | TEXT | Да |  | Пояснение |

#### Связи

```text
service_person 1 ─── 1 service
service_person 1 ─── 1 person
```

#### Ограничения

- Нет UNIQUE на паре владельца и персоны; каждая запись участия имеет собственный UUID.

#### Индексы

- `CREATE INDEX idx_service_person_service_id ON service_person (service_id);`
- `CREATE INDEX idx_service_person_person_id ON service_person (person_id);`

---

### Таблица `product_characteristic_list`

#### Назначение

Хранит информацию по списку характеристик товара.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| product_id | UUID | Нет | FK → product.id | Ссылка на product |
| title | TEXT | Да |  | Заголовок |

#### Связи

```text
product_characteristic_list 1 ─── 1 product
```

#### Ограничения

Нет дополнительных ограничений.

#### Индексы

- `CREATE INDEX idx_product_characteristic_list_product_id ON product_characteristic_list (product_id);`

---

### Таблица `product_characteristic`

#### Назначение

Хранит информацию по характеристикам товара.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| characteristic_list_id | UUID | Нет | FK → product_characteristic_list.id | Ссылка на product_characteristic_list |
| color | TEXT | Да |  | Цвет |
| text | TEXT | Да |  | Пояснение |

#### Связи

```text
product_characteristic 1 ─── 1 product_characteristic_list
```

#### Ограничения

- `CHECK (num_nonnulls(color, text) >= 1)` — именованное ограничение `product_characteristic_at_least_one_attribute` из init; не добавлялось повторно. Оно гарантирует хотя бы один не-NULL атрибут, но не формат HEX/непробельность текста (API/service). Обе вложенные таблицы не имеют sort_order.

#### Индексы

- `CREATE INDEX idx_product_characteristic_characteristic_list_id ON product_characteristic (characteristic_list_id);`

---

### Таблица `image`

#### Назначение

Хранит метаданные изображений, размещённых в объектном хранилище.

#### Поля

| Поле | Тип | NULL | Ограничения | Описание |
|---|---|---:|---|---|
| id | UUID | Нет | PK DEFAULT gen_random_uuid() | Идентификатор |
| storage_key | TEXT | Нет | UNIQUE | Ключ хранилища |
| mime_type | TEXT | Да |  | MIME-тип |
| width | INTEGER | Да |  | Ширина |
| height | INTEGER | Да |  | Высота |
| size | BIGINT | Да |  | Размер в байтах |
| created_at | TIMESTAMPTZ | Нет | DEFAULT now() | Дата создания |

#### Связи

```text
Обратные связи со всеми использующими Image моделями; см. ER Model.
```

#### Ограничения

- `storage_key` уникален. Все входящие FK используют RESTRICT.

#### Индексы

- уникальный индекс по `storage_key`;

---

## 12. Сортировка и границы ответственности

| Модель | Область | CHECK >= 1 | UNIQUE позиции | OrderingService |
|---|---|---|---|---|
| Project | Все проекты | Есть | Глобальный | Реализован |
| Person | Все персоны | Есть | Глобальный | Реализован |
| Service | Все услуги | Есть | Глобальный | Реализован |
| Product | Все товары | Есть | Глобальный | Реализован |
| Photo | Один владелец | Есть | Четыре составных индекса | План |
| SocialMedia | Одна персона | Есть | `(person_id, sort_order)` | План |

Все шесть `sort_order` nullable. CHECK добавлен миграцией `20261125123742_add_photo_sort_order_and_constraints`. PostgreSQL допускает NULL в CHECK и несколько NULL в обычном UNIQUE; отдельный partial unique index не требуется ради одного только NULL. Уникальность Project, Person, Service и Product добавлена отдельными миграциями (для Service — `20261205112427_unique_service_sort_order`, для Product — `20261209112608_unique_product_sort_order`); SocialMedia — `20261124122754_add_social_media_sort_order`; Photo — `20261125123742_add_photo_sort_order_and_constraints`.

Непрерывность 1..N обеспечивается application layer, не UNIQUE/CHECK. OrderingService использует транзакционный advisory lock по области, временный сброс позиций в NULL и последовательное назначение. Перестановка принимает точный набор упорядоченных UUID; включение и исключение — отдельные операции. Удаление упорядоченной сущности и пересчёт позиций выполняются в одной транзакции. Project/Person/Service/Product не принимают sortOrder в обычных входных DTO. Service использует `ServiceOrderingAdapter` с `lockKey = 'services'`. Product использует ProductOrderingAdapter с lockKey = 'products'. В Photo/SocialMedia прямое назначение пока остаётся до локальной интеграции.

Миграции Service и Product добавляют только индекс (повторный CHECK не требуется):

```sql
CREATE UNIQUE INDEX "service_sort_order_key" ON "service"("sort_order");
CREATE UNIQUE INDEX "product_sort_order_key" ON "product"("sort_order");
```

При применении миграции существующие ненулевые значения должны быть уникальны; наличие нескольких NULL не мешает созданию индекса. Применение миграции и генерация Prisma Client подтверждены пользователем. Ручные сценарии подтвердили глобальный порядок Service/Product и независимость доменов при последовательных операциях; конкурентность/rollback проверяются отдельно на этапе QA.

Схема авторизации ещё не разработана; будущие модели пользователей и сессий не включены в физическую схему.
