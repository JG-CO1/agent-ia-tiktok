import fs from "node:fs";
import { genererRives } from "../src/audio/synth-rives";
fs.mkdirSync("video/public/sfx/rives", { recursive: true });
genererRives("video/public/sfx/rives");
console.log("bruitages « Règle n°4 de la ville » générés dans video/public/sfx/rives/");
