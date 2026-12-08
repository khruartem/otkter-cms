# Services — административный REST API

Состояние реализации на 08.12.2026, main `3074319b2648780f8fb5e79f85511843bf53135a` ([PR #128](https://github.com/khruartem/otkter-cms/pull/128)). Документ описывает фактический API, а не будущий публичный API или OpenAPI-спецификацию. Маршруты без глобального префикса; локальный порт по умолчанию 3000. Auth ещё нет: не выставлять API в публичный интернет.

## Область реализации

Service — корневая сущность; имеет пять независимых nullable ролей Image (image, poster, preview, icon, categoryIcon), галерею Photo и связи ServicePerson. Услуга не имеет связи с Category. Action, Characteristic, CTA существуют в схеме, но их управление и включение в ServiceResponseDto не реализованы. Publication/Auth/Public API не входят в данный этап.

## Маршруты

Все `:id` проверяются через ParseUUIDPipe. Для создания участника и фотографии `:id` — UUID услуги; для изменения/удаления связи и удаления фото — UUID соответствующей записи связи/фотографии, не персоны или Image.

| Метод | Путь | Тело | Успех / ответ |
|---|---|---|---|
| GET | `/services` | — | 200, `ResponseServiceDto[]` |
| GET | `/services/:id` | — | 200, `ResponseServiceDto` |
| POST | `/services` | `CreateServiceDto` | 201, `ResponseServiceDto` |
| PATCH | `/services/:id` | `UpdateServiceDto` | 200, `ResponseServiceDto` |
| DELETE | `/services/:id` | — | 204, без тела |
| PUT | `/services/order` | `ReorderDto` | 204, без тела |
| PUT | `/services/:id/order` | `InsertIntoOrderDto` | 204, без тела |
| DELETE | `/services/:id/order` | — | 204, без тела |
| POST | `/services/:id/persons` | `AddPersonParticipantDto` | 201, `ServicePerson` |
| PATCH | `/service-persons/:id` | `UpdatePersonParticipantDto` | 200, `ServicePerson` |
| DELETE | `/service-persons/:id` | — | 204, без тела |
| POST | `/services/:id/photos` | `CreatePhotoDto` | 201, `ResponsePhotoDto` |
| DELETE | `/photos/:id` | — | 204, без тела; общий endpoint Photo |

## Создание и изменение услуги

| JSON-поле | Тип | POST | PATCH |
|---|---|---|---|
| slug | string, непустая, уникальная в Service | Обязательно | Опционально; null запрещён |
| title | string, непустая | Обязательно | Опционально; null запрещён |
| shortDescription | string или null | Опционально | Опционально; null очищает |
| description | string или null | Опционально | Опционально; null очищает |
| imageId | UUID или null | Опционально | Опционально; null очищает |
| posterId | UUID или null | Опционально | Опционально; null очищает |
| previewId | UUID или null | Опционально | Опционально; null очищает |
| iconId | UUID или null | Опционально | Опционально; null очищает |
| categoryIconId | UUID или null | Опционально | Опционально; null очищает |

`CreateServiceDto` использует IsString/IsNotEmpty для обязательных полей, IsOptional/IsString или IsUUID для необязательных. `UpdateServiceDto extends PartialType(CreateServiceDto, { skipNullProperties: false })`. Runtime nullable полей допускает null через IsOptional, хотя статические объявления `?: string` пока не отражают это (TD-03). Не переданное поле при PATCH не изменяется. Глобальный ValidationPipe: `whitelist: true`, `forbidNonWhitelisted: true`; неизвестные поля отклоняются. `sortOrder`, `publicationStatus`, id, вложенные сущности и любые другие неизвестные поля не входят во входной CRUD-контракт. Сортировка — отдельные операции, статус публикации — будущий flow. Новая запись по умолчанию draft, sortOrder null. Специального правила формата slug или trim в текущем DTO нет; не приписывать его API.

Пример минимального запроса:

```json
{
  "slug": "event-organization",
  "title": "Организация мероприятий"
}
```

### Ответ CRUD

| Поле | JSON-тип |
|---|---|
| id, slug, title | string (id — UUID) |
| shortDescription, description | string или null |
| sortOrder | integer или null |
| image, poster, preview, icon, categoryIcon | ResponseImageDto или null |
| persons | ResponsePersonParticipantDto[] |
| photos | ResponsePhotoDto[] |
| createdAt, updatedAt | ISO-строка даты/времени (Date в TS DTO) |
| publicationStatus | `draft` или `published` |

Пример ответа минимального черновика (иллюстративные значения):

```json
{
  "id": "10000000-0000-4000-8000-000000000001",
  "slug": "event-organization",
  "title": "Организация мероприятий",
  "shortDescription": null,
  "description": null,
  "sortOrder": null,
  "image": null,
  "poster": null,
  "preview": null,
  "icon": null,
  "categoryIcon": null,
  "persons": [],
  "photos": [],
  "createdAt": "2026-12-08T09:00:00.000Z",
  "updatedAt": "2026-12-08T09:00:00.000Z",
  "publicationStatus": "draft"
}
```

ResponseImageDto: `id`, `storageKey`, `mimeType` (nullable), `width`/`height` (nullable number), `size` (number), `url`. URL формируется приложением. Для связей используются вложенные объекты, а не поля `imageId` и т.п. Пустые коллекции — `[]`.

## Глобальный порядок

- Область — все Service, независимо от остальных root-типов; `ServiceOrderingAdapter.lockKey = 'services'`.
- `PUT /services/order`: `{"ids":["<uuid>","<uuid>"]}` — точный набор уже упорядоченных UUID, без повторов. Пустой массив допустим только при пустом ordered set.
- `PUT /services/:id/order`: `{"position": 1}` — целое число 1..N+1, только для записи с null.
- `DELETE /services/:id/order`: исключение существующей упорядоченной записи, без физического удаления; `sortOrder` становится null.
- `DELETE /services/:id`: физическое удаление и, если была позиция, пересчёт последовательности в той же транзакции; callback удаляет Service и возвращает sortOrder.
- Упорядоченные элементы всегда имеют позиции 1..N без пропусков при использовании данных операций; БД отдельно гарантирует UNIQUE и CHECK >= 1. Несколько null допустимы.
- Чтение: `sortOrder ASC`, `createdAt ASC`, `id ASC` (PostgreSQL ASC: NULLS LAST). Для фотографий — `sortOrder ASC`, `id ASC`.

OrderingService использует транзакционный `pg_advisory_xact_lock(hashtextextended(lockKey, 0))`, затем clearOrder и последовательные setOrder. Адаптер выполняет операции с `Prisma.TransactionClient`, не управляет общей транзакцией. См. ADR-15/16 и [физическую схему](../architecture/09-postgresql-schema.md#12-сортировка-и-границы-ответственности). Отдельное автоматизированное тестирование конкуренции и rollback ещё предстоит.

## Изображения

Все пять FK в Service nullable, каждый отдельно UNIQUE в пределах таблицы и роли; один и тот же Image может использоваться в другой роли или другом типе сущности. Изображение должно существовать. Ссылку можно очистить через null, это не удаляет Image. Удаление используемого Image через `/images/:id` отклоняется (RESTRICT, 409). `categoryIconId` обязателен только в будущем publication flow. Само изображение загружается через существующий Images API, а не через DTO Service.

## Участники (ServicePerson)

Назначение: `POST /services/:id/persons`.

```json
{
  "personId": "20000000-0000-4000-8000-000000000001",
  "role": "Режиссёр",
  "extra": "Отвечает за творческую концепцию"
}
```

`personId` обязателен, UUID; `role`, `extra` опциональные string или null. PATCH `/service-persons/:id` принимает только `role` и `extra`; пропуск сохраняет, null очищает. Запрещены personId/serviceId в PATCH и неизвестные поля. При POST и PATCH возвращается существующий ORM-контракт `ServicePerson`: `id`, `serviceId`, `personId`, `role`, `extra`. ID — UUID связи; роли/описание nullable. DELETE удаляет только запись участия. Удаление услуги или персоны каскадно удаляет её связи; сама другая сторона остаётся. Person может участвовать в нескольких услугах/проектах. Составного UNIQUE пары serviceId/personId нет: не предполагать 409 при повторном назначении; отдельное требование запрета не принято и не проверялось.

При чтении Service в `persons` используется общий `ResponsePersonParticipantDto`:

| Поле | Тип |
|---|---|
| id | UUID связи |
| role | string или null |
| extra | string или null |
| person | ResponsePersonDto |

В объекте участника верхнего уровня нет `serviceId`, `projectId`, `personId`. `person` содержит `id`, `slug`, `title`, `shortDescription`, `description`, `sortOrder`, `image`, `poster`, `preview`, `icon`, `categories`, `socialMedias`, `photos`, `createdAt`, `updatedAt`, `publicationStatus` по существующему Person DTO. Отдельного порядка участников не задано. Проекты используют тот же вложенный контракт без изменения маршрутов `/projects/:id/persons`, `/project-persons/:id` (ADR-20).

## Фотографии

`POST /services/:id/photos` принимает `CreatePhotoDto`:

```json
{
  "imageId": "30000000-0000-4000-8000-000000000001",
  "sortOrder": 1
}
```

`imageId` — обязательный UUID; `sortOrder` — необязательное целое число >=1 или null (runtime IsOptional). Владелец определяется URL, а не телом. В `PhotosService.createForService` используется Prisma connect для услуги и Image. Ответ и вложенный элемент `photos`: `id`, `sortOrder`, `image: ResponseImageDto`. Создание для Project и Person остаётся прежним. `DELETE /photos/:id` удаляет запись Photo без удаления Image. `photo_exactly_one_owner` CHECK требует ровно одного владельца; `photo_service_sort_order_key` уникален по `(service_id, sort_order)`. Повтор одной позиции в разных галереях допустим, переиспользование Image допустимо. Удаление Service каскадно удаляет её Photo, не Image. Локальный OrderingService ещё не интегрирован: прямое назначение sortOrder и пропуски после удаления сохраняются (TD-07). PATCH фотографии и отдельные endpoints локального порядка пока не реализованы.

## Ошибки

| Сценарий | HTTP | Основание / сообщение |
|---|---:|---|
| Некорректный UUID пути, тело, неизвестное поле | 400 | ParseUUIDPipe/ValidationPipe |
| Дублирование slug | 409 | P2002, `service_slug_key`: «Услуга с таким slug уже существует» |
| Нарушение уникальности ссылки Image | 409 | P2002: «Нарушена уникальность данных услуги.» |
| Конфликт индекса позиции при CRUD/удалении | 409 | handleServiceError, P2002 `service_sort_order_key`: «Услуга с таким порядковым номером уже существует»; не гарантирует аналогичный текст при любой ошибке ordering |
| Несуществующий Image в CRUD Service | 400 | P2003: «Указана несуществующая связанная сущность.» |
| Нет Service при GET/PATCH/DELETE | 404 | «Услуга не найдена!» (GET или P2025) |
| Reorder дубликаты/неверный набор, insert вне диапазона | 400 | OrderingService/DTO |
| Insert уже упорядоченной, remove неупорядоченной | 409 | OrderingService |
| Нет объекта при insert/remove order | 404 | OrderingService: «Объект не найден.» |
| Нет Service или Person при POST связи | 400 | P2003: «Указана несуществующая услуга или персона.» |
| Нет связи при PATCH/DELETE | 404 | P2025: «Персона не привязана к услуге.» |
| Нет Service или Image при POST фото | 404 | connect, P2025: «Услуга или изображение не найдены!» |
| Повтор позиции фото в галерее | 409 | P2002: «Фото с таким порядковым номером уже существует!» |
| Нет Photo при DELETE | 404 | P2025: «Фото не найдено!» |

Неизвестные ошибки не поглощаются `handlePrismaError`. Сохранение данных при отклонённых запросах проверено по ручным сценариям; это не исчерпывающая спецификация всех возможных инфраструктурных ошибок.

## Структура реализации

`apps/api/src/services/`: `services.module.ts`, `services.controller.ts`, `services.service.ts`, `service-persons.controller.ts`, `dto/`, `mappers/service-response.mapper.ts`, `adapters/service-ordering.adapter.ts`, `types.ts`, `config/service-details-include.ts`, `config/service-order-by.ts`, конфиги ошибок, `utils/handle-service-error.ts`. ServiceDetails выводится из Prisma.ServiceGetPayload по include; включены пять Image, persons с personDetailsInclude, photos с photoDetailsInclude. ServiceResponseMapper композирует ImageResponseMapper, PersonParticipantResponseMapper, PhotoResponseMapper. DI: Prisma, Ordering, Images, Persons, Photos; AppModule подключает ServicesModule. PhotosModule регистрирует `ServicePhotosController`, экспортирует PhotoResponseMapper, а PersonsModule — общий mapper участника. Общие инфраструктурные функции не дублируются.

Источники: [исходники Service](https://github.com/khruartem/otkter-cms/tree/3074319b2648780f8fb5e79f85511843bf53135a/apps/api/src/services), [Persons](https://github.com/khruartem/otkter-cms/tree/3074319b2648780f8fb5e79f85511843bf53135a/apps/api/src/persons), [Photos](https://github.com/khruartem/otkter-cms/tree/3074319b2648780f8fb5e79f85511843bf53135a/apps/api/src/photos), [schema](https://github.com/khruartem/otkter-cms/blob/3074319b2648780f8fb5e79f85511843bf53135a/prisma/schema.prisma), [тестовые сценарии](../testing/services-manual.md).
