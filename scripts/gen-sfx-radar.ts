import fs from "node:fs";
import { genererRadar } from "../src/audio/synth-radar";
fs.mkdirSync("video/public/sfx/radar", { recursive: true });
genererRadar("video/public/sfx/radar");
console.log("bruitages « radar » générés dans video/public/sfx/radar/");
