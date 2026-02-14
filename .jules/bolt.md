# Bolt's Performance Journal

## 2025-05-15 - Debouncing Synchronous I/O in Chat Hooks
**Learning:** Frequent synchronous I/O operations (like `localStorage.setItem`) during rapid state updates (e.g., AI message streaming) can block the main thread and cause UI stuttering. `JSON.stringify` on large objects is particularly expensive.
**Action:** Always debounce persistence logic that depends on frequently changing state. Combine with `beforeunload` and component unmount cleanup (using `useRef` for the latest state) to ensure data robustness without sacrificing performance.
