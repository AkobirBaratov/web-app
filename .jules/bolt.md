## 2025-05-14 - [Chat Streaming Performance]
**Learning:** In a streaming AI application, saving state to `localStorage` on every token update is a significant bottleneck because `JSON.stringify` and `localStorage.setItem` are synchronous and block the main thread.
**Action:** Always debounce persistence operations during high-frequency state updates like streaming.

**Learning:** `React.memo` for chat messages is essential, but it only works if parent components provide stable function and object references via `useCallback` and `useMemo`.
**Action:** Use `useRef` to track state for stable event handlers in hooks to keep their references constant.
