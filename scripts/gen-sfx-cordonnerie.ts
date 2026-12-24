/**
 * Génère les bruitages du Short « cordonnerie-soeur » (monde cordonnerie) dans video/public/sfx/cordonnerie/ et écrit leurs durées dans video/histoire/blocs/conte/cordonnerie/durees.json
 * (table propre à ce monde : le manifeste partagé numbers-durees.json n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererCordonnerie } from "../src/audio/synth-cordonnerie";

const dir = "video/public/sfx/cordonnerie";
fs.mkdirSync(dir, { recursive: true });
genererCordonnerie(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
fs.writeFileSync("video/histoire/blocs/conte/cordonnerie/durees.json", `${JSON.stringify(D, null, 1)}\n`);
console.log(`bruitages « cordonnerie » : ${Object.keys(D).length} fichiers dans ${dir}/`, JSON.stringify(D));
