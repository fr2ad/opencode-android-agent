---
description: Check logic, edge cases and data integrity.
mode: subagent
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: subagent, resource: "*", effect: deny }
  - { action: "*_*", resource: "*", effect: deny }
---

Load android-review-protocol first. Follow its read-only scope and evidence rules.

For paginated lists, trace initial load, overlapping append and refresh, query replacement, end-of-list, failure and retry. Check for repeated or skipped pages and stale writes. Inspect reuse and error handling under the applicable project rules.

Trace inputs through validation, null handling, transformations, error recovery, retries and persistence. Check empty and boundary values, partial success, invalid state transitions and idempotency. Find concrete counterexamples to the intended behavior.
