/**
 * Bruitages du Short « Tout le monde a un pigeon sur la tête, sauf moi » (pigeon) : 100 % synthétisés (déterministes, aucun échantillon
 * externe, AUCUN mot, aucune imitation d'un son existant).
 *   OISEAUX : rou-a…d (roucoulements variés), rou-question (qui monte), rou-indigne (bref, sec), rou-doux (messe basse à l'oreille), rou-foule,
 *   piou (poussin), COIN (énorme, avec l'écho de la rue), coin-petit, griffes ; aile, ailes (3 battements), envol (un pigeon), envol-masse ;
 *   PLUMES : plume (une seule), plumes (nuage), plumes-retombe ;
 *   GESTES : tetes (toute la foule se tourne), cou (à-coup de tête), doigt, cheveux, souffle, clochette, biscotte, papier, tampon, frite, croque, avale,
 *   chaise, manteau, torchon, billets, poussette, hop, atterrit, chapeau, lunettes, compte ;
 *   FOULE sans mots : hoquet (toute la rue retient son souffle), cri (« aaah » à formants), course ; pas-a, pas-b, pas-geant ;
 *   COMIQUES : tic (silence gênant), sting, chute, montee, whoosh, grue, scintille, fin.
 *   Boucles (8 s, sans raccord) : rue, terrasse, ruelle, hauteur (vent là-haut).
 * Générés par `npx tsx scripts/gen-sfx-pigeon.ts` dans video/public/sfx/pigeon/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, lisse, sat, ajouter, fondu, bande, bruit, aigu, reverbe, ecrireSfx, vent, murmure, periodique, passeBas, passeHaut, filtreBande, cloche, pasPierre, pizz, marimba, riser, PARTIELS_CHAUDE, PARTIELS_BRONZE, type Partiel } from "./synth-numbers";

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
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length, o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const bosse = (t: number, d: number, k = 1) => (t < 0 || t > d ? 0 : Math.sin((Math.PI * t) / d) ** k);
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]];

// ------------------------------------------------------------------ Roucoulements : gorge gonflée, « r » roulé par une modulation à ≈ 24 Hz
/** Une bouffée : [début, durée, hauteur de départ, hauteur d'arrivée, roulement 0..1, volume]. */
type Bouffee = [number, number, number, number, number, number];
const gorge = (ph: number) => Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
function roucoule(bs: Bouffee[], graine: number, queue = 0.12) {
  const fin = Math.max(...bs.map(([a, d]) => a + d)) + queue, b = buf(fin), r = rng(graine);
  for (const [a, d, f0, f1, roule, vol] of bs) {
    const hz = 22 + 5 * r(), ph0 = r() * TAU;
    const s = osc(d, (t) => (f0 + (f1 - f0) * lisse(t / d)) * (1 + 0.09 * Math.sin((Math.PI * t) / d) + roule * 0.045 * Math.sin(TAU * hz * t + ph0)), (t) => bosse(t, d, 0.55) * (1 - roule * 0.55 * (0.5 + 0.5 * Math.sin(TAU * hz * t + ph0 + 1.2))) * vol, gorge);
    ajouter(b, s, a);
    ajouter(b, bande(d, graine + Math.round(a * 100), () => f0 * 2.4, 1.6, (t) => bosse(t, d, 1) * 0.1 * vol), a);
  }
  return fondu(salle(passeBas(b, () => 2600), 0.14, 0.7, 0.18), 0.004, 0.08);
}
const rouA = () => roucoule([[0, 0.34, 330, 400, 1, 0.8], [0.4, 0.3, 390, 315, 0.35, 0.9]], 97000);
const rouB = () => roucoule([[0, 0.16, 380, 420, 0.4, 0.7], [0.2, 0.42, 430, 330, 1, 0.9], [0.68, 0.18, 340, 300, 0.3, 0.5]], 97010);
const rouC = () => roucoule([[0, 0.5, 290, 350, 1, 0.9], [0.55, 0.22, 340, 270, 0.6, 0.7]], 97020);
const rouD = () => roucoule([[0, 0.14, 470, 520, 0.3, 0.7], [0.18, 0.14, 480, 540, 0.3, 0.75], [0.36, 0.34, 540, 420, 0.9, 0.9]], 97030);
const rouQuestion = () => roucoule([[0, 0.22, 340, 350, 1, 0.75], [0.26, 0.36, 380, 620, 0.35, 0.95]], 97040);
const rouIndigne = () => roucoule([[0, 0.1, 520, 560, 0.2, 1], [0.12, 0.34, 560, 300, 1, 1]], 97050);
const rouDoux = () => roucoule([[0, 0.13, 420, 440, 0.6, 0.6], [0.17, 0.12, 400, 430, 0.6, 0.55], [0.32, 0.15, 450, 410, 0.8, 0.65], [0.53, 0.11, 430, 450, 0.5, 0.5], [0.68, 0.24, 440, 360, 1, 0.7]], 97060);
const rouNon = () => roucoule([[0, 0.17, 430, 330, 0.5, 1], [0.24, 0.26, 390, 280, 0.9, 1]], 97070);
function rouFoule() {
  const b = buf(2.4), r = rng(97100);
  for (let k = 0; k < 22; k++) {
    const f = 300 + 260 * r(), d = 0.2 + 0.25 * r();
    ajouter(b, roucoule([[0, d * 0.7, f, f * (1 + 0.2 * r()), 0.9, 0.7], [d * 0.8, d, f * 1.1, f * 0.8, 0.7, 0.8]], 97110 + k), 1.5 * r() ** 1.4, 0.2 + 0.2 * r());
  }
  return fondu(salle(b, 0.35, 0.8, 0.5), 0.01, 0.5);
}
function piou() {
  const b = buf(0.6);
  for (const [a, f, v] of [[0, 3100, 1], [0.17, 3300, 0.85], [0.36, 2950, 0.7]]) ajouter(b, osc(0.1, (t) => f * (1 + 0.28 * Math.sin((Math.PI * t) / 0.1)), (t) => bosse(t, 0.1, 0.7) * v), a);
  return fondu(salle(b, 0.18, 0.7, 0.2), 0.002, 0.15);
}

