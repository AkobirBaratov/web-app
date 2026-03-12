## 2025-05-14 - Stable Callbacks in Streaming AI Interfaces
**Learning:** In chat applications with rapid state updates (streaming), wrapping `sendMessage` in a standard `useCallback` with `chats` as a dependency causes the `ChatInput` to re-render on every token. Using the "Latest Ref" pattern (storing state in `useRef` and updating it via `useEffect`) allows the callback to remain strictly stable.
**Action:** Use `useRef` for state access inside callbacks that need to be passed to memoized input components to prevent typing lag or redundant renders during streaming.

## 2025-05-14 - Granular Sidebar Memoization
**Learning:** AI streaming updates typically only affect the active chat's message list, not its metadata (title/ID). A standard `React.memo` on a `Sidebar` component receiving a list of chat objects will still trigger re-renders if the list reference changes.
**Action:** Implement a custom comparison function for `Sidebar` that deep-checks only the metadata (id, title) and active state, effectively ignoring message content updates in the parent state.
