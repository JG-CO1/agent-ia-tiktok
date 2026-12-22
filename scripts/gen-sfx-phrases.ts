import fs from "node:fs";
import { genererPhrases } from "../src/audio/synth-phrases";
fs.mkdirSync("video/public/sfx/phrases", { recursive: true });
const d = genererPhrases("video/public/sfx/phrases");
console.log("bruitages « phrases » générés dans video/public/sfx/phrases/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
