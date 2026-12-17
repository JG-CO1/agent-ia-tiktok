/**
 * Bruitages du conte « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) : 100 % synthétisés
 * (déterministes, aucun échantillon externe, AUCUNE voix). Générés par `npx tsx scripts/gen-sfx-supermarche.ts` dans video/public/sfx/supermarche/
 * (crête ≈ −3 dBFS, fondus de 2-5 ms).
 * Roulettes sur le carrelage et sur le bitume (boucles), le grincement du caddie 7 (deux variantes), le choc métallique du caddie (talons),
 * le choc contre une porte de bois, le bip de caisse, les portes automatiques, le bourdonnement des néons (boucle), l'ambiance du magasin
 * (boucle), le carillon d'annonce, la chaîne et le cadenas, la descente de la colline, la porte de la chambre froide, un battement de cœur,
 * des pas sur le carrelage, l'ambiance du parking (boucle), le vent de la colline (boucle), les grillons de la rue (boucle), le scintillement
 * du souvenir.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, ecrireSfx, murmure, vent as ventN } from "./synth-numbers";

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
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.8) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.4, 1.2);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
function boucle(b: Float32Array, f = 0.3) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
/** Tintement métallique (partiels inharmoniques), pour fils de fer, chaîne, cadenas. */
function tinte(f: number, dur: number, tau: number, amp = 1) {
  const p: Array<[number, number]> = [[1, 1], [2.76, 0.5], [5.4, 0.3], [8.93, 0.16]];
  return osc(dur, () => 0, () => 0).map((_, i) => {
    const t = i / SR;
    let s = 0;
    for (const [r, a] of p) s += a * Math.sin(TAU * f * r * t) * expo(t, tau / r ** 0.5);
    return s * amp * att(t, 0.001);
  });
}

