// Ember Duel — the four suits, their cycle, and deck building.
//
// Ember burns Thorn, Thorn drinks Tide, Tide quenches Ember,
// and Storm arcs over all three but fizzles against its own kind.
// A card whose suit beats the opposing suit fights at +3 power.

export const SUITS = {
  ember: { name: "Ember", glyph: "▲", color: "#ff7a3c", beats: "thorn" },
  thorn: { name: "Thorn", glyph: "◆", color: "#7ed957", beats: "tide" },
  tide: { name: "Tide", glyph: "●", color: "#4db8ff", beats: "ember" },
  storm: { name: "Storm", glyph: "✦", color: "#c792ff", beats: null },
};

const NAMES = {
  ember: ["Cinder Imp", "Ash Hound", "Coal Knight", "Magma Ox", "Pyre Queen", "Sun Tyrant"],
  thorn: ["Briar Cub", "Vine Stalker", "Bark Golem", "Rose Assassin", "Old Ent", "Thorn Monarch"],
  tide: ["Puddle Sprite", "Reef Runner", "Mist Serpent", "Wave Caller", "Deep Leviathan", "Tide Sovereign"],
  storm: ["Spark Moth", "Gale Dancer", "Thunder Ram", "Cloud Reaper", "Sky Dragon", "Storm Eternal"],
};

let nextId = 1;

export function makeCard(suit, rank) {
  // rank 1..6 -> power 2..9, cost grows slower than power so big
  // cards are strong but leave you unable to shield next round.
  return {
    id: nextId++,
    suit,
    rank,
    name: NAMES[suit][rank - 1],
    power: rank + 1 + (rank >= 5 ? 2 : 0),
    cost: Math.ceil(rank / 2),
    guard: rank % 2 === 0 ? 2 : 0,
  };
}

export function buildDeck(rng) {
  const deck = [];
  for (const suit of Object.keys(SUITS)) {
    for (let rank = 1; rank <= 6; rank++) deck.push(makeCard(suit, rank));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function suitBonus(attacker, defender) {
  if (!defender) return 0;
  if (attacker.suit === "storm" && defender.suit !== "storm") return 2;
  return SUITS[attacker.suit].beats === defender.suit ? 3 : 0;
}

export function effectivePower(card, foeCard) {
  return card.power + suitBonus(card, foeCard);
}
