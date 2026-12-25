/**
 * Génère les bruitages du Short « camping-ombres » (monde camping) dans video/public/sfx/camping/ et écrit leurs durées dans video/histoire/blocs/conte/camping/durees.json
 * (table propre à ce monde : le manifeste partagé numbers-durees.json n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererCamping } from "../src/audio/synth-camping";

const dir = "video/public/sfx/camping";
fs.mkdirSync(dir, { recursive: true });
genererCamping(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
fs.writeFileSync("video/histoire/blocs/conte/camping/durees.json", `${JSON.stringify(D, null, 1)}\n`);
console.log(`bruitages « camping » : ${Object.keys(D).length} fichiers dans ${dir}/`, JSON.stringify(D));
