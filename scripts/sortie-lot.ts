/**
 * Livraison d'un Short d'un lot (à partir du lot 33) dans output/. Le lot est décrit par scripts/lots/lot<N>.json
 * (numéro de règle, dossier et nom du MP4 de chaque vidéo, phrase de rappel, appel d'abonnement).
 * Dans chaque dossier : la vidéo, script.txt, description.txt, hashtags.txt, scenes.json, sous_titres.srt, publication.txt (titre + BIO),
 * decoupage.md, controles.md, miniature.jpg et miniature_b.jpg (deux variantes, posées par scripts/miniatures/lot<N>_*.py, jamais effacées ici) et src/.
 * À lancer APRÈS `scripts/assembler-videos.ts <id>`. Usage : npx tsx scripts/sortie-lot.ts <id du récit>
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
type Conf = { n: string; dossier: string; fichier: string; lettre: "A" | "B" | "C"; debutTitre: string; rappel: string; motsMin: number; appel?: string; /** « silences » : la recette du 26 décembre (son répété, 110 à 140 mots, vrais silences sans musique), docs/SHORT-MAMIE-TAS-MANGE.md */ recette?: "silences" };
type Lot = { lot: number; regle: number; videos: Record<string, Conf> };
const id = process.argv[2];
const LOT = fs.readdirSync(path.resolve("scripts/lots")).filter((f) => /^lot\d+\.json$/.test(f))
  .map((f) => JSON.parse(fs.readFileSync(path.resolve("scripts/lots", f), "utf8")) as Lot).find((l) => l.videos[id]);
if (!LOT) throw new Error(`Aucun lot ne contient « ${id} » (scripts/lots/lot<N>.json)`);
const CONF = LOT.videos;
const NL = LOT.lot;
const RACINE = path.resolve("output");
const COMMUN = path.join(RACINE, `lot${NL}_commun`);
const conf = CONF[id];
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
if (!/[?…]\s*(»\s*)?$/.test(pub.question)) throw new Error("La BIO doit contenir une question");
if (pub.rappel !== conf.rappel) throw new Error(`Phrase de rappel attendue : « ${conf.rappel} »`);
// La règle en vigueur porte sur la durée (60 à 90 s) ; le nombre de mots n'est qu'un garde-fou (texte vide ou débit intenable). `motsMin` des lots : ancien cahier des charges.
if (min.duree < 60 || min.duree > 90) throw new Error(`Durée hors 60–90 s (${min.duree.toFixed(1)} s)`);
const silences = conf.recette === "silences"; // peu de mots exprès : le garde-fou porte alors sur la fourchette demandée
if (silences ? mots < Math.min(110, conf.motsMin ?? 110) || mots > 140 : mots < min.duree * 1.6 || mots > min.duree * 4) throw new Error(`Débit anormal : ${mots} mots en ${min.duree.toFixed(1)} s`);
const dern = recit.scenes[recit.scenes.length - 1].texte;
if (!dern.trim().endsWith(recit.cloture)) throw new Error("La dernière phrase doit être la question finale");
const regles = fs.readFileSync(path.resolve("histoires/compteur-regles.txt"), "utf8").trim();
// le compteur ne passe au numéro du lot qu'une fois la vidéo B livrée : ici, on exige seulement que la règle précédente l'ait été
if (Number(regles) < LOT.regle - 1) throw new Error(`Le compteur de règles doit valoir au moins ${LOT.regle - 1} (${regles})`);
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

const hab = (recit as unknown as { habillage?: { accroche: { haut: string; regle: string }; lieu: { nom: string; sous_titre: string }; mots_geants: string[] } }).habillage;
const textST = silences
  ? "SOUS-TITRES : incrustés, énormes, UN SEUL MOT à la fois, blanc à contour noir épais, le mot important en jaune, calés mot à mot sur les voix ; à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous_titres.srt."
  : humour
  ? `SOUS-TITRES : incrustés, énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, calés mot à mot sur les voix ; mots-clés en rouge et mots géants (${(hab?.mots_geants ?? []).map((m) => `« ${m} »`).join(", ")}) ; centrés à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. HABILLAGE : bandeau d'accroche « ${hab?.accroche.haut} ${hab?.accroche.regle} », pastille de lieu « ${hab?.lieu.nom} — ${hab?.lieu.sous_titre} ». Fichier séparé : sous_titres.srt.`
  : "SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous_titres.srt.";
