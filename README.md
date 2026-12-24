# Flipkick

A fantasy Premier League-style game built around communities, player trading, seasons, and tournaments. Heavily animated UI, global audience, starting with Africa and South America.

## Status

Design phase. See `docs/` for decisions, economy, scoring, tiers, and architecture.

## Repository layout

```
flipkick/
├── apps/web/            # Next.js web app (TypeScript, Tailwind, Motion, GSAP) - to be scaffolded
├── packages/domain/     # Scoring, pricing, lineup and tier rules (shared with mobile later)
├── docs/                # Design documentation
├── .github/workflows/   # CI and deploy pipelines
├── docker-compose.yml   # Local PostgreSQL and Redis
└── .env.example         # Placeholders only
```

## Documentation

- [Design summary](docs/design.md)
- [Locked-in decisions and open items](docs/decisions.md)
- [Architecture](docs/architecture.md)
- [Infrastructure and pipelines](docs/infrastructure.md)
- [Economy and ledger](docs/economy.md)
- [Scoring](docs/scoring.md)
- [Tiers](docs/tiers.md)
- [API conventions](docs/api.md)

## Getting started

Not yet runnable. Setup instructions will be added when `apps/web` is scaffolded.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
