## 2025-05-15 - [Ref-stabilized streaming handlers]
**Learning:** In streaming chat applications, updating state (like message content) at high frequency causes all handlers dependent on that state (like `sendMessage`) to be recreated if they are wrapped in `useCallback`. This triggers downstream re-renders of memoized components (like `ChatInput`).
**Action:** Use `useRef` to track the latest state of `chats` and `activeChatId` within the `useChat` hook. This allows handlers to remain strictly stable (empty dependency array) while still accessing the latest state, effectively breaking the re-render chain during streaming.

## 2025-05-14 - [Derived string keys for stable props]
**Learning:** `React.memo` and `useMemo` fail to prevent re-renders when passing objects/arrays derived from state that changes frequently (like mapping `chats` to `history`). Standard dependency arrays like `[chats]` will trigger updates on every token.
**Action:** Use a derived string key (e.g., `chats.map(c => "${c.id}:${c.title}").join(",")`) as the dependency for `useMemo`. This ensures the derived prop only changes reference when the underlying metadata actually changes, ignoring message content updates.