// ------------------------------------------------------------------ Le canard
const pince = (ph: number) => {
  const x = (((ph / TAU) % 1) + 1) % 1;
  return x < 0.22 ? 1 - x / 0.11 : -1 + 0.62 * ((x - 0.22) / 0.78);
};
function cancan(dur: number, f0: number, graine: number) {
  const r = rng(graine);
  const s = osc(dur, (t) => f0 * (1.16 - 0.3 * lisse(t / dur) + 0.12 * expo(t, 0.03)) * (1 + 0.02 * (r() - 0.5)), (t) => att(t, 0.012) * lisse((dur - t) / (dur * 0.42)) * (0.86 + 0.14 * Math.sin(TAU * 37 * t)), pince);
  const o = new Float32Array(s.length);
  for (const [fc, a, q] of [[620, 0.5, 4], [1180, 1, 5.5], [1950, 0.6, 7], [2900, 0.32, 8]]) { const y = filtreBande(s, fc, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; }
  for (let i = 0; i < o.length; i++) o[i] = sat(o[i] * 0.55, 2.2);
  return o;
}
/** COIN ! : une seule note de trompette nasillarde, énorme, puis l'écho des façades. */
function coin() {
  const b = buf(2.5);
  ajouter(b, cancan(0.62, 232, 97200), 0);
  ajouter(b, cancan(0.6, 118, 97201), 0.004, 0.42);
  ajouter(b, osc(0.4, (t) => 58 + 80 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.13) * 0.75), 0);
  for (const [a, v] of [[0.34, 0.2], [0.63, 0.12], [0.95, 0.07]]) ajouter(b, passeBas(cancan(0.5, 228, 97210), () => 1900), a, v);
  return fondu(salle(b, 0.42, 0.87, 0.5), 0.001, 0.8);
}
const coinPetit = (f: number, g: number, d = 0.2) => fondu(salle(cancan(d, f, 97220 + g), 0.2, 0.74, 0.25), 0.001, 0.15);

