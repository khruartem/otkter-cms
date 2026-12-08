# ServicesModule — результаты ручного и регрессионного тестирования

Дата фиксации: 08.12.2026. Источник: пользовательские подтверждения в чате разработки 7–8 декабря; актуальная реализация сопоставлена с main `3074319b2648780f8fb5e79f85511843bf53135a`, PR #128. Это реестр подтверждённых сценариев и их ожидаемых результатов, а не машинный отчёт Postman или CI. Ассистент запросы не выполнял, сырые ответы, точный SHA локальной тестируемой сборки, UUID и логи не сохранены. Все строки со статусом «Пройдено» основаны на явных подтверждениях пользователя. Количество — пункты чек-листа, один сценарий может включать несколько HTTP-запросов.

## Сводка

| Блок | Подтверждено | Дата |
|---|---:|---|
| 1. CRUD — позитивные сценарии | 6/6 | 07.12.2026 |
| 2. CRUD — негативные сценарии | 16/16 | 07.12.2026 |
| 3. Изображения и categoryIcon | 16/16 | 08.12.2026 |
| 4. Глобальная сортировка Service | 20/20 | 08.12.2026 |
| 5. ServicePerson | 24/24 | 08.12.2026 |
| 6. ServicePhotos | 26/26 | 08.12.2026 |
| 7. ProjectsModule — целевая регрессия | 27/27 | 08.12.2026 |
| Функциональные проверки Service (1–6) | **108/108** | 07–08.12.2026 |
| Всего с целевой регрессией Projects | **135/135** | 08.12.2026 |

Сборка и запуск приложения подтверждены пользователем 07.12; миграция Service и generate ранее также подтверждены. Линтер, новые unit/integration/E2E, покрытие и CI не подтверждены. Исторические тесты приложения/Storage не отменены, их новый прогон не подтверждён. Сценарии не доказывают устойчивость к конкурентности, принудительному rollback, обходу ограничений прямым SQL или физическую доступность S3-объектов (GET Image проверяет API/запись). Не считать целевую регрессию полным тестированием ProjectsModule.

## Подготовка и обозначения

Воспроизводить в отдельной тестовой БД и тестовом S3; не на production. UUID переменные условные, не буквальные URL. `X` — валидный UUID, заведомо отсутствующий в нужной таблице (например, заранее сгенерированный и проверенный). Image A–F — существующие тестовые изображения; перед блоком 3 они должны быть свободны в соответствующих ролях Service. Person A/B — существующие персоны, желательно с заполненными вложенными связями. Перед сортировкой убедиться, что нет других ordered Service, либо учесть их в точном наборе. Сохранять baseline соответствующих доменных списков перед проверкой независимости. `PA/PB/PC` и `PPA/PPB` — UUID записей участия, а не Person. Фото A–E — UUID Photo, не Image. Слэш в нескольких кодах означает проверки нескольких запросов в одном сценарии. В таблицах A–E и R в маршрутах заменяются на соответствующие UUID. Поля JSON приведены сокращённо; точный контракт — [Services API](../api/services.md).

Тестовые Service: A = `event-organization` (Организация мероприятий), B = `creative-workshops` (Творческие мастер-классы), C = `creative-project-development` (Разработка творческих проектов), D = `consulting-services`, E = `producing`. A/B создаются в блоке 1, C — в блоке 3, D/E — перед блоком 4. R — отдельный проект `regression-test-project`; создаётся перед/в блоке 7. Временная услуга блока 6 — `test-service-photo-cascade`. Если данные уже существуют, использовать новый изолированный набор slug и UUID; не удалять данные пользователя ради повторного прогона. Сценарии построены последовательно, при автоматизации следует подготовить независимые fixtures или явные preconditions.

## 1. CRUD — позитивные сценарии

