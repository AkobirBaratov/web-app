# Bolt's Journal

## 2025-05-22 - [Memoization of Chat Components]
**Learning:** Found that `ChatMessage` and chat history transformations in `src/app/page.tsx` were not memoized. In a streaming chat interface, this leads to O(N) re-renders per incoming text chunk (where N is the number of messages).
**Action:** Implemented `React.memo` for `ChatMessage` and `useMemo` for `history` and `activeMessages`. This reduces the re-render complexity from O(N) to O(1) for the existing messages, significantly improving performance in long conversations.
