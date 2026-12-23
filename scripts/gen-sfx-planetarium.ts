/**
 * Génère les bruitages du conte « Planétarium » (planetarium) dans video/public/sfx/planetarium/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/planetarium/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererPlanetarium } from "../src/audio/synth-planetarium";

const dir = "video/public/sfx/planetarium";
fs.mkdirSync(dir, { recursive: true });
genererPlanetarium(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/planetarium/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « planetarium » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
