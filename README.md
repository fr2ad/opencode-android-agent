# OpenCode Android Agent

**v0.7.1** · [Implementation plan and roadmap](IMPLEMENTATION_PLAN.md) · [Benchmarks](benchmarks/README.md)

Plan a feature, implement it, and check its behavior before merging. OpenCode Android Agent configures OpenCode 2 for Kotlin and Android projects. It routes planning, implementation, exploration and reviews to different models. It includes Android guidance for Compose, coroutines, performance, security and release builds.

## Choose a command

| Goal | Command | What it does |
| --- | --- | --- |
| Plan a change | `/android-plan Trace checkout state ownership and propose a migration` | Selects Plan and the analysis model. Ask for dependencies, risks and tests. |
| Implement it | `/android-build Implement the first migration step and run the affected tests` | Selects Build and the code model. Build can edit files and request shell access. |
| Check local changes | `/android-review` | One reviewer checks staged, unstaged and relevant untracked files. |
| Schedule a review | `/android-schedule /android-review MR !234 at 10 pm` | Creates a one-off or recurring scheduled review in the current session. |
| Select review depth | `/android-auto-review` | Resolves the target once, picks Fast, Standard, Deep or Release by risk and states the selection in one line. |
| Investigate a regression | `/android-deep-review against develop` | Specialists inspect the committed diff and a supervisor verifies findings. |
| Investigate UI jank | `/android-performance app/src/main focus on scrolling` | Traces Kotlin work and Compose rendering and suggests measurements. |
| Check release readiness | `/android-release-review against origin/main` | Audits startup, failure paths, packaging and shrinking for shipping variants. |

Plan and Build use OpenCode's built-in agents. Explore is a delegated code search role. Review commands inspect source and existing evidence without running Gradle or editing application code. `/android-auto-review` chooses a review depth from change risk; the other review commands retain their explicit scope. The metrics plugin records review activity separately.

## Example workflow

After setup, start `opencode` at the Android repository root. In the same session, plan a small change, inspect the proposal, then request implementation.

```text
/android-plan Investigate duplicate search requests after rotation. Identify the owner of the Flow and propose a regression test.
/android-build Implement the agreed fix and run the affected module's unit tests.
/android-review focus on cancellation and lifecycle
```

Once you commit the fix, use `/android-deep-review against develop` if `develop` is the integration branch. Branch comparisons exclude uncommitted changes. Use `/android-review` before committing to inspect work in progress.

## Setup

