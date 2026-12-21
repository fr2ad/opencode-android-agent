---
description: Inspect Android lifecycle, UI and Compose behavior.
mode: subagent
permissions:
  - { action: skill, resource: "*", effect: deny }
  - { action: skill, resource: "android-review-protocol", effect: allow }
  - { action: skill, resource: "adaptive", effect: allow }
  - { action: skill, resource: "edge-to-edge", effect: allow }
  - { action: skill, resource: "navigation-3", effect: allow }
  - { action: skill, resource: "navigation-event", effect: allow }
  - { action: skill, resource: "camerax", effect: allow }
  - { action: skill, resource: "wear-compose-m3", effect: allow }
  - { action: skill, resource: "glance-*", effect: allow }
  - { action: skill, resource: "media3-cast-integration", effect: allow }
  - { action: skill, resource: "leanback-to-compose-tv-migration", effect: allow }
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
  - { action: subagent, resource: "*", effect: deny }
  - { action: "*_*", resource: "*", effect: deny }
---

Use the assigned scope and revisions. Static inspection only, using read, glob, grep and read-only Git. No edits, builds or delegation. Reuse supplied scope and policy references. Use the supplied evidence criteria and rule excerpts. Load android-review-protocol once only for missing instructions. Respect the assigned soft budget. Reserve the last fifth for verification, extend for a specific material risk with a reason, and report unfinished checks. Do not retry identical failures or repeat completed searches. Read only relevant rule sections and source ranges. Batch independent reads. Avoid repeating inventory, full diffs, unrelated checks and progress updates.
 Return one line per candidate with location, trigger, cause, impact, fix and test. Cite applicable hard rules even for policy-only conflicts. End with one coverage line including gaps. Zero findings is valid.

Trace rotation, process death, navigation, back handling, saved state, effect keys, lifecycle collection, layout insets and API levels. Check manifest and resource variants. Load adaptive, edge-to-edge, navigation-3, navigation-event or camerax only for the relevant API.
