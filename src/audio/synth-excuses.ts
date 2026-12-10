/**
 * Bruitages du Short humoristique « Le contrôle technique des excuses » : 100 % synthétisés (déterministes, aucun échantillon externe, aucune voix enregistrée,
 * aucune imitation de morceau existant : uniquement des bruitages cartoon courts). Le tampon « KA-TCHONK » en trois tailles (+ léger, + doux), imprimante, clavier,
 * bips de l'ordinateur, jingle « innocent », confettis, caisse enregistreuse, klaxons, sifflet, barrière, frein et moteur, bulle de pensée, feu qui grince,
 * banderole, classeur, oiseaux, papiers qui volent, mâchoire qui tombe, portière, pas, ambiance de rue (boucle).
 * Générés par `npx tsx scripts/gen-sfx-excuses.ts` dans video/public/sfx/excuses/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, passeBas, reverbe, filtreBande, periodique, sat, ecrireSfx, ecrireManifeste } from "./synth-numbers";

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
const carre = (d: number) => (ph: number) => sat(Math.sin(ph), d);
const scie = (ph: number) => {
  const x = (((ph / TAU) % 1) + 1) % 1;
  return 2 * x - 1;
};
function passeBasVar(b: Float32Array, c: (t: number) => number) {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    y += (1 - Math.exp((-TAU * c(i / SR)) / SR)) * (b[i] - y);
    b[i] = y;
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

// ------------------------------------------------------------------ Le tampon
/** « KA-TCHONK » : cliquet (ka), puis 75 ms plus tard le coup sourd, le claquement et le ressort (tchonk). Trois tailles ; la 3e est le tampon géant. */
export const AVANCE_TAMPON = 0.075;
function tampon(niv: 1 | 2 | 3) {
  const b = buf(niv === 3 ? 1.3 : 0.6);
  ajouter(b, eclat(0.04, 91001 + niv, 3800, 2.2, 0.005), 0, 0.7);
  ajouter(b, cl(1450, 0.12, [[1, 0.5, 0.03], [2.3, 0.3, 0.02]], 0.35), 0);
  const t1 = AVANCE_TAMPON;
  const g = Math.sqrt(niv);
  ajouter(b, coup(0.4 * g, 175 / g, 58 / g, 0.03, 0.07 * g, 0.95), t1);
  ajouter(b, eclat(0.09, 91011 + niv, 1500 / g, 1.2, 0.02), t1, 0.8);
  ajouter(b, eclat(0.05, 91021 + niv, 4200, 1.6, 0.008), t1, 0.4);
  ajouter(b, osc(0.25, (t) => 620 / g + 240 * Math.sin(TAU * 31 * t) * expo(t, 0.09), (t) => att(t, 0.002) * expo(t, 0.07) * 0.16), t1 + 0.02);
  if (niv === 3) {
    ajouter(b, coup(0.9, 92, 34, 0.08, 0.28, 1.0), t1);
    ajouter(b, bruit(0.8, 91031, (t) => 900 * expo(t, 0.25) + 120, (t) => att(t, 0.004) * expo(t, 0.2) * 0.6), t1);
  }
  return fondu(salle(b, niv === 3 ? 0.2 : 0.07, niv === 3 ? 0.8 : 0.68, niv === 3 ? 0.4 : 0.08), 0.002, 0.08);
}
/** Coup de tampon léger (rebonds, rafale) : pas de cliquet. */
function tamponLeger() {
  const b = coup(0.2, 210, 90, 0.02, 0.04, 0.9);
  ajouter(b, eclat(0.06, 91041, 1900, 1.3, 0.014), 0, 0.7);
  ajouter(b, eclat(0.03, 91043, 4400, 1.8, 0.006), 0, 0.3);
  return fondu(b, 0.001, 0.04);
}
/** Sceau apposé avec soin : « pof » feutré et petite clochette. */
function tamponDoux() {
  const b = coup(0.3, 150, 80, 0.03, 0.06, 0.6);
  ajouter(b, bruit(0.12, 91051, () => 1200, (t) => att(t, 0.004) * expo(t, 0.03) * 0.4), 0);
  ajouter(b, cl(1760, 0.7, [[1, 0.5, 0.25], [2.76, 0.2, 0.12], [5.4, 0.08, 0.06]], 0.3), 0.06);
  return fondu(salle(b, 0.1, 0.7, 0.2), 0.002, 0.1);
}

