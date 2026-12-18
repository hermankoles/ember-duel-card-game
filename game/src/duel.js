// Ember Duel — match state, round resolution, and the rival AI.
//
// Both duelists start at 20 life with 5 cards and 3 embers (energy).
// Each round you play one card; the rival answers. Effective power
// (base + suit bonus) decides the clash: the loser takes the
// difference as damage, softened by the losing card's guard.
// Playing a card costs embers; you gain 2 embers a round, so cheap
// cards bank energy for a finisher. First to 0 life loses.

import { buildDeck, effectivePower } from "./cards.js";

export const START_LIFE = 20;
export const HAND_SIZE = 5;

export function newMatch(rng = Math.random) {
  const deck = buildDeck(rng);
  const deal = () => deck.splice(0, HAND_SIZE);
  return {
    round: 1,
    player: { life: START_LIFE, embers: 3, hand: deal() },
    rival: { life: START_LIFE, embers: 3, hand: deal() },
    deck,
    lastClash: null,
    winner: null,
    log: ["The duel begins. Pick a card — mind the suit cycle!"],
  };
}

function drawUp(match, side) {
  while (side.hand.length < HAND_SIZE && match.deck.length) {
    side.hand.push(match.deck.pop());
  }
  if (!match.deck.length) match.deck = buildDeck(Math.random);
}

// The rival commits blind, by temperament you can read: it leads
// with mid cards, saves its finisher while ahead, and slams its
// biggest card when behind or when you are nearly dead. Because it
// cannot see your card, countering its suit is your edge.
export function rivalPick(match) {
  const hand = match.rival.hand;
  const affordable = hand.filter((c) => c.cost <= match.rival.embers);
  const pool = affordable.length ? affordable : hand;
  const desperate = match.rival.life < match.player.life - 4 || match.player.life <= 6;
  const scored = pool.map((card) => {
    let score = card.power - card.cost * 1.5;
    if (card.rank >= 5 && !desperate) score -= 6; // save the finisher
    if (desperate) score += card.power; // all-in
    if (card.guard) score += 1;
    return { card, score: score + Math.random() * 4 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

export function playRound(match, playerCardId) {
  if (match.winner) return match;
  const pIdx = match.player.hand.findIndex((c) => c.id === playerCardId);
  if (pIdx < 0) return match;
  const playerCard = match.player.hand[pIdx];
  if (playerCard.cost > match.player.embers) {
    match.log.unshift(`Not enough embers for ${playerCard.name} (needs ${playerCard.cost}).`);
    return match;
  }
  const rivalCard = rivalPick(match);
  match.player.hand.splice(pIdx, 1);
  match.rival.hand.splice(match.rival.hand.indexOf(rivalCard), 1);
  match.player.embers -= playerCard.cost;
  match.rival.embers = Math.max(0, match.rival.embers - rivalCard.cost);

  const pPow = effectivePower(playerCard, rivalCard);
  const rPow = effectivePower(rivalCard, playerCard);
  let damage = 0;
  let text;
  if (pPow > rPow) {
    damage = Math.max(0, pPow - rPow - rivalCard.guard);
    match.rival.life -= damage;
    text = `${playerCard.name} (${pPow}) beats ${rivalCard.name} (${rPow}) — rival takes ${damage}.`;
  } else if (rPow > pPow) {
    damage = Math.max(0, rPow - pPow - playerCard.guard);
    match.player.life -= damage;
    text = `${rivalCard.name} (${rPow}) beats ${playerCard.name} (${pPow}) — you take ${damage}.`;
  } else {
    text = `${playerCard.name} and ${rivalCard.name} clash at ${pPow} — a draw, no damage.`;
  }
  match.lastClash = { playerCard, rivalCard, pPow, rPow, damage, text };
  match.log.unshift(`Round ${match.round}: ${text}`);

  match.player.embers = Math.min(9, match.player.embers + 2);
  match.rival.embers = Math.min(9, match.rival.embers + 2);
  drawUp(match, match.player);
  drawUp(match, match.rival);
  match.round++;

  if (match.rival.life <= 0) match.winner = "player";
  else if (match.player.life <= 0) match.winner = "rival";
  return match;
}
