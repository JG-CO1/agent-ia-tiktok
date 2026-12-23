/**
 * Bruitages de « Règle n°22 » (fenetre) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son existant).
 *   LA STATUE : pas-1, pas-2, pas-3 (de plus en plus près), pas-doux, oeil (la pierre tourne), paupiere, tourne (elle pivote), doigt, robe (la pierre de la robe
 *   frôle la neige), souffle (l'air qu'elle déplace), main-toit (la charpente gémit doucement) ; LUMIÈRE : or-1, or-2, or-3 (une fenêtre s'allume), lampe,
 *   trainee (quarante fenêtres l'une après l'autre), braise ; NEIGE : glisse-toit, paquet, pouf, pas-neige, course-neige, craque, pelle ; MAISON : volet, volet-2,
 *   volets-tremblent, verre-tremble, verre-glisse, verre-arret, boule, assiette, couvert, cuillere, chaise, porte, course, nappe, buche, brosse, canard, clic (interrupteur) ;
 *   VIE : tel, soupir, sursaut, coeur, renifle, guirlande, buee, rafale, whoosh, pose ; montee (riser coupé net), vide, cloches, carillon (motif ORIGINAL).
 *   Boucles (8 s, sans raccord) : nuit-noel, maison, chambre, place.
 * Générés par `npx tsx scripts/gen-sfx-fenetre.ts` dans video/public/sfx/fenetre/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, periodique, passeBas, cloche, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR)); x.set(b);
  const r = reverbe(x, decay, 0.45);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec); let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; }
const arc = (t: number, d: number, p = 1) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))) ** p;
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => arc(t, dur, 1.5) * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
function clic(g: number, f: number, vol: number, d = 0.006) { const b = buf(0.05); ajouter(b, bande(0.05, g, () => f, 2.0, (t) => att(t, 0.0002) * expo(t, d) * vol), 0); ajouter(b, osc(0.04, () => f * 0.42, (t) => att(t, 0.0003) * expo(t, d * 0.7) * vol * 0.5), 0); return b; }
const coup = (f0: number, f1: number, tau: number, vol: number, d = 0.4) => osc(d, (t) => f0 + (f1 - f0) * expo(t, 0.016), (t) => att(t, 0.001) * expo(t, tau) * vol);
const BOIS: Partiel[] = [[1, 1, 1], [2.7, 0.4, 0.5], [5.2, 0.16, 0.3]], VERRE: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.7], [4.25, 0.35, 0.5], [6.63, 0.16, 0.3]];

// ------------------------------------------------------------------ La pierre
/** Pierre qui frotte sur pierre : grains graves, irréguliers, qui se resserrent avec la vitesse. */
function frotte(dur: number, g: number, f = 210, vol = 1) {
  const b = buf(dur + 0.1), r = rng(g);
  ajouter(b, bande(dur, g, (t) => f * 1.7 + 90 * Math.sin(TAU * 2.1 * t), 1.0, (t) => arc(t, dur, 0.8) * 0.5 * vol * (0.55 + 0.45 * Math.sin(TAU * 13 * t + 2 * Math.sin(TAU * 3 * t)))), 0);
  ajouter(b, bande(dur, g + 1, () => 1500, 0.9, (t) => arc(t, dur, 1.1) * 0.13 * vol), 0);
  for (let t = 0.02; t < dur - 0.02; t += 0.018 + 0.03 * r()) ajouter(b, osc(0.045, () => f * (0.8 + 0.6 * r()), (x) => att(x, 0.001) * expo(x, 0.01) * 0.34 * vol * arc(t, dur, 0.7), (p) => Math.sin(p) + 0.5 * Math.sin(2.3 * p)), t);
  return fondu(passeBas(b, () => 3400), 0.012, 0.08);
}
/** Un pas de géante, prudente : le sol cède d'abord (neige), puis la masse arrive, très grave. `pres` 0..1. */
function pasGeant(g: number, pres: number) {
  const b = buf(2.4), r = rng(g), v = 0.55 + 0.45 * pres;
  ajouter(b, bruit(0.34, g + 1, () => 700 + 900 * pres, (t) => att(t, 0.05) * expo(t, 0.09) * 0.7 * v), 0); // la neige s'écrase
  ajouter(b, coup(33, 96, 0.4, 1.35 * v, 1.7), 0.05); ajouter(b, coup(58, 150, 0.12, 0.8 * v, 0.6), 0.05); ajouter(b, coup(104, 210, 0.04, 0.45 * v, 0.3), 0.052);
  ajouter(b, bruit(0.8, g + 2, (t) => 420 * expo(t, 0.2) + 90, (t) => att(t, 0.004) * expo(t, 0.2) * 0.95 * v), 0.05);
  for (let k = 0; k < 22 * pres + 5; k++) ajouter(b, clic(g + 10 + k, 1200 + 2600 * r(), 0.3 * pres * (1 - k / 40), 0.004), 0.08 + 0.8 * r() ** 1.6); // retombées
  ajouter(b, frotte(0.4, g + 60, 150, 0.4 * v), 0);
  return fondu(salle(pres > 0.6 ? b : passeBas(b, () => 500 + 2600 * pres), 0.32, 0.86, 0.9), 0.004, 0.8);
}
const oeil = () => { const b = buf(0.85); ajouter(b, frotte(0.55, 22100, 260, 0.8), 0); ajouter(b, clic(22101, 700, 0.55, 0.012), 0.52); ajouter(b, coup(110, 160, 0.05, 0.4, 0.2), 0.52); return fondu(salle(b, 0.3, 0.84, 0.5), 0.004, 0.25); };
const paupiere = () => { const b = buf(0.7); ajouter(b, frotte(0.16, 22110, 330, 0.55), 0); ajouter(b, coup(150, 260, 0.03, 0.8, 0.2), 0.16); ajouter(b, clic(22111, 900, 0.7, 0.008), 0.16); ajouter(b, frotte(0.18, 22112, 360, 0.4), 0.26); return fondu(salle(b, 0.3, 0.82, 0.4), 0.003, 0.2); };
const tourne = () => { const b = buf(1.7); ajouter(b, frotte(1.4, 22120, 130, 1.0), 0); ajouter(b, frotte(0.9, 22121, 230, 0.5), 0.3); ajouter(b, coup(48, 70, 0.3, 0.6, 0.8), 1.0); return fondu(salle(b, 0.28, 0.85, 0.7), 0.02, 0.5); };
const doigt = () => { const b = buf(0.9); ajouter(b, frotte(0.42, 22130, 300, 0.7), 0); ajouter(b, coup(180, 300, 0.03, 0.7, 0.2), 0.42); ajouter(b, clic(22131, 1100, 0.6, 0.01), 0.42); return fondu(salle(b, 0.32, 0.84, 0.5), 0.004, 0.25); };
const robe = () => { const b = buf(1.3); ajouter(b, froisse(1.1, 22140, 620, 0.6), 0); ajouter(b, frotte(1.0, 22141, 170, 0.5), 0.05); return fondu(salle(b, 0.2, 0.8, 0.4), 0.05, 0.4); };
/** L'air qu'elle déplace, très bas, presque tendre. */
const souffleS = () => fondu(salle(bande(1.7, 22150, (t) => 260 + 240 * arc(t, 1.7), 0.7, (t) => arc(t, 1.7, 1.6) * 0.9), 0.3, 0.84, 0.5), 0.05, 0.5);
/** La main se pose : neige tassée, charpente qui gémit à peine, masse douce. */
function mainToit() {
  const b = buf(2.0), r = rng(22160);
  ajouter(b, bruit(0.7, 22161, () => 640, (t) => att(t, 0.12) * expo(t, 0.2) * 0.8), 0); ajouter(b, coup(44, 74, 0.26, 0.95, 0.9), 0.1);
  for (let k = 0; k < 20; k++) ajouter(b, clic(22162 + k, 1500 + 1900 * r(), 0.26, 0.004), 0.05 + 0.5 * r());
  for (let t = 0.35; t < 0.95; t += 0.03 + 0.022 * r()) ajouter(b, osc(0.04, () => 168 + 70 * (t - 0.35) + 12 * r(), (x) => att(x, 0.001) * expo(x, 0.011) * 0.26, (p) => Math.sin(p) + 0.45 * Math.sin(3 * p)), t);
  return fondu(salle(b, 0.26, 0.82, 0.6), 0.01, 0.5);
}

