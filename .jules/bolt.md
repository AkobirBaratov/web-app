## 2025-05-15 - Stable Handlers with Ref Synchronization
**Learning:** In high-frequency update scenarios like AI streaming, functional state updates should be paired with internal ref synchronization inside the same callback. This allows handlers to remain stable (empty dependency array) while still having access to the latest state snapshot without closure issues.
**Action:** Use the pattern \`setChats(prev => { const next = ...; chatsRef.current = next; return next; })\` to keep \`sendMessage\` stable.

## 2025-05-15 - React Compiler vs. Manual Memoization
**Learning:** Next.js 16 (React Compiler) can skip optimization if manual memoization dependencies (like derived string keys) do not align perfectly with inferred dependencies.
**Action:** Prefer standard state dependencies in \`useMemo\` and \`useCallback\` to avoid 'Compilation Skipped' warnings during production builds.
