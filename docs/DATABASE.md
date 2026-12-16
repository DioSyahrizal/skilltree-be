# Database Design

## 1. Conventions

- PostgreSQL.
- UUID primary keys.
- `createdAt` and `updatedAt` timestamps.
- UTC timestamps.
- Foreign keys and unique constraints for integrity.
- Index foreign keys and common filtering columns.
- Use Prisma migrations committed to Git.
- Prefer archive timestamps over destructive deletes for historical entities.

## 2. Proposed Prisma model outline

This is a starting design, not a command to generate a final schema without review. Validate relation names and Prisma syntax against the installed Prisma version.

```prisma
enum SkillStatus {
  NOT_STARTED
  LEARNING
  PRACTICING
  MASTERED
}

enum Proficiency {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}

enum ResourceType {
  ARTICLE
  DOCUMENTATION
  VIDEO
  COURSE
  BOOK
  OTHER
}

model User {
  id        String   @id @default(uuid()) @db.Uuid
  email     String   @unique
  passwordHash String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  domains   Domain[]
  skills    Skill[]
}

model Domain {
  id          String   @id @default(uuid()) @db.Uuid
  userId      String   @db.Uuid
  name        String
  description String?
  archivedAt  DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User    @relation(fields: [userId], references: [id])
  skills      Skill[]

  @@unique([userId, name])
  @@index([userId, archivedAt])
}

model Skill {
  id          String   @id @default(uuid()) @db.Uuid
  userId      String   @db.Uuid
  domainId    String   @db.Uuid
  name        String
  description String?
  archivedAt  DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id])
  domain      Domain   @relation(fields: [domainId], references: [id])
  progress    SkillProgress?
  prerequisites SkillDependency[] @relation("SkillRequires")
  dependents  SkillDependency[] @relation("SkillIsPrerequisite")
  resources   LearningResource[]
  sessions    LearningSession[]
  milestones  Milestone[]

  @@unique([userId, domainId, name])
  @@index([userId, domainId])
  @@index([userId, archivedAt])
}

model SkillDependency {
  id                   String @id @default(uuid()) @db.Uuid
  skillId              String @db.Uuid
  prerequisiteSkillId  String @db.Uuid
  createdAt            DateTime @default(now())

  skill       Skill @relation("SkillRequires", fields: [skillId], references: [id], onDelete: Restrict)
  prerequisite Skill @relation("SkillIsPrerequisite", fields: [prerequisiteSkillId], references: [id], onDelete: Restrict)

  @@unique([skillId, prerequisiteSkillId])
  @@index([prerequisiteSkillId])
}

model SkillProgress {
  id              String       @id @default(uuid()) @db.Uuid
  skillId         String       @unique @db.Uuid
  status          SkillStatus  @default(NOT_STARTED)
  proficiency     Proficiency?
  overrideReason  String?
  masteredAt      DateTime?
  updatedAt       DateTime     @updatedAt

  skill           Skill        @relation(fields: [skillId], references: [id], onDelete: Cascade)
}

model LearningResource {
  id          String       @id @default(uuid()) @db.Uuid
  skillId     String       @db.Uuid
  title       String
  url         String?
  type        ResourceType @default(OTHER)
  notes       String?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  skill       Skill        @relation(fields: [skillId], references: [id], onDelete: Cascade)

  @@index([skillId])
}

model LearningSession {
  id              String   @id @default(uuid()) @db.Uuid
  skillId         String   @db.Uuid
  startedAt       DateTime
  endedAt         DateTime?
  durationMinutes Int?
  notes           String?
  outcome         String?
  createdAt       DateTime @default(now())

  skill           Skill    @relation(fields: [skillId], references: [id], onDelete: Restrict)

  @@index([skillId, startedAt])
}

model Milestone {
  id          String   @id @default(uuid()) @db.Uuid
  skillId     String   @db.Uuid
  title       String
  description String?
  completedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  skill       Skill              @relation(fields: [skillId], references: [id], onDelete: Restrict)
  evidence    MilestoneEvidence[]

  @@index([skillId, completedAt])
}

model MilestoneEvidence {
  id          String   @id @default(uuid()) @db.Uuid
  milestoneId String   @db.Uuid
  title       String?
  reference   String?
  notes       String?
  createdAt   DateTime @default(now())

  milestone   Milestone @relation(fields: [milestoneId], references: [id], onDelete: Cascade)

  @@index([milestoneId])
}
```

## 3. Important schema review items

Before implementing migrations, resolve these deliberately:

1. Whether `LearningSession` allows either `endedAt` or `durationMinutes`, and how duration is calculated.
2. Whether a milestone requires at least one evidence record to be completed.
3. Whether resources and evidence need file uploads in a later release.
4. Whether a skill can belong to multiple domains. MVP says no.
5. Whether progress records should be created automatically when a skill is created.
6. Whether user ownership should be repeated on child tables for simpler authorization queries or derived through parent relations. Prefer consistency and verify query safety.

## 4. Database-level integrity

Use database constraints for:
- Unique email.
- Unique domain name per user.
- Unique skill name per domain/user.
- Unique dependency pair.
- Foreign key integrity.

Application-level validation is still needed for:
- Self-dependency.
- Cycles.
- Same-user relationship checks.
- Mastery override rules.
- Duration bounds.

Do not assume a normal foreign key can enforce a DAG.

## 5. Migrations

- Never edit an already-applied migration.
- Create a new migration for every schema change.
- Review generated SQL for destructive changes.
- Test migrations against a clean database.
- Keep seed data deterministic and safe to rerun.