fs.mkdirSync(out, { recursive: true });
const mp4 = path.join(out, conf.fichier);
fs.copyFileSync(path.join(src, "final.mp4"), mp4);
fs.copyFileSync(path.resolve("histoires/sorties", id, "sous-titres.srt"), path.join(out, "sous_titres.srt"));
// deux versions sonores (consigne permanente du 26 décembre 2026) : normale pour YouTube, « _SANS_MUSIQUE » pour TikTok et Instagram, image copiée à l'identique
const deuxSons = LOT.lot >= 50;
if (deuxSons) execFileSync("python3", ["scripts/lots/version-sans-musique.py", mp4, path.resolve("histoires/sorties", id, "audio-sans-musique.m4a")], { stdio: "inherit" });
const deuxFichiers = deuxSons ? ["", "FICHIERS :", `- YouTube : ${conf.fichier} (avec notre musique)`, `- TikTok et Instagram : ${conf.fichier.replace(/\.mp4$/, "_SANS_MUSIQUE.mp4")} (voix, bruitages et ambiances ; la musique s'ajoute depuis la bibliothèque de l'application)`] : [];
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
  // les plans ont un nom libre selon le monde : la scène se déduit de l'instant (la coupe tombe un peu avant le premier mot)
  const g = l.match(/^(\S+)\s+([\d.]+) s\s+([\d.]+) s\s+(.*)$/);
  if (g) plans.push({ id: g[1], s: min.scenes.reduce((a, q, i) => (Number(g[2]) >= q.debut - 0.15 ? i : a), 0), debut: Number(g[2]), duree: Number(g[3]), image: g[4].trim() });
}
if (!plans.length) throw new Error("Aucun plan lu");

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
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ...deuxFichiers, ""].join("\n"));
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
    plans: plans.filter((p) => p.s === i).map((p) => ({ id: p.id, debut_s: p.debut, duree_s: p.duree, image: p.image })),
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
fs.writeFileSync(path.join(dsrc, "SOURCES.md"), [`# Sources de « ${pub.titre} »`, "", "Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.", "", "## Monde 3D (décors, personnages, objets, plans caméra, sons)", ...fichiers, "", "## Bruitages originaux (synthèse locale)", ...(sfx.length ? sfx : ["- (aucun générateur dédié)"]), "", "Composants communs, voix et bruitages : voir `output/lot" + NL + "_commun/`.", ""].join("\n"));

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
fs.writeFileSync(path.join(COMMUN, "rendu.sh"), ["#!/usr/bin/env bash", `# Rendu complet du lot ${NL} (par tranches, un seul rendu à la fois), assemblage, livraison et miniatures.`, "cd \"$(dirname \"$0\")/../..\"", `exec scripts/rendu-lot.sh ${NL}`, ""].join("\n"), { mode: 0o755 });
fs.writeFileSync(path.join(COMMUN, "README.md"), [
  `# Lot ${NL} — dossier commun`,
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
  `- Mondes du lot : ${Object.keys(CONF).map((i) => `\`video/histoire/blocs/conte/${lire(i).mise_en_scene}/\``).join(", ")}.`,
  "- `src/audio/synth-marque.ts` + `scripts/gen-musique-marque.ts` : musique de MARQUE originale (version mélancolique pour A et B, rapide pour C), composée localement, au gain 0,40 (0,30 jusqu'au lot 49), coupée 0,8 s juste avant la chute.",
  "- `scripts/histoire.ts` (voix, plans, planches, rendu), `scripts/assembler-videos.ts`, `scripts/sortie-lot.ts`, `scripts/rendu-lot.sh`, `scripts/lots/`, `scripts/miniatures/`.",
  "",
  `Régie (direction artistique, cadrage, scènes) : \`docs/lot${NL}-regie.md\`.`,
  "",
].join("\n"));

for (const f of ["script.txt", "decoupage.md", "description.txt", "publication.txt"]) if (/studio\s+fant[ôo]me/i.test(fs.readFileSync(path.join(out, f), "utf8"))) throw new Error(`Mention interdite dans ${f}`);
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(1)} s, ${taille}, ${ips} i/s, ${codecs}, ${plans.length} plans)`);
