import fs from "node:fs";
import { genererAutoecole } from "../src/audio/synth-autoecole";
fs.mkdirSync("video/public/sfx/autoecole", { recursive: true });
genererAutoecole("video/public/sfx/autoecole");
console.log("bruitages « autoecole » générés dans video/public/sfx/autoecole/");
