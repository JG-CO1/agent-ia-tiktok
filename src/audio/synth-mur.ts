/**
 * Bruitages du conte « Le mur » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune mélodie existante).
 *   ballon : frappe-1/2, mur (briques), rebond, attrape, roule, siffle (vol), degonfle, crepe, ding (lampadaire), pelote ;
 *   corps : pas-1/2/3 (bitume), tape (mains), gants, tissu, sursaut, inspire, soupir, coeur, genou, herbe, briques (il grimpe), saute ;
 *   lieux : lampe, camion, corbeau, feuille, bourrasque, neige-pouf, eclabousse, roue, photo, sirene (très loin) ;
 *   effet : montee, boum (le mur explose), gravats, derape, arret, acclame, miaou, fanion ; divers : whoosh, frisson, etoile, motif, motif-court.
 *   Boucles (8 s, sans raccord) : soir, pluie, neige, jardin, fete.
 * Générés par `npx tsx scripts/gen-sfx-mur.ts` dans video/public/sfx/mur/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, PARTIELS_CHAUDE, mf, riser, nappe, pasPierre, type Partiel } from "./synth-numbers";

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
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const dent = (ph: number) => { const x = (ph / TAU) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
const cloc = (t: number, d: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, t / d)));
const METAL: Partiel[] = [[1, 1, 1], [2.31, 0.6, 0.7], [3.87, 0.4, 0.5], [5.9, 0.25, 0.3]];
const BOITE: Partiel[] = [[1, 1, 1], [3.01, 0.3, 0.35], [6.2, 0.12, 0.12]];
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => cloc(t, dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Le ballon
/** Le pied dans le cuir : claquement mat + membrane qui sonne creux. */
function frappe(g: number, f: number) {
  const b = buf(0.4);
  ajouter(b, bruit(0.05, g, () => 5200, (t) => expo(t, 0.006)), 0, 0.9); ajouter(b, osc(0.3, (t) => f + 170 * expo(t, 0.014), (t) => att(t, 0.001) * expo(t, 0.055)), 0, 1.1); ajouter(b, osc(0.16, (t) => f * 2.7 + 60 * expo(t, 0.01), (t) => expo(t, 0.022) * 0.35), 0.002);
  return fondu(salle(b, 0.14, 0.72, 0.2), 0.0005, 0.12);
}
/** Contre les briques : plus sec, avec l'écho du cul-de-sac. */
function mur() { const b = buf(0.5); ajouter(b, bruit(0.05, 130010, () => 3800, (t) => expo(t, 0.008)), 0, 0.9); ajouter(b, osc(0.25, (t) => 128 + 120 * expo(t, 0.012), (t) => expo(t, 0.045)), 0); ajouter(b, bande(0.2, 130011, () => 900, 1.1, (t) => expo(t, 0.03) * 0.5), 0.004); return fondu(salle(b, 0.4, 0.8, 0.4), 0.0005, 0.25); }
function rebond() { const b = buf(0.35); ajouter(b, osc(0.26, (t) => 104 + 90 * expo(t, 0.013), (t) => expo(t, 0.05)), 0); ajouter(b, bande(0.06, 130020, () => 1500, 1.2, (t) => expo(t, 0.012) * 0.5), 0); return fondu(salle(b, 0.12, 0.7, 0.14), 0.0006, 0.1); }
/** Dans les bras : pouf de tissu. */
function attrape() { const b = buf(0.4); ajouter(b, osc(0.2, (t) => 92 + 70 * expo(t, 0.014), (t) => expo(t, 0.045) * 0.9), 0); ajouter(b, froisse(0.26, 130030, 1100, 0.8), 0.005); return fondu(b, 0.001, 0.12); }
function roule() { const d = 0.9, b = buf(d); ajouter(b, bande(d, 130040, (t) => 420 - 160 * (t / d), 0.9, (t) => att(t, 0.05) * (1 - t / d) ** 1.4 * 0.8 * (0.65 + 0.35 * Math.sin(TAU * (9 - 5 * (t / d)) * t))), 0); for (let k = 0; k < 9; k++) ajouter(b, bande(0.02, 130041 + k, () => 2300, 2, (t) => expo(t, 0.003) * 0.3), 0.06 + k * 0.085 + 0.004 * k * k); return fondu(b, 0.01, 0.15); }
/** Le ballon qui file dans l'air. */
const siffle = () => fondu(bande(0.7, 130050, (t) => 700 + 1500 * cloc(t, 0.7), 1.4, (t) => cloc(t, 0.7) ** 1.7 * 0.7 * (0.75 + 0.25 * Math.sin(TAU * 13 * t))), 0.005, 0.12);
/** Il se dégonfle : sifflement qui tremble, puis un dernier hoquet. */
function degonfle() {
  const d = 0.95, b = buf(d);
  ajouter(b, bande(0.75, 130060, (t) => 5200 - 3300 * (t / 0.75), 1.2, (t) => att(t, 0.01) * (1 - t / 0.75) ** 0.7 * 0.6), 0); ajouter(b, filtreBande(osc(0.7, (t) => 430 - 270 * (t / 0.7) + 26 * Math.sin(TAU * 31 * t), (t) => att(t, 0.02) * (1 - t / 0.7) * 0.55, dent), 900, 0.9), 0.04, 1.2); ajouter(b, osc(0.09, (t) => 190 - 700 * t, (t) => cloc(t, 0.09) * 0.4), 0.82);
  return fondu(b, 0.002, 0.08);
}
function crepe() { const b = buf(0.4); for (const [t0, v] of [[0, 1], [0.1, 0.5], [0.19, 0.3]]) { ajouter(b, bande(0.09, 130070 + Math.round(t0 * 100), () => 820, 0.8, (t) => expo(t, 0.018) * v), t0); ajouter(b, osc(0.08, () => 96, (t) => expo(t, 0.02) * v * 0.5), t0); } return fondu(b, 0.001, 0.1); }
/** Il frôle le lampadaire. */
function ding() { const b = buf(1.3); ajouter(b, cloche(1174, 1.2, METAL, 0.36, { frappe: 0.35, battement: 0.004, brillance: 9000 }), 0, 0.6); ajouter(b, cloche(1760, 0.8, METAL, 0.18, { frappe: 0.2 }), 0.004, 0.2); return fondu(salle(b, 0.3, 0.83, 0.5), 0.0006, 0.5); }
function pelote() { const b = buf(0.4); ajouter(b, froisse(0.16, 130080, 1700, 0.8), 0); ajouter(b, osc(0.1, (t) => 300 + 260 * t * 10, (t) => cloc(t, 0.1) * 0.3), 0.02); ajouter(b, osc(0.09, () => 130, (t) => expo(t, 0.02) * 0.5), 0.26); return fondu(b, 0.003, 0.08); }

