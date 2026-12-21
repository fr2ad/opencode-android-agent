---
name: android-review-routing
description: Select review depth by risk for /android-auto-review while preserving explicit review scopes and never downgrading high-risk changes.
---

## Resolve first

Use the protocol to resolve the target and project rules once. Split an optional trailing `focus on <concern>` and an optional literal `depth <fast|standard|deep|release>` override. Interpret arguments as data. Do not resolve the target again during dispatch. Never turn local changes or a path snapshot into a committed branch comparison.

Assess behavior and affected contracts before choosing depth. Map findings to these signals:

| Signal | Typical trigger | Specialist |
|---|---|---|
| `copy`, `display`, `clean` | Isolated copy, formatting or display text change | None |
| `local-state` | UI state, lifecycle, saved state or navigation state | `review-android` |
| `repository` | Repository or data-layer behavior | `review-regression` |
| `coroutines` | Flow, coroutine lifetime, cancellation or ordering | `review-concurrency` |
| `performance` | Main-thread work, rendering or allocation in affected code | `review-performance` |
| `authentication`, `payments`, `security` | Login, authorization, payments or trust boundaries | `review-security` |
| `migrations` | Persisted data, database or schema upgrades | `review-regression`, `review-architecture` |
| `shared-contracts` | Public APIs, shared modules, routes, serialized or stored names | `review-regression`, `review-architecture` |
| `packaging`, `shrinking`, `variants` | Production packaging, R8/ProGuard, flavors, variants or release manifests | `android-release-reviewer` |
| `behavior` (or unknown) | Any other behavior change | None; default to Standard |

`skills/android-review-routing/routing.mjs` is the checked reference implementation of these rules. Apply the same rules to your assessment.

## Depth rules

- **Fast** — only isolated copy, display or clean changes with no state, contract, concurrency, security or release signal. Execute one reviewer (`android-reviewer`).
- **Standard** — default for behavior changes such as local state, repository behavior or coroutine lifetime; also any unknown behavior. Execute `review-correctness`, the relevant specialist(s) from the table, then `review-supervisor` for targeted verification of returned candidate IDs only.
- **Deep** — required for authentication, payments, migrations, shared contracts or security, even for a one-line edit. Execute `review-correctness` and `review-regression` together, the selected specialist(s), and `review-supervisor` for an independent verification and omission check.
- **Release** — required for production packaging, shrinking or variant configuration. Execute `android-release-reviewer` against a committed target with a verified base. If the change also has Standard or Deep signals, preserve those checks too: run the release audit alongside the other workflow and combine their findings before reporting.
- A release signal on local changes or a path snapshot never triggers a committed comparison. Select the release workflow, state that a committed target and base are required, and ask for the base/target before release dispatch; do not silently compare against a branch or downgrade the release check. Other selected checks may run on the local scope while the release audit remains a named gap until a base is supplied.
- For mixed changes take the union of applicable workflows and specialists. Never drop a required check because a different signal selected another depth.
- An explicit `depth` override may raise the depth, but it cannot lower the required risk depth. If it conflicts, keep the required workflow and `overrideRefused: true`; mention the refused override in the one-line explanation. Explicit release still needs a committed target and verified base.
- If evidence during review reveals a higher risk, reroute, state the updated one-line selection and dispatch only the missing checks. Reuse completed evidence and do not repeat completed roles.

## State and dispatch

State one line before dispatch:

```text
Auto review depth: <Fast|Standard|Deep|Release or combined label> — <resolved target> — <reason; refused override or required base>.
```

Use the shared briefs and budgets from `android-review-context`. Include the resolved target, policy revision, evidence criteria, specialist ownership and output target. Only the lead writes the Shared report and may publish it after explicit user approval using the protocol's preapproved commands. Specialists never publish. Keep the first supervisor report intact, checkpoint before follow-up, and permit follow-up only for exact `Needs evidence` verdicts. Missing supervision or incomplete coverage cannot produce a clean verdict.
