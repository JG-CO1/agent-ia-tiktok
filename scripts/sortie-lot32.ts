/**
 * Livraison du lot 32 (21/12/2026) dans output/ :
 *  - output/video_A_station_ski/VIDEO_A_STATION_SKI_TELESIEGE_9.mp4   (récit ski-telesiege9, n° 70) — BIO : « Règle n°18 de la ville demain sur la chaîne. »
 *  - output/video_B_regle_17/VIDEO_B_REGLE_17.mp4                      (récit regle-parapluie, n° 71) — compteur de règles = 17, appel « Deviens habitant de la ville : abonne-toi. Règle n°18, demain. »
 *  - output/video_C_bruitages_humains/VIDEO_C_BRUITAGES_HUMAINS.mp4    (récit humour-bruitages, n° 72) — compteurs inchangés
 * Dans chaque dossier : la vidéo, script.txt, description.txt, hashtags.txt, scenes.json, sous_titres.srt, publication.txt (titre + BIO),
 * decoupage.md, miniature.jpg (UNE seule, posée par scripts/miniatures/lot32.py, jamais effacée ici) et src/.
 * Dossier commun : output/lot32_commun/ (voix, bruitages, script de rendu, index des composants réutilisables).
 * À lancer APRÈS `scripts/assembler-videos.ts <id>`. Usage : npx tsx scripts/sortie-lot32.ts <ski-telesiege9|regle-parapluie|humour-bruitages>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

type Rep = { qui: string; texte: string };
type Recit = {
  mise_en_scene: string;
  scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>;
  cloture: string;
  twist?: string;
  publication: { titre: string; bio: string[]; question: string; rappel: string; hashtags: string[] };
};
type Conf = { n: string; dossier: string; fichier: string; lettre: "A" | "B" | "C"; debutTitre: string; rappel: string; motsMin: number; appel?: string };
const CONF: Record<string, Conf> = {
  "ski-telesiege9": { n: "70", dossier: "video_A_station_ski", fichier: "VIDEO_A_STATION_SKI_TELESIEGE_9.mp4", lettre: "A", debutTitre: "Dans ", rappel: "Règle n°18 de la ville demain sur la chaîne.", motsMin: 220 },
  "regle-parapluie": { n: "71", dossier: "video_B_regle_17", fichier: "VIDEO_B_REGLE_17.mp4", lettre: "B", debutTitre: "Règle n°17 de la ville : ", rappel: "Règle n°18 demain : abonne-toi pour devenir habitant de la ville.", motsMin: 220, appel: "Deviens habitant de la ville : abonne-toi. Règle n°18, demain." },
  "humour-bruitages": { n: "72", dossier: "video_C_bruitages_humains", fichier: "VIDEO_C_BRUITAGES_HUMAINS.mp4", lettre: "C", debutTitre: "Dans ma ville, chaque objet exige son bruit humain…", rappel: "", motsMin: 200 },
};
const RACINE = path.resolve("output");
const COMMUN = path.join(RACINE, "lot32_commun");
const id = process.argv[2];
const conf = CONF[id];
if (!conf) throw new Error("Usage : tsx scripts/sortie-lot32.ts <ski-telesiege9|regle-parapluie|humour-bruitages>");
const lire = (i: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${i}.json`), "utf8")) as Recit;
const compter = (t: string) => t.replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const sonde = (f: string, q: string) => execFileSync("ffprobe", ["-v", "error", ...q.split(" "), "-of", "csv=p=0", f]).toString().trim();
const duree = (f: string) => Number(sonde(f, "-show_entries format=duration"));
const recit = lire(id);
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = compter(tous);
const src = path.resolve(`videos/video-${conf.n}-${id}`);
const out = path.join(RACINE, conf.dossier);
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
type Min = { duree: number; scenes: Array<{ debut: number; fin: number }>; mots: Array<{ texte: string; debut: number; fin: number; scene: number }>; repliques?: Array<{ debut: number; fin: number; qui: string }> };
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as Min;
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const pub = recit.publication;
const humour = conf.lettre === "C";

// ---- garde-fous éditoriaux
if ([...pub.titre].length > 100) throw new Error(`Titre trop long (${[...pub.titre].length})`);
if (!pub.titre.startsWith(conf.debutTitre)) throw new Error(`Le titre doit commencer par « ${conf.debutTitre} »`);
if (pub.hashtags.length !== 6 || pub.hashtags[0] !== "#Shorts" || new Set(pub.hashtags).size !== 6) throw new Error("#Shorts puis exactement 5 hashtags distincts");
if (pub.bio.length !== 2) throw new Error("Il faut 2 phrases d'accroche");
if (!/\?\s*$/.test(pub.question)) throw new Error("La BIO doit contenir une question");
if (pub.rappel !== conf.rappel) throw new Error(`Phrase de rappel attendue : « ${conf.rappel} »`);
if (mots < conf.motsMin || mots > 270) throw new Error(`Texte hors ${conf.motsMin}–270 mots (${mots})`);
const dern = recit.scenes[recit.scenes.length - 1].texte;
if (!dern.trim().endsWith(recit.cloture)) throw new Error("La dernière phrase doit être la question finale");
const regles = fs.readFileSync(path.resolve("histoires/compteur-regles.txt"), "utf8").trim();
if (regles !== "17") throw new Error(`Le compteur de règles doit valoir 17 (${regles})`);
if (fs.readFileSync(path.resolve("histoires/compteur-humour.txt"), "utf8").trim() !== "6") throw new Error("Le compteur d'humour doit valoir 6");
// accroche : le premier mot est prononcé dans les 3 premières secondes
if (!(min.mots[0].debut < 3)) throw new Error("L'accroche n'arrive pas dans les 3 premières secondes");
let textAppel = "";
if (conf.appel) {
  const i = dern.indexOf(conf.appel);
  if (i < 0 || dern.indexOf(recit.cloture) !== i + conf.appel.length + 1) throw new Error("La phrase d'appel doit précéder immédiatement la question finale");
  const nb = conf.appel.replace(/[.,:?]/g, " ").split(/\s+/).filter(Boolean).length;
  if (nb > 12) throw new Error(`Appel trop long (${nb} mots)`);
  const nrm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const [a0, a1] = conf.appel.split(/\s+/).map(nrm);
  const iA = min.mots.findIndex((m, k) => nrm(m.texte) === a0 && nrm(min.mots[k + 1]?.texte ?? "") === a1);
  if (iA < 0) throw new Error("La phrase d'appel est absente du minutage");
  textAppel = `ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : à partir de ${tc(min.mots[iA].debut)}, calée sur la phrase « ${conf.appel} » (${nb} mots), juste avant la question finale. Un bouton « S'ABONNER » apparaît, un curseur clique, le bouton devient « ABONNÉ », puis un pouce et une cloche s'animent.`;
}

const textST = humour
  ? "SOUS-TITRES : incrustés, énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, calés mot à mot sur les voix ; mots-clés en rouge et mots géants (« STOP », « COURSE », « ESSORAGE ») ; centrés à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. HABILLAGE : bandeau d'accroche « DANS MA VILLE, CHAQUE OBJET EXIGE SON BRUIT HUMAIN… », pastille de lieu « CLIC-SUR-CLAC — ici, chaque objet a sa voix ». Fichier séparé : sous_titres.srt."
  : "SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous_titres.srt.";
fs.mkdirSync(out, { recursive: true });
const mp4 = path.join(out, conf.fichier);
fs.copyFileSync(path.join(src, "final.mp4"), mp4);
fs.copyFileSync(path.resolve("histoires/sorties", id, "sous-titres.srt"), path.join(out, "sous_titres.srt"));
const d = duree(mp4);
if (d < 60 || d > 90) throw new Error(`Durée hors 60–90 s (${d.toFixed(1)})`);
const taille = sonde(mp4, "-select_streams v:0 -show_entries stream=width,height").replace(/,+$/, "").replace(",", "×");
if (taille !== "1080×1920") throw new Error(`Résolution inattendue ${taille}`);
const ips = sonde(mp4, "-select_streams v:0 -show_entries stream=r_frame_rate").replace(/,+$/, "");
if (ips !== "30/1") throw new Error(`Cadence inattendue ${ips}`);
const codecs = `${sonde(mp4, "-select_streams v:0 -show_entries stream=codec_name").replace(/,+$/, "")} + ${sonde(mp4, "-select_streams a:0 -show_entries stream=codec_name").replace(/,+$/, "")}`;
if (codecs !== "h264 + aac") throw new Error(`Codecs inattendus ${codecs}`);

// ---- plans du moteur (titres de plans = découpage technique)
const plansTxt = execFileSync("npx", ["tsx", "scripts/histoire.ts", "plans", id], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const plans: Array<{ id: string; s: number; debut: number; duree: number; image: string }> = [];
for (const l of plansTxt.split("\n")) {
  const g = l.match(/^s(\d+)p(\d+)\s+([\d.]+) s\s+([\d.]+) s\s+(.*)$/);
  if (g) plans.push({ id: `s${g[1]}p${g[2]}`, s: Number(g[1]), debut: Number(g[3]), duree: Number(g[4]), image: g[5].trim() });
}
if (!plans.length) throw new Error("Aucun plan lu");
const off = plans.some((p) => p.s === 0) ? 0 : 1;

// ---- script.txt
const S = [pub.titre, "", `Durée : ${d.toFixed(1)} s · ${humour ? `Dialogues (${Object.keys((recit as unknown as { voix_persos?: object }).voix_persos ?? {}).length} voix)` : "Narration à la 1re personne"} : ${mots} mots · 1080×1920, 30 i/s`, "", `${humour ? "DIALOGUES" : "NARRATION"} — TEXTE INTÉGRAL`, "", tous, "", "SCÈNE PAR SCÈNE (texte exact et minutage réel de la voix)"];
let r = 0;
recit.scenes.forEach((s, i) => {
  S.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s, ${compter(s.texte)} mots)`);
  if (s.repliques && min.repliques) for (const rep of s.repliques) { const m = min.repliques[r++]; S.push(`  [${tc(m.debut)}] ${rep.qui.toUpperCase().replace("HEROS", "HÉROS")} : ${rep.texte}`); }
  else S.push(s.texte);
});
S.push("", humour ? "CHUTE" : "RETOURNEMENT FINAL", "", recit.twist ?? "", "", "QUESTION FINALE", "", recit.cloture, "", textST);
if (textAppel) S.push("", textAppel);
S.push("");
fs.writeFileSync(path.join(out, "script.txt"), S.join("\n"));

// ---- publication (titre + BIO), description, hashtags
const bio = [pub.bio.join(" "), pub.question, ...(pub.rappel ? [pub.rappel] : []), pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
fs.writeFileSync(path.join(out, "description.txt"), [`Titre (${[...pub.titre].length}/100) : ${pub.titre}`, "", "Description TikTok / Shorts :", bio, ""].join("\n"));
fs.writeFileSync(path.join(out, "hashtags.txt"), pub.hashtags.join(" ") + "\n");

// ---- scenes.json : scènes minutées + plans (décor, personnages, action, caméra, lumière, effets, son)
r = 0;
const scenesJson = {
  titre: pub.titre,
  duree_s: Number(d.toFixed(2)),
  format: { largeur: 1080, hauteur: 1920, ips: 30, video: "H.264", audio: "AAC" },
  mots,
  scenes: recit.scenes.map((s, i) => ({
    numero: i + 1,
    titre: s.titre ?? "",
    debut_s: Number(min.scenes[i].debut.toFixed(2)),
    fin_s: Number(min.scenes[i].fin.toFixed(2)),
    texte: s.texte,
    ...(s.repliques && min.repliques ? { repliques: s.repliques.map((rep) => { const m = min.repliques![r++]; return { qui: rep.qui, texte: rep.texte, debut_s: Number(m.debut.toFixed(2)), fin_s: Number(m.fin.toFixed(2)) }; }) } : {}),
    plans: plans.filter((p) => p.s === i + off).map((p) => ({ id: p.id, debut_s: p.debut, duree_s: p.duree, image: p.image })),
  })),
  question_finale: recit.cloture,
  ...(textAppel ? { appel_abonnement: conf.appel } : {}),
};
fs.writeFileSync(path.join(out, "scenes.json"), JSON.stringify(scenesJson, null, 1) + "\n");

// ---- decoupage.md : découpage scène par scène (écrit après revue) + plan par plan du moteur
const decSc = path.resolve("histoires/sorties", id, "decoupage-scenes.md");
if (!fs.existsSync(decSc)) throw new Error(`Découpage scène par scène manquant : ${decSc}`);
fs.writeFileSync(path.join(out, "decoupage.md"), [fs.readFileSync(decSc, "utf8").trim(), "", "## Surcouches communes", "", textST, ...(textAppel ? ["", textAppel] : []), "", "---", "", fs.readFileSync(path.join(src, "storyboard.md"), "utf8").trim().replace(/^# /, "## Annexe — "), ""].join("\n"));

const ctrl = path.resolve("histoires/sorties", id, "controles.md");
if (fs.existsSync(ctrl)) fs.copyFileSync(ctrl, path.join(out, "controles.md"));

// ---- src/
const dsrc = path.join(out, "src");
fs.mkdirSync(dsrc, { recursive: true });
fs.copyFileSync(path.resolve("histoires/recits", `${id}.json`), path.join(dsrc, "recit.json"));
for (const f of ["minutage.json", "sous-titres.json"]) fs.copyFileSync(path.resolve("histoires/sorties", id, f), path.join(dsrc, f));
const monde = `video/histoire/blocs/conte/${recit.mise_en_scene}`;
const fichiers = fs.readdirSync(path.resolve(monde)).sort().map((f) => `- \`${monde}/${f}\``);
const sfx = [`src/audio/synth-${recit.mise_en_scene}.ts`, `scripts/gen-sfx-${recit.mise_en_scene}.ts`].filter((f) => fs.existsSync(path.resolve(f))).map((f) => `- \`${f}\``);
fs.writeFileSync(path.join(dsrc, "SOURCES.md"), [`# Sources de « ${pub.titre} »`, "", "Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.", "", "## Monde 3D (décors, personnages, objets, plans caméra, sons)", ...fichiers, "", "## Bruitages originaux (synthèse locale)", ...(sfx.length ? sfx : ["- (aucun générateur dédié)"]), "", "Composants communs, voix et bruitages : voir `output/lot32_commun/`.", ""].join("\n"));

// ---- dossier commun : voix, bruitages, script de rendu, index des composants
const audio = path.join(COMMUN, "audio");
fs.mkdirSync(path.join(audio, "sfx"), { recursive: true });
const voix = path.join(src, "audio", "voix-narration.mp3");
if (fs.existsSync(voix)) fs.copyFileSync(voix, path.join(audio, `voix_${conf.lettre}_${id}.mp3`));
const sfxDir = path.resolve("video/public/sfx", recit.mise_en_scene);
if (fs.existsSync(sfxDir)) {
  fs.mkdirSync(path.join(audio, "sfx", recit.mise_en_scene), { recursive: true });
  for (const f of fs.readdirSync(sfxDir)) fs.copyFileSync(path.join(sfxDir, f), path.join(audio, "sfx", recit.mise_en_scene, f));
}
const rendu = ["#!/usr/bin/env bash", "# Rendu complet du lot 32 (un seul rendu à la fois, concurrence 1), puis assemblage et livraison dans output/.", "set -euo pipefail", "cd \"$(dirname \"$0\")/../..\"", ...Object.keys(CONF).flatMap((i) => [`flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ${i}`, `npx tsx scripts/assembler-videos.ts ${i}`, `npx tsx scripts/sortie-lot32.ts ${i}`]), "python3 scripts/miniatures/lot32.py", ""];
// rendu.sh écrit à la main (méthode par tranches réellement utilisée) : ne pas l'écraser par la version simple
const renduSh = path.join(COMMUN, "rendu.sh");
if (!(fs.existsSync(renduSh) && fs.readFileSync(renduSh, "utf8").includes("rendre()"))) fs.writeFileSync(renduSh, rendu.join("\n"), { mode: 0o755 });
fs.writeFileSync(path.join(COMMUN, "README.md"), [
  "# Lot 32 — dossier commun",
  "",
  "Tout est produit en local (Remotion + Three.js en mode « cinéma », FFmpeg). Seules les voix viennent d'ElevenLabs (une voix distincte par personnage ; chaque personnage féminin a une voix féminine ElevenLabs). Aucun générateur vidéo, aucune image ni son externe, aucun logo, aucun élément Roblox / FiveM / GTA.",
  "",
  "## Contenu",
  "- `audio/voix_*.mp3` : pistes de voix de chaque vidéo (ElevenLabs).",
  "- `audio/sfx/<monde>/*.wav` : bruitages originaux synthétisés en local (générateurs `src/audio/synth-<monde>.ts`).",
  "- `rendu.sh` : commandes de rendu, d'assemblage et de livraison, dans l'ordre.",
  "- `production_report.md` : rapport de production du lot (contrôles, corrections, limites) ; `scripts_complets.md` : les trois scripts complets.",
  "",
  "## Composants réutilisables (dans le dépôt)",
  "- `video/histoire/Blocs.tsx` : composition verticale 1080×1920, sous-titres mot à mot, animation d'abonnement.",
  "- `video/histoire/Habillage.tsx` : habillage 2D (bandeau d'accroche, pastille de lieu, compteur, mots géants).",
  "- `video/histoire/blocs/cinema.tsx` : rendu cinéma (lumières à ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage).",
  "- `video/histoire/blocs/avatar.tsx`, `video/histoire/blocs/geo.ts`, `video/histoire/blocs/textures.ts` : personnages cubiques, géométrie et visages expressifs.",
  "- `video/histoire/blocs/conte/{lib.tsx,cam.ts,poses.ts,sonslib.ts,numbers.ts,marque.ts}` : socle des mondes (caméra, poses, sons, musique de marque).",
  "- Mondes du lot : `video/histoire/blocs/conte/telesiege/`, `parapluie/`, `bruitages/`.",
  "- `src/audio/synth-marque.ts` + `scripts/gen-musique-marque.ts` : musique de MARQUE originale (version mélancolique pour A et B, rapide pour C), composée localement, au gain 0,30.",
  "- `scripts/histoire.ts` (voix, plans, planches, rendu), `scripts/assembler-videos.ts`, `scripts/sortie-lot32.ts`, `scripts/miniatures/lot32.py`.",
  "",
  "Régie (direction artistique, cadrage, scènes) : `docs/lot32-regie.md`.",
  "",
].join("\n"));

for (const f of ["script.txt", "decoupage.md", "description.txt", "publication.txt"]) if (/studio\s+fant[ôo]me/i.test(fs.readFileSync(path.join(out, f), "utf8"))) throw new Error(`Mention interdite dans ${f}`);
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(1)} s, ${taille}, ${ips} i/s, ${codecs}, ${plans.length} plans)`);
