# Engineering Principles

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
