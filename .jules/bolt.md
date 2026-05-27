## 2025-05-15 - [React.memo and Streaming Mutation Bug]
**Learning:** Adding React.memo to ChatMessage caused assistant messages to stop streaming. This happened because the original code was mutating the message content in-place. React.memo uses shallow comparison and didn't detect changes to the mutated object.
**Action:** Always ensure state updates use non-mutating patterns (like nested maps) when using React.memo to ensure changes are detected.

## 2025-05-15 - [Stability with Refs in useChat]
**Learning:** Using useRef to track state within custom hooks allows for completely stable callbacks (useCallback with empty dependency array) while still having access to the "current" state for side effects.
**Action:** Synchronize refs inside functional state updates to keep logic consistent and handlers stable.
