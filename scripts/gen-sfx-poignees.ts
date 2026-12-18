import fs from "node:fs";
import { genererPoignees } from "../src/audio/synth-poignees";
fs.mkdirSync("video/public/sfx/poignees", { recursive: true });
const d = genererPoignees("video/public/sfx/poignees");
console.log("bruitages « poignees » générés dans video/public/sfx/poignees/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
