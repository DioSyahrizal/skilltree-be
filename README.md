<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ yarn install
```

`yarn install` also runs `prisma generate` (see `postinstall`), which creates
the client in `src/generated/prisma/` from `prisma/schema.prisma`.

## Local database (PostgreSQL via Docker)

Requires a running Docker engine (Docker Desktop, OrbStack, Colima, ...).

```bash
# 1. Create the local env file (only needed once)
$ cp .env.example .env

# 2. Start PostgreSQL 18 and wait until it is healthy
$ yarn db:up

# 3. Create/apply migrations once schema.prisma has models
$ yarn prisma:migrate
```

| Script             | Purpose                                                  |
| ------------------ | -------------------------------------------------------- |
| `yarn db:up`       | Start Postgres in the background and wait for health      |
| `yarn db:down`     | Stop Postgres (data volume is kept)                       |
| `yarn db:reset`    | Stop Postgres and delete the data volume, then start again |
| `yarn db:logs`     | Follow Postgres logs                                      |
| `yarn db:psql`     | Open a psql shell as `POSTGRES_USER` into `POSTGRES_DB`   |
| `yarn prisma:validate` | Check `prisma/schema.prisma` and the config           |
| `yarn prisma:studio`   | Open Prisma Studio against the local database         |

Notes:

- Credentials, port and database name live in `.env` and are shared by
  `compose.yaml` and `prisma7.config.ts`; change both `POSTGRES_*` and
  `DATABASE_URL` together if you rename them.
- Postgres data is stored in the named volume `skilltree_postgres-data`, so
  `yarn db:down` is non-destructive.
- The container publishes Postgres only on `localhost`; do not expose it
  publicly (see `docs/ARCHITECTURE.md`).
- Applied migrations live in `prisma/migrations/` and are never edited.
  Add new models to `prisma/schema.prisma` and run `yarn prisma:migrate`.

### Using Prisma

`PrismaModule` is registered in `AppModule` and marked `@Global()`, so any
provider can inject the client without importing anything else:

```ts
constructor(private readonly prisma: PrismaService) {}
```

The generated client lives in `src/generated/prisma/`. It is git-ignored build
output (it must sit inside `src/` because `nest build` uses `rootDir: "./src"`),
and is recreated by `postinstall` and by every migration. Import from it, never
edit it.

### Changing the schema

1. Edit `prisma/schema.prisma`.
2. `yarn prisma:format` and `yarn prisma:validate`.
3. `yarn prisma:migrate --name add_user` — writes
   `prisma/migrations/<timestamp>_add_user/migration.sql`, applies it to the
   local database, and regenerates the client.
4. Review the generated SQL, then commit the migration folder.

`yarn test:e2e` boots the real module graph, so run `yarn db:up` first.

## Health and errors

```bash
curl http://localhost:3000/api/v1/health/live    # process liveness, no DB access
curl http://localhost:3000/api/v1/health/ready   # 200 with DB up, 503 when unreachable
```

Every error response (including validation, unknown routes, and unexpected
failures) uses the shape from `docs/API.md` §2:

```json
{
  "statusCode": 404,
  "code": "NOT_FOUND",
  "message": "User 123 not found",
  "timestamp": "2026-01-01T12:00:00.000Z",
  "path": "/api/v1/users/123"
}
```

- Validation failures return `code: "VALIDATION_FAILED"` and the Zod issues in
  `details.errors`.
- Unhandled errors return `500` / `INTERNAL_SERVER_ERROR` without internals.
- For a domain-specific code, throw an `HttpException` with a payload:
  `throw new ConflictException({ message: '...', code: 'SKILL_DEPENDENCY_CYCLE', details: {...} })`.

Environment variables are validated at boot by `src/config/env.schema.ts`;
the app refuses to start if `DATABASE_URL` is missing or `PORT` is invalid.
The global filter lives in `src/common/filters/all-exceptions.filter.ts`.

## Compile and run the project

```bash
# development
$ yarn run start

# watch mode
$ yarn run start:dev

# production mode
$ yarn run start:prod
```

## Run tests

```bash
# unit tests
$ yarn run test

# e2e tests
$ yarn run test:e2e

# test coverage
$ yarn run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ yarn install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

To add it to this project, run this and approve the code it prints at [observe.nestjs.com/link](https://observe.nestjs.com/link) - signing up for free if you have no account:

```bash
$ npx @nestjs/observe link
```

It installs `@nestjs/observe`, wires it into `AppModule` and `main.ts`, and writes the app key and secret into `.env`, which every `nest start` script (`start`, `start:dev`, `start:debug`) then loads. In production, set `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment instead.

Or do it by hand:

```bash
$ yarn install @nestjs/observe
```

Then follow the [setup guide](https://docs.nestjs.com/observability/sdk) - it takes a single import and an app key.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
