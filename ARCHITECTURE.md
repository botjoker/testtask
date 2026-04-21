# Architecture: Report Platform

## Обзор

Report Platform — набор микросервисов для асинхронной генерации отчётов.

Ключевое требование: **от идеи до нового отчёта в продакшене — один рабочий день**.

Центральная идея: **единая шина событий**. Сервисы публикуют события в один topic exchange и подписываются только на нужные типы. Сервисы не знают друг о друге — они знают только контракт сообщений.

---

## Компоненты

```
┌────────────────────────────────────────────────────────────────────────┐
│                             docker-compose                              │
│                                                                        │
│  ┌───────────┐  HTTP   ┌─────────────────────────────────────────┐    │
│  │ Frontend  │────────▶│                  API                     │    │
│  │ React/FSD │         │             Fastify :3000                │    │
│  │ :5173     │◀────────│   HTTP server  +  event bus consumer     │    │
│  └───────────┘         └──────────┬──────────────▲───────────────┘    │
│                                   │              │                     │
│                    publish:        │              │ subscribe:          │
│                    job.created     │              │ job.started         │
│                                   │              │ job.completed       │
│                                   │              │ job.failed          │
│                                   ▼              │                     │
│              ┌────────────────────────────────────────────────────┐   │
│              │          platform.events  (topic exchange)          │   │
│              │                                                     │   │
│              │  job.created ──────────────▶ Worker                │   │
│              │  report.execute ───────────▶ report-generator      │   │
│              │  job.started/completed/failed ▶ API                │   │
│              │  job.* ────────────────────▶ monitoring (future)   │   │
│              └────────────────────────────────────────────────────┘   │
│                                                                        │
│                    ┌─────────────────────────┐                         │
│                    │    report-generator      │                         │
│                    └──────────┬──────────────┘                         │
│                               │ HTTP (upload)                          │
│                    ┌──────────▼──────────────┐                         │
│  ┌─────────────────│    Storage  :4000        │                         │
│  │  HTTP           └──────────┬──────────────┘                         │
│  │  (download URL             │ S3 API                                  │
│  │   from API)       ┌────────▼─────┐                                  │
│  └───────────────────│    MinIO     │                                   │
│                      │   :9000      │                                   │
│                      └─────────────┘                                   │
│                                                                        │
│  ┌──────────────┐   ┌──────────────┐                                   │
│  │  PostgreSQL  │   │  RabbitMQ    │                                   │
│  │   :5432      │   │   :5672      │                                   │
│  └──────────────┘   └──────────────┘                                   │
└────────────────────────────────────────────────────────────────────────┘
```

### API (`services/api`)
- HTTP сервер + подписчик на `job.started`, `job.completed`, `job.failed`
- Создаёт `report_run` в PostgreSQL → публикует `job.created`
- Обновляет статус по событиям от шины
- Для скачивания: запрашивает у Storage presigned URL → redirect 302
- Fastify JSON Schema validation на всех мутирующих роутах
- **Знает про:** PostgreSQL, RabbitMQ, Storage (только download URL)

### Worker (`services/worker`)
- Подписан на `job.created`
- Смотрит в routing config: `{ jobType → targetEventType }`
- Публикует новое событие нужного типа
- Не вызывает никакие сервисы по HTTP, не знает про БД
- **Знает про:** RabbitMQ только

### report-generator (`services/report-generator`)
- Подписан на `report.execute`
- Публикует `job.started` → DataSource.fetch() → Renderer.render() → Upload
- Публикует `job.completed { fileId }` или `job.failed { error }`
- Clean Architecture: domain / application / infrastructure
- **Знает про:** RabbitMQ, Storage, PostgreSQL (как DataSource)

### Storage (`services/storage`)
- Единственный сервис, знающий про MinIO
- `POST /files` → `{ fileId }`, `GET /files/:id` → presigned URL, `DELETE /files/:id`
- Presigned URL подписывается с публичным endpoint'ом (не внутренним Docker hostname)
- **Знает про:** MinIO только

### Frontend (`services/frontend`)
- React 18 + TypeScript + Vite + TanStack Query
- Feature-Sliced Design: `app / pages / widgets / features / entities / shared`
- shadcn/ui + Tailwind CSS
- Список отчётов, запуск, smart polling статуса, фильтрация, modal деталей, скачивание

---

## Шина событий

**Один topic exchange: `platform.events`**

| Routing key | Publisher | Subscriber | Payload |
|---|---|---|---|
| `job.created` | API | Worker | `{ jobType, reportId, params }` |
| `report.execute` | Worker | report-generator | `{ reportId, params }` |
| `job.started` | report-generator | API | `{}` |
| `job.completed` | report-generator | API | `{ fileId }` |
| `job.failed` | report-generator | API | `{ error }` |
| `job.*` | — | monitoring (future) | любые job-события |

