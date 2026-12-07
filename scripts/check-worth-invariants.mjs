#!/usr/bin/env node
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SKILLS = ["worth", "worth-audit", "worth-review"];
const ALLOWED_KEYS = new Set(["name", "description", "license"]);
const REQUIRED_AGENTS_PHRASES = [
  "UNMEASURED — NO MIGRATION VERDICT",
  "TOY FIXTURE — UNMEASURED",
  "Fast-Host Control",
  "worth-defer:",
  "Not checked / Risks:",
];
const MAX_LINES = { "AGENTS.md": 35, ".agents/skills/worth/SKILL.md": 75 };

const errors = [];
const read = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");

function parseFrontmatter(file, text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return errors.push(`${file}: missing valid --- YAML frontmatter`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
    if (!kv) {
      errors.push(`${file}: invalid frontmatter line: ${line}`);
      continue;
    }
    const [, key, rawVal] = kv;
    if (!ALLOWED_KEYS.has(key)) errors.push(`${file}: disallowed key "${key}"`);
    meta[key] = rawVal.replace(/^"(.*)"$/, "$1").trim();
  }
  return meta;
}

// 1. Check AGENTS.md
const agentsText = read("AGENTS.md");
if (agentsText.split("\n").length > MAX_LINES["AGENTS.md"]) {
  errors.push(`AGENTS.md exceeds ${MAX_LINES["AGENTS.md"]} lines`);
}
for (const phrase of REQUIRED_AGENTS_PHRASES) {
  if (!agentsText.includes(phrase)) errors.push(`AGENTS.md missing "${phrase}"`);
}

// 2. Check exact 3 skills (no stray dirs, no scripts/ inside skills)
const skillRoot = ".agents/skills";
const actualDirs = readdirSync(skillRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
if (JSON.stringify(actualDirs) !== JSON.stringify([...SKILLS].sort())) {
  errors.push(`Expected skills ${SKILLS.join(", ")}, found ${actualDirs.join(", ")}`);
}

for (const name of SKILLS) {
  const dir = join(skillRoot, name);
  const file = join(dir, "SKILL.md");
  if (existsSync(join(dir, "scripts"))) {
    errors.push(`${dir}: bundled scripts/ forbidden (breaks Antigravity text-only tier)`);
  }
  const text = read(file);
  const meta = parseFrontmatter(file, text);
  if (meta) {
    if (meta.name !== name) errors.push(`${file}: name "${meta.name}" != folder "${name}"`);
    if (!meta.description || meta.description.length > 160) {
      errors.push(`${file}: description missing or > 160 chars`);
    }
    if (meta.license !== "MIT") errors.push(`${file}: license must be MIT`);
  }
  if (!text.includes("UNMEASURED — NO MIGRATION VERDICT")) {
    errors.push(`${file}: missing UNMEASURED honesty banner`);
  }
  if (!text.includes("Not checked / Risks:")) {
    errors.push(`${file}: missing Not checked / Risks: footer`);
  }
  if (MAX_LINES[file] && text.split("\n").length > MAX_LINES[file]) {
    errors.push(`${file}: exceeds ${MAX_LINES[file]} lines`);
  }
}

if (errors.length) {
  console.error("worth invariant check FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("worth invariant check PASSED (3 skills + AGENTS.md verified).");