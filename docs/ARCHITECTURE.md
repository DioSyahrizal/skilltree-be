# Architecture

## 1. Architectural style

Use a **modular monolith**.

The application has one NestJS deployable backend and one PostgreSQL database. Modules own cohesive business capabilities. Do not split services into microservices for the MVP.

NestJS modules, providers, validation, guards, testing, OpenAPI, and database integration are documented in the official NestJS documentation:
- https://docs.nestjs.com/
- https://docs.nestjs.com/techniques/validation
- https://docs.nestjs.com/fundamentals/testing
- https://docs.nestjs.com/recipes/prisma

## 2. High-level components

```text
Next.js Web (later)          React Native / Expo (later)
       |                                |
       +---------------+----------------+
                       |
                 REST API /api/v1
                       |
                 NestJS application
                       |
      +----------------+----------------------+
      |                |                      |
  Domain modules   Application services   Infrastructure
      |                |                      |
  Skills          Recommendation service   Prisma
  Domains         Graph algorithms         PostgreSQL
  Progress        Analytics                 Logging
  Resources       Use-case orchestration   Configuration
  Sessions
  Milestones
                       |
                 PostgreSQL
```

## 3. Backend module boundaries

Suggested modules:

```text
src/
  app.module.ts
  main.ts
  common/
    decorators/
    filters/
    guards/
    interceptors/
    pipes/
  config/
  prisma/
  auth/
  domains/
  skills/
  skill-graph/
  progress/
  resources/
  learning-sessions/
  milestones/
  recommendations/
  analytics/
```

Keep `skill-graph` separate from basic skill CRUD because graph rules and traversal algorithms are a distinct domain capability.

## 4. Layering

- **Controller:** HTTP routing, request/response mapping, status codes.
- **Application service:** coordinates a use case and transactions.
- **Domain logic:** graph validation, eligibility rules, progress rules.
- **Persistence:** Prisma queries and database-specific operations.

Avoid putting business rules in controllers. Avoid making Prisma models leak into every API response; use explicit response DTOs.

## 5. Dependency direction

Controllers depend on application services. Application services depend on domain logic and persistence abstractions or focused persistence providers. Domain logic should not depend on NestJS decorators or Prisma.

Do not introduce elaborate repository abstractions for every table. Add an abstraction when it improves testing, isolates complex queries, or represents a meaningful boundary.

## 6. API conventions

- Prefix: `/api/v1`
- JSON request and response bodies.
- ISO-8601 timestamps in UTC.
- Consistent pagination for list endpoints.
- Consistent error response shape.
- OpenAPI/Swagger documentation.
- Validate at the API boundary.
- Use PATCH for partial updates.

## 7. Authentication and single-user mode

The MVP is personal, but use a user identity in the data model so future ownership is possible.

Keep registration closed or use a seeded owner account for the first deployment. Do not expose public sign-up until rate limiting, password reset, email verification, and abuse controls are considered.

All user-owned records must be scoped by the authenticated user ID, even while there is only one user. Never trust a user ID supplied in the request body to determine ownership.

## 8. Transactions and consistency

Use database transactions for:
- Creating a skill and associated initial progress record.
- Adding dependencies after graph validation and before persistence.
- Completing a milestone and recording completion metadata.
- Any operation that updates multiple related records.

Graph cycle validation must be performed against a consistent view of the graph. For a single-user MVP, transaction boundaries and a clear concurrency strategy are sufficient. Document any race-condition limitation; do not claim the check is concurrency-proof without implementing and testing the required locking/serialization strategy.

## 9. Background jobs

Do not add Redis/BullMQ in the first milestone. The MVP can calculate recommendations and analytics synchronously.

Add a queue only when there is a real asynchronous workload, such as scheduled weekly summaries, reminders, or resource processing.

## 10. Frontend and mobile

Web comes after the backend API is stable. Next.js owns rendering and client interaction; NestJS owns business rules and persistence.

React Native/Expo comes after the web MVP and should consume the same API. Offline session capture is a later feature and requires an explicit sync/conflict design.

## 11. Deployment

Initial deployment:
- Docker Compose
- NestJS API container
- PostgreSQL container or existing managed PostgreSQL service
- Reverse proxy / Cloudflare Tunnel
- Persistent database volume
- Automated database backups
- Health check
- Environment variables supplied outside the image

Do not expose PostgreSQL publicly. Keep secrets out of Git. Document backup restoration, not just backup creation.
