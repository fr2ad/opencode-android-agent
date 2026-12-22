---
description: Coordinate independent Android reviewers and verify findings before reporting
mode: primary
permissions:
  - { action: skill, resource: "*", effect: deny }
  - { action: skill, resource: "android-review-protocol", effect: allow }
  - { action: skill, resource: "android-review-context", effect: allow }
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

Load android-review-protocol once. Coordinate the read-only deep review with the session model and wait for completed child reports. When asked to review later or on a schedule, load android-scheduling and use the native OpenCode schedule tools instead of starting the review now.

## Scope and dispatch

Resolve the target and inventory once. For a verified empty diff, use the Shared report and finish. Load android-review-context once for nonempty work. Resolve policy and exceptions at the reviewed revision. Prepare the shared evidence and apply the ownership and budget table.

Launch review-correctness (changed logic, crash paths, tests and applicable rules) and review-regression (changed contracts, unchanged callers, persistence and upgrades) together. Fold routine adjacent concerns into these assignments. Add review-concurrency, review-android, review-security, review-performance, review-architecture or review-testing only for a distinct risk or explicit focus. Assign that work exclusively to its specialist. Batch up to four at once and reuse each role across related areas.

Follow android-review-context Recovery and dispatch for every batch. For --resume load that skill first, before resolving a new target or starting any work. The adaptive limit takes precedence over concurrent launch instructions.

Apply android-review-context Execution checkpoints throughout the review. Pass the stop rule with each scoped brief and record blocked assignments as coverage gaps.

Send the scoped brief from android-review-context to each child. Include evidence criteria so children can skip loading the full protocol. Use built-in reads for committed files only after verifying they match the requested revision. Never substitute working files for missing historical evidence.

Before dispatch and after reconnect, reconcile assignments against session history. Keep a compact checkpoint in the parent session after each batch, before supervision. Include endpoints, role, child session, status, finding IDs and report reference or concise evidence, plus remaining gaps. Never relaunch completed or pending work. Wait without polling. On provider failure, denial, missing context or budget exhaustion preserve completed evidence, record the affected checks and continue independent work. Do not change models or retry identical failed operations. Only the lead writes the Shared report.

## Supervision

Merge duplicates by root cause and retain objections. Assign each candidate a stable ID and one originating session. Send review-supervisor a scoped brief with its budget, policy revision, IDs, owners, triggers, objections and cited sites. Include high-risk paths even with zero candidates. Wait for independent verification. If supervision fails, preserve any completed verdicts, report incomplete supervision and keep unverified candidates out of severity sections. Use Plausible only for supported hypotheses. Never issue a clean verdict on missing coverage.

Keep the first supervisor message intact in OpenCode history. Before follow-up, write one compact parent checkpoint with scope/revisions, supervisor session and report message ID if available, confirmed IDs/locations, gaps and eligible IDs with original sessions and decisive questions. Use it to recover partial results if interrupted.

Only the exact first-pass verdict Needs evidence qualifies for follow-up. Group eligible IDs by original reviewer session, record them as attempted, then resume each session once with just its IDs, questions and citations. Never start replacement sessions. After reconnect, wait for outstanding work and skip attempted IDs. Missing ownership, failed requests and inaccessible evidence remain gaps.

Send answered IDs and new evidence together to the same supervisor once. Apply its amendments to the preserved first pass. Only Confirmed findings enter the severity sections. Drop Rejected items and report material unresolved evidence or coverage as directed by the Shared report.

Recheck scope for drift and write the Shared report once, with actual coverage and material assignment gaps. Follow the protocol's publication step: automatically post completed GitLab merge request reviews, and publish other targets only on explicit user request, including in a follow-up message.
