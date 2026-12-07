// Generates the tmux TPM plugin (nebruma.tmux) and flavour themes (themes/nebruma-<flavour>.conf) from @nebruma/palette.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, darkFlavor, version } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "themes");
mkdirSync(outDir, { recursive: true });

function buildPluginScript() {
  const validFlavours = flavorList.map((f) => f.id).join("|");
  return `#!/usr/bin/env bash
# ${theme.name} for tmux (palette v${version})
# Generated from @nebruma/palette — do not edit by hand.
set -euo pipefail

CURRENT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"

flavour="$(tmux show-option -gqv @${theme.id}_flavour || true)"
case "$flavour" in
  ${validFlavours}) ;;
  *) flavour="${darkFlavor.id}" ;;
esac

tmux source-file "\${CURRENT_DIR}/themes/${theme.id}-\${flavour}.conf"
`;
}

function buildTheme(f) {
  const c = f.colors;
  const s = f.state;
  const u = f.ui;
  const onAccent = f.dark ? c.crust : c.base;
  const lines = [
    `# ${theme.name} ${f.name} for tmux (palette v${version})`,
    `# Generated from @nebruma/palette — do not edit by hand.`,
    "",
    "# Palette colour options",
  ];

  for (const [key, hex] of Object.entries(c)) {
    lines.push(`set -ogq @${theme.id}_${key} "${hex}"`);
  }

  lines.push(
    "",
    "# Semantic colour options",
    `set -ogq @${theme.id}_accent "${u.accent}"`,
    `set -ogq @${theme.id}_border "${u.border}"`,
    `set -ogq @${theme.id}_selection "${u.selection}"`,
    `set -ogq @${theme.id}_search "${u.search}"`,
    `set -ogq @${theme.id}_error "${s.error}"`,
    `set -ogq @${theme.id}_warn "${s.warn}"`,
    `set -ogq @${theme.id}_info "${s.info}"`,
    `set -ogq @${theme.id}_hint "${s.hint}"`,
    `set -ogq @${theme.id}_ok "${s.ok}"`,
    "",
    "# Status bar",
    `set -g status-style "bg=${c.mantle},fg=${c.subtext}"`,
    `set -g status-left-style "bg=${c.mantle},fg=${c.subtext}"`,
    `set -g status-right-style "bg=${c.mantle},fg=${c.subtext}"`,
    `set -g status-left "#[bg=${u.accent},fg=${onAccent},bold] #S #[bg=${c.mantle},fg=${u.accent},nobold] "`,
    `set -g status-right "#[fg=${c.comment}]%Y-%m-%d #[fg=${c.subtext}]%H:%M #[bg=${c.surface1},fg=${c.text}] #h "`,
    `set -g status-justify left`,
    "",
    "# Window status",
    `set -g window-status-style "bg=${c.mantle},fg=${c.comment}"`,
    `set -g window-status-format " #[fg=${c.overlay1}]#I:#[fg=${c.subtext}]#W "`,
    `set -g window-status-current-style "bg=${c.surface0},fg=${c.bright},bold"`,
    `set -g window-status-current-format "#[bg=${c.surface0},fg=${u.accent},bold] #I:#[fg=${c.bright}]#W "`,
    `set -g window-status-activity-style "bg=${c.mantle},fg=${s.warn}"`,
    `set -g window-status-bell-style "bg=${c.mantle},fg=${s.error},bold"`,
    `set -g window-status-separator ""`,
    "",
    "# Pane borders & display-panes",
    `set -g pane-border-style "fg=${u.border}"`,
    `set -g pane-active-border-style "fg=${u.accent}"`,
    `set -g display-panes-colour "${c.overlay1}"`,
    `set -g display-panes-active-colour "${u.accent}"`,
    "",
    "# Messages & command prompt",
    `set -g message-style "bg=${c.surface0},fg=${c.text}"`,
    `set -g message-command-style "bg=${c.surface1},fg=${u.search}"`,
    "",
    "# Copy mode & selection",
    `set -g mode-style "bg=${u.selection},fg=${c.bright}"`,
    `set -g copy-mode-match-style "bg=${c.surface2},fg=${c.text}"`,
    `set -g copy-mode-current-match-style "bg=${u.search},fg=${onAccent},bold"`,
    `set -g copy-mode-mark-style "bg=${c.plasma},fg=${onAccent}"`,
    "",
    "# Popups & menus",
    `set -g popup-style "bg=${u.float},fg=${c.text}"`,
    `set -g popup-border-style "fg=${u.border}"`,
    `set -g menu-style "bg=${u.float},fg=${c.text}"`,
    `set -g menu-selected-style "bg=${u.selection},fg=${c.bright}"`,
    `set -g menu-border-style "fg=${u.border}"`,
    "",
    "# Clock mode",
    `set -g clock-mode-colour "${u.accent}"`,
    "",
  );

  return lines.join("\n");
}

const pluginPath = join(root, `${theme.id}.tmux`);
writeFileSync(pluginPath, buildPluginScript());
chmodSync(pluginPath, 0o755);
console.log(`tmux: wrote ${theme.id}.tmux (palette v${version})`);

for (const f of flavorList) {
  const filename = `${theme.id}-${f.id}.conf`;
  writeFileSync(join(outDir, filename), buildTheme(f));
  console.log(`tmux: wrote themes/${filename} (palette v${version})`);
}
