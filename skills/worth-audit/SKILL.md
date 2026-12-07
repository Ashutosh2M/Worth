---
name: worth-audit
description: "Read-only repo performance and migration ROI audit. Profiles real load, checks Amdahl/boundary floors, and scans worth-defer markers."
license: MIT
---

# Worth Audit

Audit the named folder, subsystem, or full repo for real bottlenecks and polyglot migration ROI. **One-shot read-only report: edit zero files, add zero dependencies, change no mode.**

## 0. Harvest Existing Deferral Gates
Scan tracked source files (excluding Markdown and `.agents/`) for existing `worth-defer:` markers:
- Inside a Git repo: `git grep -nEI '^[[:space:]]*(#|//|/\*|--)[[:space:]]*worth-defer:' -- ':!*.md' ':!.agents/'`
- Outside a Git repo (skip `git blame`): `git grep --no-index --exclude-standard -nEI '^[[:space:]]*(#|//|/\*|--)[[:space:]]*worth-defer:'`
*(Treat exit code `1` with empty stdout as zero markers, not an error.)*
Flag any marker missing a digit in `revisit:` as `[no-numeric-trigger]` and any `measured:` date older than 180 days as `[stale>180d]`. Respect healthy gates unless measured load crosses their trigger.

## 1. Map & Profile First
- Read build/CI workflows, manifests, entry points, plugin hooks, and git remotes (fork check). State assumed workload and SLA.
- Run non-interactive profiling on a representative workload (at least 200 ms total runtime or 100 iterations):
  - Python: `py-spy record -f raw --native` (or `python -m cProfile -s tottime` if `ptrace` is restricted); memory: `memray` (Linux/macOS) or `tracemalloc` (Windows).
  - Node/TS: `node --cpu-prof`; Go: `go test -bench=. -benchmem -cpuprofile`; CLI: `hyperfine --warmup 3 --runs 20 --export-json bench.json`.
- Separate wait/I/O time from on-CPU host time, peak RSS, and p99 tail pauses.
- **Honesty & Fixture Gate:** If no profiler can run, set Verdict to `UNMEASURED — NO MIGRATION VERDICT`. If only a tiny unit test ran (< 200 ms / < 100 iterations), set Verdict to `TOY FIXTURE — UNMEASURED`. In both cases, ban speedup numbers and tag static ideas `[UNVERIFIED]`.

## 2. Triage (Max 10 Subsystems)
Evaluate strictly in order: **R0** -> **R1 (Fast-Host Control)** -> **R2 (Batched Native Leaf)** -> **R3 (Sidecar)** -> **R4 (Full Rewrite)**, or **Leave Alone**.
- Do NOT guess `S_leaf` or dollar payback. Apply Stage A gates: Amdahl ceiling `1 / (1 - p)` (reject avg-latency/throughput ports if `p <= 25%`; check RSS/GC/CVE separately), crossing-count boundary floor, and file-cited repo friction (CI matrix, plugins/Edge, fork drift, FFI safety).
- If R2-R4 looks viable after R1, recommend a **time-boxed 1-day benchmark spike** first—never an unspiked rewrite.

## 3. Output Schema
- **Scope, Fixture & Status:** 2-3 lines (`MEASURED`, `TOY FIXTURE — UNMEASURED`, or `UNMEASURED — NO MIGRATION VERDICT`, plus exact command, OS/CPU, input scale).
- **Deferral Ledger:** Compact table of `worth-defer:` hits and rot flags (or `No worth-defer markers found.`).
- **Bottleneck Table:** `Subsystem | Wall Share % | Type (Import/CPU/RAM/IO/GC) | Ceiling | Command/Evidence`
- **Ranked Findings** (grouped into `Fix in Host (R0-R1)`, `Spike Candidate (R2-R4)`, `Do Not Migrate`; skip empty groups):
  1. **Title** (`path:line`) — Target: `R<0-4> / <Lang>`
     - **Evidence:** Exact metric or `[UNVERIFIED]` static trace.
     - **Action:** Smallest winning change, spike plan, or exact `worth-defer:` line.
     - **Repo-Cited Friction:** Specific CI/plugin/fork/safety file impacted.
- **Verdict:** One line (`Stay in Host`, `Optimize Host First (R0-R1)`, `Spike R2 Leaf (<files> -> <lang>)`, `Spike R3/R4 (<lang>)`, `TOY FIXTURE — UNMEASURED`, or `UNMEASURED — NO MIGRATION VERDICT`).
- **Not checked / Risks:** 1-2 lines.