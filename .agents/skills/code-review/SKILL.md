---
name: code-review
description: Review repository diffs and assess concrete regressions in application behavior, with prioritized findings and file references.
---

# Code review

Read the task and diff, then follow affected callers, entry points, and data across boundaries. Compare new behavior with the requested change and contracts existing consumers rely on. Verify version-sensitive React and Next.js claims against the installed framework guides where applicable.

## Review checks

- **Correctness and regressions.** Trace success and failure paths. Check input changes, existing data and callers, retries, and partial failure when applicable. Verify that missing or failed data yields the intended status or UI.
- **Security.** Trace untrusted input to its validation and privileged operations to their server-side authorization. Check client props, environment variables, errors, and logs for sensitive values.
- **Type safety and framework behavior.** Look for boundary casts that could hide runtime mismatches, invalid hook use, incorrect route props, and server-only imports reachable from a Client Component. Check for hydration issues when rendering depends on browser state.
- **Maintainability and performance.** Check whether components have clear responsibilities and abstractions earn their maintenance cost. Look for repeated requests, new waterfalls, unnecessary client code, or rendering work introduced by the diff. Tie each performance finding to a specific execution path or measurement.
- **Accessibility.** For UI changes, check semantics, accessible names, keyboard operation, and focus behavior where the interaction calls for them.
- **Validation.** Inspect tests and checks for coverage of affected behavior. Run relevant repository commands when practical. Identify unverified behavior and concrete regression cases that existing checks miss.

## Findings

Lead with confirmed findings, highest severity first. Use critical for severe security or data loss, high for a broken core flow or authorization failure, medium for a limited but material regression, and low for a smaller actionable defect. Cite the affected `path:line` for each finding, describe the trigger and impact, and state what needs to change. Mark unverified concerns as questions or validation gaps. If there are no confirmed findings, say so and summarize the checks run and any remaining gaps.
