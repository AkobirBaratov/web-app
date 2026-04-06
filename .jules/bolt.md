## 2025-05-14 - Stable re-renders during message streaming
**Learning:** React components (Sidebar, ChatInput) re-render on every token during AI streaming if handlers or derived props change references. Using `React.memo` alone is insufficient if the parent passes new function/object references.
**Action:** Use `useRef` to track latest state for stable `useCallback` handlers in `useChat`, and use `useMemo` with a derived string key (e.g., `chats.map(c => "${c.id}:${c.title}").join(",")`) to stabilize list-based props in the parent.
