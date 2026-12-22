/**
 * Bruitages du conte « Règle n°18 : garde toujours une chaise vide » (chaise) : 100 % synthétisés (déterministes, aucun échantillon externe,
 * AUCUNE voix intelligible, aucune imitation d'un son existant). Doux.
 *   chaise-tiree : pieds de bois sur le plancher ; lacet : tissu et nœud ; nom-dore : une plume qui écrit puis un tintement (le prénom) ;
 *   pinceau : trois coups de brosse ; pas-bois / pas-neige / petits-pas : pas sur le plancher, dans la neige, d'un tout petit enfant ;
 *   cloche-ecole ; moqueries : ricanements lointains, sans mot ; acclamation : une famille qui acclame, sans mot, et tapes dans les mains ;
 *   photo : un cadre qu'on accroche (dix Noëls) ; grelots ; vis : tournevis à cliquet ; poing : un poing sur la table ;
 *   choc-chaise : la chaise qui claque sur le plancher ; eclat : l'éclat qui saute, rebondit et se pose ; grattement : l'ongle sur la peinture ;
 *   montee : tension ; sting : l'accent ORIGINAL du retournement ; coeur ; marmite : la louche dans la marmite ; porte ; whoosh ;
 *   souvenir : scintillement doux ; accolade : tissu et souffle ; carillon : carillon de la fin (motif ORIGINAL).
 *   Boucles (8 s, sans raccord) : bourg (air d'hiver, rumeur lointaine), poele (feu qui crépite), horloges (tic-tac décalés), vent-neige, cour.
 * Générés par `npx tsx scripts/gen-sfx-chaise.ts` dans video/public/sfx/chaise/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, murmure, vent, periodique, passeBas, passeHaut, filtreBande, cloche as clocheN, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = forme(ph) * amp(t);
  }
  return b;
}
/** Ajoute `src` dans une boucle (la queue revient au début : raccord parfait). */
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length;
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]];
/** Coup sur du bois : corps grave, partiels inharmoniques courts, claquement. */
function coupBois(f: number, dur: number, vol: number, graine: number, mat = 1) {
  const b = buf(dur);
  ajouter(b, clocheN(f, dur, BOIS, 0.055 * mat, { frappe: 0.3, brillance: 3000 }), 0, vol * 0.6);
  ajouter(b, osc(Math.min(dur, 0.25), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.05 * mat) * vol), 0);
  ajouter(b, bruit(Math.min(dur, 0.08), graine, () => 2600, (t) => att(t, 0.0005) * expo(t, 0.008) * vol * 0.7), 0);
  return b;
}
const froisse = (dur: number, graine: number, f: number, vol: number) => bande(dur, graine, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => Math.sin((Math.PI * t) / dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Boucles (8 s)
function bourg() {
  const v = vent(8, 91000, 300);
  const m = murmure(8, 91001, 7);
  const out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.7 + m[i] * 0.35;
  for (const [t0, f] of [[2.2, 88], [2.9, 91]] as Array<[number, number]>) dansBoucle(out, clocheN(mf(f), 1.6, PARTIELS_CHAUDE, 0.35, { frappe: 0.1, brillance: 5000 }), t0, 0.02);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 4200));
}
function poele() {
  const n = Math.round(8 * SR);
  const out = new Float32Array(n);
  const v = vent(8, 91100, 170);
  for (let i = 0; i < n; i++) out[i] = v[i] * 0.55;
  const r = rng(91101);
  for (let k = 0; k < 190; k++) {
    const f = 900 + 3200 * r();
    const a = 0.05 + 0.4 * r() ** 4;
    dansBoucle(out, bande(0.05, 91200 + k, () => f, 1.4, (t) => att(t, 0.0004) * expo(t, 0.004 + 0.006 * r()) * a), r() * 8);
  }
  return periodique(out, (y) => passeBas(passeHaut(y, 50), () => 6000));
}
/** Six horloges : périodes multiples de la boucle, timbres différents, tic puis tac. */
function horloges() {
  const out = new Float32Array(Math.round(8 * SR));
  ([[16, 0, 1700, 0.5], [16, 0.23, 1150, 0.36], [10, 0.41, 820, 0.42], [20, 0.12, 2300, 0.2], [12, 0.31, 1420, 0.24], [8, 0.05, 520, 0.4]] as Array<[number, number, number, number]>).forEach(([nb, dec, f, vol], h) => {
    for (let k = 0; k < nb; k++) dansBoucle(out, coupBois(f * (k % 2 ? 0.84 : 1), 0.09, vol, 91400 + h * 40 + k, 0.35), dec + (k * 8) / nb);
  });
  return periodique(out, (y) => passeBas(passeHaut(y, 180), () => 5200));
}
function ventNeige() {
  const a = vent(8, 91600, 420);
  const c = vent(8, 91601, 1100);
  const out = new Float32Array(a.length);
  for (let i = 0; i < out.length; i++) out[i] = a[i] * 0.8 + c[i] * 0.14;
  return periodique(out, (y) => passeBas(passeHaut(y, 80), () => 3400));
}
function cour() {
  const m = murmure(8, 91700, 14);
  const v = vent(8, 91701, 350);
  const out = new Float32Array(m.length);
  for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.8 + v[i] * 0.4;
  return periodique(out, (y) => passeHaut(y, 140));
}

