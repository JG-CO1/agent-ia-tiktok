/**
 * Compose les dossiers de sortie du lot 21 (vendredi 11 déc. 2026) dans `videos_decembre_2026/` :
 *  - A : video_A_cinema/        (récit cinema-ecran, n° 41) — annonce la règle n°9 dans sa BIO
 *  - B : video_B_regle_8/       (récit regle-nuages, n° 42) — compteur de règles = 8, appel « Pas abonné ? … »
 *  - C : video_C_radar_pieton/  (récit humour-radar, n° 43) — compteur d'humour = 5, ne touche pas au compteur de règles
 * Contenu d'un dossier : render.mp4, script.md, scenes.md, description.txt, publication.txt, prompts_visuels.md, sous-titres.srt,
 * src/ (récit, minutage, sous-titres, SOURCES.md), audio/ (voix, bruitages), README.md (+ miniature.jpg posée par
 * scripts/miniatures/lot21_*.py, jamais effacée). Le README.md racine est refait à chaque appel avec ce qui existe.
 * À lancer APRÈS `scripts/assembler-videos.ts <id>`. Usage : npx tsx scripts/sortie-lot21.ts <cinema-ecran|regle-nuages|humour-radar>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

type Rep = { qui: string; texte: string; pause_avant?: number };
type Recit = {
  titre: string;
  mise_en_scene: string;
  scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>;
  cloture: string;
  twist?: string;
  publication: { titre: string; bio: string[]; question: string; rappel: string; hashtags: string[] };
};
type Conf = { n: string; dossier: string; lettre: "A" | "B" | "C"; debutTitre: string; rappel: string; motsMin: number; appel?: string; section: string };
const CONF: Record<string, Conf> = {
  "cinema-ecran": { n: "41", dossier: "video_A_cinema", lettre: "A", debutTitre: "Dans ", rappel: "Règle n°9 de la ville demain sur la chaîne.", motsMin: 220, section: "## A — " },
  "regle-nuages": { n: "42", dossier: "video_B_regle_8", lettre: "B", debutTitre: "Règle n°8 de la ville : ", rappel: "Règle n°9 demain : abonne-toi pour devenir habitant de la ville.", motsMin: 220, appel: "Pas abonné ? La ville t'efface. Règle n°9, demain.", section: "## B — " },
  "humour-radar": { n: "43", dossier: "video_C_radar_pieton", lettre: "C", debutTitre: "LE RADAR PIÉTON", rappel: "", motsMin: 200, section: "## C — " },
};
const RACINE = path.resolve("videos_decembre_2026");
const id = process.argv[2];
const conf = CONF[id];
if (!conf) throw new Error("Usage : tsx scripts/sortie-lot21.ts <cinema-ecran|regle-nuages|humour-radar>");
const lire = (i: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${i}.json`), "utf8")) as Recit;
const compter = (t: string) => t.replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const duree = (f: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const recit = lire(id);
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = compter(tous);
const src = path.resolve(`videos/video-${conf.n}-${id}`);
const out = path.join(RACINE, conf.dossier);
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
type Min = { duree: number; scenes: Array<{ debut: number; fin: number }>; mots: Array<{ texte: string; debut: number; fin: number }>; repliques?: Array<{ debut: number; fin: number; qui: string }> };
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as Min;
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const pub = recit.publication;
const humour = conf.lettre === "C";

// ---- garde-fous éditoriaux
if ([...pub.titre].length > 100) throw new Error(`Titre trop long (${[...pub.titre].length})`);
if (!pub.titre.startsWith(conf.debutTitre)) throw new Error(`Le titre doit commencer par « ${conf.debutTitre} »`);
if (pub.hashtags.length !== 5 || pub.hashtags[0] !== "#Shorts" || new Set(pub.hashtags).size !== 5) throw new Error("Exactement 5 hashtags distincts, #Shorts en premier");
if (pub.bio.length !== 2) throw new Error("Il faut 2 phrases d'accroche");
if (!/\?\s*$/.test(pub.question)) throw new Error("La BIO doit contenir une question");
if (pub.rappel !== conf.rappel) throw new Error(`Phrase de rappel attendue : « ${conf.rappel} »`);
if (mots < conf.motsMin || mots > 270) throw new Error(`Texte hors ${conf.motsMin}–270 mots (${mots})`);
const dern = recit.scenes[recit.scenes.length - 1].texte;
if (!/\?\s*$/.test(dern)) throw new Error("La dernière phrase doit être la question finale");
const regles = fs.readFileSync(path.resolve("histoires/compteur-regles.txt"), "utf8").trim();
if (regles !== "8") throw new Error(`Le compteur de règles doit valoir 8 (${regles})`);
let textAppel = "";
if (conf.appel) {
  const i = dern.indexOf(conf.appel);
  if (i < 0 || dern.indexOf(recit.cloture) !== i + conf.appel.length + 1) throw new Error("La phrase d'appel doit précéder immédiatement la question finale");
  const nb = conf.appel.replace(/[.,:?]/g, " ").split(/\s+/).filter(Boolean).length;
  if (nb > 12) throw new Error(`Appel trop long (${nb} mots)`);
  const nrm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const iA = min.mots.findIndex((m, j) => j > 0 && nrm(m.texte) === "abonne" && nrm(min.mots[j - 1].texte) === "pas") - 1;
  if (iA < 0) throw new Error("La phrase « Pas abonné ? » est absente du minutage");
  textAppel = `ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : à partir de ${tc(min.mots[iA].debut)}, calée sur la phrase « ${conf.appel} » (${nb} mots), juste avant la question finale. Un bouton « S'ABONNER » apparaît, un curseur clique, le bouton devient « ABONNÉ », puis un pouce et une cloche s'animent.`;
}
if (humour && fs.readFileSync(path.resolve("histoires/compteur-humour.txt"), "utf8").trim() !== "5") throw new Error("Le compteur d'humour doit valoir 5");

const textST = "SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais (mots importants en jaune ou en rouge), centrés à 73 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts / Reels. Fichier séparé : sous-titres.srt.";
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "render.mp4"));
fs.copyFileSync(path.resolve("histoires/sorties", id, "sous-titres.srt"), path.join(out, "sous-titres.srt"));
const d = duree(path.join(out, "render.mp4"));
if (d < 60 || d > 90) throw new Error(`Durée hors 60–90 s (${d.toFixed(1)})`);

// ---- script.md
const S = [`# ${pub.titre}`, "", `Durée : ${d.toFixed(1)} s · ${humour ? "Dialogues" : "Narration (1re personne)"} : ${mots} mots · 1080×1920, 30 i/s`, "", `## ${humour ? "Dialogues" : "Narration"} — texte intégral`, "", tous, "", "## Scène par scène (texte exact et minutage réel de la voix)"];
let r = 0;
recit.scenes.forEach((s, i) => {
  S.push("", `### Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`, "");
  if (s.repliques && min.repliques) for (const rep of s.repliques) { const m = min.repliques[r++]; S.push(`- [${tc(m.debut)}] **${rep.qui.toUpperCase()}** : ${rep.texte}`); }
  else S.push(s.texte);
});
S.push("", humour ? "## Chute" : "## Retournement", "", recit.twist ?? "", "", "## Question finale", "", recit.cloture, "", "## Sous-titres", "", textST);
if (textAppel) S.push("", "## Appel d'abonnement", "", textAppel);
S.push("");
fs.writeFileSync(path.join(out, "script.md"), S.join("\n"));

// ---- scenes.md : découpage plan par plan produit par le moteur (décor, personnages, actions, caméra, lumière, effets, sous-titres, sons)
fs.writeFileSync(path.join(out, "scenes.md"), fs.readFileSync(path.join(src, "storyboard.md"), "utf8").trim() + "\n\n## Surcouches communes\n\n" + textST + (textAppel ? "\n\n" + textAppel : "") + "\n");

// ---- description / publication
const bio = [pub.bio.join(" "), pub.question, ...(pub.rappel ? [pub.rappel] : []), pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
fs.writeFileSync(path.join(out, "description.txt"), [`Titre : ${pub.titre}`, "", "Description (TikTok, YouTube Shorts, Reels) :", bio, "", `Hashtags (5) : ${pub.hashtags.join(" ")}`, ""].join("\n"));

// ---- prompts_visuels.md : direction artistique de la régie (texte de la section de la vidéo)
const regie = fs.readFileSync(path.resolve("docs/lot21-regie.md"), "utf8");
const a = regie.indexOf(conf.section);
const b = regie.indexOf("\n## ", a + 5);
const cine = regie.slice(regie.indexOf("## Mode « cinéma »"), regie.indexOf("\n## ", regie.indexOf("## Mode « cinéma »") + 5));
fs.writeFileSync(path.join(out, "prompts_visuels.md"), [`# Direction visuelle — ${pub.titre}`, "", "Univers 100 % original en blocs 3D (Three.js via Remotion), construit par programmation : aucun générateur vidéo, aucune image ni modèle externe, aucun élément Roblox / FiveM / GTA, aucun logo ni marque.", "", regie.slice(a, b).trim(), "", cine.trim(), ""].join("\n"));

// ---- src/ et audio/
const dsrc = path.join(out, "src");
fs.mkdirSync(dsrc, { recursive: true });
fs.copyFileSync(path.resolve("histoires/recits", `${id}.json`), path.join(dsrc, "recit.json"));
for (const f of ["minutage.json", "sous-titres.json"]) fs.copyFileSync(path.resolve("histoires/sorties", id, f), path.join(dsrc, f));
const monde = `video/histoire/blocs/conte/${recit.mise_en_scene}`;
const fichiers = fs.readdirSync(path.resolve(monde)).sort().map((f) => `- \`${monde}/${f}\``);
const sfx = [`src/audio/synth-${recit.mise_en_scene}.ts`, `scripts/gen-sfx-${recit.mise_en_scene}.ts`].filter((f) => fs.existsSync(path.resolve(f))).map((f) => `- \`${f}\``);
fs.writeFileSync(path.join(dsrc, "SOURCES.md"), [`# Sources de « ${pub.titre} »`, "", "Le code n'est pas dupliqué ici : il vit dans le moteur commun du dépôt. Ce dossier garde le récit, le minutage réel de la voix et les sous-titres.", "", "## Monde 3D (décors, personnages, objets, plans caméra, sons)", ...fichiers, "", "## Bruitages originaux (synthèse locale)", ...(sfx.length ? sfx : ["- (aucun générateur dédié)"]), "", "## Moteur commun", "- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)", "- `video/histoire/blocs/cinema.tsx` (mode de rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)", "- `video/histoire/blocs/avatar.tsx` (personnages en blocs)", "- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)", "- `scripts/histoire.ts` (voix, minutage, planches, rendu), `scripts/assembler-videos.ts` (assemblage), `scripts/sortie-lot21.ts` (ce dossier)", ""].join("\n"));
const daud = path.join(out, "audio");
fs.rmSync(daud, { recursive: true, force: true });
fs.cpSync(path.join(src, "audio"), daud, { recursive: true });

for (const f of ["script.md", "scenes.md", "description.txt", "publication.txt", "prompts_visuels.md"]) if (/studio\s+fant[ôo]me/i.test(fs.readFileSync(path.join(out, f), "utf8"))) throw new Error(`Mention interdite dans ${f}`);

// ---- README du dossier
const controles = path.resolve("histoires/sorties", id, "controles.md"); // écrit à la main après le contrôle qualité réel
const ligneCompteur = conf.lettre === "B"
  ? `Règle n°8 de la ville : \`histoires/compteur-regles.txt\` = 8 (la prochaine sera la n°9). La phrase d'appel (« ${conf.appel} ») précède la question finale, qui reste la dernière phrase.`
  : conf.lettre === "A"
    ? "Histoire complète (pas une règle numérotée) ; sa BIO annonce la règle n°9 de la ville. Elle ne touche à aucun compteur."
    : "Sketch humoristique n°5 : `histoires/compteur-humour.txt` = 5 ; le compteur de règles n'est pas touché.";
fs.writeFileSync(path.join(out, "README.md"), [
  `# ${conf.dossier} — ${pub.titre}`, "",
  `Durée : ${d.toFixed(1)} s · ${mots} mots · 1080×1920 (9:16), 30 i/s, H.264 + AAC · rendu 3D « cinéma » (Remotion + Three.js), voix ElevenLabs${humour ? " (3 personnages)" : " (narrateur masculin)"}, musique de fond « Numbers » (composition locale${humour ? ", très discrète sous les voix" : ""}), bruitages synthétisés.`,
  ligneCompteur, "",
  "Fichiers : `render.mp4` (vidéo finale), `script.md`, `scenes.md` (découpage plan par plan), `description.txt`, `publication.txt` (titre + BIO), `prompts_visuels.md`, `sous-titres.srt`, `miniature.jpg`, `src/`, `audio/`.", "",
  "## Contrôles", "", fs.existsSync(controles) ? fs.readFileSync(controles, "utf8").trim() : "(contrôle qualité non encore consigné)", "",
  "## Reproduire", "", "```bash", `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix ${id}`, `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ${id}`, `npx tsx scripts/assembler-videos.ts ${id}`, `npx tsx scripts/sortie-lot21.ts ${id}`, "```", "",
  "Rien n'est publié par ce dossier (aucune publication simulée).", "",
].join("\n"));

// ---- README racine (avec ce qui existe)
const R = ["# Vidéos de décembre 2026 — lot 21 (vendredi 11 déc.)", "", "Trois Shorts verticaux 1080×1920, 30 i/s, H.264 + AAC, 60 à 90 s, fabriqués 100 % en local (Remotion, Three.js, FFmpeg ; voix ElevenLabs). Rien n'est publié par ce dossier.", ""];
for (const [i, c] of Object.entries(CONF)) {
  const rc = lire(i);
  const mp4 = path.join(RACINE, c.dossier, "render.mp4");
  const fait = fs.existsSync(mp4);
  R.push(`## Vidéo ${c.lettre} — ${rc.publication.titre}`, "", `- Dossier : \`${c.dossier}/\` · ${fait ? `durée ${duree(mp4).toFixed(1)} s` : "pas encore rendue"} · ${compter(rc.scenes.map((s) => s.texte).join(" "))} mots`, `- Relancer le rendu :`, "", "```bash", `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ${i}`, `npx tsx scripts/assembler-videos.ts ${i}`, `npx tsx scripts/sortie-lot21.ts ${i}`, "```", "");
}
R.push("Voix (à refaire seulement si le texte change) : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix <id>`. Un seul rendu à la fois (concurrence 1, sous `flock`). Régie : `docs/lot21-regie.md`.", "");
fs.writeFileSync(path.join(RACINE, "README.md"), R.join("\n"));
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(1)} s)`);