// ------------------------------------------------------------------ L'or
const note = (m: number, dur: number, v: number, brillance = 6000) => { const b = buf(dur); ajouter(b, cloche(mf(m), dur, PARTIELS_CHAUDE, dur * 0.3, { frappe: 0.12, battement: 0.002, brillance }), 0, v); return b; };
/** Une fenêtre s'allume : petit déclic, puis une tierce chaude. */
function or(n: number, g: number) {
  const b = buf(1.9);
  ajouter(b, clic(g, 2100, 0.5, 0.004), 0); ajouter(b, note(n, 1.7, 0.42), 0.02); ajouter(b, note(n + 4, 1.5, 0.3), 0.08); ajouter(b, note(n + 7, 1.4, 0.26), 0.14);
  ajouter(b, nappe([mf(n - 12), mf(n - 5)], 1.4, { att: 0.12, rel: 0.9, vol: 0.26, graine: g + 1 }), 0.02);
  return fondu(salle(b, 0.34, 0.85, 0.7), 0.0006, 0.7);
}
function lampe() {
  const b = buf(2.4), r = rng(22200);
  for (const [t, v] of [[0, 0.8], [0.09, 0.5], [0.22, 0.9]]) { ajouter(b, clic(22201 + Math.round(t * 100), 2600, v, 0.003), t); ajouter(b, osc(0.05, () => 100, (x) => att(x, 0.002) * expo(x, 0.02) * 0.3 * v, (p) => Math.sign(Math.sin(p)) * 0.5), t); }
  [57, 61, 64, 69].forEach((n, k) => ajouter(b, note(n, 2.0, 0.34 - 0.03 * k), 0.24 + 0.055 * k)); ajouter(b, nappe([mf(45), mf(52), mf(57)], 2.0, { att: 0.3, rel: 1.1, vol: 0.34, graine: 22205 }), 0.24); void r;
  return fondu(salle(b, 0.3, 0.84, 0.7), 0.0006, 0.8);
}
/** L'effet : quarante fenêtres l'une après l'autre, la gamme monte, de plus en plus serrée, puis l'accord plein. */
function trainee() {
  const b = buf(4.2), G = [57, 61, 64, 66, 69, 73, 76, 78, 81, 85, 88], r = rng(22300);
  for (let k = 0; k < 40; k++) { const u = k / 39, t = 1.75 * u, i = Math.min(G.length - 1, Math.floor(u * 8.5 + 1.8 * r())); ajouter(b, clic(22301 + k, 2200 + 900 * r(), 0.2, 0.003), t); ajouter(b, note(G[i], 1.1, 0.2 + 0.08 * u, 7000), t + 0.01); }
  [45, 52, 57, 61, 64, 69].forEach((n, k) => ajouter(b, note(n, 2.3, 0.28), 1.72 + 0.02 * k)); ajouter(b, nappe([mf(33), mf(45), mf(52), mf(57), mf(61)], 3.9, { att: 1.5, rel: 1.4, vol: 0.5, graine: 22350 }), 0.1);
  ajouter(b, bande(1.9, 22351, (t) => 700 + 2600 * (t / 1.9), 0.9, (t) => arc(t, 1.9, 1.4) * 0.2), 0);
  return fondu(salle(b, 0.4, 0.88, 1.2), 0.002, 1.2);
}
const braise = () => { const b = buf(1.6), r = rng(22360); for (let k = 0; k < 15; k++) ajouter(b, clic(22361 + k, 1400 + 2600 * r(), 0.3 + 0.5 * r() ** 3, 0.004), 1.4 * r()); ajouter(b, bande(1.6, 22362, () => 380, 0.8, (t) => arc(t, 1.6) * 0.16), 0); return fondu(b, 0.01, 0.2); };