// ------------------------------------------------------------------ Gestes
/** Frottement de pieds de chaise : collé-glissé (impulsions serrées dans des résonances de bois). */
function chaiseTiree() {
  const dur = 0.55;
  const s = osc(dur, (t) => 92 + 40 * Math.sin((Math.PI * t) / dur), (t) => Math.sin((Math.PI * t) / dur) ** 1.2 * 0.4, (ph) => (((ph / TAU) % 1) ** 6) * 2 - 0.3);
  const a = filtreBande(s, 420, 2.5);
  const c = filtreBande(s, 1150, 3);
  const b = bruit(dur, 92000, () => 1800, (t) => Math.sin((Math.PI * t) / dur) * 0.1);
  for (let i = 0; i < b.length; i++) b[i] += a[i] + c[i] * 0.6;
  ajouter(b, coupBois(190, 0.1, 0.35, 92001), 0.44);
  return fondu(salle(b, 0.18, 0.7, 0.2), 0.004, 0.08);
}
function lacet() {
  const b = buf(1.1);
  ajouter(b, froisse(0.35, 92100, 2400, 0.35), 0.05);
  ajouter(b, froisse(0.28, 92101, 3200, 0.4), 0.45);
  ajouter(b, bande(0.09, 92102, (t) => 1500 + 9000 * t, 1.5, (t) => att(t, 0.01) * expo(t, 0.03) * 0.8), 0.78);
  return fondu(b, 0.004, 0.08);
}
/** Le prénom : la plume court, un éclat doré monte lettre après lettre, puis un tintement clair. */
function nomDore() {
  const b = buf(1.9);
  const r = rng(92200);
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.06, 92210 + k, () => 3600 + 900 * r(), 1.8, (t) => Math.sin((Math.PI * t) / 0.06) * 0.16), k * 0.075);
  [76, 79, 81, 84, 88].forEach((m, k) => ajouter(b, clocheN(mf(m), 0.7, PARTIELS_CHAUDE, 0.18, { frappe: 0.1, brillance: 7000 }), k * 0.1, 0.12));
  for (const m of [83, 88, 95]) ajouter(b, clocheN(mf(m), 1.3, PARTIELS_CHAUDE, 0.45, { frappe: 0.12, battement: 0.002, brillance: 8000 }), 0.55, 0.2);
  return fondu(salle(b, 0.3, 0.82, 0.5), 0.002, 0.5);
}
function pinceau() {
  const b = buf(1.35);
  [[0, 0.34], [0.42, 0.36], [0.86, 0.4]].forEach(([t0, d], i) => ajouter(b, bande(d, 92300 + i, (t) => 1300 + 1500 * (i % 2 ? 1 - t / d : t / d), 0.9, (t) => Math.sin((Math.PI * t) / d) ** 0.9 * 0.5), t0));
  return fondu(passeBas(b, () => 4200), 0.004, 0.06);
}
const pas = (f: number, ecart: number, vol: [number, number], graine: number) => {
  const b = buf(ecart + 0.28);
  ajouter(b, coupBois(f, 0.22, vol[0], graine), 0);
  ajouter(b, coupBois(f * 0.93, 0.22, vol[1], graine + 1), ecart);
  return fondu(salle(b, 0.12, 0.65, 0.12), 0.001, 0.05);
};
function pasNeige() {
  const b = buf(0.95);
  const r = rng(92500);
  for (const t0 of [0, 0.5]) for (let k = 0; k < 26; k++) ajouter(b, bande(0.03, 92510 + k + t0 * 100, () => 700 + 2200 * r(), 1.6, (t) => att(t, 0.001) * expo(t, 0.008) * (0.2 + 0.5 * r())), t0 + 0.26 * r() ** 1.3);
  return fondu(b, 0.003, 0.06);
}
function petitsPas() {
  const b = buf(1.15);
  [0, 0.19, 0.37, 0.56, 0.74, 0.92].forEach((t0, k) => ajouter(b, coupBois(290 + 22 * (k % 2), 0.12, 0.5, 92600 + k, 0.5), t0));
  return fondu(salle(b, 0.12, 0.65, 0.1), 0.001, 0.05);
}
function clocheEcole() {
  const b = buf(1.8);
  for (let k = 0; k < 6; k++) ajouter(b, clocheN(mf(k % 2 ? 76 : 79), 1.0, PARTIELS_BRONZE, 0.3, { frappe: 0.3, battement: 0.003, brillance: 6000 }), k * 0.21, 0.35);
  return fondu(salle(b, 0.35, 0.82, 0.8), 0.002, 0.5);
}
/** Rumeur de voix sans mot : syllabes à formant, `haut` = excitation. */
function voix(dur: number, nb: number, graine: number, f: [number, number], per: number, monte: number, vol: number) {
  const b = buf(dur);
  const r = rng(graine);
  for (let v = 0; v < nb; v++) {
    const f0 = f[0] + (f[1] - f[0]) * r();
    const F = 650 + 750 * r();
    const t0 = r() * dur * 0.2;
    for (let k = 0; t0 + k * per < dur * 0.8; k++) {
      const dd = per * (0.7 + 0.25 * r());
      const s = osc(dd, (t) => f0 * (1 + monte * (t / dd)) * (1 - 0.02 * k), (t) => Math.sin((Math.PI * t) / dd) ** 1.6 * vol, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.35 * Math.sin(3 * ph) + 0.2 * Math.sin(4 * ph));
      const h = bande(dd, graine + 100 + v * 30 + k, () => F, 1.4, (t) => Math.sin((Math.PI * t) / dd) ** 2 * vol);
      for (let i = 0; i < s.length; i++) s[i] = s[i] * 0.7 + (h[i] ?? 0);
      ajouter(b, filtreBande(s, F, 1.1), t0 + k * per);
    }
  }
  return b;
}
const moqueries = () => fondu(salle(passeBas(voix(2.3, 5, 92700, [300, 440], 0.15, -0.06, 0.14), () => 2800), 0.32, 0.76, 0.6), 0.01, 0.5);
function acclamation() {
  const b = buf(1.7);
  ajouter(b, voix(1.7, 6, 92800, [210, 460], 0.62, 0.22, 0.16), 0);
  const r = rng(92850);
  for (let k = 0; k < 34; k++) ajouter(b, bande(0.05, 92860 + k, () => 1100 + 700 * r(), 1.3, (t) => att(t, 0.0006) * expo(t, 0.01) * (0.25 + 0.3 * r())), 0.12 + 1.25 * r());
  return fondu(salle(passeBas(b, () => 4200), 0.25, 0.74, 0.4), 0.01, 0.45);
}
function photo() {
  const b = buf(0.22);
  ajouter(b, coupBois(520, 0.14, 0.6, 92900, 0.5), 0);
  ajouter(b, clocheN(mf(91), 0.2, PARTIELS_CHAUDE, 0.08, { frappe: 0.1, brillance: 7000 }), 0.01, 0.15);
  return fondu(b, 0.001, 0.05);
}
function grelots() {
  const b = buf(1.5);
  const r = rng(93000);
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) ajouter(b, clocheN(3300 + 1500 * r(), 0.35, [[1, 1, 1], [1.52, 0.5, 0.6]], 0.06, { frappe: 0.15, brillance: 9000 }), k * 0.2 + 0.02 * r(), 0.12 * (k % 2 ? 0.6 : 1));
  return fondu(salle(b, 0.2, 0.75, 0.3), 0.001, 0.2);
}
function vis() {
  const b = buf(0.8);
  for (let k = 0; k < 11; k++) ajouter(b, bande(0.02, 93100 + k, () => 2900 + 90 * k, 3, (t) => att(t, 0.0004) * expo(t, 0.003) * 0.9), k * 0.036 + (k > 5 ? 0.18 : 0));
  return fondu(b, 0.001, 0.04);
}
function poing() {
  const b = buf(0.5);
  ajouter(b, coupBois(130, 0.4, 0.9, 93200, 1.3), 0);
  for (let k = 0; k < 3; k++) ajouter(b, clocheN(2300 + 400 * k, 0.2, [[1, 1, 1], [2.3, 0.4, 0.5]], 0.05, { frappe: 0.1, brillance: 7000 }), 0.02 + 0.05 * k, 0.08);
  return fondu(salle(b, 0.18, 0.7, 0.2), 0.001, 0.1);
}
/** La chaise qui claque : dossier, assise, puis deux rebonds ; le plancher résonne. */
function chocChaise() {
  const b = buf(1.5);
  ajouter(b, osc(0.6, (t) => 52 + 45 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.14) * 0.9), 0);
  ajouter(b, coupBois(165, 0.5, 0.95, 93300, 1.6), 0);
  ajouter(b, coupBois(238, 0.4, 0.6, 93301, 1.2), 0.03);
  ajouter(b, coupBois(180, 0.3, 0.42, 93302), 0.25);
  ajouter(b, coupBois(212, 0.2, 0.2, 93303), 0.44);
  return fondu(salle(b, 0.35, 0.84, 1.0), 0.001, 0.6);
}
function eclat() {
  const b = buf(1.9);
  ajouter(b, bande(0.05, 93400, () => 3800, 1.2, (t) => att(t, 0.0004) * expo(t, 0.006) * 1.0), 0);
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.07, 93410 + k, () => 2600 + 300 * (k % 2), 1.4, (t) => Math.sin((Math.PI * t) / 0.07) * 0.09), 0.12 + k * 0.14);
  for (const [t0, v, f] of [[1.15, 0.8, 3100], [1.5, 0.4, 3350], [1.66, 0.22, 3500], [1.75, 0.12, 3650]] as Array<[number, number, number]>) ajouter(b, clocheN(f, 0.09, BOIS, 0.012, { frappe: 0.6, brillance: 9000 }), t0, v);
  return fondu(salle(b, 0.28, 0.8, 0.5), 0.001, 0.3);
}
function grattement() {
  const b = buf(1.7);
  const r = rng(93500);
  for (let g = 0; g < 7; g++) {
    const d = 0.13 + 0.05 * r();
    ajouter(b, bande(d, 93510 + g, (t) => 2500 + 1800 * (t / d), 1.2, (t) => Math.sin((Math.PI * t) / d) * (0.5 + 0.5 * Math.sign(Math.sin(TAU * 95 * t))) * 0.6), g * 0.23);
  }
  return fondu(passeBas(b, () => 6500), 0.002, 0.05);
}
const montee = () => {
  const b = buf(2.4);
  ajouter(b, riser(2.4), 0, 0.5);
  ajouter(b, osc(2.4, (t) => 55 + 28 * (t / 2.4) ** 2, (t) => (t / 2.4) ** 2 * 0.5), 0);
  return fondu(b, 0.02, 0.012);
};
/** L'accent du retournement : coup grave et doux, quinte suspendue qui s'ouvre en majeur, trois cloches montantes. */
function sting() {
  const b = buf(5);
  ajouter(b, osc(2.0, (t) => 41 + 34 * expo(t, 0.045), (t) => att(t, 0.002) * expo(t, 0.6) * 0.9), 0);
  ajouter(b, bruit(0.4, 93700, () => 420, (t) => att(t, 0.001) * expo(t, 0.1) * 0.22), 0);
  ajouter(b, nappe([mf(43), mf(50), mf(57), mf(58)], 1.7, { att: 0.04, rel: 0.7, vol: 0.45, graine: 93701 }), 0.01);
  ajouter(b, nappe([mf(43), mf(50), mf(59), mf(62), mf(66)], 3.1, { att: 0.7, rel: 1.6, vol: 0.42, graine: 93702 }), 1.1);
  for (const [t0, n] of [[0, 78], [0.9, 83], [1.45, 86], [2.0, 90]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.15, battement: 0.002, brillance: 6000 }), t0, 0.15);
  return fondu(salle(b, 0.32, 0.85, 1.2), 0.001, 1.0);
}
function coeur() {
  const b = buf(0.85);
  for (const [t0, a] of [[0, 1], [0.27, 0.7]]) ajouter(b, osc(0.3, (t) => 44 + 26 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0);
  return fondu(passeBas(b, () => 220), 0.004, 0.1);
}
function marmite() {
  const b = buf(1.5);
  const r = rng(93800);
  for (let k = 0; k < 16; k++) {
    const f = 170 + 260 * r();
    ajouter(b, osc(0.09, (t) => f * (1 + 5 * t), (t) => Math.sin((Math.PI * t) / 0.09) * 0.22), r() * 1.3);
  }
  for (const t0 of [0.1, 0.62]) ajouter(b, clocheN(1240, 0.5, [[1, 1, 1], [2.4, 0.5, 0.5], [4.1, 0.2, 0.3]], 0.12, { frappe: 0.3, brillance: 6000 }), t0, 0.28);
  return fondu(salle(b, 0.15, 0.7, 0.2), 0.002, 0.12);
}
function porte() {
  const b = buf(1.2);
  ajouter(b, coupBois(320, 0.12, 0.5, 93900, 0.6), 0);
  const g = osc(0.7, (t) => 190 + 90 * Math.sin(t * 5) + 60 * t, (t) => Math.sin((Math.PI * t) / 0.7) ** 1.4 * 0.35, (ph) => (((ph / TAU) % 1) ** 5) * 2 - 0.33);
  const a = filtreBande(g, 780, 3);
  ajouter(b, a, 0.12, 0.8);
  ajouter(b, bande(0.8, 93901, () => 600, 0.6, (t) => Math.sin((Math.PI * t) / 0.8) * 0.2), 0.3);
  return fondu(salle(b, 0.2, 0.75, 0.3), 0.002, 0.15);
}
function whoosh() {
  const d = 0.7;
  return fondu(bande(d, 94000, (t) => 350 + 1600 * Math.sin((Math.PI * t) / d), 0.9, (t) => Math.sin((Math.PI * t) / d) ** 2 * 0.6), 0.004, 0.1);
}
function souvenir() {
  const b = buf(2.4);
  const r = rng(94100);
  for (let k = 0; k < 8; k++) ajouter(b, clocheN(mf([79, 86, 83, 90, 88, 95, 91, 98][k]), 1.4, PARTIELS_CHAUDE, 0.4, { frappe: 0.08, battement: 0.003, brillance: 7000 }), k * 0.085 + 0.02 * r(), 0.08);
  return fondu(salle(b, 0.38, 0.85, 0.8), 0.003, 0.7);
}
function accolade() {
  const b = buf(0.9);
  ajouter(b, froisse(0.5, 94200, 900, 0.5), 0);
  ajouter(b, osc(0.16, (t) => 95 + 40 * expo(t, 0.02), (t) => att(t, 0.004) * expo(t, 0.035) * 0.4), 0.3);
  ajouter(b, froisse(0.35, 94201, 700, 0.3), 0.45);
  return fondu(b, 0.006, 0.12);
}
function carillon() {
  const b = buf(3.8);
  [[0, 67], [0.38, 74], [0.76, 71], [1.14, 78], [1.62, 79], [1.62, 83]].forEach(([t0, n]) => ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.12, battement: 0.002, brillance: 6000 }), t0, 0.22));
  ajouter(b, nappe([mf(55), mf(62), mf(66), mf(71)], 3.2, { att: 0.5, rel: 1.6, vol: 0.16, graine: 94300 }), 0.3);
  return fondu(salle(b, 0.3, 0.84, 0.6), 0.002, 0.9);
}
void lisse;

export function genererChaise(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("bourg", bourg());
  w("poele", poele());
  w("horloges", horloges());
  w("vent-neige", ventNeige());
  w("cour", cour());
  w("chaise-tiree", chaiseTiree());
  w("lacet", lacet());
  w("nom-dore", nomDore());
  w("pinceau", pinceau());
  w("pas-bois", pas(150, 0.42, [0.7, 0.6], 92400));
  w("pas-neige", pasNeige());
  w("petits-pas", petitsPas());
  w("cloche-ecole", clocheEcole());
  w("moqueries", moqueries());
  w("acclamation", acclamation());
  w("photo", photo());
  w("grelots", grelots());
  w("vis", vis());
  w("poing", poing());
  w("choc-chaise", chocChaise());
  w("eclat", eclat());
  w("grattement", grattement());
  w("montee", montee());
  w("sting", sting());
  w("coeur", coeur());
  w("marmite", marmite());
  w("porte", porte());
  w("whoosh", whoosh());
  w("souvenir", souvenir());
  w("accolade", accolade());
  w("carillon", carillon());
}
