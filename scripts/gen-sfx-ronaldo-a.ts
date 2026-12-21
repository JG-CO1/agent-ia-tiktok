/**
 * Sons des lieux « legende » (introduction) et « madere » (aube sur l'île, enfance à Madère, conclusion) de « La vie de Cristiano Ronaldo
 * racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique (seulement des carillons isolés et une nappe
 * grave sans mélodie). Générés dans video/public/sfx/ronaldo/{legende,madere}/ (WAV mono 44,1 kHz).
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ronaldo-a.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import {
  SR, TAU, PARTIELS_CHAUDE, ajouter, att, avecReverbe, bande, bruit, buf, cloche, ecrireWav, expo, fondu, lisse, norm, passeBas, passeHaut,
  pasPierre, reverbe, rng, sin, tic, vent as ventNum,
} from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-a";
import * as B from "../src/audio/synth-sportif-b";
import * as C from "../src/audio/synth-sportif-c";
import * as D from "../src/audio/synth-sportif-d";
import * as E from "../src/audio/synth-sportif-e";

const RACINE = "video/public/sfx/ronaldo";
const sortie = (lieu: string) => {
  const d = path.join(RACINE, lieu);
  fs.mkdirSync(d, { recursive: true });
  return (nom: string, b: Float32Array, pic: number) => ecrireWav(path.join(d, `${nom}.wav`), norm(b, pic));
};

// ---------------------------------------------------------------------------- outils (copiés et adaptés de synth-plage / synth-ferry)
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: "sin" | "scie" = "sin") {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += f(t) / SR;
    const x = forme === "sin" ? Math.sin(TAU * ph) : 2 * (ph - Math.floor(ph + 0.5));
    b[i] = x * amp(t);
  }
  return b;
}
/** Réverbération plein air (courte et sombre ; `taille` > 1 : plus grande). */
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.8, damp = 0.45, taille = 1.0) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp, taille);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
/** Boucle sans clic : la fin (f s) est fondue sur le début. */
function boucle(b: Float32Array, f = 0.4) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
/** Ne garde que la longueur d'origine (après une réverbération), pour une boucle. */
const coupe = (b: Float32Array, n: number) => b.subarray(0, n).slice();
const gain = (b: Float32Array, g: number) => {
  for (let i = 0; i < b.length; i++) b[i] *= g;
  return b;
};
/** Clapot : bruit en bande dont l'enveloppe ondule (vagues qui viennent lécher). */
function clapot(dur: number, seed: number, centre: number, a: number, vitesse = 0.55) {
  const r = rng(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  return bande(dur, seed + 1, (t) => centre * (0.8 + 0.25 * Math.sin(t * 0.9 + ph[0])), 0.9, (t) => a * Math.max(0, Math.sin(TAU * vitesse * t + ph[1]) * 0.6 + Math.sin(TAU * vitesse * 1.7 * t + ph[2]) * 0.4) ** 1.5);
}
/** Grincement (bois / acier) : scie filtrée dont la hauteur glisse. */
function grince(dur: number, f0: number, f1: number, a: number, seed: number) {
  const g = osc(dur, (t) => f0 + (f1 - f0) * lisse(t / dur) + 6 * Math.sin(t * 37), (t) => a * Math.sin((Math.PI * t) / dur) ** 1.2, "scie");
  ajouter(g, bande(dur, seed, (t) => f0 * 3 + 200 * Math.sin(t * 11), 4, (t) => a * 0.4 * Math.sin((Math.PI * t) / dur)), 0);
  passeBas(g, () => 1800);
  return g;
}
/** Un cri de mouette (sifflet glissé rugueux, 2 à 3 syllabes). */
function cri(b: Float32Array, t0: number, f0: number, n: number, seed: number, v = 0.5) {
  const r = rng(seed);
  for (let k = 0; k < n; k++) {
    const d = 0.22 + 0.06 * r();
    const f1 = f0 * (1.25 + 0.1 * r());
    ajouter(b, osc(d, (t) => f0 + (f1 - f0) * Math.sin((Math.PI * t) / d), (t) => att(t, 0.02) * lisse((d - t) / 0.08) * (0.6 + 0.4 * Math.sin(TAU * 38 * t))), t0 + k * 0.27, v);
    ajouter(b, osc(d, (t) => 2 * (f0 + (f1 - f0) * Math.sin((Math.PI * t) / d)), (t) => att(t, 0.02) * lisse((d - t) / 0.08) * 0.25), t0 + k * 0.27, v);
  }
}

// ---------------------------------------------------------------------------- ballon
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
/** Petite touche de jonglage (cou-de-pied) : toc sourd et court, un peu de cuir. */
function touche(seed: number) {
  const b = buf(0.25);
  const r = rng(seed);
  const f = 150 + 25 * r();
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.8 * sin(f * (1 + 0.6 * expo(t, 0.01)), t) * expo(t, 0.03) * att(t, 0.0008) + 0.25 * (r() * 2 - 1) * expo(t, 0.006);
  }
  return fondu(passeBas(b, () => 2600), 0.0005, 0.04);
}
/** Ballon lâché sur les pavés : trois rebonds qui s'amortissent puis roulement. */
function chute() {
  const b = buf(1.8);
  [0, 0.42, 0.72, 0.92, 1.05].forEach((t0, k) => ajouter(b, A.rebond("dalle", Math.pow(0.6, k), 30 + k), t0, 1));
  ajouter(b, gain(A.roule(0.7), 0.25), 1.1);
  return b;
}
/** Frappe au ralenti : élan sourd, impact grave étiré, souffle qui accompagne le vol du ballon. */
function frappeLente() {
  const b = buf(2.6);
  ajouter(b, bande(0.35, 61, (t) => 300 + 900 * (t / 0.35), 0.8, (t) => lisse(t / 0.3) * 0.4), 0);
  const imp = buf(1.6);
  for (let i = 0; i < imp.length; i++) {
    const t = i / SR;
    imp[i] = 0.95 * sin(62 - 25 * t, t) * expo(t, 0.22) * att(t, 0.004) + 0.35 * sin(124, t, 1) * expo(t, 0.09);
  }
  ajouter(b, passeBas(imp, () => 700), 0.3, 1);
  ajouter(b, frappe(62, 0.55), 0.3, 0.6);
  ajouter(b, bande(2.0, 63, (t) => 1800 - 1200 * (t / 2), 0.7, (t) => att(t, 0.15) * lisse((2 - t) / 1.2) * 0.35), 0.35);
  return fondu(avecReverbe(b, 0.35, 1.2, 0.85, 0.5), 0.005, 0.4);
}
/** Filet de ballons lâché sur le sol de la réserve : plusieurs rebonds sourds qui se chevauchent. */
function filetBallons() {
  const b = buf(1.4);
  const r = rng(71);
  for (let k = 0; k < 7; k++) ajouter(b, A.rebond("parquet", 0.5 + 0.5 * r(), 72 + k), 0.03 * k + 0.05 * r() + (k > 4 ? 0.25 : 0), 0.7);
  ajouter(b, bruit(0.4, 79, () => 1600, (t) => att(t, 0.01) * expo(t, 0.1) * 0.25), 0);
  return b;
}

