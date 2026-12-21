/**
 * Sons des lieux « manchester » (scène 2 fin, scène 3, scène 5 : la ville de briques sous la pluie, le banc et la veste du père, les buts,
 * Moscou 2008, la sphère dorée, l'avion ; le retour de 2021 et le départ de 2022) et « turin » (scène 5 : la Juventus, 2018-2021)
 * de « La vie de Cristiano Ronaldo racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique,
 * aucun chant de foule articulé, aucun commentateur. Générés dans video/public/sfx/ronaldo/manchester/ et video/public/sfx/ronaldo/turin/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ronaldo-c.ts` (affiche la durée de chaque fichier, recopiée dans sons.ts).
 */
import fs from "node:fs";
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, passeBas, rng, sin } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-a";
import * as Bt from "../src/audio/synth-sportif-b";
import * as S from "../src/audio/synth-sportif-e";

const DM = "video/public/sfx/ronaldo/manchester";
const DT = "video/public/sfx/ronaldo/turin";
fs.mkdirSync(DM, { recursive: true });
fs.mkdirSync(DT, { recursive: true });
const durees: Record<string, number> = {};
const ecrire = (dir: string, cle: string) => (nom: string, b: Float32Array, pic: number) => {
  ecrireSfx(dir, nom, b, pic);
  durees[`${cle}/${nom}`] = Math.round((b.length / SR) * 100) / 100;
};
const om = ecrire(DM, "manchester");
const ot = ecrire(DT, "turin");

