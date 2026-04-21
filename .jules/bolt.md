## 2025-05-14 - Stabilizing AI Streaming with Derived Keys
**Learning:** During AI message streaming, the `chats` array changes on every token. Standard `useMemo` on derived props like `sidebarHistory` often fails to stabilize because the array reference is always new. Using a derived string key (e.g., `chats.map(c => \`\${c.id}:\${c.title}\`).join(",")`) as a dependency successfully stabilizes components that only care about metadata, not message content.
**Action:** Use derived string keys for `useMemo` dependencies when stabilizing components against high-frequency immutable updates of large collections.

## 2025-05-14 - Stable Callbacks with useRef in useChat
**Learning:** To keep `sendMessage` and other handlers strictly stable (to prevent `ChatInput` re-renders), mirroring reactive state in `useRef` allows the callback to access the latest state without being recreated.
**Action:** Use the `useRef` mirror pattern in complex hooks to provide stable function references to memoized child components.