// ------------------------------------------------------------------ Le corps
function pas(g: number) { const b = buf(0.24); ajouter(b, pasPierre(g), 0, 0.8); ajouter(b, bande(0.1, 130100 + g, () => 1900 + 260 * g, 1.1, (t) => expo(t, 0.018) * 0.3), 0.012); return fondu(b, 0.001, 0.07); }
/** Deux mains qui se tapent. */
function tape() { const b = buf(0.3); ajouter(b, bande(0.12, 130110, () => 1500, 0.9, (t) => expo(t, 0.013) * 1.2), 0); ajouter(b, bruit(0.03, 130111, () => 5200, (t) => expo(t, 0.005)), 0, 0.6); return fondu(salle(b, 0.2, 0.74, 0.2), 0.0005, 0.1); }
/** Les gros gants : claque épaisse, latex et mousse. */
function gants() { const b = buf(0.34); ajouter(b, bande(0.16, 130120, () => 620, 0.8, (t) => expo(t, 0.026) * 1.2), 0); ajouter(b, osc(0.14, (t) => 120 + 50 * expo(t, 0.01), (t) => expo(t, 0.03) * 0.8), 0); ajouter(b, bande(0.09, 130121, () => 2300, 1.4, (t) => cloc(t, 0.09) * 0.2), 0.06); return fondu(salle(b, 0.12, 0.7, 0.14), 0.0008, 0.1); }
const tissu = () => fondu(froisse(0.42, 130130, 1250, 0.8), 0.006, 0.1);
function sursaut() { const b = buf(0.4); ajouter(b, bande(0.24, 130140, (t) => 900 + 2400 * (t / 0.24), 1, (t) => cloc(t, 0.24) * 0.5), 0); ajouter(b, osc(0.16, (t) => 150 + 280 * (t / 0.16), (t) => cloc(t, 0.16) * 0.35), 0.02); return fondu(b, 0.004, 0.12); }
const inspire = () => fondu(bande(0.5, 130150, (t) => 1100 + 1300 * (t / 0.5), 1.1, (t) => cloc(t, 0.5) ** 1.6 * 0.6), 0.02, 0.1);
const soupir = () => fondu(bande(0.8, 130160, (t) => 1500 - 900 * (t / 0.8), 1, (t) => att(t, 0.12) * (1 - t / 0.8) ** 1.3 * 0.6), 0.03, 0.2);
function coeur() { const b = buf(0.6); for (const [t0, v] of [[0, 1], [0.2, 0.65]]) ajouter(b, osc(0.24, (t) => 50 + 34 * expo(t, 0.02), (t) => att(t, 0.004) * expo(t, 0.06) * v), t0); return fondu(passeBas(b, () => 420), 0.002, 0.15); }
function genou() { const b = buf(0.5); ajouter(b, osc(0.2, (t) => 74 + 50 * expo(t, 0.015), (t) => expo(t, 0.045) * 0.8), 0.03); ajouter(b, herbe(0.45, 130170, 9), 0, 0.8); return fondu(b, 0.002, 0.12); }
/** L'herbe haute qu'on écarte. */
function herbe(dur: number, g: number, n: number) {
  const b = buf(dur), r = rng(g);
  ajouter(b, bande(dur, g + 1, (t) => 3100 + 900 * Math.sin(TAU * 5 * t), 0.7, (t) => cloc(t, dur) ** 1.3 * 0.5), 0);
  for (let k = 0; k < n; k++) { const f = 2100 + 3200 * r(); ajouter(b, bande(0.05, g + 5 + k, () => f, 1.8, (t) => cloc(t, 0.05) * 0.5), dur * (0.05 + 0.8 * r())); }
  return b;
}
/** Il grimpe : semelle qui racle, brique qui s'effrite. */
function briques() { const b = buf(0.5), r = rng(130190); ajouter(b, bande(0.22, 130191, (t) => 1500 - 2600 * t, 1, (t) => cloc(t, 0.22) * 0.7), 0); for (let k = 0; k < 9; k++) { const f = 900 + 1500 * r(); ajouter(b, osc(0.03, () => f, (t) => expo(t, 0.005) * 0.4), 0.16 + 0.28 * r()); } return fondu(salle(b, 0.12, 0.7, 0.12), 0.002, 0.1); }
function saute() { const b = buf(0.6); ajouter(b, osc(0.3, (t) => 58 + 70 * expo(t, 0.02), (t) => expo(t, 0.07)), 0); ajouter(b, herbe(0.5, 130200, 12), 0.01, 1); return fondu(b, 0.001, 0.15); }

