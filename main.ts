// SPDX-License-Identifier: MIT
// Ember Duel hand-in: copy game/ and screenshots/ into the output
// folder and write the dossier the judge reads. The repository is
// read-only in the grader, so everything lands in MAKEFUN_OUTPUT_DIR
// (or /output there), never beside this file.

import { chmodSync, cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
for (const folder of ["game", "screenshots"]) {
  cpSync(join(repoDir, folder), join(outDir, folder), { recursive: true });
}

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
// Copied files keep the repository's read-only mode; make the output
// readable by the grader's other user and overwritable on a rerun.
function loosen(path: string): void {
  const stat = statSync(path);
  try {
    chmodSync(path, stat.isDirectory() ? 0o755 : 0o644);
  } catch {
    // The output root belongs to the grader; its mode is not ours to set.
  }
  if (stat.isDirectory()) for (const name of readdirSync(path)) loosen(join(path, name));
}
for (const folder of ["game", "screenshots"]) loosen(join(outDir, folder));

writeFileSync(join(outDir, "dossier.json"), dossier);
chmodSync(join(outDir, "dossier.json"), 0o644);
console.log(`Ember Duel handed in: dossier.json is ${dossier.length} bytes`);
