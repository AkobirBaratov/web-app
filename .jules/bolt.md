## 2025-05-15 - State-Ref Synchronization in Async Callbacks
**Learning:** In high-frequency update scenarios like AI streaming, functional state updates `setState(prev => ...)` should be paired with internal `ref` synchronization (`ref.current = next`) inside the same callback to provide stable handlers. However, when an immediate async side effect (like `fetch`) follows, the `ref` update might be batched.
**Action:** Always capture the calculated 'next' state in a local variable within the functional update and pass it explicitly to subsequent async operations to guarantee data consistency.
