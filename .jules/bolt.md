
## 2025-05-15 - Stale Closures in Stable Handlers
**Learning:** Wrapping handlers in `useCallback` with empty/stable dependency arrays while accessing reactive state (like `chats` or `activeChat`) creates stale closures that break core functionality. Functional updates (`setChats(prev => ...)`) and `useRef` to track latest state are essential for maintaining stable handler references without sacrificing correctness.
**Action:** Always use functional state updates or refs when accessing state inside memoized callbacks that are intended to be stable across renders.

## 2025-05-15 - Derived Keys for Memoization
**Learning:** In components where props are derived from arrays (like `history` from `chats`), standard memoization fails because the array reference changes on every update. Using a derived string key (e.g., `chats.map(c => c.id).join(",")`) as a `useMemo` dependency provides a stable reference that only changes when the structural data changes.
**Action:** Use derived string keys for `useMemo` when stabilizing props derived from frequently updating state arrays.