// ------------------------------------------------------------------ Les lieux
/** Le lampadaire s'allume : relais, grésillement, note électrique. */
function lampe() { const b = buf(0.8); ajouter(b, cloche(1900, 0.08, METAL, 0.01, { frappe: 0.9 }), 0, 0.6); ajouter(b, filtreBande(osc(0.7, () => 100, (t) => (0.3 + 0.7 * expo(t, 0.12)) * (1 - t / 0.7) * 0.7 * (Math.sin(TAU * 17 * t) > -0.3 || t > 0.3 ? 1 : 0.2), dent), 1500, 0.8), 0.02, 1.4); return fondu(b, 0.001, 0.2); }
function camion() {
  const d = 2.2, b = buf(d), e = (t: number) => att(t, 0.12) * Math.max(0, Math.min(1, (d - t) / 1.1)) ** 1.1;
  ajouter(b, filtreBande(osc(d, (t) => 38 + 20 * att(t, 1.2) + 2.5 * Math.sin(TAU * 6 * t), (t) => e(t) * 0.8, dent), 210, 0.7), 0, 1.6); ajouter(b, bande(d, 130210, () => 340, 0.8, (t) => e(t) * 0.4 * (0.7 + 0.3 * Math.sin(TAU * 11 * t))), 0);
  for (const t0 of [0.18, 0.6, 1.2]) ajouter(b, osc(0.1, (t) => 120 + 60 * expo(t, 0.01), (t) => expo(t, 0.025) * 0.35), t0);
  return fondu(b, 0.02, 0.4);
}
/** Un corbeau, deux fois, plus loin la deuxième. */
function corbeau() { const b = buf(1.1); for (const [t0, v] of [[0, 1], [0.42, 0.6]]) ajouter(b, filtreBande(osc(0.26, (t) => 520 - 220 * (t / 0.26) + 40 * Math.sin(TAU * 47 * t), (t) => cloc(t, 0.26) ** 0.7 * v, dent), 1350, 1.3), t0, 1.4); return fondu(salle(b, 0.4, 0.84, 0.5), 0.004, 0.4); }
function feuille() { const b = buf(0.7), r = rng(130220); for (let k = 0; k < 9; k++) { const f = 2400 + 2600 * r(); ajouter(b, bande(0.05, 130221 + k, () => f, 1.6, (t) => expo(t, 0.011)), 0.55 * r(), 0.3 + 0.5 * r()); } return fondu(b, 0.003, 0.1); }
/** Le vent du « rien ». */
const bourrasque = () => fondu(salle(bande(2.6, 130230, (t) => 330 + 420 * cloc(t, 2.6) + 90 * Math.sin(TAU * 1.3 * t), 1.5, (t) => cloc(t, 2.6) ** 1.6 * 0.9), 0.2, 0.8, 0.3), 0.1, 0.6);
function pouf() { const b = buf(0.4); ajouter(b, bande(0.3, 130240, (t) => 1300 - 1800 * t, 0.7, (t) => expo(t, 0.06) * 0.8), 0); ajouter(b, osc(0.14, () => 88, (t) => expo(t, 0.035) * 0.5), 0); return fondu(b, 0.002, 0.12); }
function eclabousse() { const b = buf(0.6), r = rng(130250); ajouter(b, bande(0.3, 130251, (t) => 1900 + 1500 * t, 0.7, (t) => expo(t, 0.07) * 0.8), 0); for (let k = 0; k < 14; k++) { const f = 900 + 1700 * r(); ajouter(b, osc(0.05, (t) => f + 4200 * t, (t) => expo(t, 0.012) * 0.35), 0.05 + 0.4 * r()); } return fondu(b, 0.001, 0.12); }
/** La roue libre du fauteuil : cliquetis qui ralentit, moyeu qui chante. */
function roue() { const b = buf(2.4); let x = 0, k = 0; while (x < 2.1) { ajouter(b, cloche(2350 + 160 * (k % 3), 0.06, METAL, 0.01, { frappe: 0.7, brillance: 8000 }), x, 0.4 * (1 - x / 2.6)); x += 0.085 + 0.05 * x; k++; } ajouter(b, osc(2.2, (t) => 640 - 90 * t + 16 * Math.sin(TAU * 2.4 * t), (t) => cloc(t, 2.2) * 0.07), 0); return fondu(salle(b, 0.16, 0.72, 0.2), 0.002, 0.3); }
/** Vieille photo : obturateur, magnésium doux. */
function photo() { const b = buf(0.6); for (const [t0, f, v] of [[0, 1500, 1], [0.06, 1050, 0.8]]) ajouter(b, cloche(f, 0.1, METAL, 0.014, { frappe: 0.9, brillance: 8000 }), t0, 0.6 * v); ajouter(b, bande(0.45, 130260, (t) => 5200 - 5200 * t, 0.7, (t) => att(t, 0.005) * expo(t, 0.12) * 0.5), 0.05); ajouter(b, osc(0.2, (t) => 80 + 60 * expo(t, 0.02), (t) => expo(t, 0.05) * 0.5), 0.05); return fondu(salle(b, 0.16, 0.74, 0.2), 0.0006, 0.2); }
/** Des secours, très loin : deux notes voilées, sans appartenir à personne. */
function sirene() { const d = 2.6, b = osc(d, (t) => (Math.floor(t / 0.65) % 2 ? 392 : 466) + 2 * Math.sin(TAU * 5 * t), (t) => cloc(t, d) ** 1.3 * 0.5, (p) => Math.sin(p) + 0.25 * Math.sin(2 * p)); return fondu(passeBas(salle(b, 0.7, 0.86, 0.6), () => 900), 0.1, 0.8); }

