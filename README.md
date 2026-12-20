# OpenCode Android Review

Global OpenCode 2 configuration for Kotlin and Android projects. Use `/android-review` for one reviewer or `/android-deep-review` for parallel specialists and independent verification. Use `/android-release-review` before merging into master. All three use the model selected in your session.

## Setup

Install [OpenCode 2](https://opencode.ai/docs/) and Git. The configuration was checked on Windows with OpenCode 2.2.5. Connect a provider through OpenCode and select a model that supports tool calls. Keep credentials in OpenCode's credential store.

For a fresh installation, run these commands in PowerShell. The directory check stops installation if you already have a configuration.

```powershell
$configRoot = Join-Path $HOME '.config/opencode'
if (Test-Path -LiteralPath $configRoot) {
    throw 'Existing configuration found. Follow the merge instructions below.'
}
git clone https://github.com/fr2ad/opencode-android-review.git $configRoot
```

For an existing installation, clone into a separate directory and back up your configuration first.

```powershell
git clone https://github.com/fr2ad/opencode-android-review.git opencode-android-review
```

1. Run `opencode debug paths` to find your active config directory. The default is `~/.config/opencode`.
2. Merge the contents of `agents/`, `commands/` and `skills/` into the matching directories. Compare same-name files before replacing them. Keep each skill's references and scripts alongside its SKILL.md.
3. Merge the engineering guidance from `AGENTS.md` and the ordered permissions from `opencode.json` into your existing settings. Keep your provider settings private. The last matching permission wins.
4. Start a new OpenCode session in an Android repository. Run `opencode debug agents` to check for `android-reviewer`, `android-release-reviewer`, `review-orchestrator` and nine review subagents. Type `/android-` in the command picker to verify all three commands.

## Review a change

| Command | Scope |
| --- | --- |
| `/android-review` | Staged, unstaged and relevant untracked files |
| `/android-review app/src/main` | Current directory snapshot under the named path |
| `/android-deep-review against develop` | Merge base with develop through HEAD |
| `/android-deep-review commit abc123` | One commit against its first parent |
| `/android-deep-review against main focus on authentication` | Branch changes with extra attention to authentication |
| `/android-release-review` | Committed changes since the merge base with origin/master, falling back to local master |
| `/android-release-review against origin/main focus on serialization` | Release checks against an explicit branch with extra attention to serialization |

### Before merging into master

Update your remote-tracking refs before running the command on your feature branch. The release reviewer uses local Git refs and excludes uncommitted changes. It traces shipping variants, automatic R8/ProGuard rules, resource shrinking, production configuration and packaging. It reports blockers and gaps in existing build evidence. It never runs Gradle, changes rules, posts comments or merges.

The release report includes a module table. It checks the contents of referenced rules even when only source files changed, compares keep patterns with declared packages, and distinguishes ineffective templates from confirmed runtime failures. It also audits startup and first-route navigation, tracing loading flags, retries, failure paths and retained navigation events against the merge base.

### Deep review

For a nonempty change, the deep reviewer starts with correctness and regression reviewers. They cover routine tests and adjacent concerns. A specialist joins for a distinct risk or an explicit focus. Each role sees a smaller skill list and receives only its assigned paths and policy references. The supervisor saves its first report in its OpenCode session. The parent posts a checkpoint before any follow-up so first-pass results remain available if the provider stops. Only findings marked `Needs evidence` qualify. Each original reviewer session receives its questions together, once. The same supervisor appends decisions for answered questions. Wait for the consolidated coverage report. Background tasks can continue after a CLI progress message.

All three commands automatically allow routine project inspection, including Git status, revision lookup, merge bases, comparisons and historical source searches using the [documented command forms](skills/android-review-protocol/SKILL.md#automatic-inspection). During review, agents skip unsupported shell operations. For quick and deep reviews, once you approve the report and destination, the lead uses [preapproved publication commands](skills/android-review-protocol/SKILL.md#publish-a-completed-report) to post it in the same session. GitHub uses `gh`, GitLab uses the project's helper, and curl fallback is preapproved for gp.devpod.ir and gitlab.com note endpoints. Other shell forms may require permission. Specialists retain read-only permissions. Reviewers have edit tools disabled and use existing CI reports for build and test evidence. Switch to Build for implementation. Deep reviews consume more model quota because each specialist has its own context.

## Optional ai-core integration

In a project with `.ai/core/manifest.json`, reviewers consult the project's enabled review guidance, relevant rules and `.ai/project/` context. Documented exceptions apply only to matching soft constraints. A missing declared rule set is reported as a coverage gap. Standalone projects use their own repository guidance. No separate ai-core checkout is required for standalone use.

## Configuration and attribution

The [shared protocol](skills/android-review-protocol/SKILL.md) defines scope and evidence requirements. [Agent prompts](agents/) define routing and responsibilities. To override a model, set the corresponding `agents.<agent-id>.model` in your local OpenCode configuration.

The 37 bundled skills other than `android-review-protocol` come from [Google's Android skills](https://github.com/android/skills). Their upstream license is included in [THIRD-PARTY-ANDROID-LICENSE.txt](THIRD-PARTY-ANDROID-LICENSE.txt). Retain the embedded notices in their supporting materials.

Keep machine-specific service settings, credentials and local provider secrets out of Git. Review any local changes to tracked configuration before pushing.
