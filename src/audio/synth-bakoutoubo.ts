/**
 * Bruitages du Short humoristique « Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi » : 100 % synthétisés (déterministes, aucun échantillon
 * externe, AUCUNE voix — ni enregistrée ni imitée —, aucune imitation d'un morceau ou d'un son existant) : uniquement des bruitages cartoon courts.
 * Générés par `npx tsx scripts/gen-sfx-bakoutoubo.ts` dans video/public/sfx/bakoutoubo/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, sat, ecrireSfx, ecrireManifeste } from "./synth-numbers";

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
const whoosh = (dur: number, seed: number, h = 3000) => fondu(bande(dur, seed, (t) => 450 + h * Math.sin(Math.PI * Math.min(1, t / dur) * 0.9), 1.1, (t) => att(t, 0.14 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9), 0.004, 0.08);
const note = (f: number, dur: number, vol = 0.4, d = 2.2) => osc(dur, () => f, (t) => att(t, 0.004) * (t < dur - 0.04 ? 1 : expo(t - (dur - 0.04), 0.01)) * vol, carre(d));

/** « Fwip » : 27 têtes (ou toute une salle) qui pivotent en même temps. */
function fwip() {
  const b = whoosh(0.28, 92001, 4200);
  ajouter(b, eclat(0.03, 92003, 2600, 1.5, 0.006), 0.2, 0.5);
  return b;
}
/** Tout le monde lève la main / se lève d'un bloc : souffle montant + coup sourd. */
function bloc() {
  const b = buf(0.6);
  ajouter(b, whoosh(0.3, 92011, 2600), 0, 0.8);
  ajouter(b, coup(0.3, 140, 62, 0.03, 0.07, 0.9), 0.2);
  ajouter(b, eclat(0.06, 92013, 1300, 1.2, 0.016), 0.2, 0.5);
  return fondu(salle(b, 0.1, 0.7, 0.15), 0.003, 0.08);
}
/** Petit « couic » du hamster (jouet qui couine, pas une voix). */
function couic() {
  const b = osc(0.16, (t) => 1500 + 1300 * lisse(t / 0.05) - 500 * lisse((t - 0.08) / 0.08), (t) => att(t, 0.004) * expo(t, 0.06) * 0.7);
  ajouter(b, osc(0.16, (t) => 3000 + 2600 * lisse(t / 0.05), (t) => att(t, 0.004) * expo(t, 0.04) * 0.2), 0);
  return fondu(b, 0.002, 0.03);
}
/** « Ding » de la cloche d'école (un seul coup clair). */
function cloche() {
  return fondu(salle(cl(1568, 1.1, [[1, 0.6, 0.3], [2.0, 0.3, 0.2], [2.76, 0.2, 0.12], [5.4, 0.08, 0.06]], 0.5), 0.12, 0.8, 0.3), 0.001, 0.2);
}
/** Sifflet du coach (court). */
function sifflet() {
  const dur = 0.42;
  const e = (t: number) => att(t, 0.015) * (t < 0.33 ? 1 : expo(t - 0.33, 0.025));
  const b = osc(dur, (t) => 2900 + 120 * Math.sin(TAU * 36 * t), (t) => e(t) * 0.55);
  ajouter(b, bande(dur, 92021, () => 3500, 2, (t) => e(t) * 0.15), 0);
  return fondu(b, 0.004, 0.05);
}
/** Neuf corps qui tombent en pompes : « poum » mat sur le tapis. */
function poum() {
  const b = coup(0.4, 120, 48, 0.04, 0.1, 1.0);
  ajouter(b, bruit(0.25, 92031, (t) => 700 * expo(t, 0.08) + 100, (t) => att(t, 0.003) * expo(t, 0.07) * 0.6), 0);
  return fondu(salle(b, 0.12, 0.72, 0.2), 0.002, 0.1);
}
/** Reflet sur le chrome : « ting » métallique brillant. */
function ting() {
  return fondu(salle(cl(2637, 0.9, [[1, 0.5, 0.25], [2.4, 0.3, 0.18], [3.9, 0.2, 0.1], [6.1, 0.1, 0.05]], 0.5), 0.15, 0.82, 0.3), 0.001, 0.2);
}
/** Bip du lecteur de codes-barres. */
function bip() {
  return fondu(note(1320, 0.11, 0.4), 0.002, 0.01);
}
/** Le badge collé sur le torse : « paf » sec + petit pop de l'autocollant. */
function paf() {
  const b = coup(0.2, 240, 110, 0.015, 0.035, 0.9);
  ajouter(b, eclat(0.07, 92041, 2200, 1.0, 0.014), 0, 0.9);
  ajouter(b, osc(0.12, (t) => 500 + 900 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.03) * 0.4), 0.05);
  return fondu(b, 0.001, 0.05);
}
/** L'imprimante de caisse sort le ticket. */
function ticket() {
  const dur = 0.85;
  const b = bande(dur, 92051, () => 2400, 3, (t) => att(t, 0.01) * (0.55 + 0.45 * Math.sign(Math.sin(TAU * 38 * t))) * (t < dur - 0.08 ? 1 : expo(t - (dur - 0.08), 0.02)) * 0.5);
  ajouter(b, osc(dur, () => 190, (t) => att(t, 0.01) * (t < dur - 0.08 ? 1 : expo(t - (dur - 0.08), 0.02)) * 0.12, carre(3)), 0);
  ajouter(b, eclat(0.04, 92053, 3600, 1.8, 0.008), dur - 0.06, 0.6);
  return fondu(b, 0.003, 0.03);
}
/** « Tching » de la caisse. */
function tching() {
  const b = buf(1.0);
  ajouter(b, coup(0.2, 150, 70, 0.03, 0.05, 0.6), 0);
  ajouter(b, cl(2093, 0.9, [[1, 0.55, 0.3], [1.5, 0.3, 0.24], [2.76, 0.18, 0.13]], 0.5), 0.03);
  return fondu(b, 0.001, 0.15);
}
/** Pas de course sur le marbre (un pas). */
function pas(v: number) {
  const b = coup(0.14, 170 + 25 * v, 80, 0.015, 0.03, 0.8);
  ajouter(b, eclat(0.05, 92061 + v, 1700 + 300 * v, 1.2, 0.012), 0, 0.6);
  return fondu(salle(b, 0.16, 0.8, 0.25), 0.001, 0.08);
}
/** Gravure qui s'allume sur la plaque de laiton : note grave de cloche, puis plus aiguë à chaque génération. */
function laiton(n: number) {
  const f = [392, 494, 587][n] ?? 392;
  return fondu(salle(cl(f, 1.0, [[1, 0.6, 0.35], [2.0, 0.35, 0.22], [3.0, 0.2, 0.14], [4.2, 0.1, 0.08]], 0.5), 0.18, 0.84, 0.35), 0.002, 0.2);
}
/** Petite fanfare pompeuse (trois notes de « cuivres » synthétiques) pour la galerie des maires. */
function fanfare() {
  const b = buf(1.3);
  const cuivre = (f: number, dur: number, vol: number) => {
    const x = buf(dur);
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      const e = att(t, 0.03) * (t < dur - 0.08 ? 1 : expo(t - (dur - 0.08), 0.03));
      let s = 0;
      for (let h = 1; h <= 6; h++) s += sin(f * h, t, h * 0.3) / h;
      x[i] = sat(s * 0.9, 1.6) * e * vol * (1 + 0.04 * Math.sin(TAU * 5.5 * t));
    }
    return x;
  };
  [[0, 262, 0.2], [0.2, 330, 0.2], [0.4, 392, 0.75]].forEach(([t0, f, d]) => {
    ajouter(b, cuivre(f, d, 0.4), t0);
    ajouter(b, cuivre(f * 1.5, d, 0.2), t0);
  });
  return fondu(salle(b, 0.2, 0.85, 0.4), 0.004, 0.25);
}
/** Les os du squelette : cliquetis de xylophone creux qui monte. */
function os() {
  const b = buf(0.9);
  const r = rng(92071);
  [0, 0.07, 0.13, 0.2, 0.26, 0.31, 0.42].forEach((t0, k) => ajouter(b, cl(700 + 130 * k + 60 * r(), 0.18, [[1, 0.6, 0.035], [2.9, 0.3, 0.02], [5.2, 0.15, 0.012]], 0.5), t0));
  return fondu(b, 0.001, 0.08);
}
/** La fausse moustache tombe : sifflement descendant puis « plop ». */
function plop() {
  const b = buf(0.65);
  ajouter(b, osc(0.4, (t) => 1500 - 1050 * lisse(t / 0.38), (t) => att(t, 0.01) * (1 - lisse((t - 0.3) / 0.1)) * 0.35), 0);
  ajouter(b, osc(0.16, (t) => 180 + 500 * expo(t, 0.015), (t) => att(t, 0.0008) * expo(t, 0.04) * 0.9), 0.42);
  return fondu(b, 0.004, 0.04);
}
/** Le billet glisse sur le comptoir. */
function glisse() {
  return fondu(bande(0.26, 92081, (t) => 2600 + 2200 * lisse(t / 0.2), 0.9, (t) => att(t, 0.03) * expo(t, 0.09) * 0.8), 0.004, 0.05);
}
/** Les ampoules de l'affiche s'allument : « clac » de disjoncteur + grésillement bref. */
function affiche() {
  const b = buf(0.9);
  ajouter(b, coup(0.2, 200, 70, 0.02, 0.05, 0.8), 0);
  ajouter(b, eclat(0.04, 92091, 3200, 1.6, 0.008), 0, 0.6);
  ajouter(b, osc(0.8, () => 100, (t) => att(t, 0.02) * expo(t, 0.3) * 0.2, carre(5)), 0.02);
  ajouter(b, cl(1047, 0.8, [[1, 0.4, 0.3], [1.5, 0.3, 0.25], [2, 0.2, 0.18]], 0.35), 0.05);
  return fondu(b, 0.001, 0.2);
}
/** Carillon d'annonce d'aéroport : deux notes douces (original, aucun jingle existant). */
function carillon() {
  const b = buf(1.5);
  [[0, 659], [0.32, 523]].forEach(([t0, f]) => ajouter(b, cl(f, 1.1, [[1, 0.6, 0.4], [2, 0.25, 0.25], [3, 0.1, 0.15]], 0.45), t0));
  return fondu(salle(b, 0.2, 0.86, 0.4), 0.004, 0.3);
}
/** Palettes du tableau des départs qui tournent : rafale de petits claquements. */
function palettes(dur = 1.4) {
  const b = buf(dur);
  const r = rng(92101);
  for (let t0 = 0; t0 < dur - 0.06; t0 += 0.018 + 0.016 * r()) {
    const v = 0.25 + 0.5 * r();
    ajouter(b, eclat(0.03, 92103 + Math.round(t0 * 1000), 2300 + 2500 * r(), 2.2, 0.004), t0, v * (1 - 0.6 * lisse((t0 - dur * 0.6) / (dur * 0.4))));
  }
  return fondu(b, 0.003, 0.1);
}
/** « STOP ! » : déflagration cartoon (coup grave, souffle, queue). */
function boum() {
  const b = buf(1.8);
  ajouter(b, coup(1.1, 110, 30, 0.09, 0.32, 1.0), 0);
  ajouter(b, bruit(1.4, 92111, (t) => 1500 * expo(t, 0.3) + 110, (t) => att(t, 0.004) * expo(t, 0.33) * 0.7), 0);
  ajouter(b, bande(1.2, 92113, (t) => 2600 - 1800 * lisse(t / 0.9), 0.8, (t) => att(t, 0.05) * expo(t, 0.35) * 0.35), 0.03);
  return fondu(salle(b, 0.22, 0.86, 0.5), 0.002, 0.3);
}
/** Une valise retombe dans le silence : « clac » isolé. */
function clac() {
  const b = coup(0.2, 230, 95, 0.02, 0.04, 0.9);
  ajouter(b, eclat(0.06, 92121, 1500, 1.1, 0.016), 0, 0.8);
  ajouter(b, coup(0.12, 200, 90, 0.02, 0.03, 0.4), 0.17);
  return fondu(salle(b, 0.25, 0.86, 0.5), 0.001, 0.2);
}
/** Signal de cabine : « ding » doux. */
function ding() {
  return fondu(salle(cl(784, 1.2, [[1, 0.6, 0.45], [2, 0.2, 0.3], [3, 0.08, 0.2]], 0.5), 0.15, 0.84, 0.3), 0.004, 0.3);
}
/** Cotillon : pop, pluie de papier, quelques clochettes. */
function cotillon() {
  const b = buf(1.2);
  ajouter(b, osc(0.16, (t) => 260 + 900 * expo(t, 0.015), (t) => att(t, 0.0008) * expo(t, 0.035) * 0.9), 0);
  ajouter(b, bande(1.0, 92131, (t) => 5200 - 1800 * lisse(t / 0.8), 0.9, (t) => att(t, 0.01) * expo(t, 0.3) * 0.5), 0.01);
  const r = rng(92133);
  for (let k = 0; k < 10; k++) ajouter(b, cl(2400 + 2600 * r(), 0.2, [[1, 0.5, 0.04]], 0.16), 0.05 + 0.7 * r());
  return fondu(b, 0.001, 0.1);
}
/** Applaudissements d'une cabine (claquements de bruit filtré, aucune voix). */
function applaudissements(dur = 2.6) {
  const b = buf(dur);
  const r = rng(92141);
  for (let k = 0; k < 150; k++) {
    const t0 = r() * (dur - 0.08);
    const env = att(t0, 0.25) * (1 - lisse((t0 - dur * 0.7) / (dur * 0.3)));
    ajouter(b, eclat(0.05, 92143 + k, 1100 + 1500 * r(), 1.1, 0.008 + 0.006 * r()), t0, (0.25 + 0.5 * r()) * env);
  }
  return fondu(salle(b, 0.12, 0.7, 0.2), 0.01, 0.3);
}
/** Le haut-de-forme se pose : « pof » feutré. */
function pof() {
  const b = coup(0.22, 150, 70, 0.03, 0.05, 0.8);
  ajouter(b, bruit(0.12, 92151, () => 1000, (t) => att(t, 0.004) * expo(t, 0.03) * 0.5), 0);
  return fondu(b, 0.002, 0.05);
}
/** Ronronnement de cabine (boucle de 4 s). */
function cabine() {
  const dur = 4;
  const b = bruit(dur, 92161, () => 260, () => 0.6);
  ajouter(b, osc(dur, () => 82.5, () => 0.18), 0);
  ajouter(b, osc(dur, () => 165.25, () => 0.07), 0);
  // boucle : fondu enchaîné de la fin vers le début
  const n = Math.round(0.4 * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n);
}

export function genererBakoutoubo(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("fwip", fwip());
  w("bloc", bloc());
  w("couic", couic());
  w("cloche", cloche());
  w("sifflet", sifflet());
  w("poum", poum());
  w("ting", ting());
  w("bip", bip());
  w("paf", paf());
  w("ticket", ticket());
  w("tching", tching());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("laiton-1", laiton(0));
  w("laiton-2", laiton(1));
  w("laiton-3", laiton(2));
  w("fanfare", fanfare());
  w("os", os());
  w("plop", plop());
  w("glisse", glisse());
  w("affiche", affiche());
  w("carillon", carillon());
  w("palettes", palettes());
  w("boum", boum());
  w("clac", clac());
  w("ding", ding());
  w("cotillon", cotillon());
  w("applaudissements", applaudissements());
  w("pof", pof());
  w("whoosh", whoosh(0.5, 92171));
  w("cabine", cabine());
  ecrireManifeste(dir);
}
