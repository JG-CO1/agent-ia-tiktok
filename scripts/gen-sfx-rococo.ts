import fs from "node:fs";
import { genererRococo } from "../src/audio/synth-rococo";
fs.mkdirSync("video/public/sfx/rococo", { recursive: true });
genererRococo("video/public/sfx/rococo");
console.log("bruitages « rococo » générés dans video/public/sfx/rococo/");
