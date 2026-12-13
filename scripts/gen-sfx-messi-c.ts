/**
 * Sons des lieux « stade » (scène 3 : premier but 2005, trophées, records, compteurs) et « miami » (scène 6 : 8e Ballon d'Or, Miami, titres,
 * MLS Cup 2025, Coupe du monde 2026, adieux) de « La vie de Lionel Messi racontée façon Roblox » : 100 % synthétisés, déterministes,
 * AUCUNE voix, AUCUNE musique, aucun chant de foule articulé, aucun commentateur.
 * Générés dans video/public/sfx/messi/stade/ et video/public/sfx/messi/miami/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-messi-c.ts`.
 */
import fs from "node:fs";
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, rng, sin } from "../src/audio/synth-numbers";
import * as S from "../src/audio/synth-sportif-e";

const DS = "video/public/sfx/messi/stade";
const DM = "video/public/sfx/messi/miami";
fs.mkdirSync(DS, { recursive: true });
fs.mkdirSync(DM, { recursive: true });
const os = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DS, nom, b, pic);
const om = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DM, nom, b, pic);

const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (...bs: Float32Array[]) => {
  const n = Math.max(...bs.map((b) => b.length));
  const o = new Float32Array(n);
  for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i];
  return o;
};
/** Boucle sans raccord (queue de `xf` secondes fondue sur le début). */
function boucle(b: Float32Array, L: number, xf = 1.2) {
  const n = Math.round(L * SR);
  const x = Math.round(xf * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = b[i];
  for (let i = 0; i < x; i++) {
    const w = i / x;
    o[i] = b[i] * Math.sin((w * Math.PI) / 2) + b[n + i] * Math.cos((w * Math.PI) / 2);
  }
  return o;
}

// ====================================================================== sons propres
/** Coup de sifflet d'arbitre (court, roulé). */
function sifflet(sec = 0.55) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2950 + 60 * Math.sin(TAU * 31 * t);
    ph += (TAU * f) / SR;
    const roule = 0.75 + 0.25 * Math.sin(TAU * 31 * t);
    b[i] = (Math.sin(ph) + 0.18 * Math.sin(2 * ph)) * roule * lisse(t / 0.02) * lisse((sec - t) / 0.06);
  }
  ajouter(b, bande(sec, 701, () => 3000, 1.2, (t) => 0.12 * lisse(t / 0.02) * lisse((sec - t) / 0.06)), 0, 1);
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.002, 0.05);
}
/** Frappe de ballon : choc sourd du cuir + claquement bref. `force` 0 → passe, 1 → tir. */
function frappe(force = 1, seed = 711) {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(mel(150, 110, force) * (1 + 0.9 * expo(t, 0.008)), t) * expo(t, mel(0.05, 0.08, force)) * att(t, 0.0006);
  }
  ajouter(b, bande(0.05, seed, () => mel(1600, 1100, force), 1.3, (t) => expo(t, 0.008)), 0, mel(0.5, 0.9, force));
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0003, 0.12);
}
/** Tic de compteur (déclic bref et clair). */
function tic(f = 2200) {
  const b = buf(0.08);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.5 * sin(f * 1.5, t)) * expo(t, 0.012) * att(t, 0.0003);
  }
  return fondu(b, 0.0002, 0.01);
}
/** Compteur qui défile : tics qui accélèrent puis ralentissent, `sec` secondes. */
function defile(sec: number, seed = 721) {
  const b = buf(sec + 0.2);
  const r = rng(seed);
  let t = 0;
  while (t < sec) {
    const u = t / sec;
    const pas = mel(0.11, 0.035, Math.sin(Math.PI * Math.min(1, u * 1.15)));
    ajouter(b, tic(2000 + r() * 500), t, 0.5 + 0.3 * r());
    t += pas;
  }
  return fondu(b, 0.002, 0.1);
}
/** Choc de domino (dalle qui tombe sur la suivante). */
function domino(seed = 731) {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.7 * sin(95 * (1 + 0.5 * expo(t, 0.01)), t) * expo(t, 0.07) * att(t, 0.0005);
  }
  ajouter(b, bande(0.06, seed, () => 1300, 2.2, (t) => expo(t, 0.012)), 0, 0.8);
  return fondu(avecReverbe(b, 0.3, 0.7, 0.84, 0.5), 0.0003, 0.1);
}
/** Feu d'artifice : départ sifflant, éclatement, crépitements. */
function artifice(seed = 741) {
  const sec = 2.6;
  const b = buf(sec);
  ajouter(b, bande(0.5, seed, (t) => mel(1800, 3400, t / 0.5), 6, (t) => 0.15 * lisse(t / 0.1) * lisse((0.5 - t) / 0.05)), 0, 1);
  const e0 = 0.55;
  for (let i = Math.round(e0 * SR); i < b.length; i++) {
    const t = i / SR - e0;
    b[i] += 0.9 * sin(55 * (1 + 0.6 * expo(t, 0.02)), t) * expo(t, 0.25) * att(t, 0.001);
  }
  ajouter(b, bruit(1.2, seed + 1, () => 900, (t) => expo(t, 0.18)), e0, 0.7);
  const r = rng(seed + 2);
  for (let k = 0; k < 40; k++) ajouter(b, bande(0.02, seed + 10 + k, () => 2500 + r() * 3000, 1.5, (t) => expo(t, 0.004)), e0 + 0.25 + r() * 1.4, 0.2 + r() * 0.3);
  return fondu(avecReverbe(b, 0.45, 1.5, 0.88, 0.45), 0.002, 0.3);
}
/** Coup grave de révélation (« boum »). */
function boum(seed = 751) {
  const b = buf(2.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(48 * (1 + 0.7 * expo(t, 0.04)), t) * expo(t, 0.45) * att(t, 0.002);
  }
  ajouter(b, bruit(0.5, seed, () => 300, (t) => expo(t, 0.1)), 0, 0.5);
  return fondu(avecReverbe(b, 0.4, 1.2, 0.86, 0.5), 0.001, 0.4);
}
/** Souffle du ralenti : grave étiré et air qui s'ouvre. */
function ralenti(sec = 2.4, seed = 761) {
  const b = bande(sec, seed, (t) => mel(260, 900, t / sec), 0.7, (t) => Math.sin((Math.PI * t) / sec) ** 1.2 * 0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += 0.5 * sin(mel(52, 40, t / sec), t) * Math.sin((Math.PI * t) / sec);
  }
  return fondu(avecReverbe(b, 0.4, 1.2, 0.86, 0.45), 0.05, 0.3);
}
/** Bord de mer au couchant : vagues lentes, brise dans les palmes, ville au loin (boucle). */
function mer(L: number, seed = 771) {
  const xf = 1.6;
  const n = L + xf;
  const vagues = bruit(n, seed, (t) => 500 + 380 * Math.max(0, Math.sin(TAU * 0.16 * t)) ** 2, (t) => 0.25 + 0.75 * Math.max(0, Math.sin(TAU * 0.16 * t + 0.4)) ** 3);
  const palmes = bande(n, seed + 1, (t) => 2600 + 600 * Math.sin(TAU * 0.3 * t), 0.7, (t) => 0.1 * (0.6 + 0.4 * Math.sin(TAU * 0.21 * t)));
  const ville = bruit(n, seed + 2, () => 90, () => 0.3);
  return boucle(somme(vagues, palmes, ville), L, xf);
}
/** Survol (caméra qui file au-dessus de la ville). */
function survol(sec = 3.2, seed = 781) {
  const b = bande(sec, seed, (t) => mel(380, 1400, Math.sin((Math.PI * t) / sec)), 0.6, (t) => Math.sin((Math.PI * t) / sec) ** 1.5);
  ajouter(b, bruit(sec, seed + 1, () => 160, (t) => Math.sin((Math.PI * t) / sec) * 0.6), 0, 1);
  return fondu(b, 0.05, 0.3);
}
/** Stade qui se vide / applaudissements lointains et vent doux (boucle, adieux). */
function vent(L: number, seed = 791) {
  const xf = 1.4;
  const n = L + xf;
  const v = bande(n, seed, (t) => 420 + 160 * Math.sin(TAU * 0.09 * t), 0.5, (t) => 0.5 + 0.3 * Math.sin(TAU * 0.13 * t));
  return boucle(somme(v, bruit(n, seed + 1, () => 140, () => 0.35)), L, xf);
}

