## 2025-05-14 - [Sidebar Re-render Optimization]
**Learning:** During chat streaming, the `chats` state updates frequently. If `Sidebar` receives a history prop derived from `chats` (e.g., via `.map()`), it re-renders on every token even if no titles changed because the array reference is new.
**Action:** Use a derived string key (e.g., `chats.map(c => \`\${c.id}:\${c.title}\`).join(",")`) as a `useMemo` dependency to stabilize the history prop identity.

## 2025-05-15 - [Stable Callbacks with useChat]
**Learning:** React components like `ChatInput` that depend on a `sendMessage` callback from a custom hook will re-render if that callback changes. If `sendMessage` depends on `chats` or `activeChatId` state, it changes on every token update.
**Action:** Use `useRef` to track state internally in `useChat.ts` and access `.current` inside the `useCallback` handler to keep the callback identity strictly stable.
