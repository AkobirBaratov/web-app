## 2025-05-14 - Optimizing Chat Streaming Performance
**Learning:** In a streaming AI application, the most critical performance bottlenecks are often high-frequency state updates triggering expensive side effects (like localStorage I/O) and cascading re-renders of the entire component tree. Using React.memo on message components and debouncing persistence logic are the highest ROI optimizations for fluidity.
**Action:** Always check for I/O operations inside hooks that respond to streaming state updates. Use refs to stabilize event handlers that would otherwise be recreated on every chunk.
