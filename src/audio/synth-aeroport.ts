/**
 * Bruitages du conte « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) : 100 % synthétisés (déterministes,
 * aucun échantillon externe, AUCUNE voix — ni enregistrée ni imitée —, aucune imitation d'un jingle existant : le carillon est une suite de trois
 * notes originale).
 * Générés par `npx tsx scripts/gen-sfx-aeroport.ts` dans video/public/sfx/aeroport/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 * Ambiance de grand hall (boucle), carillon d'annonce (3 notes), grésillement de haut-parleur, roulettes de valise, réacteurs au loin (boucle),
 * décollage, bip de portique, « clac » d'extinction (grave), rallumage (bourdon de néons), sanglot très doux (souffle filtré, sans voix),
 * pas sur le carrelage, vibration de téléphone.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, ecrireManifeste } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = Math.sin(ph) * amp(t);
  }
  return b;
}
const humide = (b: Float32Array, k: number, queue = 0.8, decay = 0.86) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.4, 1.6);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
function boucle(b: Float32Array, f = 0.3) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}

/** Ambiance de grand hall : rumeur grave et réverbérante, ventilation, lointains chocs feutrés ; boucle de 12 s. */
function hall() {
  const dur = 12 + 0.3;
  const b = buf(dur);
  ajouter(b, bruit(dur, 91001, () => 260, () => 0.22), 0);
  ajouter(b, bande(dur, 91002, () => 700, 0.6, (t) => 0.05 * (0.7 + 0.3 * Math.sin(t * 0.9))), 0);
  const r = rng(91003);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.4 + r() * 11;
    const c = bande(0.5, 91010 + k, () => 300 + 500 * r(), 1.4, (t) => att(t, 0.01) * expo(t, 0.08) * 0.35);
    ajouter(b, humide(c, 0.9, 0.6), t0, 0.5);
  }
  return boucle(b, 0.3);
}
/** Carillon d'annonce : trois notes douces (cloches, partiels inharmoniques légers), réverbérées. */
function carillon() {
  const b = buf(3.4);
  const notes: Array<[number, number]> = [[0, 659.26], [0.42, 523.25], [0.84, 783.99]];
  for (const [t0, f] of notes) {
    const n = buf(2.2);
    for (let i = 0; i < n.length; i++) {
      const t = i / SR;
      const e = att(t, 0.006) * expo(t, 0.75);
      n[i] = (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 2.01 * t) * expo(t, 0.3) + 0.12 * Math.sin(TAU * f * 3.02 * t) * expo(t, 0.15)) * e * 0.5;
    }
    ajouter(b, n, t0);
  }
  return fondu(humide(b, 0.7, 1.0), 0.002, 0.2);
}
/** Grésillement de haut-parleur : crépitements et souffle aigu filtré (1,6 s). */
function gresille() {
  const dur = 1.6;
  const b = bande(dur, 92001, () => 2400, 0.9, (t) => lisse(t / 0.08) * lisse((dur - t) / 0.3) * 0.25);
  const r = rng(92002);
  for (let k = 0; k < 40; k++) {
    const t0 = r() * (dur - 0.05);
    ajouter(b, bande(0.03, 92010 + k, () => 1500 + 3000 * r(), 2, (t) => expo(t, 0.006) * 0.8), t0);
  }
  return fondu(humide(b, 0.5, 0.5), 0.003, 0.05);
}
/** Roulettes de valise sur le carrelage (2,4 s) : grondement régulier avec petits chocs aux joints. */
function roulettes() {
  const dur = 2.4;
  const b = bruit(dur, 93001, () => 520, (t) => lisse(t / 0.15) * lisse((dur - t) / 0.3) * 0.35);
  for (let t0 = 0.1; t0 < dur - 0.1; t0 += 0.29) ajouter(b, bande(0.05, 93002 + Math.round(t0 * 100), () => 900, 1.5, (t) => expo(t, 0.012) * 0.6), t0);
  return fondu(b, 0.005, 0.05);
}
/** Réacteurs au loin : souffle grave + sifflement aigu ténu ; boucle de 8 s. */
function reacteur() {
  const dur = 8 + 0.3;
  const b = buf(dur);
  ajouter(b, bruit(dur, 94001, () => 180, (t) => 0.4 * (0.85 + 0.15 * Math.sin(t * 0.8))), 0);
  ajouter(b, osc(dur, (t) => 2900 + 30 * Math.sin(t * 0.6), () => 0.012), 0);
  ajouter(b, bande(dur, 94002, () => 1200, 0.5, () => 0.05), 0);
  return boucle(b, 0.3);
}
/** Décollage (8 s) : montée en puissance, grondement, puis éloignement. */
function decollage() {
  const dur = 8;
  const b = bruit(dur, 95001, (t) => 160 + 500 * lisse(t / 3), (t) => lisse(t / 2.2) * (1 - 0.65 * lisse((t - 4.5) / 3.5)) * 0.6);
  ajouter(b, osc(dur, (t) => 1800 + 1400 * lisse(t / 3.5), (t) => lisse(t / 2) * (1 - lisse((t - 4) / 4)) * 0.03), 0);
  ajouter(b, bande(dur, 95002, (t) => 700 + 600 * lisse(t / 3), 0.6, (t) => lisse(t / 2.5) * (1 - lisse((t - 5) / 3)) * 0.18), 0);
  return fondu(b, 0.01, 0.6);
}
/** Bip de portique : deux bips purs, brefs. */
function bip() {
  const b = buf(0.6);
  for (const t0 of [0, 0.2]) ajouter(b, osc(0.13, () => 1960, (t) => att(t, 0.004) * lisse((0.13 - t) / 0.01) * 0.5), t0);
  return fondu(humide(b, 0.4, 0.3), 0.002, 0.05);
}
/** « Clac » d'extinction : un relais grave et sec, puis un « boum » sourd réverbéré (salle immense). */
function clac() {
  const b = buf(0.5);
  ajouter(b, bande(0.06, 96001, () => 1400, 1.4, (t) => expo(t, 0.01)), 0);
  ajouter(b, osc(0.45, (t) => 70 - 25 * t, (t) => att(t, 0.003) * expo(t, 0.12) * 0.9), 0.005);
  return fondu(humide(b, 0.9, 1.6, 0.88), 0.002, 0.3);
}
/** Rallumage : claquement de relais + bourdon de néons qui s'installe (1,8 s). */
function rallume() {
  const dur = 1.8;
  const b = buf(dur);
  ajouter(b, bande(0.05, 97001, () => 2000, 1.6, (t) => expo(t, 0.008)), 0);
  for (const t0 of [0.03, 0.09, 0.16]) ajouter(b, bande(0.04, 97002 + Math.round(t0 * 100), () => 3200, 2, (t) => expo(t, 0.006) * 0.6), t0);
  ajouter(b, osc(dur, () => 100, (t) => lisse((t - 0.1) / 0.3) * lisse((dur - t) / 0.5) * 0.18), 0);
  ajouter(b, osc(dur, () => 200, (t) => lisse((t - 0.1) / 0.3) * lisse((dur - t) / 0.5) * 0.08), 0);
  return fondu(humide(b, 0.6, 0.8), 0.002, 0.2);
}
/** Sanglot très doux : trois petites inspirations saccadées (souffle filtré, aucune voix), 1,8 s. */
function sanglot() {
  const b = buf(1.8);
  for (const [t0, d] of [[0, 0.18], [0.24, 0.15], [0.45, 0.22], [1.0, 0.5]] as Array<[number, number]>) {
    ajouter(b, bande(d, 98001 + Math.round(t0 * 100), (t) => 1100 + 500 * (t / d), 0.9, (t) => lisse(t / (d * 0.3)) * lisse((d - t) / (d * 0.5)) * (t0 > 0.9 ? 0.25 : 0.4)), t0);
  }
  return fondu(humide(b, 0.4, 0.5), 0.003, 0.1);
}
/** Pas sur le carrelage (deux variantes) : talon puis semelle, résonance de hall. */
function pas(v: number) {
  const b = buf(0.5);
  ajouter(b, bande(0.05, 99001 + v, () => 1300 + 300 * v, 1.2, (t) => expo(t, 0.01) * 0.9), 0);
  ajouter(b, bande(0.07, 99011 + v, () => 600, 1, (t) => expo(t, 0.02) * 0.5), 0.05);
  return fondu(humide(b, 0.5, 0.6), 0.002, 0.15);
}
/** Vibration de téléphone : deux salves de bourdonnement (moteur ~170 Hz). */
function vibre() {
  const b = buf(1.4);
  for (const t0 of [0, 0.6]) ajouter(b, osc(0.42, () => 172, (t) => lisse(t / 0.02) * lisse((0.42 - t) / 0.03) * (0.7 + 0.3 * Math.sin(TAU * 31 * t)) * 0.6), t0);
  for (const t0 of [0, 0.6]) ajouter(b, bande(0.42, 99101 + Math.round(t0 * 10), () => 520, 2, (t) => lisse(t / 0.02) * lisse((0.42 - t) / 0.03) * 0.15), t0);
  return fondu(b, 0.003, 0.05);
}

export function genererAeroport(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("hall", hall());
  w("carillon", carillon());
  w("gresille", gresille());
  w("roulettes", roulettes());
  w("reacteur", reacteur());
  w("decollage", decollage());
  w("bip", bip());
  w("clac", clac());
  w("rallume", rallume());
  w("sanglot", sanglot());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("vibre", vibre());
  ecrireManifeste(dir);
}
