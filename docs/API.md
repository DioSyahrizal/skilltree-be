# API Contract

## 1. Conventions

Base path: `/api/v1`

- JSON bodies and responses.
- UUID identifiers.
- ISO-8601 timestamps.
- Pagination: `?page=1&limit=20`.
- Default maximum page size: 100.
- Use consistent error responses.
- All user-owned operations are scoped to the authenticated user.

## 2. Error response

Recommended shape:

```json
{
  "statusCode": 409,
  "code": "SKILL_DEPENDENCY_CYCLE",
  "message": "Adding this prerequisite would create a cycle.",
  "details": {
    "skillId": "uuid",
    "prerequisiteSkillId": "uuid"
  },
  "timestamp": "2026-01-01T12:00:00.000Z",
  "path": "/api/v1/skills/uuid/dependencies"
}
```

Do not expose stack traces or internal SQL details in production.

## 3. Domains

| Method | Path | Description |
|---|---|---|
| POST | `/domains` | Create domain |
| GET | `/domains` | List domains |
| GET | `/domains/:domainId` | Get domain |
| PATCH | `/domains/:domainId` | Update domain |
| POST | `/domains/:domainId/archive` | Archive domain |

## 4. Skills

| Method | Path | Description |
|---|---|---|
| POST | `/skills` | Create skill |
| GET | `/skills` | List/filter skills |
| GET | `/skills/:skillId` | Get skill details |
| PATCH | `/skills/:skillId` | Update skill |
| POST | `/skills/:skillId/archive` | Archive skill |
| GET | `/skills/:skillId/prerequisites` | Get prerequisite closure |
| GET | `/skills/:skillId/graph` | Get graph around a skill |

Suggested list filters:
- `domainId`
- `status`
- `proficiency`
- `archived`
- `search`
- `page`
- `limit`

## 5. Dependencies

| Method | Path | Description |
|---|---|---|
| POST | `/skills/:skillId/dependencies` | Add prerequisite |
| DELETE | `/skills/:skillId/dependencies/:prerequisiteSkillId` | Remove prerequisite |

Add dependency request:

```json
{
  "prerequisiteSkillId": "uuid"
}
```

The endpoint must validate ownership, active state, self-reference, duplicate edge, and cycle creation.

## 6. Progress

| Method | Path | Description |
|---|---|---|
| GET | `/skills/:skillId/progress` | Get progress |
| PATCH | `/skills/:skillId/progress` | Update status/proficiency |

Example:

```json
{
  "status": "MASTERED",
  "proficiency": "INTERMEDIATE",
  "overrideReason": "I learned this through prior professional experience."
}
```

`overrideReason` is required when setting MASTERED while prerequisites are not mastered.

## 7. Resources

| Method | Path | Description |
|---|---|---|
| POST | `/skills/:skillId/resources` | Add resource |
| GET | `/skills/:skillId/resources` | List resources |
| PATCH | `/resources/:resourceId` | Update resource |
| DELETE | `/resources/:resourceId` | Delete resource |

## 8. Learning sessions

| Method | Path | Description |
|---|---|---|
| POST | `/learning-sessions` | Create session |
| GET | `/learning-sessions` | List sessions |
| GET | `/learning-sessions/:sessionId` | Get session |
| PATCH | `/learning-sessions/:sessionId` | Edit session |
| DELETE | `/learning-sessions/:sessionId` | Delete session |

Example:

```json
{
  "skillId": "uuid",
  "startedAt": "2026-01-01T09:00:00.000Z",
  "endedAt": "2026-01-01T09:45:00.000Z",
  "notes": "Practiced transaction isolation and rollback behavior.",
  "outcome": "Implemented a transaction-safe operation."
}
```

Prefer deriving duration from start/end timestamps. If manual duration-only sessions are supported, define that contract explicitly and validate it.

## 9. Milestones and evidence

| Method | Path | Description |
|---|---|---|
| POST | `/skills/:skillId/milestones` | Create milestone |
| GET | `/skills/:skillId/milestones` | List milestones |
| PATCH | `/milestones/:milestoneId` | Update milestone |
| POST | `/milestones/:milestoneId/complete` | Complete milestone |
| POST | `/milestones/:milestoneId/evidence` | Add evidence |
| DELETE | `/milestone-evidence/:evidenceId` | Delete evidence |

## 10. Recommendations and analytics

| Method | Path | Description |
|---|---|---|
| GET | `/recommendations/next` | Eligible next skills and reasons |
| GET | `/recommendations/roadmap/:targetSkillId` | Ordered prerequisite roadmap |
| GET | `/analytics/overview` | Summary metrics |
| GET | `/analytics/learning-time` | Time grouped by period/skill |
| GET | `/analytics/inactive-skills` | Skills without recent sessions |

## 11. Health

| Method | Path | Description |
|---|---|---|
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | Database/readiness check |

## 12. Contract requirements

- Generate OpenAPI documentation from actual controllers and DTOs.
- Keep request DTOs separate from Prisma input types.
- Add integration tests for status codes, validation, ownership, and error shape.
- Do not treat this initial endpoint list as immutable; update this document when a justified design decision changes.
