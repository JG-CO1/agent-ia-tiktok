/** Régénère les bruitages du lieu : `npx tsx video/histoire/blocs/conte/curie/lieux/varsovie/generer-sons.ts` (écrit les WAV et durees.json). */
import fs from "node:fs";
import path from "node:path";
import { genererCurieVarsovie } from "../../../../../../../src/audio/synth-curie-varsovie";

const dir = "video/public/sfx/curie-varsovie", sortie = "video/histoire/blocs/conte/curie/lieux/varsovie/durees.json";
fs.mkdirSync(dir, { recursive: true });
genererCurieVarsovie(dir);
const D: Record<string, number> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) { const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44); D[f.replace(".wav", "")] = Math.round((h.readUInt32LE(40) / 2 / h.readUInt32LE(24)) * 10000) / 10000; }
fs.writeFileSync(sortie, `${JSON.stringify(D, null, 1)}\n`);
console.log(`${Object.keys(D).length} bruitages dans ${dir}/ ; durées dans ${sortie}`);
