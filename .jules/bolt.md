## 2025-05-15 - Stabilizing Chat Streaming Performance

**Learning:** In React 19 / Next.js 16, functional state updaters must remain pure. Side-effects like assigning variables for subsequent async calls (e.g., `fetch`) inside `setChats` can lead to stale closures or race conditions. Additionally, the React Compiler is strict about manual memoization dependencies; using derived string keys instead of the actual state object can cause 'Compilation Skipped' warnings unless ESLint is specifically instructed.

**Action:** Always use stable `useRef` snapshots to capture current state for async side-effects (like API calls) outside of the render cycle. When stabilizing component props for `React.memo`, ensure dependencies align with the Compiler's expectations or use `// eslint-disable-next-line` to suppress false positives if the optimization is measurably beneficial.
