import fs from "node:fs";
import { genererBourgoui } from "../src/audio/synth-bourgoui";
fs.mkdirSync("video/public/sfx/bourgoui", { recursive: true });
genererBourgoui("video/public/sfx/bourgoui");
console.log("bruitages « bourgoui » générés dans video/public/sfx/bourgoui/");