Подтверждение: 07.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 1.1 | `POST /services` | Минимальный draft A: title и slug; nullable поля null, persons/photos пусты, status draft. | 201 | Пройдено |
| 1.2 | `POST /services` | Создать B с shortDescription и description, сохранить UUID A/B. | 201 | Пройдено |
| 1.3 | `GET /services` | Обе записи без позиции; createdAt ASC, id ASC при равенстве времени. | 200 | Пройдено |
| 1.4 | `GET /services/A` | Поля соответствуют созданной услуге. | 200 | Пройдено |
| 1.5 | `PATCH /services/A` | Установить shortDescription; остальные поля сохранены, updatedAt обновлён. | 200 | Пройдено |
| 1.6 | `PATCH /services/A` | shortDescription: null; поле очищено. | 200 | Пройдено |

## 2. CRUD — негативные сценарии

Подтверждение: 07.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 2.1 | `POST /services` | Нет title. | 400 | Пройдено |
| 2.2 | `POST /services` | Нет slug. | 400 | Пройдено |
| 2.3 | `POST /services` | title: 123. | 400 | Пройдено |
| 2.4 | `POST /services` | title: пустая строка. | 400 | Пройдено |
| 2.5 | `POST /services` | Повтор slug услуги A. | 409 | Пройдено |
| 2.6 | `PATCH /services/B` | slug равен slug A; slug B не меняется. | 409 | Пройдено |
| 2.7 | `PATCH /services/A` | title: null и отдельно slug: null (две проверки, один пункт чек-листа). | 400 | Пройдено |
| 2.8 | `POST /services` | Валидные title/slug + sortOrder: 1. | 400 | Пройдено |
| 2.9 | `PATCH /services/A` | sortOrder: 1. | 400 | Пройдено |
| 2.10 | `POST /services` | Валидные title/slug + publicationStatus: published. | 400 | Пройдено |
| 2.11 | `PATCH /services/A` | publicationStatus: published. | 400 | Пройдено |
| 2.12 | `GET /services/123` | Некорректный UUID. | 400 | Пройдено |
| 2.13 | `GET /services/X` | Корректный отсутствующий UUID. | 404 | Пройдено |
| 2.14 | `PATCH /services/X` | Корректный отсутствующий UUID, валидное тело. | 404 | Пройдено |
| 2.15 | `DELETE /services/X` | Отсутствующая услуга, ошибка удаления внутри OrderingService. | 404 | Пройдено |
| 2.16 | `GET /services` | Нет лишних услуг, исходные title/slug, позиции null, draft, данные сохранены. | 200 | Пройдено |

## 3. Изображения и categoryIcon

Подтверждение: 08.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 3.1 | `PATCH /services/A` | Назначить image/poster/preview/icon/categoryIcon из Image A–E; вложенные DTO. | 200 | Пройдено |
| 3.2 | `GET /services/A` | Все пять ссылок сохранены. | 200 | Пройдено |
| 3.3 | `GET /services` | A с изображениями, B с null. | 200 | Пройдено |
| 3.4 | `PATCH /services/A` | categoryIconId: X, несуществующее Image. | 400 | Пройдено |
| 3.5 | `PATCH /services/A` | categoryIconId: 123. | 400 | Пройдено |
| 3.6.1 | `PATCH /services/B` | categoryIconId: Image E, занято A. | 409 | Пройдено |
| 3.6.2 | `PATCH /services/B` | imageId: Image A, занято A. | 409 | Пройдено |
| 3.6.3 | `PATCH /services/B` | posterId: Image B, занято A. | 409 | Пройдено |
| 3.6.4 | `PATCH /services/B` | previewId: Image C, занято A. | 409 | Пройдено |
| 3.6.5 | `PATCH /services/B` | iconId: Image D, занято A. | 409 | Пройдено |
| 3.7 | `PATCH /services/B` | imageId: Image E; допустимо, т.к. E используется A в другой роли. | 200 | Пройдено |
| 3.8 | `DELETE /images/E` | Используемое Image нельзя удалить; ссылки/запись сохранены. | 409 | Пройдено |
| 3.9 | `PATCH /services/A` | categoryIconId: null; прочие ссылки, Image E и его использование B сохранены. | 200 | Пройдено |
| 3.10 | `PATCH /services/B` | categoryIconId: Image E; освобождённая роль доступна. | 200 | Пройдено |
| 3.11 | `POST /services` | Создать C с categoryIconId: Image F, сохранить UUID C. | 201 | Пройдено |
| 3.12 | `GET /services` | A: Image A/B/C/D, categoryIcon null; B: image и categoryIcon E; C: categoryIcon F; остальные ссылки null, все draft/позиции null. | 200 | Пройдено |