// ------------------------------------------------------------------ Bureau : imprimante, clavier, ordinateur
function imprimante() {
  const dur = 1.3;
  const b = buf(dur);
  for (let k = 0; k < 6; k++) {
    const t0 = 0.04 + k * 0.19;
    const f = k % 2 ? 235 : 196;
    ajouter(b, passeBasVar(osc(0.15, () => f, (t) => att(t, 0.004) * (t < 0.12 ? 1 : expo(t - 0.12, 0.01)) * 0.38, carre(3)), () => 1800), t0);
    ajouter(b, bande(0.15, 91101 + k, () => 3200, 1.2, (t) => att(t, 0.01) * (t < 0.12 ? 1 : expo(t - 0.12, 0.01)) * 0.22), t0);
  }
  ajouter(b, bruit(dur, 91111, () => 2600, (t) => att(t, 0.05) * (1 - lisse((t - 1.05) / 0.2)) * 0.1), 0);
  ajouter(b, eclat(0.04, 91113, 2800, 2, 0.006), 1.2, 0.6);
  return fondu(b, 0.003, 0.05);
}
function clavier() {
  const b = buf(0.62);
  const r = rng(91121);
  let t = 0.01;
  for (let k = 0; k < 7; k++) {
    ajouter(b, eclat(0.03, 91123 + k, 2300 + 900 * r(), 2, 0.004), t, 0.7);
    ajouter(b, coup(0.04, 320, 180, 0.008, 0.01, 0.3), t);
    t += 0.06 + 0.05 * r();
  }
  return fondu(b, 0.001, 0.03);
}
const note = (f: number, dur: number, vol = 0.4, d = 2.2) => passeBasVar(osc(dur, () => f, (t) => att(t, 0.003) * (t < dur - 0.03 ? 1 : expo(t - (dur - 0.03), 0.008)) * vol, carre(d)), () => 3000);
function bip() {
  return fondu(note(988, 0.11, 0.4), 0.002, 0.02);
}
/** Le compteur d'infractions s'incrémente : « di-ding ». */
function compteur() {
  const b = buf(0.5);
  ajouter(b, cl(1319, 0.2, [[1, 0.6, 0.06], [2, 0.2, 0.04]], 0.5), 0);
  ajouter(b, cl(1760, 0.42, [[1, 0.6, 0.14], [2, 0.22, 0.08], [3, 0.08, 0.05]], 0.5), 0.085);
  return fondu(b, 0.001, 0.06);
}
function analyse() {
  const b = buf(0.62);
  [784, 1175, 880, 1397, 988, 1568].forEach((f, k) => ajouter(b, note(f, 0.07, 0.3, 1.6), 0.01 + k * 0.095));
  return fondu(b, 0.002, 0.03);
}
function jingleInnocent() {
  const b = buf(1.5);
  const P: Array<[number, number, number]> = [[1, 0.6, 0.3], [2, 0.25, 0.18], [3, 0.1, 0.1], [4, 0.05, 0.06]];
  [523.25, 659.25, 783.99].forEach((f, k) => ajouter(b, cl(f, 0.5, P, 0.42), k * 0.1));
  [1046.5, 1318.5, 1568].forEach((f) => ajouter(b, cl(f, 1.1, P, 0.3), 0.32));
  ajouter(b, cl(523.25, 1.1, P, 0.3), 0.32);
  return fondu(salle(b, 0.14, 0.78, 0.3), 0.002, 0.2);
}
function confettis() {
  const b = buf(1.1);
  ajouter(b, osc(0.16, (t) => 260 + 900 * expo(t, 0.015), (t) => att(t, 0.0008) * expo(t, 0.035) * 0.9), 0);
  ajouter(b, bande(0.9, 91201, (t) => 5200 - 1800 * lisse(t / 0.8), 0.9, (t) => att(t, 0.01) * expo(t, 0.28) * 0.5), 0.01);
  const r = rng(91203);
  for (let k = 0; k < 9; k++) ajouter(b, cl(2400 + 2600 * r(), 0.2, [[1, 0.5, 0.04]], 0.16), 0.05 + 0.6 * r());
  return fondu(b, 0.001, 0.1);
}
/** Caisse enregistreuse : cliquets, tiroir, « tching ». */
function caisse() {
  const b = buf(1.25);
  ajouter(b, eclat(0.03, 91211, 2600, 2, 0.005), 0, 0.7);
  ajouter(b, eclat(0.03, 91213, 3100, 2, 0.005), 0.07, 0.7);
  ajouter(b, coup(0.2, 150, 70, 0.03, 0.05, 0.7), 0.13);
  ajouter(b, cl(2093, 1.0, [[1, 0.55, 0.32], [1.5, 0.3, 0.26], [2.76, 0.18, 0.14], [4.2, 0.08, 0.08]], 0.5), 0.15);
  ajouter(b, cl(3136, 0.8, [[1, 0.3, 0.2]], 0.3), 0.155);
  return fondu(salle(b, 0.1, 0.75, 0.2), 0.001, 0.15);
}

