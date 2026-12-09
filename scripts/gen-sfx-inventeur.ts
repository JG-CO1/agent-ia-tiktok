import fs from "node:fs";
import { genererInventeur } from "../src/audio/synth-inventeur";
fs.mkdirSync("video/public/sfx/inventeur", { recursive: true });
genererInventeur("video/public/sfx/inventeur");
console.log("bruitages « inventeur » générés dans video/public/sfx/inventeur/");
