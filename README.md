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
