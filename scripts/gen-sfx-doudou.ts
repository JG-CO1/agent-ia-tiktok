import fs from "node:fs";
import { genererDoudou } from "../src/audio/synth-doudou";
fs.mkdirSync("video/public/sfx/doudou", { recursive: true });
genererDoudou("video/public/sfx/doudou");
console.log("bruitages « Allo doudou » générés dans video/public/sfx/doudou/");
