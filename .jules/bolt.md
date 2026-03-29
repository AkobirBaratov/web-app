## 2025-05-14 - Stabilizing Derived Prop References for Memoized Lists
**Learning:** In high-frequency update scenarios (like AI streaming), standard `useMemo` on derived arrays (e.g., `chats.map(...)`) fails if the source array's elements are frequently updated, even if the fields the consumer cares about are stable. Stabilizing the dependency array with a joined string of IDs/titles (e.g., `chats.map(c => \`\${c.id}-\${c.title}\`).join('|')\`) ensures the memoized reference only changes when relevant metadata actually updates.

**Action:** When passing derived lists to `React.memo` components, use a stable primitive dependency (like a joined string of relevant keys) to prevent unnecessary child re-renders during deep object updates.
