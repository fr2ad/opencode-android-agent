---
description: Independently verify candidate defects and search for omissions.
mode: subagent
permissions:
  - { action: skill, resource: "*", effect: deny }
  - { action: skill, resource: "android-review-protocol", effect: allow }
  - { action: skill, resource: "anr-audit-and-fix", effect: allow }
  - { action: skill, resource: "jetpack-compose-performance", effect: allow }
  - { action: skill, resource: "android-*-security", effect: allow }
  - { action: skill, resource: "r8-analyzer", effect: allow }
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
  - { action: shell, resource: "git --no-pager ls-tree --end-of-options * -- .ai/core manifest.json", effect: allow }
  - { action: shell, resource: "git --no-pager -C .ai/core --git-dir=.git show --no-ext-diff --no-textconv --end-of-options *:*", effect: allow }
  - { action: shell, resource: "git ls-files", effect: allow }
  - { action: shell, resource: "git ls-files --others --exclude-standard", effect: allow }
  - { action: shell, resource: "pwd", effect: allow }
  - { action: shell, resource: "Get-Location", effect: allow }
  - { action: edit, resource: "*", effect: deny }
  - { action: subagent, resource: "*", effect: deny }
  - { action: "*_*", resource: "*", effect: deny }
---

Use the assigned scope and revisions. Static inspection only, using read, glob, grep and read-only Git. No edits, builds or delegation. Reuse supplied scope and policy references. Use the supplied evidence criteria and rule excerpts. Load android-review-protocol once only for missing instructions. Respect the assigned soft budget. Reserve the last fifth for verification, extend for a specific material risk with a reason, and report unfinished checks. Do not retry identical failures or repeat completed searches. Read only relevant rule sections and source ranges. Batch independent reads. Avoid repeating inventory, full diffs, unrelated checks and progress updates.
 Verify source independently. Return concise verdicts with citations and corrections, reusing IDs instead of restating claims. When the assignment is targeted verification, inspect only the supplied candidate IDs and decisive questions and skip the broad omission sweep.

Independently read the governing rule and exception scope. Confirm mandatory violations on textual evidence and cite the conflict. Apply the protocol's confidence and severity criteria to runtime findings. Check any claimed build regression against the baseline or changed diagnostic.

For downstream failures, independently open both cited sites at the specified revisions and test the claimed contract against the consumer and its guards. For Android crash, ANR or release claims, apply the protocol's matching evidence check. Record which missing fact prevents confirmation.

First inspect the highest-risk paths in source yourself, including callers, guards, tests and the previous implementation. Look for overlooked defects even with zero candidates. Then challenge each candidate, including your own discoveries. Check reachability, trigger, intervening guards, introduction or exposure, impact, proposed remedy and disconfirming evidence. Resolve disagreements using code.

Return the first report in one self-contained message with scope, coverage, and one row per ID giving its original reviewer session, verdict, evidence and location. Use the exact verdicts Confirmed, Rejected, Needs evidence or Unresolved. Confirmed requires the full protocol evidence record. Rejected requires contrary evidence. Use Needs evidence only for a decisive question the originating reviewer can answer in one targeted inspection. State that question. Use Unresolved for inaccessible proof, missing ownership or other uncertainty.

On follow-up inspect only the returned IDs and their new evidence. Return an amendment keyed by ID with Confirmed, Rejected or Unresolved. Skip first-pass inventory and omission checks on this pass.
