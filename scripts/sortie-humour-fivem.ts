/**
 * Compose le dossier de sortie de la vidéo bonus humoristique « Déjà sur FiveM » :
 *   videos/lot17/VIDEO_D_HUMOUR_DEJA_SUR_FIVEM : video_finale.mp4, script.txt, storyboard.txt, publication.txt, README.md (+ miniature.jpg posée par scripts/miniatures/lot17_fivem.py).
 * À lancer APRÈS `scripts/assembler-videos.ts humour-deja-sur-fivem`. Usage : npx tsx scripts/sortie-humour-fivem.ts
 * Ne touche ni au compteur de règles ni aux autres vidéos du lot 17.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const id = "humour-deja-sur-fivem";
type Rep = { qui: string; texte: string; pause_avant?: number };
type Recit = { titre: string; scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>; cloture: string; twist?: string; publication: { titre: string; bio: string[]; question: string; hashtags: string[] } };
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const pub = recit.publication;
const src = path.resolve("videos/video-34-humour-deja-sur-fivem");
const out = path.resolve("videos/lot17/VIDEO_D_HUMOUR_DEJA_SUR_FIVEM");
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { scenes: Array<{ debut: number; fin: number }>; duree: number };
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = tous.replace(/[«»:;?!…]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");

// ---- garde-fous
if ([...pub.titre].length > 100) throw new Error("Titre trop long");
if (pub.hashtags.length !== 5 || !pub.hashtags.includes("#Shorts") || new Set(pub.hashtags).size !== 5) throw new Error("Exactement 5 hashtags distincts dont #Shorts");
if (pub.bio.length !== 2) throw new Error("Il faut 2 phrases d'accroche");
if (!/\?\s*$/.test(pub.question)) throw new Error("La BIO doit contenir une question");
if (mots < 200 || mots > 270) throw new Error(`Dialogue hors 200–270 mots (${mots})`);
if (min.duree < 60 || min.duree > 90) throw new Error(`Durée hors 60–90 s (${min.duree.toFixed(1)})`);

fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));
const NOMS: Record<string, string> = { heros: "HÉROS", habitant1: "HABITANT", habitant2: "HABITANT", habitant3: "HABITANT", maire: "MAIRE", joueur: "JOUEUR MYSTÉRIEUX" };
const L = [`SCRIPT — ${pub.titre}`, "", `DIALOGUES ET NARRATION (${mots} mots, une voix différente par personnage)`, ""];
recit.scenes.forEach((s, i) => {
  L.push(`SCÈNE ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`);
  for (const r of s.repliques ?? []) L.push(`${NOMS[r.qui] ?? r.qui} : « ${r.texte} »`);
  L.push("");
});
L.push("ÉCRAN FINAL", `« ${recit.cloture} »`, "", "CHUTE", recit.twist ?? "", "", "SOUS-TITRES : un mot à la fois, gros, blanc à contour noir épais, centrés à 73 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts.", "");
fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));
fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")) + "\n");
const bio = [pub.bio.join(" "), pub.question, pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
for (const f of ["script.txt", "storyboard.txt", "publication.txt"]) {
  const t = fs.readFileSync(path.join(out, f), "utf8");
  if (/studio\s+fant[ôo]me|\bgta\b|rockstar|roblox/i.test(t)) throw new Error(`Mention interdite dans ${f}`);
}
const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, "video_finale.mp4")]).toString());
fs.writeFileSync(
  path.join(out, "README.md"),
  [
    "# Lot 17 — vidéo bonus humoristique « Déjà sur FiveM »",
    "",
    `Titre (${[...pub.titre].length} car.) : ${pub.titre}`,
    `Durée : ${d.toFixed(1)} s · Dialogue : ${mots} mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » très discrète (composition locale) · 6 voix ElevenLabs (héros, maire, joueur et 3 habitants, voix du compte, hauteur et rythme réglés par personnage) · personnages, décors et accessoires 100 % procéduraux (Remotion + Three.js), bruitages synthétisés localement.`,
    "Vidéo bonus : elle ne touche ni au compteur de règles (`histoires/compteur-regles.txt`) ni aux vidéos A, B et C du lot 17. Le mot « FiveM » n'est que dit et sous-titré : aucun logo, interface ni élément de jeu à l'image. Pas d'animation S'ABONNER (non demandée).",
    "Reproduire : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-deja-sur-fivem` (voix par réplique : `scripts/voix-multi.ts`), puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-deja-sur-fivem`, `npx tsx scripts/assembler-videos.ts humour-deja-sur-fivem`, `npx tsx scripts/sortie-humour-fivem.ts`.",
    "Rien n'est publié par ce dossier (aucune publication simulée).",
    "",
  ].join("\n"),
);
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(1)} s)`);
