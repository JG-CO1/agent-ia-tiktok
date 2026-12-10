/**
 * COMMANDE UNIQUE de la vidéo « Bakoutoubo » avec le VRAI son :
 *   npx tsx scripts/bakoutoubo-vrai-son.ts            → prépare, rend, assemble et livre la version avec le son original
 *   npx tsx scripts/bakoutoubo-vrai-son.ts --preparer → prépare seulement (voix coupée, minutage, sous-titres, récit dérivé), sans rendu
 *
 * Le fichier fourni (video/public/audio/bakoutoubo-original.mp3, ou .wav / .m4a) n'est JAMAIS modifié ni imité : à chaque occurrence
 * du mot, la voix de synthèse est coupée (scripts/son-original-voix.py) et le fichier est joué tel quel, calé sur le début du mot,
 * musique et bruitages baissés. Réglages (dans `son_original` de histoires/recits/humour-bakoutoubo.json) :
 *   volume (défaut 0,85) · fond (gain musique/bruitages pendant le son, défaut 0,3) · occurrences ("toutes" | "balises") ·
 *   creneau (durée réservée, défaut = partie audible du fichier) · avance (silence de tête du fichier, s).
 * Prérequis : la voix de synthèse existe (npx tsx scripts/histoire.ts voix humour-bakoutoubo).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE = "humour-bakoutoubo";
const VAR = `${BASE}-son`;
const seulementPreparer = process.argv.includes("--preparer");
const lancer = (cmd: string, args: string[], env: Record<string, string> = {}) => execFileSync(cmd, args, { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", ...env } });

const recitF = path.resolve("histoires/recits", `${BASE}.json`);
const recit = JSON.parse(fs.readFileSync(recitF, "utf8")) as Record<string, unknown> & { son_original: { base: string; mot: string; volume?: number; fond?: number; occurrences?: string; creneau?: number; avance?: number } };
const so = recit.son_original;
const fichier = ["mp3", "wav", "m4a"].map((e) => path.resolve("video/public", `${so.base}.${e}`)).find((f) => fs.existsSync(f));
if (!fichier) throw new Error(`Dépose d'abord le son dans video/public/${so.base}.mp3 (ou .wav / .m4a)`);
const duree = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fichier]).toString());

// partie audible du fichier (mesurée, rien n'est modifié) : silence de tête → `avance`, fin du son → `creneau`
const detect = execFileSync("sh", ["-c", `ffmpeg -hide_banner -i "${fichier}" -af silencedetect=n=-40dB:d=0.015 -f null - 2>&1`], { encoding: "utf8" });
const fins = [...detect.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
const debuts = [...detect.matchAll(/silence_start: ([\d.]+)/g)].map((x) => Number(x[1]));
const tete = debuts[0] !== undefined && debuts[0] < 0.01 && fins[0] !== undefined ? fins[0] : 0;
const queue = debuts.filter((d) => d > duree / 2).pop() ?? duree;
const avance = so.avance ?? Math.max(0, +(tete - 0.005).toFixed(3));
const creneau = so.creneau ?? +(queue - avance + 0.015).toFixed(3);
console.log(`son original : ${path.relative(process.cwd(), fichier)} — ${duree.toFixed(3)} s, audible de ${tete.toFixed(3)} à ${queue.toFixed(3)} s → créneau ${creneau} s, avance ${avance} s`);

// 1) voix coupée + minutage décalé (mêmes indices de mots que la version voix de synthèse)
const baseDir = path.resolve("histoires/sorties", BASE);
const varDir = path.resolve("histoires/sorties", VAR);
if (!fs.existsSync(path.join(baseDir, "voix.mp3"))) throw new Error(`Voix de synthèse absente : npx tsx scripts/histoire.ts voix ${BASE}`);
lancer("python3", ["scripts/son-original-voix.py", recitF, baseDir, varDir, String(duree), String(creneau), String(avance), so.occurrences ?? "toutes"]);
fs.mkdirSync(path.resolve("video/public/histoires"), { recursive: true });
fs.copyFileSync(path.join(varDir, "voix.mp3"), path.resolve("video/public/histoires", `${VAR}.mp3`));

// 2) récit dérivé (généré : ne pas le modifier à la main)
const derive = { ...recit, id: VAR, episode: BASE, son_original: { ...so, actif: true, volume: so.volume ?? 0.85, decalage: -avance } };
fs.writeFileSync(path.resolve("histoires/recits", `${VAR}.json`), JSON.stringify(derive, null, 2) + "\n");
lancer("npx", ["tsx", "scripts/histoire.ts", "sous-titres", VAR]);
const min = JSON.parse(fs.readFileSync(path.join(varDir, "minutage.json"), "utf8")) as { duree: number };
if (min.duree > 90) throw new Error(`Version « son » trop longue : ${min.duree.toFixed(2)} s (> 90 s)`);
console.log(`version « son » prête : ${min.duree.toFixed(2)} s`);
if (seulementPreparer) process.exit(0);

// 3) rendu (un seul rendu à la fois sur la machine), assemblage, livraison
lancer("flock", ["/tmp/rendu.lock", "npx", "tsx", "scripts/histoire.ts", "rendu", VAR], { RENDER_CONCURRENCY: "1" });
lancer("npx", ["tsx", "scripts/assembler-videos.ts", VAR]);
lancer("npx", ["tsx", "scripts/sortie-bakoutoubo.ts"]);