// ---------------------------------------------------------------------------- legende
/** Carillon doré à une hauteur donnée (cloche chaude + octave). */
function carillon(f: number, dur = 3.2) {
  const b = cloche(f, dur, PARTIELS_CHAUDE, 0.8, { frappe: 0.16, brillance: 4200 });
  ajouter(b, cloche(f * 2, dur * 0.65, PARTIELS_CHAUDE, 0.45, { frappe: 0.1 }), 0.04, 0.28);
  return avecReverbe(b, 0.3, 1.2, 0.84, 0.4);
}
/** Accord doux de trois carillons (coupe du capitaine). */
function accord() {
  const b = buf(5);
  [392, 494, 587, 784].forEach((f, k) => ajouter(b, carillon(f, 3.6), k * 0.07, 0.55 - 0.08 * k));
  return b;
}
/** Le brassard descend en tournoyant : souffle qui descend, léger frisson aigu. */
function descente(sec = 2.6) {
  const b = bande(sec, 101, (t) => 2600 - 1900 * lisse(t / sec), 0.9, (t) => lisse(t / 0.4) * lisse((sec - t) / 0.5) * (0.6 + 0.4 * Math.sin(TAU * 2.2 * t)));
  ajouter(b, bande(sec, 102, () => 5200, 2.5, (t) => lisse(t / 0.6) * lisse((sec - t) / 0.6) * 0.15), 0);
  return fondu(b, 0.05, 0.3);
}
/** Le brassard se pose : tissu qui claque doucement + petit choc grave. */
function pose() {
  const b = buf(1.0);
  ajouter(b, bande(0.12, 111, () => 1400, 1.0, (t) => att(t, 0.003) * expo(t, 0.03)), 0, 0.6);
  for (let i = 0; i < b.length; i++) b[i] += 0.45 * sin(90, i / SR) * expo(i / SR, 0.06) * att(i / SR, 0.002);
  ajouter(b, C.scintille(), 0.05, 0.25);
  return fondu(b, 0.001, 0.2);
}
/** Le ballon s'envole : souffle qui monte, sifflement d'air. */
function envol(sec = 3) {
  const b = bande(sec, 121, (t) => 400 + 3200 * lisse(t / sec), 0.8, (t) => lisse(t / 0.2) * lisse((sec - t) / 1.2) * 0.8);
  ajouter(b, frappe(122, 0.7), 0, 0.8);
  return fondu(b, 0.002, 0.5);
}
/** Souffle long et grave (la silhouette entre dans le tunnel). */
function souffleLong(sec = 2.8, seed = 131) {
  return fondu(bruit(sec, seed, (t) => 300 + 500 * Math.sin((Math.PI * t) / sec), (t) => Math.sin((Math.PI * t) / sec) ** 1.5 * 0.7), 0.05, 0.3);
}
/** Pas sous la pluie : semelle sur l'herbe mouillée + éclaboussure. */
function pasMouille(seed: number) {
  const b = A.pas("herbe", seed, 0.9);
  ajouter(b, bande(0.18, 140 + seed, () => 3600, 1.2, (t) => att(t, 0.004) * expo(t, 0.04) * 0.4), 0.01);
  return b;
}
/** Le garçon s'assoit sur le banc de bois. */
function banc() {
  const b = buf(1.1);
  for (let i = 0; i < b.length; i++) b[i] = 0.7 * sin(105, i / SR) * expo(i / SR, 0.07) * att(i / SR, 0.002);
  ajouter(b, grince(0.45, 240, 180, 0.12, 151), 0.08);
  return fondu(avecReverbe(b, 0.12, 0.5), 0.001, 0.2);
}
/** Avion de ligne lointain qui passe (grondement filtré qui monte puis s'éloigne). */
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

