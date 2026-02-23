## 2025-05-14 - Debounced I/O and Component Memoization
**Learning:** Frequent synchronous I/O to `localStorage` during AI streaming is a major performance bottleneck, as `JSON.stringify` on large chat histories blocks the main thread. Additionally, React re-renders all previous messages in a list on every streaming chunk unless components are memoized and use stable keys/props.
**Action:** Always implement debounced state persistence for high-frequency updates and use `React.memo` with stable message IDs for chat lists to ensure only the latest message re-renders during streaming.
