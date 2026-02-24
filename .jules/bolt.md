## 2025-05-15 - Debouncing localStorage updates during AI streaming
**Learning:** AI streaming in React can trigger dozens of state updates per second. If these updates are tied to synchronous I/O like `localStorage.setItem(JSON.stringify(state))`, it can cause significant main thread jank and disk I/O overhead.
**Action:** Always debounce persistence logic when state updates are frequent (like streaming). Use a combination of `useRef`, `beforeunload`, and component cleanup to ensure data integrity while minimizing I/O.
