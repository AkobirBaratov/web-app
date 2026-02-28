## 2025-05-15 - Optimizing AI Chat Rendering
**Learning:** During message streaming, components like `Sidebar` and `ChatMessage` (for previous messages) re-render on every new token if their props or state are not memoized. Even if the data doesn't change, reference changes in the parent (e.g., mapping `chats` to a new array for the sidebar) trigger re-renders.
**Action:**
- Wrap heavy list-item components like `ChatMessage` and `Sidebar` in `React.memo`.
- Use `useMemo` for derived props (like history lists) passed to memoized components.
- Stabilize event handlers with `useCallback` in hooks and components to maintain prop reference stability.
- Use `useRef` for current state in hooks to avoid frequent `useCallback` recreation while keeping dependencies simple.
- Optimize state updates in streaming loops to avoid unnecessary object allocations when no change is needed.
