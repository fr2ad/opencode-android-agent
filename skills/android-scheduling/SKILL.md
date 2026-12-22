---
name: android-scheduling
description: Schedule Android review agents to run later or on a recurring cadence using OpenCode's native schedule tools.
---

## When to use

Use this skill when the user asks to run a review later, at a specific time, on an interval or on a recurring schedule, such as "review MR !234 at 10 pm" or "deep review every day at 9 am". Do not start the review immediately unless the user also asked for an immediate run.

`opencode.json` enables OpenCode's native schedules with `experimental.schedules`. The schedule tools live in the `opencode` namespace and are called through Code Mode `execute` (or directly when Code Mode is disabled):

- `opencode.schedule_create`
- `opencode.schedule_list`
- `opencode.schedule_pause`
- `opencode.schedule_resume`
- `opencode.schedule_delete`

Schedules belong to the current session. The prompt wakes that same session later using its active agent, so the session must already use the intended review agent. The review commands select their agents; for example `/android-review` uses `android-reviewer` and `/android-deep-review` uses `review-orchestrator`. Do not change agents or models just to create a schedule.

## Build the schedule

1. Parse the review request into the review command, target/focus and time. Preserve targets such as `MR !234`, `against develop`, commit IDs, paths and focus text verbatim. `skills/android-scheduling/schedule.mjs` is the checked reference implementation for parsing and prompt construction.
2. Resolve ambiguous times against the current date and the server's configured timezone (`timezone` in `opencode.json`, or the local server timezone when unset). "At 10 pm" means the next future 22:00: today if it is still future, otherwise tomorrow. Use an explicit date for `tomorrow`/`today` requests and reject times already in the past. State the resolved date, time and zone clearly.
3. Choose the trigger:
   - One time: `{ at: "YYYY-MM-DDTHH:mm" }` in server timezone (or include `tz` as an IANA zone when known).
   - Delay: `{ in: "2 hours" }` or another duration such as `45 minutes`.
   - Recurring: `{ cron: "0 22 * * *" }` for daily at 10 pm, or `{ every: "1 hour" }` for intervals. Add `ends` when the user gives an end condition, using `{ after }`, `{ at }` or `{ times }`.
4. Call `opencode.schedule_create` with:
   - `name`: a short label such as `android-review MR !234`
   - `when`: the selected trigger
   - `prompt`: a self-contained request beginning with `Android review request.` that includes the review command's complete target, focus and optional `depth <level>` override so it works without the current conversation
5. Reply in one line with the schedule ID, what will run, and the next local firing time. Do not claim the review itself ran.

## Manage schedules

- List the current session's schedules with `opencode.schedule_list`.
- Pause, resume or delete a schedule by ID with `opencode.schedule_pause`, `opencode.schedule_resume` or `opencode.schedule_delete`.
- Schedules only fire while the OpenCode server is running. Do not replace them with background shell loops or filesystem timers.
