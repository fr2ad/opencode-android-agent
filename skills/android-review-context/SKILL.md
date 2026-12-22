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

## Execution checkpoints

Apply to every depth. Send one compact brief per assignment using the numbered dispatch fields above. Include a stable assignment ID, revision-pinned fallback hunks when available and the following stop rule verbatim, including for the supervisor:

> After a deterministic error diagnose once and use a corrected, permitted operation or supplied evidence. Never retry a denial or repeat unchanged failed inputs. On the second equivalent failure drop that operation. After three consecutive tool failures stop the assignment and return BLOCKED with verified evidence, failed operation category, attempted alternative and exact remaining gap. Never change permissions, revisions or models to recover.

For both coordinators check dispatch readiness halfway through the call target and stop broad exploration at 80%. At the target record any extension reason and remaining mandatory checks. For android-auto-reviewer these checkpoints are 15, 24 and 30 calls. At 40 reconcile all assignments. Beyond 45 require a named material risk or mandatory check for each further batch. Do not duplicate assigned analysis or poll pending sessions.

Track elapsed wall time from available session timestamps at batch boundaries. Escalate at Fast 3, Standard 8, Deep 15 or Release 25 minutes. If time is unavailable use call checkpoints. At escalation or after three steps without new evidence, reconcile the query ledger and child statuses, stop optional searches, preserve verified results and explain any continued mandatory work. Use an alternative permitted evidence source or report the gap. Do not spend calls checking clocks.

## Recovery and dispatch

Before dispatch and after every batch, persist a compact checkpoint in parent session history. Include the command, target and exclusions, exact endpoints or local snapshot, policy revision, depth, required assignments, child session references, pending/completed/blocked work, verified evidence references, supervisor verdicts, attempted follow-ups, gaps and publication state. Preserve the first supervisor result. Never put this checkpoint in the published report.

On --resume, load the latest unfinished checkpoint for this command in the same parent session before any new dispatch. If missing, ambiguous or already completed, stop and explain. Never default to local changes. Validate original target, base, tip, policy and any working snapshot again. If changed or unverifiable, stop and request a fresh review. Reconcile child histories with the checkpoint, including results received since interruption. Local metrics are diagnostic only. Never infer verified coverage from a session exit code.

Wait without polling for pending assignments. Reuse completed evidence from unchanged sources. Resume a blocked original session only with new permitted evidence or a resolved transient failure. Never replace an unavailable session to repeat completed work. Dispatch only outstanding unstarted assignments. Preserve attempted follow-up limits across reconnects. Continue independent checks after a partial failure. If publication was attempted, verify the existing note and reviewed SHA before any retry. If uncertain, do not repost.

Start with at most two concurrent children. After a successful batch with no throttling or timeout, increase by one up to four. On a timeout, rate limit or transport failure halve the next batch limit (round down, minimum one). Keep pending children in the count. Defer new dispatch until capacity is available. Preserve required roles and supervision dependencies even when running sequentially.