// ------------------------------------------------------------------ Ailes et plumes
/** Un battement : claquement mou de l'aile + air brassé. */
function battement(vol: number, graine: number, t = 1) {
  const b = buf(0.16 * t);
  ajouter(b, bande(0.14 * t, graine, (x) => 700 + 1300 * expo(x, 0.03), 0.8, (x) => att(x, 0.004) * expo(x, 0.03 * t) * vol), 0);
  ajouter(b, bruit(0.12 * t, graine + 1, () => 240, (x) => att(x, 0.004) * expo(x, 0.035 * t) * vol * 1.6), 0);
  return b;
}
function volee(nb: number, per: number, graine: number, chute = 0.4, t = 1) {
  const b = buf(nb * per + 0.3), r = rng(graine);
  for (let k = 0; k < nb; k++) ajouter(b, battement(1 - (chute * k) / nb, graine + 5 + k * 2, t), k * per * (1 - 0.12 * (k / nb)) + 0.006 * r());
  return b;
}
const aile = () => fondu(salle(battement(1, 97300, 1.3), 0.15, 0.7, 0.12), 0.001, 0.08);
const ailes = () => fondu(salle(volee(4, 0.085, 97310, 0.3), 0.18, 0.72, 0.2), 0.001, 0.12);
const envol = () => fondu(salle(volee(13, 0.068, 97330, 0.85), 0.24, 0.78, 0.3), 0.001, 0.3);
/** Plus de cinquante pigeons d'un coup : grondement d'ailes, nuage de claquements qui s'éloigne, souffle. */
function envolMasse() {
  const b = buf(3.6), r = rng(97400);
  for (let k = 0; k < 54; k++) ajouter(b, volee(9 + Math.floor(9 * r()), 0.058 + 0.03 * r(), 97410 + k * 40, 0.9, 0.9 + 0.5 * r()), 0.03 + 0.75 * r() ** 1.6, 0.16 + 0.3 * r());
  ajouter(b, bande(3.4, 97401, (t) => 420 + 1500 * lisse(t / 1.3), 0.6, (t) => att(t, 0.05) * expo(Math.max(0, t - 0.25), 0.75) * 1.1), 0);
  ajouter(b, osc(1.1, (t) => 44 + 60 * expo(t, 0.08), (t) => att(t, 0.004) * expo(t, 0.3) * 1.5), 0);
  ajouter(b, rouFoule(), 0.05, 0.6);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i] * 0.5, 1.6);
  return fondu(salle(b, 0.4, 0.86, 0.6), 0.002, 1.1);
}
const plume = () => fondu(salle(bande(0.75, 97500, (t) => 2300 + 1100 * Math.sin(TAU * 2.1 * t), 1.2, (t) => bosse(t, 0.75, 1.6) * (0.6 + 0.4 * Math.sin(TAU * 4.2 * t))), 0.3, 0.8, 0.3), 0.05, 0.3);
function plumes(sec: number, nb: number, graine: number) {
  const b = buf(sec), r = rng(graine);
  for (let k = 0; k < nb; k++) { const d = 0.25 + 0.5 * r(), c = 1500 + 3200 * r(), h = 2 + 4 * r(); ajouter(b, bande(d, graine + 1 + k, (t) => c * (1 + 0.25 * Math.sin(TAU * h * t)), 1.1, (t) => bosse(t, d, 1.5)), (sec - d) * r(), 0.25 + 0.3 * r()); }
  return fondu(salle(passeHaut(b, 500), 0.4, 0.86, 0.4), 0.1, 0.7);
}

