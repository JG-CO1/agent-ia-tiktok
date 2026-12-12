import fs from "node:fs";
import { genererPoirville } from "../src/audio/synth-poirville";
fs.mkdirSync("video/public/sfx/poirville", { recursive: true });
genererPoirville("video/public/sfx/poirville");
console.log("bruitages « poirville » générés dans video/public/sfx/poirville/");
