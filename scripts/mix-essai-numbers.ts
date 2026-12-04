/**
 * Mixage d'ESSAI de « Numbers » hors rendu vidéo : place les sons de conte/ecole/sons.ts ou conte/toise/sons.ts comme le fait Remotion (Sequence
 * arrondie à l'image, volume constant PAR IMAGE, arrondi à 1/97 quand il y a une enveloppe, comme ffmpegVolumeExpression) et mixe avec la voix.
 *   npx tsx scripts/mix-essai-numbers.ts <dossier-de-sortie> <ecole|toise>
 * Écrit (WAV float32 stéréo 48 kHz) : voix.wav, musique.wav (pistes « stem- »), sfx.wav (bruitages), sons.wav (musique + bruitages), mix.wav.
 * Aucun rendu MP4. Sert à mesurer (ffmpeg ebur128, volumedetect, scripts/mesures-numbers.py) la voix contre la musique, les coupures et les crêtes.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { sonsEcole } from "../video/histoire/blocs/conte/ecole/sons";
import { sonsToise } from "../video/histoire/blocs/conte/toise/sons";

const out = process.argv[2];
const qui = process.argv[3];
if (!out || !["ecole", "toise"].includes(qui)) throw new Error("Usage : tsx scripts/mix-essai-numbers.ts <dossier-de-sortie> <ecole|toise>");
const id = qui === "ecole" ? "ecole-diapason" : "regle-toise";
fs.mkdirSync(out, { recursive: true });
const SR = 48000;
const FPS = 30;
const PAS = SR / FPS;

const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8"));
const m = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const finNarration = m.mots[m.mots.length - 1].fin;
const dureeVideo = Math.max(m.duree, m.dureeMin ?? 0);
const d = {
  mot: (s: number, k: number) => {
    const l = m.mots.filter((w: { scene: number }) => w.scene === s);
    return l[Math.min(k, l.length - 1)]?.debut ?? 0;
  },
  habitants: [],
  acteur: () => null,
  finNarration,
  fin: dureeVideo,
  ev: {},
};
const sons = (qui === "ecole" ? sonsEcole : sonsToise)(recit, m, [], d as never);
const nbImages = Math.round(dureeVideo * FPS);

/** Décode un fichier (n'importe quelle fréquence) en mono 48 kHz flottant, comme le ferait la chaîne de rendu. */
function lire(file: string): Float32Array {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ar", String(SR), "-ac", "1", "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4).slice();
}
const cache = new Map<string, Float32Array>();
const quant = (v: number) => Number((Math.round(v * 97) / 97).toFixed(3));
function interp(env: Array<[number, number]>, f: number) {
  const xs = env.map((e) => e[0] * FPS);
  if (f <= xs[0]) return env[0][1];
  for (let i = 1; i < xs.length; i++) if (f <= xs[i]) return env[i - 1][1] + ((env[i][1] - env[i - 1][1]) * (f - xs[i - 1])) / (xs[i] - xs[i - 1]);
  return env[env.length - 1][1];
}
const bus = () => new Float32Array(nbImages * PAS);
const musique = bus();
const sfx = bus();
let nMus = 0;
for (const s of sons) {
  const file = path.join("video/public", s.src);
  if (!cache.has(file)) cache.set(file, lire(file));
  const w = cache.get(file)!;
  if (s.boucle) throw new Error(`Son bouclé non pris en charge par l'essai (${s.src})`);
  const debut = Math.max(0, Math.round(s.t * FPS));
  const nf = Math.max(1, Math.min(nbImages, Math.round((s.duree ?? 4) * FPS)));
  const estMus = s.src.includes("stem-");
  if (estMus) nMus++;
  const dst = estMus ? musique : sfx;
  for (let f = 0; f < nf && debut + f < nbImages; f++) {
    const v = s.enveloppe ? quant(s.volume * interp(s.enveloppe, f)) : s.volume;
    if (v === 0) continue;
    for (let j = 0; j < PAS; j++) {
      const i = f * PAS + j;
      if (i >= w.length) break;
      dst[(debut + f) * PAS + j] += w[i] * v;
    }
  }
}
// voix (celle que le moteur joue : minutage.voix)
const voixSrc = path.join("video/public", m.voix);
const vv = lire(voixSrc);
const voix = bus();
voix.set(vv.subarray(0, Math.min(vv.length, voix.length)));

function ecrire(nom: string, ...bs: Float32Array[]) {
  const n = nbImages * PAS;
  const data = Buffer.alloc(n * 8);
  for (let i = 0; i < n; i++) {
    let x = 0;
    for (const b of bs) x += b[i];
    data.writeFloatLE(x, i * 8);
    data.writeFloatLE(x, i * 8 + 4);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(3, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 8, 28);
  h.writeUInt16LE(8, 32);
  h.writeUInt16LE(32, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(out, nom), Buffer.concat([h, data]));
}
ecrire("voix.wav", voix);
ecrire("musique.wav", musique);
ecrire("sfx.wav", sfx);
ecrire("sons.wav", musique, sfx);
ecrire("mix.wav", voix, musique, sfx);
fs.writeFileSync(path.join(out, "sons.json"), JSON.stringify(sons, null, 0));
console.log(`${sons.length} sons (${nMus} tuiles de musique), ${nbImages} images (${(nbImages / FPS).toFixed(2)} s) -> ${out}`);
