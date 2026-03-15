## 2025-05-14 - Redundant re-renders during AI streaming
**Learning:** React components (Sidebar, Message list) re-render for every token chunk received during AI streaming because state updates are triggered frequently.
**Action:** Use React.memo with custom comparison functions to isolate components that don't need to update on every chunk (e.g., Sidebar), and ensure parent handlers are stable using useCallback and useRef to prevent breaking memoization in children.
