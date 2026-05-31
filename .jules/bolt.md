## 2025-05-15 - React Compiler & Manual Memoization Stability
**Learning:** In Next.js 16 (React 19), attempting to stabilize `useMemo` dependencies using derived string keys (e.g., `chats.map(c => c.id).join('|')`) to avoid re-renders during streaming can cause the React Compiler to skip optimizations with a "Compilation Skipped" warning if the manual memoization doesn't align with inferred dependencies.
**Action:** Stick to standard state dependencies in `useMemo` and `useCallback` to maintain compatibility with the React Compiler, and focus on `React.memo` and stable hook references (via `useRef`) in the business logic layer to manage streaming performance.

## 2025-05-15 - LocalStorage Performance during Streaming
**Learning:** Writing to `localStorage` on every token during an AI stream is a synchronous main-thread bottleneck that scales poorly with chat history size.
**Action:** Throttle or defer `localStorage` persistence until `isLoading` transitions to `false` or use a debounced effect to ensure smooth UI performance during rapid state updates.