// ------------------------------------------------------------------ Rue : sifflet, barrière, voiture, klaxons, feu
function sifflet() {
  const dur = 0.75;
  const b = osc(dur, (t) => 2850 + 110 * Math.sin(TAU * 34 * t), (t) => att(t, 0.02) * (t < 0.6 ? 1 : expo(t - 0.6, 0.03)) * 0.55);
  ajouter(b, osc(dur, (t) => 5700 + 200 * Math.sin(TAU * 34 * t), (t) => att(t, 0.02) * (t < 0.6 ? 1 : expo(t - 0.6, 0.03)) * 0.08), 0);
  ajouter(b, bande(dur, 91301, () => 3400, 2, (t) => att(t, 0.015) * (t < 0.6 ? 1 : expo(t - 0.6, 0.03)) * 0.15), 0);
  return fondu(b, 0.004, 0.06);
}
/** La barrière s'abat : choc de métal, deux rebonds. */
function barriere() {
  const b = buf(0.9);
  [[0, 1], [0.17, 0.45], [0.29, 0.22]].forEach(([t0, v], k) => {
    ajouter(b, coup(0.25, 190, 80, 0.02, 0.05, 0.9 * v), t0);
    ajouter(b, cl(540, 0.5, [[1, 0.5, 0.1], [2.4, 0.35, 0.07], [3.9, 0.2, 0.04], [5.3, 0.1, 0.03]], 0.45 * v), t0);
    ajouter(b, eclat(0.04, 91311 + k, 3000, 1.8, 0.006), t0, 0.6 * v);
  });
  return fondu(salle(b, 0.08, 0.7, 0.1), 0.002, 0.1);
}
function frein() {
  const dur = 0.8;
  const b = osc(dur, (t) => 1500 - 800 * lisse(t / 0.7) + 30 * Math.sin(TAU * 17 * t), (t) => att(t, 0.03) * (1 - lisse((t - 0.55) / 0.22)) * 0.35, scie);
  passeBasVar(b, () => 3200);
  ajouter(b, bande(dur, 91321, (t) => 2200 - 900 * lisse(t / 0.7), 5, (t) => att(t, 0.03) * (1 - lisse((t - 0.55) / 0.22)) * 0.6), 0);
  ajouter(b, coup(0.2, 130, 70, 0.04, 0.07, 0.35), 0.62);
  return fondu(b, 0.004, 0.08);
}
/** Moteur au ralenti (teuf-teuf) qui cale à la fin (2,6 s). */
function moteur() {
  const dur = 2.6;
  const cad = (t: number) => 13 - 9 * lisse((t - 1.9) / 0.6);
  let ph = 0;
  const b = osc(dur, (t) => 62 - 22 * lisse((t - 1.9) / 0.6), () => 1, scie);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += cad(t) / SR;
    const puls = Math.exp(-(((ph % 1) + 1) % 1) * 5);
    b[i] *= (0.25 + 0.75 * puls) * att(t, 0.06) * (1 - lisse((t - 2.25) / 0.3)) * 0.6;
  }
  passeBasVar(b, () => 700);
  ajouter(b, bruit(dur, 91331, () => 500, (t) => att(t, 0.06) * (1 - lisse((t - 2.2) / 0.3)) * 0.12), 0);
  ajouter(b, coup(0.15, 120, 60, 0.03, 0.04, 0.4), 2.42);
  return fondu(b, 0.01, 0.06);
}
function corne(dur: number, f: number) {
  const b = buf(dur);
  const env = (t: number) => att(t, 0.008) * (t < dur - 0.06 ? 1 : expo(t - (dur - 0.06), 0.02));
  ajouter(b, osc(dur, (t) => f * (1 + 0.07 * expo(t, 0.03)), (t) => env(t) * 0.5, carre(2.4)), 0);
  ajouter(b, osc(dur, (t) => f * 1.26 * (1 + 0.07 * expo(t, 0.03)), (t) => env(t) * 0.4, carre(2.4)), 0);
  return fondu(passeBasVar(b, () => 2400), 0.004, 0.06);
}
/** Le feu se penche : grincement de métal, puis petit « clonk ». */
function feuGrince() {
  const dur = 0.62;
  const b = osc(dur, (t) => 300 + 260 * lisse(t / 0.45) + 22 * Math.sin(TAU * 43 * t), (t) => att(t, 0.03) * (1 - lisse((t - 0.4) / 0.1)) * (0.6 + 0.4 * Math.sin(TAU * 27 * t)) * 0.3, scie);
  passeBasVar(b, () => 2600);
  ajouter(b, bande(dur, 91341, (t) => 1500 + 900 * lisse(t / 0.45), 6, (t) => att(t, 0.03) * (1 - lisse((t - 0.4) / 0.1)) * 0.5), 0);
  ajouter(b, coup(0.15, 240, 110, 0.02, 0.035, 0.6), 0.47);
  return fondu(b, 0.004, 0.05);
}
/** Le rouge devient éblouissant : montée scintillante. */
function lueur() {
  const dur = 0.9;
  const b = osc(dur, (t) => 620 + 900 * lisse(t / 0.8), (t) => att(t, 0.1) * (1 - lisse((t - 0.7) / 0.2)) * (0.6 + 0.4 * Math.sin(TAU * 13 * t)) * 0.3);
  ajouter(b, osc(dur, (t) => 1240 + 1800 * lisse(t / 0.8), (t) => att(t, 0.1) * (1 - lisse((t - 0.7) / 0.2)) * 0.1), 0);
  return fondu(b, 0.01, 0.08);
}

