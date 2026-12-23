/**
 * Génère les bruitages du conte « Le petit-déj du métro » (metro) dans video/public/sfx/metro/ et écrit leurs durées dans
 * video/histoire/blocs/conte/metro/durees.json (le manifeste partagé n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererMetro } from "../src/audio/synth-metro";

const dir = "video/public/sfx/metro";
fs.mkdirSync(dir, { recursive: true });
genererMetro(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44), sr = h.readUInt32LE(24), n = h.readUInt32LE(40) / 2;
  D[f.slice(0, -4)] = Math.round((n / sr) * 10000) / 10000;
}
fs.writeFileSync("video/histoire/blocs/conte/metro/durees.json", `${JSON.stringify(D, null, 1)}\n`);
console.log(`bruitages « metro » : ${Object.keys(D).length} fichiers dans ${dir}/\n${JSON.stringify(D)}`);
