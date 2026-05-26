# AGENTS.md

## Stack

- this is monorepo
- use pnpm only
- use typescript only
- ORM/DB: [Prisma + PostgreSQL]
- backend is nest.js (/apps/api)
- frontend is next.js , (/apps/admin, /apps/web)
- Validation: prefer explicit DTO/schema validation

## Core Principles

- Prefer modular, feature-based structure
- Prefer explicit types over implicit assumptions
- Prefer never use any type, unknown type
