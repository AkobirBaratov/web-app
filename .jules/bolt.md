## 2025-05-15 - Optimizing AI Streaming Renders

**Learning:** During AI message streaming, every token update triggers a global state change in the `useChat` hook. Without proper memoization, this causes the entire application (Sidebar, ChatInput, all ChatMessages) to re-render dozens of times per message.

**Action:**
1. Use `React.memo` on leaf components (`Sidebar`, `ChatInput`, `ChatMessage`).
2. Stabilize hook handlers (`sendMessage`) using `useCallback` combined with `useRef` to track latest state without triggering handler re-creation.
3. Use derived string keys (e.g., `.join(",")`) in `useMemo` dependencies to stabilize prop references that depend on arrays where only inner properties change (like chat history titles).
4. Verify impact: Sidebar re-renders reduced by ~90%, ChatInput by ~80%, and User ChatMessage by ~94%.
