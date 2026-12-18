// Ember Duel — DOM rendering: cards, hands, life bars, screens.

import { SUITS } from "./cards.js";

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

export function cardFace(card, opts = {}) {
  const suit = SUITS[card.suit];
  const node = el("div", `card suit-${card.suit}${opts.playable ? " playable" : ""}${opts.dim ? " dim" : ""}`);
  node.style.setProperty("--suit", suit.color);
  const top = el("div", "card-top");
  top.append(el("span", "card-power", String(card.power)), el("span", "card-glyph", suit.glyph));
  const art = el("div", "card-art", suit.glyph);
  const name = el("div", "card-name", card.name);
  const meta = el("div", "card-meta", `${suit.name} · cost ${card.cost}${card.guard ? ` · guard ${card.guard}` : ""}`);
  node.append(top, art, name, meta);
  if (opts.key) node.append(el("div", "card-key", opts.key));
  if (opts.onClick) node.addEventListener("click", opts.onClick);
  return node;
}

export function cardBack() {
  const node = el("div", "card back");
  node.append(el("div", "back-flame", "▲"));
  return node;
}

function lifeBar(label, life, embers, cls) {
  const wrap = el("div", `duelist ${cls}`);
  const head = el("div", "duelist-head");
  head.append(el("span", "duelist-name", label), el("span", "duelist-life", `♥ ${Math.max(0, life)}`));
  const bar = el("div", "life-track");
  const fill = el("div", "life-fill");
  fill.style.width = `${Math.max(0, Math.min(100, life * 5))}%`;
  bar.append(fill);
  const pips = el("div", "embers", "◆".repeat(Math.min(9, embers)) + "◇".repeat(Math.max(0, 9 - embers)));
  wrap.append(head, bar, pips);
  return wrap;
}

export function renderTable(root, match, onPlay) {
  root.replaceChildren();
  const table = el("div", "table");

  const rivalRow = el("div", "row rival-row");
  rivalRow.append(lifeBar("RIVAL — Kael the Ash Duelist", match.rival.life, match.rival.embers, "rival"));
  const rivalHand = el("div", "hand rival-hand");
  for (const _ of match.rival.hand) rivalHand.append(cardBack());
  rivalRow.append(rivalHand);
  table.append(rivalRow);

  const arena = el("div", "arena");
  arena.append(el("div", "round-badge", `ROUND ${match.round}`));
  const clash = match.lastClash;
  if (clash) {
    const versus = el("div", "versus");
    versus.append(cardFace(clash.rivalCard), el("div", "vs", `${clash.rPow} ⚔ ${clash.pPow}`), cardFace(clash.playerCard));
    arena.append(versus, el("div", "clash-text", clash.text));
  } else {
    arena.append(el("div", "clash-text", "Ember burns Thorn · Thorn drinks Tide · Tide quenches Ember · Storm arcs over all"));
  }
  table.append(arena);

  const playerRow = el("div", "row player-row");
  const hand = el("div", "hand player-hand");
  match.player.hand.forEach((card, i) => {
    const playable = card.cost <= match.player.embers && !match.winner;
    hand.append(cardFace(card, {
      playable,
      dim: !playable,
      key: String(i + 1),
      onClick: playable ? () => onPlay(card.id) : null,
    }));
  });
  playerRow.append(hand, lifeBar("YOU", match.player.life, match.player.embers, "player"));
  table.append(playerRow);

  const log = el("div", "log");
  for (const line of match.log.slice(0, 3)) log.append(el("div", "log-line", line));
  table.append(log);
  root.append(table);
}

export function renderTitle(root, onStart) {
  root.replaceChildren();
  const screen = el("div", "screen title-screen");
  screen.append(
    el("div", "title-flame", "▲"),
    el("h1", "game-title", "EMBER DUEL"),
    el("p", "tagline", "A suit-cycle card duel against Kael the Ash Duelist"),
    el("p", "howto", "Play one card a round (click or keys 1–5). Higher effective power deals the difference. Ember ▲ burns Thorn ◆, Thorn drinks Tide ●, Tide quenches Ember, Storm ✦ arcs over all. Watch your embers — big cards cost more. First to 0 life loses."),
  );
  const btn = el("button", "big-btn", "⚔  START DUEL");
  btn.addEventListener("click", onStart);
  screen.append(btn, el("p", "hint", "Press Enter to start"));
  root.append(screen);
}

export function renderEnd(root, match, onRestart) {
  root.replaceChildren();
  const won = match.winner === "player";
  const screen = el("div", `screen end-screen ${won ? "win" : "loss"}`);
  screen.append(
    el("div", "end-glyph", won ? "♛" : "☠"),
    el("h1", "game-title", won ? "VICTORY!" : "DEFEAT"),
    el("p", "tagline", won
      ? `Kael's embers scatter to the wind. You win with ${Math.max(0, match.player.life)} life in ${match.round - 1} rounds.`
      : `Your flame gutters out in round ${match.round - 1}. Kael keeps ${Math.max(0, match.rival.life)} life.`),
  );
  const btn = el("button", "big-btn", "↻  DUEL AGAIN");
  btn.addEventListener("click", onRestart);
  screen.append(btn, el("p", "hint", "Press Enter to play again"));
  root.append(screen);
}
