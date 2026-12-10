import fs from "node:fs";
import { genererBakoutoubo } from "../src/audio/synth-bakoutoubo";
fs.mkdirSync("video/public/sfx/bakoutoubo", { recursive: true });
genererBakoutoubo("video/public/sfx/bakoutoubo");
console.log("bruitages « bakoutoubo » générés dans video/public/sfx/bakoutoubo/");
