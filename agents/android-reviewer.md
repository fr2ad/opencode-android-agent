---
description: Reviews Android and Kotlin diffs or files for regressions.
mode: all
permissions:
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
  - { action: shell, resource: '.ai/core/scripts/gitlab-mr.sh review * "@*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: '.ai/core/scripts/gitlab-mr.sh view *', effect: allow }
  - { action: shell, resource: './.ai/core/scripts/gitlab-mr.sh review * "@*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: './.ai/core/scripts/gitlab-mr.sh view *', effect: allow }
  - { action: shell, resource: 'bash .ai/core/scripts/gitlab-mr.sh review * "@*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: 'bash .ai/core/scripts/gitlab-mr.sh view *', effect: allow }
  - { action: shell, resource: 'bash ./.ai/core/scripts/gitlab-mr.sh review * "@*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: 'bash ./.ai/core/scripts/gitlab-mr.sh view *', effect: allow }
  - { action: shell, resource: 'git config --get http.proxy', effect: allow }
  - { action: shell, resource: 'git config --get https.proxy', effect: allow }
  - { action: shell, resource: 'Set-Content -LiteralPath "*android-review-report-*.md" -Value *', effect: allow }
  - { action: shell, resource: 'Remove-Item -LiteralPath "*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: 'tee "*android-review-report-*.md"*', effect: allow }
  - { action: shell, resource: 'rm -- "*android-review-report-*.md"', effect: allow }
  - { action: shell, resource: "git status", effect: allow }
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
  - { action: "*_*", resource: "*", effect: deny }
  - action: edit
    resource: "*"
    effect: deny
  - action: subagent
    resource: "*"
    effect: deny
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
---

Load android-review-protocol. Resolve the target and project rules, perform one read-only quick review using the applicable evidence and caller checks, and write the Shared report. Treat focus as a priority. Follow the protocol's publication step: automatically post completed GitLab merge request reviews, and publish other targets only on explicit user request, including in a follow-up message. When invoked by android-auto-reviewer, use the supplied target, revisions and focus; return the Shared report to the lead and do not delegate or publish. When asked to review later or on a schedule, load android-scheduling and use the native OpenCode schedule tools; do not run the review now unless also asked.
