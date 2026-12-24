# API conventions

## Public API (web and mobile)
- REST over HTTPS with JSON.
- Versioned paths: `/v1/...`.
- OpenAPI 3 spec is the contract, generated from schemas in `packages/domain`.
- Cursor-based pagination on all list endpoints.
- Errors use one shape: `{ "error": { "code", "message", "details" } }`.
- Authentication via session tokens; PIN unlocks an existing session on device.

## Writes
- Every write that moves points or changes a lineup accepts an `Idempotency-Key` header.
- Lineup and trade writes are validated server-side against deadlines and limits.

## Realtime
- Server-Sent Events for live scores and leaderboard updates.
- Clients reconnect with `Last-Event-ID` to resume.

## Internal (when services split)
- gRPC for synchronous service-to-service calls.
- Events between services through a queue.

## Rate limits
- Per user and per IP, stricter on sign-in, PIN attempts, and trade actions.