## 4. Глобальная сортировка Service

Подтверждение: 08.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 4.1 | `PUT /services/A/order` | position: 1 → A. | 204 | Пройдено |
| 4.2 | `PUT /services/B/order` | position: 2 → A,B. | 204 | Пройдено |
| 4.3 | `PUT /services/C/order` | position: 1 → C,A,B. | 204 | Пройдено |
| 4.4 | `PUT /services/D/order` | position: 2 → C,D,A,B. | 204 | Пройдено |
| 4.5 | `PUT /services/order` | ids: B,D,C,A → B,D,C,A; E null. | 204 | Пройдено |
| 4.6 | `PUT /services/order` | ids: B,D,C,C, дубликат. | 400 | Пройдено |
| 4.7 | `PUT /services/order` | ids: B,D,C, неполный набор. | 400 | Пройдено |
| 4.8 | `PUT /services/order` | ids: B,D,C,E, чужой для ordered set UUID. | 400 | Пройдено |
| 4.9 | `PUT /services/A/order` | position: 2, уже участвует. | 409 | Пройдено |
| 4.10 | `PUT /services/E/order` | position: 6, при N=4 максимальная 5. | 400 | Пройдено |
| 4.11 | `PUT /services/E/order` | position: 0. | 400 | Пройдено |
| 4.12 | `DELETE /services/E/order` | Уже неупорядоченная услуга. | 409 | Пройдено |
| 4.13 | `PUT /services/X/order` | position: 1, отсутствующая услуга. | 404 | Пройдено |
| 4.14 | `DELETE /services/123/order` | Некорректный UUID. | 400 | Пройдено |
| 4.15 | `GET /services` | После отказов B=1,D=2,C=3,A=4,E=null. | 200 | Пройдено |
| 4.16 | `DELETE /services/D/order` | D существует, null; B=1,C=2,A=3. | 204 | Пройдено |
| 4.17 | `DELETE /services/C` | Физическое удаление упорядоченной; B=1,A=2. | 204 | Пройдено |
| 4.18 | `DELETE /services/E` | Физическое удаление неупорядоченной, позиции не изменены. | 204 | Пройдено |
| 4.19 | `GET /services`; `GET /services/C, /services/E`; `GET /images/F` | B=1,A=2,D=null; C/E отсутствуют; draft, ссылки и Image F сохранены. | 200/404 | Пройдено |
| 4.20 | `GET /projects`; `GET /persons` | Порядок обеих коллекций идентичен baseline до 4.1. | 200 | Пройдено |

## 5. ServicePerson