// ---------------------------------------------------------------------------- madere : mer, port, ferry
/** Ressac sur les galets : vagues toutes les ~4,6 s, nappe d'écume, cailloux roulés ; boucle 9,2 s. */
function ressac(seed = 81001, loin = false) {
  const dur = 9.2 + 0.25;
  const b = buf(dur);
  ajouter(b, bruit(dur, seed, () => 420, () => 0.12), 0);
  for (const [t0, v, s] of [[0.3, 1, seed + 10], [4.9, 0.85, seed + 20]] as Array<[number, number, number]>) {
    ajouter(b, bruit(4.3, s, (t) => 300 + 2600 * Math.exp(-Math.pow((t - 1.1) / 0.5, 2)), (t) => lisse(t / 0.9) * (0.25 + 0.75 * expo(Math.max(0, t - 1.0), 0.9)) * lisse((4.3 - t) / 0.8)), t0, v);
    ajouter(b, bande(4.0, s + 3, (t) => 3800 - 1200 * lisse(t / 3), 1.2, (t) => lisse((t - 0.9) / 0.3) * expo(Math.max(0, t - 1.2), 1.1) * 0.35), t0, v);
    if (!loin) {
      // galets roulés par le reflux
      const r = rng(s + 7);
      for (let k = 0; k < 26; k++) ajouter(b, bande(0.03, s + 40 + k, () => 2200 + 1800 * r(), 1.6, (t) => att(t, 0.001) * expo(t, 0.008)), t0 + 2.2 + 1.8 * r(), 0.12);
    }
  }
  const o = boucle(b, 0.25);
  return loin ? passeBas(o, () => 900) : o;
}
/** Les vagues qui frappent le mur de la promenade : coups sourds, gerbe, ressac ; boucle ~10 s. */
function vaguesMur() {
  const dur = 10.6;
  const b = buf(dur);
  ajouter(b, bruit(dur, 95101, (t) => 900 + 500 * Math.sin(t * 0.5), (t) => 0.28 * (0.7 + 0.3 * Math.sin(t * 0.6 + 1))), 0);
  ajouter(b, clapot(dur, 95102, 520, 0.4, 0.31), 0);
  for (const t0 of [0.6, 4.1, 7.4]) {
    ajouter(b, osc(0.9, (t) => 52 - 15 * t, (t) => 0.55 * expo(t, 0.2) * att(t, 0.02)), t0);
    ajouter(b, bruit(1.6, 95110 + t0 * 10, (t) => 3200 - 1800 * (t / 1.6), (t) => att(t, 0.05) * expo(t, 0.45) * 0.5), t0 + 0.05);
  }
  passeHaut(b, 35);
  return boucle(humide(b, 0.25, 0.3, 0.75), 0.6);
}
/** Vent marin large (deux couches). */
function ventLarge() {
  const b = ventNum(8, 95201, 380);
  const s = ventNum(8, 95202, 1150);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.9 + s[i] * 0.25;
  return b;
}
/** Mouettes : quelques cris espacés sur 10 s (boucle), avec écho de bord de mer. */
function mouettes() {
  const L = 10;
  const b = buf(L + 0.6);
  cri(b, 0.4, 1150, 3, 82001, 0.5);
  cri(b, 3.1, 1380, 2, 82002, 0.35);
  cri(b, 6.2, 1250, 3, 82003, 0.42);
  cri(b, 8.6, 1500, 1, 82004, 0.25);
  return boucle(coupe(humide(b, 0.35, 0.6), b.length), 0.6);
}
/** Le port : clapotis contre le quai, amarres qui grincent, une mouette ; boucle 9 s. */
function port() {
  const dur = 9.4;
  const b = buf(dur);
  ajouter(b, clapot(dur, 95401, 700, 0.35, 0.42), 0);
  ajouter(b, bruit(dur, 95403, () => 400, () => 0.12), 0);
  const r = rng(95404);
  for (let k = 0; k < 3; k++) ajouter(b, grince(0.7 + 0.4 * r(), 160 + 80 * r(), 120 + 60 * r(), 0.12, 95410 + k), 0.6 + k * 3 + r());
  const m = buf(1.2);
  cri(m, 0, 1300, 2, 95420, 0.25);
  ajouter(b, passeBas(m, () => 2600), 4.2);
  return boucle(coupe(humide(b, 0.35, 0.3, 0.75, 0.5, 1.4), b.length), 0.4);
}
/** Le moteur diesel du ferry : ronronnement grave, harmoniques ; boucle 9 s. */
function moteur() {
  const dur = 9.4;
  const b = buf(dur);
  const fc = 11.25;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const coup = Math.max(0, Math.sin(TAU * fc * t)) ** 6;
    b[i] = 0.32 * Math.sin(TAU * 45 * t) * (0.6 + 0.4 * coup) + 0.16 * Math.sin(TAU * 90.3 * t + 1) + 0.07 * Math.sin(TAU * 135 * t) * coup;
  }
  ajouter(b, bruit(dur, 95001, () => 140, (t) => 0.7 * (0.75 + 0.25 * Math.max(0, Math.sin(TAU * fc * t)) ** 4)), 0);
  ajouter(b, clapot(dur, 95003, 900, 0.18, 0.5), 0);
  passeBas(b, () => 1100);
  return boucle(b, 0.5);
}
/** La corne du ferry : quinte grave, attaque soufflée, longue extinction. */
function corne(loin = false) {
  const dur = 4.0;
  const b = buf(dur);
  const env = (t: number) => att(t, 0.18) * lisse((3.0 - t) / 0.7);
  for (const [f, a] of [[98, 0.5], [147, 0.32], [196, 0.16], [294, 0.07]] as Array<[number, number]>) ajouter(b, osc(dur, (t) => f * (1 + 0.004 * Math.sin(t * 5)), (t) => a * env(t), "scie"), 0);
  passeBas(b, () => (loin ? 500 : 900));
  ajouter(b, bruit(dur, 95601, () => 500, (t) => 0.15 * env(t)), 0);
  return fondu(humide(b, loin ? 0.9 : 0.6, loin ? 2.2 : 1.6, 0.88, 0.55, 1.8), 0.01, 0.6);
}

