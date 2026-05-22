## 2025-05-14 - Initial Performance Audit
**Learning:** The application re-renders the entire component tree (Sidebar, ChatInput, ChatMessage) on every token received during AI streaming because state is managed at the top level and passed down as non-memoized props.
**Action:** Implement React.memo for leaf components and stabilize props using useMemo/useCallback and refs where necessary to prevent unnecessary re-renders during streaming.
