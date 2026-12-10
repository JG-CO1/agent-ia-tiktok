/**
 * Compose les dossiers de sortie du lot 19 (jeudi 10 déc. 2026) :
 *  - A : videos/lot19/VIDEO_A_BIBLIOTHEQUE     + output/video_A_bibliotheque/  (récit bibliotheque-mots)
 *  - B : videos/lot19/VIDEO_B_REGLE7           + output/video_B_regle_7/       (récit regle-route, compteur de règles = 7)
 *  - C : videos/lot19/VIDEO_C_HUMOUR_EXCUSES   + output/video_C_excuses/       (récit humour-excuses, compteur d'humour = 4)
 *  - synthèse : output/synthese_lot19/ (les trois scripts + metadonnees.json), refaite à chaque appel avec ce qui existe.
 * Contenu d'un dossier : video_finale.mp4, script.txt, storyboard.txt, publication.txt, sous-titres.srt, README.md
 * (+ miniature.jpg posée par scripts/miniatures/lot19_*.py, jamais effacée).
 * À lancer APRÈS `scripts/assembler-videos.ts <id>`. Usage : npx tsx scripts/sortie-lot19.ts <bibliotheque-mots|regle-route|humour-excuses>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

type Rep = { qui: string; texte: string; pause_avant?: number };
type Recit = {
  titre: string;
  scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>;
  cloture: string;
  twist?: string;
  publication: { titre: string; bio: string[]; question: string; rappel: string; hashtags: string[] };
};
type Conf = { n: string; dossier: string; sortie: string; lettre: "A" | "B" | "C"; debutTitre: string; rappel: string; motsMin: number; appel?: string };
const CONF: Record<string, Conf> = {
  "bibliotheque-mots": { n: "36", dossier: "VIDEO_A_BIBLIOTHEQUE", sortie: "video_A_bibliotheque", lettre: "A", debutTitre: "Dans cette bibliothèque, chaque livre te vole un mot", rappel: "Règle n°8 de la ville demain sur la chaîne.", motsMin: 220 },
  "regle-route": { n: "37", dossier: "VIDEO_B_REGLE7", sortie: "video_B_regle_7", lettre: "B", debutTitre: "Règle n°7 de la ville : ", rappel: "Règle n°8 demain : abonne-toi pour devenir habitant de la ville.", motsMin: 220, appel: "Tu survivras à la règle numéro huit ? Abonne-toi, rendez-vous demain." },
  "humour-excuses": { n: "38", dossier: "VIDEO_C_HUMOUR_EXCUSES", sortie: "video_C_excuses", lettre: "C", debutTitre: "Le contrôle technique des excuses", rappel: "", motsMin: 200 },
};
const id = process.argv[2];
const conf = CONF[id];
if (!conf) throw new Error("Usage : tsx scripts/sortie-lot19.ts <bibliotheque-mots|regle-route|humour-excuses>");
const lire = (i: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${i}.json`), "utf8")) as Recit;
const compter = (t: string) => t.replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const recit = lire(id);
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = compter(tous);
const src = path.resolve(`videos/video-${conf.n}-${id}`);
const out = path.resolve("videos/lot19", conf.dossier);
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
type Min = { duree: number; scenes: Array<{ debut: number; fin: number }>; mots: Array<{ texte: string; debut: number; fin: number }>; repliques?: Array<{ debut: number; fin: number; qui: string }> };
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as Min;
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");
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
let textAppel = "";
if (!humour && !/\?\s*$/.test(dern)) throw new Error("La dernière phrase doit être une question");
if (conf.appel) {
  const i = dern.indexOf(conf.appel);
  if (i < 0 || dern.indexOf(recit.cloture) !== i + conf.appel.length + 1) throw new Error("L'appel d'abonnement doit précéder immédiatement la question finale");
  const nb = conf.appel.replace(/[.,:?]/g, " ").split(/\s+/).filter(Boolean).length;
  if (nb > 12) throw new Error(`Appel trop long (${nb} mots)`);
  if (fs.readFileSync(path.resolve("histoires/compteur-regles.txt"), "utf8").trim() !== "7") throw new Error("Le compteur de règles doit valoir 7");
  // même règle que video/histoire/AppelAbonne.tsx : fenêtre de 3 à 4 s qui démarre sur le mot « Abonne-toi »
  const nrm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const iA = min.mots.findIndex((m) => nrm(m.texte) === "abonnetoi");
  if (iA < 0) throw new Error("Le mot « Abonne-toi » est absent du minutage");
  const iD = min.mots.findIndex((m, j) => j >= iA && nrm(m.texte) === "demain");
  const aDebut = Math.max(0, min.mots[iA].debut - 0.05);
  const aDuree = Math.min(4, Math.max(3, min.mots[iD].fin - aDebut + 0.25));
  textAppel = `ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : de ${tc(aDebut)} à ${tc(aDebut + aDuree)} (${aDuree.toFixed(1)} s), calée sur la phrase « ${conf.appel} » (${nb} mots), juste avant la question finale. Un bouton « S'ABONNER » apparaît, un curseur clique, le bouton devient « ABONNÉ », puis un pouce et une cloche s'animent.`;
}
if (humour && fs.readFileSync(path.resolve("histoires/compteur-humour.txt"), "utf8").trim() !== "4") throw new Error("Le compteur d'humour doit valoir 4");

const textST = "SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais (mots forts en couleur), centrés à 73 % de la hauteur (zone 68–78 %) ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous-titres.srt.";
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));
fs.copyFileSync(path.resolve("histoires/sorties", id, "sous-titres.srt"), path.join(out, "sous-titres.srt"));

// ---- script
const L = [`SCRIPT — ${pub.titre}`, "", `${humour ? "DIALOGUES" : "NARRATION"} — TEXTE INTÉGRAL (${mots} mots)`, "", tous, "", "DÉCOUPAGE SCÈNE PAR SCÈNE (détail des plans, décors, caméras, lumières, animations et textes d'écran : storyboard.txt)"];
let r = 0;
recit.scenes.forEach((s, i) => {
  L.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`);
  if (s.repliques && min.repliques) for (const rep of s.repliques) { const m = min.repliques[r++]; L.push(`  [${tc(m.debut)}] ${rep.qui.toUpperCase()} : ${rep.texte}`); }
  else L.push(s.texte);
});
L.push("", "TWIST", recit.twist ?? "", "", humour ? "DERNIER GAG" : "QUESTION FINALE", recit.cloture, "", textST);
if (textAppel) L.push("", textAppel);
L.push("");
fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));
fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")) + "\n\nSURCOUCHES (communes aux plans)\n" + textST + (textAppel ? "\n" + textAppel : "") + "\n");
const bio = [pub.bio.join(" "), pub.question, ...(pub.rappel ? [pub.rappel] : []), pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
for (const f of ["script.txt", "storyboard.txt", "publication.txt"]) if (/studio\s+fant[ôo]me/i.test(fs.readFileSync(path.join(out, f), "utf8"))) throw new Error(`Mention interdite dans ${f}`);

const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, "video_finale.mp4")]).toString());
if (d < 60 || d > 90) throw new Error(`Durée hors 60–90 s (${d.toFixed(1)})`);
const controles = path.resolve("histoires/sorties", id, "controles.md"); // écrit à la main après le contrôle qualité réel
const readme = [
  `# Lot 19 — ${conf.dossier}`,
  "",
  `Titre (${[...pub.titre].length} car.) : ${pub.titre}`,
  `Durée : ${d.toFixed(1)} s · ${humour ? "Dialogues" : "Narration"} : ${mots} mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » (composition locale par programmation${humour ? ", très discrète sous les voix" : ""}) · ${humour ? "3 voix ElevenLabs (agent, conducteur, ordinateur)" : "voix off ElevenLabs"}, personnages, décors et bruitages 100 % procéduraux (Remotion + Three.js, synthèse locale).`,
  conf.lettre === "B"
    ? `Règle n°7 de la ville : \`histoires/compteur-regles.txt\` passé à 7 (la prochaine sera la n°8). La phrase d'appel (« ${conf.appel} ») précède la question finale, qui reste la dernière phrase.`
    : conf.lettre === "A"
      ? "Cette vidéo n'est pas une règle numérotée ; sa BIO annonce la règle n°8 de la ville. Elle ne touche à aucun compteur."
      : "Sketch humoristique n°4 : `histoires/compteur-humour.txt` passé à 4 ; le compteur de règles n'est pas touché.",
  textST,
  ...(textAppel ? [textAppel] : []),
  "",
  "## Contrôles",
  fs.existsSync(controles) ? fs.readFileSync(controles, "utf8").trim() : "(contrôle qualité non encore consigné)",
  "",
  "## Reproduire",
  `\`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix ${id}\`, puis \`flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ${id}\`, \`npx tsx scripts/assembler-videos.ts ${id}\`, \`npx tsx scripts/sortie-lot19.ts ${id}\`. Récit : \`histoires/recits/${id}.json\` ; monde : \`video/histoire/blocs/conte/\` ; régie : \`docs/lot19-regie.md\`.`,
  "Rien n'est publié par ce dossier (aucune publication simulée).",
  "",
].join("\n");
fs.writeFileSync(path.join(out, "README.md"), readme);

// ---- copie dans output/<sortie>/
const o2 = path.resolve("output", conf.sortie);
fs.mkdirSync(o2, { recursive: true });
for (const f of ["video_finale.mp4", "script.txt", "storyboard.txt", "publication.txt", "sous-titres.srt", "README.md", "miniature.jpg"]) if (fs.existsSync(path.join(out, f))) fs.copyFileSync(path.join(out, f), path.join(o2, f));

// ---- synthèse des trois vidéos (avec ce qui existe déjà)
const syn = path.resolve("output/synthese_lot19");
fs.mkdirSync(syn, { recursive: true });
const meta: unknown[] = [];
const S = ["# Lot 19 — synthèse (jeudi 10 déc. 2026)", ""];
for (const [i, c] of Object.entries(CONF)) {
  const rc = lire(i);
  const dossier = path.resolve("videos/lot19", c.dossier);
  const mp4 = path.join(dossier, "video_finale.mp4");
  const fait = fs.existsSync(mp4);
  const duree = fait ? Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).toString()) : null;
  const nb = compter(rc.scenes.map((s) => s.texte).join(" "));
  if (fait) fs.copyFileSync(path.join(dossier, "script.txt"), path.join(syn, `script_${c.lettre}.txt`));
  meta.push({ video: c.lettre, id: i, titre: rc.publication.titre, caracteres_titre: [...rc.publication.titre].length, mots: nb, duree_s: duree, bio: rc.publication.bio, question: rc.publication.question, rappel: rc.publication.rappel || null, hashtags: rc.publication.hashtags, dossier: `output/${c.sortie}/`, mp4: fait ? `output/${c.sortie}/video_finale.mp4` : null });
  S.push(`## Vidéo ${c.lettre} — ${rc.publication.titre}`, `- Dossier : \`output/${c.sortie}/\` (copie : \`videos/lot19/${c.dossier}/\`)`, `- ${fait ? `Durée : ${duree!.toFixed(1)} s` : "Vidéo non encore rendue"} · ${nb} mots`, `- BIO : ${rc.publication.bio.join(" ")} ${rc.publication.question}${rc.publication.rappel ? " " + rc.publication.rappel : ""}`, `- Hashtags : ${rc.publication.hashtags.join(" ")}`, "");
}
fs.writeFileSync(path.join(syn, "metadonnees.json"), JSON.stringify(meta, null, 2) + "\n");
fs.writeFileSync(path.join(syn, "README.md"), S.join("\n"));
console.log(`sortie -> ${out} et ${o2} (${mots} mots, ${d.toFixed(1)} s)`);
