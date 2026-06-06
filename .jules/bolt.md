## 2025-05-15 - React Performance in Streaming Applications
**Learning:** In LLM applications with real-time streaming, parent components that consume the chat state will re-render on every token. This can propagate to the entire component tree unless careful memoization is applied. Using stable refs in hooks and React.memo in views is critical for a smooth UI.
**Action:** Always use stable handlers (useCallback + useRef) in chat hooks to prevent re-rendering the message input and sidebar on every token update.
