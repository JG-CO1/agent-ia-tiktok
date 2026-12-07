/**
 * Compose le dossier de sortie du lot 14 : videos/lot14/VIDEO_{A,B}_<NOM>/{video_finale.mp4, script.txt, storyboard.txt, publication.txt}
 * + videos/lot14/README.md, et écrit histoires/compteur-regles.txt (numéro de la dernière « Règle n°N de la ville »).
 * À lancer APRÈS `scripts/assembler-videos.ts <id>` (qui produit videos/video-NN-<slug>/ : final.mp4, script.md, storyboard.md).
 * Usage : npx tsx scripts/sortie-lot14.ts <hopital-bracelet|regle-rives|readme>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const CIBLES: Record<string, { dossier: string; source: string; lettre: string }> = {
  "hopital-bracelet": { dossier: "VIDEO_A_HOPITAL", source: "video-26-hopital-bracelet", lettre: "A" },
  "regle-rives": { dossier: "VIDEO_B_REGLE4", source: "video-27-regle-rives", lettre: "B" },
};
type Recit = { titre: string; scenes: Array<{ titre?: string; texte: string }>; cloture: string; twist?: string; publication: { titre: string; bio: string[]; question: string; hashtags: string[] } };
const lire = (id: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const mots = (r: Recit) => r.scenes.map((s) => s.texte).join(" ").replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const duree = (id: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.resolve("videos/lot14", CIBLES[id].dossier, "video_finale.mp4")]).toString());
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const interdit = /studio\s+fant[ôo]me/i;

function sortie(id: string) {
  const c = CIBLES[id];
  const src = path.resolve("videos", c.source);
  if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
  const recit = lire(id);
  const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { scenes: Array<{ debut: number; fin: number }> };
  const out = path.resolve("videos/lot14", c.dossier);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));
  const L = [`SCRIPT — ${recit.publication.titre}`, "", `NARRATION INTÉGRALE (${mots(recit)} mots)`, "", recit.scenes.map((s) => s.texte).join(" "), "", "DÉCOUPAGE SCÈNE PAR SCÈNE"];
  recit.scenes.forEach((s, i) => L.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`, s.texte));
  L.push("", "TWIST", recit.twist ?? "", "", "QUESTION FINALE", recit.cloture, "");
  fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));
  fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")));
  const pub = recit.publication;
  if (pub.titre.length > 100) throw new Error(`Titre trop long (${pub.titre.length} > 100)`);
  if (!(pub.titre.startsWith("Dans cet hôpital, ") || /^Règle n°4 de la ville : /.test(pub.titre))) throw new Error("Le titre doit commencer par « Dans cet hôpital, » (A) ou « Règle n°4 de la ville : » (B)");
  if (pub.hashtags.length !== 5) throw new Error("Il faut exactement 5 hashtags");
  const bio = [pub.bio.join(" "), pub.question, ["#Shorts", ...pub.hashtags].join(" ")].join("\n");
  fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${pub.titre.length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
  for (const f of fs.readdirSync(out)) if (interdit.test(fs.readFileSync(path.join(out, f)).toString("latin1"))) throw new Error(`Mention interdite dans ${f}`);
  console.log(`sortie -> ${out} (${mots(recit)} mots)`);
}

function readme() {
  const lignes = ["# Lot 14 — deux shorts « In This Town » (60–90 s) : A = hôpital, B = règle n°4", "", "Chaîne cible : YouTube **histoire-roblox** · TikTok **@tryhowww**. Rien n'est publié : le jeton YouTube du dépôt pointe vers une autre chaîne (garde-fou actif) et TikTok n'est pas autorisé.", "", "| Dossier | Titre | Durée | Mots | Titre (car.) |", "|---|---|---|---|---|"];
  for (const [id, c] of Object.entries(CIBLES)) {
    const r = lire(id);
    lignes.push(`| \`${c.dossier}\` | ${r.publication.titre} | ${duree(id).toFixed(1)} s | ${mots(r)} | ${r.publication.titre.length} |`);
  }
  lignes.push("", "Chaque dossier : `video_finale.mp4` (1080×1920, 30 i/s, H.264 + AAC), `script.txt`, `storyboard.txt`, `publication.txt` (titre + BIO : 2 phrases d'accroche, une question, `#Shorts` puis 5 hashtags).", "Musique de fond « Numbers » : composition originale par programmation (`src/audio/synth-numbers.ts`), aucun morceau existant ni téléchargement.", "`histoires/compteur-regles.txt` = 4 : la vidéo B est la Règle n°4 de la ville (n°1 : la Toise, lot 9 ; n°2 : la photo, lot 10 ; n°3 : la statue, lot 12).", "");
  fs.writeFileSync(path.resolve("videos/lot14/README.md"), lignes.join("\n"));
  fs.writeFileSync(path.resolve("histoires/compteur-regles.txt"), "4\n");
  console.log("README + compteur-regles.txt écrits");
}

const a = process.argv[2];
if (a === "readme") readme();
else if (a && CIBLES[a]) sortie(a);
else throw new Error("Usage : tsx scripts/sortie-lot14.ts <hopital-bracelet|regle-rives|readme>");
