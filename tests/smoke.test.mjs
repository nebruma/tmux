import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, COLOR_KEYS } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("nebruma.tmux is executable and passes bash -n", () => {
  const scriptPath = join(root, `${theme.id}.tmux`);
  const raw = readFileSync(scriptPath, "utf8");
  assert.doesNotMatch(raw, /\b(undefined|null|NaN)\b/);
  assert.ok((statSync(scriptPath).mode & 0o111) !== 0, "nebruma.tmux should be executable");
  assert.match(raw, /@nebruma_flavour/);
  execFileSync("bash", ["-n", scriptPath], { stdio: "pipe" });
});

const REQUIRED_OPTIONS = [
  "status-style",
  "status-left",
  "status-right",
  "window-status-style",
  "window-status-current-style",
  "pane-border-style",
  "pane-active-border-style",
  "message-style",
  "message-command-style",
  "mode-style",
  "clock-mode-colour",
];

for (const f of flavorList) {
  const filePath = join(root, "themes", `${theme.id}-${f.id}.conf`);

  test(`themes/${theme.id}-${f.id}.conf defines all palette options and tmux styles`, () => {
    const raw = readFileSync(filePath, "utf8");
    assert.ok(raw.length > 0);
    assert.doesNotMatch(raw, /\b(undefined|null|NaN)\b/);

    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      assert.match(trimmed, /^set\s+-(ogq|g)\s+\S+\s+/, `unexpected line syntax: ${trimmed}`);
      const quotes = (trimmed.match(/"/g) || []).length;
      assert.equal(quotes % 2, 0, `unbalanced quotes in: ${trimmed}`);
    }

    for (const key of COLOR_KEYS) {
      const expected = `set -ogq @${theme.id}_${key} "${f.colors[key]}"`;
      assert.ok(raw.includes(expected), `missing ${expected}`);
    }

    for (const opt of REQUIRED_OPTIONS) {
      assert.match(raw, new RegExp(`^set -g ${opt}\\s+`, "m"), `missing tmux option ${opt}`);
    }
  });
}