// ------------------------------------------------------------------ La neige
function craque(g: number, vol = 1) { const b = buf(0.3), r = rng(g); ajouter(b, bruit(0.2, g, () => 620, (t) => att(t, 0.006) * expo(t, 0.05) * 0.8 * vol), 0); for (let k = 0; k < 14; k++) ajouter(b, clic(g + k, 1500 + 2300 * r(), (0.3 + 0.4 * r()) * vol, 0.004), 0.13 * r() ** 0.9); return fondu(b, 0.002, 0.06); }
/** La pelle racle la neige tassée, puis le petit choc du manche. */
const pelle = () => { const b = buf(0.6); ajouter(b, bande(0.5, 22910, (t) => 900 + 1500 * t, 0.9, (t) => arc(t, 0.46, 0.8) * 0.6 * (0.7 + 0.3 * Math.sin(TAU * 31 * t))), 0); ajouter(b, craque(22911, 0.6), 0.06); ajouter(b, clic(22912, 700, 0.4, 0.01), 0.46); return fondu(b, 0.01, 0.06); };
/** Un interrupteur ancien, derrière un volet. */
const interrupteur = () => { const b = buf(0.11); ajouter(b, clic(22920, 1700, 0.9, 0.004), 0); ajouter(b, clic(22921, 900, 0.5, 0.008), 0.028); return fondu(b, 0.0005, 0.03); };
const pasNeige = (n: number, per: number, g: number) => { const b = buf(n * per + 0.35); for (let k = 0; k < n; k++) ajouter(b, craque(g + k * 40, 0.8 + 0.2 * (k % 2)), k * per); return fondu(b, 0.002, 0.08); };
function pouf(g: number, f = 60) { const b = buf(0.8); ajouter(b, coup(f, f * 2.1, 0.09, 1.1, 0.5), 0); ajouter(b, bruit(0.5, g, (t) => 1500 * expo(t, 0.1) + 260, (t) => att(t, 0.004) * expo(t, 0.09)), 0); ajouter(b, craque(g + 3, 0.8), 0.01); return fondu(salle(b, 0.12, 0.74, 0.25), 0.001, 0.2); }
function glisseToit() { const b = buf(1.9); ajouter(b, bande(0.75, 22400, (t) => 480 + 900 * t, 0.8, (t) => (t / 0.75) ** 1.1 * 0.6), 0); ajouter(b, pouf(22401, 46), 0.72, 1); ajouter(b, pouf(22402, 64), 0.92, 0.6); ajouter(b, pouf(22403, 72), 1.12, 0.35); return fondu(salle(b, 0.18, 0.76, 0.3), 0.01, 0.35); }

