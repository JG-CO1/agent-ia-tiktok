/**
 * Génère les bruitages du conte « Règle n°18 » (chaise) dans video/public/sfx/chaise/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/numbers-durees.json : ce script ne réécrit PAS le manifeste partagé).
 */
import fs from "node:fs";
import path from "node:path";
import { genererChaise } from "../src/audio/synth-chaise";

const dir = "video/public/sfx/chaise";
fs.mkdirSync(dir, { recursive: true });
genererChaise(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/chaise/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « chaise » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
