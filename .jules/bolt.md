## 2025-05-15 - [Chat Performance Optimization]
**Learning:** React 19/Next.js 16 components re-render aggressively during message streaming because state updates (chats array) trigger cascading renders. Functional updates and refs are essential for stabilizing handlers.
**Action:** Use 'React.memo' for leaf components, 'useMemo' with stable keys (like title joins) for list props, and stable 'useCallback' handlers synchronized via 'useRef' to minimize the render tree.

## 2025-05-15 - [localStorage Performance]
**Learning:** Synchronous 'localStorage.setItem' calls on every token received during streaming cause measurable main-thread blocking.
**Action:** Throttle persistence by only writing to 'localStorage' when 'isLoading' is false (i.e., when streaming finishes).
