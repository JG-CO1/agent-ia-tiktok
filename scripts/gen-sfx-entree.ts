import fs from "node:fs";
import { genererEntree } from "../src/audio/synth-entree";
fs.mkdirSync("video/public/sfx/entree", { recursive: true });
const d = genererEntree("video/public/sfx/entree");
console.log("bruitages « entree » générés dans video/public/sfx/entree/ — durées à reporter dans video/histoire/blocs/conte/numbers-durees.json :");
for (const [k, v] of Object.entries(d)) console.log(` "${k}": ${v},`);
