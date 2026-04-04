## 2025-05-14 - Optimized re-renders during AI streaming
**Learning:** During AI response streaming, the Sidebar was re-rendering on every new word because it received a `history` prop derived from the full `chats` array. Even if the titles and IDs in `history` didn't change, the array reference did.
**Action:** Used `useMemo` for the `history` prop with a stable derived string key (`chats.map(c => \`\${c.id}:\${c.title}\`).join(",")`) as the dependency. This ensures the Sidebar only re-renders when actual chat titles or IDs change, ignoring message updates during streaming.
