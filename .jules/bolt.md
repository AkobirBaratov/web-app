## 2025-05-15 - [Debounced localStorage during streaming]
**Learning:** Calling a persistence function in a `useEffect` cleanup that depends on a rapidly changing state (like streaming text) results in the function being called on every update, defeating the purpose of a debounce `setTimeout` within the same effect.
**Action:** Separate the debounced save into its own `useEffect` and use a second, one-time `useEffect` (empty dependency array) for the `beforeunload` listener and final cleanup save.
