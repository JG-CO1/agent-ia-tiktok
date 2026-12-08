/**
 * Compose le dossier de sortie du lot 15 (vidéo « Allo doudou », hors lot habituel) :
 * videos/lot15/VIDEO_ALLO_DOUDOU/{video_finale.mp4, script.txt, storyboard.txt, publication.txt} (+ miniature.jpg posée par scripts/miniatures/lot15_doudou.py).
 * N'efface rien (la miniature est conservée) et ne touche PAS à histoires/compteur-regles.txt (cette vidéo n'est pas une règle).
 * À lancer APRÈS `scripts/assembler-videos.ts allo-doudou`. Usage : npx tsx scripts/sortie-lot15.ts allo-doudou
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

type Recit = { titre: string; scenes: Array<{ titre?: string; texte: string }>; cloture: string; twist?: string; publication: { titre: string; bio: string[]; question: string; hashtags: string[] } };
const id = process.argv[2];
if (id !== "allo-doudou") throw new Error("Usage : tsx scripts/sortie-lot15.ts allo-doudou");
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const mots = recit.scenes.map((s) => s.texte).join(" ").replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const src = path.resolve("videos/video-28-allo-doudou");
const out = path.resolve("videos/lot15/VIDEO_ALLO_DOUDOU");
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error("Assembler d'abord : npx tsx scripts/assembler-videos.ts allo-doudou");
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { scenes: Array<{ debut: number; fin: number }> };
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");
const pub = recit.publication;

// ---- garde-fous éditoriaux
if (pub.titre.length > 100) throw new Error(`Titre trop long (${pub.titre.length})`);
if (!pub.titre.startsWith("Dans cette ville, ") || !pub.titre.includes("Allo doudou")) throw new Error("Le titre doit commencer par « Dans cette ville, » et contenir « Allo doudou »");
if (pub.hashtags.length !== 5 || !pub.hashtags.includes("#Shorts") || !pub.hashtags.includes("#AlloDoudou")) throw new Error("Exactement 5 hashtags dont #Shorts et #AlloDoudou");
if (pub.bio.length !== 2) throw new Error("Il faut 2 phrases d'accroche");
if (mots < 220 || mots > 270) throw new Error(`Narration hors 220–270 mots (${mots})`);
if (!/\?\s*$/.test(recit.scenes[recit.scenes.length - 1].texte)) throw new Error("La dernière phrase doit être une question");

fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));
const L = [`SCRIPT — ${pub.titre}`, "", `NARRATION INTÉGRALE (${mots} mots)`, "", recit.scenes.map((s) => s.texte).join(" "), "", "DÉCOUPAGE SCÈNE PAR SCÈNE"];
recit.scenes.forEach((s, i) => L.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`, s.texte));
L.push("", "TWIST", recit.twist ?? "", "", "QUESTION FINALE", recit.cloture, "");
fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));
fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")));
const bio = [pub.bio.join(" "), pub.question, pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${pub.titre.length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
for (const f of ["script.txt", "storyboard.txt", "publication.txt"]) {
  const t = fs.readFileSync(path.join(out, f), "utf8");
  if (/studio\s+fant[ôo]me/i.test(t)) throw new Error(`Mention interdite dans ${f}`);
  if (/niska/i.test(t)) throw new Error(`Aucune mention de l'artiste dans ${f} (pas d'attribution, pas de lien)`);
}
const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, "video_finale.mp4")]).toString());
fs.writeFileSync(
  path.join(out, "README.md"),
  [
    "# Vidéo « Allo doudou » (hors lot habituel) — à la demande de Gabriel",
    "",
    `Titre (${pub.titre.length} car.) : ${pub.titre}`,
    `Durée : ${d.toFixed(1)} s · Narration : ${mots} mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » (composition locale par programmation).`,
    "",
    "Faits sur la tendance (seuls utilisés) : le morceau « POW POW / ALLO DOUDOU » est porté par Niska avec MiiMii KDS et Litleboy. Il n'existe pas de chorégraphie officielle : la danse de la vidéo est une interprétation originale en gestes génériques (déhanchement, pas latéraux, bras alternés, geste de téléphone, mouvement final), programmée à la main.",
    "Aucune parole, aucun extrait sonore ni aucune vidéo de la chanson ou de l'artiste n'est utilisé ; aucun partenariat ni lien avec l'artiste n'est suggéré (aucune mention de l'artiste dans la vidéo ni dans les textes de publication).",
    "Le compteur `histoires/compteur-regles.txt` n'est pas modifié (cette vidéo n'est pas une règle).",
    "",
  ].join("\n"),
);
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(1)} s)`);
