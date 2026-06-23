## 2026-06-23 - Surgical Assistant Message Updates
**Learning:** In streaming chat interfaces, deep cloning the entire message history on every token update defeats component memoization. By only updating the specific assistant message object while preserving identity for all others, we enable React.memo to skip expensive re-renders for the whole history.
**Action:** Always ensure state updates during streaming are surgical and maintain referential integrity for non-changing data structures.