Подтверждение: 08.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 5.1 | `POST /services/A/persons` | personId: Person A, без роли/extra; связь PA с null и UUID связи. | 201 | Пройдено |
| 5.2 | `POST /services/A/persons` | Person B, роль Режиссёр и описание; связь PB. | 201 | Пройдено |
| 5.3 | `GET /services/A` | persons: четыре поля id, role, extra, person; нет serviceId/personId/projectId, вложенный Person DTO. | 200 | Пройдено |
| 5.4 | `GET /services` | У A два участника, у B/D пустые persons. | 200 | Пройдено |
| 5.5 | `PATCH /service-persons/PA` | role: Продюсер; FK неизменны. | 200 | Пройдено |
| 5.6 | `PATCH /service-persons/PA` | extra: Координирует подготовку мероприятия; роль сохранена. | 200 | Пройдено |
| 5.7 | `PATCH /service-persons/PB` | role и extra: null; связь сохраняется. | 200 | Пройдено |
| 5.8 | `POST /services/B/persons` | Person A, роль Консультант; связь PC независима от PA. | 201 | Пройдено |
| 5.9 | `POST /services/A/persons` | Нет personId. | 400 | Пройдено |
| 5.10 | `POST /services/A/persons` | personId: 123. | 400 | Пройдено |
| 5.11 | `POST /services/A/persons` | personId: X (несуществующая персона). | 400 | Пройдено |
| 5.12 | `POST /services/X/persons` | Несуществующая услуга, существующая персона. | 400 | Пройдено |
| 5.13 | `POST /services/A/persons` | role: 123 при валидном personId. | 400 | Пройдено |
| 5.14 | `PATCH /service-persons/PA` | personId: Person B — запрещено. | 400 | Пройдено |
| 5.15 | `PATCH /service-persons/PA` | serviceId: Service B — запрещено. | 400 | Пройдено |
| 5.16 | `PATCH /service-persons/PA` | extra: 123. | 400 | Пройдено |
| 5.17 | `PATCH /service-persons/X` | Отсутствующая связь, валидное тело role. | 404 | Пройдено |
| 5.18 | `DELETE /service-persons/X` | Отсутствующая связь. | 404 | Пройдено |
| 5.19 | `DELETE /service-persons/123` | Некорректный UUID. | 400 | Пройдено |
| 5.20 | `GET /services/A` | PA/PB и их значения сохранены после отказов. | 200 | Пройдено |
| 5.21 | `DELETE /service-persons/PA` | Удалена только PA; PB, PC, обе персоны сохранены. | 204 | Пройдено |
| 5.22 | `DELETE /service-persons/PA` | Повторное удаление. | 404 | Пройдено |
| 5.23 | `POST /services/D/persons`; `DELETE /services/D`; `DELETE /service-persons/<id>` | Назначить Person A услуге D, удалить D; связь удалена каскадом, другие связи и Person A сохранены. | 201/204/404 | Пройдено |
| 5.24 | `GET /services`; `GET /persons`; `GET /services/D` | A=2 с PB, B=1 с PC, D отсутствует; Person A/B, Image, draft сохранены. | 200/404 | Пройдено |

## 6. ServicePhotos

