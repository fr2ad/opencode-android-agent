---
name: android-review-context
description: Prepare one revision-pinned evidence brief and assign non-overlapping work for supervised Android reviews.
---

## Prepare once

The orchestrator owns scope, policy resolution, inventory and matching CI evidence. Use the review protocol for those operations. Start with name-status for committed comparisons. For large changes retrieve the relevant hunks by path, avoiding a full patch followed by the same individual patches. Group related symbols across modules. Track each completed query by revision, path and range or symbol. Reuse an answer only while its source is unchanged.

## Dispatch

Give each child just its slice of this information. Do not send a complete transcript, unrelated policy or another reviewer's conclusions.

1. Target kind, base and tip IDs or snapshot status, focus and explicit exclusions.
2. Owner, contracts, relevant paths, numbered hunks or exact retrieval commands, known callers, completed searches and unresolved questions.
3. Policy source and revision, applicable rule excerpts with citations, matching exceptions and unavailable evidence. Include relevant crash checks and CI observations.
4. Require a reachable trigger, cause, impact, disconfirming checks and targeted fix. For diffs establish introduction or exposure. Pair changed and downstream sites. Cite hard-rule conflicts separately. Return IDs, evidence and one coverage line including gaps. Zero findings is valid.
5. Give the role's tool and output targets below. Include only its row.

## Owners and first-pass targets

| Role | Owns | Calls | Approximate response tokens |
|---|---|---:|---:|
| review-orchestrator | Scope, dispatch, consolidation and report | 25 | 1500 |
| android-auto-reviewer | Target, depth routing, dispatch, consolidation and report | 30 | 1500 |
| review-correctness | Business logic, validation, errors and routine tests | 35 | 1500 |
| review-regression | Contract changes, external callers, persistence and upgrades | 45 | 1500 |
| review-android | Lifecycle, state ownership, navigation and recreation | 30 | 1000 |
| review-performance | Main-thread cost, allocation, rendering and recomposition | 35 | 1500 |
| review-concurrency | Cancellation, ordering, races and stream delivery | 35 | 1500 |
| review-security | Authorization, exposure and trust boundaries | 35 | 1500 |
| review-architecture | Module direction, dependency injection and build boundaries | 25 | 1000 |
| review-testing | Test behavior and gaps when explicitly assigned | 20 | 1000 |
| review-supervisor | Independent verification and high-risk omission check | 40 | 2000 |

When a specialist joins, remove its work from the generalists. Otherwise assign adjacent concerns explicitly to one generalist. For example, on an OCR change, performance checks bitmap size and decoding cost, concurrency checks stale scan results and correctness checks missing or invalid OCR output. Share a cross-cutting observation with its owner through the lead. Keep one finding per root cause.

These are soft targets per session. Count tool invocations including failures. Reserve the last fifth for verification and coverage. Stop broad searches near the limit. Extend only to resolve a named material risk or finish mandatory checks, recording the reason. Never truncate verified findings to fit a target. If evidence remains unavailable, identify the exact gap. Preserve the supervisor's independent source reads.