**Тип события:**
```typescript
interface Event<T = unknown> {
  type: string           // routing key
  id: string             // UUID события
  correlationId: string  // runId — сквозной ID для трейсинга
  timestamp: string      // ISO 8601
  payload: T
}
```

**Добавить новый тип задачи** (например, отправка письма):
1. Создать `services/invoice-sender`, подписать на `invoice.send`
2. Добавить в Worker routing: `{ 'send-invoice' → 'invoice.send' }`
3. Больше никто не меняется

**Добавить реакцию на существующее событие** (Slack-уведомление при `job.completed`):
1. Создать `services/notifier`, подписать на `job.completed`
2. Никто не меняется — Open/Closed Principle на уровне инфраструктуры

---

## Поток данных

```
1.  POST /reports/:id/runs { params }
2.  API: INSERT report_runs (status=PENDING)
3.  API: publish job.created { jobType: 'generate-report', reportId, params }
4.  API: return 202 { runId }

    [асинхронно]

5.  Worker: consume job.created
6.  Worker: routing['generate-report'] → 'report.execute'
7.  report-generator: consume report.execute
7a. report-generator: publish job.started → API: status=RUNNING
8.  report-generator: DataSource.fetch() → Renderer.render() → Buffer
9.  report-generator: POST storage:4000/files → { fileId }
10. report-generator: publish job.completed { fileId }
11. API: consume job.completed → status=COMPLETED, file_id=...

    Ошибка:
    report-generator: publish job.failed { error }
    API: consume job.failed → status=FAILED, error=...

    Скачивание:
    GET /runs/:id/download
      → SELECT file_id FROM report_runs
      → GET storage:4000/files/:fileId → { url }
      → redirect 302
```

---

## Схема базы данных

```sql
CREATE TABLE report_runs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id   VARCHAR(100) NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
  -- PENDING → RUNNING → COMPLETED | FAILED
  params      JSONB,
  file_id     VARCHAR(500),
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_report_runs_status    ON report_runs (status);
CREATE INDEX idx_report_runs_report_id ON report_runs (report_id);
```

---

## Паттерн добавления нового отчёта

**Шаг 1.** Создать `services/report-generator/src/infrastructure/registry/reports/your-report.ts`

**Шаг 2.** Реализовать:
```typescript
export function createPaymentsReport(pool: Pool): ReportDefinition {
  return {
    id: 'payments-report',
    name: 'Payments Report',
    outputFormat: 'xlsx',
    dataSource: new PostgresDataSource(pool, `SELECT * FROM payments`),
    renderer: new XlsxRenderer([...columns]),
  }
}
```

**Шаг 3.** Зарегистрировать в `services/report-generator/src/main.ts`:
```typescript
registry.register(createPaymentsReport(pool))
```

**Шаг 4.** Добавить метаданные в `services/api/src/presentation/routes/reports.ts`:
```typescript
{ id: 'payments-report', name: 'Payments Report', outputFormat: 'xlsx' }
```

### Реализованные отчёты

| ID | Источник | Формат |
|----|----------|--------|
| `orders-summary` | PostgreSQL (seed) | XLSX |
| `github-activity` | GitHub Public API | PDF |

---

## Принятые решения

### 1. Event Bus: topic exchange вместо очередей

**Выбрали:** Один exchange `platform.events`, routing keys как типы событий.

**Рассматривали:**
- *Прямые HTTP-вызовы* — сервисы знают URL друг друга, Worker — оркестратор.
- *Отдельные очереди* — при новом потребителе нужна новая очередь.
- *Topic exchange* — один exchange, подписка по паттерну. Добавить Slack-уведомление = новый сервис без изменений в существующих.

**Почему:** Это модель AWS EventBridge, Azure Service Bus, Kafka topics. `correlationId` даёт сквозной трейсинг бесплатно.

### 2. EventBus напрямую, без publisher-обёртки

**Выбрали:** `CreateRunUseCase` принимает `EventBus` напрямую.

**Почему:** `EventBus` — правильная атомарная граница. `IMessagePublisher + RabbitMQPublisher` — абстракция над абстракцией без реальной пользы.

### 3. Worker как чистый роутер

**Выбрали:** Worker знает только `{ jobType → targetEventType }`.

**Почему:** Worker — инфраструктура. Бизнес-логика в нём — антипаттерн (монолит в микросервисной обёртке).

### 4. Storage Service как абстракция над MinIO

**Выбрали:** Отдельный `services/storage`.

**Почему:** Единственное место знания про MinIO. Смена провайдера (→ AWS S3, GCS) = только `env` в storage-сервисе, код не трогается (`@aws-sdk/client-s3` + `forcePathStyle`).

