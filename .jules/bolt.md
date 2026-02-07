## 2025-05-15 - [Streaming Performance Optimization]
**Learning:** In a chat application with streaming responses, every chunk triggers a state update. Without memoization and debouncing, this leads to O(N^2) rendering work and excessive I/O, which can freeze the main thread in long conversations.
**Action:** Always memoize individual message components and debounce persistence (localStorage/DB) during streaming. Use refs to stabilize event handlers that depend on the rapidly changing chat state.
