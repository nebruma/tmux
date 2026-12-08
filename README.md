<p align="center"><img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" /></p>

# Nebruma for tmux

A dark, vibrant space colour scheme for [tmux](https://github.com/tmux/tmux), with a light flavour. Styles the status bar, windows, pane borders, messages, copy mode, popups, menus and clock mode, and exposes every palette colour as a `@nebruma_*` option.

| Flavour | File | Appearance |
| --- | --- | --- |
| Nebruma Dark | `themes/nebruma-dark.conf` | dark (default) |
| Nebruma Light | `themes/nebruma-light.conf` | light |

## Install

### TPM (recommended)

Add the plugin to `~/.tmux.conf`:

```tmux
set -g @plugin 'nebruma/tmux'
set -g @nebruma_flavour 'dark'   # 'dark' or 'light'
```

Then press `prefix + I` to install.

### Manual

Clone this repository and source the flavour file from `~/.tmux.conf`:

```sh
git clone https://github.com/nebruma/tmux ~/.local/share/nebruma/tmux
```

```tmux
source-file ~/.local/share/nebruma/tmux/themes/nebruma-dark.conf
```

Reload tmux with `tmux source-file ~/.tmux.conf`.

## Palette options

Each flavour exports every colour key as `@nebruma_<key>` (for example `#{@nebruma_nebula}`, `#{@nebruma_base}`, `#{@nebruma_text}`) along with `@nebruma_accent`, `@nebruma_border`, `@nebruma_error`, `@nebruma_warn`, `@nebruma_info`, `@nebruma_hint` and `@nebruma_ok` for custom status-bar segments.

## Develop

```sh
npm install
npm run build   # regenerate nebruma.tmux and themes/*.conf
npm test        # validate shell syntax and tmux theme options
```

## Licence

MIT
