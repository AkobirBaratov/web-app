## 2025-05-14 - Stabilizing AI Streaming Handlers
**Learning:** During high-frequency AI message streaming, including the entire `chats` array in a `useCallback` dependency array causes the handler to change on every token. This triggers re-renders in child components like `ChatInput`.
**Action:** Use `useRef` to track the latest `chats` and `activeChatId` within the `useChat` hook. This allows handlers like `sendMessage` to remain stable (empty dependency array) while still accessing the current state, preventing redundant re-renders of the input and sidebar.