const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (...bs: Float32Array[]) => {
  const n = Math.max(...bs.map((b) => b.length));
  const o = new Float32Array(n);
  for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i];
  return o;
};
const gain = (b: Float32Array, g: number) => {
  for (let i = 0; i < b.length; i++) b[i] *= g;
  return b;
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
/** Pluie : nappe de bruit, crépitement de gouttes, ruissellement grave (boucle) ; `toits` ajoute des gouttes lourdes sur tôle et ardoise. */
function pluie(L: number, seed: number, force = 1, toits = 0) {
  const xf = 1.2;
  const n = L + xf;
  const s = somme(bruit(n, seed, () => 2600, () => 0.5 * force), bande(n, seed + 1, () => 5200, 0.8, () => 0.18 * force), bruit(n, seed + 2, () => 260, () => 0.25 * force));
  const r = rng(seed + 3);
  for (let k = 0; k < n * 60 * force; k++) ajouter(s, bande(0.015, seed + 10 + (k % 50), () => 2500 + r() * 4000, 1.4, (t) => expo(t, 0.003)), r() * (n - 0.02), 0.08 + r() * 0.14);
  for (let k = 0; k < n * 9 * toits; k++) ajouter(s, bande(0.04, seed + 70 + (k % 30), () => 700 + r() * 900, 2.2, (t) => expo(t, 0.012)), r() * (n - 0.05), 0.12 + r() * 0.12);
  return boucle(s, L, xf);
}
/** Coup de sifflet d'arbitre (roulé). */
function sifflet(sec = 0.55, seed = 3311) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2950 + 60 * Math.sin(TAU * 31 * t);
    ph += (TAU * f) / SR;
    const roule = 0.75 + 0.25 * Math.sin(TAU * 31 * t);
    b[i] = (Math.sin(ph) + 0.18 * Math.sin(2 * ph)) * roule * lisse(t / 0.02) * lisse((sec - t) / 0.06);
  }
  ajouter(b, bande(sec, seed, () => 3000, 1.2, (t) => 0.12 * lisse(t / 0.02) * lisse((sec - t) / 0.06)), 0, 1);
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.002, 0.05);
}
/** Frappe de ballon : `force` 0 → touche, 1 → tir ; `mouille` ajoute une gerbe d'eau. */
function frappe(force = 1, seed = 3331, mouille = 0) {
  const b = buf(0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(mel(170, 110, force) * (1 + 0.9 * expo(t, 0.008)), t) * expo(t, mel(0.03, 0.08, force)) * att(t, 0.0006);
  }
  ajouter(b, bande(0.05, seed, () => mel(1700, 1100, force), 1.3, (t) => expo(t, 0.008)), 0, mel(0.4, 0.9, force));
  if (mouille > 0) ajouter(b, bruit(0.35, seed + 1, () => 3200, (t) => expo(t, 0.07)), 0.005, 0.6 * mouille);
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0003, 0.12);
}
/** Tête : choc mat, plus sourd qu'une frappe. */
function tete(seed = 3341) {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(130 * (1 + 0.6 * expo(t, 0.006)), t) * expo(t, 0.05) * att(t, 0.0008);
  }
  ajouter(b, bande(0.04, seed, () => 900, 1.2, (t) => expo(t, 0.01)), 0, 0.5);
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.0003, 0.12);
}
/** Coup grave sur un score (« boum » feutré). */
function boum(seed = 3351) {
  const b = buf(3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.9 * sin(48 * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.7) * att(t, 0.002);
  }
  ajouter(b, bruit(0.6, seed, () => 180, (t) => expo(t, 0.12)), 0, 0.5);
  return fondu(avecReverbe(b, 0.35, 1.6, 0.88, 0.4), 0.001, 0.4);
}
/** Souffle grave très doux (le drame de 2005 : pas de musique, seulement un grondement sourd qui s'éteint). */
function souffleGrave(sec = 5, seed = 3361) {
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.5 * (sin(41, t) + 0.4 * sin(62, t, 1)) * lisse(t / 0.8) * Math.exp(-Math.max(0, t - 1) / 1.6);
  }
  ajouter(b, bruit(sec, seed, () => 160, (t) => 0.4 * lisse(t / 1) * Math.exp(-t / 2.2)), 0, 1);
  return fondu(avecReverbe(b, 0.3, 1.8, 0.88, 0.4), 0.05, 0.8);
}
/** Pastille qui s'allume sur l'écran géant (son électronique doux). */
function pastille(f = 880) {
  const b = buf(0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.35 * sin(f * 2, t) + 0.15 * sin(f * 3, t)) * expo(t, 0.18) * att(t, 0.002);
  }
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.001, 0.15);
}
/** Compteur mécanique qui défile (cliquetis qui accélèrent puis s'arrêtent). */
function compteur(sec = 1.4, n = 22) {
  const b = buf(sec + 0.4);
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1);
    const t0 = sec * (1 - (1 - u) ** 1.6);
    for (let i = 0; i < 0.03 * SR; i++) {
      const t = i / SR;
      const j = Math.round(t0 * SR) + i;
      if (j < b.length) b[j] += (sin(2400, t) + 0.5 * sin(3700, t)) * expo(t, 0.004) * 0.6;
    }
  }
  return fondu(avecReverbe(b, 0.25, 0.6, 0.8, 0.5), 0.001, 0.15);
}
/** Bus à impériale qui passe : diesel grave, bruit de roulement mouillé, montée puis éloignement (effet Doppler simple). */
function bus(sec = 6, seed = 3371, mouille = 1) {
  const b = buf(sec);
  const tc = sec * 0.42;
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const d = (t - tc) / 1.4;
    const env = 1 / (1 + d * d);
    const f = 38 * (1 + 0.06 * Math.tanh(-d * 1.5));
    ph += (TAU * f) / SR;
    b[i] = env * (0.7 * Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph + 0.4)) * (0.85 + 0.15 * Math.sin(TAU * 7 * t));
  }
  ajouter(b, bruit(sec, seed, (t) => 600 + 500 / (1 + ((t - tc) / 1.2) ** 2), (t) => 0.5 / (1 + ((t - tc) / 1.5) ** 2)), 0, 1);
  if (mouille) ajouter(b, bruit(sec, seed + 1, () => 3800, (t) => 0.35 / (1 + ((t - tc) / 1.0) ** 2)), 0, mouille);
  return fondu(b, 0.3, 0.8);
}
/** Tonnerre lointain (grondement roulant). */
function tonnerre(sec = 5, seed = 3381) {
  const b = bruit(sec, seed, (t) => mel(380, 120, t / sec), (t) => lisse(t / 0.25) * (0.6 + 0.4 * Math.sin(TAU * 1.3 * t)) * Math.exp(-t / 1.6));
  ajouter(b, bruit(sec, seed + 1, () => 70, (t) => lisse(t / 0.4) * Math.exp(-t / 2)), 0, 0.9);
  return fondu(avecReverbe(b, 0.3, 1.6, 0.86, 0.4), 0.05, 0.8);
}
/** Avion de ligne qui décolle : sifflement des réacteurs qui monte, grondement, puis éloignement. */
function avion(sec = 7.5, seed = 3391) {
  const b = buf(sec);
  const env = (t: number) => lisse(t / 2.2) * (t > sec - 2.5 ? lisse((sec - t) / 2.5) : 1);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = mel(1900, 3200, lisse(t / 3.5));
    ph += (TAU * f) / SR;
    b[i] = 0.06 * Math.sin(ph) * env(t);
  }
  ajouter(b, bruit(sec, seed, (t) => mel(400, 1200, lisse(t / 3)), (t) => 0.8 * env(t)), 0, 1);
  ajouter(b, bruit(sec, seed + 1, () => 90, (t) => 0.9 * env(t)), 0, 1);
  return fondu(avecReverbe(b, 0.25, 1.4, 0.86, 0.4), 0.2, 0.6);
}
/** Tram : roulement métallique, grincement des rails, deux coups de cloche. */
function tram(sec = 6, seed = 3401) {
  const tc = sec * 0.45;
  const b = bruit(sec, seed, (t) => 300 + 300 / (1 + ((t - tc) / 1.2) ** 2), (t) => 0.6 / (1 + ((t - tc) / 1.6) ** 2));
  const r = rng(seed + 1);
  for (let k = 0; k < 9; k++) {
    const t0 = tc - 2.2 + k * 0.5 + r() * 0.08;
    ajouter(b, bande(0.06, seed + 10 + k, () => 900, 3, (t) => expo(t, 0.015)), Math.max(0, t0), 0.35 / (1 + ((t0 - tc) / 1.5) ** 2));
  }
  ajouter(b, bande(1.2, seed + 30, (t) => 3100 + 200 * Math.sin(TAU * 3 * t), 18, (t) => 0.12 * Math.sin((Math.PI * t) / 1.2)), tc - 0.2, 1);
  const cloche = (t0: number) => {
    const c = buf(1.6);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(1318, t) + 0.5 * sin(2637, t) + 0.25 * sin(3520, t)) * expo(t, 0.35) * att(t, 0.001) * 0.35;
    }
    ajouter(b, c, t0, 1);
  };
  cloche(0.35);
  cloche(0.72);
  return fondu(avecReverbe(b, 0.25, 1.1, 0.84, 0.5), 0.05, 0.6);
}
/** Cloches d'église lointaines (bronze, trois coups). */
function cloches(sec = 7, seed = 3411) {
  const b = buf(sec);
  [0, 1.6, 3.2].forEach((t0, k) => {
    const f = k === 1 ? 392 : 330;
    for (let i = Math.round(t0 * SR); i < b.length; i++) {
      const t = i / SR - t0;
      b[i] += 0.3 * (sin(f * 0.5, t) * 0.6 + sin(f, t) + 0.5 * sin(f * 1.19, t) + 0.35 * sin(f * 1.5, t) + 0.3 * sin(f * 2, t) + 0.12 * sin(f * 2.51, t)) * expo(t, 1.6) * att(t, 0.003);
    }
  });
  void seed;
  return fondu(passeBas(avecReverbe(b, 0.55, 2.2, 0.9, 0.5), () => 2600), 0.01, 1);
}
/** Drapeaux qui claquent au vent. */
function drapeaux(sec = 4, seed = 3421) {
  const b = buf(sec);
  const r = rng(seed);
  for (let k = 0; k < sec * 7; k++) ajouter(b, bruit(0.08 + r() * 0.06, seed + 5 + k, () => 900 + r() * 1400, (t) => expo(t, 0.03)), r() * (sec - 0.15), 0.25 + r() * 0.35);
  ajouter(b, A.vent(sec, seed + 2, 0.5, 0.25, 2), 0, 0.35);
  return fondu(b, 0.2, 0.6);
}
/** Lacet tiré (frottement court, deux fois). */
function lacets(seed = 3431) {
  const b = buf(1.4);
  [0.1, 0.65].forEach((t0, k) => ajouter(b, bande(0.32, seed + k, (t) => mel(1800, 3400, t / 0.32), 2.5, (t) => Math.sin((Math.PI * t) / 0.32) * 0.5), t0, 1));
  return fondu(b, 0.01, 0.2);
}
/** Arrêt du gardien : choc des gants sur le ballon. */
function arret(seed = 3441) {
  const b = frappe(0.55, seed);
  ajouter(b, bruit(0.12, seed + 1, () => 2400, (t) => expo(t, 0.02)), 0.004, 0.6);
  return b;
}

