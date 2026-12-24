# Scoring

## Per player, per match
| Event | Points |
|---|---|
| Minutes 60+ | +2 |
| Minutes 1 to 59 | +1 |
| Goal: GK / DEF | +6 |
| Goal: MID | +5 |
| Goal: FWD | +4 |
| Assist | +3 |
| Clean sheet: GK / DEF | +4 |
| Clean sheet: MID | +1 |
| Every 3 saves (GK) | +1 |
| Penalty saved (GK) | +5 |
| Every 2 goals conceded (GK / DEF) | -1 |
| Yellow card | -1 |
| Red card | -3 |
| Own goal | -2 |
| Penalty missed | -2 |

## Favourite club bonus
- Win +3, draw +1, loss 0.
- Capped at 3 club points per week.

## Weekly score
- Sum of player scores for starters, plus club bonus, plus any cover penalties (-2 each).
- Bench players score only when they replace a starter.

## Conversion
- 10 scores = 1 point, fixed.

## Data handling
- Scoring runs server-side only. The client never decides a result.
- Events come from the data feed, or from superadmin-entered data for competitions without a feed.
- Scoring jobs are idempotent: re-running a match must not double-count.

## Open
- Exact rule for partial-match minutes after substitutions.
