/**
 * Bruitages de « Dans cette ville, TOUT existait déjà » (humour, monde « inventeur ») : 100 % synthétisés (déterministes, aucun échantillon externe, aucune voix enregistrée).
 * Comiques : pop, boing, impact, whoosh, clic et ding du gros bouton, particules du canapé, pouf, porte automatique, coup de porte dans les fesses, pluie torrentielle (boucle),
 * tonnerre, éclair et crépitement électrique, parapluie qui s'ouvre, tada du sandwich, croc, mastication, bisou, cœurs, sonnerie de téléphone, tremblement, inspiration,
 * banc arraché puis lancé, effort, hurlement, rires (chœur synthétisé), glissando de désespoir, basse, sting de la révélation, ambiance de ville.
 * Générés par `npx tsx scripts/gen-sfx-inventeur.ts` dans video/public/sfx/inventeur/ (la musique « Numbers » est dans numbers/).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, filtreBande, periodique, sat, chant, ecrireSfx, ecrireManifeste } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.4) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
/** Oscillateur à fréquence variable (phase intégrée). */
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
const scie = (ph: number) => {
  const x = (((ph / TAU) % 1) + 1) % 1;
  return 2 * x - 1;
};
/** Passe-bas à un pôle (fréquence variable). */
function passeBasVar(b: Float32Array, c: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * c(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
  }
  return b;
}
/** Cloche à partiels. */
function cloche(f: number, dur: number, P: Array<[number, number, number]>, vol = 0.5) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(f * r, t) * a * expo(t, d) * att(t, 0.001) * vol;
  }
  return b;
}

