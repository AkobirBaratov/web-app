
## 2025-05-16 - Optimizing Chat Streaming Re-renders
**Learning:** In a streaming chat application, updating the message list triggers re-renders of the entire component tree. Even if children are memoized, they will re-render if the parent passes them new object references (like a freshly mapped history array) or unstable callbacks. Using a derived string key (e.g., `.join(",")`) for `useMemo` dependencies is a highly effective way to stabilize props that are derived from frequently changing state but whose content remains stable for specific components.
**Action:** Always check if parent-derived props (like a sidebar's chat history) can be stabilized using `useMemo` with a derived primitive key when the underlying state (the full chat messages) updates frequently.
