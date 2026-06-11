## 2025-05-15 - [Ref-Stabilized Streaming Handlers]
**Learning:** During AI streaming, high-frequency state updates to the `chats` array cause all components consuming the `useChat` hook to re-render. Standard `useCallback` dependencies like `[chats]` invalidate the handler on every token, cascading re-renders to memoized child components like `ChatInput` and `Sidebar`.
**Action:** Use `useRef` to track state within the hook and synchronize it via `useEffect`. Wrap handlers in `useCallback` with an empty dependency array, referencing the stable `useRef` to maintain consistent function identities and prevent downstream re-renders during active streaming.

## 2025-05-15 - [Selective Message Identity Update]
**Learning:** Deep cloning the entire message list (e.g., using `map` to create new objects for every message) on every incoming token during streaming defeats `React.memo` for the `ChatMessage` component. Even if only one message is changing, every message becomes a "new" object, forcing a full re-render of the entire conversation history.
**Action:** Use selective spreading (e.g., `[...prev.slice(0, -1), { ...lastMsg, content: updated }]`) to ensure only the specific message being updated gets a new object reference, allowing React to skip re-renders for all preceding messages.
