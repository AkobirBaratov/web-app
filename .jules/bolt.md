## 2025-05-15 - [LocalStorage Bottleneck during Streaming]
**Learning:** Frequent `localStorage` writes during AI message streaming cause significant performance degradation. Each update triggers `JSON.stringify` on the entire chat history, which is O(N) and blocks the main thread.
**Action:** Always debounce `localStorage` persistence in chat applications, especially when handling streaming responses. A 500ms-1000ms debounce is usually sufficient to group rapid updates into a single I/O operation.

## 2025-05-15 - [Unstable Handler Re-renders]
**Learning:** Passing unstable function references (e.g., `sendMessage` recreated on every render) to memoized components like `ChatInput` or `Sidebar` negates the benefits of `React.memo`.
**Action:** Use `useCallback` to stabilize event handlers. For state-dependent handlers, use `useRef` to track the latest state and avoid dependency cycles that would cause frequent handler recreation.
