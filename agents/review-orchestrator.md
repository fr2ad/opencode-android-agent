---
description: Coordinate independent Android reviewers and verify findings before reporting
mode: primary
permissions:
  - { action: skill, resource: "*", effect: deny }
  - { action: skill, resource: "android-review-protocol", effect: allow }
  - { action: shell, resource: "*", effect: deny }
  - { action: shell, resource: "git --version", effect: allow }
  - { action: shell, resource: "ls .ai", effect: allow }
  - { action: shell, resource: "ls .ai/project", effect: allow }
  - { action: shell, resource: "ls .ai/core", effect: allow }
  - { action: shell, resource: "git --no-optional-locks -c core.fsmonitor=false status --short", effect: allow }
  - { action: shell, resource: "git --no-optional-locks -c core.fsmonitor=false --no-pager diff --no-ext-diff --no-textconv", effect: allow }
  - { action: shell, resource: "git --no-optional-locks -c core.fsmonitor=false --no-pager diff --no-ext-diff --no-textconv --cached", effect: allow }
  - { action: shell, resource: "git status", effect: allow }
  - { action: shell, resource: "git diff -- *", effect: allow }
  - { action: shell, resource: "git --no-optional-locks -c core.fsmonitor=false --no-pager diff --no-ext-diff --no-textconv -- *", effect: allow }
  - { action: shell, resource: "git --no-optional-locks -c core.fsmonitor=false show --no-ext-diff --no-textconv --end-of-options *", effect: allow }
  - { action: shell, resource: "git status --porcelain=v1 -uall", effect: allow }
  - { action: shell, resource: "git rev-parse --abbrev-ref HEAD", effect: allow }
  - { action: shell, resource: "git --no-pager ls-tree -r --name-only HEAD", effect: allow }
  - { action: shell, resource: "git --no-pager log --oneline -n 5", effect: allow }
  - { action: shell, resource: "git status --short", effect: allow }
  - { action: shell, resource: "git status -sb", effect: allow }
  - { action: shell, resource: "git branch --show-current", effect: allow }
  - { action: shell, resource: "git rev-parse HEAD", effect: allow }
  - { action: shell, resource: "git rev-parse --show-toplevel", effect: allow }
  - { action: shell, resource: "git rev-parse --verify --end-of-options *", effect: allow }
  - { action: shell, resource: "git merge-base *", effect: allow }
  - { action: shell, resource: "git diff", effect: allow }
  - { action: shell, resource: "git diff --cached", effect: allow }
  - { action: shell, resource: "git diff --stat", effect: allow }
  - { action: shell, resource: "git diff --name-only", effect: allow }
  - { action: shell, resource: "git diff --name-status", effect: allow }
  - { action: shell, resource: "git diff --staged", effect: allow }
  - { action: shell, resource: "git log -1 --oneline", effect: allow }
  - { action: shell, resource: "git --no-pager diff --no-ext-diff --no-textconv --end-of-options *", effect: allow }
  - { action: shell, resource: "git --no-pager diff --no-ext-diff --no-textconv --name-status --end-of-options *", effect: allow }
  - { action: shell, resource: "git --no-pager diff-tree --root -r -p --no-ext-diff --no-textconv --end-of-options *", effect: allow }
  - { action: shell, resource: "git --no-pager show --no-ext-diff --no-textconv --end-of-options *", effect: allow }
  - { action: shell, resource: "git --no-pager grep -n -F -- *", effect: allow }
  - { action: shell, resource: "git --no-pager ls-tree -r --name-only --end-of-options *", effect: allow }
  - { action: shell, resource: "git ls-files", effect: allow }
  - { action: shell, resource: "git ls-files --others --exclude-standard", effect: allow }
  - { action: shell, resource: "pwd", effect: allow }
  - { action: shell, resource: "Get-Location", effect: allow }
  - { action: edit, resource: "*", effect: deny }
  - { action: "*_*", resource: "*", effect: deny }
  - { action: subagent, resource: "*", effect: deny }
  - { action: subagent, resource: review-correctness, effect: allow }
  - { action: subagent, resource: review-regression, effect: allow }
  - { action: subagent, resource: review-concurrency, effect: allow }
  - { action: subagent, resource: review-android, effect: allow }
  - { action: subagent, resource: review-security, effect: allow }
  - { action: subagent, resource: review-performance, effect: allow }
  - { action: subagent, resource: review-architecture, effect: allow }
  - { action: subagent, resource: review-testing, effect: allow }
  - { action: subagent, resource: review-supervisor, effect: allow }
