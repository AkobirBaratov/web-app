## 2025-05-15 - Stable Streaming Handlers
**Learning:** Using `useRef` to track state in `useChat.ts` allows `sendMessage` to be wrapped in `useCallback` without adding `chats` to its dependency array. This prevents `ChatInput` from re-rendering on every token during streaming.
**Action:** Always use refs to stabilize high-frequency handlers that interact with streaming state.

## 2025-05-14 - Derived String Keys for useMemo
**Learning:** React's `useMemo` dependency array performs shallow equality checks on arrays. To stabilize a prop like `sidebarHistory` that is derived from `chats`, using a stringified key like `chats.map(c => \`${c.id}:${c.title}\`).join(",")` ensures the memo only invalidates when IDs or titles actually change, ignoring message updates.
**Action:** Use derived string keys for `useMemo` dependencies when stabilizing props derived from complex state objects.
