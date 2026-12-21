import fs from "node:fs";
import { genererBruitages } from "../src/audio/synth-bruitages";
fs.mkdirSync("video/public/sfx/bruitages", { recursive: true });
const d = genererBruitages("video/public/sfx/bruitages");
console.log("bruitages « bruitages » générés dans video/public/sfx/bruitages/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
