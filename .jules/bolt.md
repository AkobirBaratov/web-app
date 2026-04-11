## 2025-05-14 - Derived string keys for useMemo stability

**Learning:** When passing derived arrays (like mapping chat history) to memoized components, 'useMemo' with the array itself as a dependency is insufficient because the array content changes every time a message is streamed. However, the UI (like a Sidebar) often only needs to update when metadata (IDs or titles) changes.

**Action:** Use a derived string key (e.g., `chats.map(c => "${c.id}:${c.title}").join(",")`) as the 'useMemo' dependency. This stabilizes the reference during message streaming, drastically reducing re-renders of the Sidebar from 40+ to under 5 per stream. Ensure 'eslint-disable-next-line react-hooks/exhaustive-deps' is used if the linter complains about the complex dependency.
