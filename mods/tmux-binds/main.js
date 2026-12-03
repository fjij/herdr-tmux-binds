// tmux binds for Herdr. keys.json binds the prefix (ctrl-b) to
// `mod.open:tmux-binds`; this popup takes the keyboard, runs one command for the
// next key and closes. It shows only a small pill.
//   :       Herdr's command palette; its "tmux binds: keys" entry shows the key list
//   ?       the key list, in place; tmux binds keeps waiting for a key
//   prefix  again: a literal prefix key to the terminal that had focus
//   esc, or any unbound key: cancel
// Default keys: bindings.js. Personal keys: tmux-binds.json (config.js).

import { View } from "gpui-kit";
import { v_flex } from "gpui-base";
import { run, hc, props, closeOverlay, openOverlay, focused, theme, nextCommand, shared, setShared, checking, readTextFile, appHome } from "herdr";
import { action, current, load, prefix, listRows } from "./config.js";
import { helpPanel, pill, castView } from "./help.js";

// Set when `:` opens the palette, so the palette's "tmux binds: keys" (which can
// only reopen this mod) shows the list instead of the pill.
const FROM_PALETTE = "tmux-binds.palette";
const PALETTE_WINDOW_MS = 120000;

// With "debug": true in tmux-binds.json, what tmux binds saw on its last opens is kept in
// its localStorage under "trace" (~/.config/herdr-app/data/tmux binds/).
const TRACE_LINES = 80;
function trace(view, text) {
  view.traced.push(`${new Date().toISOString().slice(11, 23)} ${text}`);
  if (!view.config?.debug) return;
  try {
    const old = (localStorage.getItem("trace") ?? "").split("\n").filter(Boolean);
    localStorage.setItem("trace", [...old, ...view.traced.splice(0)].slice(-TRACE_LINES).join("\n"));
  } catch (e) { console.log(`tmux-binds: trace: ${e}`); }
}

// "cast": true in the config shows each key in large keycaps for recordings:
// a second copy of this mod, opened as a window that never takes the keyboard.
const CAST = { width: 420, height: 76, bottom: 70, linger: 1600 };
const KEY_NAMES = { left: "\u2190", right: "\u2192", up: "\u2191", down: "\u2193", escape: "esc", enter: "enter", space: "space", tab: "tab", backspace: "\u232b" };
const keyName = (k) => String(k).split("-").map((part) => KEY_NAMES[part] ?? part).join("-");

async function castSpot() {
  try {
    const w = JSON.parse(await readTextFile(`${appHome()}/window.json`) ?? "{}");
    const width = w.bounds?.[2], height = w.bounds?.[3];
    if (width && height) return { x: Math.max(0, (width - CAST.width) / 2), y: Math.max(0, height - CAST.height - CAST.bottom) };
  } catch (_e) { /* centered */ }
  return null;
}

const MODIFIER_KEYS = ["shift", "control", "alt", "platform", "cmd", "function", "fn", "capslock"];
// Shifted punctuation (US layout), for when the event carries no typed character.
const SHIFTED = { "1": "!", "2": "@", "3": "#", "4": "$", "5": "%", "6": "^", "7": "&", "8": "*", "9": "(", "0": ")",
  "\\": "|", "'": "\"", "/": "?", ",": "<", ".": ">", ";": ":", "[": "{", "]": "}", "-": "_", "=": "+" };

// The name a binding is written under: the typed character ("%", "A"), a
// key name ("left"), or the whole chord when ctrl, alt or cmd is held ("ctrl-left").
function token(e) {
  const m = e.modifiers ?? {};
  if (m.control || m.platform || m.alt) return e.keystroke;
  if (e.key_char && e.key_char.length === 1 && e.key_char !== " ") return e.key_char;
  if (m.shift && SHIFTED[e.key]) return SHIFTED[e.key];
  if (m.shift && /^[a-z]$/.test(e.key)) return e.key.toUpperCase();
  return e.key;
}

