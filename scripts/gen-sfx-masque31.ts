/**
 * Génère les bruitages du conte « Règle n°31 » (masque31) dans video/public/sfx/masque31/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/masque31/durees.ts ; le manifeste partagé n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererMasque31 } from "../src/audio/synth-masque31";

const dir = "video/public/sfx/masque31";
fs.mkdirSync(dir, { recursive: true });
genererMasque31(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  lignes.push(`  "${f.replace(".wav", "")}": ${Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000},`);
}
console.log(`bruitages « masque31 » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
