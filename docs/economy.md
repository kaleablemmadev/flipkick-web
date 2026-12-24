# Economy and ledger

## Principles
- Every point movement is a ledger entry. Balances are derived from the ledger, never edited directly.
- Double-entry: each transaction has debit and credit legs that sum to zero.
- Integers only, in the smallest unit (1 point = 1 unit, scores converted at 10:1).
- Transactions are idempotent. Each one carries a unique key so retries cannot double-pay.

## Sources (system to user)
- Starter grant.
- Score conversion (10 scores = 1 point).
- Referral bonus (150, capped at 10 referrals).
- Buyback proceeds from the system (50% of last known price).
- Future: tier and streak rewards.

## Sinks (user to system)
- Season entry fees (go to the community pool, not the system).
- Player purchases: buyer pays asking price; 5% commission to the system; remainder to seller.
- Tournament entry fees (go to the tournament pool).

## System account
- Unlimited budget for now. Mints and burns are recorded.
- Monitor circulating points against spendable supply.
- Revisit a hard budget once real volume data exists.

## Controls against inflation
- Fixed conversion rate.
- 5% commission on every trade.
- 3 trades per user per week, no carry-over.
- Referral cap.
- Buyback at 50%.

## Prize pools
- Funded only by entry fees. No creator top-ups for now.
- Split by weighted rank among the top 50%.
- Ties share the combined share of the tied places equally.
- Tournament pools refund entrants if they don't reach the minimum.

## Audit
- Ledger rows are append-only.
- Corrections are reversing entries, never updates.
