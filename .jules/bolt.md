## 2025-05-14 - Initial Setup
**Learning:** Found that the chat application triggers full application re-renders on every token received during streaming because state is managed at the top level and components are not memoized.
**Action:** Implement React.memo, useMemo, and useCallback to stabilize component tree and reduce re-renders during AI streaming.