// ------------------------------------------------------------------ La maison
function volet(g: number, f: number) { const b = buf(0.8); ajouter(b, bande(0.2, g, (t) => 500 + 1400 * t, 0.9, (t) => (t / 0.2) ** 1.5 * 0.5), 0); ajouter(b, coup(f, f * 2.3, 0.06, 1.2, 0.35), 0.2); ajouter(b, bruit(0.14, g + 1, () => 2100, (t) => att(t, 0.0006) * expo(t, 0.018) * 1.2), 0.2); ajouter(b, cloche(f * 2.4, 0.3, BOIS, 0.04, { frappe: 0.5 }), 0.2, 0.55); ajouter(b, clic(g + 2, 2600, 0.8, 0.006), 0.29); return fondu(salle(b, 0.28, 0.8, 0.45), 0.004, 0.2); }
function rattle(dur: number, g: number, f: number, per: number, o: { partiels?: Partiel[]; vol?: number } = {}) { const b = buf(dur + 0.2), r = rng(g); for (let t = 0; t < dur; t += per * (0.7 + 0.6 * r())) { const v = (1 - t / dur) ** 1.2 * (0.4 + 0.6 * r()) * (o.vol ?? 1); ajouter(b, cloche(f * (0.94 + 0.12 * r()), 0.22, o.partiels ?? BOIS, 0.035, { frappe: 0.4, brillance: 8000 }), t, 0.5 * v); ajouter(b, clic(g + Math.round(t * 1e3), f * 2, 0.4 * v, 0.004), t); } return fondu(salle(b, 0.2, 0.78, 0.3), 0.001, 0.15); }
const verreGlisse = () => { const b = buf(0.95); ajouter(b, bande(0.8, 22500, (t) => 2100 + 500 * Math.sin(TAU * 6 * t), 1.6, (t) => arc(t, 0.8, 0.8) * 0.4), 0); ajouter(b, rattle(0.7, 22501, 1480, 0.036, { partiels: VERRE, vol: 0.7 }), 0, 0.8); return fondu(b, 0.01, 0.1); };
const verreArret = () => { const b = buf(0.8); ajouter(b, clic(22510, 1900, 0.8, 0.005), 0); ajouter(b, cloche(1320, 0.7, VERRE, 0.12, { frappe: 0.3, brillance: 9000 }), 0, 0.6); ajouter(b, coup(190, 300, 0.02, 0.5, 0.1), 0); return fondu(salle(b, 0.18, 0.78, 0.3), 0.0006, 0.2); };
const tinte = (f: number, g: number, tau = 0.1) => { const b = buf(0.8); ajouter(b, clic(g, f * 1.4, 0.7, 0.004), 0); ajouter(b, cloche(f, 0.7, VERRE, tau, { frappe: 0.3, brillance: 9000 }), 0, 0.55); ajouter(b, cloche(f * 0.42, 0.3, BOIS, 0.03, { frappe: 0.4 }), 0, 0.3); return fondu(salle(b, 0.2, 0.78, 0.3), 0.0006, 0.2); };
function chaise() { const b = buf(1.1), r = rng(22520); for (let t = 0; t < 0.3; t += 0.013 + 0.008 * r()) ajouter(b, osc(0.03, () => 240 + 260 * t + 30 * r(), (x) => att(x, 0.001) * expo(x, 0.008) * 0.42, (p) => Math.sin(p) + 0.5 * Math.sin(2.7 * p)), t); ajouter(b, coup(82, 190, 0.07, 1.1, 0.35), 0.32); ajouter(b, cloche(210, 0.3, BOIS, 0.04, { frappe: 0.4 }), 0.32, 0.5); ajouter(b, froisse(0.3, 22521, 800, 0.4), 0.32); return fondu(salle(b, 0.22, 0.78, 0.35), 0.001, 0.2); }
/** La porte s'ouvre à la volée et tape le mur. */
function porte() { const b = buf(1.4); ajouter(b, clic(22530, 1500, 1.0, 0.01), 0); ajouter(b, bande(0.24, 22531, (t) => 500 + 1200 * t, 0.8, (t) => arc(t, 0.24) * 0.6), 0.02); ajouter(b, coup(70, 170, 0.1, 1.25, 0.5), 0.22); ajouter(b, bruit(0.2, 22532, () => 1700, (t) => att(t, 0.001) * expo(t, 0.03) * 1.1), 0.22); ajouter(b, rattle(0.4, 22533, 340, 0.06), 0.27, 0.5); return fondu(salle(b, 0.3, 0.82, 0.5), 0.001, 0.3); }
const course = () => { const b = buf(1.3); [0, 0.2, 0.39, 0.57, 0.74, 0.92].forEach((t, k) => { ajouter(b, coup(96 + 9 * (k % 2), 210, 0.035, 0.95, 0.2), t); ajouter(b, clic(22540 + k, 1100, 0.7, 0.009), t); ajouter(b, froisse(0.12, 22550 + k, 900, 0.2), t); }); return fondu(salle(b, 0.22, 0.8, 0.3), 0.001, 0.15); };
const buche = () => { const b = buf(0.9); ajouter(b, bruit(0.3, 22560, () => 900, (t) => arc(t, 0.3) * 0.5), 0); ajouter(b, tinte(1760, 22561, 0.08), 0.3, 0.7); ajouter(b, froisse(0.2, 22562, 600, 0.4), 0.1); return fondu(b, 0.006, 0.15); };
/** Brosse à récurer dans le dos. */
const brosse = () => { const b = buf(1.1); for (let k = 0; k < 5; k++) ajouter(b, bande(0.17, 22570 + k, (t) => (k % 2 ? 2900 - 5000 * t : 1900 + 5000 * t), 1.0, (t) => arc(t, 0.17, 0.8) * 0.8), 0.2 * k); return fondu(b, 0.004, 0.08); };
/** Couinement d'un canard de bain (deux notes de caoutchouc). */
const canard = () => { const b = buf(0.6); for (const [t0, a, z, v] of [[0, 620, 1240, 1], [0.19, 1180, 560, 0.7]]) ajouter(b, osc(0.17, (t) => a + (z - a) * Math.sin((Math.PI * t) / 0.34), (t) => arc(t, 0.17, 0.6) * 0.4 * v, (p) => Math.tanh(2.2 * Math.sin(p)) + 0.4 * Math.sin(3 * p)), t0); return fondu(passeBas(b, () => 4200), 0.003, 0.06); };

