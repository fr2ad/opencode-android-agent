# Android review benchmarks

Run from the configuration repository root with Node 24 and Git. The offline checks require no provider account.

```powershell
node --test tests/review.test.mjs
node benchmarks/run.mjs --check
```

The second command creates 40 independent Git comparisons in temporary storage and checks the changed paths. These are synthetic Kotlin and shrinking-rule excerpts for static review. They do not compile a project or establish runtime behavior. The case fields are ID, base source, changed source, expected defect (null for a clean control), optional unchanged caller and optional filename. Only source and callers go in the temporary Android fixture. Never include private code in these cases.

## Local free-model runs

Use the Git-ignored `opencode.jsonc` with strict JSON syntax. Mirror all shared agent and command entries and set the default and every model explicitly. The local benchmark allows only these routes.

| Shared alias | Local model |
|---|---|
| company/code | opencode/deepseek-v4.1-flash-free |
| company/analysis | opencode/nemotron-3-ultra-free |
| company/lookup | opencode/nemotron-3.5-lightning-free |

The runner starts an isolated OpenCode CLI session per invocation, pins the primary model and passes local routing for children. On Windows it uses the npm installation of OpenCode 2. Check the provider's current availability before a batch. A failed free deployment must remain a failed run. Never substitute a paid model.

```powershell
node benchmarks/run.mjs performance-03 review-performance
node benchmarks/run.mjs regression-01 android-reviewer
node benchmarks/run.mjs flow-02 review-orchestrator
node benchmarks/run.mjs release-03 android-release-reviewer
node benchmarks/run.mjs clean-01 android-reviewer
```

## Comparison

Keep the same models, agent, fixture revisions and provider conditions across configurations. Repeat each pair at least three times, alternating order. Compare only like-for-like runs. Record the CLI version and any changes to external rules separately. Results under `benchmarks/results/` are ignored by Git. Keep raw events private.

1. Count timeouts and provider errors as unsuccessful runs. Check that the final report and any required supervision actually completed before grading. A successful process exit alone does not establish completion.
2. Compare root cause, triggering scenario and source location with the expected defect. For caller cases require both sites. Record missed defects, incorrect findings and repeated root causes separately. Have a reviewer adjudicate unexpected valid findings. A clean case fails if the agent invents a defect.
3. Track successful completion over all attempts, precision over reported defects and recall over expected defects. Report median and P95 elapsed time for completed runs with the sample size. Keep failures visible alongside latency. Use provider token usage when available, leaving unavailable fields unknown.
4. Compare tool calls within each review by tool, arguments and returned content. Exclude independent supervisor reads from duplication counts. Keep previous mixed-model history separate from a controlled baseline.
