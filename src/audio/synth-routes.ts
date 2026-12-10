/**
 * Bruitages de « Règle n°7 » (vidéo regle-route, monde « routes ») : 100 % synthétisés (déterministes, aucun échantillon externe), jamais de chanson ni de paroles.
 * Flèches de bois qui pivotent (grincement + claquement, trois variantes), vague de flèches de l'accroche, grande planche qui bascule, craie qui trace, boutique qui s'efface
 * puis s'effrite en poussière de craie, vent du soir (boucle), clapotis du canal (boucle), cloche lointaine, lumière dorée de la rue d'enfance, bascule dans le souvenir,
 * accord ému, pas lumineux, silhouette qui se défait en lumière, note finale.
 * Générés par `npx tsx scripts/gen-sfx-routes.ts` dans video/public/sfx/routes/ (la musique « Numbers » et les pas sur pavés viennent de numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeBas, passeHaut, filtreBande, periodique, avecReverbe,
  cloche, PARTIELS_BRONZE, PARTIELS_CHAUDE, piano, nappeDouce, vent, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

/** Une flèche de bois qui pivote : court grincement d'axe, puis la planche claque contre sa butée. */
function pivot(v: number) {
  const dur = 0.62;
  const b = buf(dur);
  const tClac = 0.2 + 0.03 * v;
  const f0 = 520 + 130 * v;
  const gr = bande(dur, 700 + v, (t) => f0 * (1 + 0.5 * (t / tClac)), 9, (t) => (t < tClac ? lisse(t / 0.03) * (0.5 + 0.5 * Math.sin(TAU * (38 + 9 * v) * t) ** 2) : 0));
  const clac = bande(dur, 710 + v, () => 1250 + 260 * v, 1.6, (t) => (t >= tClac ? expo(t - tClac, 0.016) : 0));
  const bois = bande(dur, 720 + v, () => 430 + 70 * v, 3.5, (t) => (t >= tClac ? expo(t - tClac, 0.05) : 0));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const u = t - tClac;
    b[i] = gr[i] * 0.55 + clac[i] * 1.0 + bois[i] * 1.3 + (u >= 0 ? sin(165 + 22 * v, u) * expo(u, 0.045) * 0.9 + sin(330 + 40 * v, u, 1) * expo(u, 0.02) * 0.4 : 0);
  }
  return avecReverbe(fondu(b, 0.002, 0.05), 0.16, 0.5, 0.7, 0.5);
}
/** L'accroche : des dizaines de flèches pivotent par vagues (souffle + pluie de claquements de bois). */
function vague() {
  const dur = 2.0;
  const b = bande(dur, 731, (t) => 500 + 900 * lisse(t / 1.2), 0.9, (t) => lisse(t / 0.5) * lisse((dur - t) / 0.9) * 0.3);
  const r = rng(733);
  for (let k = 0; k < 46; k++) {
    const t0 = 0.05 + 1.55 * Math.pow(r(), 0.8);
    const f = 380 + r() * 500;
    const c = bande(0.16, 740 + k, () => f * 2.6, 2.2, (t) => expo(t, 0.012));
    const w = bande(0.16, 800 + k, () => f, 4, (t) => expo(t, 0.035));
    ajouter(b, c, t0, 0.25 + 0.3 * r());
    ajouter(b, w, t0, 0.4 + 0.4 * r());
  }
  return avecReverbe(fondu(b, 0.01, 0.2), 0.2, 0.7, 0.75, 0.5);
}
/** Une grande planche d'ardoise bascule sur ses charnières : souffle, puis un claquement lourd. */
function bascule(v: number) {
  const dur = 0.9;
  const b = buf(dur);
  const tC = 0.22;
  const sw = bande(dur, 760 + v, (t) => 300 + 1500 * lisse(t / tC), 1.1, (t) => (t < tC + 0.03 ? lisse(t / 0.12) * lisse((tC + 0.03 - t) / 0.05) : 0));
  const cl = bande(dur, 770 + v, () => 820 + 90 * v, 1.4, (t) => (t >= tC ? expo(t - tC, 0.022) : 0));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const u = t - tC;
    b[i] = sw[i] * 0.5 + cl[i] * 1.0 + (u >= 0 ? sin(98 + 8 * v, u) * expo(u, 0.09) * 1.2 + sin(196 + 16 * v, u, 1) * expo(u, 0.05) * 0.6 + sin(61, u) * expo(u, 0.12) * 0.5 : 0);
  }
  return avecReverbe(fondu(b, 0.003, 0.08), 0.22, 0.7, 0.78, 0.45);
}
/** La craie qui trace sur la pierre : frottement aigu, par à-coups. */
function craie(dur: number, graine: number) {
  const r = rng(graine);
  const coups: Array<[number, number]> = [];
  for (let t = 0.02; t < dur - 0.15; ) {
    const l = 0.16 + r() * 0.34;
    coups.push([t, Math.min(l, dur - 0.1 - t)]);
    t += l + 0.04 + r() * 0.1;
  }
  const env = (t: number) => {
    for (const [a, l] of coups) if (t >= a && t < a + l) return lisse((t - a) / 0.02) * lisse((a + l - t) / 0.04) * (0.7 + 0.3 * Math.sin(TAU * 31 * t) ** 2);
    return 0;
  };
  const a = bande(dur, graine + 1, (t) => 3400 + 500 * Math.sin(t * 9), 2.2, env);
  const h = aigu(dur, graine + 2, (t) => env(t) * 0.25);
  passeHaut(h, 5000);
  const g = bande(dur, graine + 3, () => 1150, 5, (t) => env(t) * 0.35);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) b[i] = a[i] + h[i] + g[i];
  return fondu(b, 0.005, 0.05);
}
/** La boutique s'efface : la matière se retire (souffle qui se creuse, note de verre qui descend). */
function efface() {
  const dur = 1.5;
  const s = bande(dur, 781, (t) => 2600 * Math.pow(0.25, t / dur), 1.2, (t) => lisse(t / 0.25) * lisse((dur - t) / 0.7) * 0.8);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 880 * Math.pow(0.6, t / dur);
    b[i] = s[i] + (sin(f, t) * 0.25 + sin(f * 1.5, t, 1) * 0.12) * lisse(t / 0.2) * lisse((dur - t) / 0.8);
  }
  return avecReverbe(fondu(b, 0.01, 0.2), 0.3, 1.0, 0.82, 0.4);
}
/** Le dessin à la craie tombe en poussière : petits bâtons qui se brisent, pluie de grains, souffle. */
function effrite() {
  const dur = 2.8;
  const b = aigu(dur, 791, (t) => lisse(t / 0.3) * lisse((dur - t) / 1.4) * 0.3);
  passeHaut(b, 3800);
  const r = rng(793);
  for (let k = 0; k < 70; k++) {
    const t0 = 0.05 + (dur - 0.6) * Math.pow(r(), 1.3);
    ajouter(b, bande(0.05, 900 + k, () => 2600 + r() * 3500, 4, (t) => expo(t, 0.006)), t0, 0.2 + 0.4 * r());
  }
  for (let k = 0; k < 9; k++) {
    const t0 = 0.05 + r() * 1.3;
    ajouter(b, bande(0.2, 980 + k, () => 700 + r() * 500, 3, (t) => expo(t, 0.03)), t0, 0.5 + 0.4 * r());
  }
  const sf = bande(dur, 795, () => 900, 0.8, (t) => lisse(t / 0.6) * lisse((dur - t) / 1.6) * 0.18);
  for (let i = 0; i < b.length; i++) b[i] += sf[i];
  return avecReverbe(fondu(b, 0.01, 0.5), 0.18, 0.8, 0.78, 0.5);
}
/** Clapotis du canal (boucle exacte de 8 s). */
function canal() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(801);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const lo = periodique(src, (x) => filtreBande(x, 320, 0.8));
  const mi = periodique(src, (x) => filtreBande(x, 900, 1.6));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const v1 = 0.5 + 0.5 * Math.sin(TAU * (5 / dur) * t + 1);
    const v2 = Math.max(0, Math.sin(TAU * (11 / dur) * t + 2)) ** 3;
    const v3 = Math.max(0, Math.sin(TAU * (17 / dur) * t + 0.5)) ** 5;
    out[i] = lo[i] * (0.35 + 0.4 * v1) + mi[i] * (0.25 * v2 + 0.3 * v3);
  }
  // quelques gouttes, placées loin des bords de la boucle
  for (let k = 0; k < 9; k++) {
    const t0 = 0.5 + r() * 6.6;
    const f = 900 + r() * 900;
    const g = buf(0.12);
    for (let i = 0; i < g.length; i++) {
      const t = i / SR;
      g[i] = sin(f * (1 + 2.2 * t), t) * expo(t, 0.025) * att(t, 0.002);
    }
    ajouter(out, g, t0, 0.1 + 0.1 * r());
  }
  return periodique(out, (x) => passeBas(x, () => 2600));
}
/** Cloche lointaine de l'école. */
function clocheLoin() {
  return avecReverbe(cloche(mf(64), 4.2, PARTIELS_BRONZE, 1.5, { frappe: 0.12, brillance: 1800 }), 0.5, 1.6, 0.86, 0.5);
}
/** La rue d'enfance apparaît : la lumière dorée se lève (accord majeur qui s'ouvre + scintillement). */
function lumiere() {
  const dur = 4.6;
  const n = nappeDouce([mf(53), mf(60), mf(65), mf(69), mf(72)], dur - 1.6, 0.5, 1.6, 1);
  const b = buf(dur);
  for (let i = 0; i < b.length && i < n.length; i++) b[i] = n[i];
  const r = rng(811);
  for (let k = 0; k < 14; k++) {
    const m = [77, 81, 84, 88, 89, 93][Math.floor(r() * 6)];
    ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.5, { frappe: 0.05 }), 0.1 + r() * 2.2, 0.1 + 0.1 * r());
  }
  const s = bande(dur, 813, (t) => 1800 + 2200 * lisse(t / 1.2), 1.0, (t) => lisse(t / 0.8) * lisse((dur - t) / 2.4) * 0.1);
  for (let i = 0; i < b.length; i++) b[i] += s[i];
  return avecReverbe(fondu(b, 0.01, 0.6), 0.35, 1.4, 0.86, 0.4);
}
/** Bascule dans le souvenir : un arpège de clochettes qui monte dans un souffle chaud. */
function souvenir() {
  const dur = 1.9;
  const b = bande(dur, 821, (t) => 600 + 2400 * lisse(t / 0.9), 1.1, (t) => lisse(t / 0.4) * lisse((dur - t) / 0.9) * 0.16);
  [65, 69, 72, 77, 81, 84].forEach((m, k) => ajouter(b, cloche(mf(m), 1.3, PARTIELS_CHAUDE, 0.55, { frappe: 0.06 }), 0.04 + k * 0.085, 0.3));
  return avecReverbe(fondu(b, 0.005, 0.4), 0.4, 1.3, 0.86, 0.4);
}
/** Accord ému (« Tracés par maman »). */
function accordEmu() {
  const dur = 5.2;
  const b = buf(dur);
  const n = nappeDouce([mf(53), mf(57), mf(60), mf(65)], dur - 2.0, 0.9, 2.0, 0.8);
  for (let i = 0; i < b.length && i < n.length; i++) b[i] = n[i];
  ajouter(b, piano(65, 4.0, 0.9, 1.2), 0.05, 0.5);
  ajouter(b, piano(69, 4.0, 0.8, 1.2), 0.5, 0.45);
  ajouter(b, piano(72, 4.0, 0.8, 1.2), 0.95, 0.45);
  return avecReverbe(fondu(b, 0.01, 0.8), 0.35, 1.4, 0.86, 0.4);
}
/** Un pas qui laisse une trace de lumière. */
function pasLumiere(v: number) {
  const b = buf(0.9);
  ajouter(b, cloche(mf([84, 88, 86, 91][v % 4]), 0.8, PARTIELS_CHAUDE, 0.3, { frappe: 0.04 }), 0, 0.6);
  ajouter(b, bande(0.2, 831 + v, () => 380, 1.4, (t) => expo(t, 0.03)), 0, 0.4);
  return avecReverbe(fondu(b, 0.002, 0.2), 0.3, 0.8, 0.82, 0.4);
}
/** La silhouette se défait en poussière de lumière et se pose dans les pas. */
function fonte() {
  const dur = 3.0;
  const b = aigu(dur, 841, (t) => lisse(t / 0.5) * lisse((dur - t) / 1.6) * 0.12);
  passeHaut(b, 5200);
  const r = rng(843);
  for (let k = 0; k < 30; k++) {
    const u = r();
    const m = [96, 93, 91, 89, 88, 84, 81, 77][Math.min(7, Math.floor(u * 8))];
    ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.35, { frappe: 0.03 }), 0.05 + u * 1.9 + r() * 0.15, 0.12 + 0.1 * r());
  }
  const n = nappeDouce([mf(65), mf(72), mf(77)], 1.2, 0.6, 1.6, 0.35);
  for (let i = 0; i < b.length && i < n.length; i++) b[i] += n[i];
  return avecReverbe(fondu(b, 0.01, 0.6), 0.4, 1.4, 0.86, 0.4);
}
/** Dernière note (fa majeur ouvert). */
function noteFinale() {
  const b = buf(6.5);
  ajouter(b, piano(65, 6.0, 0.9, 1.5), 0, 0.6);
  ajouter(b, piano(72, 6.0, 0.7, 1.5), 0.02, 0.4);
  ajouter(b, piano(81, 5.0, 0.6, 1.4), 0.3, 0.3);
  return avecReverbe(fondu(b, 0.002, 1.2), 0.4, 1.5, 0.87, 0.4);
}

export function genererRoutes(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("pivot-a", pivot(0), 0.7);
  w("pivot-b", pivot(1), 0.7);
  w("pivot-c", pivot(2), 0.7);
  w("vague", vague(), 0.7);
  w("bascule-a", bascule(0), 0.7);
  w("bascule-b", bascule(1), 0.7);
  w("craie-a", craie(1.5, 851), 0.5);
  w("craie-b", craie(2.3, 861), 0.5);
  w("efface", efface(), 0.6);
  w("effrite", effrite(), 0.65);
  w("vent-soir", vent(8, 871, 380), 0.45);
  w("canal", canal(), 0.5);
  w("cloche-loin", clocheLoin(), 0.6);
  w("lumiere", lumiere(), 0.7);
  w("souvenir", souvenir(), 0.6);
  w("accord-emu", accordEmu(), 0.65);
  w("pas-lumiere-a", pasLumiere(0), 0.5);
  w("pas-lumiere-b", pasLumiere(1), 0.5);
  w("pas-lumiere-c", pasLumiere(2), 0.5);
  w("fonte", fonte(), 0.65);
  w("note-finale", noteFinale(), 0.65);
  ecrireManifeste(dir);
}
void [bruit];
