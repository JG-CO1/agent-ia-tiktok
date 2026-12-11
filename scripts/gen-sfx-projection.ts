import fs from "node:fs";
import { genererProjection } from "../src/audio/synth-projection";
fs.mkdirSync("video/public/sfx/projection", { recursive: true });
genererProjection("video/public/sfx/projection");
console.log("bruitages « projection » générés dans video/public/sfx/projection/");
