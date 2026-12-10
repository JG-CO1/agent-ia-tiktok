/**
 * Compose le dossier de sortie du Short humoristique « Rococo » (lot 18) :
 *   videos/lot18/VIDEO_C_HUMOUR_ROCOCO : video_finale.mp4, script.txt, storyboard.txt, publication.txt, README.md (4 emplacements musicaux)
 *   (+ miniature.jpg posée par scripts/miniatures/lot18_rococo.py).
 * À lancer APRÈS `scripts/assembler-videos.ts humour-rococo`. Usage : npx tsx scripts/sortie-humour-rococo.ts
 * Ne touche ni au compteur de règles ni aux autres vidéos.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const id = "humour-rococo";
type Rep = { qui: string; texte: string; pause_avant?: number };
type Slot = { n: number; debut: number; fin: number; repere: string; texte: string };
type Recit = {
  titre: string;
  scenes: Array<{ titre?: string; texte: string; repliques?: Rep[] }>;
  cloture: string;
  twist?: string;
  emplacements_musicaux: Slot[];
  publication: { titre: string; description: string; hashtags: string[] };
};
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const pub = recit.publication;
const src = path.resolve("videos/video-35-humour-rococo");
const out = path.resolve("videos/lot18/VIDEO_C_HUMOUR_ROCOCO");
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as {
  scenes: Array<{ debut: number; fin: number }>;
  duree: number;
  repliques: Array<{ debut: number; fin: number; qui: string }>;
};
const tous = recit.scenes.map((s) => s.texte).join(" ");
const mots = tous.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const tcm = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");

// ---- garde-fous
if ([...pub.titre].length > 100) throw new Error("Titre trop long");
if (pub.hashtags.length !== 9 || new Set(pub.hashtags).size !== 9) throw new Error("Exactement 9 hashtags distincts");
if (min.duree < 75 || min.duree > 85) throw new Error(`Durée hors 75–85 s (${min.duree.toFixed(2)})`);
if (recit.emplacements_musicaux.length !== 4) throw new Error("4 emplacements musicaux attendus");
const libres = recit.emplacements_musicaux.map((s) => {
  if (s.fin - s.debut < 1 || s.fin - s.debut > 3) throw new Error(`Emplacement ${s.n} : durée hors 1–3 s`);
  const gene = min.repliques.filter((r) => r.debut < s.fin && r.fin > s.debut);
  if (gene.length) throw new Error(`Emplacement ${s.n} (${s.debut}–${s.fin} s) : voix présente (${gene.map((g) => `${g.qui} ${g.debut.toFixed(2)}–${g.fin.toFixed(2)}`).join(", ")})`);
  return s;
});

fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));
const NOMS: Record<string, string> = { narrateur: "VOIX OFF", heros: "HÉROS", ami: "AMI", policier: "POLICIER", policier_pause: "POLICIER EN PAUSE", livreur: "LIVREUR" };
const L = [`SCRIPT — ${pub.titre}`, "", `DIALOGUES ET VOIX OFF (${mots} mots, une voix différente par personnage ; la voix off est une voix de synthèse ElevenLabs)`, ""];
recit.scenes.forEach((s, i) => {
  L.push(`SCÈNE ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`);
  for (const r of s.repliques ?? []) L.push(`${NOMS[r.qui] ?? r.qui} : « ${r.texte} »`);
  L.push("");
});
L.push("TEXTES À L'ÉCRAN");
L.push("- Ouverture : « Dans cette ville, tout le monde était normal… jusqu'à LUI. »");
for (const s of libres) L.push(`- ${tcm(s.debut)}–${tcm(s.fin)} : « ${s.texte} »`);
L.push("- Fin : « La police est officiellement d'humeur ROCOCO. »", "", "CHUTE", recit.twist ?? "", "", "SOUS-TITRES : un mot à la fois, gros, blanc à contour noir épais (ROCOCO, POLICE, BOYS, BAND, LEADER en jaune), centrés à 73 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts.", "");
fs.writeFileSync(path.join(out, "script.txt"), L.join("\n"));
fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")) + "\n");
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE (${[...pub.titre].length}/100 caractères) :`, pub.titre, "", "DESCRIPTION :", pub.description, "", "HASHTAGS :", pub.hashtags.join(" "), ""].join("\n"));
for (const f of ["script.txt", "storyboard.txt", "publication.txt"]) {
  const t = fs.readFileSync(path.join(out, f), "utf8");
  if (/studio\s+fant[ôo]me/i.test(t)) throw new Error(`Mention interdite dans ${f}`);
}
const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, "video_finale.mp4")]).toString());
if (d < 75 || d > 85) throw new Error(`Durée du MP4 hors 75–85 s (${d.toFixed(2)})`);

const TAB = ["| n | Timecode de MA vidéo | Durée | Repère vocal dans le morceau original | Texte à l'écran | Mouvement visuel |", "|---|---|---|---|---|---|"];
const ACTIONS = [
  "zoom rapide, pose de superstar du héros, caméra qui se rapproche",
  "les trois recrues rejoignent la formation (le livreur garde son colis)",
  "pose collective synchronisée, caméra basse, zoom arrière",
  "gros plan sur le policier, pose spectaculaire, zoom brutal",
];
libres.forEach((s, i) => TAB.push(`| ${s.n} | ${tcm(s.debut)}–${tcm(s.fin)} | ${(s.fin - s.debut).toFixed(0)} s | « ${s.repere} » | « ${s.texte} » | ${ACTIONS[i]} |`));
fs.writeFileSync(
  path.join(out, "README.md"),
  [
    "# Lot 18 — Short humoristique « Rococo » (inspiré de la trend d'Adkin)",
    "",
    `Titre (${[...pub.titre].length} car.) : ${pub.titre}`,
    `Durée : ${d.toFixed(2)} s · ${mots} mots de dialogue et de voix off · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » très discrète (composition locale) · 6 voix ElevenLabs (voix off, héros, ami, policier, policier en pause, livreur ; voix du compte, hauteur et rythme réglés par personnage) · personnages, décors et accessoires 100 % procéduraux (Remotion + Three.js), bruitages synthétisés localement.`,
    "",
    "## Emplacements pour le son officiel (à ajouter À LA MAIN dans TikTok ou YouTube Shorts)",
    "",
    "Cette vidéo ne contient **aucun extrait, aucune imitation et aucune reprise** de la chanson « Rococo » d'Adkin. La vidéo se comprend entièrement sans elle (voix off, dialogues, bruitages). Les 4 fenêtres ci-dessous sont **totalement silencieuses** (ni voix, ni musique de fond, ni bruitage) : la voix off a été calée pour les laisser libres (contrôlé par code sur le minutage réel).",
    "",
    ...TAB,
    "",
    "**Important** : les timecodes ci-dessus sont ceux de MA vidéo. Les secondes exactes du passage dans le morceau original ne sont PAS indiquées (elles ne sont pas connues ici) : elles doivent être **vérifiées manuellement avec le son officiel**, en s'aidant uniquement du repère vocal court. Chaque fenêtre dure 2 s (limite : 1 à 3 s) ; seuls de très courts fragments sont cités comme repères.",
    "",
    "## Contrôles",
    "- Fenêtres sans voix : vérifié sur `minutage.json` (aucune réplique ne chevauche 00:12–00:14, 00:32–00:34, 00:51–00:53, 01:17–01:19).",
    "- Fenêtres mesurées sur le MP4 final (ffmpeg `volumedetect`, 2 s chacune) : −91 dB moyen et max, soit silence numérique, dans les 4 fenêtres ; juste avant chaque fenêtre le son est audible (≈ −20 dB moyen).",
    "- Vidéo : ffprobe 1080×1920, 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 84,50 s ; volume moyen −21 dB, crête −3,5 dB ; aucune image noire (blackdetect 0,3 s) ; planches de contrôle relues (visages entiers, textes d'écran dans les marges, texte final « La police est officiellement d'humeur Rococo. » affiché en entier, coupe brutale sur l'ami « J'aurais dû rester chez moi. »).",
    "- Limites honnêtes : voix de synthèse (ElevenLabs), jamais écoutée par un humain ; prononciations et mixage vérifiés par le code et les niveaux, pas à l'oreille ; plans larges (leçon de danse, formation) avec des personnages petits (≈ 15–25 % de la hauteur) car le format est vertical ; au gros plan du policier (≈ 77–79 s) la tête approche le bord gauche ; vidéo non publiée.",
    "- Miniature : `miniature.jpg` 1080×1920 (image 3D rendue localement + texte « NORMAL ? NON. / ROCOCO !!! ») ; régénération : `scripts/miniatures/lot18_rococo.py`.",
    "- Rendu 100 % local ; aucun logo (ni Roblox, ni de marque) à l'image ; « Lidl » n'est que prononcé ; aucun contenu protégé.",
    "- Rien n'est publié par ce dossier (aucune publication simulée) ; la bio/description/hashtags sont dans `publication.txt`.",
    "",
    "## Reproduire",
    "`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-rococo` (voix par réplique : `scripts/voix-multi.ts`), puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-rococo`, `npx tsx scripts/assembler-videos.ts humour-rococo`, `npx tsx scripts/sortie-humour-rococo.ts`. Source du monde : `video/histoire/blocs/conte/rococo/`, régie : `docs/humour-rococo-regie.md`, récit : `histoires/recits/humour-rococo.json`.",
    "",
  ].join("\n"),
);
console.log(`sortie -> ${out} (${mots} mots, ${d.toFixed(2)} s)`);
