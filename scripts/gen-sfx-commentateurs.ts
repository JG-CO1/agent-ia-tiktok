import fs from "node:fs";
import { genererCommentateurs } from "../src/audio/synth-commentateurs";
fs.mkdirSync("video/public/sfx/commentateurs", { recursive: true });
const d = genererCommentateurs("video/public/sfx/commentateurs");
console.log("bruitages « commentateurs » générés dans video/public/sfx/commentateurs/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
