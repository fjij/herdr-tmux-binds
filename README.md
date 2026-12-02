# hmux - tmux binds for herdr

A tmux-style prefix key for the [Herdr](https://herdr.dev) app. Press `ctrl-b`, then one key, on tmux's own bindings.

![hmux](preview.png)

## Install

Paste this to an agent running inside Herdr:

> Read ~/.config/herdr-app/AGENTS.md, then add this mod: herdr.dev/mods/fjij/hmux

Or by hand: copy `mods/hmux/` into `~/.config/herdr-app/mods/` and merge `keys.json` into `~/.config/herdr-app/keys.json`.

## Keys

A tmux window is a Herdr tab; a session is a space.

| After `ctrl-b` | Action |
|---|---|
| `c` | New tab |
| `n` / `p` | Next / previous tab |
| `1`-`9` | Select tab |
| `,` / `&` | Rename / close tab |
| `w` / `s` | Choose tab / space (the picker) |
| `(` / `)` | Previous / next space |
| `$` | Rename space |
| `%` / `"` | Split right / down |
| arrows | Move focus between panes |
| `ctrl`-arrows | Resize pane |
| `z` / `x` | Zoom / close pane |
| `a` / `A` | Next / previous agent, in Agents panel order |
| `:` | Herdr's command palette (type `help` for `hmux keys`) |
| `?` | Show the key list |
| `ctrl-b` | Send a literal `ctrl-b` to the terminal |
| `esc` | Cancel |

## Make it yours

- **Prefix:** change `ctrl-b` in both sections of `keys.json`. hmux reads the prefix from there.
- **Keys:** put your own in `~/.config/herdr-app/hmux.json`. They are listed first and replace any default on the same key; `unbind` drops defaults you don't want. Actions are written as in `keys.json`, using any command from `herdr-app commands`.

```json
{
  "rows": [
    { "keys": "j / k", "about": "next / previous agent", "run": { "j": "agent.next", "k": "agent.prev" } },
    { "keys": "/", "about": "split right", "run": { "/": "pane.split:right" } }
  ],
  "unbind": ["%"]
}
```

`hmux.example.json` is a fuller one, built around switching agents.

`RECIPE.md` describes the mod in full, for agents building or adapting it.

## License

MIT