// ---------------------------------------------------------------------------- madere : la maison, la rue
/** Neige d'une vieille télévision : souffle blanc + bourdon de tube ; boucle 6 s. */
function tvNeige() {
  const b = passeHaut(bruit(6.5, 201, () => 9000, () => 0.5), 600);
  for (let i = 0; i < b.length; i++) b[i] += 0.06 * sin(50, i / SR) + 0.03 * sin(15734 / 8, i / SR);
  return boucle(b, 0.5);
}
/** Bouton de la télévision : clic mécanique + petit « pop » de tube. */
function clicTv() {
  const b = buf(0.6);
  ajouter(b, tic("tic"), 0, 0.8);
  ajouter(b, bande(0.3, 211, () => 4200, 1.2, (t) => att(t, 0.01) * expo(t, 0.05) * 0.4), 0.08);
  for (let i = 0; i < b.length; i++) b[i] += 0.3 * sin(60, i / SR) * expo(i / SR, 0.05);
  return b;
}
/** Le vieux film à la télé : galop de chevaux et vent, entendus à travers un petit haut-parleur (sans musique ni voix) ; boucle 8 s. */
function tvWestern() {
  const L = 8;
  const b = buf(L + 0.6);
  ajouter(b, bruit(L + 0.6, 221, () => 900, (t) => 0.25 + 0.1 * Math.sin(t * 1.3)), 0);
  const r = rng(222);
  for (let t = 0.1; t < L + 0.4; t += 0.36) {
    [0, 0.07, 0.17].forEach((d, k) => ajouter(b, bande(0.08, 230 + Math.round(t * 100) + k, () => 700 + 200 * r(), 1.2, (x) => att(x, 0.002) * expo(x, 0.02)), t + d, 0.6 - 0.1 * k));
  }
  passeHaut(b, 320);
  passeBas(b, () => 3000);
  return boucle(b, 0.6);
}
/** Le toit de tôle qui craque / la tôle qui vibre. */
function tole(seed = 241) {
  const b = buf(1.4);
  const r = rng(seed);
  for (let k = 0; k < 4; k++) {
    const t0 = 0.03 + 0.09 * k + 0.04 * r();
    const c = buf(1.0);
    const f = 380 + 260 * r();
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (0.5 * sin(f, t) + 0.3 * sin(f * 2.71, t, 1) + 0.2 * sin(f * 4.13, t, 2)) * expo(t, 0.12) * att(t, 0.001);
    }
    ajouter(b, c, t0, 0.5 - 0.08 * k);
  }
  ajouter(b, bruit(0.2, seed + 9, () => 3000, (t) => expo(t, 0.03) * 0.3), 0);
  return fondu(avecReverbe(b, 0.15, 0.5), 0.001, 0.2);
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
/** Casserole qui mijote : bouillonnement doux + souffle du gaz ; boucle 6 s. */
function casserole() {
  const L = 6;
  const b = bruit(L + 0.5, 251, () => 1800, () => 0.12);
  const r = rng(252);
  for (let k = 0; k < (L + 0.5) * 22; k++) {
    const f = 500 + 900 * r();
    ajouter(b, osc(0.05, (t) => f * (1 + 4 * t), (t) => Math.sin((Math.PI * t) / 0.05) * 0.25), r() * (L + 0.4), 0.5 + 0.5 * r());
  }
  return boucle(b, 0.5);
}
/** Le seau posé par terre : choc de métal creux + eau qui ballotte. */
function seau() {
  const b = buf(1.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (0.5 * sin(310, t) + 0.3 * sin(740, t, 1) + 0.15 * sin(1380, t, 2)) * expo(t, 0.09) * att(t, 0.001);
  }
  ajouter(b, clapot(1.0, 261, 700, 0.4, 2.2), 0.08);
  return fondu(avecReverbe(b, 0.18, 0.4), 0.001, 0.2);
}
/** Chaise tirée sur le carrelage. */
function chaise() {
  const b = buf(0.7);
  ajouter(b, grince(0.4, 300, 220, 0.25, 271), 0);
  ajouter(b, bande(0.4, 272, () => 1100, 1.0, (t) => lisse(t / 0.05) * lisse((0.4 - t) / 0.1) * 0.3), 0);
  for (let i = 0; i < b.length; i++) b[i] += 0.35 * sin(120, i / SR) * (i / SR > 0.42 ? expo(i / SR - 0.42, 0.05) : 0);
  return fondu(avecReverbe(b, 0.15, 0.4), 0.002, 0.15);
}
/** Le volet de bois qui s'ouvre : grincement de gond puis battant contre le mur. */
function volet() {
  const b = buf(1.4);
  ajouter(b, grince(0.6, 520, 380, 0.22, 281), 0);
  const c = buf(0.6);
  for (let i = 0; i < c.length; i++) c[i] = 0.7 * sin(150, i / SR) * expo(i / SR, 0.05) * att(i / SR, 0.001);
  ajouter(c, bande(0.05, 282, () => 1600, 1.4, (t) => expo(t, 0.01)), 0, 0.6);
  ajouter(b, c, 0.62);
  return fondu(avecReverbe(b, 0.22, 0.6), 0.002, 0.2);
}
/** Atterrissage d'un saut (depuis le rebord) : choc mat + gravillons. */
function saut() {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) b[i] = 0.9 * sin(78, i / SR) * expo(i / SR, 0.07) * att(i / SR, 0.002);
  ajouter(b, B.pasTerre(291, 1), 0, 0.7);
  return fondu(b, 0.001, 0.08);
}
/** Survol de l'île au couchant : vent large qui gonfle puis s'en va. */
function survol(sec = 5) {
  const b = bruit(sec, 301, (t) => 280 + 900 * Math.sin((Math.PI * t) / sec), (t) => Math.sin((Math.PI * t) / sec) ** 1.3 * 0.7);
  ajouter(b, bande(sec, 302, (t) => 1500 + 900 * Math.sin((Math.PI * t) / sec), 1.5, (t) => Math.sin((Math.PI * t) / sec) ** 2 * 0.25), 0);
  return fondu(b, 0.1, 0.6);
}
/** Clameur lointaine d'un stade (porte par le vent) : foule sans paroles, très filtrée. */
function stadeLoin() {
  const f = C.foulePleine(4.5);
  const b = buf(4.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (f[i] ?? 0) * lisse(t / 1.0) * lisse((4.5 - t) / 1.4);
  }
  return humide(passeBas(b, () => 900), 0.5, 1.0, 0.85, 0.5, 1.6);
}

