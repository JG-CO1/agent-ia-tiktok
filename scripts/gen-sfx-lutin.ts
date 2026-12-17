import fs from "node:fs";
import { genererLutin } from "../src/audio/synth-lutin";
fs.mkdirSync("video/public/sfx/lutin", { recursive: true });
const d = genererLutin("video/public/sfx/lutin");
console.log("bruitages « lutin » générés dans video/public/sfx/lutin/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