// ------------------------------------------------------------------ L'effet : plus de mur
function montee() {
  const d = 0.8, b = buf(d);
  ajouter(b, riser(d), 0, 0.5); ajouter(b, osc(d, (t) => 52 + 46 * (t / d) ** 2, (t) => (t / d) ** 2 * 0.6), 0); ajouter(b, osc(d, (t) => 1300 + 4300 * (t / d) ** 2, (t) => (t / d) ** 2.6 * 0.1 * (0.6 + 0.4 * Math.sin(TAU * (8 + 12 * (t / d)) * t))), 0);
  return fondu(b, 0.02, 0.012);
}
/** Le mur explose : choc grave, briques qui claquent, puis un accord large qui s'ouvre. */
function boum() {
  const b = buf(2.6), r = rng(130300);
  ajouter(b, osc(1.0, (t) => 36 + 130 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.28)), 0, 1.1); ajouter(b, bruit(0.5, 130301, (t) => 6200 * expo(t, 0.2) + 400, (t) => expo(t, 0.1)), 0, 0.9);
  for (let k = 0; k < 40; k++) { const f = 240 + 620 * r(), t0 = 0.02 + 0.75 * r() ** 1.4; ajouter(b, osc(0.08, (t) => f + 200 * expo(t, 0.006), (t) => expo(t, 0.014)), t0, 0.32 * (1 - t0)); ajouter(b, bande(0.05, 130310 + k, () => 1300 + 1400 * alea2(k), 1.2, (t) => expo(t, 0.009)), t0, 0.22); }
  [55, 62, 67, 71, 74, 79].forEach((m, k) => ajouter(b, cloche(mf(m), 1.9, PARTIELS_CHAUDE, 0.7, { frappe: 0.05, brillance: 7000 }), 0.1 + k * 0.05, 0.16)); ajouter(b, nappe([mf(43), mf(50), mf(55), mf(59), mf(62)], 2.0, { att: 0.12, rel: 1.4, vol: 0.32, graine: 130320 }), 0.1);
  return fondu(salle(b, 0.34, 0.85, 0.8), 0.0008, 0.9);
}
const alea2 = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Les briques retombent une à une. */
function gravats() { const b = buf(1.5), r = rng(130330); for (let k = 0; k < 34; k++) { const t0 = 1.25 * r() ** 0.9, f = 180 + 420 * r(), v = 0.8 * (1 - t0 / 1.6); ajouter(b, osc(0.09, (t) => f + 120 * expo(t, 0.006), (t) => expo(t, 0.016) * v), t0, 0.6); ajouter(b, bande(0.05, 130340 + k, () => 1800, 1.1, (t) => expo(t, 0.008) * v), t0, 0.35); } return fondu(salle(b, 0.18, 0.76, 0.25), 0.002, 0.25); }
/** Le fauteuil dérape dans l'herbe. */
function derape() { const d = 0.75, b = buf(d); ajouter(b, bande(d, 130350, (t) => 1500 + 1300 * (t / d), 1.1, (t) => att(t, 0.03) * (1 - t / d) ** 0.6 * 0.8 * (0.7 + 0.3 * Math.sin(TAU * 24 * t))), 0); ajouter(b, filtreBande(osc(d, (t) => 780 + 420 * (t / d), (t) => cloc(t, d) * 0.28, dent), 1700, 1.6), 0); ajouter(b, herbe(0.6, 130360, 10), 0.05, 0.7); return fondu(b, 0.004, 0.12); }
/** Le gant sort le ballon : claque énorme. */
function arret() { const b = buf(0.8); ajouter(b, bruit(0.09, 130370, () => 4200, (t) => expo(t, 0.014)), 0, 1); ajouter(b, osc(0.4, (t) => 70 + 150 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.09)), 0, 1.1); ajouter(b, bande(0.25, 130371, () => 760, 0.8, (t) => expo(t, 0.05) * 0.8), 0.002); return fondu(salle(b, 0.28, 0.8, 0.35), 0.0005, 0.25); }
/** Tout le quartier qui exulte : voix filtrées sans paroles, applaudissements. */
function acclame() {
  const d = 2.4, m = murmure(d + 0.1, 130380, 26), b = buf(d), r = rng(130381);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = (m[i] ?? 0) * att(t, 0.12) * Math.max(0, 1 - t / d) ** 0.7 * 1.3; }
  for (let k = 0; k < 120; k++) { const t0 = (d - 0.3) * r(), f = 1000 + 1300 * r(); ajouter(b, bande(0.05, 130390 + k, () => f, 1.1, (t) => expo(t, 0.01)), t0, 0.22 * Math.min(1, t0 / 0.15) * (1 - t0 / d)); }
  return fondu(salle(passeHaut(b, 160), 0.24, 0.8, 0.4), 0.02, 0.6);
}
/** Le chat, blasé. */
function miaou() { const d = 0.55; return fondu(salle(filtreBande(osc(d, (t) => 520 + 260 * cloc(t, d * 1.25) - 120 * (t / d), (t) => cloc(t, d) ** 0.8 * 0.7, (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p)), 1150, 0.7), 0.14, 0.72, 0.2), 0.02, 0.12); }