// ====================================================================== STADE (scène 3)
os("foule", S.foule(12, 801, 0.55), 0.5);
os("foule-calme", S.foule(12, 803, 0.15), 0.36);
os("rugissement", S.rugissement(6.5, 805), 0.85);
os("ovation", S.ovation(9, 807), 0.8);
os("applaudir", S.applaudir(4.5, 809, 0.8), 0.6);
os("flashs", S.flashs(8, 811, 14), 0.35);
os("sifflet", sifflet(), 0.55);
os("frappe", frappe(1, 813), 0.85);
os("passe", frappe(0.25, 815), 0.6);
os("filet", S.filet(), 0.6);
os("ralenti", ralenti(2.4), 0.6);
os("pas-a", S.pasCourse(7), 0.55);
os("pas-b", S.pasCourse(8), 0.55);
[523.25, 659.25, 783.99, 880, 1046.5].forEach((f, i) => os(`tintement-${i}`, S.tintement(f, 2.6), 0.55));
os("boum", boum(), 0.8);
os("defile-2", defile(2.0, 821), 0.45);
os("defile-3", defile(3.2, 823), 0.45);
os("domino", domino(), 0.6);
os("artifice", artifice(), 0.7);
os("artifice-b", artifice(747), 0.6);
os("confettis", S.confettis(5), 0.5);
os("nappe", S.nappeFin(6), 0.4);

// ====================================================================== MIAMI (scène 6)
om("mer", mer(12), 0.45);
om("survol", survol(3.4), 0.55);
om("foule", S.foule(12, 901, 0.6), 0.5);
om("foule-calme", S.foule(12, 903, 0.15), 0.36);
om("rugissement", S.rugissement(6.5, 905), 0.85);
om("ovation", S.ovation(9, 907), 0.8);
om("applaudir", S.applaudir(4.5, 909, 0.8), 0.6);
om("flashs", S.flashs(8, 911, 12), 0.35);
om("sifflet", sifflet(), 0.55);
om("sifflet-fin", sifflet(1.1), 0.5);
om("frappe", frappe(1, 913), 0.85);
om("passe", frappe(0.25, 915), 0.6);
om("filet", S.filet(), 0.6);
om("pas-a", S.pasCourse(9), 0.55);
om("pas-b", S.pasCourse(10), 0.55);
[523.25, 659.25, 783.99, 880, 1046.5].forEach((f, i) => om(`tintement-${i}`, S.tintement(f, 2.6), 0.55));
om("boum", boum(951), 0.8);
om("defile", defile(2.4, 921), 0.45);
om("confettis", S.confettis(5), 0.5);
om("nappe", S.nappeFin(6), 0.4);
om("vent", vent(10), 0.35);
console.log("sons des lieux « stade » et « miami » (Messi) écrits dans", DS, "et", DM);
