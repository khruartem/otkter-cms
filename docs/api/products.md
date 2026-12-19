# Products API — реализованный REST-контракт

Сверено 19.12.2026 с main `cfd0252c265c4703a612f697030cccecf7e6930f` (PR #130–139). Пути относительно base URL NestJS (глобальный префикс не настроен). Это административный API текущего этапа, не published-only API. Auth и PublicationModule ещё отсутствуют. См. [бизнес-правила](../domain/06-business-rules.md), [физическую схему](../architecture/09-postgresql-schema.md) и [ручные сценарии](../testing/products-manual.md).

## Маршруты

| Метод | Путь | Body | Успешный ответ |
|---|---|---|---|
| GET | /products | — | 200, ResponseProductDto[] |
| GET | /products/:id | — | 200, ResponseProductDto |
| POST | /products | CreateProductDto | 201, ResponseProductDto |
| PATCH | /products/:id | UpdateProductDto | 200, ResponseProductDto |
| DELETE | /products/:id | — | 204, без тела |
| PUT | /products/order | ReorderDto | 204, без тела |
| PUT | /products/:id/order | InsertIntoOrderDto | 204, без тела |
| DELETE | /products/:id/order | — | 204, без тела |
| POST | /products/:id/categories | AssignCategoryDto | 201, ProductCategory |
| DELETE | /products/:id/categories/:categoryId | — | 204, без тела |
| POST | /products/:id/photos | CreatePhotoDto | 201, ResponsePhotoDto |
| DELETE | /photos/:id | — | 204, без тела |
| POST | /products/:id/characteristic-lists | CreateProductCharacteristicListDto | 201, ResponseProductCharacteristicListDto |
| PATCH | /product-characteristic-lists/:id | UpdateProductCharacteristicListDto | 200, ResponseProductCharacteristicListDto |
| DELETE | /product-characteristic-lists/:id | — | 204, без тела |
| POST | /product-characteristic-lists/:id/characteristics | CreateProductCharacteristicDto | 201, ResponseProductCharacteristicDto |
| PATCH | /product-characteristics/:id | UpdateProductCharacteristicDto | 200, ResponseProductCharacteristicDto |
| DELETE | /product-characteristics/:id | — | 204, без тела |

UUID path-параметры проходят ParseUUIDPipe. Глобальный ValidationPipe: whitelist и forbidNonWhitelisted. Неизвестные поля отклоняются. Нет отдельных GET списков/элементов характеристик; чтение вложено в Product. Нет endpoints публикации/публичной выборки, изменения владельца, сортировки списков и характеристик или Action. Фото обслуживает PhotosModule.

## Товар: входной контракт

| JSON-поле | Тип и ограничения | POST | PATCH |
|---|---|---|---|
| slug | непустая строка, UNIQUE в Product | обязательно | опционально, null запрещён |
| title | непустая строка | обязательно | опционально, null запрещён |
| shortDescription | string или null | опционально | опционально, null очищает |
| description | string или null | опционально | опционально, null очищает |
| price | string или null, формат ниже | опционально | опционально, null очищает |
| imageId | UUID или null | опционально | опционально, null очищает |
| posterId | UUID или null | опционально | опционально, null очищает |
| previewId | UUID или null | опционально | опционально, null очищает |
| iconId | UUID или null | опционально | опционально, null очищает |
| requiresCharacteristics | boolean | опционально, default false | опционально, null запрещён |
| isAvailable | boolean | опционально, default true | опционально, null запрещён |

UpdateProductDto использует PartialType(CreateProductDto, { skipNullProperties: false }). IsOptional пропускает null для nullable полей; ValidateIf(value !== undefined) + IsBoolean не пропускает null для флагов. Отсутствие поля при PATCH означает сохранение. Формат/trim slug дополнительно не проверяются. id, sortOrder, publicationStatus, timestamps, категории, фото и вложенные характеристики не входят в CRUD DTO. Новая запись draft, sortOrder null.

### Цена

Prisma Decimal(10,2) соответствует NUMERIC(10,2); минимум 0, максимум 99999999.99. Вход — JSON-строка, соответствует выражению `/^\d{1,8}(?:\.\d{1,2})?$/`. Разрешены "0", "123", "123.4", "123.45", "001.20", null. Не допускаются JSON-число, отрицательное значение, запятая, экспонента, обычные пробелы, ведущий +, более 8 цифр до точки или более 2 после, точка без дробной части. Никакого округления невалидной точности на входе. Клиентская маска допустима для UX, но серверная проверка обязательна. Mapper сериализует через price?.toFixed(2) ?? null; цена "123.4" возвращается "123.40". Не преобразовывать денежную сумму в JS number без необходимости.

Пример:

```json
{"slug":"merch-example","title":"Футболка","price":"1200.50","isAvailable":true,"requiresCharacteristics":true}
```

### Ответ товара

| Поле | JSON-тип |
|---|---|
| id, slug, title | string, id UUID |
| shortDescription, description | string или null |
| price | string с двумя знаками после точки или null |
| sortOrder | integer или null |
| image, poster, preview, icon | ResponseImageDto или null |
| categories | ResponseCategoryDto[] |
| photos | ResponsePhotoDto[] |
| characteristicLists | ResponseProductCharacteristicListDto[] |
| requiresCharacteristics, isAvailable | boolean |
| createdAt, updatedAt | ISO-строка даты/времени (Date в TS) |
| publicationStatus | draft или published |

Пример минимального ответа (условные UUID/даты):

```json
{
  "id":"10000000-0000-4000-8000-000000000001",
  "slug":"merch-example",
  "title":"Футболка",
  "shortDescription":null,
  "description":null,
  "sortOrder":null,
  "price":"1200.50",
  "image":null,"poster":null,"preview":null,"icon":null,
  "categories":[],"photos":[],
  "requiresCharacteristics":true,"characteristicLists":[],
  "isAvailable":true,
  "createdAt":"2026-12-19T09:00:00.000Z",
  "updatedAt":"2026-12-19T09:00:00.000Z",
  "publicationStatus":"draft"
}
```

ProductDetails включает четыре Image, Category с image, Photo с image, characteristicLists с characteristics. Mapper явно перечисляет поля; внешние ключи media и join-таблиц в Product-ответе не возвращаются. Фото orderBy sortOrder ASC, id ASC. Для характеристик и списка явного orderBy нет, порядок не обещан.

## Изображения

Четыре независимых nullable ссылки на Image. Image должен существовать; каждая роль имеет собственный UNIQUE в таблице Product, поэтому одна Image не может быть назначена в той же роли двум Product. Та же Image может использоваться в другой роли или другом домене. FK RESTRICT защищает используемое изображение; снятие ссылки, удаление Product или Photo не удаляет Image/S3. Для несуществующего Image scalar FK даёт P2003 → 400. Конфликт уникальности предназначен для 409; текущий риск P2002 описан ниже.

## Глобальная сортировка

GET /products: ordered первым по sortOrder ASC; null после ненулевых, далее createdAt ASC, id ASC. Область — все Product, lockKey products; позиции 1..N. PUT /products/order принимает `{"ids":["uuid1","uuid2"]}`, точный набор уже упорядоченных ID без повторов. Пустой массив допустим, если ordered set пуст. PUT /products/:id/order принимает `{"position":1}` (целое 1..N+1); только запись с null. DELETE /products/:id/order исключает из сортировки и пересчитывает остальные. DELETE /products/:id физически удаляет через callback в транзакции и пересчитывает ordered. Занятый/уже исключённый — 409, отсутствующий — 404, дубликаты/неполный или чужой набор, неверная позиция — 400. Отдельные области других root не затрагиваются. Конкурентные операции и rollback требуют отдельной QA.

## Категории

POST /products/:id/categories: `{"categoryId":"uuid"}`. Общий AssignCategoryDto в Categories (IsUUID + IsNotEmpty), аналогичный Projects/Persons; ответ 201 — ORM-модель связи `{"productId":"uuid","categoryId":"uuid"}`. В ответе GET Product — массив вложенных категорий через CategoryResponseMapper, не join-строки. Повторное назначение 409/P2002; отсутствующий владелец или категория 400/P2003; удаление отсутствующей связи 404/P2025. DELETE не удаляет Category. Составной PK (productId, categoryId).

## Фото

POST /products/:id/photos: `{"imageId":"uuid","sortOrder":1}`. imageId обязательный UUID. sortOrder опциональное целое >=1; runtime IsOptional разрешает null, хотя тип пока `sortOrder?: number`; допускается null/пропуск. ResponsePhotoDto содержит id, sortOrder, вложенный Image; без owner FK. DELETE /photos/:id удаляет только Photo. Составной UNIQUE (product_id, sort_order); повтор позиции в одном товаре 409, в другом допустим. Отсутствующий товар/Image при connect 404, неверный UUID/позиция 400. Отсутствующее фото 404. Фото принадлежит ровно одному root (DB CHECK), CASCADE владельца, RESTRICT Image. До scoped OrderingService прямое назначение позиции допустимо; после удаления могут оставаться пропуски (TD-07).

## Списки характеристик

POST /products/:id/characteristic-lists, PATCH /product-characteristic-lists/:id:
```json
{"title":"Цвет"}
```
title?: string | null; IsOptional + IsString; допустимы отсутствие, null, пустая строка, пробельная строка, повтор названия. PATCH {} не меняет title, null очищает. parent product определяется URL создания; изменение productId, id, characteristics и sortOrder запрещено. Создание через connect, отсутствующий товар 404/P2025; отсутствующий список при PATCH/DELETE 404. Ответ:
```json
{"id":"10000000-0000-4000-8000-000000000002","title":"Цвет","characteristics":[]}
```
DELETE каскадно удаляет вложенные элементы, не товар. Не требовать наличие названия/элементов в draft.

## Характеристики

POST /product-characteristic-lists/:id/characteristics, PATCH /product-characteristics/:id.

| Поле | Тип/валидация |
|---|---|
| color | string или null, если задано — # и ровно шесть символов HEX, любой регистр |
| text | string или null, если задано — хотя бы один непробельный символ, пробелы по краям сохраняются |

Оба опциональны, но итоговая пара должна содержать хотя бы один не-null атрибут. Допустимы цвет, текст, оба. Невалидный второй атрибут запрещён даже при валидном первом. Не переданный при PATCH атрибут сохраняется; null очищает; оба null запрещены. Допускается атомарно заменить единственный заполненный атрибут другим в одном PATCH.

```json
{"color":"#FF0000","text":"Красный"}
```

Ответ:
```json
{"id":"10000000-0000-4000-8000-000000000003","color":"#FF0000","text":"Красный"}
```

Service использует findUniqueOrThrow в update, рассчитывает nextColor/nextText для валидации, передаёт Prisma только DTO. Отсутствующий список/элемент — 404/P2025; неверный UUID, формат, неизвестное поле, пустая итоговая пара — 400. DB CHECK `product_characteristic_at_least_one_attribute` запрещает оба NULL. Узкий handler проверяет Prisma P2039, PostgreSQL cause.kind, SQLSTATE 23514 и точное имя CHECK в originalMessage; переводит только этот случай в 400, неизвестные ошибки пробрасывает. Это страховка, не замена service-валидации. DELETE элемента оставляет список; последняя характеристика может быть удалена в draft. Все связи каскадируют при удалении Product.

## Границы обработки ошибок

| Ситуация | HTTP / реализация |
|---|---|
| Невалидный DTO/UUID, доменный инвариант | 400 |
| CRUD Product, отсутствующая связанная сущность (P2003) | 400 |
| CRUD Product, отсутствующий товар | 404 |
| Повтор категории/локальной позиции фото/состояние сортировки | 409 |
| Отсутствующий список/характеристика, connect несуществующего родителя | 404 |
| Известный CHECK ProductCharacteristic (P2039/23514) | 400 |
| Повтор slug или занятой Image-роли в CRUD Product | Ожидаемый 409; перепроверить TD-20: productErrorMessages после PR #138 не содержит P2002, общий handler пробрасывает ошибку, потенциальный 500 |
| Неожиданная ошибка | Не маскировать под бизнес-ошибку |

Нет гарантии, что конкретный P2039 shape сохранится при обновлении Prisma/adapter; проверять контракт интеграционными тестами. Не считать ручной эксперимент проверкой гонок.

## Отложенные требования

PublicationModule проверит полноту root и списков (включая requiresCharacteristics), публикацию/снятие, запрет удаления published, сохранение полноты при редактировании. Сейчас Product API управляет черновиками без этих проверок; isAvailable не равен publicationStatus. Локальная сортировка Photo/SocialMedia, Action, Auth и public API — отдельные этапы ROADMAP.
