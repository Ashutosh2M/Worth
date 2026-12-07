---
name: worth-review
description: "Read-only PR and diff review for language migrations, FFI bridges, and perf claims. Enforces Fast-Host Control, FFI safety, and parity."
license: MIT
---

# Worth Review

Review the named diff, branch, PR, spike, or saved benchmark artifacts (default: uncommitted changes or last commit). **One-shot read-only report: edit zero files.**

## 1. Read Beyond the Diff
- Inspect every caller of the replaced boundary, build/CI manifests (`pyproject.toml`, `Cargo.toml`, `package.json`, `go.mod`, `.github/workflows/`), fallback shims, and test/benchmark scripts.
- Verify whether deterministic before/after artifacts exist covering **Original**, **Fast-Host Control (R0-R1)**, and **Polyglot Candidate (R2-R4)** on the same representative fixture (at least 200 ms / 100 iterations).

## 2. Hunt Six Concrete Failure Modes (no case, no finding)
1. **Missing or strawman baseline:** Speedup claimed without reproducible commands, release flags (`--release`/`-O2`), warm/cold split, p99, or an R0-R1 **Fast-Host Control** comparison.
2. **Skipped lower rung:** Native code added where caching, SQL indexing/WAL, lazy imports, batching, or vectorized host libs solve the bottleneck.
3. **Unbatched boundary tax:** Per-item dict/JSON/IPC calls inside hot loops where marshaling or CGo/GIL overhead erodes end-to-end gain.
4. **FFI & ABI hazards:** Missing `catch_unwind` at `extern "C"` boundaries, undocumented `unsafe` invariants, native heap leaks outside host GC, or GIL held during heavy native work.
5. **Parity & extensibility breaks:** Missing differential/property tests against host behavior, or broken pure-host fallback / plugin / Edge runtime compatibility.
6. **Unpriced CI & merge blast radius:** Missing cross-OS build targets (`ubuntu-latest`, `windows-latest`, `macos-15-intel`, `macos-15` arm64), hardcoded host paths, or massive drift against an active upstream fork.

## 3. Output Schema
- **What this changes:** 2 lines (scope, target language, seam type).
- **Evidence Scoreboard** (only from executed commands or saved JSON/logs; write `MISSING` for absent baselines, never invent numbers):
  `| Metric | Original | Fast-Host Control | Candidate | Net vs. Fast-Host |`
  *(If no executed measurements exist, set Evidence Status to `UNMEASURED — NO MIGRATION VERDICT`.)*
- **Findings** grouped into **Must fix (Block)** and **Should fix** (max 12; skip empty groups). Each finding requires:
  - **Where:** `path:line`
  - **Failure Case:** Exact input, loop, or OS target that breaks or regresses.
  - **Smallest Fix:** Concrete patch or revert to R0/R1.
  - **If Skipped:** Concrete runtime, CI, or maintenance cost.
- **Verdict:** `Ship` | `Optimize Host First (Block #...)` | `Block until Measured (#...)` | `Reject — Stay in Host` | `UNMEASURED — NO MIGRATION VERDICT`.
- **Not checked / Risks:** 1-2 lines.