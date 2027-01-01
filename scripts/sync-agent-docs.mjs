#!/usr/bin/env node

// AGENTS.md is the shared instruction file for Claude and Codex. CLAUDE.md only imports it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const claudePath = path.join(root, "CLAUDE.md");
const agentsPath = path.join(root, "AGENTS.md");
const importLine = "@AGENTS.md\n";

if (!fs.existsSync(agentsPath)) {
  console.error("AGENTS.md is missing. It holds the shared instructions.");
  process.exit(1);
}

if (!fs.existsSync(claudePath) && !process.argv.includes("--check")) {
  fs.writeFileSync(claudePath, importLine);
}

// Never overwrite CLAUDE.md: someone may have added a rule there by mistake.
if (!fs.existsSync(claudePath) || fs.readFileSync(claudePath, "utf8") !== importLine) {
  console.error("CLAUDE.md must contain only `@AGENTS.md`. Move any other text into AGENTS.md.");
  process.exit(1);
}

console.log("CLAUDE.md loads AGENTS.md.");
