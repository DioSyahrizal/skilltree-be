# Product Requirements Document

## 1. Overview

**Product:** SkillTree  
**Type:** Personal learning planner and competency tracker  
**Primary user:** One individual managing their own learning  
**Primary goal:** Turn broad learning goals into a dependency-aware roadmap and record practical evidence of progress.

## 2. Problem statement

Learning tools often track tasks, notes, or time spent, but do not connect those activities to prerequisite knowledge and demonstrated competency.

SkillTree organizes learning around skills. Each skill can depend on other skills, have learning resources, contain milestones, and accumulate learning-session history.

## 3. Product goals

1. Represent skills and prerequisites accurately.
2. Prevent invalid or circular prerequisite relationships.
3. Show what must be learned before a target skill.
4. Record learning activity and practical evidence.
5. Recommend eligible next skills using transparent rules.
6. Provide useful progress summaries without relying on AI.

## 4. Non-goals

- Replacing a full LMS or course platform.
- Automatically proving that a user has mastered a skill.
- Generating personalized content with an LLM in the MVP.
- Social networking, public leaderboards, or coaching workflows.
- Multi-tenant SaaS billing.
- Native mobile development before the backend and web MVP are stable.

## 5. Core concepts

### Domain
A broad area of development, such as Backend Engineering, Frontend Engineering, or DevOps.

### Skill
A specific competency, such as HTTP Fundamentals, REST API Design, or Database Transactions.

### Prerequisite
A directed relationship stating that one skill should be developed before another.

### Resource
A reference used to learn a skill: article, documentation, video, course, book, or other URL/reference.

### Learning session
A historical record of a focused learning activity.

### Milestone
A measurable outcome that provides evidence of progress, ideally demonstrated through a practical task.

### Evidence
A URL, repository, document, note, or other reference attached to a completed milestone.

## 6. User stories

### Domain and skill management
- As a user, I can create and edit learning domains.
- As a user, I can create, edit, archive, and inspect skills.
- As a user, I can organize skills into domains.
- As a user, I can search and filter skills by status.

### Skill graph
- As a user, I can declare prerequisites for a skill.
- As a user, I can see direct and transitive prerequisites.
- As a user, I can see which skills become available after prerequisites are satisfied.
- As a user, I receive a clear error if a dependency would create a cycle.

### Learning activity
- As a user, I can attach resources to a skill.
- As a user, I can record a learning session with duration and notes.
- As a user, I can review learning history by date and skill.

### Milestones and progress
- As a user, I can define measurable milestones for a skill.
- As a user, I can attach evidence to a milestone.
- As a user, I can update a skill's learning status and proficiency.
- As a user, I can manually record prior experience with an explanation.

### Recommendations and analytics
- As a user, I can see skills whose prerequisites are satisfied.
- As a user, I can see why a skill is recommended.
- As a user, I can review learning time and progress summaries.

## 7. Functional requirements

### FR-01: Domains
- Create, read, update, and archive domains.
- Domain names must be non-empty.
- Archived domains should not appear in default active lists.
- Domain deletion behavior must be explicit; prefer archive over destructive deletion.

### FR-02: Skills
- A skill belongs to one domain in the MVP.
- Skills have a name, description, status, proficiency, and timestamps.
- Skills can be archived.
- Archived skills cannot be newly selected as prerequisites without an explicit unarchive action.

### FR-03: Dependencies
- A dependency points from a target skill to its prerequisite.
- Self-dependencies are invalid.
- Duplicate edges are invalid.
- Both referenced skills must exist and be active.
- Adding an edge that creates a cycle is rejected.
- Removing a skill must not silently corrupt graph relationships.

### FR-04: Progress
- Status values: NOT_STARTED, LEARNING, PRACTICING, MASTERED.
- Proficiency values: BEGINNER, INTERMEDIATE, ADVANCED, EXPERT.
- Status and proficiency are separate concepts.
- A user may mark a skill as mastered despite unmet prerequisites, but must provide an override reason. This supports prior experience and learning outside the application.
- Mastery should normally be supported by completed milestones, but do not make milestone completion an absolute requirement in the MVP.

### FR-05: Resources
- A resource belongs to one skill.
- Resource types: ARTICLE, DOCUMENTATION, VIDEO, COURSE, BOOK, OTHER.
- Store title, URL/reference, optional notes, and timestamps.
- Validate URL format when a URL is supplied.

### FR-06: Learning sessions
- A session belongs to one skill.
- Store start time, end time or duration, notes, and optional outcome.
- Duration must be positive and bounded by a reasonable maximum.
- Sessions are historical records; editing or deleting them should not rewrite skill state implicitly.

### FR-07: Milestones and evidence
- A milestone belongs to one skill.
- A milestone has a title, description, completion state, and completion timestamp.
- Evidence can include a URL, repository reference, document reference, or text note.
- Completing a milestone should be transactional when evidence requirements are enforced.

### FR-08: Recommendations
- Recommend active, non-mastered skills whose direct prerequisites are all mastered.
- Return a reason and the prerequisite state used for the decision.
- Do not use AI or opaque scoring in the MVP.
- A target skill's roadmap includes all unmet prerequisites in valid topological order.

### FR-09: Analytics
- Total active skills by status.
- Learning-session time by week and skill.
- Recently practiced skills.
- Skills with no recent activity.
- Domain-level progress summary.

## 8. Non-functional requirements

- Use database constraints for uniqueness and referential integrity where practical.
- Use transactions for operations that modify multiple related records.
- Validate all external input.
- Avoid exposing stack traces or secrets in production errors.
- Provide health/readiness endpoints.
- Log operational errors without logging passwords, tokens, or sensitive secrets.
- Support database backup and restore.
- Keep the application deployable as a small modular monolith.

## 9. MVP acceptance criteria

The MVP is acceptable when a user can:
1. Create a domain and skills.
2. Link skills with prerequisites.
3. Attempt a cycle and receive a validation error.
4. Request a target skill's prerequisite roadmap.
5. Record learning resources and sessions.
6. Create milestones and attach evidence.
7. Update progress with an override reason when bypassing prerequisites.
8. Receive deterministic next-skill recommendations.
9. View basic learning analytics.
10. Run the application locally and deploy it to the VPS using documented steps.

## 10. Seed dataset

Create a Backend Engineering domain with skills such as:
- HTTP Fundamentals
- REST API Design
- TypeScript for Backend
- Relational Database Fundamentals
- PostgreSQL Querying
- Database Transactions
- Authentication and Authorization
- API Validation and Error Handling
- Automated Testing
- Caching
- Background Jobs and Queues
- Observability
- Deployment Fundamentals
- System Design Fundamentals

Seed dependencies conservatively. Do not imply that one learning sequence is universally mandatory.
