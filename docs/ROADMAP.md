# Implementation Roadmap

## Working approach

Backend-first. Complete and test a vertical slice before building a large UI.

Estimated duration: 4–6 weeks part-time. This is a planning estimate, not a deadline.

## Milestone 0 — Repository and runtime foundation

Tasks:

- [x] Create repository.
- [x] Initialize NestJS with TypeScript.
- [x] Configure yarn and Node version.
- [x] Add formatting and linting.
- [x] Add environment configuration and validation.
- [x] Add Docker Compose for local PostgreSQL.
- [x] Add Prisma and initial migration.
- [x] Add health endpoints.
- [ ] Add CI for lint, typecheck, and tests.
- [ ] Document local setup.

Acceptance:

- A new developer can clone, configure, migrate, seed, and run the API by following README.
- CI passes on a clean checkout.

## Milestone 1 — Domains and skills

Tasks:

- [ ] Implement domain CRUD and archive.
- [ ] Implement skill CRUD and archive.
- [ ] Create initial progress record with each skill.
- [ ] Add list filters and pagination.
- [ ] Enforce user ownership.
- [ ] Add unit and integration tests.

Acceptance:

- User can create a domain and manage skills inside it.
- Cross-user access is rejected even if the MVP has one user.

## Milestone 2 — Skill dependency engine

Tasks:

- [ ] Define graph direction clearly in code and docs.
- [ ] Implement add/remove dependency use cases.
- [ ] Implement self-edge and duplicate validation.
- [ ] Implement cycle detection.
- [ ] Implement prerequisite closure.
- [ ] Implement topological ordering.
- [ ] Add tests for disconnected nodes, multiple prerequisites, shared prerequisites, missing nodes, and cycles.

Acceptance:

- Valid graph operations work.
- Any operation that creates a cycle is rejected.
- Roadmap output always places prerequisites before dependents.

## Milestone 3 — Learning records

Tasks:

- [ ] Implement resources.
- [ ] Implement learning sessions.
- [ ] Implement milestones.
- [ ] Implement milestone evidence.
- [ ] Add duration and URL validation.
- [ ] Add pagination and date filtering.
- [ ] Test transaction boundaries.

Acceptance:

- User can record learning activity and practical outcomes without modifying historical records accidentally.

## Milestone 4 — Progress and recommendations

Tasks:

- [ ] Implement status/proficiency updates.
- [ ] Implement mastery override reason.
- [ ] Implement recommendation eligibility.
- [ ] Return recommendation explanations.
- [ ] Implement target-skill roadmap.
- [ ] Implement analytics overview and learning-time aggregation.

Acceptance:

- Recommendations are deterministic and explainable.
- Analytics match the underlying session and skill data.

## Milestone 5 — Web client

Tasks:

- [ ] Create Next.js application.
- [ ] Add API client and typed request/response handling.
- [ ] Add dashboard.
- [ ] Add domain and skill management.
- [ ] Add skill graph view.
- [ ] Add skill detail, resources, and milestones.
- [ ] Add learning-session form/history.
- [ ] Add loading, empty, and error states.

Acceptance:

- Core MVP workflows can be completed through the web UI.

## Milestone 6 — VPS deployment

Tasks:

- [ ] Build production Docker images.
- [ ] Configure production environment variables.
- [ ] Deploy API and web.
- [ ] Configure Cloudflare Tunnel hostnames.
- [ ] Configure health checks and restart policies.
- [ ] Configure database backup schedule.
- [ ] Perform a restore test.
- [ ] Document deployment and rollback.

Acceptance:

- Application is accessible through HTTPS.
- Database is not publicly exposed.
- Backup restoration has been tested.

## Later milestones — Mobile and extensions

- React Native / Expo client.
- Offline session capture and synchronization.
- Push reminders.
- GitHub evidence integration.
- Import/export.
- Optional AI-assisted skill breakdown.

## Suggested weekly order

1. Foundation
2. Domains and skills
3. Graph engine
4. Learning records
5. Progress, recommendations, analytics
6. Deployment and polish

Do not begin the mobile client before the API and core data model are stable.