// ------------------------------------------------------------------ Gags
function whoosh(dur: number, seed: number, h = 3000) {
  const b = bande(dur, seed, (t) => 450 + h * Math.sin(Math.PI * Math.min(1, t / dur) * 0.9), 1.1, (t) => att(t, 0.14 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9);
  return fondu(b, 0.004, 0.08);
}
function pop() {
  const b = osc(0.2, (t) => 280 + 950 * expo(t, 0.017), (t) => att(t, 0.0008) * expo(t, 0.038) * 0.9);
  ajouter(b, eclat(0.05, 91401, 3200, 1.2, 0.01), 0, 0.35);
  return fondu(b, 0.0008, 0.04);
}
/** La bulle de pensée apparaît : trois petites bulles qui montent. */
function bulle() {
  const b = buf(0.5);
  [520, 700, 940].forEach((f, k) => ajouter(b, osc(0.12, (t) => f * (1 + 0.5 * lisse(t / 0.08)), (t) => att(t, 0.004) * expo(t, 0.035) * (0.5 + 0.15 * k)), k * 0.1));
  return fondu(b, 0.002, 0.04);
}
function bulleEclate() {
  const b = pop();
  const x = buf(0.4);
  ajouter(x, b, 0);
  ajouter(x, bande(0.3, 91411, () => 5200, 1, (t) => att(t, 0.003) * expo(t, 0.06) * 0.4), 0.01);
  return fondu(x, 0.001, 0.05);
}
/** La banderole tombe : glissement, choc sec, petit rebond. */
function article() {
  const b = buf(0.8);
  ajouter(b, whoosh(0.28, 91421, 2600), 0, 0.6);
  ajouter(b, coup(0.2, 200, 90, 0.02, 0.045, 0.85), 0.26);
  ajouter(b, eclat(0.06, 91423, 2400, 1.4, 0.012), 0.26, 0.7);
  ajouter(b, coup(0.12, 180, 90, 0.02, 0.03, 0.35), 0.45);
  ajouter(b, cl(880, 0.4, [[1, 0.4, 0.12], [2, 0.15, 0.06]], 0.3), 0.27);
  return fondu(b, 0.003, 0.06);
}
/** Le classeur s'ouvre (claquement de carton), puis un « plink » : il est vide. */
function classeur() {
  const b = buf(0.9);
  ajouter(b, bruit(0.14, 91431, (t) => 2800 * expo(t, 0.05) + 400, (t) => att(t, 0.003) * expo(t, 0.035) * 0.8), 0);
  ajouter(b, coup(0.12, 260, 120, 0.015, 0.03, 0.5), 0.01);
  ajouter(b, cl(1976, 0.5, [[1, 0.5, 0.12], [3, 0.1, 0.05]], 0.4), 0.3);
  return fondu(b, 0.002, 0.08);
}
/** Les oiseaux s'envolent : battements d'ailes et pépiements affolés. */
function oiseaux() {
  const dur = 1.7;
  const b = buf(dur);
  ajouter(b, bande(dur, 91441, (t) => 1500 + 500 * Math.sin(TAU * 3 * t), 0.8, (t) => att(t, 0.02) * expo(t, 0.6) * (0.5 + 0.5 * Math.abs(Math.sin(TAU * 11 * t))) * 0.8), 0);
  const r = rng(91443);
  for (let k = 0; k < 9; k++) ajouter(b, osc(0.09, (t) => 3000 + 1400 * r() + 900 * lisse(t / 0.07), (t) => att(t, 0.01) * expo(t, 0.03) * 0.16), 0.05 + k * 0.14 + 0.05 * r());
  return fondu(b, 0.003, 0.2);
}
function papiers() {
  const dur = 1.6;
  const b = bande(dur, 91451, (t) => 3400 + 1200 * Math.sin(TAU * 2.3 * t), 0.8, (t) => att(t, 0.04) * expo(t, 0.55) * (0.45 + 0.55 * Math.abs(Math.sin(TAU * 7.5 * t + 1))) * 0.8);
  return fondu(b, 0.004, 0.25);
}
function papier() {
  const b = bande(0.26, 91461, (t) => 2600 + 2400 * lisse(t / 0.2), 0.9, (t) => att(t, 0.03) * expo(t, 0.08) * 0.8);
  return fondu(b, 0.003, 0.05);
}
function couic() {
  const b = osc(0.1, (t) => 1700 + 800 * lisse(t / 0.08), (t) => att(t, 0.008) * expo(t, 0.04) * 0.4);
  return fondu(b, 0.002, 0.02);
}
/** La mâchoire tombe : flûte à coulisse qui descend, puis « clac ». */
function machoire() {
  const b = buf(0.6);
  ajouter(b, osc(0.34, (t) => 950 - 680 * lisse(t / 0.3), (t) => att(t, 0.01) * (1 - lisse((t - 0.27) / 0.06)) * 0.45), 0);
  ajouter(b, osc(0.34, (t) => 1900 - 1360 * lisse(t / 0.3), (t) => att(t, 0.01) * (1 - lisse((t - 0.27) / 0.06)) * 0.08), 0);
  ajouter(b, coup(0.15, 300, 110, 0.015, 0.035, 0.8), 0.33);
  ajouter(b, eclat(0.04, 91471, 2200, 1.6, 0.008), 0.33, 0.6);
  return fondu(b, 0.003, 0.06);
}
function portiere() {
  const b = buf(0.5);
  ajouter(b, eclat(0.04, 91481, 3000, 2, 0.004), 0, 0.8);
  ajouter(b, coup(0.25, 130, 62, 0.025, 0.06, 0.95), 0.012);
  ajouter(b, cl(690, 0.35, [[1, 0.5, 0.07], [2.7, 0.28, 0.045], [4.1, 0.12, 0.03]], 0.4), 0.012);
  return fondu(salle(b, 0.07, 0.65, 0.05), 0.002, 0.08);
}
function pas(v: number) {
  const b = coup(0.17, v ? 190 : 150, v ? 100 : 82, 0.018, 0.032, 0.8);
  ajouter(b, eclat(0.04, 91491 + v, v ? 3400 : 2700, 1.8, 0.007), 0, 0.42);
  return fondu(b, 0.002, 0.03);
}
/** Ambiance de rue en plein jour (boucle de 8 s) : rumeur douce, quelques oiseaux. */
function ville() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(91501);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (x) => filtreBande(x, 190, 0.8));
  const moy = periodique(src, (x) => filtreBande(x, 650, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t + 0.5)) + moy[i] * 0.12 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  const doux = periodique(b, (x) => {
    passeBas(x, () => 1800);
  });
  b.set(doux);
  const chant = (t0: number, f: number, nb: number, cad: number) => {
    for (let k = 0; k < nb; k++) ajouter(b, osc(0.11, (t) => f * (1 + 0.04 * k) + 700 * lisse(t / 0.08), (t) => att(t, 0.012) * expo(t, 0.04) * 0.05), t0 + k * cad, 1);
  };
  chant(1.2, 3100, 3, 0.13);
  chant(3.4, 3500, 2, 0.15);
  chant(5.9, 2900, 3, 0.12);
  return fondu(b, 0.003, 0.003);
}

