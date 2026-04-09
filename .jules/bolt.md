## 2025-05-14 - Stable state tracking in useChat.ts

**Learning:** In a high-frequency streaming application, keeping state handlers stable is critical. Using `useRef` to track the latest `chats` and `activeChatId` within a `useCallback` allows the handler to access the most recent state without triggering its own re-definition on every state update. Combined with `React.memo` and stable parent props, this significantly reduces re-renders of the sidebar and input components.

**Action:** Always use the `useRef` pattern for async handlers that need access to rapidly changing state in the same hook, to preserve callback stability for child components.
