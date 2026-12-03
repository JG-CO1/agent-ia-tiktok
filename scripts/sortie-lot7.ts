/**
 * Compose le dossier de sortie du lot 7 : output/video_0N_<nom>/{video.mp4, script.md, storyboard.md, metadata.md, publication.txt}
 * À lancer APRÈS `scripts/assembler-videos.ts <id>` (qui produit videos/video-NN-<slug>/ : final.mp4, script.md, storyboard.md).
 * Usage : npx tsx scripts/sortie-lot7.ts <danse-miroir|bebes-horloge|faim-memoire>
 *         npx tsx scripts/sortie-lot7.ts rapport     (écrit output/production_report.md à partir des trois dossiers)
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const CIBLES: Record<string, { dossier: string; source: string; nom: string }> = {
  "danse-miroir": { dossier: "video_01_danse", source: "video-16-danse-miroir", nom: "La ville où personne ne peut arrêter de danser" },
  "bebes-horloge": { dossier: "video_02_naissances", source: "video-17-bebes-horloge", nom: "La ville où tous les bébés naissent le même jour" },
  "reggae-remede": { dossier: "video_04_reggae", source: "video-19-reggae-remede", nom: "La ville où quand on est triste, on écoute du reggae" },
  "faim-memoire": { dossier: "video_03_nourriture", source: "video-18-faim-memoire", nom: "La ville où manger est interdit" },
};
type Recit = { titre: string; scenes: Array<{ titre?: string; texte: string }>; cloture: string; twist?: string; publication: { titre: string; bio: string[]; question: string; hashtags: string[] } };
const lireRecit = (id: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const mots = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const sonde = (f: string) => {
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration,size", "-of", "json", f]).toString());
  const v = j.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  const a = j.streams.find((s: { codec_type: string }) => s.codec_type === "audio");
  const [n, d] = String(v.r_frame_rate).split("/").map(Number);
  return { duree: Number(j.format.duration), taille: Number(j.format.size), larg: v.width as number, haut: v.height as number, fps: n / d, vcodec: v.codec_name as string, acodec: a?.codec_name as string | undefined, sr: a?.sample_rate as string | undefined, canaux: a?.channels as number | undefined };
};
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");

const arg = process.argv[2];
const out0 = path.resolve("output");

if (arg === "rapport") {
  const L: string[] = ["# Rapport de production — lot 7 « Dans cette ville… »", "", "Trois vidéos verticales 1080×1920 : images 3D fabriquées en local (Remotion + Three.js), sons synthétisés localement, voix d'homme ElevenLabs « Hugo » (celle des lots 4 et 5) ; aucun générateur d'image ni de vidéo externe.", "", "## Fichiers réellement générés", ""];
  const resume: string[] = ["| Vidéo | Durée | Mots | Format | Poids |", "|---|---|---|---|---|"];
  const blocs: string[] = [];
  for (const [id, c] of Object.entries(CIBLES)) {
    const d = path.join(out0, c.dossier);
    const f = path.join(d, "video.mp4");
    if (!fs.existsSync(f)) throw new Error(`manquant : ${f}`);
    const r = lireRecit(id);
    const s = sonde(f);
    const nm = mots(r.scenes.map((x) => x.texte).join(" "));
    resume.push(`| \`${c.dossier}\` — ${c.nom} | ${s.duree.toFixed(1)} s | ${nm} | ${s.larg}×${s.haut}, ${s.fps} i/s, ${s.vcodec} + ${s.acodec} | ${(s.taille / 1e6).toFixed(1)} Mo |`);
    for (const n of fs.readdirSync(d).sort()) L.push(`- \`output/${c.dossier}/${n}\` (${(fs.statSync(path.join(d, n)).size / 1024).toFixed(0)} Ko)`);
    blocs.push(`### ${c.dossier} — ${c.nom}`, "", `- **Titre** (${r.publication.titre.length}/100 car.) : ${r.publication.titre}`, `- **Description (BIO)** : ${r.publication.bio.join(" ")} ${r.publication.question}`, `- **Hashtags (5)** : ${r.publication.hashtags.join(" ")}  (la BIO commence ses hashtags par #Shorts)`, `- **Twist** : ${r.twist ?? ""}`, "");
  }
  L.push("- `output/production_report.md` (ce fichier)", "", "## Durées, mots, format", "", ...resume, "", "## Titres, descriptions, hashtags", "", ...blocs);
  const pb = path.resolve("output", "problemes-lot7.md");
  L.push("## Problèmes rencontrés et corrections", "", fs.existsSync(pb) ? fs.readFileSync(pb, "utf8").trim() : "(aucun relevé)", "");
  fs.writeFileSync(path.join(out0, "production_report.md"), L.join("\n"));
  console.log("rapport -> output/production_report.md");
  process.exit(0);
}

const c = CIBLES[arg];
if (!c) throw new Error("Usage : tsx scripts/sortie-lot7.ts <danse-miroir|bebes-horloge|faim-memoire|rapport>");
const id = arg;
const src = path.resolve("videos", c.source);
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
const recit = lireRecit(id);
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { scenes: Array<{ debut: number; fin: number }> };
const pub = recit.publication;
if (pub.titre.length > 100) throw new Error(`Titre trop long (${pub.titre.length} > 100)`);
if (pub.hashtags.length !== 5) throw new Error("Il faut exactement 5 hashtags");

const out = path.join(out0, c.dossier);
// on conserve miniature.jpg (fabriquée à part par scripts/miniatures/lot7_*.py) : seuls les fichiers régénérés sont réécrits
fs.mkdirSync(out, { recursive: true });
for (const n of ["video.mp4", "script.md", "storyboard.md", "metadata.md", "publication.txt"]) fs.rmSync(path.join(out, n), { force: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video.mp4"));
const s = sonde(path.join(out, "video.mp4"));
const narration = recit.scenes.map((x) => x.texte).join(" ");

// script.md : narration intégrale, nombre de mots, découpage scène par scène minuté, twist, question finale
const L = [`# Script — ${pub.titre}`, "", `- **Mots** : ${mots(narration)} · **Durée de la vidéo** : ${s.duree.toFixed(1)} s · **Narrateur** : première personne`, "", "## Narration intégrale", "", narration, "", "## Découpage scène par scène (durées réelles de la voix)"];
recit.scenes.forEach((x, i) => L.push("", `### Scène ${i + 1} — ${x.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`, "", x.texte));
L.push("", "## Twist", "", recit.twist ?? "", "", "## Question finale", "", recit.cloture, "");
fs.writeFileSync(path.join(out, "script.md"), L.join("\n"));

fs.writeFileSync(path.join(out, "storyboard.md"), fs.readFileSync(path.join(src, "storyboard.md"), "utf8"));

const bio = [pub.bio.join(" "), pub.question, ["#Shorts", ...pub.hashtags].join(" ")].join("\n");
fs.writeFileSync(
  path.join(out, "metadata.md"),
  [
    `# Métadonnées — ${c.nom}`,
    "",
    `- **Titre** (${pub.titre.length}/100 caractères) : ${pub.titre}`,
    `- **Description (BIO à placer sous la vidéo)** : 2 phrases d'accroche, une question, puis #Shorts et 5 hashtags :`,
    "",
    "```",
    bio,
    "```",
    "",
    `- **Hashtags (exactement 5)** : ${pub.hashtags.join(" ")}`,
    `- **Format** : ${s.larg}×${s.haut} (9:16), ${s.fps} i/s, ${s.vcodec} + ${s.acodec} ${s.sr} Hz ${s.canaux === 2 ? "stéréo" : s.canaux + " canal"}, durée ${s.duree.toFixed(2)} s, ${(s.taille / 1e6).toFixed(1)} Mo`,
    "- **Fabrication** : images 3D, musique et bruitages fabriqués en local (Remotion + Three.js, sons synthétisés) ; voix d'homme de synthèse ElevenLabs (« Hugo », voice_id de config/chaine.json). Contenu généré par IA (voix de synthèse, images 3D).",
    "",
  ].join("\n"),
);
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${pub.titre.length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
void sansMd;
console.log(`sortie -> ${out}`);
