import fs from "node:fs";
import { genererExcuses } from "../src/audio/synth-excuses";
fs.mkdirSync("video/public/sfx/excuses", { recursive: true });
genererExcuses("video/public/sfx/excuses");
console.log("bruitages « excuses » générés dans video/public/sfx/excuses/");
