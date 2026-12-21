---
description: Check Android release risks before merging into master
agent: android-release-reviewer
---

Android review request. Review committed changes for release risks. Default to master. Complete the required startup and failure-path audit and audit every affected Android module's effective keep rules against the diff inventory and source packages, including unchanged rule files. Compare baseline and HEAD using the exact Git forms in the agent. Report both audits and the module coverage table. Optional target and focus:

$ARGUMENTS
