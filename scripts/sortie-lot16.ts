/**
 * Compose les dossiers de sortie du lot 16 :
 *  - A : videos/lot16/VIDEO_A_TRAIN  (récit train-couchette, « Dans ce train de nuit… »)
 *  - B : videos/lot16/VIDEO_B_REGLE5 (récit regle-enchante, « Règle n°5 de la ville : … », compteur de règles = 5)
 * Contenu : video_finale.mp4, script.txt, storyboard.txt, publication.txt, README.md (+ miniature.jpg posée par scripts/miniatures/lot16_*.py, jamais effacée).
 * À lancer APRÈS `scripts/assembler-videos.ts <id>`. Usage : npx tsx scripts/sortie-lot16.ts <train-couchette|regle-enchante>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

type Recit = { titre: string; scenes: Array<{ titre?: string; texte: string }>; cloture: string; twist?: string; publication: { titre: string; bio: string[]; question: string; rappel: string; hashtags: string[] } };
const CONF: Record<string, { n: string; dossier: string; debutTitre: string; rappel: string; regle?: boolean }> = {
  "train-couchette": { n: "29", dossier: "VIDEO_A_TRAIN", debutTitre: "Dans ", rappel: "Règle n°6 de la ville demain sur la chaîne.", regle: true },
  "regle-enchante": { n: "30", dossier: "VIDEO_B_REGLE5", debutTitre: "Règle n°5 de la ville : ", rappel: "Règle n°6 demain : abonne-toi pour devenir habitant de la ville.", regle: true },
};
const id = process.argv[2];
const conf = CONF[id];
if (!conf) throw new Error("Usage : tsx scripts/sortie-lot16.ts <train-couchette|regle-enchante>");
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = tous.replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const src = path.resolve(`videos/video-${conf.n}-${id}`);
const out = path.resolve("videos/lot16", conf.dossier);
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { scenes: Array<{ debut: number; fin: number }> };
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");
const pub = recit.publication;

// ---- garde-fous éditoriaux
if (pub.titre.length > 100) throw new Error(`Titre trop long (${pub.titre.length})`);
if (!pub.titre.startsWith(conf.debutTitre)) throw new Error(`Le titre doit commencer par « ${conf.debutTitre} »`);
if (pub.hashtags.length !== 5 || !pub.hashtags.includes("#Shorts") || new Set(pub.hashtags).size !== 5) throw new Error("Exactement 5 hashtags distincts dont #Shorts");
if (pub.bio.length !== 2) throw new Error("Il faut 2 phrases d'accroche");
if (!/\?\s*$/.test(pub.question)) throw new Error("La BIO doit contenir une question");
if (pub.rappel !== conf.rappel) throw new Error(`Phrase de rappel attendue : « ${conf.rappel} »`);
if (mots < 220 || mots > 270) throw new Error(`Narration hors 220–270 mots (${mots})`);
const dern = recit.scenes[recit.scenes.length - 1].texte;
if (!/\?\s*$/.test(dern)) throw new Error("La dernière phrase doit être une question");
if (conf.regle) {
  const appel = "Abonne-toi, sinon la ville t'oubliera. Règle numéro six, demain.";
  const i = dern.indexOf(appel);
  if (i < 0 || dern.indexOf(recit.cloture) !== i + appel.length + 1) throw new Error("L'appel d'abonnement doit précéder immédiatement la question finale");
  const nb = appel.replace(/[.,]/g, "").split(/\s+/).length;
  if (nb > 12) throw new Error(`Appel trop long (${nb} mots)`);
  if (fs.readFileSync(path.resolve("histoires/compteur-regles.txt"), "utf8").trim() !== "5") throw new Error("Le compteur de règles doit valoir 5");
}

// ---- animation d'appel (même règle que video/histoire/AppelAbonne.tsx : fenêtre de 3 à 4 s qui démarre sur le mot « Abonne-toi »)
const minAll = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { mots: Array<{ texte: string; debut: number; fin: number }> };
const nrm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
const iA = minAll.mots.findIndex((m) => nrm(m.texte) === "abonnetoi");
if (iA < 0) throw new Error("Le mot « Abonne-toi » est absent du minutage");
const iD = minAll.mots.findIndex((m, j) => j >= iA && nrm(m.texte) === "demain");
const aDebut = Math.max(0, minAll.mots[iA].debut - 0.05);
const aDuree = Math.min(4, Math.max(3, minAll.mots[iD].fin - aDebut + 0.25));
const textAppel = `ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : de ${tc(aDebut)} à ${tc(aDebut + aDuree)} (${aDuree.toFixed(1)} s), calée sur la phrase « Abonne-toi, sinon la ville t'oubliera. Règle numéro six, demain. ». Un bouton rouge arrondi « S'ABONNER » glisse depuis la gauche et fait un léger rebond ; un curseur clique et le bouton passe en gris « ✓ ABONNÉ » ; une cloche jaune apparaît et se balance ; un pouce levé « J'AIME » apparaît et pulse. Placement : bande juste au-dessus des sous-titres, entre 54 % et 67 % de la hauteur, largeur utile 70–908 px sur 1080 (les 12 % de droite et les 20 % du bas restent libres).`;
const textST = "SOUS-TITRES : un mot à la fois, gros, blanc à contour noir épais, centrés à 73 % de la hauteur (zone 68–78 %) ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. La question finale reste affichée sur 2 lignes au plus.";
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));
const L = [`SCRIPT — ${pub.titre}`, "", `NARRATION INTÉGRALE (${mots} mots)`, "", tous, "", "DÉCOUPAGE SCÈNE PAR SCÈNE"];
recit.scenes.forEach((s, i) => L.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`, s.texte));
L.push("", "TWIST", recit.twist ?? "", "", "QUESTION FINALE", recit.cloture, "", textST, "", textAppel, "");
fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));
fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")) + "\n\nSURCOUCHES (communes aux plans)\n" + textST + "\n" + textAppel + "\n");
const bio = [pub.bio.join(" "), pub.question, pub.rappel, pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${pub.titre.length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
for (const f of ["script.txt", "storyboard.txt", "publication.txt"]) {
  const t = fs.readFileSync(path.join(out, f), "utf8");
  if (/studio\s+fant[ôo]me/i.test(t)) throw new Error(`Mention interdite dans ${f}`);
}
const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, "video_finale.mp4")]).toString());
fs.writeFileSync(
  path.join(out, "README.md"),
  [
    `# Lot 16 — ${conf.dossier}`,
    "",
    `Titre (${pub.titre.length} car.) : ${pub.titre}`,
    `Durée : ${d.toFixed(1)} s · Narration : ${mots} mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » (composition locale par programmation) · voix off ElevenLabs, personnages et décors 100 % procéduraux (Remotion + Three.js).`,
    conf.regle ? (id === "regle-enchante" ? "Règle n°5 de la ville : `histoires/compteur-regles.txt` passé à 5 (la prochaine sera la n°6). " : "Cette vidéo n'est pas une règle numérotée, mais elle annonce la règle n°6 de la ville. ") + "La phrase d'abonnement (« Abonne-toi, sinon la ville t'oubliera. Règle numéro six, demain. ») précède la question finale, qui reste la dernière phrase ; elle est prononcée « numéro six » pour la diction." : "Cette vidéo n'est pas une règle numérotée.",
    textST,
    textAppel,
    "Rien n'est publié par ce dossier (aucune publication simulée).",
    "",
  ].join("\n"),
);
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(1)} s)`);
