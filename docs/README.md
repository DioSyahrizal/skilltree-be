# SkillTree

A personal learning and skill progression system that connects competencies, prerequisites, resources, practice sessions, and evidence of learning.

## Product principle

SkillTree should answer:

> What am I trying to learn, what do I need to know first, and what evidence shows that I can do it?

The MVP is a personal application. The data model should be designed so multi-user support can be added later, but multi-user collaboration is not an MVP requirement.

## Documentation map

- [Product requirements](./PRD.md)
- [Architecture](./ARCHITECTURE.md)
- [Domain model](./DOMAIN_MODEL.md)
- [Database design](./DATABASE.md)
- [API contract](./API.md)
- [Implementation roadmap](./ROADMAP.md)
- [Codex working agreement](./CODEX_GUIDE.md)

## MVP boundaries

### Included
- Learning domains and skills
- Directed acyclic skill prerequisite graph
- Skill status and proficiency tracking
- Learning resources
- Learning sessions
- Milestones and evidence
- Deterministic next-skill recommendations
- Basic analytics
- API documentation, tests, and VPS deployment

### Not included initially
- Public profiles or social features
- Coach/teacher accounts
- Billing or subscriptions
- AI-generated roadmaps
- Native mobile app
- GitHub OAuth or automatic repository analysis
- Microservices, Kubernetes, or event streaming

## Technology baseline

- Backend: NestJS + TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Validation: Zod or NestJS DTO validation; choose one approach consistently
- API: REST, versioned under `/api/v1`
- Web client: Next.js, after backend milestones
- Mobile: React Native / Expo, after web MVP
- Deployment: Docker Compose on Contabo, behind existing Cloudflare Tunnel

Pin actual dependency versions in the lockfile. Do not copy version numbers from old tutorials without checking current compatibility.

## Local development

The exact scripts are established during Milestone 0. The expected developer workflow is:

1. Install dependencies with pnpm.
2. Copy `.env.example` to `.env`.
3. Start PostgreSQL with Docker Compose.
4. Run Prisma migrations.
5. Seed the local database.
6. Start the NestJS API.
7. Run unit and integration tests.

## Definition of done

A feature is done only when:
- Its business rules are documented.
- Inputs are validated at the API boundary.
- Persistence changes have a migration.
- Critical behavior has automated tests.
- Errors are predictable and documented.
- README/API documentation is updated.
