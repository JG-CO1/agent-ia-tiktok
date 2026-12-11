/**
 * Bruitages du conte « Règle n°8 de la ville : chaque regret devient un nuage » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix,
 * aucune imitation d'un morceau ou d'un son existant). Pluie d'OBJETS (pain qui rebondit, lettres, bonbons, petits objets sur la toile des parapluies),
 * parapluie qui s'ouvre, pas sur pavés mouillés, course, grondement sourd très grave du nuage noir, vent, rivière, porte de bois et « toc », bocaux qui
 * tintent, fissures et carillon montant de l'éclat en soleil.
 * Générés par `npx tsx scripts/gen-sfx-nuages.ts` dans video/public/sfx/nuages/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, sat, ecrireSfx, pasPierre, cloche, PARTIELS_CHAUDE, passeBas, periodique, filtreBande, vent } from "./synth-numbers";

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
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);

/** Pain (brûlé, dur) qui rebondit sur la toque : « bonk » mat et sec. */
function pain() {
  const b = buf(0.32);
  ajouter(b, coup(0.25, 300, 140, 0.02, 0.05, 0.9), 0);
  ajouter(b, eclat(0.08, 93001, 900, 1.1, 0.018), 0, 0.6);
  ajouter(b, eclat(0.05, 93002, 2400, 1.6, 0.008), 0.002, 0.25);
  return fondu(b, 0.001, 0.05);
}
/** Petit objet qui tombe sur la toile tendue d'un parapluie : « poc » sourd de tissu. */
function toile(g: number) {
  const b = buf(0.26);
  ajouter(b, coup(0.2, 210 + 30 * g, 120 + 15 * g, 0.015, 0.04, 0.8), 0);
  ajouter(b, eclat(0.07, 93010 + g, 650 + 120 * g, 0.9, 0.015), 0, 0.5);
  return fondu(b, 0.001, 0.04);
}
/** Lettre / papier qui se pose : frôlement léger. */
function papier(g: number) {
  const b = bande(0.22, 93020 + g, (t) => 3800 - 1600 * t, 0.9, (t) => att(t, 0.01) * expo(t, 0.05) * 0.5);
  ajouter(b, eclat(0.03, 93030 + g, 5200, 2, 0.006), 0.005, 0.2);
  return fondu(b, 0.002, 0.04);
}
/** Bonbon emballé qui rebondit : petit « tic » plastique. */
function bonbon(g: number) {
  const b = buf(0.14);
  ajouter(b, osc(0.12, () => 2300 + 400 * g, (t) => att(t, 0.0005) * expo(t, 0.012) * 0.6), 0);
  ajouter(b, eclat(0.04, 93040 + g, 4200, 2, 0.006), 0, 0.4);
  ajouter(b, osc(0.08, () => 2700 + 300 * g, (t) => att(t, 0.0005) * expo(t, 0.008) * 0.3), 0.055);
  return fondu(b, 0.0005, 0.03);
}
/** Le parapluie qui s'ouvre : glissement des baleines puis « flap » de la toile qui se tend. */
function parapluie() {
  const b = buf(0.62);
  ajouter(b, bande(0.3, 93050, (t) => 900 + 2600 * t, 1.2, (t) => att(t, 0.05) * 0.4), 0);
  ajouter(b, eclat(0.03, 93051, 3200, 2, 0.004), 0.06, 0.25);
  ajouter(b, coup(0.25, 160, 85, 0.02, 0.06, 0.8), 0.3);
  ajouter(b, bande(0.2, 93052, () => 700, 0.7, (t) => att(t, 0.003) * expo(t, 0.04) * 0.9), 0.3);
  return fondu(salle(b, 0.06, 0.6, 0.12), 0.002, 0.06);
}
/** Pas sur pavés mouillés : talon + éclaboussure. */
function pasMouille(g: number) {
  const b = pasPierre(g);
  const x = new Float32Array(b.length);
  x.set(b);
  ajouter(x, bande(0.18, 93060 + g, (t) => 2600 - 1800 * t, 1.0, (t) => att(t, 0.004) * expo(t, 0.05) * 0.55), 0.01);
  return fondu(x, 0.0005, 0.05);
}
/** Grondement sourd très grave (le nuage noir) : 38-55 Hz, souffle grave, lent gonflement. */
function grondement() {
  const dur = 3.4;
  const b = buf(dur);
  const n = bruit(dur, 93070, () => 140, (t) => lisse(t / 0.6) * lisse((dur - t) / 1.6) * 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / 0.5) * lisse((dur - t) / 1.8);
    const roule = 0.65 + 0.35 * Math.sin(TAU * 2.3 * t) * Math.sin(TAU * 0.7 * t + 1);
    b[i] = (sin(41, t) + 0.6 * sin(55, t, 1) + 0.3 * sin(82, t, 2)) * e * roule * 0.7 + n[i] * roule;
  }
  return fondu(b, 0.02, 0.4);
}
/** Averse d'objets (boucle de 6 s) : tapis serré de petits impacts, très doux. */
function averse() {
  const dur = 6;
  const b = buf(dur);
  const r = rng(93080);
  for (let k = 0; k < 260; k++) {
    const t0 = r() * (dur - 0.3); // (aucun impact à cheval sur la fin : la boucle reste propre)
    const v = 0.15 + 0.35 * r();
    const kind = r();
    const s = kind < 0.4 ? toile(Math.floor(r() * 4)) : kind < 0.7 ? papier(Math.floor(r() * 4)) : bonbon(Math.floor(r() * 4));
    ajouter(b, s, t0, v);
  }
  return periodique(b, (x) => passeBas(x, () => 6000));
}
/** Rivière (boucle de 6 s) : eau qui court sous le pont. */
function riviere() {
  const dur = 6;
  const n = Math.round(dur * SR);
  const r = rng(93090);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const lo = periodique(b, (x) => filtreBande(x, 520, 0.7));
  const hi = periodique(b, (x) => filtreBande(x, 1900, 1.4));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = lo[i] * 0.7 + hi[i] * 0.35 * (0.6 + 0.4 * Math.sin(TAU * (7 / dur) * t) * Math.sin(TAU * (3 / dur) * t + 1));
  }
  return out;
}
/** Porte de bois qui s'ouvre : grincement doux + souffle. */
function porte() {
  const b = buf(1.2);
  ajouter(b, osc(0.9, (t) => 180 + 70 * Math.sin(TAU * 1.3 * t) + 40 * Math.sin(TAU * 7 * t), (t) => att(t, 0.08) * lisse((0.9 - t) / 0.4) * 0.35, (ph) => sat(Math.sin(ph) + 0.4 * Math.sin(3 * ph), 2)), 0);
  ajouter(b, bande(1.0, 93100, () => 600, 0.6, (t) => att(t, 0.2) * lisse((1.0 - t) / 0.5) * 0.4), 0.05);
  return fondu(salle(b, 0.12, 0.7, 0.25), 0.005, 0.2);
}
/** « Toc » : un coup de phalanges sur le bois. */
function toc(g: number) {
  const b = buf(0.25);
  ajouter(b, coup(0.2, 420 - 20 * g, 190, 0.008, 0.035, 0.9), 0);
  ajouter(b, eclat(0.05, 93110 + g, 1300, 1.4, 0.01), 0, 0.5);
  return fondu(salle(b, 0.08, 0.5, 0.1), 0.0005, 0.04);
}
/** Bocal de verre qui tinte (posé sur l'étagère). */
function bocal(g: number) {
  const f = [1320, 1480, 1175][g % 3];
  const b = cloche(f, 1.0, [[1, 1, 1], [2.32, 0.5, 0.5], [3.9, 0.3, 0.3], [5.6, 0.15, 0.2]], 0.35, { frappe: 0.3, brillance: 6000 });
  return fondu(b, 0.001, 0.2);
}
/** Fissures lumineuses : craquements secs qui s'accélèrent (avant l'éclat). */
function fissures() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(93120);
  for (let k = 0; k < 30; k++) {
    const u = k / 30;
    const t0 = dur * (1 - (1 - u) ** 1.6) * 0.95;
    ajouter(b, eclat(0.04, 93130 + k, 1800 + 2400 * r(), 1.6, 0.006 + 0.004 * r()), t0, 0.25 + 0.5 * u);
  }
  return fondu(b, 0.002, 0.05);
}
/** L'éclat en soleil : souffle d'ouverture + carillon montant (arpège majeur) + scintillement. */
function eclatSoleil() {
  const dur = 4.2;
  const b = buf(dur);
  ajouter(b, bande(1.2, 93140, (t) => 400 + 3000 * t, 0.9, (t) => att(t, 0.03) * expo(t, 0.35) * 0.7), 0);
  const notes = [72, 76, 79, 84, 88, 91];
  notes.forEach((m, i) => {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    ajouter(b, cloche(f, 2.6, PARTIELS_CHAUDE, 0.9, { frappe: 0.2, brillance: 4000 }), 0.08 + i * 0.11, 0.55 - i * 0.04);
  });
  const r = rng(93150);
  for (let k = 0; k < 50; k++) ajouter(b, osc(0.25, () => 3500 + r() * 3500, (t) => att(t, 0.002) * expo(t, 0.05) * 0.12), 0.4 + r() * 2.8);
  return fondu(salle(b, 0.35, 0.86, 1.2), 0.002, 0.8);
}
/** Petit scintillement (apparition de la plaque « RÈGLE N°9 »). */
function scintille() {
  const b = buf(0.9);
  [88, 91, 96].forEach((m, i) => ajouter(b, cloche(440 * Math.pow(2, (m - 69) / 12), 0.7, PARTIELS_CHAUDE, 0.3, { frappe: 0.2 }), i * 0.07, 0.35));
  return fondu(salle(b, 0.25, 0.8, 0.5), 0.002, 0.3);
}

export function genererNuages(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("pain", pain());
  for (let g = 0; g < 3; g++) w(`toile-${g}`, toile(g));
  w("papier", papier(0));
  w("bonbon", bonbon(0));
  w("parapluie", parapluie());
  w("pas-a", pasMouille(0));
  w("pas-b", pasMouille(1));
  w("grondement", grondement());
  w("averse", averse());
  w("vent", vent(8, 93160, 420));
  w("riviere", riviere());
  w("porte", porte());
  w("toc", toc(0));
  w("bocal", bocal(0));
  w("bocal-b", bocal(1));
  w("fissures", fissures());
  w("eclat", eclatSoleil());
  w("scintille", scintille());
}
