## 2025-05-15 - Optimizing Chat Streaming Performance

**Learning:** During real-time message streaming, every token update triggers a full re-render of the parent component. Without memoization and stable prop handlers, this causes high CPU usage and sluggish UI as the entire component tree (Sidebar, Input, Message list) re-renders for every single character.

**Action:** Use `React.memo` for all child components. Stabilize event handlers in the parent using `useCallback` paired with `useRef` to track state without creating new function references on every state change. Ensure state updaters in hooks remain pure (React 19) by synchronizing refs inside `useEffect` instead of the state update callback.
