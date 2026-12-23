/**
 * Génère les bruitages du conte « Cabine » (cabine) dans video/public/sfx/cabine/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/cabine/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererCabine } from "../src/audio/synth-cabine";

const dir = "video/public/sfx/cabine";
fs.mkdirSync(dir, { recursive: true });
genererCabine(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/cabine/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « cabine » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
