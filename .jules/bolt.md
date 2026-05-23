## 2025-05-15 - Stable Handlers with Refs for Streaming
**Learning:** During rapid async updates (like AI streaming), React state closures in callbacks become stale. Standard dependency-array based `useCallback` triggers downstream re-renders on every token.
**Action:** Use `useRef` to track state (`chatsRef`, `activeChatIdRef`) and synchronize them in `useEffect`. This allows handlers like `sendMessage` to have empty dependency arrays (perfect stability) while always accessing the latest data.

## 2025-05-15 - In-flight Memoization Stability
**Learning:** `React.memo` on a child (like `Sidebar`) is useless if the parent passes a prop derived via `.map()` (like `history`) unless that derivation is wrapped in `useMemo`. Even with `useMemo`, if the dependency is the entire state array, it will re-calculate on every token.
**Action:** Use a derived string key (e.g., `chats.map(c => c.id + c.title).join('|')`) as a `useMemo` dependency to ensure the memoized value only changes when structural chat data changes, not when message content updates.

## 2025-05-15 - ESLint Complex Dependencies
**Learning:** Next.js/React ESLint rules prohibit complex expressions like `.map().join()` directly in hook dependency arrays.
**Action:** Extract the complex expression to a named variable (e.g., `sidebarHistoryKey`) before passing it to the dependency array.
