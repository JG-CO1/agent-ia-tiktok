import fs from "node:fs";
import { genererFile } from "../src/audio/synth-file";
fs.mkdirSync("video/public/sfx/file", { recursive: true });
const d = genererFile("video/public/sfx/file");
console.log("bruitages « file » générés dans video/public/sfx/file/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
