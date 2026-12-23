/**
 * Génère les bruitages du conte « Règle n°26 » (combine) dans video/public/sfx/combine/ et affiche leurs durées (elles sont reportées dans
 * video/histoire/blocs/conte/combine/sons.ts, table DUREES : le manifeste partagé n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererCombine } from "../src/audio/synth-combine";

const dir = "video/public/sfx/combine";
fs.mkdirSync(dir, { recursive: true });
genererCombine(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44), sr = h.readUInt32LE(24), n = h.readUInt32LE(40) / 2;
  lignes.push(`"${f.slice(0, -4)}": ${Math.round((n / sr) * 10000) / 10000}`);
}
console.log(`bruitages « combine » générés dans ${dir}/ ; durées :\n${lignes.join(", ")}`);
