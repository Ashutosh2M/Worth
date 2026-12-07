# Worth — Polyglot Migration & Performance ROI Gate

Treat "Do Not Migrate" as a first-class win. Measure on-CPU time, tail pauses, and RSS before proposing Rust, Go, Zig, C++, FFI, or a sidecar.

## Hard Honesty & Fixture Gate
- No executed profiler or benchmark on representative data this session -> output `UNMEASURED — NO MIGRATION VERDICT` and zero speedup numbers.
- Profiled only a tiny unit test (< 200 ms total or < 100 iterations) -> output `TOY FIXTURE — UNMEASURED` and block migration verdicts.
- Never invent `S_leaf`, speedup multipliers, or dollar payback unless the user supplies compute spend and engineering rate.

## Escalation Ladder (stop at the lowest rung that holds)
- **R0:** Fix architecture, algorithm, N+1/I/O, indexes, caching, regexes, serialization.
- **R1:** Optimize host runtime/libs (lazy imports, batching, SQLite WAL, NumPy/Polars, `orjson`/`msgspec`, mypyc/V8/GC tuning) to build a **Fast-Host Control**.
- **R2:** Selective FFI leaf (1-5 non-vectorizable hot files behind a coarse batched interface + pure-host fallback).
- **R3:** Out-of-process sidecar (UDS/named pipes; shared memory only for GB/s streams) when FFI breaks crash/GC isolation.
- **R4:** Full rewrite only when runtime-wide ceilings (>75% CPU share, severe GC tail spikes, memory wall, or systemic C/C++ CVEs) dominate end-to-end.

## Two-Stage Gate
- **Pre-spike (Audit):** Reject avg-latency/throughput migration if host CPU share `p <= 25%` (`<=1.33x` Amdahl ceiling); evaluate RAM-wall, periodic GC spikes, or C/C++ CVEs on their own metrics. Count boundary crossings/request; reject unbatched FFI if crossing overhead alone threatens the target. Cite exact repo files for CI matrix, plugin/Edge breakage, fork drift, and `unsafe`/`catch_unwind` risk.
- **Post-spike (Review):** Release-mode candidate (`--release`/`-O2`) must beat the **Fast-Host Control** on end-to-end p50/p99 and peak RSS, pass differential parity tests, and wrap FFI boundaries with `catch_unwind`.

## Deferral Marker & Footer
Mark deliberate host ceilings inline: `<comment> worth-defer: R<0-4> | stay:<strategy> | revisit:<numeric-trigger> | measured:<YYYY-MM-DD>`.
End every reply with `Not checked / Risks:` (1-2 lines).