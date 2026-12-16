# Domain Model

## 1. Core entities

### User
Represents the owner of data. The first release may have one account, but user ownership is modeled from the start.

### Domain
A broad learning area, e.g. Backend Engineering.

### Skill
A competency within a domain.

### SkillDependency
A directed edge from a skill to one of its prerequisites.

Recommended naming:
- `skillId`: the skill that requires knowledge.
- `prerequisiteSkillId`: the skill that must be learned first.

### SkillProgress
The user's current learning status and self-assessed proficiency for a skill.

### LearningResource
A resource associated with a skill.

### LearningSession
A historical record of time spent learning or practicing a skill.

### Milestone
A measurable outcome associated with a skill.

### MilestoneEvidence
A reference or note supporting a milestone's completion.

## 2. Relationship overview

```text
User 1---N Domain
User 1---N Skill
Domain 1---N Skill
Skill 1---N SkillDependency (as requiring skill)
Skill 1---N SkillDependency (as prerequisite)
Skill 1---1 SkillProgress
Skill 1---N LearningResource
Skill 1---N LearningSession
Skill 1---N Milestone
Milestone 1---N MilestoneEvidence
```

## 3. Status and proficiency

Status answers: "What stage of learning am I currently in?"

- NOT_STARTED
- LEARNING
- PRACTICING
- MASTERED

Proficiency answers: "How capable do I believe I am?"

- BEGINNER
- INTERMEDIATE
- ADVANCED
- EXPERT

These values must not be conflated. A user may be practicing an advanced skill, or learning a new skill at beginner level.

## 4. Graph semantics

A dependency row `(skillId=A, prerequisiteSkillId=B)` means:

> Skill A requires skill B.

The graph is directed and must remain acyclic.

Rules:
- A cannot require itself.
- A pair cannot be duplicated.
- Both skills must belong to the same user.
- Archived skills cannot be newly connected.
- A skill may have multiple prerequisites.
- A prerequisite may be shared by many skills.

## 5. Graph algorithms

### Cycle detection
Before adding edge A -> B (meaning A requires B), determine whether B already depends on A through any path. If so, reject the edge.

Use DFS or a graph traversal over the prerequisite direction.

### Prerequisite closure
For a target skill, recursively collect all transitive prerequisites. Return each skill once.

### Topological order
Return prerequisites before dependent skills. Kahn's algorithm or DFS post-order are acceptable.

### Recommendation eligibility
A skill is eligible when:
- It is active.
- It is not already MASTERED.
- Every direct prerequisite is MASTERED.
- It is not blocked by an archived prerequisite.

Return the reason and prerequisite state so recommendations are explainable.

## 6. Progress rules

- Updating status does not automatically create or complete milestones.
- Marking MASTERED while prerequisites are unmet requires an explicit override reason.
- Prior experience is a valid reason to override the suggested learning order.
- A milestone can be completed independently of skill status.
- Skill proficiency is user-assessed in the MVP; avoid pretending it is objectively measured.

## 7. Deletion and archival

Prefer archival for domains and skills to preserve learning history.

When archiving a skill:
- It should no longer be recommended.
- It should not be available as a new prerequisite.
- Existing dependencies and history should remain inspectable.
- Define whether dependent active skills become blocked and explain this in API responses.

Avoid cascading deletion of learning sessions, milestones, and evidence.
