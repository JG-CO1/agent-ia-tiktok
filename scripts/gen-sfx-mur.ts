/**
 * Génère les bruitages du conte « Le mur » (mur) dans video/public/sfx/mur/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/mur/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererMur } from "../src/audio/synth-mur";

const dir = "video/public/sfx/mur";
fs.mkdirSync(dir, { recursive: true });
genererMur(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/mur/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « mur » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