// ============================================================================ LEGENDE (introduction)
{
  const out = sortie("legende");
  out("stade-vide", C.salleVide(9.5), 0.42);
  out("grave", C.graveSombre(10), 0.5);
  out("roule", A.roule(2.4), 0.45);
  [587, 659, 784, 880, 988].forEach((f, n) => out(`sphere-${n}`, carillon(f), 0.5));
  [392, 440, 494, 587, 659].forEach((f, n) => out(`coupe-${n}`, carillon(f, 3.6), 0.55));
  out("descente", descente(2.6), 0.42);
  out("pose", pose(), 0.55);
  out("accord", accord(), 0.55);
  [659, 784, 880, 988, 1175, 1319].forEach((f, n) => out(`globe-${n}`, carillon(f, 2.8), 0.48));
  out("envol", envol(3), 0.6);
  out("scintille", C.scintille(), 0.45);
  out("whoosh", C.whoosh(), 0.6);
  out("souffle", souffleLong(2.8), 0.5);
  out("pas-herbe", A.pas("herbe", 2, 0.8), 0.45);
  out("pluie", A.pluie(9, 41), 0.42);
  out("frappe", frappe(1, 1), 0.85);
  out("filet", E.filet(), 0.6);
  out("pas-mouille", pasMouille(3), 0.45);
  out("banc", banc(), 0.55);
  out("tension", B.tension(3, 51), 0.45);
  out("avion", avion(7), 0.5);
  out("aube", C.souffleAube(8), 0.45);
  out("espoir", C.espoir(6), 0.42);
  out("plongee", C.ventMonte(2.6), 0.55);
}

