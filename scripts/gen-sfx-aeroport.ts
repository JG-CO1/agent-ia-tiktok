import fs from "node:fs";
import { genererAeroport } from "../src/audio/synth-aeroport";
fs.mkdirSync("video/public/sfx/aeroport", { recursive: true });
genererAeroport("video/public/sfx/aeroport");
console.log("bruitages « aeroport » générés dans video/public/sfx/aeroport/");
