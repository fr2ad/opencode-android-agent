---
description: Select review depth from the change risk and run a read-only Android review
agent: android-auto-reviewer
---

Android review request. If the entire argument is --resume, follow android-review-context Recovery and dispatch in this session instead of starting a new review. Otherwise proceed normally. Resolve the target once, assess the change behavior and affected contracts, select Fast, Standard, Deep or Release depth, and state the selected depth in one line before dispatching. Interpret the following as target, optional focus and optional `depth <fast|standard|deep|release>` override. Empty means local changes. Never substitute a committed comparison for local changes.

$ARGUMENTS
