# Infrastructure and pipelines

## Environments
- local: Docker Compose (PostgreSQL, Redis).
- preview: one per pull request.
- staging: mirrors production configuration with separate data.
- production: deploys from `main` only.

## Hosting
- Web app: Vercel (load balancing and scaling handled by the platform).
- Workers and realtime (SSE): a container host that supports long-lived connections (for example, Render or Fly.io).
- Database: managed PostgreSQL (Neon or Supabase) with connection pooling.
- Cache: managed Redis.

## Docker
- `docker-compose.yml` for local services.
- One `Dockerfile` per worker or service.
- Web app on Vercel does not need a container.

## CI/CD (GitHub Actions)
- On every push and pull request: lint, type-check, unit tests (especially `packages/domain`), build.
- Migrations run against a test database in CI.
- Preview deployments per pull request.
- Production deploy from `main` after CI passes.

## Backups and recovery
- Point-in-time recovery enabled on PostgreSQL.
- Ledger backed up and restore-tested before launch.

## Observability
- Error tracking: Sentry.
- Structured logs and uptime alerts.
- Dashboards for scoring job runs, feed freshness, and ledger balance checks.

## Secrets
- Stored in the hosting platform's secret manager, never in the repo.
- `.env.example` lists names only.
