import fs from "node:fs";
import { genererAssise } from "../src/audio/synth-assise";
fs.mkdirSync("video/public/sfx/assise", { recursive: true });
const d = genererAssise("video/public/sfx/assise");
console.log("bruitages « assise » générés dans video/public/sfx/assise/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
