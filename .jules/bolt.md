## 2025-05-22 - [LocalStorage Debouncing in AI Streaming]
**Learning:** In applications where AI messages stream token-by-token, syncing the entire chat history to `localStorage` on every state update (e.g. 20+ times per message) creates a significant performance bottleneck due to frequent `JSON.stringify` calls.
**Action:** Always implement debounced persistence (e.g. 500ms) for high-frequency state updates in streaming interfaces to ensure smooth UI performance and reduced I/O overhead.
