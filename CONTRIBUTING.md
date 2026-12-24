# Contributing

## Branches
- `main` is protected and always deployable.
- Work on `feature/<short-name>` or `fix/<short-name>` branches.

## Pull requests
- Every change goes through a pull request with passing CI.
- Each PR gets a preview deployment; check animations there on a real URL.
- Changes to scoring, pricing, or the ledger need a unit test and a second review.

## Commits
- Use Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

## Code standards
- TypeScript strict mode. No `any` without a comment explaining why.
- Business rules live in `packages/domain`, never in UI components.
- Money and points are integers in the smallest unit. No floats.
- All times stored in UTC.
- Animations respect `prefers-reduced-motion`.

## Secrets
- Never commit real keys. Add placeholders to `.env.example`.
- Payment and data-provider credentials are added through the hosting platform's secret store.
