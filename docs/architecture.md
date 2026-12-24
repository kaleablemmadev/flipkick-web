# Architecture

## Approach
Start with a modular monolith. Extract microservices only when a part needs to scale or deploy independently.

## Frontend
- Next.js (App Router), TypeScript, Tailwind CSS.
- Motion for UI transitions; GSAP for timeline-heavy reveals; React Three Fiber only for hero moments.
- Performance budget: 60fps on mid-range Android; first load under about 2 seconds on 3G.
- Reduced-motion setting, plus automatic respect for the OS preference.

## Backend modules (inside the monolith)
`accounts`, `communities`, `players`, `lineups`, `trading`, `scoring`, `tournaments`, `economy`, `predictions`, `subscriptions` (behind flag).

Rules:
- Each module owns its tables.
- Other modules call its functions, never its tables directly.
- The economy module is the only writer to the ledger.

## Data
- PostgreSQL: primary store for accounts, communities, lineups, trades, tournaments, and the ledger.
- Redis: leaderboards (sorted sets), live scores, rate limits, caches. Never the source of truth.
- S3-compatible object storage: avatars, shareable cards, exports.
- pgvector: only if semantic search is added later.
- NoSQL: not planned; the data is relational.

## Background work
- Queue-based jobs (Inngest or Trigger.dev) for weekly scoring, deadlines, prize splits, tier evaluation, and feed ingestion.
- All jobs idempotent and retryable.

## Future service extraction (candidates, in order)
1. Live-score ingestion and scoring: bursty during matches.
2. Predictions: compute-heavy.
3. Notifications.

The ledger stays inside the core.

## Regions
- Launch region close to the first market: Johannesburg (Africa) or São Paulo (South America). Database and API co-located.
- CDN for static assets in all regions.

## Compliance
- POPIA (South Africa), LGPD (Brazil), and GDPR-style rules for other markets.
- Age-gated consent for minors.
