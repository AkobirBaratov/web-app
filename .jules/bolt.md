## 2025-05-15 - Optimizing re-renders during message streaming
**Learning:** During message streaming, even small UI components like the Sidebar and ChatInput were re-rendering on every token (40+ times per message) because of unstable prop references (arrays and functions) passed from the parent. Wrapping these in React.memo is not enough if the parent passes fresh object literals or arrow functions.

**Action:** Always use stable references (useMemo/useCallback) or derived keys for component props. Additionally, use refs to keep callbacks stable in hooks when they need access to state that updates frequently (like the current chat list), while ensuring the state update logic remains pure by using functional updaters.