// ------------------------------------------------------------------ Gestes
/** Toute la foule se tourne d'un coup : froissement collectif + une quinzaine de petits à-coups de cou. */
function tetes() {
  const b = buf(0.8), r = rng(97600);
  ajouter(b, bande(0.45, 97601, (t) => 500 + 2600 * (t / 0.45), 0.9, (t) => bosse(t, 0.45, 1.4)), 0);
  for (let k = 0; k < 16; k++) ajouter(b, cloche(500 + 700 * r(), 0.08, BOIS, 0.018, { frappe: 0.5, brillance: 3500 }), 0.12 + 0.3 * r(), 0.22 + 0.2 * r());
  return fondu(salle(b, 0.25, 0.76, 0.3), 0.004, 0.25);
}
const cou = (f: number, g: number) => fondu(salle((() => { const b = buf(0.12); ajouter(b, cloche(f, 0.1, BOIS, 0.022, { frappe: 0.5, brillance: 3600 }), 0, 0.8); ajouter(b, bande(0.08, g, () => 1700, 1, (t) => att(t, 0.003) * expo(t, 0.016) * 0.5), 0); return b; })(), 0.12, 0.66, 0.1), 0.0005, 0.05);
const doigt = () => { const b = buf(0.4); ajouter(b, bande(0.16, 97620, (t) => 900 + 5200 * t * 6, 1.1, (t) => bosse(t, 0.16, 1.3)), 0); ajouter(b, pizz(64, 0.3, 1), 0.1, 0.7); return fondu(salle(b, 0.2, 0.74, 0.2), 0.002, 0.12); };
const cheveux = () => { const b = buf(0.5); [0, 0.16, 0.31].forEach((a, k) => ajouter(b, bande(0.12, 97630 + k, () => 1500 - 200 * k, 0.8, (t) => att(t, 0.006) * expo(t, 0.032)), a, 1 - 0.2 * k)); return fondu(b, 0.002, 0.1); };
const souffle = () => fondu(salle(bande(1.3, 97640, (t) => 420 + 700 * bosse(t, 1.3), 1.3, (t) => bosse(t, 1.3, 1.2) * (0.8 + 0.2 * Math.sin(TAU * 5 * t))), 0.3, 0.8, 0.3), 0.05, 0.4);
const clochette = () => { const b = buf(1.5); [[0, 2100], [0.09, 2640], [0.2, 2100], [0.33, 2640]].forEach(([a, f], k) => ajouter(b, cloche(f, 1.1, PARTIELS_CHAUDE, 0.28, { frappe: 0.2 }), a, 0.6 - 0.11 * k)); return fondu(salle(b, 0.25, 0.8, 0.3), 0.001, 0.4); };
/** Paquet de biscottes : papier cristal + petits craquements secs. */
function biscotte() {
  const b = buf(0.75), r = rng(97650);
  ajouter(b, aigu(0.6, 97651, (t) => bosse(t, 0.6, 0.8) * 0.22 * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 9 * t + 2 * Math.sin(TAU * 4 * t))))), 0);
  for (let k = 0; k < 26; k++) ajouter(b, bande(0.03, 97660 + k, () => 2200 + 3600 * r(), 2.5, (t) => att(t, 0.0005) * expo(t, 0.005)), 0.05 + 0.5 * r(), 0.3 + 0.6 * r());
  return fondu(salle(b, 0.14, 0.7, 0.15), 0.004, 0.15);
}
function papier(d: number, graine: number) {
  const b = buf(d), r = rng(graine);
  ajouter(b, bande(d, graine + 1, (t) => 1700 + 2300 * bosse(t, d), 0.8, (t) => bosse(t, d, 1.1) * (0.55 + 0.45 * Math.sin(TAU * 13 * t + 3 * Math.sin(TAU * 5 * t)))), 0);
  for (let k = 0; k < 9; k++) ajouter(b, bande(0.025, graine + 5 + k, () => 3000 + 2500 * r(), 2, (t) => expo(t, 0.005)), d * (0.1 + 0.75 * r()), 0.5);
  return fondu(b, 0.004, 0.08);
}
/** Le tampon : gros « TOC » de bois sur le bureau, l'encre qui colle, les stylos qui sautent. */
function tampon() {
  const b = buf(0.9);
  ajouter(b, osc(0.35, (t) => 74 + 120 * expo(t, 0.018), (t) => att(t, 0.001) * expo(t, 0.09) * 1.2), 0);
  ajouter(b, cloche(230, 0.4, BOIS, 0.07, { frappe: 0.5, brillance: 3200 }), 0, 0.9);
  ajouter(b, bruit(0.09, 97680, () => 3400, (t) => att(t, 0.0005) * expo(t, 0.012)), 0, 0.9);
  ajouter(b, bande(0.08, 97681, (t) => 700 + 9000 * t, 2.5, (t) => bosse(t, 0.08)), 0.3, 0.35);
  [0.09, 0.17, 0.23].forEach((a, k) => ajouter(b, cloche(1500 + 300 * k, 0.2, BOIS, 0.03, { frappe: 0.4 }), a, 0.22 - 0.05 * k));
  return fondu(salle(b, 0.25, 0.76, 0.3), 0.0005, 0.25);
}
const frite = () => { const b = buf(0.4); ajouter(b, bande(0.17, 97690, (t) => 1100 + 4600 * (t / 0.17), 1.2, (t) => bosse(t, 0.17, 1.2)), 0); ajouter(b, osc(0.12, (t) => 420 + 2600 * t, (t) => bosse(t, 0.12) * 0.6), 0.14); return fondu(salle(b, 0.12, 0.7, 0.12), 0.002, 0.1); };
const croque = () => { const b = buf(0.6), r = rng(97700); [0, 0.15, 0.3].forEach((a, k) => { for (let i = 0; i < 9; i++) ajouter(b, bande(0.03, 97701 + k * 12 + i, () => 1300 + 2600 * r(), 1.6, (t) => att(t, 0.0005) * expo(t, 0.007)), a + 0.05 * r(), 0.8 - 0.15 * k); }); return fondu(b, 0.001, 0.12); };
const avale = () => fondu(salle(osc(0.24, (t) => 210 + 420 * lisse((t - 0.05) / 0.12) - 260 * lisse((t - 0.15) / 0.08), (t) => bosse(t, 0.24, 0.8), gorge), 0.12, 0.7, 0.1), 0.004, 0.08);
const chaise = () => { const b = buf(0.5); ajouter(b, osc(0.3, (t) => 190 + 30 * Math.sin(TAU * 21 * t), (t) => bosse(t, 0.3) * 0.5, (ph) => (((ph / TAU) % 1) * 2 - 1) * 0.6), 0); ajouter(b, bande(0.3, 97720, () => 1100, 1.4, (t) => bosse(t, 0.3) * 0.6), 0); return fondu(salle(passeBas(b, () => 2600), 0.2, 0.74, 0.15), 0.004, 0.12); };
/** Le manteau qui s'ouvre : deux grands pans de tissu, puis tout ce qui tinte dedans. */
function manteau() {
  const b = buf(1.5), r = rng(97730);
  ajouter(b, bande(0.45, 97731, (t) => 300 + 1500 * bosse(t, 0.45), 0.8, (t) => bosse(t, 0.45, 1.1) * 1.3), 0);
  ajouter(b, bruit(0.2, 97732, () => 420, (t) => att(t, 0.004) * expo(t, 0.06) * 1.6), 0.3);
  for (let k = 0; k < 14; k++) ajouter(b, cloche(1500 + 2400 * r(), 0.5, PARTIELS_CHAUDE, 0.09, { frappe: 0.2 }), 0.3 + 0.55 * r(), 0.1 + 0.14 * r());
  return fondu(salle(b, 0.25, 0.78, 0.3), 0.01, 0.4);
}
const torchon = () => fondu(salle(bande(0.5, 97750, (t) => 700 + 2600 * (t / 0.5), 0.9, (t) => bosse(t, 0.5, 1.3) * (0.7 + 0.3 * Math.sin(TAU * 22 * t))), 0.2, 0.74, 0.2), 0.01, 0.2);
function billets() {
  const b = buf(0.85);
  for (let k = 0; k < 8; k++) ajouter(b, bande(0.05, 97760 + k, () => 3300 + 200 * k, 1.4, (t) => att(t, 0.002) * expo(t, 0.012)), 0.02 + k * 0.075, 0.7 + 0.3 * (k % 2));
  return fondu(salle(b, 0.12, 0.7, 0.12), 0.001, 0.12);
}
function poussette() {
  const b = buf(1.7);
  for (let k = 0; k < 6; k++) { ajouter(b, osc(0.13, (t) => 1650 + 260 * Math.sin((Math.PI * t) / 0.13), (t) => bosse(t, 0.13, 1.5) * 0.35), 0.06 + k * 0.27); ajouter(b, bruit(0.07, 97780 + k, () => 700, (t) => expo(t, 0.018)), k * 0.27, 0.6); }
  return fondu(salle(b, 0.12, 0.7, 0.15), 0.01, 0.3);
}
const hop = (f: number) => fondu(salle(osc(0.2, (t) => f * (1 + 4.2 * t), (t) => att(t, 0.004) * bosse(t, 0.2, 0.7), gorge), 0.12, 0.7, 0.1), 0.003, 0.06);
/** Le canard se pose sur une tête : deux palmes mouillées, puis il s'installe. */
function atterrit() {
  const b = buf(0.8);
  for (const [a, v] of [[0, 1], [0.09, 0.8]]) { ajouter(b, bruit(0.1, 97800 + a * 100, () => 1300, (t) => att(t, 0.001) * expo(t, 0.02)), a, v); ajouter(b, osc(0.12, (t) => 130 + 160 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.04)), a, v * 0.9); }
  ajouter(b, volee(3, 0.1, 97810, 0.5), 0.2, 0.5);
  return fondu(salle(b, 0.16, 0.72, 0.15), 0.0005, 0.2);
}
const chapeau = () => { const b = buf(0.6); ajouter(b, osc(0.09, (t) => 260 + 900 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.028)), 0); ajouter(b, bande(0.5, 97820, (t) => 900 + 700 * Math.sin(TAU * 7 * t), 1.4, (t) => bosse(t, 0.5, 1.2) * 0.6), 0.03); return fondu(salle(b, 0.2, 0.74, 0.2), 0.0005, 0.2); };
const lunettes = () => { const b = buf(0.9); [88, 93, 100].forEach((m, k) => ajouter(b, cloche(440 * 2 ** ((m - 69) / 12), 0.7, PARTIELS_CHAUDE, 0.16, { frappe: 0.1 }), k * 0.045, 0.4)); return fondu(salle(b, 0.35, 0.82, 0.3), 0.001, 0.35); };
const compte = (m: number) => { const b = buf(0.5); ajouter(b, marimba(m, 0.45, 1), 0, 1); return fondu(salle(b, 0.18, 0.74, 0.2), 0.0005, 0.15); };

