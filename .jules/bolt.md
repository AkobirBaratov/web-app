## 2025-05-15 - React Compiler & useMemo Dependency Alignment
**Learning:** Next.js 16's React Compiler (React 19) skips optimization of components with a "Compilation Skipped: Existing memoization could not be preserved" error if manual `useMemo`/`useCallback` dependencies don't exactly match the inferred ones. Attempting to use a proxy string key (e.g., `sidebarHistoryKey`) instead of the source array (`chats`) triggered this.
**Action:** Always include the source state/prop in the dependency array alongside any derived stability keys, or rely on standard dependencies when the Compiler is active to ensure the component remains eligible for automated optimization.

## 2025-05-15 - useChat Handler Stabilization via Refs
**Learning:** In streaming applications, high-frequency state updates (tokens) cause parent re-renders. Standard `useCallback` hooks often re-create because they depend on the state they update.
**Action:** Use `useRef` to maintain a stable "current" version of the state and sync it via `useEffect`. This allows `useCallback` handlers to have empty or minimal dependency arrays, significantly reducing downstream re-renders in memoized children like `ChatInput` and `Sidebar`.
