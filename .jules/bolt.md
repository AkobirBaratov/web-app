## 2026-06-30 - Cascade Re-renders during AI Streaming
**Learning:** High-frequency state updates during AI streaming cause full tree re-renders if handlers and props are not stabilized. Passing results of `.map()` directly as props (e.g., sidebar history) is a major anti-pattern as it breaks `React.memo` due to fresh object references on every render.
**Action:** Always wrap derived list props in `useMemo` and stabilize handlers using `useRef` state-tracking combined with `useCallback` to ensure `React.memo` can effectively skip re-renders.