// ------------------------------------------------------------------ La vie
const tel = () => { const b = buf(0.9); [[0, 76], [0.24, 81], [0.4, 79]].forEach(([t, n]) => ajouter(b, osc(0.16, () => mf(n), (x) => att(x, 0.003) * expo(x, 0.045) * 0.5), t)); return fondu(salle(b, 0.1, 0.7, 0.15), 0.002, 0.1); };
const soupir = () => fondu(bande(1.1, 22600, (t) => 1500 - 700 * (t / 1.1), 0.9, (t) => att(t, 0.12) * (1 - t / 1.1) ** 1.3 * 0.7), 0.03, 0.2);
const sursautS = () => fondu(salle(bande(0.36, 22610, (t) => 900 + 2300 * t, 1.0, (t) => arc(t, 0.36, 0.8) * 0.8), 0.1, 0.72, 0.1), 0.006, 0.08);
const coeur = () => { const b = buf(0.8); ajouter(b, coup(52, 84, 0.07, 1.2, 0.3), 0); ajouter(b, coup(46, 74, 0.08, 0.85, 0.3), 0.22); return fondu(salle(b, 0.1, 0.74, 0.15), 0.001, 0.12); };
const renifle = () => { const b = buf(0.8); for (const [t, d, v] of [[0, 0.22, 1], [0.3, 0.16, 0.7]]) ajouter(b, bande(d, 22620 + Math.round(t * 10), (x) => 1300 + 2400 * (x / d), 1.2, (x) => arc(x, d, 1.2) * 0.6 * v), t); return fondu(b, 0.006, 0.1); };
/** Ampoules de verre qui s'entrechoquent sur leur fil. */
const guirlande = () => { const b = buf(1.8), r = rng(22630); for (let k = 0; k < 17; k++) ajouter(b, cloche(1900 + 1900 * r(), 0.4, VERRE, 0.05, { frappe: 0.3, brillance: 9000 }), 1.4 * r() ** 0.8, 0.16 + 0.16 * r()); ajouter(b, osc(0.6, (t) => 96 + 40 * t, (t) => arc(t, 0.6) * 0.3, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p)), 0); return fondu(salle(b, 0.26, 0.82, 0.5), 0.002, 0.3); };
/** Un nez, deux mains sur la vitre froide. */
const buee = () => { const b = buf(1.1); ajouter(b, coup(210, 330, 0.02, 0.7, 0.12), 0); ajouter(b, coup(190, 300, 0.02, 0.5, 0.12), 0.07); ajouter(b, osc(0.22, (t) => 900 + 500 * t, (t) => arc(t, 0.22) * 0.14, (p) => Math.sin(p) + 0.3 * Math.sin(3 * p)), 0.14); ajouter(b, bande(0.8, 22640, () => 700, 0.7, (t) => arc(t, 0.8, 1.4) * 0.3), 0.25); return fondu(b, 0.001, 0.2); };
const rafale = () => fondu(salle(bande(1.5, 22650, (t) => 420 + 520 * arc(t, 1.5), 0.8, (t) => arc(t, 1.5, 1.2) * 0.8 * (0.75 + 0.25 * Math.sin(TAU * 3 * t))), 0.12, 0.76, 0.3), 0.02, 0.4);
const whoosh = () => fondu(bande(0.5, 22660, (t) => 400 + 2400 * arc(t, 0.5), 0.9, (t) => arc(t, 0.5, 1.6) * 0.8), 0.01, 0.1);
const pose = () => { const b = buf(0.6); ajouter(b, coup(120, 240, 0.05, 1.0, 0.25), 0); ajouter(b, craque(22670, 0.6), 0.01); ajouter(b, cloche(240, 0.3, BOIS, 0.04, { frappe: 0.4 }), 0, 0.4); return fondu(salle(b, 0.2, 0.78, 0.3), 0.001, 0.2); };
/** Le vide : une seule note grave et l'air de la nuit (« pourquoi chez nous ? »). */
const vide = () => { const b = buf(3.2); ajouter(b, nappe([mf(33), mf(40)], 3.0, { att: 0.5, rel: 1.6, vol: 0.5, graine: 22680 }), 0); ajouter(b, bande(3.0, 22681, () => 480, 0.7, (t) => arc(t, 3.0, 1.3) * 0.2), 0); return fondu(salle(b, 0.36, 0.88, 0.8), 0.05, 1.0); };
/** Cloches de Noël au loin : volée originale de quatre notes. */
function cloches() { const b = buf(4.4); [[0, 69], [0.42, 73], [0.84, 71], [1.26, 64], [1.9, 69], [2.32, 76], [2.74, 73]].forEach(([t, n], k) => ajouter(b, cloche(mf(n - 12), 2.6, PARTIELS_BRONZE, 0.6, { frappe: 0.2, battement: 0.002, brillance: 4200 }), t, 0.3 - 0.02 * k)); return fondu(salle(passeBas(b, () => 2600), 0.5, 0.9, 1.2), 0.002, 1.2); }
/** Motif de fin : cinq notes qui restent en suspens (question). */
function carillon() { const b = buf(3.4); [[0, 73], [0.26, 76], [0.52, 81], [0.94, 80], [1.36, 76]].forEach(([t, n]) => ajouter(b, note(n, 1.9, 0.34, 7000), t)); ajouter(b, nappe([mf(45), mf(52), mf(61)], 3.0, { att: 0.5, rel: 1.4, vol: 0.24, graine: 22690 }), 0); return fondu(salle(b, 0.36, 0.86, 0.8), 0.001, 0.9); }

