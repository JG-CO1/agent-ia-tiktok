import fs from "node:fs";
import { genererRoutes } from "../src/audio/synth-routes";
fs.mkdirSync("video/public/sfx/routes", { recursive: true });
genererRoutes("video/public/sfx/routes");
console.log("bruitages « Règle n°7 » générés dans video/public/sfx/routes/");
