/**
 * Sons des lieux « epoques » (introduction) et « rosario » de « La vie de Lionel Messi racontée façon Roblox » : 100 % synthétisés,
 * déterministes, AUCUNE voix, AUCUNE musique. Générés dans video/public/sfx/messi/{epoques,rosario}/ (WAV mono 44,1 kHz).
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-messi-a.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, ajouter, att, avecReverbe, bande, bruit, buf, ecrireWav, expo, norm, passeBas, rng, sin, tic } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-a";
import * as B from "../src/audio/synth-sportif-b";
import * as C from "../src/audio/synth-sportif-c";
import * as D from "../src/audio/synth-sportif-d";
import * as E from "../src/audio/synth-sportif-e";

const RACINE = "video/public/sfx/messi";
const sortie = (lieu: string) => {
  const d = path.join(RACINE, lieu);
  fs.mkdirSync(d, { recursive: true });
  return (nom: string, b: Float32Array, pic: number) => ecrireWav(path.join(d, `${nom}.wav`), norm(b, pic));
};

// ---------------------------------------------------------------------------- synthèses propres à ce script
/** Coup de pied dans un ballon de football (corps sourd + claquement de cuir). */
function frappe(seed = 1, vel = 1) {
  const b = buf(0.4);
  const r = rng(seed);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = vel * (0.9 * sin(95 - 60 * t, t) * expo(t, 0.045) + 0.5 * (r() * 2 - 1) * expo(t, 0.012));
  }
  return passeBas(b, () => 3200);
}
/** Avion de ligne lointain qui passe (grondement filtré qui monte puis s'éloigne, léger Doppler). */
function avion(sec = 7) {
  const env = (t: number) => Math.pow(Math.sin(Math.PI * Math.min(1, t / sec)), 1.6);
  const g = bruit(sec, 71, (t) => 260 + 520 * env(t), (t) => 0.9 * env(t));
  const h = bande(sec, 72, (t) => 900 - 260 * (t / sec), 6, (t) => 0.25 * env(t));
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = g[i] + h[i] + 0.18 * env(t) * sin(118 - 14 * (t / sec), t);
  }
  return b;
}
/** Une pièce de monnaie qui tinte sur une table. */
function piece(seed = 1) {
  const b = buf(0.7);
  const r = rng(seed);
  const f = 2600 + r() * 900;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const rebonds = [0, 0.07, 0.12, 0.155].reduce((s, t0, k) => s + (t >= t0 ? Math.pow(0.55, k) * expo(t - t0, 0.05) : 0), 0);
    b[i] = rebonds * (0.6 * sin(f, t) + 0.3 * sin(f * 2.76, t) + 0.15 * sin(f * 5.4, t)) + 0.1 * (r() * 2 - 1) * expo(t, 0.004);
  }
  return b;
}
/** Petites vagues de fleuve qui clapotent contre le quai (boucle). */
function clapotis(sec = 9) {
  const b = bruit(sec, 81, () => 700, () => 0.25);
  const r = rng(82);
  for (let k = 0; k < sec * 1.6; k++) {
    const t0 = k / 1.6 + r() * 0.4;
    const v = bruit(0.9, 83 + k, (t) => 1400 - 900 * t, (t) => att(t, 0.12) * expo(t, 0.22) * (0.6 + 0.4 * r()));
    ajouter(b, v, t0);
  }
  return b;
}
/** Pages d'un calendrier qui tournent vite. */
function pages(n = 8, pas = 0.42) {
  const b = buf(n * pas + 0.5);
  for (let k = 0; k < n; k++) ajouter(b, E.page(), k * pas, 0.8);
  return b;
}
/** Bourdonnement électrique léger (négatoscope). */
function bourdon(sec = 6) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.5 * sin(100, t) + 0.25 * sin(200, t) + 0.1 * sin(300, t);
  }
  ajouter(b, bruit(sec, 91, () => 3000, () => 0.05), 0);
  return b;
}
/** Seringue : petit clic de capuchon puis souffle très bref (stylisé, discret). */
function capuchon() {
  const b = buf(0.5);
  ajouter(b, tic("tic"), 0, 0.6);
  ajouter(b, bruit(0.25, 95, () => 5000, (t) => att(t, 0.02) * expo(t, 0.06) * 0.15), 0.18);
  return b;
}
/** Tirelire qui se renverse sur la table (choc de céramique creux, quelques pièces légères). */
function tirelire() {
  const b = buf(1.4);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (0.8 * sin(340, t) + 0.4 * sin(910, t) + 0.2 * sin(1730, t)) * expo(t, 0.09);
  }
  ajouter(b, piece(7), 0.12, 0.35);
  return avecReverbe(b, 0.12, 0.6);
}

