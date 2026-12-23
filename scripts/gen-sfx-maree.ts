/**
 * Génère les bruitages du conte « Règle n°25 » (maree) dans video/public/sfx/maree/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/maree/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererMaree } from "../src/audio/synth-maree";

const dir = "video/public/sfx/maree";
fs.mkdirSync(dir, { recursive: true });
genererMaree(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/maree/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « maree » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
