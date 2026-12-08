import fs from "node:fs";
import { genererTrain } from "../src/audio/synth-train";
fs.mkdirSync("video/public/sfx/train", { recursive: true });
genererTrain("video/public/sfx/train");
console.log("bruitages « Dans ce train de nuit » générés dans video/public/sfx/train/");
