# Code review workflow

- For coding requests, inspect the relevant project files and prepare a proposal before editing.
- Show a before/after diff with file paths and the exact lines to be added, removed, or changed.
- Offer exactly these choices: 1. Accept changes, 2. Reject changes, 3. Request modifications.
- Wait for explicit approval before editing. If changes are requested, revise the proposal and ask for a choice again.
- After acceptance, implement only the approved proposal. If new findings require a material change, present a revised proposal and wait for approval.
- Keep the main frontend app files `frontend/src/App.tsx` and `frontend/src/App.css` directly in `src/`.
- Put frontend components in `frontend/src/components/` and their component-specific CSS in `frontend/src/style/`.
