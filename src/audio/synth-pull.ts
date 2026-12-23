/**
 * Bruitages de « Règle n°23 » (pull) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune imitation d'un son existant).
 *   LE PULL : pas-laine (pas mou dans la neige), traine-neige, traine-parquet, laine, laine-molle (les manches retombent), etire (la maille s'étire), col (il
 *   baisse le col), secoue ; TOC : toc-1, toc-2, toc-3 (manche mouillée contre le bois) ; EAU : goutte, gouttes, flaque ; CADEAUX QUI MARCHENT : grille-pas,
 *   grille-pouf, toast, ressort, roulette, reveil-pas, peluche ; OBJETS : billets, ticket, carton, scotch, colis-route, attrape, page, matelas, tasse, clapet, sonnerie,
 *   appel ; CABINE : aiguilles, vague, tonnerre, coque ; MAISON : porte, rafale, parquet ; CORPS : coeur, sursaut, renifle, genoux, course, etreinte, berce ;
 *   EFFET : montee (se coupe net), allume, fils, tourbillon, referme, pile, souvenir ; FIN : pose, carillon, whoosh.
 *   Boucles (8 s, sans raccord) : rue, chambre, cabine, entree.
 * Générés par `npx tsx scripts/gen-sfx-pull.ts` dans video/public/sfx/pull/.
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, cloche, PARTIELS_CHAUDE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.45);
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
const arc = (t: number, d: number, p = 1) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / d))) ** p;
const froisse = (dur: number, g: number, f: number, vol: number) => bande(dur, g, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => arc(t, dur, 1.5) * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));
function clic(g: number, f: number, vol: number, d = 0.006) {
  const b = buf(0.05);
  ajouter(b, bande(0.05, g, () => f, 2.0, (t) => att(t, 0.0002) * expo(t, d) * vol), 0);
  ajouter(b, osc(0.04, () => f * 0.42, (t) => att(t, 0.0003) * expo(t, d * 0.7) * vol * 0.5), 0);
  return b;
}
const coup = (f0: number, f1: number, tau: number, vol: number, d = 0.4) => osc(d, (t) => f0 + (f1 - f0) * expo(t, 0.016), (t) => att(t, 0.001) * expo(t, tau) * vol);
const BOIS: Partiel[] = [[1, 1, 1], [2.7, 0.4, 0.5], [5.2, 0.16, 0.3]];
const TOLE: Partiel[] = [[1, 1, 1], [1.58, 0.7, 0.8], [2.41, 0.45, 0.5], [3.9, 0.25, 0.35]];

// ------------------------------------------------------------------ Le pull
function craque(g: number, vol = 1) {
  const b = buf(0.3), r = rng(g);
  ajouter(b, bruit(0.2, g, () => 620, (t) => att(t, 0.006) * expo(t, 0.05) * 0.8 * vol), 0);
  for (let k = 0; k < 14; k++) ajouter(b, clic(g + k, 1500 + 2300 * r(), (0.3 + 0.4 * r()) * vol, 0.004), 0.13 * r() ** 0.9);
  return fondu(b, 0.002, 0.06);
}
/** Le bas des côtes se pose dans la neige : mou, étouffé, un rien de croûte. */
function pasLaine(g: number) { const b = buf(0.42); ajouter(b, coup(74, 128, 0.045, 0.7, 0.2), 0.02); ajouter(b, froisse(0.26, g, 620, 0.8), 0); ajouter(b, craque(g + 5, 0.55), 0.03); return fondu(b, 0.004, 0.08); }
/** Une manche trop longue traîne : souffle large et grain de mailles, par vagues. */
function traine(dur: number, g: number, f: number, per: number, grain: number) {
  const b = buf(dur + 0.12), r = rng(g);
  ajouter(b, bande(dur, g, (t) => f * (1 + 0.24 * Math.sin((TAU * t) / per)), 0.8, (t) => att(t, 0.12) * att(dur - t, 0.25) * 0.55 * (0.5 + 0.5 * Math.sin((TAU * t) / per - 0.6)) ** 1.2), 0);
  for (let t = 0.05; t < dur - 0.08; t += 0.022 + 0.026 * r()) ajouter(b, clic(g + Math.round(t * 1e3), f * (0.9 + 1.1 * r()), grain * (0.4 + 0.6 * r()) * (0.4 + 0.6 * Math.sin((TAU * t) / per - 0.6) ** 2), 0.004), t);
  return fondu(b, 0.03, 0.2);
}
const laine = () => fondu(salle(froisse(0.5, 24100, 760, 0.95), 0.08, 0.72, 0.15), 0.006, 0.12);
/** Les deux manches retombent, l'une après l'autre. */
function laineMolle() { const b = buf(0.95); for (const [t0, v] of [[0, 1], [0.2, 0.75]]) { ajouter(b, bruit(0.26, 24110 + Math.round(t0 * 10), () => 420, (t) => att(t, 0.008) * expo(t, 0.05) * 1.1 * v), t0); ajouter(b, coup(66, 104, 0.05, 0.55 * v, 0.2), t0); ajouter(b, froisse(0.3, 24112 + Math.round(t0 * 10), 700, 0.5 * v), t0); } return fondu(salle(b, 0.14, 0.76, 0.25), 0.003, 0.2); }
/** La maille s'étire : petits craquements de laine dont la hauteur monte, puis tient. */
function etire(dur: number, g: number, f0: number, f1: number) {
  const b = buf(dur + 0.15), r = rng(g);
  let t = 0.02;
  while (t < dur - 0.03) { const u = t / dur, f = f0 + (f1 - f0) * Math.sqrt(u); ajouter(b, osc(0.036, () => f * (1 + 0.14 * r()), (x) => att(x, 0.001) * expo(x, 0.01) * (0.24 + 0.2 * u), (p) => Math.sin(p) + 0.4 * Math.sin(2.6 * p)), t); t += 0.02 + 0.016 * r(); }
  ajouter(b, bande(dur, g + 1, (x) => 640 + 760 * (x / dur), 1.0, (x) => arc(x, dur, 0.8) * 0.4 * (0.65 + 0.35 * Math.sin(TAU * 7 * x))), 0);
  return fondu(passeBas(b, () => 4000), 0.01, 0.08);
}
/** Il baisse le col : un long frottement qui descend, tout petit à la fin. */
function col() { const b = buf(1.1), r = rng(24130); ajouter(b, bande(0.95, 24131, (t) => 1150 - 680 * (t / 0.95), 1.1, (t) => arc(t, 0.95, 1.1) * 0.7), 0); for (let k = 0; k < 15; k++) ajouter(b, osc(0.04, () => 420 - 17 * k + 20 * r(), (x) => att(x, 0.001) * expo(x, 0.011) * 0.24 * (1 - k / 20), (p) => Math.sin(p) + 0.4 * Math.sin(2.3 * p)), 0.05 + k * 0.05); ajouter(b, coup(58, 82, 0.06, 0.4, 0.25), 0.82); return fondu(salle(b, 0.2, 0.78, 0.35), 0.01, 0.2); }
function secoue() { const b = buf(0.75), r = rng(24140); for (let k = 0; k < 6; k++) ajouter(b, froisse(0.1, 24141 + k, 900 + 120 * (k % 2), 0.9 * 0.9 ** k), k * 0.075); for (let k = 0; k < 16; k++) ajouter(b, goutteUne(24150 + k, 1500 + 1700 * r(), 0.2), 0.05 + 0.5 * r()); return fondu(b, 0.004, 0.1); }

