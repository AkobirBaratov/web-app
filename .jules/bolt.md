## 2025-05-15 - Optimizing chat streaming re-renders
**Learning:** In React 19/Next 16, components consuming large state objects (like a list of chats) re-render on every token update during streaming. Using a derived string key (e.g., joining IDs and titles) as a `useMemo` dependency for props passed to `React.memo` components can drastically reduce re-renders (e.g., Sidebar from 44 to 2).
**Action:** Always look for ways to stabilize prop references in the parent component using `useMemo` with primitive-derived keys when child components are memoized.