Подтверждение: 08.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 6.1 | `POST /services/A/photos` | Image A без позиции; Photo A, sortOrder null, вложенный Image. | 201 | Пройдено |
| 6.2 | `POST /services/A/photos` | Image B, position 1 (поле sortOrder); Photo B. | 201 | Пройдено |
| 6.3 | `POST /services/A/photos` | Image C, sortOrder 2; Photo C. | 201 | Пройдено |
| 6.4 | `GET /services/A` | Галерея Photo B=1, Photo C=2, Photo A=null. | 200 | Пройдено |
| 6.5 | `GET /services` | A содержит 3 фото, B пока пусто. | 200 | Пройдено |
| 6.6 | `POST /services/B/photos` | Image D, sortOrder 1; Photo D, позиция в другой галерее разрешена. | 201 | Пройдено |
| 6.7 | `POST /services/B/photos` | Image A без позиции; Photo E; повторное использование Image разрешено. | 201 | Пройдено |
| 6.8 | `POST /services/A/photos` | Image D, sortOrder 1 — занята в A. | 409 | Пройдено |
| 6.9 | `POST /services/A/photos` | Нет imageId, sortOrder 3. | 400 | Пройдено |
| 6.10 | `POST /services/A/photos` | imageId: 123. | 400 | Пройдено |
| 6.11 | `POST /services/A/photos` | imageId: X, несуществующее Image (connect). | 404 | Пройдено |
| 6.12 | `POST /services/X/photos` | Несуществующая услуга, существующее Image. | 404 | Пройдено |
| 6.13 | `POST /services/A/photos` | sortOrder: 0, валидный imageId. | 400 | Пройдено |
| 6.14 | `POST /services/A/photos` | sortOrder: -1, валидный imageId. | 400 | Пройдено |
| 6.15 | `POST /services/A/photos` | sortOrder: 1.5, валидный imageId. | 400 | Пройдено |
| 6.16 | `POST /services/A/photos` | sortOrder: строка "3", валидный imageId. | 400 | Пройдено |
| 6.17 | `POST /services/A/photos` | Передать serviceId B в теле; владелец только из URL. | 400 | Пройдено |
| 6.18 | `POST /services/A/photos` | Передать personId в теле; DTO отклоняет второго владельца, не прямой SQL CHECK тест. | 400 | Пройдено |
| 6.19 | `POST /services/123/photos` | Некорректный UUID услуги, валидное тело. | 400 | Пройдено |
| 6.20 | `GET /services` | A: 3 фото, B: 2 фото; позиции/изображения сохранены. | 200 | Пройдено |
| 6.21 | `DELETE /photos/Photo B`; `GET /services/A` | Удалена Photo B, Photo C остаётся на 2, Photo A null (TD-07). | 204/200 | Пройдено |
| 6.22 | `GET /images/B` | Image B существует после удаления Photo; проверка API метаданных, не отдельный S3 HEAD. | 200 | Пройдено |
| 6.23 | `DELETE /photos/Photo B` | Повторное удаление. | 404 | Пройдено |
| 6.24 | `DELETE /photos/123` | Некорректный UUID. | 400 | Пройдено |
| 6.25 | `POST /services`; `POST /services/<temp>/photos`; `DELETE /services/<temp>`; `GET /services/<temp>`; `DELETE /photos/<temp-photo>`; `GET /images/<image>` | Временная услуга и её Photo удалены, Image сохранено. | 201/204/404/200 | Пройдено |
| 6.26 | `GET /services`; `GET /projects`; `GET /persons` | A=2,B=1; Photo A=null,C=2,D=1,E=null, B удалена; участники/изображения и другие галереи сохранены. | 200 | Пройдено |

## 7. ProjectsModule — целевая регрессия

Подтверждение: 08.12.2026, все пункты.

