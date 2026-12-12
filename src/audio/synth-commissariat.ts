/**
 * Bruitages du Short humoristique « Le commissariat des tickets » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix — ni
 * enregistrée ni imitée —, aucune imitation d'un morceau ou d'un son existant) : machine à tickets (bip du bouton, impression thermique « bzzt »,
 * « pling » de notification, petite sirène), ding-dong de l'écran d'appel, déchirure, coup de tampon, porte battante, feuilles qui volent, pas sur
 * le carrelage, chaise en plastique, plante, glissade, « boïng », chute sur les chaises, vapeur, rembobinage, glouglou de la fontaine,
 * guirlande de tickets, portière.
 * Générés par `npx tsx scripts/gen-sfx-commissariat.ts` dans video/public/sfx/commissariat/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, ajouter, att, bande, bruit, buf, ecrireManifeste, ecrireSfx, expo, fondu, lisse, reverbe, rng, sat, sin } from "./synth-numbers";

/** Petite salle carrelée : réverbération courte et claire. */
const salle = (b: Float32Array, humide: number, decay = 0.6, queue = 0.22) => {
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
const carre = (d: number) => (ph: number) => sat(Math.sin(ph), d);
function cl(f: number, dur: number, P: Array<[number, number, number]>, vol = 0.5) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(f * r, t) * a * expo(t, d) * att(t, 0.001) * vol;
  }
  return b;
}
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);
const souffle = (dur: number, seed: number, h = 3000, bas = 450) => fondu(bande(dur, seed, (t) => bas + h * Math.sin(Math.PI * Math.min(1, t / dur) * 0.9), 1.1, (t) => att(t, 0.14 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9), 0.004, 0.06);

/** Ding-dong de l'écran d'appel : deux notes de carillon (tierce descendante). */
function dingdong() {
  const b = buf(1.9);
  ajouter(b, cl(988, 1.2, [[1, 0.6, 0.55], [2, 0.18, 0.3], [3.01, 0.06, 0.2]], 0.55), 0);
  ajouter(b, cl(784, 1.4, [[1, 0.6, 0.65], [2, 0.18, 0.35], [3.01, 0.06, 0.22]], 0.55), 0.42);
  return fondu(salle(b, 0.18, 0.7, 0.3), 0.003, 0.3);
}
/** Le gros bouton de la machine : clic mécanique + bip court. */
function bip() {
  const b = buf(0.3);
  ajouter(b, eclat(0.015, 51001, 3200, 2, 0.003), 0, 0.7);
  ajouter(b, coup(0.05, 900, 400, 0.01, 0.012, 0.4), 0);
  ajouter(b, osc(0.14, () => 1568, (t) => att(t, 0.003) * (t < 0.11 ? 1 : expo(t - 0.11, 0.006)) * 0.42, carre(1.5)), 0.05);
  return fondu(b, 0.002, 0.02);
}
/** Impression thermique : « bzzt » nerveux à moteur pas-à-pas, coupe nette du ticket. */
function impression(dur = 0.55) {
  const fin = (t: number) => (t < dur - 0.05 ? 1 : expo(t - (dur - 0.05), 0.012));
  const b = bande(dur, 51011, () => 2600, 3, (t) => att(t, 0.008) * (0.55 + 0.45 * Math.sign(Math.sin(TAU * 62 * t))) * fin(t) * 0.5);
  ajouter(b, osc(dur, () => 310, (t) => att(t, 0.008) * fin(t) * 0.12, carre(3)), 0);
  ajouter(b, eclat(0.03, 51013, 4200, 2, 0.006), dur - 0.04, 0.7);
  return fondu(b, 0.003, 0.03);
}
/** La guirlande : l'imprimante qui s'emballe, sans fin (≈ 2,4 s), hoquets de moteur. */
function guirlande() {
  const dur = 2.4;
  const e = (t: number) => att(t, 0.05) * (1 - lisse((t - 2.15) / 0.25));
  const b = bande(dur, 51021, (t) => 2400 + 500 * Math.sin(TAU * 1.3 * t), 2.6, (t) => e(t) * (0.55 + 0.45 * Math.sign(Math.sin(TAU * (60 + 18 * t) * t))) * 0.5);
  ajouter(b, osc(dur, (t) => 290 + 60 * t, (t) => e(t) * 0.12, carre(3)), 0);
  const r = rng(51023);
  for (let k = 0; k < 10; k++) ajouter(b, eclat(0.03, 51030 + k, 3800, 2, 0.006), 0.15 + k * 0.22 + 0.03 * r(), 0.5);
  return fondu(b, 0.004, 0.05);
}
/** « Pling » de notification (la machine contente). */
function pling() {
  const b = buf(0.8);
  ajouter(b, cl(1760, 0.6, [[1, 0.5, 0.18], [2.0, 0.15, 0.08]], 0.5), 0);
  ajouter(b, cl(2637, 0.6, [[1, 0.45, 0.22], [2.0, 0.1, 0.1]], 0.5), 0.09);
  return fondu(salle(b, 0.12, 0.6, 0.2), 0.002, 0.15);
}
/** Petite sirène de la machine (« resquille », « usager agité ») : deux tons qui alternent. */
function sirene() {
  const dur = 1.3;
  const b = osc(dur, (t) => (Math.floor(t * 5) % 2 ? 700 : 940), (t) => att(t, 0.02) * (1 - lisse((t - 1.1) / 0.2)) * 0.35, carre(1.6));
  return fondu(b, 0.004, 0.05);
}
/** Le ticket arraché (déchirure courte). */
function dechire(seed = 51041) {
  const dur = 0.16;
  const b = buf(dur);
  const r = rng(seed);
  for (let k = 0; k < 12; k++) ajouter(b, eclat(0.01, seed + k, 2600 + 2400 * r(), 2.5, 0.0025), (k / 12) * 0.11 + 0.004 * r(), 0.5 + 0.5 * r());
  ajouter(b, bruit(dur, seed + 50, () => 5200, (t) => att(t, 0.01) * expo(t, 0.05) * 0.22), 0);
  return fondu(b, 0.001, 0.03);
}
/** Coup de tampon : « TCHAC » sec sur le comptoir (bois), petit rebond. */
function tampon() {
  const b = coup(0.25, 210, 90, 0.012, 0.045, 0.95);
  ajouter(b, eclat(0.05, 51051, 1600, 1.1, 0.012), 0, 0.9);
  ajouter(b, cl(520, 0.2, [[1, 0.25, 0.04], [2.7, 0.12, 0.02]], 0.5), 0);
  ajouter(b, coup(0.1, 180, 100, 0.01, 0.02, 0.3), 0.11);
  return fondu(salle(b, 0.12, 0.55, 0.15), 0.001, 0.05);
}
/** La porte battante ouverte à la volée : claquement, vitre qui vibre, battements amortis. */
function porte() {
  const b = buf(1.5);
  ajouter(b, coup(0.3, 150, 65, 0.02, 0.07, 1.0), 0);
  ajouter(b, eclat(0.08, 51061, 1200, 0.9, 0.025), 0, 0.9);
  ajouter(b, cl(1850, 0.5, [[1, 0.2, 0.12], [1.53, 0.14, 0.09], [2.4, 0.08, 0.06]], 0.6), 0.005);
  for (let k = 0; k < 4; k++) ajouter(b, coup(0.14, 140, 80, 0.015, 0.03, 0.45 * Math.pow(0.55, k)), 0.32 + k * 0.24);
  return fondu(salle(b, 0.15, 0.65, 0.2), 0.001, 0.08);
}
/** La porte poussée doucement (le braqueur) : grincement léger, souffle d'air, petit clac. */
function porteDouce() {
  const b = buf(1.4);
  ajouter(b, osc(0.7, (t) => 420 + 160 * Math.sin(TAU * 1.2 * t) + 30 * Math.sin(TAU * 37 * t), (t) => att(t, 0.08) * (1 - lisse((t - 0.45) / 0.25)) * 0.12, carre(1.4)), 0);
  ajouter(b, souffle(0.8, 51071, 900, 250), 0.05, 0.25);
  ajouter(b, coup(0.12, 160, 90, 0.012, 0.025, 0.35), 1.15);
  return fondu(salle(b, 0.1), 0.004, 0.06);
}
/** Les feuilles qui s'envolent (froissements d'air). */
function papiers() {
  const dur = 1.1;
  const b = buf(dur);
  const r = rng(51081);
  for (let k = 0; k < 22; k++) ajouter(b, bande(0.08, 51090 + k, () => 1800 + 2600 * r(), 1.4, (t) => att(t, 0.01) * expo(t, 0.03)), 0.9 * Math.pow(r(), 1.3), 0.25 + 0.35 * r());
  ajouter(b, souffle(0.9, 51083, 2200, 500), 0, 0.4);
  return fondu(b, 0.002, 0.1);
}
/** Pas sur le carrelage (deux variantes) et pas de course. */
function pas(v: number, sec = false) {
  const b = coup(0.11, (sec ? 230 : 190) + 25 * v, 95, 0.012, sec ? 0.02 : 0.028, 0.8);
  ajouter(b, eclat(0.04, 51101 + v, 2300 + 300 * v, 1.4, sec ? 0.008 : 0.011), 0, 0.7);
  return fondu(salle(b, 0.1, 0.55, 0.12), 0.001, 0.05);
}
/** Chaise en plastique renversée : choc creux, pieds métalliques qui tintent, rebonds. */
function chaise() {
  const b = buf(1.0);
  ajouter(b, coup(0.22, 260, 120, 0.015, 0.05, 0.85), 0);
  ajouter(b, eclat(0.06, 51111, 900, 0.8, 0.02), 0, 0.9);
  ajouter(b, cl(1420, 0.4, [[1, 0.2, 0.08], [1.61, 0.15, 0.06]], 0.5), 0.01);
  ajouter(b, coup(0.15, 240, 120, 0.012, 0.035, 0.55), 0.22);
  ajouter(b, cl(1520, 0.3, [[1, 0.15, 0.05]], 0.4), 0.23);
  ajouter(b, coup(0.12, 230, 120, 0.012, 0.03, 0.3), 0.38);
  return fondu(salle(b, 0.12, 0.6, 0.18), 0.001, 0.06);
}
/** La plante : « fffft » du lancer, puis le pot qui atterrit (terre cuite, terre qui s'éparpille). */
function plante() {
  const b = buf(1.25);
  ajouter(b, souffle(0.6, 51121, 1600, 400), 0, 0.5);
  ajouter(b, coup(0.2, 200, 90, 0.015, 0.04, 0.8), 0.86);
  ajouter(b, eclat(0.04, 51123, 2600, 1.6, 0.01), 0.86, 0.7);
  const r = rng(51125);
  for (let k = 0; k < 12; k++) ajouter(b, eclat(0.012, 51130 + k, 1400 + 2600 * r(), 2, 0.003), 0.88 + 0.25 * r(), 0.3 + 0.3 * r());
  return fondu(salle(b, 0.1), 0.002, 0.06);
}
/** La glissade : couinement de semelle sur le carrelage mouillé + « splatch ». */
function glisse() {
  const dur = 0.6;
  const b = osc(dur, (t) => 1500 + 900 * Math.sin(TAU * 2.2 * t) * expo(t, 0.3) + 80 * Math.sin(TAU * 41 * t), (t) => att(t, 0.01) * (1 - lisse((t - 0.25) / 0.2)) * 0.32, carre(1.3));
  ajouter(b, bande(0.25, 51141, () => 1100, 0.9, (t) => att(t, 0.004) * expo(t, 0.06) * 0.6), 0.03);
  return fondu(b, 0.002, 0.05);
}
/** « Boïng » cartoon (le vol plané). */
function boing() {
  const b = osc(0.6, (t) => 170 + 160 * expo(t, 0.09) + 45 * Math.sin(TAU * 13 * t) * expo(t, 0.2), (t) => att(t, 0.003) * expo(t, 0.17) * 0.8, carre(1.3));
  return fondu(b, 0.002, 0.05);
}
/** Atterrissage : corps sur les chaises (fracas plastique) puis au sol (« boum » mat). */
function chute() {
  const b = buf(1.3);
  ajouter(b, chaise(), 0, 0.9);
  ajouter(b, coup(0.35, 110, 50, 0.03, 0.09, 1.0), 0.36);
  ajouter(b, eclat(0.07, 51151, 700, 0.7, 0.03), 0.36, 0.7);
  ajouter(b, coup(0.15, 120, 60, 0.02, 0.04, 0.4), 0.62);
  return fondu(salle(b, 0.12), 0.001, 0.08);
}
/** La vapeur qui lui sort des oreilles (bouilloire courte). */
function vapeur() {
  const dur = 1.0;
  const e = (t: number) => att(t, 0.06) * (1 - lisse((t - 0.7) / 0.3));
  const b = bande(dur, 51161, () => 5400, 1.6, (t) => e(t) * 0.5);
  ajouter(b, osc(dur, (t) => 2400 + 350 * lisse(t / 0.4), (t) => e(t) * 0.16), 0);
  return fondu(b, 0.004, 0.05);
}
/** Rembobinage : bande magnétique qui file à l'envers (sifflement qui monte, cliquetis). */
function rembobine() {
  const dur = 1.0;
  const e = (t: number) => att(t, 0.04) * (1 - lisse((t - 0.85) / 0.15));
  const b = osc(dur, (t) => 600 + 1800 * lisse(t / 0.9), (t) => e(t) * 0.22, carre(1.2));
  ajouter(b, bande(dur, 51171, (t) => 2000 + 3000 * t, 2, (t) => e(t) * (0.6 + 0.4 * Math.sign(Math.sin(TAU * 34 * t))) * 0.35), 0);
  return fondu(b, 0.004, 0.04);
}
/** Glouglou de la fontaine (bulles qui remontent dans la bonbonne). */
function fontaine() {
  const b = buf(0.9);
  const r = rng(51181);
  for (let k = 0; k < 6; k++) {
    const f0 = 300 + 220 * r();
    ajouter(b, osc(0.12, (t) => f0 + 900 * t, (t) => att(t, 0.004) * expo(t, 0.035) * 0.35), 0.06 + k * 0.12 + 0.03 * r());
  }
  return fondu(salle(b, 0.12), 0.002, 0.08);
}
/** Portière claquée (dehors). */
function portiere() {
  const b = coup(0.3, 130, 55, 0.02, 0.07, 1.0);
  ajouter(b, eclat(0.06, 51191, 900, 0.8, 0.02), 0, 0.8);
  ajouter(b, cl(620, 0.25, [[1, 0.15, 0.05], [1.7, 0.08, 0.03]], 0.5), 0.005);
  return fondu(b, 0.001, 0.05);
}

export function genererCommissariat(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("dingdong", dingdong());
  w("bip", bip());
  w("impression", impression());
  w("guirlande", guirlande());
  w("pling", pling());
  w("sirene", sirene());
  w("dechire", dechire());
  w("dechire-b", dechire(51241));
  w("tampon", tampon());
  w("porte", porte());
  w("porte-douce", porteDouce());
  w("papiers", papiers());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("course-a", pas(2, true));
  w("course-b", pas(3, true));
  w("chaise", chaise());
  w("plante", plante());
  w("glisse", glisse());
  w("boing", boing());
  w("chute", chute());
  w("vapeur", vapeur());
  w("rembobine", rembobine());
  w("fontaine", fontaine());
  w("portiere", portiere());
  ecrireManifeste(dir);
}
