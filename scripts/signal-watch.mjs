#!/usr/bin/env node

// Daily lead and search check. Pulls GA4 and Search Console with the service account, compares
// with the last reading, and writes the result to the vault. Needs no Claude login, so an expired
// login cannot stop it. Run by bin/run-signal-watch.sh.
//
// Requires VAULT_PATH. Pass --dry-run to print the result without writing anything.
// Exit codes: 0 = all pulls worked, 10 = all pulls worked and something dropped,
// 1 = at least one pull or write failed.

import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const LEAD_DROP = 0.4;
const CLICK_DROP = 0.3;
const START = "<!-- signal-watch:start (written by scripts/signal-watch.mjs, do not edit) -->";
const END = "<!-- signal-watch:end -->";
const HEADING = "## Signal Watch";
const INBOX_HEADING = "## Captured, unprocessed";

export async function pullProperty(property, { attempts = 3, waitMs = 20000 } = {}) {
  const script = async (name, args) => {
    for (let attempt = 1; ; attempt += 1) {
      try {
        const { stdout } = await run(
          process.execPath,
          [path.join(root, "scripts", name), ...args, "--format=json"],
          { cwd: root, timeout: 60000 },
        );
        return JSON.parse(stdout);
      } catch (error) {
        // The laptop may have just woken up, so give the network time to return.
        if (attempt >= attempts) {
          const reason = String(error.stderr || error.message).trim().split("\n")[0];
          throw new Error(reason.slice(0, 300));
        }
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    }
  };

  const ga4 = await script("ga4-report.mjs", [
    property.ga4PropertyId,
    `--events=${property.realLeadEvents.join(",")}`,
    "--days=7",
  ]);
  const search = await script("search-console-report.mjs", [
    property.searchConsoleSiteUrl,
    "--dimensions=",
    "--days=28",
  ]);

  const counts = Object.fromEntries(ga4.events.map((e) => [e.eventName, e.eventCount]));
  const row = search.rows[0];
  return {
    // GA4 leaves out events with no volume, so a missing event is a zero.
    realLeadEvents: Object.fromEntries(property.realLeadEvents.map((n) => [n, counts[n] ?? 0])),
    searchConsole: {
      clicks: row?.clicks ?? 0,
      impressions: row?.impressions ?? 0,
      ctr: Number((row?.ctr ?? 0).toFixed(4)),
      position: row ? Number(row.position.toFixed(2)) : null,
    },
  };
}

export function findDrops(previous, current) {
  const drops = [];
  const check = (label, before, now, limit) => {
    if (!(before > 0) || now >= before) return;
    const drop = (before - now) / before;
    if (now === 0 || drop > limit) drops.push({ label, before, now, percent: Math.round(drop * 100) });
  };
  for (const [name, now] of Object.entries(current.realLeadEvents)) {
    check(name, previous?.realLeadEvents?.[name], now, LEAD_DROP);
  }
  check("Search Console clicks", previous?.searchConsole?.clicks, current.searchConsole.clicks, CLICK_DROP);
  return drops;
}

export async function collect(registry, history, now, pull) {
  const properties = { ...history.properties };
  const results = [];
  for (const property of registry.properties) {
    const previous = history.properties?.[property.name];
    try {
      const reading = await pull(property);
      properties[property.name] = {
        ga4PropertyId: property.ga4PropertyId,
        lastRunAt: now,
        lastAttemptAt: now,
        lastAttemptError: null,
        ...reading,
      };
      results.push({ name: property.name, previous, reading, drops: findDrops(previous, reading) });
    } catch (error) {
      // Keep the last good numbers so the next good run compares against them.
      properties[property.name] = {
        ...previous,
        ga4PropertyId: property.ga4PropertyId,
        lastAttemptAt: now,
        lastAttemptError: error.message,
      };
      results.push({
        name: property.name,
        previous,
        error: error.message,
        newError: !previous?.lastAttemptError,
        drops: [],
      });
    }
  }
  const failed = results.filter((r) => r.error);
  const status = failed.length === 0 ? "success" : failed.length === results.length ? "failed" : "partial";
  return {
    results,
    history: {
      ...history,
      lastRun: failed.length === results.length ? history.lastRun ?? null : now,
      lastAttempt: now,
      lastRunStatus: status,
      lastRunError: failed.length ? failed.map((r) => `${r.name}: ${r.error}`).join("; ") : null,
      properties,
    },
  };
}

const was = (before, now) => (before === undefined || before === null ? "first reading" : before === now ? "unchanged" : `was ${before}`);

export function renderNumbers(results, now) {
  const failed = results.filter((r) => r.error).length;
  const lines = [
    `Last check: ${now}. ${failed ? `**${failed} of ${results.length} sites failed.**` : `All ${results.length} sites read.`}`,
    "Leads cover 7 days and search covers 28 days. Each number is compared with the last good reading.",
    "",
  ];
  for (const { name, previous, reading, error } of results) {
    if (error) {
      lines.push(`- **${name}**: check failed (${error}). Last good reading: ${previous?.lastRunAt ?? "none"}.`);
      continue;
    }
    const leads = Object.entries(reading.realLeadEvents)
      .map(([event, count]) => `\`${event}\` ${count} (${was(previous?.realLeadEvents?.[event], count)})`)
      .join(", ");
    const s = reading.searchConsole;
    lines.push(
      `- **${name}**: ${leads}. Search: ${s.clicks} clicks (${was(previous?.searchConsole?.clicks, s.clicks)}), ` +
        `${s.impressions} impressions, average position ${s.position ?? "none"}. Compared with ${previous?.lastRunAt ?? "nothing"}.`,
    );
  }
  const drops = results.flatMap((r) => r.drops.map((d) => `${r.name} ${d.label} ${d.before} to ${d.now}`));
  lines.push("", `Drops filed this run: ${drops.length ? drops.join("; ") : "none"}.`);
  return lines.join("\n");
}

export function updateState(text, numbers) {
  const block = `${START}\n${numbers}\n${END}`;
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start !== -1 && end > start) return text.slice(0, start) + block + text.slice(end + END.length);
  if (start !== -1 || end !== -1) throw new Error("CURRENT-STATE.md has only one Signal Watch marker");
  const heading = text.split("\n").find((line) => line.startsWith(HEADING));
  if (!heading) return `${text.trimEnd()}\n\n${HEADING}\n\n${block}\n`;
  return text.replace(heading, () => `${heading}\n\n${block}`);
}