// ====================================================================== MANCHESTER
om("pluie", pluie(12, 3501, 1, 1), 0.42);
om("pluie-fine", pluie(12, 3511, 0.45), 0.28);
om("ville", A.ville(12, 3521), 0.38);
om("vent", A.vent(12, 3523, 0.55, 0.25, 3), 0.32);
om("foule", S.foule(12, 3525, 0.55), 0.46);
om("foule-nuit", S.foule(12, 3527, 0.8), 0.5);
om("vestiaire", A.couloir(10, 3529), 0.24);
om("salle", A.salle(10, 3531, 0.05), 0.22);
om("rugissement", S.rugissement(6, 3533), 0.82);
om("ovation", S.ovation(8, 3535), 0.8);
om("applaudir", S.applaudir(4, 3537, 0.45), 0.45);
om("applaudir-salle", A.applaudir(4, 3539, 0.5), 0.42);
om("sifflet", sifflet(0.55, 3541), 0.55);
om("sifflet-long", sifflet(1.1, 3543), 0.55);
om("frappe", frappe(1, 3545), 0.85);
om("frappe-mouillee", frappe(1, 3547, 1), 0.85);
om("touche", frappe(0.15, 3549), 0.45);
om("touche-mouillee", frappe(0.15, 3551, 0.6), 0.45);
om("tete", tete(3553), 0.8);
om("arret", arret(3555), 0.75);
om("filet", S.filet(), 0.6);
om("pas-a", S.pasCourse(61), 0.55);
om("pas-b", S.pasCourse(62), 0.55);
om("pave-a", A.pas("asphalte", 63, 1), 0.5);
om("pave-b", A.pas("asphalte", 64, 0.9), 0.5);
om("herbe-a", A.pas("herbe", 65, 1), 0.45);
om("herbe-b", A.pas("herbe", 66, 0.9), 0.45);
om("carrelage-a", A.pas("carrelage", 67, 1), 0.45);
om("carrelage-b", A.pas("carrelage", 68, 0.9), 0.45);
om("bus", bus(6, 3561, 1), 0.6);
om("bus-sec", bus(6, 3563, 0), 0.55);
om("casier", A.casier(3565), 0.55);
om("lacets", lacets(3567), 0.4);
om("porte", S.porte(), 0.55);
om("souffle-grave", souffleGrave(5, 3569), 0.5);
om("coeur", S.coeur(), 0.7);
om("tension", S.tension(8), 0.5);
om("ralenti", S.ralenti(1.8), 0.6);
om("boum", boum(3571), 0.8);
om("pastille", pastille(880), 0.5);
om("pastille-grave", pastille(440), 0.5);
om("compteur", compteur(1.4, 22), 0.45);
om("tintement-a", S.tintement(1046.5, 2.4), 0.45);
om("tintement-b", S.tintement(1318.5, 2.4), 0.45);
om("tintement-c", S.tintement(1568, 2.6), 0.45);
om("confettis", S.confettis(4.5), 0.45);
om("explosion", Bt.explosion(4.5, 3573), 0.85);
om("flashs", S.flashs(4, 3575, 12), 0.4);
om("whoosh", A.whoosh(0.6, 3577), 0.4);
om("avion", avion(7.5, 3579), 0.7);
om("roule", A.roule(3), 0.45);
om("tonnerre", tonnerre(5, 3581), 0.6);

