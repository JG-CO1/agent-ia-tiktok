import fs from "node:fs";
import { genererCommissariat } from "../src/audio/synth-commissariat";
fs.mkdirSync("video/public/sfx/commissariat", { recursive: true });
genererCommissariat("video/public/sfx/commissariat");
console.log("bruitages « commissariat » générés dans video/public/sfx/commissariat/");
