/**
 * Mixage d'ESSAI de « Reggae » hors rendu vidéo : place les sons de conte/reggae/sons.ts comme le fait Remotion (Sequence arrondie à
 * l'image, volume constant PAR IMAGE, arrondi à 1/97 quand il y a une enveloppe, comme ffmpegVolumeExpression) et mixe avec la voix.
 *   npx tsx scripts/mix-essai-reggae.ts <dossier-de-sortie> [id]
 * Écrit (WAV float32 stéréo 48 kHz) : voix.wav, musique.wav (pistes « stem- »), sfx.wav (bruitages), sons.wav (musique + bruitages), mix.wav.
 * Aucun rendu MP4. Sert à mesurer (ffmpeg ebur128, volumedetect) la voix contre la musique, les coupures et les crêtes.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { sonsReggae } from "../video/histoire/blocs/conte/reggae/sons";

const out = process.argv[2];
const id = process.argv[3] ?? "reggae-remede";
if (!out) throw new Error("Usage : tsx scripts/mix-essai-reggae.ts <dossier-de-sortie> [id]");
fs.mkdirSync(out, { recursive: true });
const SR = 48000;
const FPS = 30;
const PAS = SR / FPS; // 1600 échantillons par image

const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8"));
const m = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const finNarration = m.mots[m.mots.length - 1].fin;
const fin = Math.max(m.duree, m.dureeMin ?? 61.5, 0);
const dureeVideo = m.dureeMin === undefined && m.duree < 61.5 ? m.duree : fin; // le moteur utilise `dureeMin` s'il est défini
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
const sons = sonsReggae(recit, m, [], d as never);
const nbImages = Math.round(dureeVideo * FPS);

function lireWav(file: string): { ch: Float32Array[]; n: number } {
  const b = fs.readFileSync(file);
  const nch = b.readUInt16LE(22);
  const bits = b.readUInt16LE(34);
  if (bits !== 16) throw new Error(`${file} : 16 bits attendus`);
  const n = (b.readUInt32LE(40) / 2 / nch) | 0;
  const ch = Array.from({ length: nch }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < nch; c++) ch[c][i] = b.readInt16LE(44 + (i * nch + c) * 2) / 32768;
  return { ch, n };
}
const cache = new Map<string, { ch: Float32Array[]; n: number }>();
const quant = (v: number) => Number((Math.round(v * 97) / 97).toFixed(3));
function interp(env: Array<[number, number]>, f: number) {
  const xs = env.map((e) => e[0] * FPS);
  if (f <= xs[0]) return env[0][1];
  for (let i = 1; i < xs.length; i++) if (f <= xs[i]) return env[i - 1][1] + ((env[i][1] - env[i - 1][1]) * (f - xs[i - 1])) / (xs[i] - xs[i - 1]);
  return env[env.length - 1][1];
}
type Bus = { L: Float32Array; R: Float32Array };
const bus = (): Bus => ({ L: new Float32Array(nbImages * PAS), R: new Float32Array(nbImages * PAS) });
const musique = bus();
const sfx = bus();
for (const s of sons) {
  const file = path.join("video/public", s.src);
  if (!cache.has(file)) cache.set(file, lireWav(file));
  const w = cache.get(file)!;
  if (s.boucle) throw new Error(`Son bouclé non pris en charge par l'essai (${s.src}) : l'enveloppe se répète à chaque tour dans Remotion`);
  const debut = Math.max(0, Math.round(s.t * FPS));
  const nf = Math.max(1, Math.min(nbImages, Math.round((s.duree ?? 4) * FPS)));
  const dst = s.src.includes("stem-") ? musique : sfx;
  for (let f = 0; f < nf && debut + f < nbImages; f++) {
    const v = s.enveloppe ? quant(s.volume * interp(s.enveloppe, f)) : s.volume;
    if (v === 0) continue;
    for (let j = 0; j < PAS; j++) {
      const i = f * PAS + j;
      if (i >= w.n) break;
      const o = (debut + f) * PAS + j;
      dst.L[o] += w.ch[0][i] * v;
      dst.R[o] += (w.ch[1] ?? w.ch[0])[i] * v;
    }
  }
}
// voix
const tmpVoix = path.join(out, "voix-brute.f32");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", m.voix ? path.join("histoires/sorties", id, "voix.mp3") : "", "-ar", String(SR), "-ac", "2", "-f", "f32le", tmpVoix]);
const vb = fs.readFileSync(tmpVoix);
const vf = new Float32Array(vb.buffer, vb.byteOffset, vb.byteLength / 4);
const voix = bus();
for (let i = 0; i < vf.length / 2 && i < voix.L.length; i++) {
  voix.L[i] = vf[2 * i];
  voix.R[i] = vf[2 * i + 1];
}
fs.rmSync(tmpVoix);

function ecrire(nom: string, ...bs: Bus[]) {
  const n = nbImages * PAS;
  const data = Buffer.alloc(n * 8);
  for (let i = 0; i < n; i++) {
    let l = 0;
    let r = 0;
    for (const b of bs) {
      l += b.L[i];
      r += b.R[i];
    }
    data.writeFloatLE(l, i * 8);
    data.writeFloatLE(r, i * 8 + 4);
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
console.log(`${sons.length} sons, ${nbImages} images (${(nbImages / FPS).toFixed(2)} s) -> ${out}`);