// ============================================================================ MADERE
{
  const out = sortie("madere");
  // ambiances (boucles)
  out("ressac", ressac(81001), 0.45);
  out("ressac-loin", ressac(81101, true), 0.4);
  out("vagues-mur", vaguesMur(), 0.5);
  out("vent", A.vent(10, 13, 300, 1400, 2), 0.3);
  out("vent-large", ventLarge(), 0.35);
  out("mouettes", mouettes(), 0.4);
  out("rue", A.ville(10, 11), 0.25);
  out("oiseaux", A.oiseaux(10, 12, 18), 0.3);
  out("enfants", D.ambianceTerrain("urbain", 9), 0.3);
  out("port", port(), 0.42);
  out("salle", A.salle(10, 15, 0.05), 0.3);
  out("interieur", A.chambre(10, 16), 0.25);
  out("tv-neige", tvNeige(), 0.3);
  out("tv-western", tvWestern(), 0.35);
  out("casserole", casserole(), 0.3);
  out("moteur-ferry", moteur(), 0.45);
  out("pluie", A.pluie(8, 62), 0.42);
  // ballon
  out("chute", chute(), 0.6);
  out("prise", B.priseBalle(), 0.55);
  for (let i = 0; i < 3; i++) out(`rebond-${i}`, touche(20 + i), 0.5);
  for (let i = 0; i < 4; i++) out(`passe-${i}`, frappe(10 + i, 0.6 + 0.1 * i), 0.55);
  out("frappe", frappe(20, 1), 0.8);
  out("frappe-lente", frappeLente(), 0.8);
  out("filet", E.filet(), 0.55);
  out("applaudir", A.applaudir(2.6, 41, 0.5), 0.45);
  out("sifflet", A.sifflet(0.6), 0.35);
  out("course-terre", B.courseTerre(3, 1), 0.4);
  // pas
  for (let i = 0; i < 2; i++) out(`pas-beton-${i}`, A.pas("asphalte", 30 + i, 0.8), 0.4);
  for (let i = 0; i < 2; i++) out(`pas-pierre-${i}`, pasPierre(i + 1), 0.4);
  out("pas-plancher-0", A.pas("plancher", 33, 0.8), 0.4);
  // maison, rue
  out("clic-tv", clicTv(), 0.45);
  out("tole", tole(), 0.45);
  for (let i = 0; i < 3; i++) out(`piece-${i}`, piece(50 + i), 0.45);
  out("seau", seau(), 0.5);
  out("porte", E.porte(), 0.5);
  out("filet-ballons", filetBallons(), 0.55);
  out("chaise", chaise(), 0.45);
  out("volet", volet(), 0.5);
  out("saut", saut(), 0.55);
  // port, ferry, conclusion
  out("corne", corne(false), 0.6);
  out("corne-loin", corne(true), 0.5);
  out("survol", survol(5), 0.5);
  out("stade-loin", stadeLoin(), 0.45);
  out("scintille", C.scintille(), 0.45);
  out("eclaircie", C.espoir(6), 0.42);
  out("espoir", C.espoir(5), 0.42);
  out("nappe-fin", E.nappeFin(17), 0.45);
  out("whoosh", C.whoosh(), 0.55);
  out("souffle", A.whoosh(1.2, 7), 0.5);
}
console.log("sfx ronaldo (legende, madere) -> " + RACINE);
