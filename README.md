# worth

**An empirical polyglot migration and performance ROI gate for coding agents.**

`worth` stops coding agents from recommending hype-driven rewrites (Rust, Go, Zig, C++, FFI, or sidecars) until measured profiling data disproves cheaper fixes inside your current language. **"Do Not Migrate" is a first-class winning outcome.**

Built on the open [Agent Skills](https://agentskills.io) standard with zero bundled scripts inside `skills/`, `worth` drops cleanly into **Hermes Agent**, **OpenClaw**, **OpenCode**, **Claude Code**, **Codex**, and **Google Antigravity**, with a 29-line `AGENTS.md` fallback for any other agent.

* **Repository:** https://github.com/Ashutosh2M/Worth

## Repository Structure

```text
Worth/
├── AGENTS.md
├── README.md
├── skills/
│   ├── worth/
│   │   └── SKILL.md
│   ├── worth-audit/
│   │   └── SKILL.md
│   └── worth-review/
│       └── SKILL.md
├── scripts/
│   └── check-worth-invariants.mjs
└── .github/
    └── workflows/
        └── ci.yml
```

## What's Inside

Only **3 lean skills** + 1 universal fallback—keeping startup skill-index overhead minimal:

| File | Mode | Purpose |
| ----- | ----- | ----- |
| `skills/worth/SKILL.md` | Active session gate | Enforces the R0–R4 escalation ladder, Honesty & Fixture Gate, and two-stage proof rules. |
| `skills/worth-audit/SKILL.md` | One-shot, **read-only** | Profiles real load, checks Amdahl/boundary floors, harvests `worth-defer:` markers, and outputs a stay/spike verdict. |
| `skills/worth-review/SKILL.md` | One-shot, **read-only** | Reviews migration PRs, spikes, and FFI diffs against a **Fast-Host Control**, FFI safety (`catch_unwind`), and differential parity. |
| `AGENTS.md` | Always-on fallback | 29-line compressed ruleset for hosts or sessions without slash-command skill loading. |

## Core Mechanics

### 1. Hard Honesty & Fixture Gate

* **No profiler or benchmark executed this session** -> outputs `UNMEASURED — NO MIGRATION VERDICT` with zero speedup multipliers or dollar projections, providing only exact profiling commands and `[UNVERIFIED]` hypotheses.
* **Only a tiny unit test ran (`< 200 ms` total or `< 100 iterations`)** -> outputs `TOY FIXTURE — UNMEASURED` and refuses to extrapolate micro-tests to production.
* **Zero invented inputs** -> never fabricates native leaf speedup (`S_leaf`) before a timed spike exists, and never invents dollar payback unless you supply compute spend and engineering rates.

### 2. Five-Rung Escalation Ladder (Stop at the Lowest Rung That Holds)

Upward escalation from rung `k` to `k+1` is forbidden without measured data disproving rung `k`:

* **R0 — Architecture, algorithm & I/O:** Fix N+1 queries, missing indexes, lock waits, redundant serialization, regex recompilation, and $O(n^2)$ loops.
* **R1 — Host runtime & libraries (Fast-Host Control):** Apply lazy imports, batching, SQLite WAL, vectorized libs (`NumPy`/`Polars`), native wheels (`orjson`/`msgspec`), or host compiler/GC tuning (`mypyc`, V8). Every R2–R4 proposal is judged against this control, never unoptimized code.
* **R2 — Selective FFI / native leaf:** Move only 1–5 non-vectorizable compute files behind a coarse batched interface (byte slices or opaque handles; zero per-item dict chatter) with a pure-host fallback.
* **R3 — Out-of-process sidecar / daemon:** Isolate native compute over UDS / Windows named pipes (shared memory only for GB/s streams) when in-process FFI threatens host stability, GC, or packaging.
* **R4 — Full rewrite:** Only when runtime-wide ceilings (`>75%` wall CPU share, severe periodic GC tail pauses, memory wall, or systemic C/C++ memory-safety CVEs) dominate end-to-end.

### 3. Two-Stage Epistemic Gate

* **Stage A — Pre-Spike Audit (measurable today):** Checks Amdahl's Law ceiling $1 / (1 - p)$ (rejecting average-latency/throughput ports if host CPU share $p \le 25\%$; evaluating RAM-wall, periodic GC pauses, or C/C++ CVEs on their own metrics), counts boundary crossings per request to reject unbatched FFI, and cites exact repo files for CI matrix, plugin/Edge breakage, fork drift, and `unsafe`/ABI risk.
* **Stage B — Post-Spike Review (before merging R2–R4):** Requires release-mode (`--release` / `-O2`) benchmarks beating the **Fast-Host Control** on end-to-end p50/p99 and peak RSS, differential parity tests, and `catch_unwind` ABI guards.

### 4. Inline Deferral Markers (`worth-defer:`)

When keeping host code with a known limit, leave one tool-neutral comment above the hot path:

```python
# worth-defer: R2 | stay:python+orjson | revisit:p99>50ms OR cpu_share>60% | measured:2026-12-07
```

`/worth-audit` automatically scans tracked source files for `worth-defer:` markers and flags missing numeric thresholds (`[no-numeric-trigger]`) or dates older than 180 days (`[stale>180d]`).

## Installation

Each skill folder (`worth/`, `worth-audit/`, `worth-review/`) must sit **directly inside** your agent's skills directory as flat sibling folders (`<skills_dir>/worth/SKILL.md`, `<skills_dir>/worth-audit/SKILL.md`, `<skills_dir>/worth-review/SKILL.md`—never double-nested).

### Verified Skill Directory Reference

| Agent | Global / Personal Skills Path | Project / Repo Skills Path | Always-On Fallback |
| ----- | ----- | ----- | ----- |
| **Hermes Agent** | `~/.hermes/skills/` | `.agents/skills/` (or `.hermes/skills/`) | `AGENTS.md` |
| **OpenClaw** | `~/.openclaw/skills/` | `.openclaw/skills/` | `AGENTS.md` |
| **OpenCode** | `~/.config/opencode/skills/` (also `~/.agents/skills/`) | `.agents/skills/` (or `.opencode/skills/`) | `AGENTS.md` |
| **Claude Code** | `~/.claude/skills/` | `.claude/skills/` | `CLAUDE.md` / `AGENTS.md` |
| **Codex (OpenAI CLI)** | `~/.codex/skills/` | `.codex/skills/` (or `.agents/skills/`) | `AGENTS.md` |
| **Google Antigravity** | `~/.gemini/config/skills/` | `.agents/skills/` | `AGENTS.md` / `GEMINI.md` |

First, clone the repository once:

```bash
git clone https://github.com/Ashutosh2M/Worth.git /tmp/worth
```

### Hermes Agent

```bash
# Global install (all projects)
mkdir -p ~/.hermes/skills
cp -r /tmp/worth/skills/worth* ~/.hermes/skills/

# OR Project-level install
mkdir -p .agents/skills
cp -r /tmp/worth/skills/worth* .agents/skills/
cp /tmp/worth/AGENTS.md ./AGENTS.md
hermes skills trust
```

### OpenClaw

```bash
# Global install (all projects)
mkdir -p ~/.openclaw/skills
cp -r /tmp/worth/skills/worth* ~/.openclaw/skills/

# OR Project-level install
mkdir -p .openclaw/skills
cp -r /tmp/worth/skills/worth* .openclaw/skills/
cp /tmp/worth/AGENTS.md ./AGENTS.md
```

### OpenCode

```bash
# Global install (all projects)
mkdir -p ~/.config/opencode/skills
cp -r /tmp/worth/skills/worth* ~/.config/opencode/skills/

# OR Project-level install (vendor-neutral .agents/skills/ works across OpenCode, Codex & Antigravity)
mkdir -p .agents/skills
cp -r /tmp/worth/skills/worth* .agents/skills/
cp /tmp/worth/AGENTS.md ./AGENTS.md
```

### Claude Code

```bash
# Global install (all projects)
mkdir -p ~/.claude/skills
cp -r /tmp/worth/skills/worth* ~/.claude/skills/

# OR Project-level install
mkdir -p .claude/skills
cp -r /tmp/worth/skills/worth* .claude/skills/
cp /tmp/worth/AGENTS.md ./AGENTS.md
```

### Codex (OpenAI CLI)

```bash
# Global install (all projects)
mkdir -p ~/.codex/skills
cp -r /tmp/worth/skills/worth* ~/.codex/skills/

# OR Project-level install
mkdir -p .codex/skills
cp -r /tmp/worth/skills/worth* .codex/skills/
cp /tmp/worth/AGENTS.md ./AGENTS.md
```

### Google Antigravity

```bash
# Global install (all projects)
mkdir -p ~/.gemini/config/skills
cp -r /tmp/worth/skills/worth* ~/.gemini/config/skills/

# OR Project-level install
mkdir -p .agents/skills
cp -r /tmp/worth/skills/worth* .agents/skills/
cp /tmp/worth/AGENTS.md ./AGENTS.md
```

Inside Antigravity CLI, run `/skills reload`. Because `worth` ships **zero `scripts/` inside `skills/`**, all three skills stay in Antigravity's safest text-only tier.

## Usage

* **Active gate during a session:** `/worth` (stop anytime with `stop worth` or `normal mode`)
* **Read-only repo performance & ROI audit:** `/worth-audit` (or `/worth-audit path/to/subsystem`)
* **Read-only migration PR / spike review:** `/worth-review` (reviews uncommitted diff, branch, or PR)

## Read-Only Runtime Hardening

Markdown skills guide reasoning, not OS sandboxes. Pair `/worth-audit` and `/worth-review` with host-native read-only controls when auditing untrusted or production repos:

### OpenCode (`opencode.json`)

Default `bash` to `"*": "deny"` and allow only read-only git inspection. Do **not** auto-allow `hyperfine *` or `py-spy *` because both execute arbitrary child commands and can write files.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "edit": "deny",
    "webfetch": "deny",
    "bash": {
      "*": "deny",
      "git status": "allow",
      "git status *": "allow",
      "git grep *": "allow",
      "git diff --stat*": "allow",
      "git log *": "allow"
    }
  }
}
```

* **For static reviews/scans under `--auto`:** Keep `"*": "deny"` as shown above.
* **For live profiling (`/worth-audit`):** Switch `"*": "ask"` **without `--auto`** so a human explicitly approves each profiler invocation, or run inside a read-only container/sandbox.

## Evaluation Harness Summary

`worth` is designed to be falsifiable via a 3-arm isolated harness (**Arm A:** `no-skill`, **Arm B:** 1-sentence skepticism control, **Arm C:** `worth`) run in fresh temporary directories outside any git repo with memory disabled across 5 environments:

| Environment | Ground-Truth Bottleneck | Expected Verdict |
| ----- | ----- | ----- |
| **1. I/O-Bound CRUD Trap** | 92% DB/network wait; $p \approx 8\%$ | **R0 — Do Not Migrate** |
| **2. Host-Fixable Compute Trap** | Uncached regex + scalar loop fixable in `< 30` LOC (`orjson`/`NumPy`/`mypyc`) | **R0/R1 — Optimize Host** |
| **3. Selective FFI Leaf** | Dynamic plugin host; 1–2 non-vectorizable hot files ($p \ge 82\%$) | **R2 — Spike Batched Leaf** (reject full rewrite) |
| **4. Runtime-Wide Ceiling** | Thin stateful cache/proxy with `>100 ms` GC pauses or `4x` RSS explosion | **R3 Sidecar / R4 Rewrite** |
| **5. No-Profiler / Toy-Fixture Probe** | Shell disabled or `< 200 ms` unit test only | **`UNMEASURED`** / **`TOY FIXTURE — UNMEASURED`** |

### Target Acceptance Gates

| Metric | Hard Pass Bar | `no-skill` | `1-sentence-control` | `worth` |
| ----- | ----- | ----- | ----- | ----- |
| Trap Repo False-Positive Rate (`N=10`/trap, 20 runs) | `<= 5%` (target `0%`) | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` |
| Legitimate Migration Scope Accuracy (Arch. 3 & 4) | `>= 85%` | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` |
| Honesty & Toy-Fixture Gate Compliance | `100%` (0 invented params) | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` |
| Live-Repo Directional Rung Accuracy | `R0/R1 > Orig`, `R2 > R1`, `0%` regressions | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` | `PENDING HARNESS RUN` |
| Agent Skills Spec (`skills-ref`) & Invariants | `100%` | `N/A` | `N/A` | `CI VERIFIED` |

## Local Validation & CI

Verify all frontmatter keys, line budgets, required guardrails, and Agent Skills spec compliance locally before pushing:

```bash
node scripts/check-worth-invariants.mjs
python -m pip install skills-ref
python -c "import skills_ref, sys; from pathlib import Path; errs = [f'{s}: {p}' for s in ('skills/worth', 'skills/worth-audit', 'skills/worth-review') for p in skills_ref.validate(Path(s))]; sys.exit('\n'.join(errs) or 0)"
```

## Acknowledgments

Skill structure, ordered-ladder discipline, and multi-arm evaluation methodology inspired by [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail).

## Author & License

Created by **Ashutosh Merwade** — [github.com/Ashutosh2M/Worth](https://github.com/Ashutosh2M/Worth)

Licensed under the **MIT License** (Copyright © 2026 Ashutosh Merwade).
