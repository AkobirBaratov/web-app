## 2025-05-15 - [Stable Callbacks with Refs in useChat]
**Learning:** In chat applications where state (like `chats`) updates frequently during streaming, handlers like `sendMessage` often cause re-renders of child components (like `ChatInput`) if they depend on that state. Wrapping handlers in `useCallback` isn't enough if the state is in the dependency array.
**Action:** Use `useRef` to mirror the state and access `.current` inside `useCallback` handlers. This keeps the callback reference stable across all renders while still having access to the latest state, effectively breaking the re-render chain for child components.

## 2025-05-14 - [Stable Props with Derived String Keys]
**Learning:** Memoized components like `Sidebar` can still re-render if props (like `history` arrays) are re-created on every render. If the parent component re-renders frequently (e.g., during message streaming), even `useMemo` on the prop might not help if its dependencies change.
**Action:** Use a derived string key (e.g., `chats.map(c => \`${c.id}:${c.title}\`).join(",")`) as the dependency for `useMemo`. This ensures the prop reference only changes when the actual metadata of interest changes, ignoring content updates in the messages.
