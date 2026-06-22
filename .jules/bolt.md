## 2025-05-14 - Optimized chat streaming re-renders and I/O

**Learning:** During AI message streaming, updating React state for every token triggers expensive re-renders and synchronous `localStorage` writes. Gating `localStorage` persistence with an `isLoading` check and using `React.memo` with stable object identities for messages significantly reduces main-thread blocking and CPU usage.

**Action:** Always gate heavy side-effects like disk I/O or expensive analytics during high-frequency state updates (like streaming or mouse moves). Use functional state updates combined with refs to maintain both React purity and access to the latest state in async closures.
