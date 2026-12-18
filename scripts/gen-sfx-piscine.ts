/**
 * Génère les bruitages du conte « Dans cette piscine, le couloir 6 » (piscine) dans
 * video/public/sfx/piscine/ et affiche leurs durées (à reporter dans video/histoire/blocs/conte/numbers-durees.json : ce script ne réécrit PAS
 * le manifeste partagé).
 */
import fs from "node:fs";
import path from "node:path";
import { genererPiscine } from "../src/audio/synth-piscine";

const dir = "video/public/sfx/piscine";
fs.mkdirSync(dir, { recursive: true });
genererPiscine(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/piscine/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « piscine » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
