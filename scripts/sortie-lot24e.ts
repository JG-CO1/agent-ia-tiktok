/**
 * Livraison de la VIDEO E du lot 24 — sketch « L'homme poire » / « Dans cette ville, dire POIRE est obligatoire » (récit humour-homme-poire,
 * n° 48), deuxième sketch fait avec la recette `histoires/style-montage-inspiration.md`. Tout va dans `videos/lot24/VIDEO_E_HOMME_POIRE/` :
 *   VIDEO_E_HOMME_POIRE.mp4, script.txt, publication.txt (titre ≤ 100 caractères + BIO + 5 hashtags), titre_description.txt, hashtags.txt,
 *   decoupage.md, sous-titres.srt, planche_contact.jpg (24 images de la vidéo livrée), src/ (récit, minutage, SOURCES.md), README.md.
 * THUMBNAIL.jpg et miniature.jpg sont posées par `python3 scripts/miniatures/lot24_poirville.py` (jamais effacées ici). Compteurs non touchés.
 * À lancer APRÈS `npx tsx scripts/assembler-videos.ts humour-homme-poire`. Usage : npx tsx scripts/sortie-lot24e.ts
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const id = "humour-homme-poire";
const OUT = path.resolve("videos/lot24/VIDEO_E_HOMME_POIRE");
const MP4 = path.join(OUT, "VIDEO_E_HOMME_POIRE.mp4");
const SRC = path.resolve(`videos/video-48-${id}`);
type Rep = { qui: string; texte: string; fond?: boolean };
type Recit = { scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>; cloture: string; twist?: string; mise_en_scene: string; publication: { titre: string; bio: string[]; question: string; hashtags: string[] } };
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
type Min = { duree: number; scenes: Array<{ debut: number; fin: number }>; repliques?: Array<{ debut: number; fin: number; qui: string }> };
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as Min;
const compter = (t: string) => t.replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const sonde = (f: string, q: string) => execFileSync("ffprobe", ["-v", "error", ...q.split(" "), "-of", "csv=p=0", f]).toString().trim().replace(/,+$/, "");
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const pub = recit.publication;
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = compter(tous);

// ---- garde-fous
if ([...pub.titre].length > 100) throw new Error(`Titre trop long (${[...pub.titre].length})`);
if (pub.hashtags.length !== 5 || !pub.hashtags.includes("#Shorts") || new Set(pub.hashtags).size !== 5) throw new Error("Exactement 5 hashtags distincts, dont #Shorts");
if (pub.bio.length !== 2 || !/\?/.test(pub.question)) throw new Error("BIO : 2 phrases d'accroche + une question");
if (mots < 200 || mots > 270) throw new Error(`Texte hors 200–270 mots (${mots})`);
if (!recit.scenes[recit.scenes.length - 1].texte.trim().endsWith(recit.cloture)) throw new Error("La dernière phrase doit être la question finale");
if (!fs.existsSync(path.join(SRC, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
fs.mkdirSync(OUT, { recursive: true });
fs.copyFileSync(path.join(SRC, "final.mp4"), MP4);
const d = Number(sonde(MP4, "-show_entries format=duration"));
if (d < 60 || d > 90) throw new Error(`Durée hors 60–90 s (${d.toFixed(1)})`);
const taille = sonde(MP4, "-select_streams v:0 -show_entries stream=width,height").replace(",", "×");
const ips = sonde(MP4, "-select_streams v:0 -show_entries stream=r_frame_rate");
const codecs = [sonde(MP4, "-select_streams v:0 -show_entries stream=codec_name"), sonde(MP4, "-select_streams a:0 -show_entries stream=codec_name")].join("+");
if (taille !== "1080×1920" || ips !== "30/1" || codecs !== "h264+aac") throw new Error(`Format inattendu ${taille} ${ips} ${codecs}`);
fs.copyFileSync(path.resolve("histoires/sorties", id, "sous-titres.srt"), path.join(OUT, "sous-titres.srt"));

// ---- planche contact : 24 images de la vidéo livrée (6 × 4), horodatées
const tmp = fs.mkdtempSync(path.join(path.resolve("histoires/sorties", id), "planche-"));
const N = 24;
for (let i = 0; i < N; i++) {
  const t = 0.3 + ((d - 0.6) * i) / (N - 1);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", t.toFixed(2), "-i", MP4, "-frames:v", "1", "-vf", `scale=270:480,drawtext=text='${tc(t).replace(":", "\\:")}':x=8:y=8:fontsize=24:fontcolor=yellow:box=1:boxcolor=black@0.7`, path.join(tmp, `p${String(i).padStart(2, "0")}.png`)]);
}
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(tmp, "p%02d.png"), "-vf", "tile=6x4:padding=6:color=white", "-q:v", "3", path.join(OUT, "planche_contact.jpg")]);
fs.rmSync(tmp, { recursive: true, force: true });

// ---- script.txt
const S = [pub.titre, "", `Durée : ${d.toFixed(1)} s · Sketch humour, narrateur à la 1re personne + dialogues : ${mots} mots · 1080×1920, 30 i/s`, `Recette de montage : histoires/style-montage-inspiration.md`, "", "TEXTE INTÉGRAL", "", tous, "", "SCÈNE PAR SCÈNE (texte exact et minutage réel de la voix)"];
let r = 0;
recit.scenes.forEach((s, i) => {
  S.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s, ${compter(s.texte)} mots)`);
  for (const rep of s.repliques ?? []) { const m = min.repliques?.[r++]; if (!rep.fond) S.push(`  [${m ? tc(m.debut) : "?"}] ${rep.qui === "moi" ? "LE HÉROS (narrateur)" : rep.qui.toUpperCase().replace(/\d$/, "")} : ${rep.texte}`); }
});
S.push("", "CHUTE", "", recit.twist ?? "", "", "QUESTION FINALE", "", recit.cloture, "");
fs.writeFileSync(path.join(OUT, "script.txt"), S.join("\n"));

// ---- publication
const bio = [...pub.bio, pub.question, pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(OUT, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
fs.writeFileSync(path.join(OUT, "titre_description.txt"), [`Titre (${[...pub.titre].length}/100) : ${pub.titre}`, "", "Description courte :", pub.bio.join(" "), "", `Question finale : ${recit.cloture}`, ""].join("\n"));
fs.writeFileSync(path.join(OUT, "hashtags.txt"), pub.hashtags.join(" ") + "\n");

// ---- découpage (écrit après revue) + plan par plan du moteur
const decSc = path.resolve("histoires/sorties", id, "decoupage-scenes.md");
if (!fs.existsSync(decSc)) throw new Error(`Découpage scène par scène manquant : ${decSc}`);
fs.writeFileSync(path.join(OUT, "decoupage.md"), [fs.readFileSync(decSc, "utf8").trim(), "", "---", "", fs.readFileSync(path.join(SRC, "storyboard.md"), "utf8").trim().replace(/^# /, "## Annexe — "), ""].join("\n"));

// ---- src/
const dsrc = path.join(OUT, "src");
fs.mkdirSync(dsrc, { recursive: true });
fs.copyFileSync(path.resolve("histoires/recits", `${id}.json`), path.join(dsrc, "recit.json"));
for (const f of ["minutage.json", "sous-titres.json"]) fs.copyFileSync(path.resolve("histoires/sorties", id, f), path.join(dsrc, f));
const monde = `video/histoire/blocs/conte/${recit.mise_en_scene}`;
const fichiers = fs.readdirSync(path.resolve(monde)).sort().map((f) => `- \`${monde}/${f}\``);
const sfx = [`src/audio/synth-${recit.mise_en_scene}.ts`].filter((f) => fs.existsSync(path.resolve(f))).map((f) => `- \`${f}\``);
fs.writeFileSync(path.join(dsrc, "SOURCES.md"), [`# Sources de « ${pub.titre} »`, "", "## Monde 3D (décors, personnages, objets, plans caméra, sons)", ...fichiers, "", "## Bruitages originaux (synthèse locale)", ...(sfx.length ? sfx : ["- (aucun générateur dédié)"]), "", "## Moteur commun", "- `video/histoire/Habillage.tsx` (habillage « ville à règle » : bandeau d'accroche, pastille de lieu, calendrier JOUR N, sous-titres jaunes par groupes avec mots géants, billets / confettis / pluie de poires, zoom punch)", "- `video/histoire/Blocs.tsx` (composition verticale), `video/histoire/blocs/cinema.tsx` (rendu cinéma), `video/histoire/blocs/avatar.tsx` (personnages en blocs)", "- `src/audio/synth-numbers.ts` (musique « Numbers », composition locale)", "- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot24e.ts`", ""].join("\n"));

// ---- README
const ctrl = path.resolve("histoires/sorties", id, "controles.md");
fs.writeFileSync(path.join(OUT, "README.md"), [
  "# Lot 24 — VIDEO E : « L'homme poire » (Dans cette ville, dire POIRE est obligatoire)", "",
  `Sketch humour vertical 1080×1920, 30 i/s, H.264 + AAC, ${d.toFixed(1)} s, ${mots} mots, fabriqué 100 % en local (Remotion + Three.js en mode « cinéma », FFmpeg ; voix ElevenLabs ; musique « Numbers » composée localement, très discrète ; bruitages synthétisés). Concept, ville (Poirville), personnages et gags originaux ; personnages en blocs originaux ; aucun logo, rien de Roblox, FiveM, GTA ou LEGO. Rien n'est publié par ce dossier.`, "",
  "**Règle d'honneur** : la blague vise l'obsession du maire et la bureaucratie, jamais le physique. Aucun personnage n'est moqué pour son poids ou sa silhouette ; personne n'a une silhouette « en poire » ; ton complice.", "",
  "Recette de montage suivie : `histoires/style-montage-inspiration.md`.", "",
  "## Fichiers", "", "```", "VIDEO_E_HOMME_POIRE/", "├── VIDEO_E_HOMME_POIRE.mp4", "├── THUMBNAIL.jpg          (1080×1920, < 2 Mo) · miniature.jpg (même image)", "├── script.txt             (texte intégral + répliques minutées)", "├── publication.txt        (titre ≤ 100 caractères + BIO + 5 hashtags)", "├── titre_description.txt  · hashtags.txt", "├── decoupage.md           (19 scènes + annexe plan par plan)", "├── planche_contact.jpg    (24 images de la vidéo livrée)", "├── sous-titres.srt", "└── src/                   (récit, minutage réel, sous-titres, SOURCES.md)", "```", "",
  "## Où est le code (correspondance avec l'architecture demandée)", "",
  "Le dépôt a déjà son moteur ; la vidéo l'utilise au lieu de créer un projet Remotion à part :", "",
  "| Demandé | Dans ce dépôt |", "|---|---|",
  "| `src/scenes/` (19 scènes) | `histoires/recits/humour-homme-poire.json` (texte, répliques, voix) + `video/histoire/blocs/conte/poirville/histoire.ts` (actions calées sur la voix) |",
  "| décors, personnages, objets 3D | `video/histoire/blocs/conte/poirville/` (`toile.ts`, `persos.ts`, `monde.ts`, `Decor.tsx`, `poses.ts`) |",
  "| caméra, plans, zooms | `video/histoire/blocs/conte/poirville/plans.ts` + zoom punch de `video/histoire/Habillage.tsx` |",
  "| sous-titres, bandeau, calendrier, effets 2D | `video/histoire/Habillage.tsx` (rendu dans `video/histoire/Blocs.tsx`) |",
  "| voix | `scripts/voix-multi.ts` (ElevenLabs, une voix par personnage) → `histoires/sorties/humour-homme-poire/` |",
  "| bruitages, musique | `src/audio/synth-poirville.ts`, `scripts/gen-sfx-poirville.ts`, `video/histoire/blocs/conte/poirville/sons.ts`, `video/histoire/blocs/conte/numbers.ts` |",
  "| rendu, assemblage, livraison | `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot24e.ts`, `scripts/miniatures/lot24_poirville.py` |", "",
  "## Refaire la vidéo", "", "```bash",
  "ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-homme-poire   # seulement si le texte change",
  "npx tsx scripts/gen-sfx-poirville.ts   # seulement si les bruitages changent",
  "flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-homme-poire",
  "npx tsx scripts/assembler-videos.ts humour-homme-poire", "npx tsx scripts/sortie-lot24e.ts", "python3 scripts/miniatures/lot24_poirville.py", "```", "",
  fs.existsSync(ctrl) ? fs.readFileSync(ctrl, "utf8").trim() : "(contrôle qualité non encore consigné)", "",
].join("\n"));
for (const f of ["script.txt", "decoupage.md", "titre_description.txt", "publication.txt", "README.md"]) if (/studio\s+fant[ôo]me/i.test(fs.readFileSync(path.join(OUT, f), "utf8"))) throw new Error(`Mention interdite dans ${f}`);
console.log(`sortie -> ${OUT} (${mots} mots, ${d.toFixed(1)} s, ${taille}, ${ips}, ${codecs})`);
