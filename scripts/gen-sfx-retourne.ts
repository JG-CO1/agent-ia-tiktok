/**
 * Génère les bruitages du conte « Règle n°29 » (retourne) dans video/public/sfx/retourne/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/retourne/durees.ts ; le manifeste partagé n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererRetourne } from "../src/audio/synth-retourne";

const dir = "video/public/sfx/retourne";
fs.mkdirSync(dir, { recursive: true });
genererRetourne(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  lignes.push(`  "${f.replace(".wav", "")}": ${Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000},`);
}
console.log(`bruitages « retourne » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
