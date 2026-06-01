## 2025-05-15 - Initial Assessment
**Learning:** The application re-renders the entire component tree for every token received during AI streaming. `localStorage.setItem` is also called for every token.
**Action:** Use `React.memo` for leaf components, `useCallback` for event handlers, and `useMemo` for derived data. Optimize `localStorage` persistence to trigger only after streaming completes.
