## 2026-06-02 - Reducing re-renders during message streaming
**Learning:** During AI message streaming, the parent component (Home) re-renders on every token. Without memoization and stable props, this causes the entire component tree (Sidebar, ChatInput, every ChatMessage) to re-render.
**Action:** Use React.memo for UI components, useCallback with useRef for stable event handlers in hooks, and useMemo with specific dependency keys (e.g., joined IDs/titles) to stabilize derived props. Defer localStorage writes until streaming finishes to reduce I/O overhead.
