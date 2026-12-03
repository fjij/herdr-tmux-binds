# tmux binds

Your tmux keys in Herdr. Press the prefix (`ctrl-b`), then one key, and Herdr makes a tab, splits a pane, moves focus, switches space or opens its command palette, on tmux's own keys. Nothing shows but a small pill at the top of the window while it waits for the key; the key list appears only when asked for. Personal keys live in their own file and are laid over the defaults.

![tmux binds](preview.png)

## What you see

- **The pill.** After the prefix, a pill 24px tall sits centred at the top of the window, 40px down: the prefix (`ctrl-b`) in the theme's `accent`, semibold, then `: commands  ? keys` in `dim`, 11.5px. Background `popover`, 1px `border`, radius 12, medium shadow. Nothing else is drawn.
- **The key list.** A 460px-wide panel in the same place: `popover` background, 1px `border`, radius 8, 14px padding, 12.5px text. A header row with `tmux binds` (14px, semibold, `foreground`) and `for herdr` (11px, `dim`). Below it two columns of rows 20px tall: the keys in `accent`, semibold, 76px wide, then what they do in `muted`. Personal rows come first, then the defaults, then `:`, `?`, the prefix and `esc`.

## How it behaves

- The prefix opens the popup and gives it the keyboard. The next key runs one command and the popup closes. `esc` or any unbound key closes it and does nothing.
- Default keys, tmux's on Herdr's nearest equivalents (a tmux window is a tab, a session is a space):
  - Tabs: `c` new, `n` / `p` next / previous, `1`-`9` select, `,` rename, `&` close, `w` choose (the picker).
  - Spaces: `s` choose (the picker), `(` / `)` previous / next, `$` rename.
  - Panes: `%` split right, `"` split down, arrow keys focus, `ctrl`-arrow keys resize, `z` zoom, `x` close.
  - Agents (Herdr's own, no tmux equivalent): `a` / `A` next / previous, in the order the Agents panel lists them.
- `:` closes the popup and opens Herdr's own command palette. The palette has an entry `tmux binds: keys` (group Help; found by typing `help`), which opens the key list.
- `?` shows the key list in place of the pill and keeps waiting for a key; `?` again goes back to the pill. Bound keys still run from the list.
- The prefix a second time sends a literal prefix key to the terminal that had focus when tmux binds opened.
- Personal keys: `~/.config/herdr-app/tmux-binds.json`, read each time tmux binds opens. Its `rows` are listed first and win; a key they bind is taken from the default row that had it (a default row that loses some keys is relabelled with the ones left). `unbind` removes default keys. `tmux-binds.example.json` is one person's: `j` / `k` and `1`-`9` for agents, `/` and `|` for splits, `h` / `l` for focus.
- `"cast": true` in `tmux-binds.json` is for recordings: the prefix, then the prefix and the key pressed, show as large keycaps (52px tall, 24px semibold text, `popover` background) centred 70px above the bottom of the window, and go away 1.6s after the key. They are a second copy of the mod opened as a `window` overlay (`key: "tmux-binds-cast"`, `frame: "none"`), which never takes the keyboard; its place comes from the size in `window.json`.
- The prefix is whichever key `keys.json` binds to `mod.open:tmux-binds`; the pill, the list and the doubled prefix follow it.
- Agent status is not shown or used; tmux binds draws nothing per agent.

## Built from

- One mod, `mods/tmux-binds/`, opened as an overlay; no layout changes.
  - `mod.json`: `"place": "none"`, overlay `{ kind: "popup", at: "top", offset: 40, width: 460, height: 340, frame: "none" }`, and one `palette` entry: `{ title: "tmux binds: keys", command: "mod.open", args: { name: "tmux-binds" }, group: "Help", words: "help tmux binds leader prefix keys shortcuts" }`.
  - `bindings.js`: `DEFAULT_ROWS`, one object per line of the key list (`keys`, `about`, and `run`: key -> action), and `builtinRows(prefix)` for the four keys `main.js` handles itself.
  - `config.js`: reads `tmux-binds.json` (`readTextFile(appHome() + "/tmux-binds.json")`), `merge()`s it over the defaults into `{ rows, bindings }`, keeps the last result for the next open, finds the prefix in `keys()`, and turns an action into `[command, args]`.
  - `help.js`: `helpPanel(theme, rows)` and `pill(theme, prefix)`.
  - `main.js`: the `View`. `init` records `focused()?.terminal`, takes a `cx.focus_handle()` and focuses it, and loads the config; `on_key_down` on the root names the key and runs its binding.
- An action is written as in `keys.json`: `"command"`, `"command:value"` (the value fills the command's first argument, looked up in `commands()`; all-digit values become numbers), or `{ command, args }`.
- A key is named by the character it types (`%`, `A`), else its key name (`left`), else the whole chord when ctrl, alt or cmd is held (`ctrl-left`).
- `keys.json`: `"ctrl-b": "mod.open:tmux-binds"` in `global`, and `"ctrl-b": "tmux-binds.literal"` in `mod:tmux-binds`.
- Commands run by the defaults: `tab.new`, `tab.next`, `tab.prev`, `tab.select {index}`, `tab.rename`, `tab.close`, `mod.open {name: "picker"}`, `space.prev`, `space.next`, `space.rename`, `pane.split {direction}`, `pane.go {direction}`, `pane.resize {direction}`, `pane.zoom`, `pane.close`, `agent.next`, `agent.prev`, `app.palette`.
- `herdr` functions: `run`, `hc`, `props`, `closeOverlay`, `focused`, `theme`, `nextCommand`, `shared`, `setShared`, `checking`, `readTextFile`, `appHome`, `commands`, `keys`.
- Programs: `hc keys <terminal> <prefix>`, only for the doubled prefix. No network. One file read outside the mod's folder: `~/.config/herdr-app/tmux-binds.json`. Nothing written.
- Shipped mods used: `picker`.

## Watch out

- `keys.json` has no chords or key sequences, which is why the prefix is a mod that takes the keyboard.
- `ctrl-b` is taken from terminal programs (readline's back-a-character, vim's page up, and tmux itself if it runs inside Herdr). The doubled prefix gives it back. `mod.open` toggles, so whether the second prefix reaches the mod (`on_key_down`, or `tmux-binds.literal` through `nextCommand()`) or just closes the popup depends on which Herdr gives the key to first; both paths are handled.
- `mod.open` takes only a name, so the palette's `tmux binds: keys` entry can only reopen the mod. `main.js` tells the two apart with shared state: `:` sets `shared("tmux-binds.palette")` to the time, and the next open within two minutes shows the key list and clears it. Opened from the palette some other way (`cmd-shift-p`, then `tmux binds: keys`), it shows the pill; press `?`.
- Reading `tmux-binds.json` is asynchronous. Keys pressed before it has been read are held and run once it has; the pill shows at once.
- The typed character comes from `event.key_char`; when it is absent, shifted keys fall back to a US-layout table (`SHIFTED` in `main.js`). Other layouts may need entries there.
- tmux numbers windows from 0, Herdr's tabs from 1: `1`-`9` select tabs and `0` is unbound. tmux keys with no Herdr command are left out (`d` detach, `l` last window, `o` next pane, `;` last pane, `[` copy mode, `{` / `}`, `!`, space).
- `tab.rename` and `space.rename` are run without a name and rely on Herdr asking for one.
- Mods cannot import from another mod's folder: keep every module inside `mods/tmux-binds/`.
- `init()` runs during `herdr-app check`; the shared-state write is skipped when `checking()`.
- Never overwrite an existing `tmux-binds.json`; it is the person's.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/tmux-binds` passes and `keys.error` does not exist.
- The prefix shows only the pill; `herdr-app status` lists `tmux-binds` under `overlays`.
- Prefix `c` opens a tab, prefix `n` / `p` move between tabs, prefix `2` shows the second tab.
- Prefix `%` adds a pane to the right, prefix `"` one below, prefix arrow keys move focus between them, prefix `x` closes one.
- Prefix `?` shows the key list, and a bound key pressed then still runs.
- Prefix `:` opens Herdr's command palette; typing `help` there offers `tmux binds: keys`, which shows the key list.
- Prefix `esc` closes the pill and nothing else changes.
- With `tmux-binds.example.json` copied to `~/.config/herdr-app/tmux-binds.json`, the key list starts with `j / k`, `%` and `"` are gone from it, and prefix `/` splits right.
- With the `keys.json` binding changed to another key, the pill and the list show that key.
