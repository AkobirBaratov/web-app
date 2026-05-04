## 2025-05-15 - Stabilizing Chat Streaming Re-renders
**Learning:** Standard React memoization fails during AI streaming because the state (chats array) updates every token. `useMemo` with the array as a dependency causes re-renders on every token. A derived string key dependency (e.g., `chats.map(c => \`${c.id}:${c.title}\`).join(",")`) is necessary to keep components like Sidebar stable while message content is updated.
**Action:** Use derived string keys for `useMemo` and `useRef` to track state for stable `useCallback` handlers in streaming interfaces.