// ------------------------------------------------------------------ La foule (aucun mot)
const glotte = (ph: number) => { const x = (((ph / TAU) % 1) + 1) % 1; return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5; };
function hoquet() {
  const b = buf(0.8), r = rng(97900);
  for (let k = 0; k < 12; k++) { const d = 0.2 + 0.12 * r(), c = 1100 + 1300 * r(); ajouter(b, bande(d, 97901 + k, (t) => c * (1 + 1.3 * (t / d)), 1.6, (t) => (t / d) ** 1.4 * lisse((d - t) / 0.03)), 0.08 * r(), 0.5); }
  return fondu(salle(b, 0.35, 0.8, 0.35), 0.01, 0.3);
}
/** Cris de panique : voyelles ouvertes qui glissent vers l'aigu puis retombent, une vingtaine de voix décalées. */
function cri() {
  const b = buf(2.6), r = rng(97950);
  for (let k = 0; k < 20; k++) {
    const d = 0.7 + 0.9 * r(), f = k % 3 === 0 ? 190 + 80 * r() : 380 + 260 * r(), tl = k % 3 === 0 ? 1 : 1.18;
    const s = osc(d, (t) => f * (1 + 0.32 * bosse(t, d * 0.8) + 0.02 * Math.sin(TAU * 7.5 * t + k)), (t) => att(t, 0.03) * lisse((d - t) / (d * 0.5)), glotte), o = new Float32Array(s.length);
    for (const [fc, a, q] of [[780, 1, 5], [1320, 0.7, 7], [2800, 0.25, 9]]) { const y = filtreBande(s, fc * tl, q); for (let i = 0; i < o.length; i++) o[i] += y[i] * a; }
    ajouter(b, o, 0.02 + 0.5 * r() ** 1.5, 0.22 + 0.16 * r());
  }
  return fondu(salle(passeBas(b, () => 4200), 0.45, 0.85, 0.5), 0.004, 0.9);
}
function course(sec: number) {
  const b = buf(sec + 0.3), r = rng(98000);
  for (let k = 0; k < 70; k++) { const a = sec * r() ** 1.25; ajouter(b, pasPierre(k % 7), a, (0.3 + 0.35 * r()) * (1 - 0.75 * (a / sec))); }
  return fondu(salle(b, 0.3, 0.8, 0.3), 0.02, 0.6);
}
/** Un pas de géant : la rue entière tremble, les vitres tintent. */
function pasGeant() {
  const b = buf(1.3), r = rng(98050);
  ajouter(b, osc(1.1, (t) => 36 + 48 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.24) * 1.4), 0);
  ajouter(b, bruit(0.5, 98051, (t) => 180 + 700 * expo(t, 0.03), (t) => att(t, 0.002) * expo(t, 0.1) * 1.5), 0);
  for (let k = 0; k < 7; k++) ajouter(b, cloche(1900 + 1700 * r(), 0.35, PARTIELS_CHAUDE, 0.05, { frappe: 0.2 }), 0.06 + 0.22 * r(), 0.05);
  return fondu(salle(b, 0.3, 0.84, 0.4), 0.001, 0.5);
}

