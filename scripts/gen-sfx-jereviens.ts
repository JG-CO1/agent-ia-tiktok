import fs from "node:fs";
import { genererJereviens } from "../src/audio/synth-jereviens";
fs.mkdirSync("video/public/sfx/jereviens", { recursive: true });
genererJereviens("video/public/sfx/jereviens");
console.log("bruitages « Je reviens » générés dans video/public/sfx/jereviens/");
