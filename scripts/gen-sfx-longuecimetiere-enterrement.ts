/**
 * Génère les bruitages du lieu « enterrement » dans video/public/sfx/longuecimetiere-enterrement/ et écrit leurs durées dans
 * video/histoire/blocs/conte/longuecimetiere/lieux/enterrement/durees.json (le manifeste partagé numbers-durees.json n'est PAS touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererLonguecimetiereEnterrement } from "../src/audio/synth-longuecimetiere-enterrement";

const dir = "video/public/sfx/longuecimetiere-enterrement", sortie = "video/histoire/blocs/conte/longuecimetiere/lieux/enterrement/durees.json";
fs.mkdirSync(dir, { recursive: true });
genererLonguecimetiereEnterrement(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000;
}
fs.writeFileSync(sortie, `${JSON.stringify(D, null, 1)}\n`);
console.log(`${Object.keys(D).length} bruitages dans ${dir}/ ; durées dans ${sortie}`);
