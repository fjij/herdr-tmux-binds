// The default keys: tmux's own, on Herdr's nearest equivalents (a tmux
// window is a tab, a session is a space). Each row is one line of the key
// list: `keys` as shown, `about` beside it, and `run` mapping each key to an
// action. An action is written as in keys.json: "command", "command:value"
// (the value fills the command's first argument), or
// { command, args }. Commands: `herdr-app commands`.
//
// Personal keys don't go here: put them in ~/.config/herdr-app/tmux-binds.json
// (see config.js), so updating tmux binds keeps them.

const go = (d) => ({ command: "pane.go", args: { direction: d } });
const resize = (d) => ({ command: "pane.resize", args: { direction: d } });
const tabs = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [String(i), { command: "tab.select", args: { index: i } }]));

export const DEFAULT_ROWS = [
  // Windows -> tabs.
  { keys: "c", about: "new tab", run: { c: "tab.new" } },
  { keys: "n / p", about: "next / previous tab", run: { n: "tab.next", p: "tab.prev" } },
  { keys: "1-9", about: "select tab", run: tabs },
  { keys: ",", about: "rename tab", run: { ",": "tab.rename" } },
  { keys: "&", about: "close tab", run: { "&": "tab.close" } },
  { keys: "w", about: "choose tab", run: { w: "mod.open:picker" } },
  // Sessions -> spaces.
  { keys: "s", about: "choose space", run: { s: "mod.open:picker" } },
  { keys: "( / )", about: "previous / next space", run: { "(": "space.prev", ")": "space.next" } },
  { keys: "$", about: "rename space", run: { "$": "space.rename" } },
  // Panes.
  { keys: "%", about: "split right", run: { "%": "pane.split:right" } },
  { keys: "\"", about: "split down", run: { "\"": "pane.split:down" } },
  { keys: "arrows", about: "focus pane", run: { left: go("left"), right: go("right"), up: go("up"), down: go("down") } },
  { keys: "ctrl-arrows", about: "resize pane", run: { "ctrl-left": resize("left"), "ctrl-right": resize("right"), "ctrl-up": resize("up"), "ctrl-down": resize("down") } },
  { keys: "z", about: "zoom pane", run: { z: "pane.zoom" } },
  { keys: "x", about: "close pane", run: { x: "pane.close" } },
  // Herdr's own: agents, in the order the Agents panel lists them.
  { keys: "a / A", about: "next / previous agent", run: { a: "agent.next", A: "agent.prev" } },
];

// Handled in main.js; listed last. `prefix` is the key keys.json binds.
export const builtinRows = (prefix) => [
  { keys: ":", about: "command palette" },
  { keys: "?", about: "this list" },
  { keys: prefix, about: `send ${prefix}` },
  { keys: "esc", about: "cancel" },
];
