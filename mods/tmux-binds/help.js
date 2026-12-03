// The key list and the pill.

import { div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";

export function helpPanel(t, rows) {
  const row = (r) =>
    h_flex().h(20).gap(8).items_center()
      .child(div().w(76).text_color(t.accent).font_semibold().child(r.keys))
      .child(div().flex_1().truncate().text_color(t.muted).child(r.about));
  const half = Math.ceil(rows.length / 2);
  return v_flex().w_full().p(14).gap(10).rounded(8).border_1().border_color(t.border).bg(t.popover).shadow_md().text_size(12.5)
    .child(h_flex().items_center()
      .child(div().flex_1().text_size(14).font_semibold().text_color(t.foreground).child("tmux binds"))
      .child(div().text_size(11).text_color(t.dim).child("for herdr")))
    .child(h_flex().gap(16).items_start()
      .child(v_flex().flex_1().gap(2).children(rows.slice(0, half).map(row)))
      .child(v_flex().flex_1().gap(2).children(rows.slice(half).map(row))));
}

// The small marker shown while tmux binds waits for a key.
export function pill(t, prefix) {
  return h_flex().h(24).px(10).gap(8).items_center().rounded(12).border_1().border_color(t.border).bg(t.popover).shadow_md().text_size(11.5)
    .child(div().font_semibold().text_color(t.accent).child(prefix))
    .child(div().text_color(t.dim).child(": commands  ? keys"));
}

// For recordings ("cast": true): the keys just pressed, as large keycaps.
export function castView(t, keys) {
  const cap = (k) => h_flex().h(52).min_w(52).px(16).items_center().justify_center().rounded(10)
    .border_1().border_color(t.border).bg(t.popover).shadow_md()
    .text_size(24).font_semibold().text_color(t.foreground).child(k);
  return h_flex().size_full().items_center().justify_center().gap(10).children(keys.map(cap));
}
