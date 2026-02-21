# Bolt's Performance Journal

## 2025-05-15 - Debounced LocalStorage Persistence Pattern
**Learning:** Saving large state objects to `localStorage` (a synchronous, blocking API) on every update during high-frequency events like AI streaming causes significant main-thread jank and UI unresponsiveness. Using a simple debounce isn't enough because data can be lost if the user navigates away or closes the tab before the timer fires.

**Action:** Always pair debounced `localStorage` writes with a `beforeunload` listener and a component unmount effect that uses a `useRef` to flush the latest state immediately. This ensures zero data loss while maintaining 60fps during streaming.
