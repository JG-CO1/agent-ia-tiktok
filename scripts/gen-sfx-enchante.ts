import fs from "node:fs";
import { genererEnchante } from "../src/audio/synth-enchante";
fs.mkdirSync("video/public/sfx/enchante", { recursive: true });
genererEnchante("video/public/sfx/enchante");
console.log("bruitages « Règle n°5 » générés dans video/public/sfx/enchante/");
