## 2025-05-15 - [React.memo and prop stabilization]
**Learning:** Redundant UI re-renders during message content streaming can be drastically reduced by using `React.memo` on leaf components and ensuring all passed props (objects/arrays/functions) are stabilized via `useMemo` or `useCallback`. A common pitfall is memoizing an array using a dependency that changes on every update (like the full `chats` array), which resets the memoization.
**Action:** Use a stable dependency for `useMemo` (like a stringified list of IDs/titles) and use the `useRef` pattern in hooks to keep event handlers strictly stable.

## 2025-05-15 - [ReferenceError in useChat.ts]
**Learning:** Moving logic between blocks in a complex hook like `useChat` can easily lead to "Cannot access 'variable' before initialization" errors if the variable declaration isn't hoisted or moved to the top of the scope.
**Action:** Always define key objects (like `userMessage`) at the top of the handler scope before any conditional branching.
