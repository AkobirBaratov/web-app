## 2026-05-21 - React Compiler vs Manual Memoization
**Learning:** Next.js 16 with React Compiler (Turbopack) may reject manual `useMemo` optimizations if dependencies are non-idiomatic or don't match the compiler's inferred dependencies.
**Action:** Prefer standard dependency lists for `useMemo` when using React Compiler, and rely on `React.memo` in child components to handle reference equality checks for deeper optimization.
