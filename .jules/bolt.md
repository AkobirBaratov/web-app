# Bolt's Journal

## 2025-05-14 - Initial Assessment
**Learning:** The application re-renders the entire component tree (Sidebar, ChatWindow, ChatInput) on every token received during streaming because the `chats` state is updated frequently and props passed to children are not stabilized.
**Action:** Implement React.memo for UI components and use useMemo/useCallback in the Home component to stabilize props, especially during message streaming.
