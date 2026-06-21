## 2025-05-14 - React Compiler and Manual Memoization
**Learning:** In Next.js 16 with React Compiler, manually specifying dependencies for `useMemo` or `useCallback` that differ from the compiler's inferred dependencies (e.g., using a derived string key instead of the full object) can cause a "Compilation Skipped" error/warning. The compiler prefers standard state dependencies.
**Action:** Use standard state dependencies for hooks unless there's a strong reason not to, and if using custom comparison logic, apply it at the component level with `React.memo`'s second argument rather than inside `useMemo`.

## 2025-05-14 - Atomic State Updates for Streaming
**Learning:** When starting a streaming response, especially for new entities (like a new chat), it's critical to perform an atomic state update that initializes both the user message and the assistant placeholder. Splitting these into multiple `setChats` calls can lead to race conditions or missing UI elements if the streaming tokens arrive before the placeholder is registered.
**Action:** Use functional updates in `setState` to calculate the next state based on the latest previous state, and ensure all necessary placeholders are present before initiating async fetches.
