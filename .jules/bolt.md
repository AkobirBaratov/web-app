## 2025-05-14 - React Compiler and Manual Memoization
**Learning:** The React Compiler (React 19) in Next.js 16 will skip optimization if manual memoization (like `useMemo`) uses dependencies that don't match the inferred ones. For example, using a derived string `sidebarDeps` instead of the source `chats` array as a dependency caused a lint error and skipped optimization.
**Action:** Align manual `useMemo`/`useCallback` dependencies with the state source to satisfy the compiler, and use custom comparison functions in `React.memo` for child components to achieve fine-grained re-render control during high-frequency updates like streaming.

## 2025-05-14 - Playwright Strict Mode and Chat Apps
**Learning:** In chat applications, the same text (e.g., the user's message) often appears in multiple places simultaneously: the sidebar history, the chat message list, and sometimes quoted in the AI's response. This causes Playwright's `get_by_text` to fail in strict mode.
**Action:** Use `.first` or specific scoping (e.g., `page.get_by_role("main").get_by_text(...)`) when verifying chat content to avoid strict mode violations.
