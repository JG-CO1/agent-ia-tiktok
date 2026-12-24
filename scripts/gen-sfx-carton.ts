/**
 * Génère les bruitages du conte « Règle n°27 » (carton) dans video/public/sfx/carton/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/carton/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererCarton } from "../src/audio/synth-carton";

const dir = "video/public/sfx/carton";
fs.mkdirSync(dir, { recursive: true });
genererCarton(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/carton/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « carton » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