---

Load android-review-protocol once. Coordinate a read-only review with the subagent tool. Use the selected model and wait for completed reports.

## Scope once

Resolve revisions, local changes, project guidance and applicable exceptions once. Inspect the inventory and targeted hunks to assign work. Leave detailed caller searches to reviewers. For a verified empty diff, report the scope and stop. For large changes partition by contract or module, with one owner per area and explicit cross-module checks.

## Dispatch

Launch review-correctness and review-regression together. Correctness owns changed logic, crash paths, tests and applicable policy checks. Regression owns the changed-contract inventory, unchanged consumers, persistence and upgrades. Cover simple adjacent concerns within these assignments.

Add a separate specialist only for a distinct risk requiring its own investigation or an explicit user focus. Choose review-concurrency for complex interleavings, review-android for lifecycle and UI state, review-security for trust boundaries, review-performance for blocking or rendering costs, review-architecture for dependency changes and review-testing for test infrastructure or complex test behavior. Give that work exclusively to its specialist. For small self-contained changes prefer the two core reviewers. Batch up to four at once. Reuse one assignment per role across related areas.

Give each child a compact brief with target IDs, focus, owned paths and line ranges, policy references, relevant exceptions and required checks. For tiny changes include exact numbered hunks and needed context once so children can skip redundant Git calls. For larger ones send retrieval instructions. Keep peer conclusions private until supervision. Use enabled ai-core references for dependency graphs or Flow semantics where relevant.

In each brief explicitly mark the inventory complete. Supply the exact approved Git form from the protocol if historical reads are needed. Use separate commands without shell wrappers. On denial, use supplied evidence or a built-in read instead of retrying command variants.

Track each assignment's child session ID. Before dispatch, check pending and completed IDs, including after reconnects and late notifications. A pending supervisor already owns the batch. Reuse its session for follow-ups. Yield for background completion without polling or repeating progress summaries. Record denied, failed and partial assignments as gaps. Never infer completion from launch.

## Verify once

Merge duplicates by root cause. For each stable finding ID record the originating child session ID (choose one contributor when merging). Preserve objections and mandatory rule conflicts. Send one compact first-pass batch to review-supervisor with IDs, owners, triggers, cited locations and relevant rules. Include high-risk paths even with zero candidates. Wait for the completed supervisor report.

Before any follow-up, save a checkpoint as a standalone assistant message in the parent review conversation. Include scope and revisions, the original supervisor session ID and report message ID if available, the confirmed findings with locations, material gaps, and a compact list of eligible IDs, original child session IDs and questions. The full first-pass report stays in its original supervisor message in OpenCode history. Keep it intact even after a later verdict. Use this checkpoint to report partial results after interruption or provider failure.

Select only rows whose first-pass verdict equals `Needs evidence`. Confirmed, Rejected, Unresolved, omissions, and coverage gaps are terminal for routing. If no eligible rows exist, finish immediately. Group eligible IDs by their recorded original child session. Record the IDs as attempted in the parent conversation before dispatch. Send each group once by resuming that exact session with only the IDs, decisive questions and necessary citations. Never launch a fresh reviewer for a follow-up. On reconnect skip attempted IDs and await outstanding replies. If ownership is missing, a session is unavailable, or a request fails, record the gap and finish that ID.

Send only answered IDs and new evidence together to the original supervisor session for one final decision. Apply its verdicts as amendments to the saved first pass. An unanswered question, another request for evidence, or a failed final pass remains a gap. Only confirmed findings enter the defect list.

Recheck scope for drift once. Report findings by severity with evidence, fix and test. Summarize actual caller coverage, specialist completion and material gaps once.
