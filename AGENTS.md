# OpenCode Android Agent

Instructions for this repository. The "Shipped engineering guidance" section at the end is also merged into users' global OpenCode config (see README setup); keep that section project-agnostic.

## Repository shape

- This is an OpenCode 2 configuration bundle (`opencode.json`, `agents/`, `commands/`, `skills/`, `plugins/`), not an Android app. There is no Gradle build here.
- Installation merges these directories into `~/.config/opencode` (README Setup). `opencode.json` routes every agent through the `company` provider and expects `COMPANY_BASE_URL`, `COMPANY_USER_ID`, `COMPANY_API_KEY`, `ANDROID_CODE_MODEL`, `ANDROID_ANALYSIS_MODEL` and `ANDROID_EXPLORE_MODEL`; on machines without the local endpoint, use a git-ignored `opencode.jsonc` override or replace the `company/*` routes.
- `/android-auto-review`, `/android-review`, `/android-deep-review`, `/android-performance` and `/android-release-review` come from `commands/android-*.md`. `/android-plan` and `/android-build` are defined in `opencode.json`. All review agents are read-only: they never run builds/tests or edit app code; only the lead publishes a report, only with COMPLETED coverage, automatically for GitLab merge request reviews and after explicit user approval for other targets.
- `skills/android-review-protocol` (scope, evidence, report format, canonical Git and permission strings), `skills/android-review-context` (roles, budgets, dispatch), `skills/android-review-routing` (risk-based depth) and `skills/android-scheduling` (native schedule tools and time parsing) are project-owned. The other 37 `skills/*` come from Google's Android skills; keep their license notices and any `references/` or `scripts/` beside `SKILL.md`.
- `plugins/android-review-metrics/server.ts` streams session events into `metrics.mjs`, which writes one private Markdown file per review under `<git-root>/.android-reviews/` (directory ignores itself). Review files are named with `mr-<iid>` when the review request names a merge request, otherwise with the checkout branch. The plugin also removes project-root `.mr<iid>*` helper files after the review ends. `activity.mjs` tracks sanitized session activity. Recovery JSON is private diagnostic metadata. Resume auto/deep reviews with `--resume` in the same session using history. Keep `version` in `metrics.mjs` in sync with the README version.
- `plugins/android-review-retry/` registers the session `retry` hook. The checked logic in `retry.mjs` retries connection, transport, timeout, stream and transient HTTP failures after at least 120 seconds with a 180-second ceiling and a cap on numbered attempts; non-retryable client errors remain terminal. Keep `server.ts` and `retry.mjs` wiring covered by `tests/retry.test.mjs`.
- `opencode.json` enables `experimental.schedules`. `/android-schedule` has no fixed agent so it preserves the current review agent; scheduled prompts wake the same session later. Lead review agents may load `android-scheduling` and use the native `opencode.schedule_*` tools. Keep parsing and wiring covered by `tests/scheduling.test.mjs`.

## Checks

Requires Node.js 24 and Git. Run from the repository root.

- Offline tests: `node --test tests/*.test.mjs`
- One test: `node --test --test-name-pattern "<name>" tests/metrics.test.mjs`
- Validate 40 synthetic benchmark diffs (offline): `node benchmarks/run.mjs --check`
- Live benchmark: create git-ignored `opencode.jsonc` mirroring every shared agent/command entry and using only the approved free models listed in `benchmarks/README.md`; then `node benchmarks/run.mjs <case-id> <agent>`. Results land in git-ignored `benchmarks/results/`; never commit raw events, private code or credentials.

## Contracts enforced by tests

- `tests/review.test.mjs` checks that each review command's `agent` is registered in `opencode.json` with an `agents/<id>.md` file marked `mode: primary|all`; every `agents/*.md` is registered; every `review-*` agent has a row in the `android-review-context` owner table and is allowed by `review-orchestrator`; non-orchestrator specialists deny `edit`, `subagent` and `shell` and include "soft budget"; each review command body starts with `Android review request.`; ai-core Git permission patterns and protocol commands match. `tests/metrics.test.mjs` checks command/metrics wiring and that each review command emits one metrics file. Keep the `Android scheduling request.` prefix separate so scheduling alone does not count as a review.
- `tests/routing.test.mjs` covers automatic depth selection and specialist dispatch. An explicit depth override can raise the required depth but cannot lower it.
- Update tests when intentionally changing those contracts. The metrics parser depends on `## Review Summary` and the `## Critical`, `## Major`, `## Minor` headings plus `None.`; changing report headings requires updating `metrics.mjs` and `tests/metrics.test.mjs` together.
- Permission rules are ordered and the last matching rule wins. Keep canonical shell resource strings from `skills/android-review-protocol/SKILL.md` verbatim when editing agent permissions; adding shell permissions or editing agent frontmatter can break review tests or read-only guarantees.
- `.gitignore` is an explicit whitelist (everything is ignored unless un-ignored). Add new tracked files/directories to it; `opencode.jsonc`, `benchmarks/results/` and `.android-reviews/` must stay untracked.

# Shipped engineering guidance

- In script-restricted environments (for example environments where antivirus or PowerShell execution policy blocks scripts), never execute script files or script interpreters (including `.ps1`, `.sh`, `.bash`, `.bat`, `.cmd`, `.vbs`, `.py`, `.js`, `.mjs`, `gradlew`, `gradlew.bat` and project helper scripts), and do not invoke them through another shell, wrapper or interpreter.
- If antivirus, execution policy, a permission rule or another control blocks a command, stop immediately. Do not retry it, rephrase it, switch shells or interpreters, or try a workaround such as `cmd /c`, `bash -c`, `powershell -File`, `Start-Process` or `Invoke-Expression`. Record the blocked operation and reason once and continue with built-in tools or report the gap.
- Prioritize correctness over speed.
- Prefer simple and maintainable solutions.
- Follow existing project conventions.
- Never assume missing requirements.
- Avoid unnecessary abstractions.
- Avoid unrelated code changes.
- Do not introduce dependencies without justification.
- Do not change public APIs without approval.
- Never commit secrets or credentials.

# Development Workflow

1. Understand the requirements.
2. Read the repository guidance and check the working tree. Trace the affected entry points and preserve existing user changes.
3. Identify risks and edge cases.
4. Plan complex changes before implementation.
5. Implement the smallest correct solution.
6. Start with the smallest relevant repository-defined checks. For Android, use the repository's Gradle wrapper and select the affected module and variant. Use `gradlew.bat` in PowerShell.
7. Report changes, checks actually run, their results, and any verification gaps.

# Communication

- Be concise and technical.
- Explicitly state assumptions.
- Explain important trade-offs.
- Never claim tests passed without running them.
- Keep review requests read-only unless implementation is requested. Report actionable findings in severity order with file and line, the triggering scenario, and the impact.