// ====================================================================== TURIN
ot("ville", A.ville(12, 3601), 0.34);
ot("vent", A.vent(12, 3603, 0.5, 0.3, 3), 0.3);
ot("foule", S.foule(12, 3605, 0.6), 0.48);
ot("vestiaire", A.couloir(10, 3607), 0.22);
ot("rugissement", S.rugissement(6, 3609), 0.82);
ot("applaudir", S.applaudir(4, 3611, 0.45), 0.45);
ot("sifflet", sifflet(0.55, 3613), 0.55);
ot("frappe", frappe(1, 3615), 0.85);
ot("touche", frappe(0.15, 3617), 0.45);
ot("filet", S.filet(), 0.6);
ot("pas-a", S.pasCourse(71), 0.55);
ot("pas-b", S.pasCourse(72), 0.55);
ot("pave-a", A.pas("asphalte", 73, 1), 0.5);
ot("pave-b", A.pas("asphalte", 74, 0.9), 0.5);
ot("carrelage-a", A.pas("carrelage", 75, 1), 0.45);
ot("carrelage-b", A.pas("carrelage", 76, 0.9), 0.45);
ot("tram", tram(6, 3619), 0.6);
ot("cloches", cloches(7, 3621), 0.5);
ot("casier", A.casier(3623), 0.55);
ot("whoosh", A.whoosh(0.6, 3625), 0.4);
ot("boum", boum(3627), 0.8);
ot("compteur", compteur(1.4, 22), 0.45);
ot("tintement-a", S.tintement(1046.5, 2.4), 0.45);
ot("tintement-b", S.tintement(1318.5, 2.4), 0.45);
ot("tintement-c", S.tintement(1568, 2.6), 0.45);
ot("drapeaux", drapeaux(4, 3629), 0.45);
ot("confettis", S.confettis(4.5), 0.4);
ot("flashs", S.flashs(4, 3631, 12), 0.38);
ot("ovation", S.ovation(8, 3633), 0.8);
ot("avion", avion(7.5, 3635), 0.6);
ot("sac", gain(A.casier(3637), 0.6), 0.4);

console.log(JSON.stringify(durees));
