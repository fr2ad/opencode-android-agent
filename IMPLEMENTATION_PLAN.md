# OpenCode Android Agent implementation plan

**Baseline** [v0.1.0 source](https://github.com/fr2ad/opencode-android-review/commit/8d9f0be0a935937196338642276bc9093be8a3b4) · [Commands and setup](README.md) · [Evaluation guide](benchmarks/README.md)

The agent supports planning, implementation, exploration, review and release checks. The first optimization cycle focuses on review speed, coverage and reproducibility. Keep Plan and Build usable throughout. Preserve existing commands, independent verification, project rules and approval before publication for reviews that are not GitLab merge requests.

## Status and next steps

| Phase | Status | Next decision |
| --- | --- | --- |
| 0. Baseline | Fixtures and runner available | Establish comparable live measurements |
| 1. Reliability | Offline policy checks pass. Recovery guidance added | Test interrupted and incomplete reviews |
| 2. Context | Ownership and budgets defined | Measure repeated reads and missed findings |
| 3. Adaptive review | Offline routing and tests implemented | Validate risk rules against labeled changes |
| 4. Report quality | Planned | Evaluate shorter reports and evidence labels |
| 5. Model routing | Three roles available | Benchmark alternative assignments |
| 6. Permissions and maintenance | Shared release guidance added | Isolate publication and test permissions |
| 7. Rollout | Pending | Compare against baseline and publish a version |

Start with a live baseline and a recovery test before comparing routing strategies. Phase 3 offline routing is implemented; its risk rules still need live validation. Permission hardening can proceed independently. Phase 4 is the next feature. Treat each phase as a separate, reversible change. Keep agent configuration, model choice and review scope fixed when measuring a single change.

## Phase 0 — Establish a baseline

- [x] Add 40 [synthetic cases](benchmarks/cases.json) with expected findings and clean controls. Cover Kotlin, Flow, Compose, performance, architecture, security, regressions and release behavior.
- [x] Validate each Git comparison offline and record the configuration fingerprint in live benchmark results.
- [x] Record the agent version, checkout, duration, observed tool activity and token usage in local review metrics.
- [ ] Run paired trials on the same fixtures and pinned, approved Android revisions. Keep private code and raw events out of Git. Use only approved free OpenCode models for local testing. Evaluate company models separately inside the managed environment.
- [ ] Record model, agent, CLI version, configuration, target revision and outcome. Separate provider errors, permission failures, interruptions and incomplete supervision from successful reviews.

**Exit condition** — Reproduce the baseline independently with at least three runs per comparison. Manually grade root cause, trigger and citations. Fixture generation alone cannot establish accuracy.

## Phase 1 — Preserve evidence across failures

- [x] Resolve embedded, standalone and submodule-based ai-core rules at the requested revision. Report unavailable objects as gaps.
- [x] Define advisory budgets and checkpoints in the [shared context](skills/android-review-context/SKILL.md) and [orchestrator](agents/review-orchestrator.md).
- [ ] Exercise a failed specialist, interrupted supervisor, missing rule revision and reconnect during follow-up. Verify that completed assignments survive and pending work is never duplicated.
- [ ] Verify budget behavior with large diffs. Reserve the final fifth for verification. Permit an extension for a specific material risk and disclose remaining gaps.

**Exit condition** — Every assignment has a completed result or a named gap. Missing supervision cannot produce a clean verdict. Budget guidance remains advisory unless runtime enforcement is introduced and tested.

## Phase 2 — Reduce repeated work

- [x] Assign one owner per concern. Share the relevant hunks, contracts, caller searches, rules, exceptions and CI observations with each reviewer.
- [x] Limit performance investigations to affected paths and reuse shared release configuration evidence within one revision.
- [ ] Compare duplicate reads and skill loads with the baseline. Exclude independent supervisor reads. Verify that cross-module caller checks still find defects.
- [ ] Test policy and source drift between batches. Discard stale evidence and name unresolved checks.

**Exit condition** — Repeated reads and skill loads meet the targets below without lowering critical defect recall. Do not reuse observations across revisions without verifying their inputs.

## Phase 3 — Select review depth by risk

Add `/android-auto-review` as an opt-in command. Resolve the target once, assess behavior and affected contracts, then explain the selected depth in one line. Existing explicit commands retain their requested scope.

| Depth | Typical trigger | Execution |
| --- | --- | --- |
| Fast | Isolated copy or display change | One reviewer |
| Standard | Local state, repository behavior or coroutine lifetime | Correctness plus the relevant specialist and targeted verification |
| Deep | Authentication, payments, migrations or shared contracts | Correctness, regression, selected specialists and independent supervisor |
| Release | Production packaging, shrinking or variant configuration | Dedicated release audit against a verified branch |

Escalate when evidence reveals a higher risk. A one-line change can affect authentication. For mixed changes preserve all applicable checks. Never silently replace local changes with a committed release comparison. Request a base when required.

**Implemented** — `commands/android-auto-review.md` routes to `agents/android-auto-reviewer.md`, which applies `skills/android-review-routing/SKILL.md` and its checked reference `skills/android-review-routing/routing.mjs` to state the selected depth in one line and dispatch only the selected workflows. Fast uses `android-reviewer`; Standard uses correctness, the relevant specialist and targeted supervisor verification; Deep uses correctness, regression, selected specialists and independent supervision; Release delegates `android-release-reviewer` with a committed target and verified base. Mixed scopes preserve every applicable check, explicit `depth` overrides cannot lower required risk, and Release on local changes or a path snapshot requests a committed base instead of substituting a branch comparison.

- [x] Add the opt-in command, routing agent, routing policy and metrics command mapping without changing the scope of explicit review commands.
- [x] Cover clean changes, small high-risk edits, mixed scopes, missing bases and explicit overrides in `tests/routing.test.mjs`; verify high-risk changes are never silently downgraded.
- [ ] Validate the risk rules against labeled live changes.

**Exit condition** — Routing tests cover clean changes, small high-risk edits, mixed scopes, missing bases and explicit overrides. No high-risk fixture is silently downgraded.

## Phase 4 — Improve output quality

- [ ] Separate evidence strength from severity. Use Confirmed, Probable, Needs verification and Rejected in the reporting layer. Preserve the supervisor's exact internal follow-up verdicts until their consumers are migrated together.
- [ ] Keep fast reports short. Include a summary, actionable findings and material gaps. Preserve caller impact, supervision, release module coverage and failure paths where required.
- [ ] Require each finding to identify the location, trigger, cause, impact, fix and verification method. Require a repeatable metric for performance claims.
- [ ] Update the [metrics parser](plugins/android-review-metrics/metrics.mjs) and its tests alongside any heading changes. Test clean reviews, partial results and localized reports.

**Exit condition** — Only confirmed findings enter severity sections. An unknown count remains unknown. Reviewers can reproduce findings from the cited revision.

## Phase 5 — Evaluate model assignments

Keep the current three aliases as the control. Evaluate separate orchestration and supervision roles only after validating the control. Keep the existing deployment variables compatible.

| Role | Local control | Managed environment control |
| --- | --- | --- |
| Build and technical specialists | DeepSeek V4.1 Flash Free | Developer |
| Plan, coordination and supervision | Nemotron 3 Ultra Free | Assistance |
| Explore | Nemotron 3.5 Lightning Free | Junior Assistance |

Test lighter coordination and testing assignments independently. Keep the stronger supervisor during the comparison. Verify that Plan and Build select their assigned models even in an existing session. Measure tool use and delegation failures as well as latency. Local runs must stop if the approved free model is unavailable. Never fall back to GPT or paid deployments.

**Exit condition** — Adopt an assignment only when repeated runs show a measurable benefit without losing accuracy or completion rate. Document the winning configuration and preserve the previous mapping for rollback.

## Phase 6 — Isolate publication and simplify permissions

- [ ] Move posting and temporary report creation into a dedicated `/android-publish-review` workflow. Require approval of the exact destination, content and reviewed SHA. Reconfirm after material changes.
- [ ] Remove publication permissions from reviewers after the replacement is verified. Preserve GitHub CLI and GitLab support. Prevent duplicate comments and exclude private metrics.
- [ ] Test allow and deny rules for approved historical reads, edits, delegation and publication. Verify behavior on Windows and with missing credentials.
- [ ] Verify shared release evidence against module-specific rules and variant overrides.

**Exit condition** — A reviewer cannot publish or change application code. The publisher cannot publish unapproved content. Validate with test doubles before an approved live trial.

## Phase 7 — Validate and release

1. Run the [offline checks](README.md#roadmap-and-validation) from a fresh checkout. Verify command discovery, model selection, permissions and plugin loading.
2. Compare the candidate and baseline using identical cases. Record sample sizes, median and P95 elapsed time, token usage, unsuccessful attempts and manual grading.
3. Validate a full Plan → Build → Review workflow in an isolated Android checkout. Verify module tests, specialist recovery and one local metrics file per review.
4. Record outstanding gaps and the rollback revision. Update the version in the README and metrics plugin together. Use GitHub CLI for repository and release operations. Verify the release tag resolves to the tested commit.

**Exit condition** — Publish the comparison and known limitations with the release. Retain the previous configuration if a critical regression remains.

## Acceptance targets

These are goals. The historical sample included different models and configurations. It is not a controlled comparison.

| Metric | Historical observation | Target |
| --- | --- | --- |
| Repeated file reads | 248 of 1,085 | Below 10% |
| Repeated skill loads | 29 of 47 | Below 15% |
| Deep review completion | 4 of 10 | At least 95% |
| Median elapsed time | Live baseline pending | 40% lower |
| Input tokens | Live baseline pending | 30% lower |
| Critical defect recall | Grading pending | At least 95% |
| Finding precision | Grading pending | At least 90% |
| Duplicate findings | Grading pending | Below 5% |

Count successful, fully supervised deep reviews over all attempted deep reviews. Grade precision over reported findings and recall over known defects. Count repeated root causes separately. Compare the same duplicate definition across versions. The current plugin counts repeated read arguments, while historical matching also checked returned content. Use a common measurement before claiming an improvement.