| ID | Операция | Условие и ожидаемый результат | HTTP (ожид.) | Статус |
|---|---|---|---:|---|
| 7.1 | `GET /projects` | Существующие проекты и вложенные связи возвращаются. | 200 | Пройдено |
| 7.2 | `POST /projects` | Создать отдельный тестовый R, полный DTO, persons пуст. | 201 | Пройдено |
| 7.3 | `POST /projects/R/persons` | Person A без роли/extra, связь PPA. | 201 | Пройдено |
| 7.4 | `POST /projects/R/persons` | Person B, Режиссёр и описание, связь PPB. | 201 | Пройдено |
| 7.5 | `GET /projects/R` | Ровно id, role, extra, person во внешнем объекте участника; полный Person DTO. | 200 | Пройдено |
| 7.6 | `GET /projects` | Две связи R; существующие участники сохранены. | 200 | Пройдено |
| 7.7 | `PATCH /project-persons/PPA` | role: Продюсер; прежний URL работает. | 200 | Пройдено |
| 7.8 | `PATCH /project-persons/PPA` | extra: Координирует работу команды; роль сохранена. | 200 | Пройдено |
| 7.9 | `PATCH /project-persons/PPB` | role и extra: null, связь сохранена. | 200 | Пройдено |
| 7.10 | `POST /projects/R/persons` | Нет personId. | 400 | Пройдено |
| 7.11 | `POST /projects/R/persons` | personId: 123. | 400 | Пройдено |
| 7.12 | `POST /projects/R/persons` | personId: X, отсутствует. | 400 | Пройдено |
| 7.13 | `PATCH /project-persons/PPA` | Попытка изменить personId. | 400 | Пройдено |
| 7.14 | `PATCH /project-persons/PPA` | Попытка изменить projectId. | 400 | Пройдено |
| 7.15 | `PATCH /project-persons/PPA` | role: 123. | 400 | Пройдено |
| 7.16 | `PATCH /project-persons/PPA` | extra: true. | 400 | Пройдено |
| 7.17 | `PATCH /project-persons/X` | Отсутствующая связь, валидное тело role. | 404 | Пройдено |
| 7.18 | `DELETE /project-persons/X` | Отсутствующая связь. | 404 | Пройдено |
| 7.19 | `DELETE /project-persons/123` | Некорректный UUID. | 400 | Пройдено |
| 7.20 | `GET /projects/R` | PPA: Person A/Продюсер/описание; PPB: Person B/null/null; нет изменений при отказах. | 200 | Пройдено |
| 7.21 | `POST /projects/R/photos` | Image A, sortOrder 1; сохранить UUID Photo R. | 201 | Пройдено |
| 7.22 | `GET /projects/R` | Фото и участники одновременно маппятся. | 200 | Пройдено |
| 7.23 | `DELETE /photos/<photo-R>` | Photo удалена; Image и участники сохранены. | 204 | Пройдено |
| 7.24 | `DELETE /project-persons/PPA` | Осталась PPB. | 204 | Пройдено |
| 7.25 | `DELETE /project-persons/PPA` | Повторное удаление. | 404 | Пройдено |
| 7.26 | `DELETE /projects/R`; `GET /projects/R`; `DELETE /project-persons/PPB`; `GET /persons/A,B`; `GET /images/A` | R и PPB удалены, Person A/B и Image A сохранены. | 204/404/200 | Пройдено |
| 7.27 | `GET /services`; `GET /persons` | Сравнить с baseline до регрессии: домены и их связи, позиции, изображения/фото не изменились. | 200 | Пройдено |

## Последующая автоматизация (не выполнялась на данном этапе)

По решению пользователя 08.12.2026 покрытие тестами всех модулей переносится в отдельный этап Backend Testing & Quality Assurance. В первую очередь перенести проверяемые инварианты и контракты из этого реестра в подходящий уровень тестов; не дублировать все HTTP-сценарии механически.

- Unit `PersonParticipantResponseMapper`: обычные поля; null в role/extra; лишние поля входного объекта не попадают в выход; корректный аргумент PersonResponseMapper; его результат включён в person. Проверить точный объект и отсутствие неожиданных ключей, использовать mock вложенного mapper. Не считать этот тест написанным.
- Integration OrderingService: реальная PostgreSQL, конкурирующие запросы в одной области и разных областях, rollback при искусственно вызванной ошибке после clearOrder, при ошибке физического удаления/пересчёта; непрерывность, отсутствие дубликатов и изоляция. Проверить прямой SQL CHECK/UNIQUE/FK и cascade независимо от DTO.
- E2E: основные REST-контракты, runtime-валидация, ошибки и неизменность БД; regression Projects и независимость связей. Тесты должны быть воспроизводимыми без ручного копирования production-UUID.
- Storage: отдельные проверки сохранности объектов при отказе DB/S3 и фактической доступности файлов; не считать GET Image доказательством HEAD объекта.
- Publication/Auth: отдельные проверки после реализации. Состав QA — [ROADMAP](../context/ROADMAP.md), результаты текущего этапа — [DEVELOPMENT_STATUS](../context/DEVELOPMENT_STATUS.md).

Не добавлять обязательный запрет повторного назначения одной персоны одному владельцу: составного UNIQUE нет, бизнес-требование не согласовано и тест не входил в подтверждённый набор.