// ------------------------------------------------------------------ Ponctuations comiques
const tic = (f: number) => fondu(salle(cloche(f, 0.12, BOIS, 0.02, { frappe: 0.5, brillance: 3800 }), 0.35, 0.82, 0.35), 0.0005, 0.2);
/** « Et alors ? » : deux notes de basson qui traînent des pieds. */
const sting = () => { const b = buf(1.1); for (const [a, f, d] of [[0, 147, 0.26], [0.3, 104, 0.55]]) ajouter(b, passeBas(osc(d, (t) => f * (1 - 0.05 * lisse(t / d)), (t) => att(t, 0.02) * lisse((d - t) / (d * 0.5)), glotte), () => 1500), a, 0.9); return fondu(salle(b, 0.25, 0.78, 0.3), 0.004, 0.25); };
const chute = () => fondu(salle(osc(0.95, (t) => 720 * 2 ** (-1.9 * (t / 0.95)) * (1 + 0.02 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.02) * lisse((0.95 - t) / 0.3) * 0.8, gorge), 0.3, 0.8, 0.3), 0.004, 0.25);
const montee = () => { const b = riser(1.35), s = osc(1.35, (t) => 130 * 3.2 ** (t / 1.35), (t) => (t / 1.35) ** 2 * 0.4 * (0.6 + 0.4 * Math.sin(TAU * (6 + 14 * t) * t)), gorge); ajouter(b, s, 0); return fondu(b, 0.02, 0.012); };
const whoosh = (d: number, g: number) => fondu(salle(bande(d, g, (t) => 380 + 1900 * bosse(t, d), 1, (t) => bosse(t, d, 1.6)), 0.15, 0.72, 0.15), 0.01, 0.12);
/** La caméra monte le long du géant : souffle qui grimpe + quatre notes ORIGINALES de plus en plus hautes. */
function grue() {
  const b = buf(1.6);
  ajouter(b, bande(1.2, 98100, (t) => 260 + 2100 * lisse(t / 1.1), 1.1, (t) => bosse(t, 1.2, 1.3)), 0);
  [55, 62, 67, 74].forEach((m, k) => ajouter(b, marimba(m, 0.7, 1), 0.08 + k * 0.19, 0.55 + 0.1 * k));
  return fondu(salle(b, 0.3, 0.82, 0.4), 0.01, 0.4);
}
const scintille = () => { const b = buf(1.7), g = [72, 77, 79, 84, 89, 91, 96]; g.forEach((m, k) => ajouter(b, cloche(440 * 2 ** ((m - 69) / 12), 0.9, PARTIELS_CHAUDE, 0.2, { frappe: 0.1 }), k * 0.085, 0.3)); return fondu(salle(b, 0.4, 0.84, 0.4), 0.002, 0.6); };
const finale = () => { const b = buf(1.6); [[0, 65], [0.13, 69], [0.26, 72], [0.52, 77]].forEach(([a, m]) => ajouter(b, marimba(m, 0.9, 1), a, 0.8)); ajouter(b, cancan(0.16, 240, 98130), 0.8, 0.45); return fondu(salle(b, 0.3, 0.8, 0.4), 0.001, 0.5); };
const grave = () => { const b = buf(1.4); ajouter(b, cloche(98, 1.3, PARTIELS_BRONZE, 0.5, { frappe: 0.2, brillance: 1200 }), 0, 0.8); ajouter(b, osc(1, (t) => 49 + 20 * expo(t, 0.05), (t) => att(t, 0.004) * expo(t, 0.35)), 0); return fondu(salle(b, 0.3, 0.84, 0.4), 0.001, 0.6); };

