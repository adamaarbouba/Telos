# SDMS - Smart Delivery Management System

REST API for SmartLogi: parcel registration, assignment to a livreur by zone,
a strict delivery lifecycle with full history, and search and filtering.

**Status:** initial setup. No business endpoints yet.

## Stack

Python, FastAPI, PostgreSQL 16, Docker.

## Run with Docker

```bash
cp .env.example .env
docker compose up --build
```

Swagger: http://localhost:8000/docs

## Run locally (database in Docker)

```bash
cp .env.example .env
docker compose up -d db
uv sync
uv run uvicorn app.main:app --reload
```

## Migrations

With the database running:

```bash
uv run alembic upgrade head
```

## Transaction rule

Only the top-level service method commits, once, at the end. Repositories and the
history service only add and flush. So a parcel change and its history line are saved
together, or not at all (rollback on failure).

## Tests

With the database running (the tests create and use `sdms_test`):

```bash
uv run pytest
```
