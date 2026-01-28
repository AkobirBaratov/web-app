## 2025-05-15 - [React.memo for Streaming Chats]
**Learning:** In streaming chat applications, the entire message history re-renders for every chunk of text received unless components are explicitly memoized. For a chat with N messages and M chunks, this results in O(N*M) renders, which can cause significant UI lag and high CPU usage as history grows.
**Action:** Always wrap ChatMessage-like components in `React.memo` and ensure the message objects have stable references in the state management logic.

## 2025-05-15 - [Stable Props for Memoized Components]
**Learning:** Even if a component is memoized, it will still re-render if its props change on every parent render. Derived data (like `chats.map(...)`) passed as props must be memoized with `useMemo` to provide a stable reference.
**Action:** Use `useMemo` for array/object transformations in parent components that are passed down to memoized children.