// ============================================================================ EPOQUES (introduction)
{
  const out = sortie("epoques");
  out("stade-vide", C.salleVide(9.5), 0.42);
  out("grave", C.graveSombre(10), 0.5);
  out("roule", A.roule(2.4), 0.45);
  out("frappe", frappe(1, 1), 0.85);
  out("filet", E.filet(), 0.6);
  for (let n = 0; n < 8; n++) out(`sphere-${n}`, C.carillonTrophee(n % 8), 0.5);
  [0, 1, 2, 3].forEach((n) => out(`coupe-${n}`, C.carillonTrophee(n + 2), 0.55));
  out("montee", C.ventMonte(3.2), 0.5);
  out("scintille", C.scintille(), 0.45);
  out("cascade", E.confettis(3), 0.4);
  out("projecteurs", C.tonnerreLampes(), 0.75);
  out("foule", C.foulePleine(9), 0.5);
  out("clameur", C.clameur(4.6, 1), 0.6);
  out("flashs", E.flashs(3, 23, 14), 0.45);
  out("souffle", C.whoosh(), 0.6);
  out("pas-herbe", A.pas("herbe", 2, 0.8), 0.45);
  out("avion", avion(7), 0.5);
  out("pluie", A.pluie(9, 41), 0.42);
  out("horloge", tic("tic"), 0.5);
  out("horloge-b", tic("toc"), 0.5);
  out("aube", C.souffleAube(9), 0.45);
  out("espoir", C.espoir(6), 0.42);
  out("plongee", C.ventMonte(2.6), 0.55);
}

// ============================================================================ ROSARIO
{
  const out = sortie("rosario");
  out("quartier", A.ville(10, 11), 0.25);
  out("oiseaux", A.oiseaux(10, 12, 18), 0.3);
  out("vent", A.vent(10, 13, 300, 1400, 2), 0.3);
  out("enfants", D.ambianceTerrain("urbain", 9), 0.3);
  for (let i = 0; i < 4; i++) out(`passe-${i}`, frappe(10 + i, 0.6 + 0.1 * i), 0.55);
  out("frappe", frappe(20, 1), 0.8);
  out("filet", E.filet(), 0.55);
  out("filet-bois", C.claque(), 0.55);
  for (let i = 0; i < 3; i++) out(`pas-terre-${i}`, B.pasTerre(30 + i, 0.8), 0.4);
  out("course-terre", B.courseTerre(3, 1), 0.4);
  out("roule-terre", B.rouleTerre(1.6), 0.4);
  out("sifflet", A.sifflet(0.6), 0.35);
  out("applaudir", A.applaudir(2.6, 41, 0.5), 0.45);
  out("bourdon", bourdon(6), 0.18);
  out("lampe", C.lampeOn(), 0.5);
  out("tic", tic("tic"), 0.4);
  out("toc", tic("toc"), 0.4);
  out("pages", pages(8, 0.42), 0.45);
  out("capuchon", capuchon(), 0.35);
  for (let i = 0; i < 3; i++) out(`piece-${i}`, piece(50 + i), 0.45);
  out("tirelire", tirelire(), 0.55);
  out("clapotis", clapotis(9), 0.4);
  out("grillons", A.grillons(10, 61), 0.25);
  out("avion", avion(6), 0.55);
  out("pluie", A.pluie(8, 62), 0.42);
  out("eclaircie", C.espoir(6), 0.42);
  out("nappe-fin", E.nappeFin(12), 0.45);
  out("souffle", C.whoosh(), 0.5);
}
console.log("sfx messi (epoques, rosario) -> " + RACINE);
