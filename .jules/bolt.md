## 2025-02-17 - Stabilizing Derived State Dependencies
**Learning:** Using an entire state object (like `chats`) as a dependency for derived data (like `sidebarHistory`) causes the derived state reference to change on every update, even if the relevant parts of the object remain unchanged. This can break downstream `React.memo` optimizations.
**Action:** Extract the relevant stable parts of the state into a separate dependency (e.g., using `JSON.stringify` on filtered properties) to provide a stable reference for the derived value.