export function genererExcuses(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("ville", ville());
  w("tampon-1", tampon(1));
  w("tampon-2", tampon(2));
  w("tampon-3", tampon(3));
  w("tampon-leger", tamponLeger());
  w("tampon-doux", tamponDoux());
  w("imprimante", imprimante());
  w("clavier", clavier());
  w("bip", bip());
  w("compteur", compteur());
  w("analyse", analyse());
  w("jingle-innocent", jingleInnocent());
  w("confettis", confettis());
  w("caisse", caisse());
  w("sifflet", sifflet());
  w("barriere", barriere());
  w("frein", frein());
  w("moteur", moteur());
  w("klaxon", corne(0.45, 400));
  w("klaxon-long", corne(0.85, 372));
  w("feu-grince", feuGrince());
  w("lueur", lueur());
  w("whoosh", whoosh(0.7, 91601));
  w("souffle", whoosh(1.1, 91603, 2200));
  w("pop", pop());
  w("bulle", bulle());
  w("bulle-eclate", bulleEclate());
  w("article", article());
  w("classeur", classeur());
  w("oiseaux", oiseaux());
  w("papiers", papiers());
  w("papier", papier());
  w("couic", couic());
  w("machoire", machoire());
  w("portiere", portiere());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  ecrireManifeste(dir);
}
