## 2026-07-01 - [Component Memoization and Hook Stabilization]
**Learning:** In a streaming chat application, stabilizing callbacks with useRef and memoizing presentation components like ChatInput and Sidebar significantly reduces redundant re-renders during message streaming.
**Action:** Always prioritize stabilizing function references passed to memoized components to ensure React.memo is effective.
