import fs from "node:fs";
import { genererPermisparler } from "../src/audio/synth-permisparler";
fs.mkdirSync("video/public/sfx/permisparler", { recursive: true });
genererPermisparler("video/public/sfx/permisparler");
console.log("bruitages « permisparler » générés dans video/public/sfx/permisparler/");
