// Après le clic de Gabriel : printf %s "<adresse 127.0.0.1 copiée>" | node tools/youtube-code.mjs  -> code chiffré dans youtube/demande.json (illisible hors de GitHub)
import crypto from "node:crypto";
import fs from "node:fs";
const q = new URL(fs.readFileSync(0, "utf8").trim()).searchParams, k = JSON.parse(fs.readFileSync("youtube/cle.json", "utf8"));
if (q.get("error")) throw new Error(`Google : ${q.get("error")}`);
if (q.get("state") !== k.state) throw new Error("Cette adresse ne vient pas du dernier lien : refaire le lien");
const code_chiffre = crypto.publicEncrypt({ key: k.publique, oaepHash: "sha256" }, Buffer.from(q.get("code"))).toString("base64");
fs.writeFileSync("youtube/demande.json", JSON.stringify({ action: "autoriser", code_chiffre }) + "\n");
console.log("Code chiffré, prêt à envoyer");