// ------------------------------------------------------------------ Comique général
function pop() {
  const b = osc(0.22, (t) => 250 + 900 * expo(t, 0.018), (t) => att(t, 0.0008) * expo(t, 0.04) * 0.9);
  ajouter(b, bande(0.05, 71001, () => 3000, 1.2, (t) => expo(t, 0.01)), 0, 0.35);
  return fondu(b, 0.0005, 0.04);
}
function boing() {
  const b = osc(0.9, (t) => 170 + 480 * expo(t, 0.09) + 55 * Math.sin(TAU * 11 * t) * expo(t, 0.3), (t) => att(t, 0.003) * expo(t, 0.3) * 0.7, carre(1.6));
  ajouter(b, osc(0.9, (t) => 340 + 960 * expo(t, 0.09) + 110 * Math.sin(TAU * 11 * t) * expo(t, 0.3), (t) => att(t, 0.003) * expo(t, 0.22) * 0.3), 0);
  return fondu(b, 0.001, 0.08);
}
/** Choc comique : « boum » sourd avec craquement. */
function impact() {
  const b = buf(0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(95 * (1 + 0.9 * expo(t, 0.04)), t) * expo(t, 0.14) * att(t, 0.001) * 0.95 + sin(52, t) * expo(t, 0.22) * 0.5;
  }
  ajouter(b, bande(0.14, 71011, () => 1800, 0.9, (t) => expo(t, 0.022)), 0, 0.9);
  return fondu(salle(b, 0.1, 0.7, 0.2), 0.0005, 0.18);
}
/** Whoosh (balayage de bruit qui monte puis retombe). */
function whoosh(dur = 0.6) {
  const b = bande(dur, 71021, (t) => 500 + 3000 * Math.sin((Math.PI * Math.min(1, t / dur)) * 0.9), 1.1, (t) => att(t, 0.12 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9);
  return fondu(b, 0.004, 0.08);
}
/** Whoosh du banc lancé : le son descend en passant (effet Doppler). */
function whooshBanc() {
  const dur = 1.3;
  const b = bande(dur, 71031, (t) => 4200 * expo(t, 0.35) + 260, 1.0, (t) => att(t, 0.04) * expo(t, 0.5) * 0.9);
  ajouter(b, osc(dur, (t) => 1100 * expo(t, 0.3) + 90, (t) => att(t, 0.03) * expo(t, 0.35) * 0.25, scie), 0);
  return fondu(b, 0.003, 0.12);
}
/** Clic mécanique du gros bouton. */
function clic() {
  const b = buf(0.3);
  ajouter(b, bande(0.06, 71041, () => 3800, 2.2, (t) => expo(t, 0.009)), 0, 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(180 * (1 + 0.8 * expo(t, 0.02)), t) * expo(t, 0.05) * att(t, 0.001) * 0.8;
  }
  return fondu(salle(b, 0.08, 0.7, 0.1), 0.0005, 0.1);
}
/** Ding lumineux du bouton : cloche brillante qui monte. */
function boutonDing() {
  const dur = 1.6;
  const b = cloche(1568, dur, [[1, 1, 0.6], [2.01, 0.5, 0.4], [3.02, 0.3, 0.25], [4.2, 0.15, 0.15]], 0.5);
  ajouter(b, osc(0.3, (t) => 500 + 1500 * lisse(t / 0.25), (t) => att(t, 0.01) * (1 - lisse((t - 0.2) / 0.1)) * 0.25), 0);
  return fondu(salle(b, 0.14, 0.82, 0.4), 0.0005, 0.25);
}
/** Gerbe de paillettes : petites notes aiguës qui s'égrènent. */
function particules() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(71051);
  const gamme = [1319, 1568, 1760, 2093, 2349, 2637, 3136, 3520];
  for (let k = 0; k < 46; k++) {
    const t0 = Math.pow(r(), 1.5) * 1.4;
    const f = gamme[Math.floor(r() * gamme.length)];
    ajouter(b, osc(0.35, () => f, (t) => att(t, 0.001) * expo(t, 0.07) * 0.5), t0, 0.12 + 0.3 * r());
  }
  ajouter(b, bruit(dur, 71053, () => 8000, (t) => att(t, 0.05) * expo(t, 0.5) * 0.04), 0);
  return fondu(salle(b, 0.12, 0.8, 0.3), 0.002, 0.2);
}
/** Pouf : nuage de poussière. */
function pouf() {
  const b = bruit(0.6, 71061, (t) => 1100 * expo(t, 0.12) + 160, (t) => att(t, 0.005) * expo(t, 0.13) * 1.4);
  for (let i = 0; i < b.length; i++) b[i] += sin(80 * (1 + 0.7 * expo(i / SR, 0.05)), i / SR) * expo(i / SR, 0.09) * 0.5;
  return fondu(b, 0.001, 0.12);
}
/** Porte automatique : souffle pneumatique + petit moteur. */
function chuut() {
  const b = bande(0.6, 71071, (t) => 5200 - 2400 * lisse(t / 0.5), 0.8, (t) => att(t, 0.03) * expo(Math.max(0, t - 0.05), 0.18) * 0.8);
  ajouter(b, osc(0.55, (t) => 240 + 320 * lisse(t / 0.32), (t) => att(t, 0.01) * (1 - lisse((t - 0.3) / 0.22)) * 0.12, scie), 0);
  return fondu(b, 0.003, 0.1);
}
/** Coup de porte dans les fesses : choc mat + sifflet qui s'envole. */
function fesses() {
  const b = buf(0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(120 * (1 + 0.7 * expo(t, 0.03)), t) * expo(t, 0.08) * att(t, 0.001) * 0.9;
  }
  ajouter(b, bande(0.1, 71081, () => 900, 1.1, (t) => expo(t, 0.02)), 0, 0.7);
  ajouter(b, osc(0.5, (t) => 1500 - 900 * lisse(t / 0.4), (t) => att(t, 0.004) * expo(t, 0.16) * 0.3), 0.04);
  return fondu(salle(b, 0.08, 0.7, 0.15), 0.0005, 0.15);
}
/** Pas pressés : un pas (2 variantes). */
function pas(v: number) {
  const b = buf(0.22);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 118 : 96) * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.035) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.05, 71091 + v, () => (v ? 2900 : 2300), 1.6, (t) => expo(t, 0.009)), 0, 0.5);
  return fondu(b, 0.0005, 0.06);
}
/** Petite course affolée : neuf petits pas (1,1 s). */
function trotte() {
  const b = buf(1.1);
  const r = rng(71101);
  for (let k = 0; k < 9; k++) ajouter(b, pas(k % 2), k * 0.105 + r() * 0.01, 0.55 + 0.25 * r());
  return fondu(b, 0.001, 0.08);
}
/** Course de la mère (sac qui ballotte) : pas rapides un peu plus lourds, 1,5 s. */
function courseMere() {
  const b = buf(1.6);
  const r = rng(71111);
  for (let k = 0; k < 13; k++) ajouter(b, pas(k % 2), k * 0.11 + r() * 0.008, 0.6 + 0.2 * r());
  ajouter(b, bande(1.4, 71113, (t) => 2800 + 300 * Math.sin(TAU * 9 * t), 3, (t) => att(t, 0.05) * 0.05), 0.05);
  return fondu(b, 0.001, 0.1);
}
// ------------------------------------------------------------------ Pluie et orage
/** Pluie battante (boucle de 4 s). */
function pluie() {
  const dur = 4;
  const n = Math.round(dur * SR);
  const r = rng(71121);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const f1 = periodique(src, (x) => filtreBande(x, 3200, 0.9));
  const f2 = periodique(src, (x) => filtreBande(x, 7600, 0.9));
  const f3 = periodique(src, (x) => filtreBande(x, 650, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = f1[i] * 0.5 * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)) + f2[i] * 0.35 + f3[i] * 0.2;
  }
  return b;
}
/** Tonnerre : craquement puis grondement long. */
function tonnerre() {
  const dur = 3.2;
  const b = bruit(dur, 71131, (t) => 320 - 190 * lisse(t / 2.4), (t) => att(t, 0.03) * expo(t, 1.0) * (0.75 + 0.25 * Math.sin(TAU * 6.5 * t)) * 1.6);
  ajouter(b, bruit(2.4, 71133, (t) => 200 - 100 * lisse(t / 2), (t) => att(t, 0.1) * expo(t, 0.9) * 1.2), 0.45, 0.8);
  ajouter(b, bande(0.2, 71135, () => 2400, 0.8, (t) => expo(t, 0.05)), 0, 0.9);
  for (let i = 0; i < b.length; i++) b[i] += sin(46 * (1 + 0.3 * expo(i / SR, 0.2)), i / SR) * expo(i / SR, 0.7) * 0.6;
  return fondu(b, 0.002, 0.5);
}
/** Éclair : craquement sec + zap descendant. */
function crac() {
  const b = bande(0.5, 71141, (t) => 3600 - 2600 * lisse(t / 0.2), 0.8, (t) => att(t, 0.0005) * expo(t, 0.07));
  ajouter(b, osc(0.35, (t) => 4200 * expo(t, 0.05) + 120, (t) => att(t, 0.0008) * expo(t, 0.09) * 0.5, carre(2)), 0);
  for (let i = 0; i < b.length; i++) b[i] += sin(70 * (1 + expo(i / SR, 0.05)), i / SR) * expo(i / SR, 0.12) * 0.7;
  return fondu(salle(b, 0.1, 0.7, 0.2), 0.0003, 0.15);
}
/** Crépitement électrique (le héros foudroyé). */
function electricite() {
  const dur = 1.3;
  const b = bande(dur, 71151, () => 2600, 1.4, (t) => expo(t, 0.55) * att(t, 0.003));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] *= Math.sin(TAU * 97 * t) > -0.2 ? 1 : 0.25;
    b[i] += sin(60, t) * 0.25 * expo(t, 0.5) + sin(120, t) * 0.15 * expo(t, 0.4);
  }
  const r = rng(71153);
  for (let k = 0; k < 14; k++) ajouter(b, bande(0.03, 71160 + k, () => 5000, 2, (t) => expo(t, 0.006)), r() * 1.0, 0.8 * expo(k, 6));
  return fondu(b, 0.001, 0.2);
}
/** Parapluie qui s'ouvre : cliquets + « fwoup ». */
function parapluie() {
  const b = bande(0.35, 71171, () => 1100, 0.9, (t) => att(t, 0.006) * expo(t, 0.07) * 0.9);
  for (let k = 0; k < 5; k++) ajouter(b, bande(0.02, 71175 + k, () => 3600, 2.4, (t) => expo(t, 0.004)), k * 0.016, 0.7);
  for (let i = 0; i < b.length; i++) b[i] += sin(140, i / SR) * expo(i / SR, 0.05) * att(i / SR, 0.002) * 0.4;
  return fondu(b, 0.0005, 0.08);
}
// ------------------------------------------------------------------ Sandwich, mère, téléphone
/** Ta-da de présentation (sandwich). */
function tada() {
  const b = buf(1.1);
  [[0, 523], [0.09, 659], [0.18, 784], [0.3, 1046]].forEach(([t0, f], k) => ajouter(b, osc(0.7, () => f, (t) => att(t, 0.002) * expo(t, k === 3 ? 0.3 : 0.12) * 0.5, carre(1.4)), t0, k === 3 ? 1 : 0.7));
  return fondu(salle(b, 0.1, 0.75, 0.2), 0.001, 0.2);
}
/** Croc : une bouchée dans du pain croustillant. */
function croc() {
  const b = buf(0.45);
  const r = rng(71181);
  for (let k = 0; k < 7; k++) ajouter(b, bande(0.05, 71183 + k, () => 2200 + r() * 2600, 2.5, (t) => expo(t, 0.009)), k * 0.017 + r() * 0.01, 0.85 - 0.08 * k);
  for (let i = 0; i < b.length; i++) b[i] += sin(160 * (1 + 0.5 * expo(i / SR, 0.03)), i / SR) * expo(i / SR, 0.05) * 0.4;
  return fondu(b, 0.0005, 0.1);
}
/** Mastication : quatre bruits mouillés. */
function mastique() {
  const b = buf(1.1);
  for (let k = 0; k < 4; k++) {
    const t0 = k * 0.25;
    ajouter(b, bande(0.14, 71191 + k, (t) => 700 + 500 * expo(t, 0.03), 1.6, (t) => att(t, 0.004) * expo(t, 0.04)), t0, 0.7);
    ajouter(b, osc(0.12, (t) => 240 - 90 * lisse(t / 0.1), (t) => att(t, 0.003) * expo(t, 0.035) * 0.45), t0, 1);
  }
  return fondu(b, 0.001, 0.1);
}
/** Bisou sonore : « mwah ». */
function bisou() {
  const b = osc(0.18, (t) => 600 + 1100 * expo(t, 0.05), (t) => att(t, 0.001) * expo(t, 0.05) * 0.5);
  ajouter(b, bande(0.1, 71201, () => 2500, 1.5, (t) => expo(t, 0.018)), 0, 0.6);
  ajouter(b, osc(0.2, (t) => 420 + 760 * lisse(t / 0.12) - 300 * lisse((t - 0.12) / 0.08), (t) => att(t, 0.004) * expo(t, 0.07) * 0.28), 0.1);
  return fondu(salle(b, 0.1, 0.7, 0.15), 0.0005, 0.1);
}
/** Cœurs : deux petites notes cristallines qui montent. */
function coeur() {
  const b = buf(0.9);
  ajouter(b, cloche(1318, 0.8, [[1, 1, 0.3], [2.01, 0.3, 0.15], [3, 0.1, 0.1]], 0.5), 0);
  ajouter(b, cloche(1760, 0.7, [[1, 1, 0.3], [2.01, 0.3, 0.15], [3, 0.1, 0.1]], 0.5), 0.13);
  return fondu(salle(b, 0.14, 0.8, 0.3), 0.001, 0.2);
}
/** Sonnerie de téléphone : deux séries de trilles. */
function sonnerie() {
  const b = buf(1.3);
  for (const t0 of [0, 0.55]) ajouter(b, osc(0.38, (t) => (Math.floor(t / 0.024) % 2 ? 1400 : 1100), (t) => att(t, 0.004) * (t < 0.34 ? 1 : expo(t - 0.34, 0.01)) * 0.5, carre(2)), t0);
  return fondu(b, 0.001, 0.05);
}
// ------------------------------------------------------------------ Le craquage
/** Tremblement nerveux : hululement tremblé qui s'amplifie (1,6 s). */
function tremble() {
  const dur = 1.6;
  const b = osc(dur, (t) => 900 + 160 * Math.sin(TAU * 27 * t) + 200 * lisse(t / 1.4), (t) => att(t, 0.05) * (0.65 + 0.35 * Math.sin(TAU * 19 * t)) * (1 - lisse((t - 1.4) / 0.2)) * 0.45, carre(1.3));
  ajouter(b, bruit(dur, 71211, () => 3000, (t) => att(t, 0.1) * 0.12 * (0.5 + 0.5 * Math.sin(TAU * 23 * t))), 0);
  return fondu(b, 0.01, 0.1);
}
/** Grande inspiration pour « l'air qu'on respire ». */
function inspire() {
  const b = bruit(1.1, 71221, (t) => 500 + 2600 * lisse(t / 0.8), (t) => att(t, 0.6) * (1 - lisse((t - 0.9) / 0.2)) * 1.0);
  return fondu(b, 0.02, 0.1);
}
/** Banc arraché du sol : craquement de bois qui force. */
function bancGrince() {
  const b = bande(0.95, 71231, (t) => 520 + 300 * Math.sin(TAU * 9 * t) + 320 * lisse(t / 0.8), 6, (t) => att(t, 0.05) * (1 - lisse((t - 0.72) / 0.2)) * (0.6 + 0.4 * Math.sin(TAU * 14 * t)));
  ajouter(b, osc(0.95, (t) => 130 + 60 * lisse(t / 0.8), (t) => att(t, 0.05) * (1 - lisse((t - 0.72) / 0.2)) * 0.18, scie), 0);
  ajouter(b, bande(0.1, 71233, () => 1500, 1.2, (t) => expo(t, 0.02)), 0.82, 0.9);
  return fondu(b, 0.005, 0.1);
}
/** Effort : grognement guttural qui monte. */
function effort() {
  const dur = 1.0;
  const b = osc(dur, (t) => 85 + 50 * lisse(t / 0.85) + 6 * Math.sin(TAU * 41 * t), (t) => att(t, 0.08) * (1 - lisse((t - 0.75) / 0.22)) * 0.9, scie);
  passeBasVar(b, (t) => 380 + 900 * lisse(t / 0.8));
  ajouter(b, bruit(dur, 71241, () => 700, (t) => att(t, 0.08) * (1 - lisse((t - 0.75) / 0.22)) * 0.25), 0);
  return fondu(b, 0.005, 0.1);
}
/** Hurlement saturé (couche sous la voix, exagéré) : voix « ah » en glissando, vibrato nerveux. */
function hurlement() {
  const dur = 2.0;
  const f0 = (t: number) => 520 + 520 * lisse(t / 0.35) - 120 * lisse((t - 1.5) / 0.5) + 25 * Math.sin(TAU * 11 * t);
  const b = chant(f0, dur, "ah", { vib: 0.03, vibHz: 7.5, souffle: 0.35, plafond: 5600, amp: (t) => att(t, 0.04) * (1 - lisse((t - 1.7) / 0.3)) });
  let m = 1e-6;
  for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i]));
  for (let i = 0; i < b.length; i++) b[i] = sat((b[i] / m) * 1.4, 2.4) * 0.8;
  return fondu(b, 0.003, 0.1);
}
// ------------------------------------------------------------------ Rires (chœur synthétisé)
/** Un « ha » : voyelle ouverte avec souffle initial, la hauteur retombe. */
function ha(f: number, dur: number, voy: string, seed: number) {
  const b = chant((t) => f * (1 + 0.22 * expo(t, 0.06)) * (1 - 0.1 * (t / dur)), dur, voy, { vib: 0.008, souffle: 0.18, plafond: 4200, amp: (t) => att(t, 0.012) * (1 - lisse((t - dur * 0.55) / (dur * 0.45))) });
  ajouter(b, bande(0.05, seed, () => 2400, 1.2, (t) => expo(t, 0.015) * 0.5), 0);
  return b;
}
/** Chœur de rires : `nb` voix, séries de « ha ha ha » qui s'essoufflent, quelques « hi » aigus. */
function rires(nb: number, dur: number, graine: number) {
  const b = buf(dur);
  const r = rng(graine);
  for (let v = 0; v < nb; v++) {
    const base = 210 + r() * 190;
    let t0 = r() * 0.25;
    let n = 0;
    while (t0 < dur - 0.25) {
      const cadence = 0.15 + r() * 0.06;
      const serie = 3 + Math.floor(r() * 4);
      for (let k = 0; k < serie && t0 < dur - 0.2; k++) {
        const aigu = r() < 0.18;
        const f = base * (aigu ? 1.5 : 1) * (1 - 0.05 * k);
        const d = 0.12 + r() * 0.03;
        ajouter(b, ha(f, d, aigu ? "ii" : "ah", graine + 100 * v + n), t0, (0.55 - 0.05 * k) * (0.8 + 0.4 * r()) * (1 - 0.35 * (t0 / dur)));
        t0 += cadence;
        n++;
      }
      t0 += 0.2 + r() * 0.35;
    }
  }
  return fondu(b, 0.08, 0.5);
}
// ------------------------------------------------------------------ Désespoir, basse, révélation
/** Glissando de désespoir : « wooo-oo-ooo » qui s'effondre, trombone à sourdine. */
function desespoir() {
  const dur = 2.0;
  const b = osc(dur, (t) => 150 + 260 * expo(t, 0.55) + 6 * Math.sin(TAU * 5.5 * t) * lisse(t / 0.6), (t) => att(t, 0.04) * (1 - lisse((t - 1.6) / 0.35)) * 0.6, scie);
  passeBasVar(b, (t) => 420 + 1500 * Math.sin(Math.PI * Math.min(1, t / 1.8)) ** 1.5);
  for (let i = 0; i < b.length; i++) b[i] *= 1.6;
  return fondu(salle(b, 0.12, 0.78, 0.4), 0.003, 0.2);
}
/** Basse : coup grave qui tombe, juste avant une chute. */
function basse() {
  const b = buf(1.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(42 + 100 * expo(t, 0.09), t) * expo(t, 0.55) * att(t, 0.002) * 0.9;
  }
  ajouter(b, bande(0.08, 71251, () => 700, 1.0, (t) => expo(t, 0.015)), 0, 0.5);
  return fondu(b, 0.0005, 0.3);
}
/** Sting de la révélation : deux accords de cuivres, le second tenu. */
function revelation() {
  const b = buf(2.2);
  const accord = (fs: number[], t0: number, d: number, vol: number) => {
    for (const f of fs) {
      const n = osc(d + 0.2, () => f, (t) => att(t, 0.012) * (t < d ? 1 : expo(t - d, 0.12)) * 0.4, scie);
      passeBasVar(n, (t) => 600 + 1800 * Math.min(1, t / 0.12));
      ajouter(b, n, t0, vol);
    }
  };
  accord([98, 147, 185], 0, 0.3, 0.9);
  accord([87, 131, 175, 262], 0.36, 1.3, 1.0);
  ajouter(b, bruit(1.2, 71261, () => 6000, (t) => att(t, 0.01) * expo(t, 0.35) * 0.18), 0.36);
  return fondu(salle(b, 0.12, 0.78, 0.4), 0.002, 0.3);
}
/** Étourdissement : petites notes qui tournent (cartoon). */
function etourdi() {
  const b = buf(1.6);
  const notes = [784, 988, 1175, 988, 784, 988, 1175, 1568];
  notes.forEach((f, k) => ajouter(b, osc(0.3, () => f, (t) => att(t, 0.003) * expo(t, 0.09) * 0.4), k * 0.14, 0.9 - k * 0.07));
  return fondu(b, 0.001, 0.1);
}
function goutte() {
  const b = osc(0.18, (t) => 1500 + 1700 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.04) * 0.6);
  return fondu(b, 0.0005, 0.04);
}
/** Sifflet qui monte (tension qui grimpe). */
function glissandoHaut() {
  const b = osc(0.95, (t) => 380 + 1700 * lisse(t / 0.85) + 24 * Math.sin(TAU * 7 * t), (t) => att(t, 0.02) * (1 - 0.3 * lisse((t - 0.7) / 0.2)) * 0.6);
  ajouter(b, osc(0.95, (t) => 760 + 3400 * lisse(t / 0.85), (t) => att(t, 0.02) * 0.1), 0);
  return fondu(b, 0.005, 0.1);
}
/** Coup de bois sec : « tac » (coupe de montage). */
function tac() {
  const b = buf(0.14);
  for (let i = 0; i < b.length; i++) b[i] += sin(1250 * (1 + 0.2 * expo(i / SR, 0.01)), i / SR) * expo(i / SR, 0.02) * att(i / SR, 0.0007) * 0.7;
  ajouter(b, bande(0.04, 71271, () => 2800, 2, (t) => expo(t, 0.006)), 0, 0.5);
  return fondu(b, 0.0003, 0.04);
}
/** Ambiance de ville en plein jour : circulation lointaine et oiseaux (boucle de 8 s). */
function ville() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(71401);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (x) => filtreBande(x, 240, 0.8));
  const moy = periodique(src, (x) => filtreBande(x, 900, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + moy[i] * 0.14 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  for (const [t0, f] of [[0.7, 3600], [1.3, 4000], [3.2, 3300], [3.55, 3700], [5.4, 4100], [6.9, 3500]] as Array<[number, number]>) {
    ajouter(b, osc(0.14, (t) => f + 900 * lisse(t / 0.1), (t) => att(t, 0.01) * expo(t, 0.05) * 0.06), t0, 1);
  }
  return b;
}

export function genererInventeur(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("pop", pop(), 0.7);
  w("boing", boing(), 0.7);
  w("impact", impact(), 0.95);
  w("whoosh", whoosh(0.6), 0.6);
  w("whoosh-long", whoosh(1.1), 0.6);
  w("whoosh-banc", whooshBanc(), 0.75);
  w("clic", clic(), 0.85);
  w("bouton-ding", boutonDing(), 0.6);
  w("particules", particules(), 0.55);
  w("pouf", pouf(), 0.8);
  w("chuut", chuut(), 0.6);
  w("fesses", fesses(), 0.9);
  w("pas-a", pas(0), 0.65);
  w("pas-b", pas(1), 0.65);
  w("trotte", trotte(), 0.7);
  w("course-mere", courseMere(), 0.7);
  w("pluie", pluie(), 0.5);
  w("tonnerre", tonnerre(), 0.95);
  w("crac", crac(), 0.95);
  w("electricite", electricite(), 0.7);
  w("parapluie", parapluie(), 0.75);
  w("tada", tada(), 0.6);
  w("croc", croc(), 0.85);
  w("mastique", mastique(), 0.6);
  w("bisou", bisou(), 0.7);
  w("coeur", coeur(), 0.5);
  w("sonnerie", sonnerie(), 0.5);
  w("tremble", tremble(), 0.6);
  w("inspire", inspire(), 0.5);
  w("banc-grince", bancGrince(), 0.65);
  w("effort", effort(), 0.8);
  w("hurlement", hurlement(), 0.7);
  w("rires", rires(5, 4.4, 71301), 0.75);
  w("rires-court", rires(4, 1.8, 71333), 0.7);
  w("desespoir", desespoir(), 0.6);
  w("basse", basse(), 0.95);
  w("revelation", revelation(), 0.8);
  w("etourdi", etourdi(), 0.5);
  w("goutte", goutte(), 0.5);
  w("glissando-haut", glissandoHaut(), 0.55);
  w("tac", tac(), 0.7);
  w("ville", ville(), 0.4);
  ecrireManifeste(dir);
}
