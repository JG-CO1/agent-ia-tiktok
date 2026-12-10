import fs from "node:fs";
import { genererBibliotheque } from "../src/audio/synth-bibliotheque";
fs.mkdirSync("video/public/sfx/bibliotheque", { recursive: true });
genererBibliotheque("video/public/sfx/bibliotheque");
console.log("bruitages « Chaque livre te vole un mot » générés dans video/public/sfx/bibliotheque/");
