// Personal keys: ~/.config/herdr-app/tmux-binds.json, read each time tmux binds opens.
//
//   { "rows": [ { "keys": "j / k", "about": "next / previous agent",
//                 "run": { "j": "agent.next", "k": "agent.prev" } } ],
//     "unbind": ["w"] }
//
// `rows` are listed first and win: a key they bind is taken from the default
// row that had it. `unbind` removes default keys. "cast": true shows the keys you press in
// large keycaps at the bottom of the window, for recordings. "debug": true keeps a trace
// of what tmux binds saw (main.js). The prefix isn't here: it is whichever key
// keys.json binds to `mod.open:tmux-binds`.

import { readTextFile, appHome, commands, keys } from "herdr";
import { DEFAULT_ROWS, builtinRows } from "./bindings.js";

export const DEFAULT_PREFIX = "ctrl-b";

// The key keys.json gives tmux binds, e.g. "ctrl-b".
export function prefix() {
  const k = keys().find((b) => b.section === "global" && b.action === "mod.open:tmux-binds");
  return k?.keys ?? DEFAULT_PREFIX;
}

// "command", "command:value" or { command, args } -> [command, args].
export function action(a) {
  if (Array.isArray(a)) return [a[0], a[1] ?? {}];
  if (a && typeof a === "object") return [a.command, a.args ?? {}];
  const text = String(a);
  const at = text.indexOf(":");
  if (at < 0) return [text, {}];
  const name = text.slice(0, at);
  const value = text.slice(at + 1);
  const first = commands().find((c) => c.name === name)?.args?.[0]?.name;
  if (!first) return [name, {}];
  return [name, { [first]: /^\d+$/.test(value) ? Number(value) : value }];
}

async function personal() {
  try {
    const text = await readTextFile(`${appHome()}/tmux-binds.json`);
    return text ? JSON.parse(text) : {};
  } catch (e) {
    console.log(`tmux-binds: tmux-binds.json ignored: ${e}`);
    return {};
  }
}

// Default rows with the personal ones applied.
export function merge(config) {
  const mine = Array.isArray(config?.rows) ? config.rows.filter((r) => r && r.run) : [];
  const taken = new Set([...(config?.unbind ?? []), ...mine.flatMap((r) => Object.keys(r.run))]);
  const rest = [];
  for (const row of DEFAULT_ROWS) {
    const left = Object.keys(row.run).filter((k) => !taken.has(k));
    if (left.length === Object.keys(row.run).length) rest.push(row);
    else if (left.length) rest.push({ keys: left.join(" / "), about: row.about, run: Object.fromEntries(left.map((k) => [k, row.run[k]])) });
  }
  const rows = [...mine.map((r) => ({ keys: r.keys ?? Object.keys(r.run).join(" / "), about: r.about ?? "", run: r.run })), ...rest];
  return { rows, bindings: Object.assign({}, ...rows.map((r) => r.run)), debug: config?.debug === true, cast: config?.cast === true };
}

// What the last open loaded, so the next one has its keys at once.
let cached = null;
export const current = () => cached ?? merge({});
export async function load() {
  cached = merge(await personal());
  return cached;
}

export const listRows = (rows) => [...rows, ...builtinRows(prefix())];
