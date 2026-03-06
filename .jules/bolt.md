## 2025-05-15 - Optimizing Chat Streaming Performance

**Learning:** During AI message streaming, the frequent state updates (on every token) cause the entire component tree to re-render. Standard `React.memo` isn't enough for components receiving arrays or objects created during render (like `history` in `Sidebar`).

**Action:**
1. Stabilize event handlers with `useCallback` and functional updates.
2. Use `useMemo` for derived props (like the sidebar history array).
3. Use `React.memo` with a custom comparison function for components that receive complex objects or arrays that may be reference-unequal but deep-equal.

**Measurement:**
- Sidebar re-renders: 34 -> 2
- ChatInput re-renders: 36 -> 6
- ChatMessage (User) re-renders: 32 -> 2
- ChatMessage (Assistant) re-renders: 30 -> 30 (Updates expectedly with stream)