// ------------------------------------------------------------------ Boucles
const D = 8;
function boucleDe(f: (b: Float32Array) => void) { const b = buf(D); f(b); periodique(b, (x) => reverbe(x, 0.8, 0.45).map((v, i) => x[i] + v * 0.2) as Float32Array); return b; }
const nuitNoel = () => boucleDe((b) => { const v = vent(D, 22700, 420); for (let i = 0; i < b.length; i++) b[i] += v[i] * 0.6; const r = rng(22701); for (let k = 0; k < 7; k++) dansBoucle(b, note([69, 73, 76, 81][Math.floor(4 * r())], 1.8, 0.05), D * r()); for (let k = 0; k < 24; k++) dansBoucle(b, clic(22702 + k, 3400 + 1800 * r(), 0.05, 0.003), D * r()); });
/** Chez mamie : la pendule, le poêle, une braise. */
const maison = () => boucleDe((b) => { for (let k = 0; k < 8; k++) { dansBoucle(b, clic(22710 + k, k % 2 ? 1500 : 1900, 0.5, 0.006), k); dansBoucle(b, cloche(k % 2 ? 420 : 520, 0.12, BOIS, 0.02, { frappe: 0.3 }), k, 0.24); } const v = vent(D, 22711, 240); for (let i = 0; i < b.length; i++) b[i] += v[i] * 0.26; for (let k = 0; k < 4; k++) dansBoucle(b, braise(), 2 * k + 0.4, 0.3); });
const chambre = () => boucleDe((b) => { const v = vent(D, 22720, 340); for (let i = 0; i < b.length; i++) b[i] += v[i] * 0.42 + 0.05 * Math.sin((TAU * 100 * i) / SR); const r = rng(22721); for (let k = 0; k < 9; k++) dansBoucle(b, clic(22722 + k, 700 + 600 * r(), 0.09, 0.008), D * r()); });
const place = () => boucleDe((b) => { const v = vent(D, 22730, 600); for (let i = 0; i < b.length; i++) b[i] += v[i] * 0.4; for (let k = 0; k < 15; k++) dansBoucle(b, craque(22731 + k * 30, 0.5), k * (D / 15), 0.5); });