### 5. Report definitions в коде, не в БД

**Выбрали:** Реестр в коде.

**Почему:** Типобезопасно, версионируется, тестируется. Деплой нужен в любом случае.

### 6. Изолированные сервисы

**Выбрали:** Каждый сервис — независимый модуль со своим `package.json` и `Dockerfile`.

**Почему:** Kubernetes-ready из коробки. `docker build -t report-generator ./services/report-generator` — без знания об остальных.

### 7. Puppeteer для PDF

**Почему:** HTML/CSS шаблон — дизайнер верстает как обычную страницу. Альтернативы (pdfmake, jsPDF) сложнее в вёрстке. WeasyPrint требует Python-контейнер.

---

## Продакшен и масштабирование

Эти решения осознанно упрощены в прототипе. Каждый пункт — задокументированный трейдоф, не технический долг.

### Инфраструктура

**EventBus дублируется между сервисами**
Сейчас каждый сервис содержит свою копию `EventBus.ts`. В продакшене — приватный npm-пакет `@company/event-bus`. Смена exchange name или retry-политики — одно место.

**Secrets management**
Сейчас credentials в `docker-compose.yml` plain text. В продакшене — Kubernetes Secrets / HashiCorp Vault / AWS Secrets Manager.

### Надёжность

**Retry и Dead Letter Queue**
Сейчас при ошибке воркер делает `nack` — сообщение теряется. В продакшене — DLQ binding в RabbitMQ + exponential backoff. После N попыток — в dead-letter queue для ручного разбора.

**Идемпотентность**
Повторная обработка одного события создаст дублирующий файл. В продакшене — проверка `correlationId` перед обработкой: если `status != PENDING`, пропустить.

### Безопасность

**Аутентификация и авторизация**
Сейчас отсутствует. В продакшене — JWT проверяется на API Gateway. `userId` из токена пишется в `report_runs`, пользователь видит только свои запуски.

### Масштабирование

**Горизонтальное масштабирование**
`docker compose up --scale report-generator=5` — RabbitMQ сам распределяет сообщения между инстансами (competing consumers pattern).

**База данных**
Сейчас один PostgreSQL. В продакшене — primary + read replicas, connection pooling через PgBouncer.

### Observability

**Distributed Tracing**
`correlationId` есть в каждом событии — фундамент готов. В продакшене — OpenTelemetry SDK в каждом сервисе, трейсы в Jaeger. `correlationId` → `trace_id`.

**Метрики и логи**
Prometheus + Grafana. Подписчик на `job.*` → централизованный лог всех событий (Elasticsearch / Loki).

### Developer Experience

**Дублирование реестра API / report-generator**
Список отчётов захардкожен в двух местах. В продакшене — report-generator предоставляет `GET /reports`, API проксирует.

**Lifecycle файлов**
Файлы в MinIO накапливаются вечно. В продакшене — S3 lifecycle policy или событие `job.expired` → Storage удаляет файл.

---

## Структура проекта

```
.
├── .github/workflows/ci.yml    # CI: build + test для каждого сервиса
├── docker-compose.yml
├── db/init.sql
└── services/
    ├── api/                         # HTTP API + event consumer (:3000)
    │   └── src/
    │       ├── domain/interfaces/
    │       ├── application/use-cases/
    │       ├── infrastructure/
    │       │   ├── repositories/
    │       │   └── messaging/
    │       ├── presentation/routes/
    │       ├── app.ts               # createApp() для тестов
    │       └── tests/
    ├── worker/                      # Event router
    │   └── src/
    │       ├── routing.ts           # { jobType → targetEventType }
    │       └── main.ts
    ├── report-generator/            # Domain service (Clean Architecture)
    │   └── src/
    │       ├── domain/interfaces/   # IDataSource, IRenderer, IReportRegistry
    │       ├── application/use-cases/
    │       ├── infrastructure/
    │       │   ├── data-sources/    # PostgresDataSource, HttpDataSource
    │       │   ├── renderers/       # XlsxRenderer, PdfRenderer (Puppeteer)
    │       │   └── registry/
    │       └── tests/
    ├── storage/                     # File Storage (:4000)
    │   └── src/
    │       ├── minio-client.ts      # upload (internal) + presign (public endpoint)
    │       └── routes/files.ts
    └── frontend/                    # SPA (:5173)
        └── src/
            ├── app/                 # providers, global styles
            ├── pages/main/
            ├── widgets/             # report-list, run-list
            ├── features/            # generate-report, filter-runs, download-run
            ├── entities/            # report, run
            └── shared/              # ui (shadcn), api client, config, lib
```
