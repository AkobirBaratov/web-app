# Bolt's Performance Journal

## 2025-05-14 - Stabilizing AI Streaming Renders
**Learning:** In chat applications with real-time streaming, the frequent state updates of the message list trigger re-renders of the entire component tree. Using `useMemo` with a derived string key (e.g., `.join(",")`) for props like sidebar history allows the component to ignore reference changes to the underlying state and only re-render when the relevant data (IDs or titles) actually changes.
**Action:** Always derive stable keys for `useMemo` dependencies when passing data derived from high-frequency state updates to memoized child components.

## 2025-05-14 - Stable Callbacks with useRef
**Learning:** To keep a callback like `sendMessage` strictly stable (empty dependency array) while still accessing the latest `chats` state, use a `useRef` to mirror the state and access the `.current` property inside the callback. This prevents components like `ChatInput` from re-rendering on every token update.
**Action:** Use the `useRef` state-mirroring pattern for handlers passed to memoized leaf components to maximize stability.
