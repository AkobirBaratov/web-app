## 2025-05-22 - [Optimized persistence and UI responsiveness during streaming]
**Learning:** In streaming AI applications, updating state frequently (on every chunk) triggers expensive side effects like synchronous `localStorage.setItem` and `JSON.stringify(history)`. This blocks the main thread and causes visible UI lag.
**Action:** Always debounce persistence logic (at least 1000ms) and use `React.memo` for message components to ensure only the active streaming message re-renders.
