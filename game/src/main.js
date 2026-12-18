// Ember Duel — screens, input (mouse + keyboard), match flow.

import { newMatch, playRound } from "./duel.js";
import { renderTable, renderTitle, renderEnd } from "./render.js";

const root = document.getElementById("app");
let match = null;
let screen = "title";

function show() {
  if (screen === "title") renderTitle(root, start);
  else if (screen === "end") renderEnd(root, match, start);
  else renderTable(root, match, play);
}

function start() {
  match = newMatch();
  screen = "table";
  show();
}

function play(cardId) {
  playRound(match, cardId);
  if (match.winner) {
    screen = "table";
    show();
    setTimeout(() => { screen = "end"; show(); }, 1600);
  } else {
    show();
  }
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && screen !== "table") return start();
  if (screen !== "table" || !match || match.winner) return;
  const index = Number(event.key) - 1;
  const card = match.player.hand[index];
  if (card) play(card.id);
});

// Screenshot / demo states: index.html#shot=title|play|win|loss
// renders that screen from a real seeded match.
function seededMatch() {
  let seed = 42;
  const rng = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  return newMatch(rng);
}

const shot = new URLSearchParams(location.hash.slice(1)).get("shot");
if (shot === "play" || shot === "win" || shot === "loss") {
  match = seededMatch();
  // Play a few real rounds so the table shows a clash and moved life.
  for (let i = 0; i < 4 && !match.winner; i++) {
    const affordable = match.player.hand.filter((c) => c.cost <= match.player.embers);
    const strongest = [...(affordable.length ? affordable : match.player.hand)]
      .sort((a, b) => b.power - a.power)[0];
    playRound(match, strongest.id);
  }
  if (shot === "win") { match.rival.life = 0; match.winner = "player"; screen = "end"; }
  else if (shot === "loss") { match.player.life = 0; match.winner = "rival"; screen = "end"; }
  else screen = "table";
}
show();
