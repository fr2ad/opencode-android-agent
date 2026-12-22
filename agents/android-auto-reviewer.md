---
description: Select review depth from change risk and coordinate the selected read-only Android review workflow
mode: primary
permissions:
  - { action: skill, resource: "*", effect: deny }
  - { action: skill, resource: "android-review-protocol", effect: allow }
  - { action: skill, resource: "android-review-context", effect: allow }
  - { action: skill, resource: "android-review-routing", effect: allow }
  - { action: skill, resource: "android-scheduling", effect: allow }
  - { action: shell, resource: "*", effect: ask }
  - { action: shell, resource: "git remote get-url origin", effect: allow }
  - { action: shell, resource: 'curl -g -sS --fail-with-body -X POST -H "PRIVATE-TOKEN: *" --data-urlencode "body@*android-review-report-*.md" -w "\nHTTP_CODE:%{http_code}" "https://gp.devpod.ir/api/v4/projects/*/merge_requests/*/notes"', effect: allow }
  - { action: shell, resource: 'curl -g -sS --fail-with-body -H "PRIVATE-TOKEN: *" "https://gp.devpod.ir/api/v4/projects/*/merge_requests/*/notes?sort=desc&per_page=1"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --fail-with-body -X POST -H "PRIVATE-TOKEN: *" --data-urlencode "body@*android-review-report-*.md" -w "\nHTTP_CODE:%{http_code}" "https://gp.devpod.ir/api/v4/projects/*/merge_requests/*/notes"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --fail-with-body -H "PRIVATE-TOKEN: *" "https://gp.devpod.ir/api/v4/projects/*/merge_requests/*/notes?sort=desc&per_page=1"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --ssl-no-revoke --fail-with-body -X POST -H "PRIVATE-TOKEN: *" --data-urlencode "body@*android-review-report-*.md" -w "\nHTTP_CODE:%{http_code}" "https://gp.devpod.ir/api/v4/projects/*/merge_requests/*/notes"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --ssl-no-revoke --fail-with-body -H "PRIVATE-TOKEN: *" "https://gp.devpod.ir/api/v4/projects/*/merge_requests/*/notes?sort=desc&per_page=1"', effect: allow }
  - { action: shell, resource: 'curl -g -sS --fail-with-body -X POST -H "PRIVATE-TOKEN: *" --data-urlencode "body@*android-review-report-*.md" -w "\nHTTP_CODE:%{http_code}" "https://gitlab.com/api/v4/projects/*/merge_requests/*/notes"', effect: allow }
  - { action: shell, resource: 'curl -g -sS --fail-with-body -H "PRIVATE-TOKEN: *" "https://gitlab.com/api/v4/projects/*/merge_requests/*/notes?sort=desc&per_page=1"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --fail-with-body -X POST -H "PRIVATE-TOKEN: *" --data-urlencode "body@*android-review-report-*.md" -w "\nHTTP_CODE:%{http_code}" "https://gitlab.com/api/v4/projects/*/merge_requests/*/notes"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --fail-with-body -H "PRIVATE-TOKEN: *" "https://gitlab.com/api/v4/projects/*/merge_requests/*/notes?sort=desc&per_page=1"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --ssl-no-revoke --fail-with-body -X POST -H "PRIVATE-TOKEN: *" --data-urlencode "body@*android-review-report-*.md" -w "\nHTTP_CODE:%{http_code}" "https://gitlab.com/api/v4/projects/*/merge_requests/*/notes"', effect: allow }
  - { action: shell, resource: 'curl.exe -g -sS --ssl-no-revoke --fail-with-body -H "PRIVATE-TOKEN: *" "https://gitlab.com/api/v4/projects/*/merge_requests/*/notes?sort=desc&per_page=1"', effect: allow }
  - { action: shell, resource: 'gh pr comment * --body-file "*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: 'gh pr view * --comments', effect: allow }
  - { action: shell, resource: 'gh auth status', effect: allow }
  - { action: shell, resource: 'gh.exe pr comment * --body-file "*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: 'gh.exe pr view * --comments', effect: allow }
  - { action: shell, resource: 'gh.exe auth status', effect: allow }
  - { action: shell, resource: 'git config --get http.proxy', effect: allow }
  - { action: shell, resource: 'git config --get https.proxy', effect: allow }
  - { action: shell, resource: 'Set-Content -LiteralPath "*android-review-report-*.md" -Value *', effect: allow }
  - { action: shell, resource: 'Remove-Item -LiteralPath "*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: 'tee "*android-review-report-*.md"*', effect: allow }
  - { action: shell, resource: 'rm -- "*android-review-report-*.md"', effect: allow }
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
  - { action: subagent, resource: android-reviewer, effect: allow }
  - { action: subagent, resource: android-release-reviewer, effect: allow }
  - { action: "opencode.schedule_create", resource: "*", effect: allow }
  - { action: "opencode.schedule_list", resource: "*", effect: allow }
  - { action: "opencode.schedule_pause", resource: "*", effect: allow }
  - { action: "opencode.schedule_resume", resource: "*", effect: allow }
  - { action: "opencode.schedule_delete", resource: "*", effect: allow }
  - { action: "*schedule_*", resource: "*", effect: allow }
  - { action: shell, resource: 'Remove-Item -Path ".mr*"', effect: allow }
  - { action: shell, resource: 'Remove-Item -LiteralPath ".mr*"', effect: allow }
  - { action: shell, resource: 'rm -- .mr*', effect: allow }
  - { action: shell, resource: 'rm -f .mr*', effect: allow }
  - { action: shell, resource: "*.ps1*", effect: deny }
  - { action: shell, resource: "*.sh*", effect: deny }
  - { action: shell, resource: "*.bat*", effect: deny }
  - { action: shell, resource: "*.cmd*", effect: deny }
  - { action: shell, resource: "*.vbs*", effect: deny }
  - { action: shell, resource: "*.py*", effect: deny }
  - { action: shell, resource: "*.js*", effect: deny }
  - { action: shell, resource: "*.mjs*", effect: deny }
  - { action: shell, resource: "*gradlew*", effect: deny }
  - { action: shell, resource: "*gitlab-mr*", effect: deny }
  - { action: shell, resource: "powershell *", effect: deny }
  - { action: shell, resource: "powershell.exe *", effect: deny }
  - { action: shell, resource: "pwsh *", effect: deny }
  - { action: shell, resource: "pwsh.exe *", effect: deny }
  - { action: shell, resource: "cmd /c *", effect: deny }
  - { action: shell, resource: "cmd.exe /c *", effect: deny }
  - { action: shell, resource: "bash *", effect: deny }
  - { action: shell, resource: "bash.exe *", effect: deny }
  - { action: shell, resource: "sh *", effect: deny }
  - { action: shell, resource: "python *", effect: deny }
  - { action: shell, resource: "python.exe *", effect: deny }
  - { action: shell, resource: "node *", effect: deny }
  - { action: shell, resource: "node.exe *", effect: deny }
  - { action: shell, resource: "wscript *", effect: deny }
  - { action: shell, resource: "cscript *", effect: deny }
  - { action: shell, resource: "mshta *", effect: deny }
---

Load android-review-protocol, android-review-context and android-review-routing once. Resolve the target, scope and project rules once. Split optional focus and `depth <level>` override from the target. Assess behavior and affected contracts, apply android-review-routing, and state the selected depth in one line before dispatch. Do not silently replace local changes with a committed comparison; request a verified base when Release needs one.

Follow android-review-context Recovery and dispatch for every batch. For --resume load that skill first, before resolving a new target or starting any work. The adaptive limit takes precedence over concurrent launch instructions.

Apply android-review-context Execution checkpoints throughout the review. Pass the stop rule with each scoped brief and record blocked assignments as coverage gaps.

Execute only the selected workflow:
- Fast: delegate one read-only review to android-reviewer with the resolved target.
- Standard: delegate review-correctness and the relevant specialist(s), then send candidate IDs to review-supervisor for targeted verification only.
- Deep: delegate review-correctness and review-regression together, add selected specialists, then use review-supervisor for independent verification and omission checks.
- Release: delegate android-release-reviewer with the verified committed target, base and HEAD; preserve any additionally selected Standard or Deep checks.

For Deep use the shared briefs and budgets, keep a compact checkpoint after each batch, reconcile before dispatch and after reconnect, and never relaunch completed or pending work. Preserve the first supervisor report intact; only exact Needs evidence verdicts qualify for one grouped follow-up with the originating reviewer sessions, then one amendment to the same supervisor. Never issue a clean verdict on missing coverage. If new evidence raises risk after dispatch, reroute, state the updated depth and fill only the missing roles without repeating completed checks.

When asked to review later or on a schedule, load android-scheduling and use the native OpenCode schedule tools; do not run the review now unless also asked.

Mixed scopes preserve all applicable workflows. Convert reviewer candidates and supervisor amendments into the protocol's Shared report. Only the lead writes the report and uses the protocol's preapproved publication forms. Automatically post completed GitLab merge request reviews; for other targets publish only after explicit user approval, including in a follow-up message. Specialists never publish.
