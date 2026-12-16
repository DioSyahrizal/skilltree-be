# Codex Working Agreement

## 1. Role

Act as an implementation assistant and reviewer. The human developer owns product decisions and architecture.

Do not silently expand scope, replace technologies, or redesign domain concepts.

## 2. Source of truth

Read these documents before implementation:
1. `README.md`
2. `PRD.md`
3. `ARCHITECTURE.md`
4. `DOMAIN_MODEL.md`
5. `DATABASE.md`
6. `API.md`
7. `ROADMAP.md`

If code and documentation disagree, report the discrepancy and propose a correction. Do not arbitrarily choose one.

## 3. Workflow for each task

Before coding:
1. Identify the relevant roadmap milestone.
2. Inspect the existing codebase.
3. Summarize the intended change.
4. Identify affected modules, schema, API, and tests.
5. Call out assumptions or ambiguities.

During coding:
1. Make the smallest coherent change.
2. Follow existing project conventions.
3. Keep controllers thin.
4. Put business rules in services/domain logic.
5. Validate all external input.
6. Use Prisma migrations for schema changes.
7. Add tests for success and failure cases.
8. Avoid unrelated refactoring.

After coding:
1. Run relevant unit tests.
2. Run integration tests when applicable.
3. Run lint and typecheck.
4. Report commands and results honestly.
5. List files changed.
6. Note remaining risks or follow-up work.
7. Update documentation if behavior or contracts changed.

## 4. Constraints

- Do not introduce microservices.
- Do not add Redis/BullMQ until a real asynchronous use case exists.
- Do not add AI features to the MVP.
- Do not build the mobile app before the backend and web MVP.
- Do not add dependencies without explaining why.
- Do not use `any` to bypass type errors without explicit justification.
- Do not expose Prisma-generated model types as public API contracts by default.
- Do not trust client-supplied ownership IDs.
- Do not log passwords, access tokens, refresh tokens, or secrets.
- Do not claim tests pass unless they were run and passed.

## 5. Testing expectations

For graph logic, cover:
- Empty graph.
- Single node.
- Disconnected nodes.
- Linear chain.
- Multiple prerequisites.
- Shared prerequisite.
- Duplicate edge.
- Self-edge.
- Cycle attempt.
- Missing node.
- Archived node.
- Deterministic ordering where a stable order is part of the contract.

For API behavior, cover:
- Valid request.
- Invalid payload.
- Not found.
- Conflict.
- Unauthorized/forbidden.
- Ownership isolation.
- Pagination boundaries.

## 6. Task sizing

Work in small tasks that can be reviewed independently. Prefer one feature slice at a time.

A good task:
"Implement cycle detection in the skill graph service, add unit tests for direct and indirect cycles, and do not modify persistence."

A poor task:
"Build the whole backend."

## 7. Required response format after a coding task

Report:
- Summary
- Design decisions
- Files changed
- Tests executed and results
- Known limitations
- Suggested next task

## 8. First task

Start with repository inspection and Milestone 0 planning. Do not generate the entire application in one pass.

First deliver:
- Proposed repository structure.
- Exact dependency/tooling choices with compatibility checked.
- Local development commands.
- Environment variable list.
- Docker Compose plan.
- Initial CI checks.

Wait for developer review before implementing the full foundation.