export function genererFenetre(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.71) => ecrireSfx(dir, nom, b, pic);
  S("pas-1", pasGeant(22010, 0.25), 0.6); S("pas-2", pasGeant(22020, 0.6)); S("pas-3", pasGeant(22030, 1)); S("pas-doux", pasGeant(22040, 0.45), 0.6);
  S("oeil", oeil()); S("paupiere", paupiere()); S("tourne", tourne()); S("doigt", doigt()); S("robe", robe()); S("souffle", souffleS()); S("main-toit", mainToit());
  S("or-1", or(57, 22210)); S("or-2", or(61, 22220)); S("or-3", or(64, 22230)); S("lampe", lampe()); S("trainee", trainee()); S("braise", braise(), 0.5);
  S("pelle", pelle()); S("clic", interrupteur());
  S("craque", craque(22410)); S("pas-neige", pasNeige(4, 0.4, 22420)); S("course-neige", pasNeige(6, 0.23, 22430)); S("pouf", pouf(22440)); S("glisse-toit", glisseToit()); S("paquet", pouf(22450, 48));
  S("volet", volet(22460, 104)); S("volet-2", volet(22470, 128)); S("volets-tremblent", rattle(0.9, 22480, 300, 0.045)); S("verre-tremble", rattle(0.7, 22490, 1600, 0.04, { partiels: VERRE }));
  S("verre-glisse", verreGlisse()); S("verre-arret", verreArret()); S("assiette", tinte(1180, 22580, 0.12)); S("couvert", tinte(2350, 22581, 0.07)); S("cuillere", tinte(1960, 22582, 0.05));
  S("chaise", chaise()); S("porte", porte()); S("course", course()); S("nappe", fondu(froisse(0.6, 22590, 900, 0.8), 0.01, 0.1)); S("buche", buche()); S("brosse", brosse()); S("canard", canard(), 0.5);
  S("tel", tel(), 0.5); S("soupir", soupir()); S("sursaut", sursautS()); S("coeur", coeur()); S("renifle", renifle(), 0.5); S("guirlande", guirlande()); S("buee", buee()); S("rafale", rafale()); S("whoosh", whoosh()); S("pose", pose());
  S("montee", riser(1.5, true)); S("vide", vide()); S("cloches", cloches()); S("carillon", carillon());
  S("nuit-noel", nuitNoel(), 0.5); S("maison", maison(), 0.5); S("chambre", chambre(), 0.5); S("place", place(), 0.5);
}
