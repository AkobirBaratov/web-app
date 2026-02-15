## 2025-05-15 - [Chat Performance Optimization]
**Learning:** High-frequency state updates during AI message streaming cause massive re-render overhead in the entire component tree and excessive I/O if localStorage is synced on every chunk.
**Action:** Always wrap chat message list items in `React.memo`, memoize list-derived props (like Sidebar history) using stable primitive keys, and debounce localStorage/API syncs during streaming.
