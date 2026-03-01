## 2025-05-14 - Stable Callbacks with Latest State Ref
**Learning:** In 'useChat.ts', using 'useCallback' with a full dependency array (e.g., [chats]) causes all event handlers to change on every streaming token, defeating 'React.memo' in child components. Using a 'useRef' to track the latest state allows 'useCallback' to have an empty dependency array while still accessing current data.
**Action:** Use the "latest ref" pattern for event handlers in hooks that manage frequently updating state (like streaming) to maintain stable references for downstream memoized components.
