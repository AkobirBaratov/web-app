## 2025-05-14 - Optimizing Chat Streaming Performance
**Learning:** React state updates during rapid streaming (e.g., AI chat) can cause significant performance degradation due to redundant re-renders of the entire message history and excessive I/O if state is synced to localStorage on every change. Functional updates + stable callbacks + React.memo + debounced I/O are essential for a smooth chat experience.
**Action:** Always debounce localStorage/database syncs during streaming, and ensure message components are memoized to prevent O(N) re-renders per token.
