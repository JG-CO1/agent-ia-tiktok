/**
 * Compose le dossier de livraison de la vidéo extra « Bakoutoubo » (lot 20) : videos/lot20/VIDEO_BAKOUTOUBO/
 *   video_finale.mp4               version avec le SON ORIGINAL fourni (récit dérivé humour-bakoutoubo-son)
 *   video_finale_voix_synthese.mp4 version où la voix de synthèse dit le mot (récit humour-bakoutoubo)
 *   script.txt · storyboard.txt · sous-titres.srt (+ sous-titres_voix_synthese.srt) · publication.txt · timecodes-bakoutoubo.txt · README.md
 *   (+ miniature.jpg posée par scripts/miniatures/lot20_bakoutoubo.py, jamais effacée)
 * À lancer APRÈS `scripts/assembler-videos.ts humour-bakoutoubo` et/ou `… humour-bakoutoubo-son` : il livre ce qui existe.
 * Ne touche à aucun compteur (vidéo hors série). Usage : npx tsx scripts/sortie-bakoutoubo.ts
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { balisesSon, occurrencesMot } from "../video/histoire/blocs/son-original";
import type { Minutage, RecitBlocs } from "../video/histoire/blocs/decoupage";

type Rep = { qui: string; texte: string; fond?: boolean; son?: number | boolean };
type Recit = RecitBlocs & {
  scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>;
  twist?: string;
  publication: { titre: string; bio: string[]; question: string; rappel?: string; hashtags: string[] };
  son_original: { base: string; mot: string; volume?: number; fond?: number; occurrences?: string; creneau?: number; avance?: number };
};
type Min = Minutage & { repliques?: Array<{ debut: number; fin: number; qui: string; mot0: number; mot1: number }> };

const BASE = "humour-bakoutoubo";
const VAR = `${BASE}-son`;
const out = path.resolve("videos/lot20/VIDEO_BAKOUTOUBO");
const lireRecit = (id: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const lireMin = (id: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as Min;
const duree = (f: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");
const compter = (t: string) => t.replace(/[«»:;?!…]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

const recit = lireRecit(BASE);
const pub = recit.publication;
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = compter(tous);

// ---- garde-fous éditoriaux
if ([...pub.titre].length > 100) throw new Error(`Titre trop long (${[...pub.titre].length})`);
if (pub.bio.length !== 2) throw new Error("Il faut 2 phrases d'accroche");
if (!/\?\s*$/.test(pub.question)) throw new Error("La BIO doit contenir une question");
if (pub.hashtags.length !== 5 || pub.hashtags[0] !== "#Shorts" || new Set(pub.hashtags).size !== 5) throw new Error("#Shorts + 4 autres hashtags distincts");
if (mots < 230 || mots > 270) throw new Error(`Texte hors 230–270 mots (${mots})`);
if (recit.scenes.length !== 8) throw new Error("Il faut 8 scènes");
if (!recit.scenes[7].texte.trim().endsWith(recit.cloture)) throw new Error("La question finale doit être la dernière phrase");

const srcSon = path.resolve(`videos/video-40-${VAR}`, "final.mp4");
const srcSynth = path.resolve(`videos/video-39-${BASE}`, "final.mp4");
const aSon = fs.existsSync(srcSon), aSynth = fs.existsSync(srcSynth);
if (!aSon && !aSynth) throw new Error(`Rien à livrer : assembler d'abord (npx tsx scripts/assembler-videos.ts ${BASE} ou ${VAR})`);
fs.mkdirSync(out, { recursive: true });

// ---- vidéos et sous-titres : la version finale est celle du son original dès qu'elle existe
const finale = aSon ? VAR : BASE;
fs.copyFileSync(aSon ? srcSon : srcSynth, path.join(out, "video_finale.mp4"));
fs.copyFileSync(path.resolve("histoires/sorties", finale, "sous-titres.srt"), path.join(out, "sous-titres.srt"));
if (aSon && aSynth) {
  fs.copyFileSync(srcSynth, path.join(out, "video_finale_voix_synthese.mp4"));
  fs.copyFileSync(path.resolve("histoires/sorties", BASE, "sous-titres.srt"), path.join(out, "sous-titres_voix_synthese.srt"));
}
const dFinale = duree(path.join(out, "video_finale.mp4"));
const dSynth = aSon && aSynth ? duree(path.join(out, "video_finale_voix_synthese.mp4")) : null;
for (const [nom, d] of [["video_finale.mp4", dFinale], ["video_finale_voix_synthese.mp4", dSynth]] as const) if (d !== null && (d < 60 || d > 90)) throw new Error(`${nom} : durée hors 60–90 s (${d.toFixed(2)})`);

// ---- script
const min = lireMin(finale);
const textST = "SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais ; « BAKOUTOUBO » en JAUNE avec rebond et halo à chaque occurrence, « STOP » en rouge ; centrés à 73 % de la hauteur, les 20 % du bas restent libres pour l'interface. Fichier séparé : sous-titres.srt.";
const L = [`SCRIPT — ${pub.titre}`, "", `DIALOGUES — TEXTE INTÉGRAL (${mots} mots, 8 scènes)`, "", tous, "", `DÉCOUPAGE SCÈNE PAR SCÈNE (instants de ${aSon ? "video_finale.mp4, version son original" : "la version voix de synthèse"} ; [SON] = balise du son « Bakoutoubo »)`];
let r = 0;
recit.scenes.forEach((s, i) => {
  L.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)})`);
  for (const rep of (s.repliques ?? []).filter((x) => !x.fond)) {
    const m = min.repliques![r++];
    L.push(`  [${tc(m.debut)}] ${rep.qui === "moi" ? "NARRATEUR (moi)" : rep.qui.toUpperCase()} : ${rep.texte}${rep.son ? "  [SON]" : ""}`);
  }
});
L.push("", "CHUTE", recit.twist ?? "", "", "QUESTION FINALE (dernière phrase)", recit.cloture, "", textST, "");
fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));

const sb = path.resolve(`videos/video-${aSon ? "40" : "39"}-${finale}`, "storyboard.md");
if (fs.existsSync(sb)) fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(sb, "utf8")) + "\n\nSURCOUCHES (communes aux plans)\n" + textST + "\n");

// ---- publication
const bio = [pub.bio.join(" "), pub.question, pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));

// ---- timecodes du mot
const so = recit.son_original;
const fichierSon = ["mp3", "wav", "m4a"].map((e) => `video/public/${so.base}.${e}`).find((f) => fs.existsSync(path.resolve(f)));
function tableau(id: string): string[] {
  const sp = lireRecit(id), m = lireMin(id);
  const forts = balisesSon(sp, m);
  const lignes = occurrencesMot(sp, m).map((o, i) => {
    const b = forts.find((x) => x.mot === o.mot);
    const rep = m.repliques?.find((x) => o.mot >= x.mot0 && o.mot <= x.mot1);
    return `  ${String(i + 1).padStart(2)}. ${tc(o.t)} → ${tc(o.finMot)}  image ${String(Math.round(o.t * 30)).padStart(4)}  scène ${o.scene + 1}  ${(rep?.qui ?? "").padEnd(10)}${b ? "  [SON]" : ""}`;
  });
  return lignes;
}
const T = [
  "TIMECODES « BAKOUTOUBO »",
  "",
  `Le mot est prononcé ${occurrencesMot(recit, lireMin(BASE)).length} fois ; 8 de ces occurrences sont les balises [SON] du script (la chute de chaque scène).`,
  "À CHAQUE occurrence : coup de zoom de la caméra (plus fort, avec secousse, sur les 8 balises [SON]) et sous-titre « BAKOUTOUBO » en jaune.",
  "",
  "FICHIER DU SON",
  `  Emplacement : video/public/${so.base}.mp3 (ou .wav / .m4a) — ${fichierSon ? `présent : ${fichierSon}, ${duree(path.resolve(fichierSon)).toFixed(3)} s` : "ABSENT"}`,
  "  Le fichier est lu tel quel (jamais modifié, jamais imité) : seuls son volume et la durée du créneau sont réglables.",
  "",
  "COMMANDE UNIQUE (refait la version avec le vrai son : voix coupée à chaque occurrence, rendu, assemblage, livraison)",
  "  npx tsx scripts/bakoutoubo-vrai-son.ts",
  "  (préparation seule, sans rendu : npx tsx scripts/bakoutoubo-vrai-son.ts --preparer)",
  "",
  `RÉGLAGES (champ son_original de histoires/recits/${BASE}.json, puis relancer la commande)`,
  `  volume      : ${so.volume ?? 0.85}   niveau du son original (1 = niveau du fichier)`,
  `  fond        : ${so.fond ?? 0.3}    gain de la musique et des bruitages pendant le son (ducking)`,
  `  occurrences : ${so.occurrences ?? "toutes"}   "toutes" = chaque fois que le mot est prononcé ; "balises" = seulement les 8 balises [SON]`,
  `  creneau     : ${so.creneau ?? "auto"} s   durée de silence réservée dans la voix à chaque occurrence (partie audible du fichier)`,
  `  avance      : ${so.avance ?? "auto"} s   silence de tête du fichier : le son démarre cette durée avant le créneau, pour que l'attaque tombe sur le début du mot`,
  "",
];
if (aSon) T.push(`VERSION SON ORIGINAL — video_finale.mp4 (${dFinale.toFixed(2)} s) : instants où le fichier est joué`, ...tableau(VAR), "");
if (aSynth) T.push(`VERSION VOIX DE SYNTHÈSE — ${aSon ? "video_finale_voix_synthese.mp4" : "video_finale.mp4"} (${(dSynth ?? dFinale).toFixed(2)} s) : instants où la voix dit le mot`, ...tableau(BASE), "");
fs.writeFileSync(path.join(out, "timecodes-bakoutoubo.txt"), T.join("\n"));

// ---- README
const controles = path.resolve("histoires/sorties", BASE, "controles.md"); // écrit après le contrôle qualité réel
fs.writeFileSync(
  path.join(out, "README.md"),
  [
    "# Lot 20 — VIDEO_BAKOUTOUBO (vidéo extra, hors série : aucun compteur modifié)",
    "",
    `Titre (${[...pub.titre].length} car.) : ${pub.titre}`,
    `Dialogues : ${mots} mots, 8 scènes · 1080×1920, 30 i/s, H.264 + AAC · 100 % local (Remotion, Three.js, FFmpeg) · décors et personnages en blocs 3D originaux · musique de fond « Numbers » (composition locale) très discrète.`,
    aSon ? `- \`video_finale.mp4\` (${dFinale.toFixed(1)} s) : le son original fourni est joué à chaque « Bakoutoubo » (voix de synthèse coupée à ces instants).` : `- \`video_finale.mp4\` (${dFinale.toFixed(1)} s) : version voix de synthèse (le son original n'a pas encore été rendu).`,
    ...(dSynth !== null ? [`- \`video_finale_voix_synthese.mp4\` (${dSynth.toFixed(1)} s) : la voix de synthèse dit « Bakoutoubo ».`] : []),
    "- `timecodes-bakoutoubo.txt` : toutes les occurrences, les 8 balises [SON], la commande unique et ses réglages.",
    textST,
    "",
    "## Contrôles",
    fs.existsSync(controles) ? fs.readFileSync(controles, "utf8").trim() : "(contrôle qualité non encore consigné)",
    "",
    "## Reproduire",
    `Voix : \`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix ${BASE}\`. Version voix de synthèse : \`flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ${BASE}\`, \`npx tsx scripts/assembler-videos.ts ${BASE}\`, \`npx tsx scripts/sortie-bakoutoubo.ts\`. Version son original : \`npx tsx scripts/bakoutoubo-vrai-son.ts\`. Monde : \`video/histoire/blocs/conte/bakoutoubo/\` ; mode cinéma : \`video/histoire/blocs/cinema.tsx\`.`,
    "Rien n'est publié par ce dossier (aucune publication simulée).",
    "",
  ].join("\n"),
);

// ---- mentions interdites dans les textes livrés
for (const f of fs.readdirSync(out).filter((x) => /\.(txt|md|srt)$/.test(x))) {
  const t = fs.readFileSync(path.join(out, f), "utf8");
  if (/studio\s+fant[ôo]me/i.test(t)) throw new Error(`Mention interdite dans ${f}`);
  if (/yvksss|original sound/i.test(t)) throw new Error(`Origine non certaine citée dans ${f}`);
}
console.log(`sortie -> ${out} (${mots} mots ; finale ${dFinale.toFixed(1)} s${dSynth !== null ? ` ; voix de synthèse ${dSynth.toFixed(1)} s` : ""})`);
