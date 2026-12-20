/**
 * Génère les bruitages du conte « Dans cette forêt, il est interdit de parler à voix haute » (foret) dans video/public/sfx/foret/ et affiche leurs durées
 * (à reporter dans video/histoire/blocs/conte/numbers-durees.json : ce script ne réécrit PAS le manifeste partagé).
 */
import fs from "node:fs";
import path from "node:path";
import { genererForet } from "../src/audio/synth-foret";

const dir = "video/public/sfx/foret";
fs.mkdirSync(dir, { recursive: true });
genererForet(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/foret/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « foret » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
