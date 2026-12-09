import fs from "node:fs";
import { genererImmeuble } from "../src/audio/synth-immeuble";
fs.mkdirSync("video/public/sfx/immeuble", { recursive: true });
genererImmeuble("video/public/sfx/immeuble");
console.log("bruitages « Règle n°6 » générés dans video/public/sfx/immeuble/");
