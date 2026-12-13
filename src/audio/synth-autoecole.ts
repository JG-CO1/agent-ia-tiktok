/**
 * Bruitages du Short humoristique « L'auto-école de l'enfer » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix
 * intelligible, aucune imitation d'un son existant) : portière qui claque, moteur qui démarre, ronronnement de petite citadine, moteur qui cale,
 * crissement de pneus, poubelles renversées (fracas plastique + couvercle), « boing », alarme de voiture (deux tons, plafonnée au mixage),
 * « ding » de clignotant (tic-tac), passage rapide « whoosh », radar qui tourne (« bzzz » électrique), cône qui fait « ploc » sur le toit,
 * sirène ridicule (petit pin-pon nasillard), frein à main (cliquetis + « crrac »), papiers qui volent, tampon « TCHAC », petite fanfare
 * ironique (trois notes de cuivres qui retombent), pas sur le trottoir, ambiance de ville en plein jour (rumeur, oiseaux).
 * Générés par `npx tsx scripts/gen-sfx-autoecole.ts` dans video/public/sfx/autoecole/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, ajouter, att, bande, buf, ecrireManifeste, ecrireSfx, expo, fondu, lisse, mf, reverbe, rng, sat, sin } from "./synth-numbers";

/** Plein air : réverbération courte et claire. */
const dehors = (b: Float32Array, humide: number, decay = 0.5, queue = 0.22) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.45);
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
const cuivre = (ph: number) => sat(((ph / TAU) % 1) * 2 - 1, 1.4) * 0.7 + Math.sin(ph) * 0.3;
const carre = (ph: number) => sat(Math.sin(ph), 4);
const enveloppe = (b: Float32Array, env: (t: number) => number) => {
  for (let i = 0; i < b.length; i++) b[i] *= env(i / SR);
  return b;
};

