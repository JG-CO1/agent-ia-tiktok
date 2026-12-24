/**
 * Génère les bruitages du conte « Le bus » (bus) dans video/public/sfx/bus/ et affiche leurs durées (à reporter dans
 * video/histoire/blocs/conte/bus/durees.ts ; le manifeste partagé n’est pas touché).
 */
import fs from "node:fs";
import path from "node:path";
import { genererBus } from "../src/audio/synth-bus";

const dir = "video/public/sfx/bus";
fs.mkdirSync(dir, { recursive: true });
genererBus(dir);
const lignes: string[] = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const h = fs.readFileSync(path.join(dir, f)).subarray(0, 44);
  const sr = h.readUInt32LE(24);
  const n = h.readUInt32LE(40) / 2;
  lignes.push(` "sfx/bus/${f}": ${Math.round((n / sr) * 10000) / 10000},`);
}
console.log(`bruitages « bus » générés dans ${dir}/ ; durées :\n${lignes.join("\n")}`);