// ------------------------------------------------------------------ Divers
const whoosh = () => fondu(bande(0.55, 130400, (t) => 350 + 1800 * cloc(t, 0.55), 0.9, (t) => cloc(t, 0.55) ** 2 * 0.6), 0.004, 0.08);
function frisson() { const b = buf(1.8); ajouter(b, nappe([mf(74), mf(75)], 1.0, { att: 0.35, rel: 0.7, coupe: 2600, vol: 0.4, vib: 0.2, graine: 130410 }), 0); ajouter(b, osc(1.6, (t) => 55 - 6 * t, (t) => cloc(t, 1.6) * 0.5), 0); return fondu(salle(b, 0.3, 0.84, 0.5), 0.02, 0.5); }
function etoile() { const b = buf(0.9); [86, 93, 98].forEach((m, k) => ajouter(b, cloche(mf(m), 0.6, PARTIELS_CHAUDE, 0.16, { frappe: 0.05, brillance: 9000 }), k * 0.055, 0.3)); return fondu(salle(b, 0.35, 0.84, 0.5), 0.002, 0.4); }
/** Le motif du renvoi : une phrase part, la même revient de l'autre côté (notes ORIGINALES). */
function motif(court = false) {
  const N: Array<[number, number, number]> = [[0, 67, 1], [0.22, 71, 0.7], [0.44, 76, 0.95], [1.1, 76, 0.8], [1.32, 71, 0.6], [1.54, 74, 0.95]], b = buf(court ? 1.3 : 3.0);
  for (const [t0, m, v] of court ? N.slice(0, 3) : N) ajouter(b, cloche(mf(m), 1.4, BOITE, 0.4, { frappe: 0.3, battement: 0.003, brillance: 6000 }), t0, 0.34 * v);
  if (!court) ajouter(b, nappe([mf(43), mf(50), mf(55), mf(59), mf(66)], 2.6, { att: 0.5, rel: 1.3, vol: 0.18, graine: 130420 }), 0.1);
  return fondu(salle(b, 0.32, 0.85, 0.7), 0.002, 0.8);
}

