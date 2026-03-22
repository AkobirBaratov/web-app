## 2025-05-14 - Stabilizing Callbacks during AI Streaming

**Learning:** In applications with rapid state updates (like AI token streaming), standard 'useCallback' hooks with state dependencies cause downstream memoized components to re-render constantly. Using 'useRef' to track the latest state allows 'useCallback' to remain referentially stable while still accessing current data.

**Action:** Use 'useRef' for 'chats' and 'activeChatId' inside 'useChat' to keep 'sendMessage' stable, preventing 'ChatInput' and 'ChatWindow' re-renders during active streaming.

## 2025-05-14 - Sidebar Re-render Prevention

**Learning:** Memoizing the 'history' prop in the parent isn't enough if the 'chats' array changes on every token. A custom 'useMemo' dependency key based on chat metadata (IDs and titles) prevents 'Sidebar' re-renders when only the message content of the active chat is being updated.

**Action:** Implement 'historyKey = chats.map(c => `${c.id}-${c.title}`).join('|')' as a 'useMemo' dependency for stable list-based props.
