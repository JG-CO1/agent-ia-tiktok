/**
 * Génère les bruitages du conte « Règle n°22 » (fenetre) dans video/public/sfx/fenetre/ et affiche leurs durées (elles sont reportées dans
 * video/histoire/blocs/conte/fenetre/sons.ts, table DUREES : le manifeste partagé n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererFenetre } from "../src/audio/synth-fenetre";

const dir = "video/public/sfx/fenetre";
fs.mkdirSync(dir, { recursive: true });
genererFenetre(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44), sr = h.readUInt32LE(24), n = h.readUInt32LE(40) / 2;
  lignes.push(`"${f.slice(0, -4)}": ${Math.round((n / sr) * 10000) / 10000}`);
}
console.log(`bruitages « fenetre » générés dans ${dir}/ ; durées :\n${lignes.join(", ")}`);
