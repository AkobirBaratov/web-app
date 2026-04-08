## 2025-05-14 - Stabilizing AI Streaming Renders with Derived Keys

**Learning:** During AI message streaming, the chat history array reference changes on every token. Traditional `useMemo` on the array itself doesn't prevent child re-renders. Using a derived string key (e.g., `chats.map(c => "${c.id}:${c.title}").join(",")`) as a dependency allows `useMemo` to remain stable even when the messages within the chats are being updated.

**Action:** Use derived string keys for `useMemo` dependencies when memoizing components that should only respond to specific metadata changes rather than deep object updates.