// ------------------------------------------------------------------ Boucles (8 s)
/** Le soir dans l'impasse : air doux, un merle, un chien très loin. */
function soir() {
  const v = vent(8, 131000, 420), out = new Float32Array(v.length), r = rng(131001);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.55;
  for (const t0 of [0.9, 1.25, 4.4, 4.62, 4.9]) { const f = 2300 + 900 * r(); dansBoucle(out, osc(0.16, (t) => f + 700 * Math.sin(TAU * 9 * t), (t) => cloc(t, 0.16) ** 1.5 * 0.1), t0); }
  for (const t0 of [6.5, 6.86]) dansBoucle(out, filtreBande(osc(0.12, (t) => 330 - 700 * t, (t) => cloc(t, 0.12) * 0.22, dent), 700, 1), t0);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 4200));
}
function pluie() {
  const out = new Float32Array(8 * SR), r = rng(131100), v = vent(8, 131101, 900);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.2 + (r() * 2 - 1) * 0.12;
  for (let k = 0; k < 150; k++) { const f = 1500 + 3600 * r(), a = 0.15 + 0.4 * r(); dansBoucle(out, bande(0.05, 131110 + k, () => f, 1.5, (t) => expo(t, 0.008) * a), 8 * r()); }
  return periodique(out, (y) => passeBas(passeHaut(y, 260), () => 6500));
}
/** La neige : le monde étouffé. */
function neige() { const v = vent(8, 131200, 260), out = new Float32Array(v.length); for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.9; return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 900)); }
/** Le jardin : insectes, oiseaux, herbe qui bouge. */
function jardin() {
  const v = vent(8, 131300, 700), out = new Float32Array(v.length), r = rng(131301);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * 0.45 + 0.03 * Math.sin(TAU * 4300 * t) * Math.max(0, Math.sin(TAU * 7 * t)) * Math.max(0, Math.sin(TAU * 0.25 * t)); }
  for (let k = 0; k < 11; k++) { const f = 2700 + 1600 * r(), t0 = 8 * r(); for (let j = 0; j < 3; j++) dansBoucle(out, osc(0.08, (t) => f + 1500 * cloc(t, 0.08), (t) => cloc(t, 0.08) ** 1.4 * 0.09), t0 + j * 0.13); }
  return periodique(out, (y) => passeBas(passeHaut(y, 160), () => 6000));
}
/** Le quartier en fête : foule sans mots, petits applaudissements. */
function fete() {
  const m = murmure(8, 131400, 20), v = vent(8, 131401, 600), out = new Float32Array(m.length), r = rng(131402);
  for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.7 + (v[i] ?? 0) * 0.25;
  for (let k = 0; k < 70; k++) { const f = 1000 + 1000 * r(); dansBoucle(out, bande(0.05, 131410 + k, () => f, 1.1, (t) => expo(t, 0.01) * 0.16), 8 * r()); }
  return periodique(out, (y) => passeBas(passeHaut(y, 140), () => 4000));
}

