## 2025-05-14 - Optimized streaming re-renders
**Learning:** Derived string keys in useMemo (e.g., chats.map(c => `${c.id}:${c.title}`).join(",")) are essential to stabilize props like Sidebar history during high-frequency message streaming, where the array reference changes constantly but the metadata doesn't.
**Action:** Use derived stable keys for memoization when dealing with arrays that undergo frequent internal updates but have stable metadata.

## 2025-05-15 - Stable handlers with refs
**Learning:** Using useRef to track the latest state inside the useChat hook allows keeping event handlers (sendMessage, createNewChat) strictly stable with useCallback([]), which is critical for preventing leaf components like ChatInput from re-rendering.
**Action:** Implement ref-tracking for state inside custom hooks to provide stable callback identities.