// ------------------------------------------------------------------ Toc ; l'eau
/** La goutte : une bulle minuscule dont la hauteur remonte. */
function goutteUne(g: number, f: number, vol: number) { const b = buf(0.12); ajouter(b, osc(0.09, (t) => f * (0.72 + 3.4 * t), (t) => att(t, 0.0015) * expo(t, 0.016) * vol), 0); ajouter(b, clic(g, f * 1.6, vol * 0.4, 0.002), 0); return b; }
/** Manche mouillée contre la porte : bois creux, claque d'eau, gouttes qui giclent. */
function toc(g: number, f: number, v: number) {
  const b = buf(0.8), r = rng(g);
  ajouter(b, coup(f * 0.55, f * 1.3, 0.055, 1.15 * v, 0.35), 0); ajouter(b, cloche(f, 0.4, BOIS, 0.05, { frappe: 0.5 }), 0, 0.75 * v);
  ajouter(b, bruit(0.16, g + 1, (t) => 2600 * expo(t, 0.05) + 300, (t) => att(t, 0.0006) * expo(t, 0.026) * 1.2 * v), 0); ajouter(b, froisse(0.16, g + 2, 520, 0.55), 0.005);
  for (let k = 0; k < 9; k++) ajouter(b, goutteUne(g + 10 + k, 1100 + 1900 * r(), 0.16), 0.05 + 0.32 * r());
  return fondu(salle(b, 0.34, 0.82, 0.6), 0.0006, 0.3);
}
const goutte = () => { const b = buf(0.5); ajouter(b, goutteUne(24200, 1350, 0.9), 0); ajouter(b, goutteUne(24201, 2100, 0.35), 0.07); return fondu(salle(b, 0.42, 0.84, 0.5), 0.001, 0.2); };
function gouttes() { const b = buf(2.0), T = [0, 0.31, 0.52, 0.94, 1.2, 1.31, 1.72]; T.forEach((t0, k) => ajouter(b, goutteUne(24210 + k, 1050 + 260 * ((k * 5) % 7), 0.5 - 0.03 * k), t0)); return fondu(salle(b, 0.36, 0.84, 0.5), 0.001, 0.3); }
function flaque() { const b = buf(0.9), r = rng(24230); ajouter(b, bande(0.4, 24231, (t) => 900 - 700 * t, 0.9, (t) => att(t, 0.004) * expo(t, 0.07) * 0.9), 0); for (let k = 0; k < 14; k++) ajouter(b, goutteUne(24232 + k, 700 + 1200 * r(), 0.24 * (1 - k / 18)), 0.03 + 0.5 * r() ** 1.3); return fondu(salle(b, 0.24, 0.8, 0.3), 0.002, 0.2); }

