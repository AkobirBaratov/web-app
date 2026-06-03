## 2025-05-15 - Stable Streaming via Refs
**Learning:** React state updates during high-frequency streaming can cause stale closures in async handlers and massive re-renders. Synchronizing state with `useRef` inside functional updates allows handlers to stay stable and access the latest data.
**Action:** Use `useRef` to track state for async handlers and `React.memo` with stable props to keep the UI responsive during AI streaming.