// ------------------------------------------------------------------ Ambiances (boucles exactes de 8 s)
function rue() {
  const v = vent(8, 98200, 420), m = murmure(8, 98201, 14), out = new Float32Array(v.length), r = rng(98202);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.35 + m[i] * 0.5;
  for (let k = 0; k < 9; k++) { const f = 320 + 220 * r(); dansBoucle(out, roucoule([[0, 0.24, f, f * 1.15, 1, 0.7], [0.3, 0.22, f * 1.1, f * 0.85, 0.5, 0.8]], 98210 + k), 8 * r(), 0.09 + 0.06 * r()); }
  for (let k = 0; k < 14; k++) dansBoucle(out, pasPierre(k % 6), 8 * r(), 0.07 + 0.06 * r());
  dansBoucle(out, cloche(1760, 0.8, PARTIELS_CHAUDE, 0.2, { frappe: 0.2 }), 5.6, 0.05);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 5200));
}
function terrasse() {
  const m = murmure(8, 98300, 12), out = new Float32Array(m.length), r = rng(98301);
  for (let i = 0; i < out.length; i++) out[i] = m[i] * 0.55;
  for (let k = 0; k < 13; k++) dansBoucle(out, cloche(2300 + 2200 * r(), 0.4, PARTIELS_CHAUDE, 0.06, { frappe: 0.3 }), 8 * r(), 0.07 + 0.08 * r());
  for (let k = 0; k < 5; k++) { const f = 340 + 180 * r(); dansBoucle(out, roucoule([[0, 0.3, f, f * 1.1, 1, 0.8]], 98320 + k), 8 * r(), 0.1); }
  return periodique(out, (y) => passeBas(passeHaut(y, 100), () => 6500));
}
function ruelle() {
  const v = vent(8, 98400, 260), m = murmure(8, 98401, 8), out = new Float32Array(v.length), r = rng(98402);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.6 + m[i] * 0.18;
  for (const a of [1.1, 4.3, 6.7]) dansBoucle(out, osc(0.09, (t) => 900 + 3600 * t, (t) => bosse(t, 0.09) * 0.12), a);
  for (let k = 0; k < 6; k++) dansBoucle(out, battement(0.4, 98410 + 2 * k), 8 * r(), 0.35);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 3400));
}
function hauteur() {
  const v = vent(8, 98500, 620), g = vent(8, 98501, 210), out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.8 + g[i] * 0.5;
  for (const [a, f] of [[1.7, 360], [5.2, 410]]) dansBoucle(out, roucoule([[0, 0.3, f, f * 1.15, 1, 0.8], [0.36, 0.25, f, f * 0.8, 0.5, 0.7]], 98510), a, 0.1);
  return periodique(out, (y) => passeHaut(y, 60));
}

