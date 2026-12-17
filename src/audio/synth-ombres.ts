/**
 * Bruitages du conte « Règle n°12 de la ville : chacun doit tenir son ombre en laisse » : 100 % synthétisés (déterministes, aucun
 * échantillon externe, AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant). Doux, jamais effrayants.
 *   grogne-a / grogne-b : petit « grrr » d'ombre joueuse (grave, filtré, court) ; frou : frottement soyeux d'une ombre qui glisse ;
 *   claque : la laisse qui casse (claquement sec + fouet qui retombe) ; fwish : l'ombre qui change de surface (souffle bref) ;
 *   course : quatre pas pressés sur les pavés ; noeud : corde qu'on serre ; souffle-dore : souffle lumineux et scintillement (le souvenir,
 *   l'ombre qui trouve sa place) ; coeur : deux battements de cœur feutrés ; cloche : cloche de la place (bronze, un coup) ;
 *   boucles : vent-canal (vent léger sur l'eau), clapotis (eau contre les quais), fanfare (accordéon et tambourin, motif ORIGINAL en 2/4),
 *   foule (rumeur sans mots).
 * Générés par `npx tsx scripts/gen-sfx-ombres.ts` dans video/public/sfx/ombres/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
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

/** « Grrr » d'ombre joueuse : ronronnement grave modulé (roulement à ~24 Hz), très filtré, une petite montée à la fin. */
function grogne(g: number) {
  const dur = 0.9 + 0.15 * g;
  const r = rng(98010 + g);
  const f0 = 92 + 14 * g;
  const s = osc(dur, (t) => f0 * (1 + 0.12 * (t / dur) + 0.02 * Math.sin(TAU * 3 * t)), (t) => att(t, 0.06) * lisse((dur - t) / 0.18) * (0.55 + 0.45 * Math.abs(Math.sin(TAU * (22 + 4 * g) * t + r()))), (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph), 1.6));
  const a = passeBas(s, () => 700);
  const bz = bruit(dur, 98020 + g, () => 380, (t) => att(t, 0.05) * lisse((dur - t) / 0.2) * 0.35 * Math.abs(Math.sin(TAU * 23 * t)));
  ajouter(a, bz, 0);
  return fondu(salle(a, 0.1, 0.5, 0.15), 0.004, 0.08);
}
/** Frottement soyeux (≈ 1 s) : souffle filtré qui glisse vers l'aigu puis retombe. */
function frou() {
  const dur = 1.0;
  const b = buf(dur);
  ajouter(b, bande(dur, 98030, (t) => 1400 + 2200 * Math.sin(Math.PI * (t / dur)), 1.6, (t) => lisse(t / 0.25) * lisse((dur - t) / 0.35) * 0.6), 0);
  ajouter(b, bande(dur, 98031, (t) => 4200 + 1000 * (t / dur), 2.2, (t) => lisse(t / 0.3) * lisse((dur - t) / 0.3) * 0.18), 0);
  return fondu(salle(b, 0.12, 0.6, 0.2), 0.004, 0.1);
}
/** La laisse qui casse : claquement sec (corde tendue qui lâche), petit « twang » qui descend, fouet qui retombe sur les pavés. */
function claque() {
  const dur = 1.3;
  const b = buf(dur);
  ajouter(b, bande(0.08, 98040, () => 2600, 0.8, (t) => att(t, 0.0004) * expo(t, 0.012) * 1.0), 0);
  ajouter(b, bruit(0.1, 98041, () => 5200, (t) => att(t, 0.0003) * expo(t, 0.008) * 0.7), 0);
  ajouter(b, osc(0.55, (t) => 310 * Math.pow(0.45, t / 0.5), (t) => att(t, 0.002) * expo(t, 0.12) * 0.42, (ph) => sat(Math.sin(ph) + 0.3 * Math.sin(3 * ph), 1.3)), 0.005);
  // le bout qui fouette l'air puis tape deux fois le sol
  ajouter(b, bande(0.3, 98042, (t) => 900 + 2600 * (t / 0.3), 1.3, (t) => lisse(t / 0.12) * lisse((0.3 - t) / 0.06) * 0.35), 0.12);
  for (const [t0, a] of [[0.46, 0.5], [0.62, 0.28]] as Array<[number, number]>) ajouter(b, bande(0.08, 98043 + t0 * 10, () => 1500, 1.0, (t) => att(t, 0.0005) * expo(t, 0.014) * a), t0);
  return fondu(salle(b, 0.16, 0.66, 0.3), 0.0005, 0.15);
}
/** « Fwish » : l'ombre change de surface (pavés → toit → eau → vitre) : souffle bref qui monte. */
function fwish() {
  const dur = 0.55;
  const b = buf(dur);
  ajouter(b, bande(dur, 98050, (t) => 600 * Math.pow(6, t / dur), 1.2, (t) => lisse(t / 0.1) * lisse((dur - t) / 0.25) * 0.75), 0);
  return fondu(salle(b, 0.14, 0.6, 0.2), 0.003, 0.08);
}
/** Quatre pas pressés (course légère sur les pavés, semelles de caoutchouc). */
function course() {
  const per = 0.19;
  const dur = per * 4 + 0.25;
  const b = buf(dur);
  for (let k = 0; k < 4; k++) {
    const g = k % 2;
    ajouter(b, osc(0.12, (t) => 120 + 30 * g + 60 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.025) * 0.6), k * per);
    ajouter(b, bande(0.08, 98060 + k, () => 1200 + 300 * g, 1.1, (t) => att(t, 0.0006) * expo(t, 0.012) * 0.45), k * per);
    ajouter(b, bruit(0.06, 98065 + k, () => 3800, (t) => att(t, 0.002) * expo(t, 0.015) * 0.12), k * per + 0.02);
  }
  return fondu(salle(b, 0.1, 0.55, 0.15), 0.001, 0.08);
}
/** Le nœud : la corde qu'on enroule puis qu'on serre (deux frottements, un petit « tchk »). */
function noeud() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.35, 98070, (t) => 2200 + 800 * (t / 0.35), 3.0, (t) => lisse(t / 0.08) * lisse((0.35 - t) / 0.1) * 0.4), 0);
  ajouter(b, bande(0.3, 98071, (t) => 2600 - 600 * (t / 0.3), 3.0, (t) => lisse(t / 0.06) * lisse((0.3 - t) / 0.1) * 0.35), 0.42);
  ajouter(b, bande(0.06, 98072, () => 1800, 1.4, (t) => att(t, 0.0005) * expo(t, 0.01) * 0.6), 0.8);
  return fondu(salle(b, 0.08, 0.5, 0.15), 0.003, 0.1);
}
/** Souffle lumineux (≈ 2,6 s) : nappe d'air chaude qui gonfle, cascade de petites cloches dorées qui montent. */
function souffleDore() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(dur, 98080, (t) => 700 + 900 * (t / dur), 0.8, (t) => lisse(t / 0.7) * lisse((dur - t) / 1.0) * 0.4), 0);
  const r = rng(98081);
  const notes = [1046.5, 1318.5, 1568, 1760, 2093, 2349.3, 2637];
  for (let k = 0; k < 18; k++) {
    const t0 = 0.15 + (k / 18) * 1.7 + r() * 0.05;
    const f = notes[Math.min(notes.length - 1, Math.floor((k / 18) * notes.length + r() * 1.5))];
    ajouter(b, osc(0.7, () => f, (t) => att(t, 0.002) * expo(t, 0.18) * 0.12), t0);
    ajouter(b, osc(0.6, () => f * 2.01, (t) => att(t, 0.002) * expo(t, 0.08) * 0.035), t0);
  }
  return fondu(salle(b, 0.28, 0.82, 0.8), 0.005, 0.5);
}
/** Deux battements de cœur feutrés (« boum-boum »), discrets. */
function coeur() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.24, 0.62]] as Array<[number, number]>) ajouter(b, osc(0.25, (t) => 52 + 22 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.055) * a), t0);
  return fondu(passeBas(b, () => 240), 0.002, 0.2);
}
/** Cloche de la place : un coup de bronze clair, long. */
function clochePlace() {
  const a = clocheN(440, 3.6, PARTIELS_BRONZE, 1.3, { frappe: 0.32, battement: 0.002, brillance: 2400 });
  const out = buf(4.0);
  ajouter(out, a, 0, 0.9);
  return fondu(salle(passeBas(out, () => 6000), 0.22, 0.82, 1.0), 0.001, 0.6);
}
/** Vent léger sur le canal (boucle de 8 s). */
function ventCanal() {
  return vent(8, 98090, 420);
}
/** Clapotis (boucle de 8 s) : petites vagues contre les murs de quai, gouttes. */
function clapotis() {
  const dur = 8;
  const b = buf(dur);
  const r = rng(98100);
  for (let k = 0; k < 46; k++) {
    const t0 = r() * (dur - 0.4);
    const f = 380 + r() * 520;
    ajouter(b, bande(0.22, 98101 + k, (t) => f * (1 + 0.6 * (t / 0.22)), 2.2, (t) => lisse(t / 0.04) * lisse((0.22 - t) / 0.12) * (0.18 + 0.12 * r())), t0);
  }
  for (let k = 0; k < 14; k++) {
    const t0 = r() * (dur - 0.2);
    ajouter(b, osc(0.08, (t) => 900 + 1400 * (t / 0.08), (t) => att(t, 0.002) * expo(t, 0.02) * 0.06), t0);
  }
  return periodique(b, (y) => passeBas(y, () => 3200));
}
/** Fanfare de la fête (boucle de 8 s, 2/4 à 120 noires/min, motif ORIGINAL) : accordéon (anche double), basse, tambourin. */
function fanfare() {
  const temps = 0.5;
  const dur = 16 * temps;
  const b = buf(dur);
  const reed = (m: number, l: number, vol: number) => {
    const f = mf(m);
    const e = (t: number) => att(t, 0.02) * lisse((l - t) / 0.05) * vol * (0.85 + 0.15 * Math.sin(TAU * 5.6 * t));
    const forme = (ph: number) => sat(Math.sin(ph) + 0.55 * Math.sin(2 * ph) + 0.4 * Math.sin(3 * ph) + 0.2 * Math.sin(5 * ph), 1.2);
    const s = osc(l, () => f, e, forme);
    const s2 = osc(l, () => f * 1.0045, e, forme);
    for (let i = 0; i < s.length; i++) s[i] = (s[i] + s2[i]) * 0.5;
    return s;
  };
  // fa majeur : fa, do, si bémol, do ; mélodie sautillante
  const BASSES = [41, 48, 46, 48];
  const ACC = [[65, 69, 72], [64, 67, 72], [65, 70, 74], [64, 67, 70]];
  const MEL = [[77, 0, 76, 77, 79, 0, 77, 0], [76, 0, 72, 74, 76, 0, 0, 0], [74, 0, 77, 74, 70, 0, 74, 0], [72, 74, 76, 77, 79, 0, 0, 0]];
  for (let m = 0; m < 4; m++) {
    const t0 = m * 4 * temps;
    for (let j = 0; j < 4; j++) {
      ajouter(b, reed(j % 2 ? BASSES[m] + 7 : BASSES[m], temps * 0.5, 0.42), t0 + j * temps);
      for (const n of ACC[m]) ajouter(b, reed(n, temps * 0.3, 0.12), t0 + j * temps + temps / 2);
    }
    MEL[m].forEach((n, j) => {
      if (n > 0) ajouter(b, reed(n, temps * 0.45, 0.24), t0 + (j * temps) / 2);
    });
    // tambourin : grelots sur les contretemps
    for (let j = 0; j < 8; j++) ajouter(b, bande(0.1, 98110 + m * 8 + j, () => 6500, 2.0, (t) => att(t, 0.001) * expo(t, 0.03) * (j % 2 ? 0.16 : 0.08)), t0 + (j * temps) / 2);
  }
  return periodique(b, (y) => passeBas(y, () => 4600));
}
/** Rumeur (boucle de 8 s) : foule sans mots, éclats lointains. */
function foule() {
  const dur = 8;
  const m = murmure(dur, 98120, 18);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.8;
  return periodique(out, (y) => passeBas(y, () => 4600));
}

export function genererOmbres(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("grogne-a", grogne(0));
  w("grogne-b", grogne(1));
  w("frou", frou());
  w("claque", claque());
  w("fwish", fwish());
  w("course", course());
  w("noeud", noeud());
  w("souffle-dore", souffleDore());
  w("coeur", coeur());
  w("cloche", clochePlace());
  w("vent-canal", ventCanal());
  w("clapotis", clapotis());
  w("fanfare", fanfare());
  w("foule", foule());
  void filtreBande;
}
