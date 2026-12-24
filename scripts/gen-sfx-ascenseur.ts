/**
 * Génère les bruitages du conte « L’ascenseur des âges » (ascenseur) dans video/public/sfx/ascenseur/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/ascenseur/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererAscenseur } from "../src/audio/synth-ascenseur";

const dir = "video/public/sfx/ascenseur";
fs.mkdirSync(dir, { recursive: true });
genererAscenseur(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/ascenseur/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « ascenseur » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
