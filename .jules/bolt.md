# Bolt's Journal - Performance Learnings

## 2025-05-22 - React Rendering Optimization in AI Chat Interface
**Learning:** In AI chat applications with streaming responses, every character update triggers a re-render of the entire chat history if components are not properly memoized. Memoizing `ChatMessage` and stabilizing callbacks in `useChat` hook significantly reduces the work React has to do during streaming. Even if the parent component re-renders, React can skip re-rendering hundreds of previous messages if their props (message objects) haven't changed reference.

**Action:** Always use `React.memo` for message components and ensure that the `messages` array updates preserve the object references of previous messages. Use `useCallback` for event handlers passed to memoized components to prevent reference changes from breaking memoization.
