## 2025-05-14 - Stable Callbacks in Streaming UIs
**Learning:** In applications with high-frequency state updates (like AI streaming), wrapping handlers in `useCallback` is insufficient if they depend on the streaming state. This causes child components (like ChatInput) to re-render on every token.
**Action:** Use `useRef` to mirror the streaming state and access the latest values via `.current` inside `useCallback` handlers. This keeps the handler reference stable across the entire stream while still providing access to the "live" state.