/** Portière qui claque : « clonk » sourd + loquet métallique. */
function portiere() {
  const b = buf(0.5);
  ajouter(b, coup(0.25, 180, 70, 0.015, 0.06, 0.9), 0);
  ajouter(b, eclat(0.05, 81011, 900, 0.9, 0.012), 0, 0.7);
  ajouter(b, cl(2400, 0.12, [[1, 0.3, 0.02], [2.3, 0.15, 0.01]], 0.6), 0.01);
  return fondu(dehors(b, 0.06), 0.001, 0.05);
}
/** Ronronnement de moteur (≈ 2 s) : `f0` → `f1` (Hz de la pétarade). */
function ronron(dur: number, f0: number, f1: number, seed: number) {
  const b = buf(dur);
  let t0 = 0;
  let k = 0;
  while (t0 < dur - 0.04) {
    const u = t0 / dur;
    const rate = f0 + (f1 - f0) * u;
    ajouter(b, coup(0.05, 120 + 40 * u, 60, 0.008, 0.016, 0.55), t0);
    ajouter(b, eclat(0.018, seed + (k % 30), 700 + 300 * u, 1.0, 0.004), t0, 0.15);
    t0 += 1 / rate;
    k++;
  }
  ajouter(b, osc(dur, (t) => 2 * (f0 + ((f1 - f0) * t) / dur), () => 0.12, (ph) => sat(Math.sin(ph), 2)), 0);
  return b;
}
/** Démarrage : démarreur qui mouline puis le moteur qui prend (≈ 1,6 s). */
function demarre() {
  const b = buf(1.7);
  for (let k = 0; k < 6; k++) ajouter(b, coup(0.09, 260, 140, 0.02, 0.04, 0.5), k * 0.085);
  ajouter(b, enveloppe(ronron(1.15, 30, 22, 81030), (t) => att(t, 0.05) * (1 - lisse((t - 0.85) / 0.3))), 0.52);
  return fondu(dehors(b, 0.06), 0.003, 0.1);
}
/** Moteur qui accélère (≈ 2 s). */
function moteur() {
  return fondu(dehors(enveloppe(ronron(2.0, 22, 46, 81060), (t) => att(t, 0.1) * (1 - lisse((t - 1.6) / 0.4))), 0.05), 0.004, 0.1);
}
/** Le moteur qui cale : ralentit, toussote, s'éteint (≈ 1,2 s). */
function cale() {
  const b = buf(1.3);
  let t0 = 0;
  let k = 0;
  while (t0 < 1.05) {
    ajouter(b, coup(0.07, 120, 55, 0.01, 0.02, 0.6 * (1 - t0 / 1.3)), t0);
    t0 += 1 / (26 - 22 * t0);
    k++;
  }
  ajouter(b, coup(0.2, 160, 60, 0.02, 0.06, 0.5), 1.05);
  void k;
  return fondu(dehors(b, 0.06), 0.003, 0.1);
}
/** Crissement de pneus (≈ 1 s) : sifflement modulé + souffle. */
function crissement() {
  const dur = 1.0;
  const b = osc(dur, (t) => 1700 + 220 * Math.sin(TAU * 7 * t) + 80 * Math.sin(TAU * 41 * t), (t) => att(t, 0.02) * (1 - lisse((t - 0.75) / 0.25)) * 0.28, (ph) => sat(Math.sin(ph) + 0.3 * Math.sin(3 * ph), 2));
  ajouter(b, bande(dur, 81081, (t) => 2600 + 400 * Math.sin(TAU * 5 * t), 1.4, (t) => att(t, 0.02) * (1 - lisse((t - 0.7) / 0.3)) * 0.45), 0);
  return fondu(dehors(b, 0.1), 0.003, 0.08);
}
/** Poubelles renversées : fracas de plastique creux, couvercles, déchets qui roulent (≈ 1,3 s). */
function poubelles() {
  const b = buf(1.4);
  const r = rng(81101);
  for (let k = 0; k < 5; k++) {
    const t0 = k * 0.09;
    ajouter(b, coup(0.25, 240 + 60 * r(), 90, 0.02, 0.07, 0.8), t0);
    ajouter(b, eclat(0.08, 81110 + k, 600 + 500 * r(), 0.9, 0.025), t0, 0.7);
  }
  for (let k = 0; k < 10; k++) ajouter(b, eclat(0.04, 81130 + k, 1500 + 2000 * r(), 1.3, 0.01), 0.45 + 0.8 * r(), 0.3);
  for (let k = 0; k < 3; k++) ajouter(b, coup(0.15, 400, 220, 0.02, 0.04, 0.4), 0.7 + k * 0.17);
  return fondu(dehors(b, 0.1), 0.001, 0.1);
}
/** « Boing » de ressort. */
function boing() {
  const dur = 0.8;
  const b = osc(dur, (t) => 160 + 260 * Math.min(1, t / 0.12) + 70 * Math.sin(TAU * 17 * t) * expo(t, 0.3), (t) => att(t, 0.004) * expo(t, 0.25) * 0.6, (ph) => sat(Math.sin(ph), 1.4));
  return fondu(dehors(b, 0.08), 0.002, 0.1);
}
/** Alarme de voiture (deux tons alternés, ≈ 1,6 s). */
function alarme() {
  const dur = 1.6;
  const b = osc(dur, (t) => (Math.floor(t / 0.18) % 2 ? 1100 : 820), (t) => att(t, 0.01) * (1 - lisse((t - 1.35) / 0.25)) * 0.4, carre);
  return fondu(dehors(b, 0.1), 0.002, 0.1);
}
/** Clignotant : tic… tac (une paire, ≈ 0,62 s ; à répéter). */
function ding() {
  const b = buf(0.65);
  ajouter(b, cl(1900, 0.08, [[1, 0.4, 0.01], [2.6, 0.2, 0.006]], 0.6), 0);
  ajouter(b, cl(1500, 0.08, [[1, 0.4, 0.01], [2.6, 0.2, 0.006]], 0.6), 0.31);
  return fondu(b, 0.001, 0.03);
}
/** Passage rapide « whoosh » (≈ 0,7 s). */
function whoosh() {
  const dur = 0.7;
  const b = bande(dur, 81201, (t) => 500 + 2200 * Math.sin((Math.PI * t) / dur), 1.0, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.8);
  ajouter(b, osc(dur, (t) => 90 + 40 * Math.sin((Math.PI * t) / dur), (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.25, (ph) => sat(Math.sin(ph), 2)), 0);
  return fondu(b, 0.004, 0.06);
}
/** Le radar qui tourne : « bzzzz » électrique avec un petit servo (≈ 1 s). */
function bzz() {
  const dur = 1.0;
  const b = osc(dur, (t) => 120 + 25 * Math.sin(TAU * 3 * t), (t) => att(t, 0.03) * (1 - lisse((t - 0.8) / 0.2)) * 0.35, (ph) => sat(((ph / TAU) % 1) * 2 - 1, 2));
  ajouter(b, osc(dur, (t) => 900 + 300 * Math.sin(TAU * 1.5 * t), (t) => att(t, 0.05) * (1 - lisse((t - 0.8) / 0.2)) * 0.08), 0);
  return fondu(b, 0.003, 0.08);
}
/** « Ploc » : le cône qui atterrit sur le toit (plastique creux + petit rebond). */
function ploc() {
  const b = buf(0.5);
  ajouter(b, coup(0.12, 700, 280, 0.01, 0.03, 0.8), 0);
  ajouter(b, eclat(0.03, 81221, 1800, 1.2, 0.006), 0, 0.5);
  ajouter(b, coup(0.08, 520, 300, 0.01, 0.02, 0.35), 0.14);
  return fondu(dehors(b, 0.08), 0.001, 0.05);
}
/** Sirène ridicule : petit « pin-pon » nasillard, aigu, un peu faux (≈ 1,4 s). */
function sirene() {
  const dur = 1.4;
  const b = osc(dur, (t) => (Math.floor(t / 0.35) % 2 ? 1180 : 880) * (1 + 0.015 * Math.sin(TAU * 11 * t)), (t) => att(t, 0.02) * (1 - lisse((t - 1.15) / 0.25)) * 0.35, (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(5 * ph), 2.2));
  return fondu(dehors(b, 0.12), 0.002, 0.1);
}
/** Frein à main : cliquetis du cran + « crrac » + crissement court. */
function freinMain() {
  const b = buf(0.9);
  for (let k = 0; k < 4; k++) ajouter(b, eclat(0.02, 81241 + k, 3200, 1.5, 0.004), k * 0.035, 0.6);
  ajouter(b, coup(0.12, 300, 120, 0.01, 0.03, 0.7), 0.15);
  ajouter(b, osc(0.5, (t) => 1500 - 600 * t, (t) => att(t, 0.01) * expo(t, 0.15) * 0.25, (ph) => sat(Math.sin(ph), 2)), 0.16);
  ajouter(b, bande(0.5, 81251, () => 2400, 1.4, (t) => att(t, 0.01) * expo(t, 0.12) * 0.5), 0.16);
  return fondu(dehors(b, 0.08), 0.001, 0.08);
}
/** Papiers qui volent : froissements rapides (≈ 0,9 s). */
function papiers() {
  const dur = 0.9;
  const b = buf(dur);
  const r = rng(81261);
  for (let k = 0, t0 = 0; t0 < 0.8; k++, t0 += 0.03 + 0.03 * r()) ajouter(b, bande(0.04, 81270 + (k % 40), () => 2000 + 3000 * r(), 1.5, (t) => att(t, 0.003) * expo(t, 0.012)), t0, 0.35 * (1 - t0));
  return fondu(dehors(b, 0.08), 0.002, 0.06);
}
/** Tampon « TCHAC » : claque sèche + bois. */
function tampon() {
  const b = buf(0.5);
  ajouter(b, coup(0.15, 420, 110, 0.006, 0.03, 0.9), 0);
  ajouter(b, eclat(0.05, 81281, 2600, 1.0, 0.01), 0, 0.9);
  ajouter(b, eclat(0.08, 81283, 900, 0.9, 0.02), 0.005, 0.6);
  return fondu(dehors(b, 0.1), 0.001, 0.05);
}
/** Petite fanfare ironique : trois notes de cuivres qui retombent (« ta-ta-taaa… »), un coup de grosse caisse (≈ 1,8 s). */
function fanfare() {
  const b = buf(1.9);
  const notes: Array<[number, number, number]> = [
    [72, 0, 0.18],
    [67, 0.2, 0.18],
    [60, 0.4, 0.9],
  ];
  for (const [n, t0, d] of notes) {
    ajouter(b, osc(d, (t) => mf(n) * (1 - (n === 60 ? 0.03 * Math.min(1, t / d) : 0)), (t) => att(t, 0.015) * (1 - lisse((t - d + 0.12) / 0.12)) * 0.32, cuivre), t0);
    ajouter(b, osc(d, () => mf(n - 12), (t) => att(t, 0.02) * (1 - lisse((t - d + 0.12) / 0.12)) * 0.16, cuivre), t0);
  }
  ajouter(b, coup(0.4, 110, 50, 0.02, 0.1, 0.8), 0.4);
  ajouter(b, bande(0.8, 81291, () => 6000, 0.8, (t) => att(t, 0.002) * expo(t, 0.25) * 0.25), 0.4);
  return fondu(dehors(b, 0.12, 0.55, 0.3), 0.002, 0.2);
}
/** Choc de carrosserie (tôle + plastique). */
function choc() {
  const b = buf(0.7);
  ajouter(b, coup(0.3, 220, 80, 0.02, 0.08, 0.9), 0);
  ajouter(b, eclat(0.12, 81301, 1200, 0.8, 0.04), 0, 0.8);
  ajouter(b, cl(1300, 0.4, [[1, 0.2, 0.1], [2.76, 0.12, 0.06]], 0.6), 0.005);
  return fondu(dehors(b, 0.1), 0.001, 0.06);
}
/** Pas sur le trottoir (deux variantes). */
function pas(v: number) {
  const b = coup(0.1, 170 + 20 * v, 90, 0.012, 0.025, 0.7);
  ajouter(b, eclat(0.04, 81311 + v, 1700 + 300 * v, 1.3, 0.01), 0, 0.6);
  return fondu(dehors(b, 0.05), 0.001, 0.04);
}
/** Ambiance de ville en plein jour (boucle de 6 s) : rumeur douce, oiseaux, une voiture lointaine. Jamais de silence total. */
function ambiance() {
  const dur = 6.0;
  const b = bande(dur, 81321, (t) => 380 + 140 * Math.sin((TAU * t) / dur) + 80 * Math.sin((TAU * 3 * t) / dur), 0.9, () => 0.45);
  const r = rng(81323);
  for (let k = 0; k < 8; k++) {
    const t0 = 0.3 + (k * (dur - 0.8)) / 8 + 0.3 * r();
    const f0 = 2800 + 1500 * r();
    for (let j = 0; j < 2 + Math.floor(2 * r()); j++) ajouter(b, osc(0.08, (t) => f0 + 1000 * Math.sin((Math.PI * t) / 0.08), (t) => att(t, 0.01) * (1 - lisse((t - 0.055) / 0.025)) * 0.09), t0 + j * 0.11);
  }
  ajouter(b, bande(2.4, 81331, (t) => 300 + 500 * Math.sin((Math.PI * t) / 2.4), 1.0, (t) => Math.sin((Math.PI * t) / 2.4) ** 2 * 0.18), 2.0);
  const n = b.length;
  const f = Math.round(0.25 * SR);
  for (let i = 0; i < f; i++) {
    const g = i / f;
    b[i] = b[i] * g + b[n - f + i] * (1 - g);
  }
  return b.subarray(0, n - f);
}

export function genererAutoecole(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("portiere", portiere());
  w("demarre", demarre());
  w("moteur", moteur());
  w("cale", cale());
  w("crissement", crissement());
  w("poubelles", poubelles());
  w("boing", boing());
  w("alarme", alarme());
  w("ding", ding());
  w("whoosh", whoosh());
  w("bzz", bzz());
  w("ploc", ploc());
  w("sirene", sirene());
  w("frein-main", freinMain());
  w("papiers", papiers());
  w("tampon", tampon());
  w("fanfare", fanfare());
  w("choc", choc());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("ambiance", ambiance());
  ecrireManifeste(dir);
}
