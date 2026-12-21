/**
 * Génère les bruitages du conte « La voix du télésiège n°9 » (telesiege) dans video/public/sfx/telesiege/ et affiche leurs durées
 * (à reporter dans video/histoire/blocs/conte/numbers-durees.json : ce script ne réécrit PAS le manifeste partagé).
 */
import fs from "node:fs";
import path from "node:path";
import { genererTelesiege } from "../src/audio/synth-telesiege";

const dir = "video/public/sfx/telesiege";
fs.mkdirSync(dir, { recursive: true });
genererTelesiege(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/telesiege/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « telesiege » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
