## 2025-05-15 - Stabilizing Sidebar during Chat Streaming
**Learning:** In a chat application where the sidebar displays a list of chat titles, streaming new tokens into a message in the active chat can trigger unnecessary sidebar re-renders if the sidebar receives the entire `chats` object or a derived array of titles. Even with `useMemo` for the derived history, any change to the `chats` state (like adding a token to a message) creates a new array reference.

**Action:** Use `React.memo` with a custom comparison function for the Sidebar component. This comparator should perform a deep comparison of the relevant fields (e.g., `id` and `title`) in the history array, allowing the component to ignore updates to message content within those chats, which the sidebar doesn't display.
