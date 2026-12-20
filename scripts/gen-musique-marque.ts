/**
 * Génère la musique de marque (voir src/audio/synth-marque.ts) :
 *  - video/public/musique/marque-melancolique.wav et marque-rapide.wav (44,1 kHz, stéréo, 16 bits, fondus d'entrée et de sortie) ;
 *  - output/musique_marque/marque-melancolique.mp3 et marque-rapide.mp3 (192 kb/s, mêmes fichiers) ;
 *  - video/public/musique/marque-*-boucle.wav : boucles parfaites SANS fondu, d'une durée d'un nombre entier d'images à 30 i/s (3200 et
 *    3250 images), jouées par le moteur (video/histoire/blocs/conte/marque.ts) ; la boucle rapide est à 124,06 BPM au lieu de 124 (inaudible).
 *  - avec `--boucle <dossier>` : copie de ces boucles dans un autre dossier (contrôles).
 * Usage : npx tsx scripts/gen-musique-marque.ts [--boucle <dossier>]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { SR, genererMelancolique, genererRapide } from "../src/audio/synth-marque";

function ecrire(file: string, L: Float32Array, R: Float32Array) {
  const n = L.length;
  const data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), i * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

/** Fondu en cosinus surélevé (sans clic) au début et à la fin. */
function avecFondus(x: Float32Array, entree: number, sortie: number) {
  const y = Float32Array.from(x);
  const ne = Math.round(entree * SR);
  const ns = Math.round(sortie * SR);
  for (let i = 0; i < ne; i++) y[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / ne);
  for (let i = 0; i < ns; i++) y[y.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / ns);
  return y;
}

const iB = process.argv.indexOf("--boucle");
const dossierBoucle = iB > 0 ? process.argv[iB + 1] : "";
const versions = [
  { nom: "marque-melancolique", gen: genererMelancolique, boucle: genererMelancolique, entree: 3, sortie: 5 },
  { nom: "marque-rapide", gen: () => genererRapide(), boucle: () => genererRapide(403200 / 3250), entree: 1.5, sortie: 4 },
];
for (const v of versions) {
  const t = Date.now();
  const { L, R, N, bpm, mesures } = v.gen();
  for (let i = 0; i < N; i++) if (!Number.isFinite(L[i]) || !Number.isFinite(R[i])) throw new Error(`${v.nom} : valeur non finie à ${i}`);
  const wav = path.resolve("video/public/musique", `${v.nom}.wav`);
  ecrire(wav, avecFondus(L, v.entree, v.sortie), avecFondus(R, v.entree, v.sortie));
  const mp3 = path.resolve("output/musique_marque", `${v.nom}.mp3`);
  fs.mkdirSync(path.dirname(mp3), { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", mp3]);
  const bo = v.boucle === v.gen ? { L, R, N } : v.boucle();
  if (Math.abs(bo.N / SR * 30 - Math.round(bo.N / SR * 30)) > 0.01) throw new Error(`${v.nom} : boucle de ${bo.N / SR * 30} images (non entier)`);
  ecrire(path.resolve("video/public/musique", `${v.nom}-boucle.wav`), bo.L, bo.R);
  if (dossierBoucle) ecrire(path.join(dossierBoucle, `${v.nom}-boucle.wav`), bo.L, bo.R);
  console.log(`${v.nom} : ${bpm} BPM, ${mesures} mesures, ${(N / SR).toFixed(3)} s -> ${path.relative(".", wav)}, ${path.relative(".", mp3)} (${((Date.now() - t) / 1000).toFixed(1)} s de calcul)`);
}