export default class TmuxBinds extends View {
  init(_props, cx) {
    // The cast copy: draws the keys, goes away by itself, never focused.
    const mine = props();
    if (mine?.cast) {
      this.cast = mine.cast;
      if (mine.linger) cx.timer.after(mine.linger, () => closeOverlay(props().overlay));
      return;
    }
    this.terminal = focused()?.terminal ?? null;
    this.prefix = prefix();
    this.done = false;
    this.help = false;
    this.config = current();
    this.loaded = false;
    this.waiting = [];
    this.traced = [];
    trace(this, `open terminal=${this.terminal} prefix=${this.prefix}`);
    if (!checking()) {
      const at = shared(FROM_PALETTE);
      if (at) {
        this.help = Date.now() - at < PALETTE_WINDOW_MS;
        setShared(FROM_PALETTE, null);
      }
    }
    this.handle = cx.focus_handle();
    this.handle.focus();
    // Keys pressed before tmux-binds.json is read wait for it.
    cx.spawn(async (cx) => {
      this.config = await load();
      this.loaded = true;
      trace(this, "config loaded");
      this.spot = this.config.cast ? await castSpot() : null;
      if (!this.done) this.showCast([this.prefix], 0);
      for (const k of this.waiting.splice(0)) this.press(k, cx);
      cx.notify();
    });
    // `mod:tmux-binds` in keys.json sends the prefix here as "tmux-binds.literal"; "tmux-binds.help"
    // shows the key list (`herdr-app do tmux-binds.help` while the pill is up).
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        trace(this, `command ${c}`);
        if (c === "tmux-binds.literal" || c === "literal") this.literal();
        else if (c === "tmux-binds.help" || c === "help") { this.help = true; cx.notify(); }
        else if (c.includes("key-")) this.press(c.slice(c.indexOf("key-") + 4), cx);
      }
    });
  }

  showCast(keys, linger) {
    if (!this.config?.cast || checking()) return;
    const spec = { mod: "tmux-binds", kind: "window", key: "tmux-binds-cast", frame: "none",
      width: CAST.width, height: CAST.height, props: { cast: keys.map(keyName), linger } };
    if (this.spot) spec.at = this.spot;
    openOverlay(spec);
  }

  finish() {
    if (this.done) return false;
    this.done = true;
    const p = props();
    if (p?.overlay) closeOverlay(p.overlay);
    return true;
  }

  // The prefix again: the key goes to the terminal, then the popup closes.
  // The popup stays until the key is sent, so the send isn't dropped with it.
  literal() {
    if (this.done) return;
    this.done = true;
    const close = () => { const p = props(); if (p?.overlay) closeOverlay(p.overlay); };
    this.showCast([this.prefix, this.prefix], CAST.linger);
    if (!this.terminal) { trace(this, "literal: no terminal"); return close(); }
    const key = this.prefix.replaceAll("-", "+");
    trace(this, `literal: hc keys ${this.terminal} ${key}`);
    hc(["keys", this.terminal, key]).then(
      (r) => { trace(this, `literal: sent code=${r?.code} ${String(r?.stderr ?? "").trim()}`); close(); },
      (e) => { trace(this, `literal: failed ${e}`); close(); });
  }

  // Called by Herdr when the popup goes, however it went.
  async close() {
    if (this.cast) return;
    trace(this, this.done ? "closed" : "closed from outside (no key reached tmux binds)");
  }

  key(e, cx) {
    if (MODIFIER_KEYS.includes(e.key)) return;
    cx.stop_propagation();
    trace(this, `key ${e.keystroke} char=${e.key_char ?? ""}`);
    if (e.keystroke === this.prefix) return this.literal();
    const k = token(e);
    if (this.loaded) this.press(k, cx);
    else this.waiting.push(k);
  }

  press(k, cx) {
    if (this.done) return;
    this.showCast([this.prefix, k], CAST.linger);
    if (k === "?") { this.help = !this.help; cx.notify(); return; }
    if (k === ":") {
      this.finish();
      setShared(FROM_PALETTE, Date.now());
      run("app.palette", {});
      return;
    }
    const bound = this.config.bindings[k];
    this.finish();
    if (bound) {
      const [command, args] = action(bound);
      run(command, args);
    }
  }

  render() {
    const t = theme();
    if (this.cast) return castView(t, this.cast);
    const root = v_flex().id("tmux-binds").track_focus(this.handle).on_key_down((e, cx) => this.key(e, cx)).size_full().min_h(0);
    return this.help ? root.child(helpPanel(t, listRows(this.config.rows))) : root.items_center().child(pill(t, this.prefix));
  }
}
