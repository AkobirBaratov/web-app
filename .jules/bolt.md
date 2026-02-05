## 2025-05-23 - [Message Streaming Optimization]
**Learning:** Frequent localStorage writes during AI message streaming (every chunk) can significantly impact UI responsiveness and I/O performance. Combined with component re-renders, this creates a major bottleneck in chat applications.
**Action:** Always debounce state persistence to localStorage in chat applications. Use React.memo with custom comparison functions for components that depend on stable properties (like chat titles in a sidebar) even when the overall chat state is changing rapidly.
