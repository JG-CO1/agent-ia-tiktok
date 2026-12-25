/**
 * Génère les bruitages du Short « humour-avis » (monde avis) dans video/public/sfx/avis/ et écrit leurs durées dans video/histoire/blocs/conte/avis/durees.json
 * (table propre à ce monde : le manifeste partagé numbers-durees.json n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererAvis } from "../src/audio/synth-avis";

const dir = "video/public/sfx/avis";
fs.mkdirSync(dir, { recursive: true });
genererAvis(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
fs.writeFileSync("video/histoire/blocs/conte/avis/durees.json", `${JSON.stringify(D, null, 1)}\n`);
console.log(`bruitages « avis » : ${Object.keys(D).length} fichiers dans ${dir}/`, JSON.stringify(D));
