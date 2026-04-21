# Report Platform

Асинхронная платформа генерации отчётов на микросервисной архитектуре.

## Быстрый старт

```bash
docker compose up --build
```

| Сервис | URL |
|--------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3000 |
| Storage | http://localhost:4000 |
| RabbitMQ Management | http://localhost:15672 (reports / reports) |
| MinIO Console | http://localhost:9001 (minioadmin / minioadmin) |

## Сервисы

| Сервис | Описание |
|--------|----------|
| `services/api` | HTTP API + подписчик на события шины |
| `services/worker` | Роутер событий (`jobType → eventType`) |
| `services/report-generator` | Генерация отчётов (Clean Architecture) |
| `services/storage` | Файловое хранилище поверх MinIO |
| `services/frontend` | React SPA (Feature-Sliced Design) |

## Тесты

Тесты запускаются в CI без внешних зависимостей (без Docker, БД, RabbitMQ).

```bash
# API
cd services/api && npm ci && npm test

# report-generator
cd services/report-generator && npm ci && npm test

# Frontend
cd services/frontend && npm ci && npm test
```

## Архитектура

Подробное описание решений, компонентов и продакшен-трейдофов — в [ARCHITECTURE.md](ARCHITECTURE.md).