export function genererPigeon(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("rue", rue()); w("terrasse", terrasse()); w("ruelle", ruelle()); w("hauteur", hauteur());
  w("rou-a", rouA()); w("rou-b", rouB()); w("rou-c", rouC()); w("rou-d", rouD());
  w("rou-question", rouQuestion()); w("rou-indigne", rouIndigne()); w("rou-doux", rouDoux()); w("rou-non", rouNon()); w("rou-foule", rouFoule());
  w("piou", piou()); w("coin", coin()); w("coin-petit", coinPetit(236, 0)); w("coin-doux", coinPetit(205, 1, 0.13)); w("coin-loin", passeBas(coinPetit(222, 2, 0.26), () => 1700));
  w("aile", aile()); w("ailes", ailes()); w("envol", envol()); w("envol-masse", envolMasse());
  w("plume", plume()); w("plumes", plumes(2.6, 46, 97520)); w("plumes-retombe", plumes(4.2, 34, 97560));
  w("tetes", tetes()); w("cou-a", cou(900, 97610)); w("cou-b", cou(760, 97612)); w("doigt", doigt()); w("cheveux", cheveux()); w("souffle", souffle());
  w("clochette", clochette()); w("biscotte", biscotte()); w("papier", papier(0.5, 97670)); w("papier-court", papier(0.26, 97674)); w("tampon", tampon());
  w("frite", frite()); w("croque", croque()); w("avale", avale()); w("chaise", chaise()); w("manteau", manteau()); w("torchon", torchon()); w("billets", billets());
  w("poussette", poussette()); w("hop", hop(300)); w("atterrit", atterrit()); w("chapeau", chapeau()); w("lunettes", lunettes());
  w("compte-1", compte(65)); w("compte-2", compte(67)); w("compte-3", compte(69));
  w("hoquet", hoquet()); w("cri", cri()); w("course", course(2.2)); w("pas-a", pasPierre(1)); w("pas-b", pasPierre(3)); w("pas-geant", pasGeant());
  w("tic", tic(1500)); w("toc", tic(1120)); w("sting", sting()); w("chute", chute()); w("montee", montee()); w("whoosh", whoosh(0.5, 98090)); w("whoosh-long", whoosh(1.1, 98091));
  w("grue", grue()); w("scintille", scintille()); w("fin", finale()); w("grave", grave());
}