// ------------------------------------------------------------------ Les cadeaux qui marchent
/** Le grille-pain trottine : quatre petits pas de tôle dans la neige, la tartine qui cogne dans la fente. */
function grillePas() { const b = buf(1.5), r = rng(24300); for (let k = 0; k < 5; k++) { const t0 = k * 0.26; ajouter(b, craque(24301 + k * 20, 0.7), t0); ajouter(b, cloche(410 + 40 * (k % 2), 0.22, TOLE, 0.035, { frappe: 0.35, brillance: 5200 }), t0, 0.4); ajouter(b, clic(24380 + k, 2400 + 500 * r(), 0.45, 0.004), t0 + 0.07); ajouter(b, clic(24390 + k, 1500, 0.3, 0.006), t0 + 0.13); } return fondu(b, 0.002, 0.15); }
/** Il boude : ressort comprimé, souffle vexé par les fentes, pluie de miettes. */
function grillePouf() { const b = buf(1.2), r = rng(24320); ajouter(b, osc(0.2, (t) => 210 + 420 * t, (t) => arc(t, 0.2) * 0.25, (p) => Math.sin(p) + 0.4 * Math.sin(3 * p)), 0); ajouter(b, bruit(0.55, 24321, (t) => 2600 * expo(t, 0.16) + 260, (t) => att(t, 0.012) * expo(t, 0.12) * 1.1), 0.18); ajouter(b, cloche(330, 0.5, TOLE, 0.07, { frappe: 0.25 }), 0.19, 0.4); for (let k = 0; k < 18; k++) ajouter(b, clic(24322 + k, 2600 + 2600 * r(), 0.22, 0.003), 0.3 + 0.55 * r()); return fondu(salle(b, 0.12, 0.74, 0.2), 0.004, 0.2); }
/** La tartine saute : loquet, ressort qui vibre, petit « ting » de tôle. */
function toast() { const b = buf(1.3); ajouter(b, clic(24340, 1900, 1.0, 0.008), 0); ajouter(b, osc(0.5, (t) => 300 + 34 * Math.sin(TAU * 27 * t) + 160 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.09) * 0.7, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.25 * Math.sin(3.02 * p)), 0.005); ajouter(b, cloche(1318, 1.1, [[1, 1, 1], [2.76, 0.4, 0.5], [5.4, 0.14, 0.25]], 0.26, { frappe: 0.3, brillance: 8000 }), 0.015, 0.55); return fondu(salle(b, 0.18, 0.78, 0.25), 0.0006, 0.3); }
/** Une petite roue de trottinette qui couine, vexée. */
function roulette() { const b = buf(1.5), r = rng(24350); ajouter(b, bande(1.4, 24351, () => 900, 0.8, (t) => arc(t, 1.4, 0.6) * 0.32 * (0.7 + 0.3 * Math.sin(TAU * 9 * t))), 0); for (let k = 0; k < 4; k++) ajouter(b, osc(0.13, (t) => 1500 + 240 * Math.sin(TAU * 7 * t) + 90 * r(), (t) => arc(t, 0.13, 1.4) * 0.22, (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), 0.12 + k * 0.33); return fondu(b, 0.03, 0.2); }
function reveilPas() { const b = buf(1.2); for (let k = 0; k < 6; k++) { ajouter(b, clic(24360 + k, k % 2 ? 1700 : 2150, 0.9, 0.007), k * 0.17); ajouter(b, cloche(1975, 0.3, TOLE, 0.05, { frappe: 0.2, brillance: 9000 }), k * 0.17 + 0.01, 0.13); } return fondu(b, 0.001, 0.1); }
/** La grosse peluche se plante là : masse molle, neige qui saute. */
function peluche() { const b = buf(1.2); ajouter(b, coup(46, 104, 0.12, 1.2, 0.6), 0); ajouter(b, froisse(0.5, 24370, 460, 1.0), 0); ajouter(b, craque(24371, 1), 0.01); ajouter(b, craque(24391, 0.8), 0.06); ajouter(b, coup(60, 88, 0.08, 0.5, 0.3), 0.24); return fondu(salle(b, 0.12, 0.74, 0.25), 0.002, 0.25); }

// ------------------------------------------------------------------ Les objets
function billets() { const b = buf(0.8); for (let k = 0; k < 5; k++) { const t0 = k * 0.13; ajouter(b, bande(0.07, 24400 + k, (t) => 2500 + 9000 * t, 1.3, (t) => arc(t, 0.07, 0.8) * 0.7), t0); ajouter(b, clic(24410 + k, 2900, 0.5, 0.004), t0 + 0.06); } return fondu(b, 0.002, 0.08); }
/** Un bout de carton mouillé sort de la manche : froissement mat, puis un petit claquement net. */
function ticket() { const b = buf(0.8), r = rng(24420); ajouter(b, bande(0.34, 24421, (t) => 1500 + 1600 * t, 1.1, (t) => arc(t, 0.34, 1.2) * 0.6), 0); for (let k = 0; k < 12; k++) ajouter(b, clic(24422 + k, 1900 + 1700 * r(), 0.3, 0.004), 0.32 * r()); ajouter(b, clic(24440, 2300, 1.0, 0.006), 0.36); ajouter(b, clic(24441, 1500, 0.5, 0.008), 0.375); return fondu(salle(b, 0.24, 0.8, 0.25), 0.003, 0.12); }
function carton() { const b = buf(0.8); ajouter(b, coup(110, 190, 0.045, 0.9, 0.25), 0); ajouter(b, froisse(0.3, 24450, 980, 0.9), 0); ajouter(b, coup(140, 210, 0.035, 0.6, 0.2), 0.2); ajouter(b, froisse(0.24, 24451, 1350, 0.6), 0.2); return fondu(salle(b, 0.14, 0.76, 0.2), 0.002, 0.12); }
/** Le scotch : long déchirement collant qui monte, coupé net. */
function scotch() { const b = buf(0.75), r = rng(24460); ajouter(b, bande(0.5, 24461, (t) => 1700 + 3400 * (t / 0.5) ** 1.5, 0.9, (t) => att(t, 0.01) * 0.75 * (0.6 + 0.4 * Math.sin(TAU * 62 * t))), 0); for (let t = 0; t < 0.5; t += 0.006 + 0.005 * r()) ajouter(b, clic(24470 + Math.round(t * 1e3), 2300 + 2600 * r(), 0.4, 0.002), t); ajouter(b, clic(24469, 2900, 1.2, 0.005), 0.505); return fondu(salle(b, 0.1, 0.72, 0.15), 0.002, 0.06); }
/** Le colis file sur la route : quatre petites roues, cahots, vent de la course. */
function colisRoute() { const b = buf(1.9), r = rng(24480); ajouter(b, bande(1.8, 24481, (t) => 380 + 260 * arc(t, 1.8), 0.7, (t) => arc(t, 1.8, 0.7) * 0.7), 0); for (let t = 0.05; t < 1.7; t += 0.085 + 0.03 * r()) { ajouter(b, clic(24482 + Math.round(t * 100), 900 + 700 * r(), 0.5, 0.007), t); if (r() > 0.55) ajouter(b, coup(120, 190, 0.03, 0.45, 0.15), t); } ajouter(b, bande(1.8, 24499, (t) => 900 + 900 * t, 1.2, (t) => arc(t, 1.8, 1.4) * 0.3), 0); return fondu(b, 0.02, 0.2); }
const attrape = () => { const b = buf(0.6); ajouter(b, coup(96, 180, 0.05, 1.1, 0.3), 0); ajouter(b, froisse(0.24, 24500, 1000, 0.8), 0); return fondu(salle(b, 0.12, 0.74, 0.2), 0.001, 0.12); };
/** Une page de calendrier s'arrache, flotte et tombe. */
function page(g: number) { const b = buf(0.8); ajouter(b, bande(0.2, g, (t) => 1500 + 11000 * t, 1.0, (t) => att(t, 0.004) * arc(t, 0.2, 0.6) * 0.8), 0); ajouter(b, clic(g + 1, 2600, 0.7, 0.004), 0.19); for (const t0 of [0.3, 0.46]) ajouter(b, froisse(0.13, g + 2 + Math.round(t0 * 10), 1900, 0.3), t0); return fondu(salle(b, 0.14, 0.76, 0.2), 0.001, 0.15); }
/** Elle se laisse tomber sur le lit : couette, ressorts. */
function matelas() { const b = buf(1.1); ajouter(b, coup(68, 130, 0.08, 1.0, 0.4), 0); ajouter(b, froisse(0.5, 24520, 520, 0.9), 0); for (const [t0, f] of [[0.05, 260], [0.17, 310], [0.32, 280]]) ajouter(b, osc(0.2, (t) => f * (1 + 0.05 * Math.sin(TAU * 31 * t)), (t) => att(t, 0.003) * expo(t, 0.05) * 0.16, (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), t0); return fondu(salle(b, 0.14, 0.76, 0.2), 0.002, 0.2); }
const tasse = () => { const b = buf(0.5); ajouter(b, cloche(1480, 0.4, [[1, 1, 1], [2.32, 0.5, 0.6], [4.25, 0.2, 0.3]], 0.05, { frappe: 0.4, brillance: 7000 }), 0, 0.7); ajouter(b, clic(24530, 2300, 0.5, 0.005), 0); ajouter(b, goutteUne(24531, 900, 0.3), 0.09); return fondu(salle(b, 0.22, 0.78, 0.25), 0.0008, 0.12); };
/** Les volets de l'heure basculent : clac, clac. */
function clapet() { const b = buf(0.5); for (const [t0, v] of [[0, 1], [0.075, 0.7]]) { ajouter(b, clic(24540 + Math.round(t0 * 100), 1500, 1.2 * v, 0.009), t0); ajouter(b, coup(220, 340, 0.022, 0.55 * v, 0.12), t0); } return fondu(salle(b, 0.2, 0.78, 0.2), 0.0006, 0.1); }
/** Petite sonnerie ORIGINALE du soir : trois notes claires. */
function sonnerie() { const b = buf(1.6); [[0, 76], [0.16, 81], [0.32, 85]].forEach(([t0, n]) => { ajouter(b, cloche(mf(n), 1.1, [[1, 1, 1], [2.76, 0.3, 0.5], [5.4, 0.1, 0.25]], 0.26, { frappe: 0.24, brillance: 7000 }), t0, 0.42); ajouter(b, clic(24550 + n, 2600, 0.3, 0.004), t0); }); return fondu(salle(b, 0.24, 0.8, 0.35), 0.001, 0.4); }
/** L'appel s'établit : deux gouttes de son qui montent, un souffle de ligne. */
function appel() { const b = buf(1.1); [[0, 69], [0.13, 76]].forEach(([t0, n]) => ajouter(b, osc(0.3, () => mf(n), (t) => att(t, 0.006) * expo(t, 0.08) * 0.6), t0)); ajouter(b, bande(0.9, 24560, () => 1500, 0.7, (t) => arc(t, 0.9, 1.2) * 0.14), 0.15); return fondu(salle(b, 0.2, 0.78, 0.3), 0.003, 0.25); }

// ------------------------------------------------------------------ La cabine
/** Deux aiguilles minuscules : tic-tic réguliers, le fil qui glisse entre deux. */
function aiguilles() { const b = buf(2.4), r = rng(24600); for (let k = 0; k < 14; k++) { const t0 = k * 0.165; ajouter(b, cloche(k % 2 ? 2640 : 3050, 0.14, [[1, 1, 1], [2.4, 0.5, 0.5]], 0.018, { frappe: 0.5, brillance: 9000 }), t0, 0.5); ajouter(b, clic(24601 + k, 3000 + 700 * r(), 0.6, 0.003), t0); if (k % 2) ajouter(b, froisse(0.09, 24620 + k, 1200, 0.35), t0 + 0.05); } return fondu(b, 0.001, 0.12); }
/** Une grosse vague contre la coque : ça monte, ça claque, ça ruisselle. */
function vague() { const b = buf(2.2), r = rng(24640); ajouter(b, bande(0.6, 24641, (t) => 260 + 700 * t, 0.7, (t) => (t / 0.6) ** 1.6 * 0.8), 0); ajouter(b, coup(42, 96, 0.22, 1.2, 0.9), 0.6); ajouter(b, bruit(1.3, 24642, (t) => 3400 * expo(t, 0.3) + 380, (t) => att(t, 0.004) * expo(t, 0.28) * 1.2), 0.6); for (let k = 0; k < 26; k++) ajouter(b, goutteUne(24650 + k, 700 + 1600 * r(), 0.13), 0.8 + 1.1 * r()); return fondu(salle(b, 0.2, 0.8, 0.4), 0.02, 0.4); }
function tonnerre() { const b = buf(2.8); ajouter(b, bruit(2.6, 24680, (t) => 900 * expo(t, 0.25) + 110, (t) => att(t, 0.01) * (expo(t, 0.16) + 0.5 * expo(t, 0.8) * (0.7 + 0.3 * Math.sin(TAU * 3.3 * t + Math.sin(TAU * 1.1 * t)))) * 1.3), 0); ajouter(b, coup(34, 60, 0.6, 0.8, 1.8), 0.05); return fondu(salle(b, 0.26, 0.86, 0.6), 0.004, 0.9); }
/** Le bois de la coque travaille. */
function coque() { const b = buf(1.6), r = rng(24690); let t = 0.02; while (t < 1.2) { const f = 118 + 64 * Math.sin(2.2 * t) + 16 * r(); ajouter(b, osc(0.05, () => f, (x) => att(x, 0.002) * expo(x, 0.016) * 0.42, (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.35 * Math.sin(3.1 * p)), t); t += 0.028 + 0.034 * r(); } return fondu(salle(b, 0.34, 0.84, 0.5), 0.01, 0.3); }

// ------------------------------------------------------------------ La maison, les corps
function porte() { const b = buf(1.4), r = rng(24700); ajouter(b, clic(24701, 1500, 1.0, 0.01), 0); ajouter(b, clic(24702, 2200, 0.7, 0.006), 0.05); for (let t = 0.1; t < 0.7; t += 0.026 + 0.018 * r()) ajouter(b, osc(0.03, () => 290 + 230 * t + 50 * r(), (x) => att(x, 0.001) * expo(x, 0.009) * 0.3, (p) => Math.sin(p) + 0.5 * Math.sin(3 * p)), t); ajouter(b, bande(1.1, 24703, (t) => 520 + 200 * t, 0.8, (t) => arc(t, 1.1, 1.2) * 0.5), 0.12); return fondu(salle(b, 0.24, 0.8, 0.4), 0.001, 0.25); }
const rafale = () => fondu(salle(bande(1.6, 24710, (t) => 400 + 520 * arc(t, 1.6), 0.8, (t) => arc(t, 1.6, 1.2) * 0.8 * (0.75 + 0.25 * Math.sin(TAU * 3 * t))), 0.12, 0.76, 0.3), 0.02, 0.4);
function parquet() { const b = buf(0.3); ajouter(b, coup(84, 150, 0.035, 0.9, 0.2), 0); ajouter(b, bruit(0.12, 24720, () => 900, (t) => att(t, 0.002) * expo(t, 0.022) * 0.7), 0); ajouter(b, cloche(205, 0.2, BOIS, 0.025, { frappe: 0.3 }), 0, 0.3); return fondu(b, 0.001, 0.06); }
/** Elle met le pied sur sa manche : la laine se tend d'un coup, deux pas de rattrapage. */
function trebuche() { const b = buf(1.0); ajouter(b, etire(0.14, 24730, 420, 900), 0, 0.9); ajouter(b, coup(150, 260, 0.03, 0.6, 0.2), 0.12); for (const t0 of [0.2, 0.36, 0.47]) ajouter(b, parquet(), t0, 0.9); return fondu(salle(b, 0.18, 0.76, 0.25), 0.002, 0.15); }
function coeur() { const b = buf(0.85); for (const [t0, a] of [[0, 1], [0.27, 0.7]]) { ajouter(b, osc(0.3, (t) => 48 + 30 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0); ajouter(b, osc(0.2, (t) => 96 + 40 * expo(t, 0.02), (t) => att(t, 0.006) * expo(t, 0.05) * a * 0.3), t0); } return fondu(passeBas(b, () => 420), 0.004, 0.15); }
const sursaut = () => fondu(salle(bande(0.26, 24740, (t) => 1300 + 3200 * (t / 0.26), 1.2, (t) => (t / 0.26) ** 0.6 * expo(Math.max(0, t - 0.17), 0.025) * 0.9), 0.16, 0.74, 0.2), 0.004, 0.06);
function renifle() { const b = buf(0.7); for (const [t0, d, v] of [[0, 0.16, 0.5], [0.25, 0.27, 0.6]]) ajouter(b, bande(d, 24750 + Math.round(t0 * 10), (t) => 1600 + 2500 * (t / d), 1.6, (t) => arc(t, d, 1.2) * v * (0.75 + 0.25 * Math.sin(TAU * 42 * t))), t0); return fondu(salle(b, 0.22, 0.76, 0.3), 0.003, 0.1); }
function genoux() { const b = buf(0.8); for (const [t0, v] of [[0, 1], [0.09, 0.75]]) { ajouter(b, coup(72, 140, 0.05, 1.0 * v, 0.3), t0); ajouter(b, cloche(180, 0.25, BOIS, 0.035, { frappe: 0.3 }), t0, 0.4 * v); } ajouter(b, froisse(0.3, 24760, 780, 0.45), 0.03); return fondu(salle(b, 0.24, 0.8, 0.35), 0.001, 0.2); }
/** Elle se jette dans la laine : choc mou, manches qui claquent doucement, longue expiration de mailles. */
function etreinte() { const b = buf(2.1); ajouter(b, bruit(0.3, 24770, () => 300, (t) => att(t, 0.008) * expo(t, 0.07) * 1.4), 0); ajouter(b, coup(60, 118, 0.08, 0.8, 0.3), 0); ajouter(b, froisse(0.8, 24771, 640, 0.95), 0.02); ajouter(b, froisse(0.9, 24772, 480, 0.55), 0.65); ajouter(b, bande(1.1, 24773, (t) => 780 - 240 * t, 1.0, (t) => arc(t, 1.1, 1.6) * 0.28), 0.8); return fondu(salle(b, 0.16, 0.78, 0.3), 0.004, 0.35); }
/** Il la berce : la laine respire. */
const berce = () => { const b = buf(1.7); ajouter(b, bande(0.8, 24780, (t) => 480 + 160 * arc(t, 0.8), 0.9, (t) => arc(t, 0.8, 1.5) * 0.7), 0); ajouter(b, bande(0.8, 24781, (t) => 560 - 160 * arc(t, 0.8), 0.9, (t) => arc(t, 0.8, 1.5) * 0.5), 0.82); return fondu(b, 0.03, 0.2); };

// ------------------------------------------------------------------ L'effet
/** Montée : la laine se tend, la hauteur grimpe, tout se coupe net (le silence appartient au geste). */
function montee() { const b = buf(2.0); ajouter(b, riser(2.0), 0, 0.5); ajouter(b, osc(2.0, (t) => 110 + 110 * (t / 2) ** 2, (t) => (t / 2) ** 2 * 0.4, (p) => Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)), 0); ajouter(b, etire(1.98, 24800, 170, 640), 0, 0.8); return fondu(b, 0.05, 0.006); }
/** La laine s'allume : souffle grave, accord chaud qui s'ouvre, mailles qui tintent de bas en haut. */
function allume() { const b = buf(4.4), r = rng(24810); ajouter(b, coup(44, 88, 0.5, 0.9, 1.8), 0); ajouter(b, nappe([mf(45), mf(52), mf(57), mf(61), mf(64), mf(69)], 4.0, { att: 0.35, rel: 1.8, vol: 0.55, graine: 24811 }), 0); ajouter(b, bande(1.4, 24812, (t) => 400 + 2600 * (t / 1.4) ** 1.4, 0.9, (t) => arc(t, 1.4, 1.1) * 0.5), 0); const N = [57, 61, 64, 69, 73, 76, 81, 85, 88, 93]; for (let k = 0; k < 22; k++) ajouter(b, cloche(mf(N[Math.min(9, Math.floor(k / 2.3))]) * (1 + 0.002 * r()), 1.1, PARTIELS_CHAUDE, 0.24, { frappe: 0.12, battement: 0.002, brillance: 6500 }), 0.08 + k * 0.095 + 0.03 * r(), 0.15 + 0.05 * r()); return fondu(salle(b, 0.34, 0.87, 1.2), 0.004, 1.4); }
/** Les fils filent en spirale : souffles qui tournent, brins pincés. */
function fils(dur: number, g: number) { const b = buf(dur + 0.2), r = rng(g), N = [69, 73, 76, 81, 85]; ajouter(b, bande(dur, g, (t) => 1200 + 700 * Math.sin(TAU * 1.05 * t), 1.2, (t) => arc(t, dur, 0.7) * 0.5 * (0.55 + 0.45 * Math.sin(TAU * 1.05 * t + 1))), 0); for (let t = 0.05; t < dur - 0.3; t += 0.09 + 0.09 * r()) { const f = mf(N[Math.floor(5 * r())]); ajouter(b, osc(0.35, () => f, (x) => att(x, 0.002) * expo(x, 0.07) * (0.12 + 0.1 * r()), (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), t); } return fondu(salle(b, 0.3, 0.85, 0.6), 0.03, 0.5); }
/** Le tourbillon se resserre avec les manches : il tourne de plus en plus court, et se pose. */
function tourbillon() { const b = buf(3.0); let p = 0; for (let k = 0; k < 9; k++) { const d = 0.5 - 0.035 * k; ajouter(b, bande(d, 24850 + k, (t) => 500 + (900 + 90 * k) * arc(t, d), 1.0, (t) => arc(t, d, 1.6) * (0.75 - 0.04 * k)), p); p += d * 0.68; } ajouter(b, nappe([mf(57), mf(64), mf(69), mf(73)], 2.6, { att: 1.0, rel: 1.0, vol: 0.3, graine: 24870 }), 0); return fondu(salle(b, 0.24, 0.84, 0.6), 0.01, 0.6); }
/** Les manches se referment : laine contre laine, un coup sourd et tendre. */
function referme() { const b = buf(1.8); ajouter(b, froisse(0.7, 24880, 620, 1.0), 0); ajouter(b, etire(0.5, 24881, 200, 340), 0.15, 0.6); ajouter(b, bruit(0.3, 24882, () => 300, (t) => att(t, 0.008) * expo(t, 0.07) * 1.3), 0.62); ajouter(b, coup(56, 104, 0.12, 0.9, 0.5), 0.62); ajouter(b, froisse(0.6, 24883, 460, 0.5), 0.75); return fondu(salle(b, 0.2, 0.8, 0.4), 0.01, 0.35); }
/** Pile le tour : les deux bouts se touchent. Un seul accord, plein, qui s'éteint doucement. */
function pile() { const b = buf(3.4); ajouter(b, coup(55, 82, 0.2, 0.5, 0.7), 0); [57, 64, 69, 73, 76].forEach((n, k) => ajouter(b, cloche(mf(n), 2.8, PARTIELS_CHAUDE, 0.75, { frappe: 0.1, battement: 0.002, brillance: 5600 }), k * 0.035, 0.27)); ajouter(b, nappe([mf(45), mf(57), mf(61), mf(64)], 3.0, { att: 0.3, rel: 1.8, vol: 0.34, graine: 24890 }), 0); return fondu(salle(b, 0.32, 0.86, 0.9), 0.002, 1.2); }
/** Le souvenir s'ouvre : une aspiration chaude, puis une lueur tenue. */
function souvenir() { const b = buf(2.6); ajouter(b, bande(0.55, 24900, (t) => 500 + 2300 * (t / 0.55) ** 2, 0.9, (t) => (t / 0.55) ** 1.7 * 0.55), 0); ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 2.1, { att: 0.3, rel: 1.2, vol: 0.5, graine: 24901 }), 0.4); ajouter(b, cloche(mf(81), 1.6, PARTIELS_CHAUDE, 0.4, { frappe: 0.1, brillance: 6000 }), 0.5, 0.2); return fondu(salle(b, 0.34, 0.86, 0.8), 0.01, 0.9); }

// ------------------------------------------------------------------ La fin
const whoosh = () => fondu(bande(0.6, 24910, (t) => 350 + 1700 * arc(t, 0.6), 0.9, (t) => arc(t, 0.6, 2) * 0.6), 0.004, 0.08);
function pose() { const b = buf(0.9); [73, 81].forEach((n, k) => ajouter(b, cloche(mf(n), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.3, brillance: 7000 }), k * 0.07, 0.4)); ajouter(b, whoosh(), 0, 0.4); return fondu(b, 0.003, 0.2); }
/** Motif ORIGINAL du pull : il descend comme une manche qui traîne, et remonte. */
function carillon() { const b = buf(3.2); [[0, 81], [0.24, 76], [0.48, 73], [0.86, 69], [1.24, 73], [1.48, 78], [1.78, 81]].forEach(([t0, n]) => ajouter(b, cloche(mf(n), 1.5, PARTIELS_CHAUDE, 0.42, { frappe: 0.14, battement: 0.002, brillance: 6500 }), t0, 0.27)); ajouter(b, nappe([mf(45), mf(57), mf(61), mf(64)], 2.6, { att: 0.4, rel: 1.4, vol: 0.22, graine: 24930 }), 0.1); return fondu(salle(b, 0.3, 0.85, 0.7), 0.002, 0.8); }

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function rue() {
  const v = vent(8, 25000, 420), out = new Float32Array(v.length), r = rng(25001);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.62;
  for (let k = 0; k < 9; k++) dansBoucle(out, craque(25010 + k * 31, 0.1 + 0.08 * r()), k * 0.88 + 0.2);
  for (const [t0, f] of [[1.1, 2093], [1.34, 2637], [4.4, 2349], [6.7, 2794]]) dansBoucle(out, cloche(f, 0.9, PARTIELS_CHAUDE, 0.2, { frappe: 0.1 }), t0, 0.05);
  for (const t0 of [2.9, 5.6]) dansBoucle(out, grillePas(), t0, 0.045); // au loin, un autre cadeau rentre chez lui
  return periodique(out, (y) => passeBas(passeHaut(y, 80), () => 6500));
}
function chambre() {
  const v = vent(8, 25040, 200), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.3;
  for (let k = 0; k < 8; k++) dansBoucle(out, clic(25041 + k, k % 2 ? 1500 : 1850, 0.16, 0.007), k + 0.3); // le réveil
  dansBoucle(out, clic(25050, 640, 0.16, 0.02), 3.1); dansBoucle(out, clic(25051, 720, 0.12, 0.02), 6.4); // le bois craque
  for (const t0 of [1.6, 5.2]) dansBoucle(out, bande(1.6, 25052 + Math.round(t0), (t) => 700 + 220 * arc(t, 1.6), 1.6, (t) => arc(t, 1.6, 2) * 0.12), t0);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 5200));
}
function cabine() {
  const v = vent(8, 25060, 340), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] = v[i] * (0.75 + 0.3 * Math.sin((TAU * t) / 4)) + 0.05 * Math.sin(TAU * 54 * t) * (0.8 + 0.2 * Math.sin((TAU * t) / 2)); } // le moteur, très loin
  for (const t0 of [0.6, 4.7]) dansBoucle(out, coque(), t0, 0.3);
  for (const t0 of [2.4, 6.3]) dansBoucle(out, bande(1.7, 25070 + Math.round(t0), (t) => 330 + 500 * arc(t, 1.7), 0.7, (t) => arc(t, 1.7, 1.6) * 0.6), t0); // vagues contre la coque
  return periodique(out, (y) => passeBas(passeHaut(y, 45), () => 5200));
}
function entree() {
  const v = vent(8, 25080, 300), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.6;
  [0.5, 1.7, 2.3, 3.6, 4.4, 5.5, 6.1, 7.3].forEach((t0, k) => dansBoucle(out, goutteUne(25090 + k, 1000 + 230 * ((k * 3) % 5), 0.14), t0)); // il goutte sur le parquet
  for (const t0 of [2.0, 5.8]) dansBoucle(out, bande(1.8, 25100 + Math.round(t0), (t) => 640 + 260 * arc(t, 1.8), 2.2, (t) => arc(t, 1.8, 2) * 0.16), t0);
  return periodique(out, (y) => passeBas(passeHaut(y, 55), () => 5200));
}

