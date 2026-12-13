/**
 * Compose la livraison du lot 25 (dimanche 13 déc. 2026) dans `videos/lot25/` :
 *  - VIDEO_A_AEROPORT.mp4 + A_AEROPORT/      (récit aeroport-annonce, n° 49) — BIO : « Règle n°11 de la ville demain sur la chaîne. »
 *  - VIDEO_B_REGLE_10.mp4 + B_REGLE_10/      (récit regle-prenom-mere, n° 50) — compteur de règles = 10, appel « Deviens habitant… »
 *  - VIDEO_C_AUTO_ECOLE.mp4 + C_AUTO_ECOLE/  (récit humour-auto-ecole, n° 51) — compteur d'humour inchangé (6)
 * Dossier d'une vidéo : script.txt, titre_description.txt, hashtags.txt, decoupage.md, publication.txt, sous-titres.srt,
 * src/ (récit, minutage, SOURCES.md) ; miniature.jpg est posée par scripts/miniatures/lot25.py (jamais effacée ici).
 * Le découpage scène par scène vient de `histoires/sorties/<id>/decoupage-scenes.md` (écrit après la revue des planches)
 * suivi du storyboard plan par plan produit par le moteur. Le README.md racine est refait à chaque appel avec ce qui existe.
 * À lancer APRÈS `scripts/assembler-videos.ts <id>`. Usage : npx tsx scripts/sortie-lot25.ts <aeroport-annonce|regle-prenom-mere|humour-auto-ecole>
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
type Conf = { n: string; nom: string; mp4: string; lettre: "A" | "B" | "C"; debutTitre: string; rappel: string; motsMin: number; appel?: string };
const CONF: Record<string, Conf> = {
  "aeroport-annonce": { n: "49", nom: "A_AEROPORT", mp4: "VIDEO_A_AEROPORT.mp4", lettre: "A", debutTitre: "Dans", rappel: "Règle n°11 de la ville demain sur la chaîne.", motsMin: 220 },
  "regle-prenom-mere": { n: "50", nom: "B_REGLE_10", mp4: "VIDEO_B_REGLE_10.mp4", lettre: "B", debutTitre: "Règle n°10 de la ville : ", rappel: "Règle n°11 demain : abonne-toi pour devenir habitant de la ville.", motsMin: 220, appel: "Deviens habitant de la ville : abonne-toi. Règle n°11, demain." },
  "humour-auto-ecole": { n: "51", nom: "C_AUTO_ECOLE", mp4: "VIDEO_C_AUTO_ECOLE.mp4", lettre: "C", debutTitre: "L'AUTO-ÉCOLE DE L'ENFER", rappel: "", motsMin: 200 },
};
const RACINE = path.resolve("videos/lot25");
const id = process.argv[2];
const conf = CONF[id];
if (!conf) throw new Error("Usage : tsx scripts/sortie-lot25.ts <aeroport-annonce|regle-prenom-mere|humour-auto-ecole>");
const lire = (i: string) => JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${i}.json`), "utf8")) as Recit;
const compter = (t: string) => t.replace(/[«»:;?!]/g, " ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const sonde = (f: string, q: string) => execFileSync("ffprobe", ["-v", "error", ...q.split(" "), "-of", "csv=p=0", f]).toString().trim();
const duree = (f: string) => Number(sonde(f, "-show_entries format=duration"));
const recit = lire(id);
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = compter(tous);
const src = path.resolve(`videos/video-${conf.n}-${id}`);
const out = path.join(RACINE, conf.nom);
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
if (!dern.trim().endsWith(recit.cloture)) throw new Error("La dernière phrase doit être la question finale");
const regles = fs.readFileSync(path.resolve("histoires/compteur-regles.txt"), "utf8").trim();
if (regles !== "10") throw new Error(`Le compteur de règles doit valoir 10 (${regles})`);
if (fs.readFileSync(path.resolve("histoires/compteur-humour.txt"), "utf8").trim() !== "6") throw new Error("Le compteur d'humour doit valoir 6");
let textAppel = "";
if (conf.appel) {
  const i = dern.indexOf(conf.appel);
  if (i < 0 || dern.indexOf(recit.cloture) !== i + conf.appel.length + 1) throw new Error("La phrase d'appel doit précéder immédiatement la question finale");
  const nb = conf.appel.replace(/[.,:?]/g, " ").split(/\s+/).filter(Boolean).length;
  if (nb > 12) throw new Error(`Appel trop long (${nb} mots)`);
  const nrm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const iA = min.mots.findIndex((m) => nrm(m.texte) === "abonnetoi");
  if (iA < 0) throw new Error("La phrase « Abonne-toi » est absente du minutage");
  textAppel = `ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : à partir de ${tc(min.mots[iA].debut)}, calée sur la phrase « ${conf.appel} » (${nb} mots), juste avant la question finale. Un bouton « S'ABONNER » apparaît, un curseur clique, le bouton devient « ABONNÉ », puis un pouce et une cloche s'animent.`;
}

const textST = humour
  ? "SOUS-TITRES : incrustés, énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, calés mot à mot sur la voix ; mots-clés en rouge (« EXACTEMENT », « RECALÉ »…) et mots géants ; centrés à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. HABILLAGE : bandeau d'accroche, pastille de lieu, autocollants « FAUTE 1 → 5 ». Fichier séparé : sous-titres.srt."
  : "SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous-titres.srt.";
fs.mkdirSync(out, { recursive: true });
const mp4 = path.join(RACINE, conf.mp4);
fs.copyFileSync(path.join(src, "final.mp4"), mp4);
fs.copyFileSync(path.resolve("histoires/sorties", id, "sous-titres.srt"), path.join(out, "sous-titres.srt"));
const d = duree(mp4);
if (d < 60 || d > 90) throw new Error(`Durée hors 60–90 s (${d.toFixed(1)})`);
const taille = sonde(mp4, "-select_streams v:0 -show_entries stream=width,height").replace(/,+$/, "").replace(",", "×");
if (taille !== "1080×1920") throw new Error(`Résolution inattendue ${taille}`);

// ---- script.txt
const S = [pub.titre, "", `Durée : ${d.toFixed(1)} s · ${humour ? "Dialogues" : "Narration à la 1re personne"} : ${mots} mots · 1080×1920, 30 i/s`, "", `${humour ? "DIALOGUES" : "NARRATION"} — TEXTE INTÉGRAL`, "", tous, "", "SCÈNE PAR SCÈNE (texte exact et minutage réel de la voix)"];
let r = 0;
recit.scenes.forEach((s, i) => {
  S.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s, ${compter(s.texte)} mots)`);
  if (s.repliques && min.repliques) for (const rep of s.repliques) { const m = min.repliques[r++]; S.push(`  [${tc(m.debut)}] ${rep.qui.toUpperCase()} : ${rep.texte}`); }
  else S.push(s.texte);
});
S.push("", humour ? "CHUTE" : "RETOURNEMENT FINAL", "", recit.twist ?? "", "", "QUESTION FINALE", "", recit.cloture, "", textST);
if (textAppel) S.push("", textAppel);
S.push("");
fs.writeFileSync(path.join(out, "script.txt"), S.join("\n"));

// ---- publication, titre + description, hashtags
const bio = [pub.bio.join(" "), pub.question, ...(pub.rappel ? [pub.rappel] : []), pub.hashtags.join(" ")].join("\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) : ${pub.titre}`, "", "BIO (à placer sous la vidéo) :", bio, ""].join("\n"));
fs.writeFileSync(path.join(out, "titre_description.txt"), [`Titre (${[...pub.titre].length}/100) : ${pub.titre}`, "", "Description courte :", pub.bio.join(" "), "", `Question finale : ${recit.cloture}`, ""].join("\n"));
fs.writeFileSync(path.join(out, "hashtags.txt"), pub.hashtags.join(" ") + "\n");

// ---- decoupage.md : découpage scène par scène (écrit après revue) + plan par plan du moteur
const decSc = path.resolve("histoires/sorties", id, "decoupage-scenes.md");
if (!fs.existsSync(decSc)) throw new Error(`Découpage scène par scène manquant : ${decSc}`);
fs.writeFileSync(path.join(out, "decoupage.md"), [fs.readFileSync(decSc, "utf8").trim(), "", "## Surcouches communes", "", textST, ...(textAppel ? ["", textAppel] : []), "", "---", "", fs.readFileSync(path.join(src, "storyboard.md"), "utf8").trim().replace(/^# /, "## Annexe — "), ""].join("\n"));

// ---- src/
const dsrc = path.join(out, "src");
fs.mkdirSync(dsrc, { recursive: true });
fs.copyFileSync(path.resolve("histoires/recits", `${id}.json`), path.join(dsrc, "recit.json"));
for (const f of ["minutage.json", "sous-titres.json"]) fs.copyFileSync(path.resolve("histoires/sorties", id, f), path.join(dsrc, f));
const monde = `video/histoire/blocs/conte/${recit.mise_en_scene}`;
const fichiers = fs.readdirSync(path.resolve(monde)).sort().map((f) => `- \`${monde}/${f}\``);
const sfx = [`src/audio/synth-${recit.mise_en_scene}.ts`, `scripts/gen-sfx-${recit.mise_en_scene}.ts`].filter((f) => fs.existsSync(path.resolve(f))).map((f) => `- \`${f}\``);
fs.writeFileSync(path.join(dsrc, "SOURCES.md"), [`# Sources de « ${pub.titre} »`, "", "Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.", "", "## Monde 3D (décors, personnages, objets, plans caméra, sons)", ...fichiers, "", "## Bruitages originaux (synthèse locale)", ...(sfx.length ? sfx : ["- (aucun générateur dédié)"]), "", "## Moteur commun", "- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement) et `video/histoire/Habillage.tsx` (habillage 2D de C)", "- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)", "- `video/histoire/blocs/avatar.tsx` (personnages en blocs)", "- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)", "- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot25.ts`", ""].join("\n"));

for (const f of ["script.txt", "decoupage.md", "titre_description.txt", "publication.txt"]) if (/studio\s+fant[ôo]me/i.test(fs.readFileSync(path.join(out, f), "utf8"))) throw new Error(`Mention interdite dans ${f}`);

// ---- README racine (avec ce qui existe)
const R = ["# Lot 25 — dimanche 13 décembre 2026 : 3 Shorts (YouTube Shorts + TikTok)", "", "Vidéos verticales 1080×1920 (9:16), 30 i/s, H.264 + AAC, 60 à 90 s, fabriquées 100 % en local (Remotion + Three.js en mode « cinéma », FFmpeg ; voix ElevenLabs ; musique de fond « Numbers » composée localement ; bruitages synthétisés). Cadrage dézoomé : plans larges et moyens, personnages en pied, gros plans réservés aux gags et aux émotions clés. Aucun générateur vidéo externe, aucun logo ni élément Roblox / FiveM / GTA. Rien n'est publié par ce dossier.", "", "## Structure", "", "```", "videos/lot25/", "├── README.md", "├── VIDEO_A_AEROPORT.mp4", "├── VIDEO_B_REGLE_10.mp4", "├── VIDEO_C_AUTO_ECOLE.mp4", "├── A_AEROPORT/ · B_REGLE_10/ · C_AUTO_ECOLE/", "│   ├── script.txt             (texte intégral + scène par scène minuté)", "│   ├── titre_description.txt  (titre ≤ 100 caractères + description courte + question)", "│   ├── hashtags.txt           (exactement 5 hashtags)", "│   ├── decoupage.md           (découpage scène par scène + annexe plan par plan)", "│   ├── publication.txt        (titre + BIO prête à coller)", "│   ├── miniature.jpg          (1080×1920, < 2 Mo)", "│   ├── sous-titres.srt", "│   └── src/                   (récit, minutage réel, sous-titres, SOURCES.md)", "```", ""];
for (const [i, c] of Object.entries(CONF)) {
  const rc = lire(i);
  const f = path.join(RACINE, c.mp4);
  const fait = fs.existsSync(f);
  const ctrl = path.resolve("histoires/sorties", i, "controles.md");
  R.push(`## Vidéo ${c.lettre} — ${rc.publication.titre}`, "", `- Fichier : \`${c.mp4}\` · ${fait ? `durée ${duree(f).toFixed(2)} s · ${(fs.statSync(f).size / 1e6).toFixed(1)} Mo` : "pas encore rendue"} · ${compter(rc.scenes.map((s) => s.texte).join(" "))} mots · récit \`histoires/recits/${i}.json\``, "", "Commandes de rendu :", "", "```bash", `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu ${i}`, `npx tsx scripts/assembler-videos.ts ${i}`, `npx tsx scripts/sortie-lot25.ts ${i}`, "```", "", fs.existsSync(ctrl) ? fs.readFileSync(ctrl, "utf8").trim() : "(contrôle qualité non encore consigné)", "");
}
R.push("## Compteurs", "", "- `histoires/compteur-regles.txt` = 10 (B est la règle n°10 ; la prochaine sera la n°11).", "- `histoires/compteur-humour.txt` = 6, non modifié (la consigne du lot ne demandait pas de le changer).", "", "## Reproduire depuis zéro", "", "Voix (à refaire seulement si le texte change) : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix <id>`. Un seul rendu à la fois (concurrence 1, sous `flock`). Les voix ne sont jamais accélérées après coup (`acceleration: 1`). Miniatures : `python3 scripts/miniatures/lot25.py`. Régie (direction artistique, règle de cadrage dézoomé et chronologies) : `docs/lot25-regie.md`.", "");
fs.writeFileSync(path.join(RACINE, "README.md"), R.join("\n"));
console.log(`sortie -> ${mp4} + ${out} (${mots} mots, ${d.toFixed(1)} s, ${taille})`);
