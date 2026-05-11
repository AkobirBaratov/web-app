# Bolt Journal ⚡

## 2025-05-15 - Initial Assessment
**Learning:** The chat application re-renders the entire UI tree (Sidebar, ChatInput, ChatWindow, etc.) for every token received during streaming because the `Home` component consumes the `chats` state which is updated frequently.
**Action:** Implement `React.memo` for leaf components and stabilize props in the `Home` component using `useMemo` and `useCallback`.
