## 2025-05-14 - Chat Streaming Performance Bottlenecks
**Learning:** In a chat application where messages stream in, every token update can trigger a full application re-render. Memoizing core components (Sidebar, ChatInput, ChatMessage) is critical, but only effective if props remain stable.
**Action:** Use \`useCallback\` and \`useRef\` in custom hooks to provide stable event handlers, and ensure \`useMemo\` is used for derived data props.

## 2025-05-14 - Avoiding Side-Effects in PRs
**Learning:** Cleaning up environment-specific files (like \`bun.lock\` or \`dev_output.log\`) can be seen as a regression if those files are part of the repository's source of truth or state.
**Action:** Only commit changes that are directly related to the optimization task. Use \`git restore\` to revert accidental changes to lockfiles.
