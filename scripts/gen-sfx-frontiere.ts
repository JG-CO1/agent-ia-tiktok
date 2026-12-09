import fs from "node:fs";
import { genererFrontiere } from "../src/audio/synth-frontiere";
fs.mkdirSync("video/public/sfx/frontiere", { recursive: true });
genererFrontiere("video/public/sfx/frontiere");
console.log("bruitages « Règle n°6 » générés dans video/public/sfx/frontiere/");
