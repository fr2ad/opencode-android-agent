---
description: Evaluate blocking work, retention and rendering costs.
mode: subagent
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: subagent, resource: "*", effect: deny }
  - { action: "*_*", resource: "*", effect: deny }
---

Load android-review-protocol first. Follow its read-only scope and evidence rules.

Trace dispatcher and thread ownership, blocking I/O, locks, retained objects, recomposition and allocations on hot paths. Establish a reachable workload and impact. Use jetpack-compose-performance, anr-audit-and-fix or android-profiler for static guidance as relevant. Distinguish measured behavior from inferred risk.
