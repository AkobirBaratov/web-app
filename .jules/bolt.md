## 2025-05-14 - [LocalStorage Debouncing in Streaming Apps]
**Learning:** In chat applications with streaming responses, synchronous I/O like localStorage.setItem becomes a major bottleneck because it fires on every token. Standard debouncing reduces I/O by >95% without sacrificing user experience.
**Action:** Always debounce persistence logic that depends on high-frequency state updates, and ensure a 'beforeunload' listener and unmount cleanup are used with refs to prevent data loss.
