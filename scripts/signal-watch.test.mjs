import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { findDrops, main, updateState } from "./signal-watch.mjs";

const registry = {
  properties: [
    { name: "Site A", ga4PropertyId: "1", realLeadEvents: ["lead"], searchConsoleSiteUrl: "https://a.test/" },
    { name: "Site B", ga4PropertyId: "2", realLeadEvents: ["lead"], searchConsoleSiteUrl: "https://b.test/" },
  ],
};
const reading = (lead, clicks) => ({
  realLeadEvents: { lead },
  searchConsole: { clicks, impressions: 100, ctr: 0.1, position: 5 },
});

function makeVault() {
  const vault = fs.mkdtempSync(path.join(os.tmpdir(), "signal-watch-"));
  const dir = path.join(vault, "01-projects", "north-atlas-studio");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "CURRENT-STATE.md"), "# State\n\n## Signal Watch\n\nHand note $& kept.\n\n## Recent Work\n\n- old\n");
  fs.writeFileSync(path.join(dir, "INBOX.md"), "# Inbox\n\n## Captured, unprocessed\n\n- older\n");
  const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");
  return { vault, read, history: () => JSON.parse(read("SIGNAL-HISTORY.json")) };
}
const go = (v, pull, now, extra = {}) => main({ vault: v.vault, registry, now, pull, ...extra });

test("drop limits", () => {
  const labels = (a, b) => findDrops(a, b).map((d) => d.label);
  assert.deepEqual(labels(reading(10, 100), reading(6, 70)), []);
  assert.deepEqual(labels(reading(10, 100), reading(5, 69)), ["lead", "Search Console clicks"]);
  assert.deepEqual(labels(reading(1, 0), reading(0, 0)), ["lead"]);
  assert.deepEqual(labels(reading(0, 5), reading(0, 9)), []);
  assert.deepEqual(labels(undefined, reading(0, 0)), []);
});

test("good run, then a drop is filed once", async () => {
  const v = makeVault();
  assert.equal(await go(v, async () => reading(10, 50), "T1"), 0);
  assert.equal(await go(v, async () => reading(2, 50), "T2"), 10);
  assert.equal(await go(v, async () => reading(2, 50), "T3"), 0);
  assert.equal(v.read("INBOX.md").match(/Site A lead went 10 to 2/g).length, 1);
  assert.match(v.read("INBOX.md"), /- older/);
  const state = v.read("CURRENT-STATE.md");
  assert.equal(state.match(/signal-watch:start/g).length, 1);
  assert.match(state, /Hand note \$& kept\./);
  assert.match(state, /## Recent Work\n\n- old/);
});

test("one broken site keeps its last good numbers and is filed once", async () => {
  const v = makeVault();
  await go(v, async () => reading(10, 50), "T1");
  const broken = async (p) => {
    if (p.name === "Site B") throw new Error("no access");
    return reading(10, 50);
  };
  assert.equal(await go(v, broken, "T2"), 1);
  assert.equal(await go(v, broken, "T3"), 1);
  assert.equal(v.history().lastRunStatus, "partial");
  assert.equal(v.history().properties["Site B"].lastRunAt, "T1");
  assert.equal(v.history().properties["Site B"].realLeadEvents.lead, 10);
  assert.equal(v.read("INBOX.md").match(/pull failed for Site B/g).length, 1);
  assert.equal(await go(v, async () => reading(3, 50), "T4"), 10);
  assert.match(v.read("INBOX.md"), /Site B lead went 10 to 3 \(-70%\) since T1/);
});

test("total failure does not count as a good run", async () => {
  const v = makeVault();
  await go(v, async () => reading(10, 50), "T1");
  assert.equal(await go(v, async () => { throw new Error("offline"); }, "T2"), 1);
  assert.equal(v.history().lastRun, "T1");
  assert.equal(v.history().lastRunStatus, "failed");
});

test("dry run writes nothing", async () => {
  const v = makeVault();
  const before = v.read("CURRENT-STATE.md");
  await go(v, async () => reading(1, 1), "T1", { dryRun: true });
  assert.equal(v.read("CURRENT-STATE.md"), before);
  assert.throws(() => v.history());
});

test("a damaged marker stops the write", () => {
  assert.throws(() => updateState("## Signal Watch\n<!-- signal-watch:end -->", "x"), /only one/);
});
