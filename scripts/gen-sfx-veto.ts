/**
 * Génère les bruitages du Short « veto-une-minute » (monde veto) dans video/public/sfx/veto/ et écrit leurs durées dans video/histoire/blocs/conte/veto/durees.json
 * (table propre à ce monde : le manifeste partagé numbers-durees.json n'est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererVeto } from "../src/audio/synth-veto";

const dir = "video/public/sfx/veto";
fs.mkdirSync(dir, { recursive: true });
genererVeto(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
fs.writeFileSync("video/histoire/blocs/conte/veto/durees.json", `${JSON.stringify(D, null, 1)}\n`);
console.log(`bruitages « veto » : ${Object.keys(D).length} fichiers dans ${dir}/`, JSON.stringify(D));
