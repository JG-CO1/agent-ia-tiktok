import fs from "node:fs";
import { genererPlage } from "../src/audio/synth-plage";
fs.mkdirSync("video/public/sfx/plage", { recursive: true });
genererPlage("video/public/sfx/plage");
console.log("bruitages « plage » générés dans video/public/sfx/plage/");