/** Roulettes sur le carrelage : roulement sourd, clics réguliers des joints, cliquetis du panier ; boucle de 4 s. */
function roulettes() {
  const dur = 4.3;
  const b = buf(dur);
  ajouter(b, bande(dur, 61001, () => 180, 0.9, () => 0.35), 0);
  ajouter(b, bande(dur, 61002, () => 1100, 2.5, (t) => 0.08 * (0.7 + 0.3 * Math.sin(t * 7.1))), 0);
  const r = rng(61003);
  for (let t0 = 0.05; t0 < dur - 0.1; t0 += 0.17 + 0.02 * r()) {
    ajouter(b, bande(0.05, 61004 + Math.round(t0 * 100), () => 700, 3, (t) => 0.5 * expo(t, 0.012)), t0);
    if (r() < 0.35) ajouter(b, tinte(2400 + 600 * r(), 0.12, 0.03, 0.08), t0 + 0.03);
  }
  return boucle(b, 0.3);
}
/** Roulettes sur le bitume : grain rugueux, petits cailloux ; boucle de 4 s. */
function roulettesBitume() {
  const dur = 4.3;
  const b = buf(dur);
  ajouter(b, bande(dur, 61101, () => 260, 0.7, (t) => 0.4 * (0.8 + 0.2 * Math.sin(t * 3.3))), 0);
  const g = aigu(dur, 61102, () => 0.05);
  passeBas(g, () => 3200);
  ajouter(b, g, 0);
  const r = rng(61103);
  for (let t0 = 0.05; t0 < dur - 0.1; t0 += 0.05 + 0.2 * r()) ajouter(b, bande(0.03, 61104 + Math.round(t0 * 1000), () => 1600 + 900 * r(), 2, (t) => 0.25 * r() * expo(t, 0.006)), t0);
  for (let t0 = 0.3; t0 < dur - 0.2; t0 += 0.5 + 0.4 * r()) ajouter(b, tinte(2100 + 500 * r(), 0.12, 0.035, 0.06), t0);
  return boucle(b, 0.3);
}
/** Le grincement du caddie 7 : la roulette avant voilée, deux couinements qui montent (« hiii-ii »). */
function grince(v: number) {
  const dur = 0.6;
  const f0 = v ? 1750 : 1500;
  const b = osc(dur, (t) => f0 + (v ? 520 : 380) * Math.sin(Math.min(1, t / 0.5) * 2.6) + 60 * Math.sin(t * 80), (t) => {
    const e = lisse(t / 0.04) * lisse((dur - t) / 0.1);
    const coupe = v ? (t > 0.24 && t < 0.3 ? 0.15 : 1) : 1;
    return 0.5 * e * coupe * (0.75 + 0.25 * Math.sin(t * 190));
  });
  const h = osc(dur, (t) => 2.01 * (f0 + (v ? 520 : 380) * Math.sin(Math.min(1, t / 0.5) * 2.6)), (t) => 0.16 * lisse(t / 0.05) * lisse((dur - t) / 0.1));
  ajouter(b, h, 0);
  ajouter(b, bande(dur, 61201 + v, () => 2600, 4, (t) => 0.12 * lisse(t / 0.05) * lisse((dur - t) / 0.1)), 0);
  return fondu(humide(b, 0.18, 0.3));
}
/** Choc du caddie contre les talons / un tibia : coup sourd + fils de fer qui sonnent. */
function choc() {
  const dur = 0.7;
  const b = osc(dur, (t) => 110 * (1 - 0.3 * Math.min(1, t / 0.1)), (t) => 0.9 * expo(t, 0.05) * att(t, 0.002));
  ajouter(b, bande(0.15, 61301, () => 900, 1.5, (t) => 0.8 * expo(t, 0.02)), 0);
  ajouter(b, tinte(1460, 0.6, 0.18, 0.3), 0.004);
  ajouter(b, tinte(2230, 0.5, 0.12, 0.2), 0.012);
  ajouter(b, tinte(3170, 0.4, 0.08, 0.12), 0.02);
  return fondu(humide(b, 0.12, 0.3));
}
/** Choc contre la porte d'entrée en bois : coup creux de porte, vitre qui vibre, panier qui tinte. */
function bonk() {
  const dur = 0.8;
  const b = osc(dur, (t) => 92 + 30 * expo(t, 0.02), (t) => 1.0 * expo(t, 0.09) * att(t, 0.002));
  ajouter(b, bande(0.3, 61401, () => 420, 2, (t) => 0.9 * expo(t, 0.04)), 0);
  ajouter(b, bande(0.4, 61402, () => 3200, 6, (t) => 0.08 * expo(t, 0.12)), 0.01);
  ajouter(b, tinte(1680, 0.5, 0.12, 0.18), 0.006);
  return fondu(humide(b, 0.25, 0.5));
}
/** Bip de caisse. */
function bip() {
  const b = osc(0.16, () => 2860, (t) => 0.5 * lisse(t / 0.004) * lisse((0.16 - t) / 0.01));
  return fondu(humide(b, 0.1, 0.2));
}
/** Portes automatiques qui coulissent : moteur, souffle d'air, butée. */
function portes() {
  const dur = 1.5;
  const b = osc(dur, (t) => 140 + 25 * lisse(t / 0.3), (t) => 0.18 * lisse(t / 0.08) * lisse((1.05 - t) / 0.2));
  ajouter(b, osc(dur, (t) => 282 + 50 * lisse(t / 0.3), (t) => 0.06 * lisse(t / 0.08) * lisse((1.05 - t) / 0.2)), 0);
  ajouter(b, bande(dur, 61501, (t) => 700 + 900 * lisse(t / 0.8), 0.8, (t) => 0.4 * Math.sin(Math.PI * Math.min(1, t / 1.1)) ** 2), 0);
  ajouter(b, bande(0.2, 61502, () => 300, 1.5, (t) => 0.3 * expo(t, 0.03)), 1.0);
  return fondu(humide(b, 0.15, 0.4));
}
/** Bourdonnement des néons (100 Hz et harmoniques, grésillement) ; boucle de 6 s. */
function neons() {
  const dur = 6.3;
  const b = buf(dur);
  for (const [h, a] of [[100, 0.3], [200, 0.18], [300, 0.1], [500, 0.05], [700, 0.03]] as Array<[number, number]>) ajouter(b, osc(dur, () => h, (t) => a * (0.85 + 0.15 * Math.sin(t * 0.9 + h))), 0);
  const g = aigu(dur, 61601, (t) => 0.025 * (0.6 + 0.4 * Math.sin(t * 2.3)));
  passeHaut(g, 4000);
  ajouter(b, g, 0);
  return boucle(b, 0.3);
}
/** Ambiance du magasin : murmures lointains, chariots au loin, bips épars ; boucle de 8 s. */
function magasin() {
  const dur = 8.4;
  const b = buf(dur);
  const m = murmure(dur, 61701, 14);
  passeBas(m, () => 1600);
  ajouter(b, m, 0, 0.5);
  ajouter(b, bande(dur, 61702, () => 220, 0.7, (t) => 0.12 * (0.7 + 0.3 * Math.sin(t * 0.7))), 0);
  for (const t0 of [1.2, 3.9, 6.6]) ajouter(b, osc(0.12, () => 2860, (t) => 0.05 * lisse(t / 0.004) * lisse((0.12 - t) / 0.01)), t0);
  return boucle(humide(b, 0.25, 0.4).subarray(0, b.length).slice(), 0.4);
}
/** Carillon d'annonce du magasin (« ding-dong »). */
function ding() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, cloche(784, 2.0, PARTIELS_BRONZE, 0.9, { frappe: 0.2 }), 0, 0.5);
  ajouter(b, cloche(622, 2.0, PARTIELS_BRONZE, 1.0, { frappe: 0.2 }), 0.42, 0.5);
  return fondu(humide(b, 0.3, 0.6));
}
/** La chaîne qu'on passe dans les barreaux : cliquetis de maillons. */
function chaine() {
  const dur = 1.3;
  const b = buf(dur);
  const r = rng(61801);
  for (let t0 = 0.02; t0 < 1.1; t0 += 0.02 + 0.07 * r()) ajouter(b, tinte(1900 + 2400 * r(), 0.15, 0.025 + 0.03 * r(), 0.25 + 0.35 * r()), t0);
  ajouter(b, bande(dur, 61802, () => 3000, 1.5, (t) => 0.06 * lisse(t / 0.05) * lisse((1.1 - t) / 0.2)), 0);
  return fondu(humide(b, 0.15, 0.3));
}
/** Le cadenas qui se ferme : clac sec + petit tintement. */
function cadenas() {
  const b = buf(0.5);
  ajouter(b, bande(0.04, 61901, () => 2600, 2, (t) => 1.0 * expo(t, 0.005)), 0);
  ajouter(b, bande(0.04, 61902, () => 1800, 2, (t) => 0.8 * expo(t, 0.006)), 0.05);
  ajouter(b, tinte(3300, 0.35, 0.06, 0.25), 0.05);
  return fondu(humide(b, 0.12, 0.25));
}
/** La descente : roulement qui accélère et s'éloigne, cliquetis du panier de plus en plus rapides. */
function devale() {
  const dur = 3.2;
  const b = buf(dur);
  const loin = (t: number) => lisse(t / 0.4) * Math.max(0, 1 - Math.max(0, t - 1.2) / 2.0);
  ajouter(b, bande(dur, 62001, (t) => 220 + 160 * Math.min(1, t / 1.5), 0.8, (t) => 0.45 * loin(t)), 0);
  const r = rng(62002);
  let t0 = 0.05;
  while (t0 < dur - 0.2) {
    const v = 0.22 - 0.16 * Math.min(1, t0 / 1.6);
    ajouter(b, tinte(1800 + 1500 * r(), 0.12, 0.03, 0.22 * loin(t0)), t0);
    ajouter(b, bande(0.04, 62003 + Math.round(t0 * 1000), () => 900, 2, (t) => 0.3 * loin(t0) * expo(t, 0.008)), t0);
    t0 += v * (0.8 + 0.4 * r());
  }
  const lp = new Float32Array(b);
  passeBas(lp, (t) => 6000 - 4800 * Math.min(1, Math.max(0, t - 1.0) / 2));
  return fondu(humide(lp, 0.2, 0.6));
}
/** La porte de la chambre froide : glissement lourd, clac du loquet, souffle froid. */
function froide() {
  const dur = 2.0;
  const b = buf(dur);
  ajouter(b, bande(0.6, 62101, () => 500, 1.2, (t) => 0.25 * lisse(t / 0.1) * lisse((0.6 - t) / 0.05)), 0);
  ajouter(b, osc(0.5, (t) => 70 + 20 * expo(t, 0.03), (t) => 0.9 * expo(t, 0.08) * att(t, 0.002)), 0.6);
  ajouter(b, bande(0.1, 62102, () => 2200, 2, (t) => 0.6 * expo(t, 0.01)), 0.6);
  ajouter(b, tinte(1250, 0.6, 0.15, 0.12), 0.61);
  ajouter(b, bande(1.4, 62103, (t) => 1800 + 1200 * t, 0.6, (t) => 0.22 * Math.sin(Math.PI * Math.min(1, t / 1.4)) ** 2), 0.55);
  return fondu(humide(b, 0.3, 0.6));
}
/** Battement de cœur (« poum-poum »), sourd. */
function coeur() {
  const b = buf(0.9);
  for (const [t0, a] of [[0, 1], [0.24, 0.7]] as Array<[number, number]>) ajouter(b, osc(0.3, (t) => 55 + 25 * expo(t, 0.03), (t) => a * expo(t, 0.06) * lisse(t / 0.01)), t0);
  passeBas(b, () => 300);
  return fondu(b);
}
/** Pas sur le carrelage (semelle souple). */
function pas(v: number) {
  const b = buf(0.3);
  ajouter(b, bande(0.08, 62201 + v, () => 260 + 60 * v, 1.2, (t) => 0.8 * expo(t, 0.018) * att(t, 0.002)), 0);
  ajouter(b, bande(0.1, 62203 + v, () => 2400, 2, (t) => 0.15 * expo(t, 0.015)), 0.01);
  return fondu(humide(b, 0.15, 0.2));
}
/** Ambiance du parking : circulation lointaine, oiseaux ; boucle de 8 s. */
function parking() {
  const dur = 8.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 62301, (t) => 160 + 40 * Math.sin(t * 0.4), 0.6, (t) => 0.3 * (0.75 + 0.25 * Math.sin(t * 0.37))), 0);
  const r = rng(62302);
  for (let t0 = 0.4; t0 < dur - 0.6; t0 += 0.9 + 1.4 * r()) {
    const f0 = 3200 + 1600 * r();
    const n = 2 + Math.floor(3 * r());
    for (let k = 0; k < n; k++) ajouter(b, osc(0.09, (t) => f0 + 900 * Math.sin(t * 60), (t) => 0.12 * Math.sin((Math.PI * t) / 0.09)), t0 + k * 0.12);
  }
  return boucle(b, 0.4);
}
/** Grillons de la rue, la nuit ; boucle de 8 s. */
function grillons() {
  const dur = 8.4;
  const b = buf(dur);
  const r = rng(62401);
  for (const [f0, per, ph, g] of [[4600, 0.7, 0, 1], [5100, 0.9, 0.35, 0.6]] as Array<[number, number, number, number]>)
    for (let t0 = ph; t0 < dur - 0.3; t0 += per * (0.9 + 0.2 * r())) ajouter(b, osc(0.16, () => f0, (t) => Math.max(0, Math.sin(TAU * 30 * t)) ** 2 * lisse(t / 0.02) * lisse((0.16 - t) / 0.03) * 0.22 * g), t0);
  ajouter(b, bruit(dur, 62402, () => 260, () => 0.05), 0);
  return boucle(b, 0.4);
}
/** Le souvenir : voile scintillant qui monte puis s'efface (petites cloches très douces, souffle aigu). */
function souvenir() {
  const dur = 3.4;
  const b = buf(dur);
  const env = (t: number) => Math.sin(Math.PI * Math.min(1, t / 3.0)) ** 2;
  const s = aigu(dur, 62501, (t) => 0.08 * env(t));
  passeHaut(s, 5000);
  ajouter(b, s, 0);
  for (const [t0, f] of [[0.2, 1568], [0.55, 1976], [0.9, 2349], [1.3, 2637], [1.8, 2349]] as Array<[number, number]>) ajouter(b, cloche(f, 1.4, PARTIELS_BRONZE, 0.5, { frappe: 0.05 }), t0, 0.12);
  return fondu(humide(b, 0.5, 1.0, 0.86));
}

export function genererSupermarche(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("roulettes", roulettes());
  w("roulettes-bitume", roulettesBitume());
  w("grince-a", grince(0));
  w("grince-b", grince(1));
  w("choc", choc());
  w("bonk", bonk());
  w("bip", bip());
  w("portes", portes());
  w("neons", neons());
  w("magasin", magasin());
  w("ding", ding());
  w("chaine", chaine());
  w("cadenas", cadenas());
  w("devale", devale());
  w("froide", froide());
  w("coeur", coeur());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("parking", parking());
  w("vent", boucle(ventN(8.4, 62601, 420), 0.4));
  w("grillons", grillons());
  w("souvenir", souvenir());
}