Install [OpenCode 2](https://opencode.ai/docs/), Git and GitHub CLI (`gh`). Configure [model routing](#local-model-routing) before starting OpenCode. All three deployments must support tool calls. The global configuration applies across projects.

For a fresh installation, run these commands in PowerShell. The directory check stops installation if you already have a configuration.

```powershell
$configRoot = Join-Path $HOME '.config/opencode'
if (Test-Path -LiteralPath $configRoot) {
    throw 'Existing configuration found. Follow the merge instructions below.'
}
gh repo clone fr2ad/opencode-android-agent $configRoot
```

For an existing installation, clone into a separate directory and back up your configuration first.

```powershell
gh repo clone fr2ad/opencode-android-agent opencode-android-agent
```

1. Run `opencode debug paths` to find your active config directory. The default is `~/.config/opencode`.
2. Merge the contents of `agents/`, `commands/`, `skills/` and `plugins/` into the matching directories. Compare same-name files before replacing them. Keep each skill's references and scripts alongside its SKILL.md.
3. Merge the engineering guidance from `AGENTS.md` and the local provider, model, agents, commands and ordered permissions from `opencode.json` into your existing settings. Keep your provider settings private. The last matching permission wins.
4. Start a new OpenCode session in an Android repository. Run `opencode debug agents` to check for `android-reviewer`, `android-release-reviewer`, `android-auto-reviewer`, `review-orchestrator` and nine review specialists. Type `/android-` in the command picker to verify the five review commands plus `/android-build`, `/android-plan` and `/android-schedule`.

### Offline installation

For a machine without internet access, transfer a clean archive of tracked files with your approved offline method. Do not copy `.git`, credentials or local `opencode.jsonc` overrides.

On a machine that has the repository:

```powershell
git archive --format=zip -o "$HOME\Desktop\opencode-android-agent.zip" HEAD
```

On the offline machine, check the active config directory and extract the archive there:

```powershell
opencode debug paths
$configRoot = Join-Path $HOME '.config/opencode'
if (Test-Path -LiteralPath $configRoot) {
    Copy-Item -LiteralPath $configRoot -Destination "$configRoot.backup" -Recurse
}
New-Item -ItemType Directory -Force -Path $configRoot | Out-Null
Expand-Archive -LiteralPath "$HOME\Desktop\opencode-android-agent.zip" -DestinationPath $configRoot -Force
```

If a configuration already exists, merge the archive contents instead of replacing your settings. Ensure `opencode.json`, `agents/`, `commands/`, `skills/` and `plugins/` are under the config directory shown by `opencode debug paths`. Remove or rename any local `opencode.jsonc` that routes to public free models when the machine is offline.

## Local model routing

The [xrad-agent](https://github.com/CallMeDiegoJr/xrad-agent) role split uses [native environment substitution](https://opencode.ai/docs/config/#env-vars) in `opencode.json`. `{env:NAME}` is resolved from the environment of the process that launches `opencode`; no `.env` file is included in this repository. The provider's `env` array contains a variable name only, and `{env:...}` placeholders resolve to empty strings when missing. Set values through Windows user environment variables or in the terminal session before starting OpenCode. Never commit credentials or literal values to `opencode.json`.

`opencode.json` references these variables:

| Variable | Purpose |
| --- | --- |
| COMPANY_BASE_URL | API base URL including `/v1` |
| COMPANY_USER_ID | `x-user-id` header value |
| COMPANY_API_KEY | Provider credential |
| ANDROID_CODE_MODEL | Local deployment ID for `company/code` |
| ANDROID_ANALYSIS_MODEL | Local deployment ID for `company/analysis` |
| ANDROID_EXPLORE_MODEL | Local deployment ID for `company/lookup` |

Set the three model variables to exact local deployment IDs without a provider prefix. Prefer an approved HTTPS endpoint and obtain the credential through your company's credential mechanism. Only chat-capable models can serve OpenCode agents; do not map transcription, speech-to-text, text-to-speech, image or embedding models. Verify deployment IDs and API compatibility with the provider administrator.

For a local model endpoint that exposes `developer-model`, `assistance-model` and `assistance-junior-model`, use these routes:

| Windows variable | Deployment ID | OpenCode alias | Tasks |
| --- | --- | --- | --- |
| ANDROID_CODE_MODEL | developer-model | company/code | Default, Build, release, correctness, regression, Android, concurrency, performance and security |
| ANDROID_ANALYSIS_MODEL | assistance-model | company/analysis | Plan, quick review, auto and deep review coordination, architecture, testing and supervision |
| ANDROID_EXPLORE_MODEL | assistance-junior-model | company/lookup | Explore file and symbol lookup |

The code alias retains the existing 200,000 context and 64,000 output limits. Recheck these when changing deployments. On machines without access to the local model endpoint, replace the default, agent and command model references with available provider/model IDs and remove the `company` provider block.

### Set variables and launch with Command Prompt

Run Command Prompt as the same Windows user that will launch OpenCode. Use `setx` to persist variables, then close and open a new Command Prompt because `setx` does not update the current window:

```cmd
setx COMPANY_BASE_URL "http://<model-host>:<port>/v1"
setx COMPANY_USER_ID "<x-user-id>"
setx COMPANY_API_KEY "<api-key>"
setx ANDROID_CODE_MODEL "developer-model"
setx ANDROID_ANALYSIS_MODEL "assistance-model"
setx ANDROID_EXPLORE_MODEL "assistance-junior-model"
```

For the current Command Prompt only, use `set NAME=value` instead of `setx`. Verify the values without printing the secret:

```cmd
echo %COMPANY_BASE_URL%
echo %COMPANY_USER_ID%
echo %ANDROID_CODE_MODEL%
echo %ANDROID_ANALYSIS_MODEL%
echo %ANDROID_EXPLORE_MODEL%
if defined COMPANY_API_KEY (echo COMPANY_API_KEY is set) else (echo COMPANY_API_KEY is NOT set)
```

Confirm the config is installed, then launch OpenCode from the Android repository:

```cmd
opencode debug paths
dir "%USERPROFILE%\.config\opencode"
opencode models
opencode debug agents
cd /d D:\path\to\android-repo
opencode
```

If `opencode` is not recognized, find it with `where opencode` and run it from that path or add the directory to `PATH`. Restart the terminal and OpenCode process after changing variables. Model listing alone does not verify deployment IDs; test one request on each route. Use `/android-plan Trace checkout state ownership` or `/android-build Implement the agreed change` to select both the agent and its model. Manual agent switches can retain the session model. Explore uses its assignment when delegated work.

## Automatic model retries

The `android-review-retry` plugin uses OpenCode's session `retry` hook. When a model call fails with a connection, transport, timeout, stream or transient server/rate-limit error, OpenCode waits 120 seconds before retrying. The plugin preserves longer host delays up to three minutes and stops above that. With numbered attempts it refuses attempt numbers above three. Without an attempt number the host controls the count. Non-retryable client errors such as invalid requests, authentication failures or quota exhaustion are not retried. OpenCode's built-in maximum attempt limit still applies. Restart OpenCode after installing or updating the plugin.

## Review a change

| Command | Scope |
| --- | --- |
| `/android-review` | Staged, unstaged and relevant untracked files |
| `/android-review MR !234` | Review a GitLab merge request and post the completed report automatically |
| `/android-review app/src/main` | Current directory snapshot under the named path |
| `/android-auto-review` | Local changes, auto-routed by risk |
| `/android-auto-review against develop` | Branch changes, auto-routed against the merge base |
| `/android-auto-review depth deep focus on authentication` | Explicit depth override; it cannot lower a higher required risk depth |
| `/android-performance` | Compose and Kotlin performance risks in local changes |
| `/android-performance app/src/main focus on scrolling` | Current source under that path, including unchanged code |
| `/android-performance against develop focus on Flow` | Changes since the merge base with develop through HEAD |
| `/android-deep-review against develop` | Merge base with develop through HEAD |
| `/android-deep-review commit abc123` | One commit against its first parent |
| `/android-deep-review against main focus on authentication` | Branch changes with extra attention to authentication |
| `/android-release-review` | Committed changes since the merge base with origin/master, falling back to local master |
| `/android-release-review against origin/main focus on serialization` | Release checks against an explicit branch with extra attention to serialization |

### Automatic GitLab merge request reporting

Only COMPLETED static coverage is eligible for publication. PARTIAL and BLOCKED reports stay in the session. Missing mandatory verification, revision drift or uncertain prior delivery prevent posting.

For a GitLab merge request review the lead posts the verified Shared report to that merge request automatically, without waiting for approval, and returns the note link or exact failure. This applies when the request names an MR such as `MR !234` or `!234`, MR metadata is attached, or project guidance identifies the reviewed target as that MR. The lead checks existing notes to avoid duplicates for the same reviewed SHA, excludes `.android-reviews`, and never guesses an IID or destination.

Non-MR reviews (local changes, branch/commit/path comparisons and GitHub PRs) still require explicit approval before publication. `/android-performance` and `/android-release-review` remain read-only and do not publish.

### Adaptive review depth

`/android-auto-review` resolves the target once, assesses behavior and affected contracts, and prints a one-line `Auto review depth: ...` selection before dispatching. Fast uses one reviewer for isolated copy or display changes. Standard uses correctness, the relevant specialist and targeted supervisor verification for local state, repository behavior or coroutine lifetime. Deep adds regression and selected specialists with an independent supervisor for authentication, payments, migrations, shared contracts or security, even for a one-line edit. Release runs the dedicated release audit against a committed target with a verified base.

Mixed changes preserve every applicable check, and evidence that raises risk later reroutes before dispatching only the missing roles. Explicit overrides can raise the selected depth but cannot lower a required risk depth. Release on local changes or a path snapshot never becomes a committed branch comparison; the command requests a committed target and base. Unknown behavior defaults to Standard.

### Scheduled reviews

`opencode.json` enables OpenCode's native schedules with `experimental.schedules`. The `android-scheduling` skill teaches the review agents to use the native `opencode.schedule_create`, `schedule_list`, `schedule_pause`, `schedule_resume` and `schedule_delete` tools, and the built-in `/schedule` command remains available.

Schedules belong to the current session and wake it later with its active agent. The review commands select their agents, so you can tell the active review agent to run later, or use the convenience command:

```text
/android-schedule /android-review MR !234 at 10 pm
/android-schedule android-deep-review against develop tomorrow at 9 am
/android-schedule android-auto-review depth deep focus on authentication every day at 10 pm
```

The scheduled prompt is self-contained and preserves the review command, target, focus and any depth override. "At 10 pm" resolves to the next future 22:00 in the configured or server-local timezone; after 10 pm it schedules the next day. Supported forms include one-off `at <time>`, `tomorrow at <time>`, `in <duration>` and recurring `every <duration>` or `daily at <time>`. Ask the agent to list, pause, resume or delete schedules using their IDs. Schedules fire only while the OpenCode server is running.

### Performance checks

`/android-performance` runs `review-performance` directly on `company/code`. It traces work from Kotlin producers to Compose rendering, reports reachable costs and suggests a metric for each proposed fix. This static review does not run benchmarks or publish results. For independent verification use `/android-deep-review against develop focus on performance` with the appropriate base branch.

### Before merging into master

Update your remote-tracking refs before running the command on your feature branch. The release reviewer uses local Git refs and excludes uncommitted changes. It traces shipping variants, automatic R8/ProGuard rules, resource shrinking, production configuration and packaging. It reports blockers and gaps in existing build evidence. It never runs Gradle, changes rules, posts comments or merges.

The release report includes a module table. It checks the contents of referenced rules even when only source files changed, compares keep patterns with declared packages, and distinguishes ineffective templates from confirmed runtime failures. It also audits startup and first-route navigation, tracing loading flags, retries, failure paths and retained navigation events against the merge base.

### Deep review

The lead prepares a [shared evidence brief](skills/android-review-context/SKILL.md) with one owner per concern and a soft budget for each role. These targets guide the model and do not enforce a runtime limit. The lead records completed work after each batch. If a specialist fails, the report identifies missing coverage. The supervisor still checks the original evidence independently.

For a nonempty change, the deep reviewer starts with correctness and regression reviewers. They cover routine tests and adjacent concerns. A specialist joins for a distinct risk or an explicit focus. Each role sees a smaller skill list and receives only its assigned paths and policy references. The supervisor saves its first report in its OpenCode session. The parent posts a checkpoint before any follow-up so first-pass results remain available if the provider stops. Only findings marked `Needs evidence` qualify. Each original reviewer session receives its questions together, once. The same supervisor appends decisions for answered questions. Wait for the consolidated coverage report. Background tasks can continue after a CLI progress message.

All five review commands automatically allow routine project inspection, including Git status, revision lookup, merge bases, comparisons and historical source searches using the [documented command forms](skills/android-review-protocol/SKILL.md#automatic-inspection). During review, agents skip unsupported shell operations. Reviewers never execute scripts, project helpers or script interpreters (including `.ps1`, `.sh`, `.bat`, `.cmd`, `.py`, `.js`, `gradlew` and `.ai/core` helper scripts). If a command is blocked by antivirus, execution policy or permissions, they record the blocked check once under Not Checked, stop trying it immediately and do not switch shells, interpreters or wrappers. For quick, auto and deep reviews, the lead uses [preapproved publication commands](skills/android-review-protocol/SKILL.md#publish-a-completed-report) in the same session. GitLab merge request reviews are posted automatically; other targets require your approval of the report and destination. GitHub uses `gh`, GitLab uses the project's helper, and curl fallback is preapproved for gp.devpod.ir and gitlab.com note endpoints. Other shell forms may require permission. Specialists retain read-only permissions. Reviewers have edit tools disabled and use existing CI reports for build and test evidence. Switch to Build for implementation. Deep reviews consume more model quota because each specialist has its own context.

## Local review performance records

Restart OpenCode after installing the plugin. Each of the five Android review commands produces one local Markdown file when the lead execution ends. For example, a review on `fix/ocr-crash` can produce the following path under the reviewed Git root.

```text
.android-reviews/2026-12-21T11-30-00_fix-ocr-crash_android-deep-review_3e481bf7c152640d.md
```

The filename uses local completion time, the reviewed MR identifier such as `mr-494` when the review request names one, otherwise a filesystem-safe branch name, the command and a unique suffix. A detached checkout uses a short commit ID. The record identifies the checkout branch and HEAD at review start, which can differ from an explicitly reviewed historical commit or MR source branch. Compare matching targets and review types.

Temporary review artifacts are removed after the review finishes, including report drafts and project-root MR helper caches such as `.mr<iid>.json`, `.mr<iid>-pipelines.json`, `.mr<iid>-notes.json` and `.mr<iid>-lastreview.txt`.

### Resuming interrupted reviews

Run `/android-auto-review --resume` or `/android-deep-review --resume` in the original session. The coordinator uses its session history checkpoint and revalidates the target before reusing completed work. Missing history or a changed snapshot requires a fresh review. Dispatch starts at two concurrent children, grows to four on success and backs off on transient failures.

The plugin writes a private, replaceable recovery snapshot per invocation under `.android-reviews/` at session boundaries. Failed, interrupted and incomplete runs retain it. Delete obsolete snapshots locally when no longer needed. Snapshots contain diagnostic metadata only. They cannot reconstruct missing session evidence or automatically relaunch work.

Coordinators use soft call and elapsed-time checkpoints. Specialists receive a stop rule for deterministic failures. These are instructions, not runtime timeouts. Per-session duplicate counts compare identical inputs for recognized inspection tools and exclude independent supervisor reads.

The session timeline measures first observed step through termination or lead exit. Role phases distinguish lead, analysis and verification. Tool counts and failure categories use fixed labels. Unavailable errors appear as unknown. Compare calls with first-pass targets per execution. Partial token totals show measured steps per field.

The plugin measures elapsed time and aggregates observed model steps, tool calls, errors, retries and token usage across the lead and its specialists. Repeated reads compare request arguments and exclude supervisor reads. Finding counts come from top-level bullets under the standard English severity headings. Unavailable counts are marked `n/a`. Successful execution alone does not establish accuracy.

The directory ignores its own contents. The plugin never posts metrics or copies source, prompts or report bodies. GitLab publication still uses only the approved report. A publication follow-up needs no second metrics file. If the plugin is disabled, the server stops before the terminal event, or the Git root is inaccessible, the record can be absent. Check server logs if a file is missing.

## Optional ai-core integration

For a committed target the lead checks the Git tree entry for `.ai/core`. A submodule uses the commit recorded in the parent tree even if another revision is checked out. Missing objects remain coverage gaps. Local changes and path audits use working files. The reviewer never updates submodules.

In a project with `.ai/core/manifest.json`, reviewers consult the project's enabled review guidance, relevant rules and `.ai/project/` context. Documented exceptions apply only to matching soft constraints. A missing declared rule set is reported as a coverage gap. Standalone projects use their own repository guidance. No separate ai-core checkout is required for standalone use.

## Roadmap and validation

The [implementation plan](IMPLEMENTATION_PLAN.md) tracks phases 0–7. The current version includes the benchmark fixtures, revision-aware policy checks, shared review context, local review metrics and offline adaptive review routing. Live validation of the risk rules, a separate publisher and comparative model evaluation are planned. Use the eight commands above until those features ship.

With Node.js 24 and Git, run `node --test tests/*.test.mjs` for offline regression and routing checks and `node benchmarks/run.mjs --check` to validate the synthetic review cases. See [benchmark instructions](benchmarks/README.md) for local free-model testing. The offline checks do not measure model accuracy or latency.

## Configuration and attribution

The [shared protocol](skills/android-review-protocol/SKILL.md) defines scope and evidence requirements. [Agent prompts](agents/) define routing and responsibilities. To override a model, set the corresponding `agents.<agent-id>.model` in your local OpenCode configuration.

The 37 bundled skills other than `android-review-protocol`, `android-review-context`, `android-review-routing` and `android-scheduling` come from [Google's Android skills](https://github.com/android/skills). Their upstream license is included in [THIRD-PARTY-ANDROID-LICENSE.txt](THIRD-PARTY-ANDROID-LICENSE.txt). Retain the embedded notices in their supporting materials.

Keep machine-specific service settings, credentials and local provider secrets out of Git. Review any local changes to tracked configuration before pushing.
