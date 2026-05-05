## 2025-05-16 - Chat Streaming Performance Baseline

**Learning:** Chat streaming in its current state causes excessive re-renders across the entire component tree. A single message stream (approx 5 seconds) triggers:
- Sidebar: 48 re-renders
- ChatInput: 50 re-renders
- ChatMessage: 94 re-renders
- ChatWindow: 48 re-renders

This is primarily due to:
1. The `chats` state update in `useChat.ts` occurring on every token received.
2. `Sidebar` and `ChatInput` receiving new props (references) from `Home` on every render.
3. Lack of memoization in key UI components.

**Action:** Implement `React.memo` for static/slow-changing components (`Sidebar`, `ChatInput`, `ChatMessage`), stabilize hook handlers using `useRef` and `useCallback`, and memoize derived props in `Home` to prevent unnecessary prop changes during streaming.