export function genererPull(dir: string) {
  const S = (n: string, b: Float32Array, p = 0.7) => ecrireSfx(dir, n, b, p);
  S("pas-laine", pasLaine(24000)); S("pas-laine-2", pasLaine(24040)); S("traine-neige", traine(1.9, 24060, 900, 0.95, 0.24)); S("traine-parquet", traine(1.7, 24080, 1250, 0.8, 0.2));
  S("laine", laine()); S("laine-molle", laineMolle()); S("etire", etire(0.85, 24120, 230, 560)); S("col", col()); S("secoue", secoue());
  S("toc-1", toc(24160, 172, 0.95)); S("toc-2", toc(24170, 186, 1.0)); S("toc-3", toc(24180, 160, 1.1), 0.78); S("goutte", goutte()); S("gouttes", gouttes()); S("flaque", flaque());
  S("grille-pas", grillePas()); S("grille-pouf", grillePouf()); S("toast", toast()); S("roulette", roulette()); S("reveil-pas", reveilPas()); S("peluche", peluche());
  S("billets", billets()); S("ticket", ticket()); S("carton", carton()); S("scotch", scotch()); S("colis-route", colisRoute()); S("attrape", attrape()); S("page", page(24510)); S("matelas", matelas()); S("tasse", tasse()); S("clapet", clapet()); S("sonnerie", sonnerie()); S("appel", appel());
  S("aiguilles", aiguilles()); S("vague", vague()); S("tonnerre", tonnerre()); S("coque", coque());
  S("porte", porte()); S("rafale", rafale()); S("parquet", parquet()); S("trebuche", trebuche());
  S("coeur", coeur()); S("sursaut", sursaut()); S("renifle", renifle()); S("genoux", genoux()); S("etreinte", etreinte()); S("berce", berce());
  S("montee", montee()); S("allume", allume(), 0.75); S("fils", fils(2.6, 24830)); S("tourbillon", tourbillon()); S("referme", referme()); S("pile", pile()); S("souvenir", souvenir());
  S("whoosh", whoosh()); S("pose", pose()); S("carillon", carillon());
  S("rue", rue()); S("chambre", chambre()); S("cabine", cabine()); S("entree", entree());
}
