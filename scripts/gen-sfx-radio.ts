/**
 * Génère les bruitages du conte « La radio » (radio) dans video/public/sfx/radio/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/radio/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererRadio } from "../src/audio/synth-radio";

const dir = "video/public/sfx/radio";
fs.mkdirSync(dir, { recursive: true });
genererRadio(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(`  "${f.replace(".wav", "")}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « radio » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
