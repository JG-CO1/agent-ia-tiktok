/**
 * Génère les bruitages COMMUNS de la longue du cimetière dans video/public/sfx/longuecimetiere/ et écrit leurs durées dans
 * video/histoire/blocs/conte/longuecimetiere/durees.json (le manifeste partagé numbers-durees.json n'est PAS touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererLonguecimetiere } from "../src/audio/synth-longuecimetiere";

const dir = "video/public/sfx/longuecimetiere", sortie = "video/histoire/blocs/conte/longuecimetiere/durees.json";
fs.mkdirSync(dir, { recursive: true });
genererLonguecimetiere(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000;
}
fs.writeFileSync(sortie, `${JSON.stringify(D, null, 1)}\n`);
console.log(`${Object.keys(D).length} bruitages dans ${dir}/ ; durées dans ${sortie}`);
