## 2025-05-14 - Derived string keys for stable memoization
**Learning:** Using a derived string key (e.g., `chats.map(c => `${c.id}:${c.title}`).join(",")`) as a dependency for `useMemo` can stabilize props that would otherwise change on every state update (like message streaming), significantly reducing re-renders of heavy components like Sidebar.
**Action:** Use derived string keys to stabilize props derived from frequently updating arrays when deep comparison is needed but not provided by React.

## 2025-05-14 - Stable callbacks with useRef in useChat
**Learning:** To keep handlers like `sendMessage` strictly stable (preventing downstream re-renders of components like `ChatInput`), use `useRef` to track the latest state and access it via `.current` inside the callback, instead of including state in the dependency array.
**Action:** Implement `useRef` mirroring for `chats` and `activeChatId` in `useChat` to ensure `useCallback` handlers have stable references.