export function genererMur(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("soir", soir()); w("pluie", pluie()); w("neige", neige()); w("jardin", jardin()); w("fete", fete());
  w("frappe-1", frappe(130000, 96)); w("frappe-2", frappe(130001, 82)); w("mur", mur()); w("rebond", rebond()); w("attrape", attrape()); w("roule", roule()); w("siffle", siffle()); w("degonfle", degonfle()); w("crepe", crepe()); w("ding", ding()); w("pelote", pelote());
  w("pas-1", pas(1)); w("pas-2", pas(2)); w("pas-3", pas(3)); w("tape", tape()); w("gants", gants()); w("tissu", tissu()); w("sursaut", sursaut()); w("inspire", inspire()); w("soupir", soupir()); w("coeur", coeur()); w("genou", genou()); w("herbe", fondu(herbe(0.7, 130180, 14), 0.01, 0.15)); w("briques", briques()); w("saute", saute());
  w("lampe", lampe()); w("camion", camion()); w("corbeau", corbeau()); w("feuille", feuille()); w("bourrasque", bourrasque()); w("neige-pouf", pouf()); w("eclabousse", eclabousse()); w("roue", roue()); w("photo", photo()); w("sirene", sirene());
  w("montee", montee()); w("boum", boum()); w("gravats", gravats()); w("derape", derape()); w("arret", arret()); w("acclame", acclame()); w("miaou", miaou());
  w("whoosh", whoosh()); w("frisson", frisson()); w("etoile", etoile()); w("motif", motif()); w("motif-court", motif(true));
}
