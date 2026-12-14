/**
 * Bruitages du conte « Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb » : 100 % synthétisés (déterministes, aucun
 * échantillon externe, AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant).
 * CLONK des chaussures de plomb (deux variantes) et de la fonte (plus grave, plus lourd, résonance métallique), cloche de l'horloge (bronze),
 * oiseaux (boucle), rires d'enfants (voyelles synthétiques hachées, sans mots), accordéon de la fête (boucle, motif original en valse),
 * « fwip » d'envol avec scintillement, vent d'altitude (boucle), BONG des sabots de fonte posés sur les pavés, envol de la mère (souffle
 * puissant et scintillement fort), rumeur de la fête (boucle), scintillement.
 * Générés par `npx tsx scripts/gen-sfx-plomb.ts` dans video/public/sfx/plomb/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, sat, ecrireSfx, murmure, vent, periodique, passeBas, filtreBande, cloche as clocheN, PARTIELS_BRONZE, mf } from "./synth-numbers";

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

/** CLONK d'une chaussure de plomb sur les pavés : choc sourd + résonance métallique courte (partiels inharmoniques) + petit grain. */
function clonk(g: number) {
  const dur = 0.5;
  const b = buf(dur);
  const f0 = 205 + 30 * g;
  // le choc (corps grave)
  ajouter(b, osc(0.3, (t) => 82 + 18 * g + 90 * expo(t, 0.012), (t) => att(t, 0.001) * expo(t, 0.045) * 0.9), 0);
  // la résonance du métal (plomb : mat, court)
  for (const [r, a, tau] of [[1, 0.5, 0.07], [2.76, 0.28, 0.05], [5.4, 0.12, 0.03], [8.93, 0.05, 0.02]] as Array<[number, number, number]>)
    ajouter(b, osc(0.4, () => f0 * r, (t) => att(t, 0.0008) * expo(t, tau) * a), 0.002);
  // contact pierre
  ajouter(b, bande(0.12, 97010 + g, () => 1800 + 300 * g, 1.2, (t) => att(t, 0.0005) * expo(t, 0.01) * 0.6), 0);
  return fondu(salle(b, 0.12, 0.6, 0.15), 0.0005, 0.08);
}
/** CLONK de la fonte : plus grave, plus lourd, la résonance d'une enclume étouffée et le pavé qui tremble. */
function clonkFonte() {
  const dur = 0.8;
  const b = buf(dur);
  ajouter(b, osc(0.5, (t) => 58 + 70 * expo(t, 0.015), (t) => att(t, 0.001) * expo(t, 0.09) * 1.0, (ph) => sat(Math.sin(ph), 1.5)), 0);
  for (const [r, a, tau] of [[1, 0.45, 0.16], [2.32, 0.3, 0.11], [3.9, 0.16, 0.07], [6.1, 0.08, 0.04]] as Array<[number, number, number]>)
    ajouter(b, osc(0.7, () => 132 * r, (t) => att(t, 0.001) * expo(t, tau) * a), 0.003);
  ajouter(b, bande(0.2, 97020, () => 900, 1.0, (t) => att(t, 0.0005) * expo(t, 0.018) * 0.7), 0);
  ajouter(b, bruit(0.5, 97021, () => 160, (t) => att(t, 0.004) * expo(t, 0.12) * 0.6), 0);
  return fondu(salle(b, 0.16, 0.66, 0.25), 0.0005, 0.12);
}
/** Cloche de l'horloge : deux coups de bronze clairs (do-sol), assez longs, sur la place. */
function clocheTour() {
  const a = clocheN(392, 3.4, PARTIELS_BRONZE, 1.3, { frappe: 0.35, battement: 0.002, brillance: 2600 });
  const b = clocheN(523.3, 3.0, PARTIELS_BRONZE, 1.2, { frappe: 0.35, battement: 0.002, brillance: 2600 });
  const out = buf(4.4);
  ajouter(out, a, 0, 0.9);
  ajouter(out, b, 0.75, 0.75);
  return fondu(salle(passeBas(out, () => 6200), 0.22, 0.82, 1.0), 0.001, 0.6);
}
/** Oiseaux (boucle de 8 s) : pépiements aigus en courtes phrases, deux ou trois oiseaux, et quelques battements d'ailes. */
function oiseaux() {
  const dur = 8;
  const b = buf(dur);
  const r = rng(97030);
  for (let v = 0; v < 3; v++) {
    let t0 = r() * 1.2;
    while (t0 < dur - 0.6) {
      const n = 2 + Math.floor(r() * 4);
      const base = 2600 + v * 700 + r() * 500;
      for (let k = 0; k < n; k++) {
        const l = 0.05 + r() * 0.06;
        const mont = (r() - 0.3) * 0.5;
        ajouter(b, osc(l, (t) => base * (1 + mont * (t / l)) * (1 + 0.04 * Math.sin(TAU * 60 * t)), (t) => att(t, 0.004) * lisse((l - t) / 0.02) * (0.16 - 0.03 * v)), t0 + k * (l + 0.03));
      }
      t0 += 0.7 + r() * 1.6;
    }
  }
  for (let k = 0; k < 3; k++) {
    const t0 = 1 + k * 2.6 + r() * 0.5;
    for (let j = 0; j < 5; j++) ajouter(b, bande(0.06, 97040 + k * 10 + j, () => 900, 0.9, (t) => att(t, 0.005) * expo(t, 0.02) * 0.1), t0 + j * 0.09);
  }
  const x = new Float32Array(b.length);
  const rv = reverbe(b, 0.6, 0.5);
  for (let i = 0; i < b.length; i++) x[i] = b[i] * 0.75 + rv[i] * 0.25;
  return periodique(x, (y) => passeBas(y, () => 8000));
}
/** Rires d'enfants (≈ 1,6 s) : « ha-ha-ha » de voyelles synthétiques hachées, hauteur qui descend, deux ou trois voix, sans mots. */
function rires(g: number) {
  const dur = 1.7;
  const b = buf(dur);
  const r = rng(97050 + g * 7);
  const voixN = 2 + (g % 2);
  for (let v = 0; v < voixN; v++) {
    const f0 = 360 + 90 * v + 40 * g + r() * 40;
    const n = 5 + Math.floor(r() * 3);
    const per = 0.13 + r() * 0.04;
    const d0 = v * 0.11 + r() * 0.08;
    for (let k = 0; k < n; k++) {
      const l = per * 0.7;
      const f = f0 * (1.12 - 0.035 * k);
      const s = osc(l, (t) => f * (1 + 0.05 * Math.sin((Math.PI * t) / l)), (t) => att(t, 0.012) * lisse((l - t) / 0.03) * (0.55 - 0.04 * k), (ph) => sat(Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.35 * Math.sin(3 * ph), 1.4));
      const a = filtreBande(s, 950 + 120 * v, 3);
      const c = filtreBande(s, 2500, 4);
      for (let i = 0; i < a.length; i++) a[i] = a[i] + 0.45 * c[i];
      // souffle du « h »
      ajouter(b, bande(0.04, 97060 + v * 13 + k, () => 1600, 1.0, (t) => att(t, 0.005) * expo(t, 0.012) * 0.12), d0 + k * per - 0.02);
      ajouter(b, a, d0 + k * per);
    }
  }
  return fondu(salle(b, 0.14, 0.6, 0.2), 0.005, 0.15);
}
/** Accordéon (boucle de 7,5 s, valse à 3 temps, 96 noires/min, motif ORIGINAL) : anche double légèrement désaccordée, basse et accords. */
function accordeon() {
  const temps = 60 / 96;
  const mesures = 4;
  const dur = temps * 3 * mesures; // 7,5 s
  const b = buf(dur);
  const reed = (m: number, l: number, vol: number) => {
    const f = mf(m);
    const e = (t: number) => att(t, 0.03) * lisse((l - t) / 0.05) * vol * (0.85 + 0.15 * Math.sin(TAU * 5.2 * t));
    const forme = (ph: number) => sat(Math.sin(ph) + 0.55 * Math.sin(2 * ph) + 0.4 * Math.sin(3 * ph) + 0.2 * Math.sin(5 * ph), 1.2);
    const s = osc(l, () => f, e, forme);
    const s2 = osc(l, () => f * 1.004, e, forme);
    for (let i = 0; i < s.length; i++) s[i] = (s[i] + s2[i]) * 0.5;
    return s;
  };
  // basses et accords (do, fa, sol, do) ; mélodie en tierces qui tourne
  const BASSES = [48, 53, 55, 48];
  const ACC = [[64, 67, 72], [65, 69, 72], [62, 67, 71], [64, 67, 72]];
  const MEL = [[76, 79, 76], [77, 81, 77], [74, 79, 77], [76, 72, 0]];
  for (let k = 0; k < mesures; k++) {
    const t0 = k * 3 * temps;
    ajouter(b, reed(BASSES[k], temps * 0.8, 0.5), t0);
    for (const n of ACC[k]) {
      ajouter(b, reed(n, temps * 0.45, 0.16), t0 + temps);
      ajouter(b, reed(n, temps * 0.45, 0.14), t0 + 2 * temps);
    }
    MEL[k].forEach((n, j) => {
      if (n > 0) {
        ajouter(b, reed(n, temps * 0.9, 0.24), t0 + j * temps);
        ajouter(b, reed(n - 4, temps * 0.9, 0.1), t0 + j * temps);
      }
    });
  }
  return periodique(b, (y) => passeBas(y, () => 4200));
}
/** « Fwip » d'envol : souffle qui monte vite + petit scintillement doré. */
function fwip() {
  const dur = 1.1;
  const b = buf(dur);
  ajouter(b, bande(0.45, 97070, (t) => 500 * Math.pow(8, t / 0.45), 1.4, (t) => lisse(t / 0.08) * lisse((0.45 - t) / 0.25) * 0.7), 0);
  const r = rng(97071);
  const notes = [1568, 1760, 2093, 2349.3, 2637, 3136];
  for (let k = 0; k < 8; k++) {
    const t0 = 0.12 + k * 0.05 + r() * 0.02;
    const f = notes[Math.min(notes.length - 1, Math.floor((k / 8) * notes.length))];
    ajouter(b, osc(0.45, () => f, (t) => att(t, 0.002) * expo(t, 0.1) * 0.1), t0);
  }
  return fondu(salle(b, 0.2, 0.7, 0.4), 0.003, 0.2);
}
/** Vent d'altitude (boucle de 8 s) : plus aigu et plus sifflant que le vent de la place. */
function ventHaut() {
  const v = vent(8, 97080, 620);
  const n = v.length;
  const r = rng(97081);
  const w = new Float32Array(n);
  for (let i = 0; i < n; i++) w[i] = r() * 2 - 1;
  const sif = periodique(w, (t3) => filtreBande(t3, 1900, 9));
  const f1 = Math.round(0.375 * 8) / 8;
  for (let i = 0; i < n; i++) v[i] += sif[i] * 0.12 * (0.5 + 0.5 * Math.sin(TAU * f1 * (i / SR)));
  return v;
}
/** BONG des sabots de fonte posés sur les pavés : deux coups lourds et résonnants (fonte creuse), le second un peu après. */
function bong() {
  const dur = 2.6;
  const b = buf(dur);
  const coup = (f: number, g: number) => {
    const c = buf(2.2);
    for (const [r, a, tau] of [[1, 1, 0.9], [2.0, 0.4, 0.6], [2.71, 0.3, 0.45], [4.13, 0.14, 0.25], [5.9, 0.06, 0.15]] as Array<[number, number, number]>)
      ajouter(c, osc(2.2, () => f * r, (t) => att(t, 0.001) * expo(t, tau) * a), 0);
    ajouter(c, osc(0.4, (t) => 50 + 60 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.08) * 0.9), 0);
    ajouter(c, bande(0.15, 97090 + g, () => 700, 1.0, (t) => att(t, 0.0005) * expo(t, 0.015) * 0.5), 0);
    return c;
  };
  ajouter(b, coup(98, 0), 0, 0.9);
  ajouter(b, coup(92.5, 1), 0.2, 0.75);
  return fondu(salle(b, 0.25, 0.8, 0.8), 0.0005, 0.5);
}
/** Envol de la mère (≈ 3,4 s) : souffle de fusée qui monte et s'éloigne, grondement grave, cascade de scintillements forte. */
function envolMere() {
  const dur = 3.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 97100, (t) => 260 * Math.pow(6, Math.min(1, t / 1.6)), 0.9, (t) => lisse(t / 0.12) * lisse((dur - t) / 1.6) * 0.9), 0);
  ajouter(b, bruit(2.0, 97101, () => 140, (t) => lisse(t / 0.08) * expo(t, 0.6) * 0.8), 0);
  ajouter(b, osc(2.2, (t) => 70 + 30 * Math.min(1, t / 1.5), (t) => lisse(t / 0.1) * expo(t, 0.7) * 0.5, (ph) => sat(Math.sin(ph), 1.6)), 0);
  const r = rng(97102);
  const notes = [1046.5, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136, 3520];
  for (let k = 0; k < 34; k++) {
    const t0 = 0.08 + (k / 34) * 2.4 + r() * 0.05;
    const f = notes[Math.min(notes.length - 1, Math.floor((k / 34) * notes.length + r() * 2))];
    ajouter(b, osc(0.6, () => f, (t) => att(t, 0.002) * expo(t, 0.14) * (0.13 - 0.002 * k)), t0);
    ajouter(b, osc(0.5, () => f * 2.01, (t) => att(t, 0.002) * expo(t, 0.07) * 0.04), t0);
  }
  return fondu(salle(b, 0.25, 0.82, 0.9), 0.005, 0.6);
}
/** Rumeur de la fête (boucle de 8 s) : foule sans mots, éclats de rire lointains, verres. */
function foule() {
  const dur = 8;
  const m = murmure(dur, 97110, 18);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.8;
  const r = rng(97111);
  for (let k = 0; k < 6; k++) {
    const t0 = 0.3 + r() * (dur - 0.8);
    const f = 2800 + r() * 1600;
    ajouter(out, osc(0.3, () => f, (t) => att(t, 0.0005) * expo(t, 0.07) * 0.05), t0);
  }
  return periodique(out, (y) => passeBas(y, () => 4800));
}
/** Scintillement doré (≈ 2 s) : petites cloches aiguës qui montent. */
function scintille() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(97120);
  const notes = [1318.5, 1568, 1760, 2093, 2349.3, 2637];
  for (let k = 0; k < 14; k++) {
    const t0 = (k / 14) * 1.3 + r() * 0.06;
    const f = notes[Math.min(notes.length - 1, Math.floor((k / 14) * notes.length + r() * 1.5))];
    ajouter(b, osc(0.6, () => f, (t) => att(t, 0.002) * expo(t, 0.16) * 0.14), t0);
    ajouter(b, osc(0.6, () => f * 2.01, (t) => att(t, 0.002) * expo(t, 0.08) * 0.04), t0);
  }
  ajouter(b, bande(dur, 97121, (t) => 5000 + 3000 * t, 1.2, (t) => lisse(t / 0.8) * lisse((dur - t) / 0.6) * 0.06), 0);
  return fondu(salle(b, 0.25, 0.8, 0.6), 0.005, 0.3);
}

export function genererPlomb(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("clonk-a", clonk(0));
  w("clonk-b", clonk(1));
  w("clonk-fonte", clonkFonte());
  w("cloche", clocheTour());
  w("oiseaux", oiseaux());
  for (let g = 0; g < 3; g++) w(`rires-${g}`, rires(g));
  w("accordeon", accordeon());
  w("fwip", fwip());
  w("vent-haut", ventHaut());
  w("bong", bong());
  w("envol-mere", envolMere());
  w("foule", foule());
  w("scintille", scintille());
}
