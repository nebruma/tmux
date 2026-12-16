#!/usr/bin/env bash
# Nebruma for tmux (palette v0.1.2)
# Generated from @nebruma/palette — do not edit by hand.
set -euo pipefail

CURRENT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

flavour="$(tmux show-option -gqv @nebruma_flavour || true)"
case "$flavour" in
  dark|light) ;;
  *) flavour="dark" ;;
esac

tmux source-file "${CURRENT_DIR}/themes/nebruma-${flavour}.conf"
