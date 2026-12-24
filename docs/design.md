# Flipkick design summary

## Concept
Users join or create communities for a football league (starting with the Premier League). Each community gives members 22 players, revealed three at a time. Users trade players, set weekly lineups, and earn points from real match performance. Communities run seasons, prize pools, and tournaments.

## Onboarding
- Sign-up by email, Google, or password.
- PIN for daily entry; full sign-in after sign-out.
- 1,000 starter points per community. Second and third communities receive less.
- Referral bonus: 150 points, capped at 10 referrals, paid after email verification and one completed lineup.
- Favourite club, with win/lose bonuses.
- Minimum age: 15 or 16 (to be confirmed per market).

## Communities
- Anyone can create one. It stays pending until 100 members join, or the owner holds premium.
- Members are per community. Points and squads are per community.
- Roles: owner, admins, and earned Elder roles. Damaging actions need approval.
- Sub-groups (squads) and partnerships (alliances) inside or between communities.
- Pooled premium: one payer owns it; contributors fund the payer's subscription without changing its coverage.
- Deleting a pooled-premium community needs payer approval.

## Seasons and prizes
- Season entry costs points. Entry fees form the prize pool.
- Full 38 matchweeks in the Premier League.
- Minimum 100 members before a season starts.
- Top 50% share the pool; weighted so the top 3 benefit most.
- Communities keep running across seasons. Members must re-enter each season.

## Players and trading
- Players arrive by a 3-at-a-time reveal until the squad reaches 22 (one strong player per reveal, plus two random picks).
- System sets prices from form. The formula is designed later.
- Users list players at an asking price; buyers pay; 5% commission applies.
- Fair-value hint shown, not binding.
- Buyback to the system at 50% of last known price.
- Limit: 3 trades per week across all squads, no carry-over.
- Repeated trades between the same pair are flagged and capped.
- Trades close at the lineup deadline.

## Lineups
- 11 starters and 11 bench, covering all positions, with fixed position counts.
- Bench order: user-set, with an automatic default.
- Whole lineup locks at the global deadline: Saturday kickoff minus one hour, UTC.
- Missed deadline: last week's lineup carries over.
- Injured or suspended starters are replaced from the bench.
- Cover by an out-of-position player: -2 points.
- Midweek and postponed matches count toward the week they fall in.

## Scoring
- Per-match event points by position (see `docs/scoring.md`).
- Favourite-club bonus: win +3, draw +1, capped at 3 per week.
- Score-to-points conversion: 10 scores = 1 point.

## Streaks and rankings
- Streak: consecutive weeks in the top half with a complete lineup.
- Primary ranking: total season points.
- Other boards: average per week, and by position (GK, DEF, MID, FWD).
- Tie-breakers: best single week, then most recent week.
- Career stats carry over; leaderboards reset each season.

## Tournaments
- Owned by Silver-tier community owners or above.
- Group stage then knockout, following the real-world format.
- New 22-player reveal from clubs in the competition; community players can also be used.
- Separate pools; trade limit shared across all squads.
- Minimum 20 entrants for a paid tournament; points refunded if it does not fill.
- Free or paid, owner-chosen visibility (public, invite-only, or linked to a community).
- Eliminated entrants stop scoring but keep their final standing.
- Group tiebreakers: points, then best single-week score.
- Official data from a feed; user-created tournaments use owner-entered scores checked by admins.

## Predictions
- Advice only, labelled as estimates.
- Silver: 1 per match. Gold: 2. Platinum: 3.
- Free users earn predictions through a winning streak or score threshold.
- Accuracy tracked and published.

## Subscriptions
- Tiers: Free, Silver, Gold, Platinum. Each adds one clear benefit.
- Silver: member cap increase, 1 prediction per match, tournament ownership.
- Gold: private communities, 2 predictions per match.
- Platinum: highest member caps, 3 predictions per match, priority tournament sign-up.
- 7-day Silver free trial.
- Pricing in local currency per region, monthly and annual. Set after payment setup.
- Hidden behind a feature flag until payment credentials are added.

## Economy
- System budget unlimited for now; every system mint or burn is recorded in the ledger.
- Point sources: starter grant, converted scores, referrals, tier and streak rewards (later).
- Point sinks: season entry, trade commission, buybacks (see `docs/economy.md`).

## Monetisation principle
Real money only for premium subscriptions. Everything else uses scores or points.

## Launch markets
Africa and South America first.
