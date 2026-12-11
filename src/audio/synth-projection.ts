/**
 * Bruitages du conte « Dans ce cinéma, l'écran garde un spectateur » (projection) : 100 % synthétisés (déterministes, aucun échantillon externe,
 * AUCUNE voix — ni enregistrée ni imitée —, aucune imitation d'un morceau ou d'un son existant).
 * Générés par `npx tsx scripts/gen-sfx-projection.ts` dans video/public/sfx/projection/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, ecrireManifeste } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.4) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = Math.sin(ph) * amp(t);
  }
  return b;
}
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);

/** Le projecteur : moteur (ronflement à 50 Hz + harmoniques) et cliquetis de la griffe (24 vues/s), boucle de 4 s sans couture. */
function projecteur() {
  const dur = 4;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(50, t) * 0.25 + sin(100, t, 0.4) * 0.18 + sin(150, t, 1.1) * 0.06) * (0.9 + 0.1 * sin(0.5, t));
  }
  const r = rng(77001);
  for (let k = 0; k < 96; k++) {
    const t0 = k / 24;
    const v = 0.5 + 0.25 * r();
    ajouter(b, bande(0.02, 77010 + (k % 7), () => 3200 + 400 * r(), 3, (t) => expo(t, 0.0035) * att(t, 0.0003)), t0, v);
    ajouter(b, bande(0.03, 77020 + (k % 5), () => 900, 2, (t) => expo(t, 0.008) * att(t, 0.0005)), t0 + 0.003, v * 0.6);
  }
  const souffle = bruit(dur, 77030, () => 1800, () => 0.06);
  for (let i = 0; i < b.length; i++) b[i] += souffle[i];
  // raccord de boucle : fondu croisé de 50 ms
  const n = Math.round(0.05 * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
/** Le faisceau « choisit » : nappe cristalline montante + scintillement (la lumière aspire le spectateur). */
function aspire() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(77101);
  for (const [f, a] of [[880, 0.3], [1318.5, 0.22], [1760, 0.16], [2637, 0.1]] as Array<[number, number]>) {
    ajouter(b, osc(dur, (t) => f * (1 + 0.25 * lisse(t / dur)), (t) => lisse(t / 0.5) * lisse((dur - t) / 0.6) * a), 0);
  }
  for (let k = 0; k < 60; k++) {
    const t0 = 0.1 + r() * (dur - 0.4);
    ajouter(b, bande(0.05, 77110 + k, () => 4000 + 4000 * r(), 6, (t) => expo(t, 0.012)), t0, 0.25 * (0.3 + t0 / dur));
  }
  ajouter(b, bande(dur, 77150, (t) => 500 + 3500 * lisse(t / dur), 1.2, (t) => lisse(t / 0.8) * lisse((dur - t) / 0.4) * 0.5), 0);
  return fondu(salle(b, 0.35, 0.86, 0.8), 0.01, 0.4);
}
/** Apparition dans le film : scintillement qui retombe et se pose (accord doux). */
function apparait() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(77201);
  for (let k = 0; k < 40; k++) {
    const t0 = r() * 0.8;
    ajouter(b, bande(0.06, 77210 + k, () => 6000 - 3000 * (t0 / 0.8), 6, (t) => expo(t, 0.015)), t0, 0.2);
  }
  for (const [f, a] of [[523.25, 0.3], [659.25, 0.22], [783.99, 0.18]] as Array<[number, number]>) ajouter(b, osc(dur - 0.5, () => f, (t) => att(t, 0.06) * expo(t, 0.5) * a), 0.5);
  return fondu(salle(b, 0.4, 0.86, 0.8), 0.005, 0.4);
}
/** L'assise d'un fauteuil vide qui se relève et claque (bois + ressort). */
function claque() {
  const b = buf(0.5);
  ajouter(b, coup(0.3, 180, 80, 0.02, 0.05, 0.9), 0.02);
  ajouter(b, eclat(0.08, 77301, 1400, 1.5, 0.012), 0.02, 0.6);
  ajouter(b, osc(0.25, (t) => 620 - 200 * t, (t) => att(t, 0.004) * expo(t, 0.05) * 0.12), 0);
  return fondu(salle(b, 0.25, 0.8, 0.4), 0.001, 0.1);
}
/** Grincement du fauteuil (on s'assoit). */
function grince() {
  const dur = 0.55;
  const b = osc(dur, (t) => 380 + 140 * Math.sin(TAU * 2.2 * t) + 30 * Math.sin(TAU * 31 * t), (t) => lisse(t / 0.05) * lisse((dur - t) / 0.15) * 0.25);
  ajouter(b, bande(dur, 77311, () => 1200, 3, (t) => lisse(t / 0.05) * lisse((dur - t) / 0.15) * 0.3), 0);
  ajouter(b, coup(0.25, 120, 60, 0.03, 0.06, 0.6), 0.3);
  return fondu(salle(b, 0.2, 0.8, 0.3), 0.003, 0.08);
}
/** Le pop-corn qui tombe : seau en carton + grains qui rebondissent. */
function popcorn() {
  const dur = 1.0;
  const b = buf(dur);
  const r = rng(77401);
  ajouter(b, coup(0.2, 220, 120, 0.02, 0.04, 0.6), 0.05);
  ajouter(b, eclat(0.1, 77402, 700, 1.0, 0.02), 0.05, 0.5);
  for (let k = 0; k < 26; k++) {
    const t0 = 0.08 + r() * 0.7;
    ajouter(b, bande(0.03, 77410 + k, () => 2200 + 1800 * r(), 4, (t) => expo(t, 0.005)), t0, 0.35 * (1 - t0 / dur));
  }
  return fondu(salle(b, 0.15, 0.75, 0.2), 0.001, 0.1);
}
/** Pas étouffés sur la moquette. */
function pas(v: number) {
  const b = buf(0.3);
  ajouter(b, coup(0.25, 95 + v * 12, 55, 0.02, 0.05, 0.8), 0);
  ajouter(b, bruit(0.25, 77501 + v, () => 600, (t) => att(t, 0.002) * expo(t, 0.04) * 0.6), 0);
  ajouter(b, bande(0.3, 77511 + v, () => 1300, 0.8, (t) => (t > 0.05 ? expo(t - 0.05, 0.05) * lisse((t - 0.05) / 0.01) : 0) * 0.15), 0);
  return fondu(b, 0.0008, 0.06);
}
/** Pas sur les marches de bois de l'escalier (plus sonores). */
function marche(v: number) {
  const b = buf(0.35);
  ajouter(b, coup(0.3, 150 + v * 20, 70, 0.015, 0.05, 0.9), 0);
  ajouter(b, eclat(0.05, 77601 + v, 900 + v * 200, 1.4, 0.012), 0, 0.5);
  ajouter(b, osc(0.2, (t) => 300 - 80 * t, (t) => att(t, 0.01) * expo(t, 0.06) * 0.08 * v), 0.04);
  return fondu(salle(b, 0.12, 0.7, 0.15), 0.0008, 0.06);
}
/** Porte capitonnée (cabine) : poignée + battant amorti. */
function porte() {
  const b = buf(0.9);
  ajouter(b, eclat(0.04, 77701, 2600, 3, 0.006), 0, 0.5);
  ajouter(b, osc(0.35, (t) => 240 + 90 * t, (t) => lisse(t / 0.04) * lisse((0.35 - t) / 0.1) * 0.12), 0.05);
  ajouter(b, coup(0.4, 110, 50, 0.03, 0.09, 1.0), 0.42);
  ajouter(b, bruit(0.3, 77702, () => 500, (t) => att(t, 0.002) * expo(t, 0.05) * 0.5), 0.42);
  return fondu(salle(b, 0.18, 0.78, 0.3), 0.001, 0.1);
}
/** Le registre : couverture épaisse qui s'ouvre et retombe à plat, souffle de poussière. */
function registre() {
  const b = buf(1.0);
  ajouter(b, bande(0.45, 77801, (t) => 900 + 1200 * t, 1.0, (t) => lisse(t / 0.08) * lisse((0.45 - t) / 0.15) * 0.4), 0);
  ajouter(b, coup(0.35, 130, 60, 0.02, 0.06, 0.8), 0.45);
  ajouter(b, bruit(0.3, 77802, () => 2500, (t) => att(t, 0.002) * expo(t, 0.05) * 0.35), 0.45);
  return fondu(salle(b, 0.12, 0.72, 0.2), 0.002, 0.1);
}
/** Page de papier qui tourne. */
function page() {
  const dur = 0.45;
  const b = bande(dur, 77901, (t) => 2500 + 2500 * Math.sin(Math.PI * t / dur), 0.9, (t) => lisse(t / 0.06) * lisse((dur - t) / 0.12) * 0.6);
  const r = rng(77902);
  for (let k = 0; k < 8; k++) ajouter(b, bande(0.02, 77910 + k, () => 4000 + 3000 * r(), 3, (t) => expo(t, 0.004)), 0.05 + r() * 0.3, 0.25);
  return fondu(b, 0.003, 0.06);
}
/** Plume qui gratte le papier (la ligne écrite à la main). */
function plume() {
  const dur = 1.4;
  const b = buf(dur);
  const r = rng(78001);
  let t0 = 0.02;
  while (t0 < dur - 0.2) {
    const l = 0.06 + 0.12 * r();
    ajouter(b, bande(l, 78010 + Math.floor(t0 * 100), (t) => 3500 + 1500 * Math.sin(TAU * 9 * t), 4, (t) => lisse(t / 0.01) * lisse((l - t) / 0.02) * 0.5), t0);
    t0 += l + 0.02 + 0.05 * r();
  }
  return fondu(b, 0.003, 0.08);
}
/** Extinction des lumières de la salle : relais qui claque, bourdonnement qui retombe. */
function extinction() {
  const dur = 1.6;
  const b = buf(dur);
  ajouter(b, eclat(0.05, 78101, 1800, 2, 0.01), 0, 0.7);
  ajouter(b, coup(0.3, 90, 45, 0.05, 0.08, 0.7), 0);
  ajouter(b, osc(dur, (t) => 100 - 40 * lisse(t / dur), (t) => expo(t, 0.45) * 0.25), 0);
  return fondu(salle(b, 0.3, 0.86, 0.6), 0.001, 0.3);
}
/** Paume contre l'image : contact doux + onde lumineuse (cloche chaude grave). */
function onde() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bruit(0.15, 78201, () => 900, (t) => att(t, 0.003) * expo(t, 0.03) * 0.5), 0);
  for (const [f, a, d] of [[196, 0.4, 1.2], [392, 0.22, 0.8], [587.33, 0.14, 0.6], [784, 0.08, 0.4]] as Array<[number, number, number]>) {
    ajouter(b, osc(dur, () => f, (t) => att(t, 0.03) * expo(t, d) * a * (1 + 0.04 * Math.sin(TAU * 4 * t))), 0.02);
  }
  return fondu(salle(b, 0.4, 0.88, 1.0), 0.003, 0.5);
}
/** Fuite de la salle : fauteuils qui claquent en rafale, pas pressés. */
function fuite() {
  const dur = 2.4;
  const b = buf(dur);
  const r = rng(78301);
  for (let k = 0; k < 9; k++) ajouter(b, claque(), 0.05 + k * 0.17 + r() * 0.08, 0.35 + 0.2 * r());
  for (let k = 0; k < 14; k++) ajouter(b, pas(k % 2), 0.2 + k * 0.14 + r() * 0.04, 0.4);
  return fondu(b, 0.002, 0.3);
}
/** Rumeur de la rue la nuit (lointaine) : souffle filtré lent, boucle de 6 s. */
function rue() {
  const dur = 6;
  const b = bruit(dur, 78401, (t) => 380 + 120 * Math.sin(TAU * t / 6), () => 0.5);
  const n = Math.round(0.08 * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}

export function genererProjection(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("projecteur", projecteur());
  w("aspire", aspire());
  w("apparait", apparait());
  w("claque", claque());
  w("grince", grince());
  w("popcorn", popcorn());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("marche-a", marche(0));
  w("marche-b", marche(1));
  w("porte", porte());
  w("registre", registre());
  w("page", page());
  w("plume", plume());
  w("extinction", extinction());
  w("onde", onde());
  w("fuite", fuite());
  w("rue", rue());
  ecrireManifeste(dir);
}