export function inboxEntries(results, now) {
  const entries = [];
  for (const { name, previous, drops, error, newError } of results) {
    for (const d of drops) {
      entries.push(
        `- [${now}] **Signal trigger** (\`signal-watch\`): ${name} ${d.label} went ${d.before} to ${d.now} ` +
          `(-${d.percent}%) since ${previous.lastRunAt}. Small counts move easily. Check before acting. Needs Manny's go-ahead.`,
      );
    }
    // File a broken pull once, not every day it stays broken.
    if (error && newError) {
      entries.push(`- [${now}] **Signal trigger** (\`signal-watch\`): signal pull failed for ${name}: ${error}. Needs Manny's go-ahead.`);
    }
  }
  return entries;
}

export function updateInbox(text, entries) {
  if (!entries.length) return text;
  const lines = text.split("\n");
  const at = lines.findIndex((line) => line.startsWith(INBOX_HEADING));
  if (at === -1) throw new Error(`INBOX.md has no "${INBOX_HEADING}" heading`);
  lines.splice(at + 1, 0, "", ...entries.flatMap((e, i) => (i ? ["", e] : [e])));
  return lines.join("\n");
}

function writeAtomic(file, text) {
  const temp = `${file}.tmp`;
  fs.writeFileSync(temp, text);
  fs.renameSync(temp, file);
}

export async function main({ vault, dryRun, pull = pullProperty, registry, now = new Date().toISOString() }) {
  if (!vault) throw new Error("VAULT_PATH is not set");
  const project = path.join(vault, "01-projects", "north-atlas-studio");
  const files = {
    history: path.join(project, "SIGNAL-HISTORY.json"),
    state: path.join(project, "CURRENT-STATE.md"),
    inbox: path.join(project, "INBOX.md"),
  };
  const history = fs.existsSync(files.history) ? JSON.parse(fs.readFileSync(files.history, "utf8")) : { properties: {} };
  const outcome = await collect(registry, history, now, pull);
  const numbers = renderNumbers(outcome.results, now);
  console.log(numbers);

  if (!dryRun) {
    // Read these after the pulls so edits made meanwhile are kept, and save the history last so a
    // failed write is retried against the same reading.
    const state = updateState(fs.readFileSync(files.state, "utf8"), numbers);
    const inbox = updateInbox(fs.readFileSync(files.inbox, "utf8"), inboxEntries(outcome.results, now));
    writeAtomic(files.state, state);
    writeAtomic(files.inbox, inbox);
    writeAtomic(files.history, `${JSON.stringify(outcome.history, null, 2)}\n`);
  }
  if (outcome.results.some((r) => r.error)) return 1;
  return outcome.results.some((r) => r.drops.length) ? 10 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try {
    const registry = JSON.parse(fs.readFileSync(path.join(root, "scripts", "signal-registry.json"), "utf8"));
    process.exitCode = await main({
      vault: process.env.VAULT_PATH,
      dryRun: process.argv.includes("--dry-run"),
      registry,
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
