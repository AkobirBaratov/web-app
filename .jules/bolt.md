## 2025-05-14 - Optimizing Chat Streaming Renders
**Learning:** Chat message streaming causes the entire `chats` state to update frequently. Any component receiving the full `chats` array or a derived list (like Sidebar history) re-renders on every token. Standard `useMemo` fails because the array reference changes.
**Action:** Use a derived string key (e.g., `chats.map(c => \`${c.id}:${c.title}\`).join(",")`) in `useMemo` dependencies to only trigger re-renders when chat titles or IDs change, ignoring message content updates.

## 2025-05-15 - Stable Callbacks with State Refs
**Learning:** Stable callbacks (like `sendMessage`) are critical for preventing `ChatInput` re-renders. However, they often need the latest state. Including state in `useCallback` dependencies breaks stability during streaming.
**Action:** Use `useRef` to mirror state (`chatsRef`, `activeChatIdRef`) and access these refs inside the callback. This keeps the function identity stable while ensuring access to the freshest data.
