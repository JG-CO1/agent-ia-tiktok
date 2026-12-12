/**
 * Bruitages du conte « Règle n°9 de la ville : chaque mensonge fait pousser une fleur sur ta tête » : 100 % synthétisés (déterministes, aucun échantillon
 * externe, AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant).
 * « Pop » de fleur qui éclôt (petit pizzicato + froissement de pétales), fraise du dentiste (courte, comique), cour d'école (rumeur d'enfants sans mots,
 * boucle), rires moqueurs (syllabes floues à formants), froissement du chapeau de paille arraché, « wouah » de foule qui recule, tic-tac du réveil,
 * porte qui grince, pas feutrés, CLIC des ciseaux de jardin, eau du vase, oiseaux de printemps (boucle), vent léger.
 * Générés par `npx tsx scripts/gen-sfx-fleurs.ts` dans video/public/sfx/fleurs/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, sat, ecrireSfx, pasPierre, pizz, murmure, vent, periodique, passeBas, filtreBande } from "./synth-numbers";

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

/** « Pop » : bulle qui éclate (glissando rapide montant), pizzicato aigu, froissement de pétales. */
function pop(g: number) {
  const b = buf(0.55);
  ajouter(b, osc(0.09, (t) => 380 + 1500 * (1 - expo(t, 0.018)), (t) => att(t, 0.001) * expo(t, 0.025) * 0.85), 0);
  ajouter(b, pizz([84, 86, 81, 88][g % 4], 0.4, 0.7), 0.012);
  ajouter(b, bande(0.28, 95010 + g, (t) => 5200 - 2000 * t, 1.2, (t) => att(t, 0.01) * expo(t, 0.06) * 0.35), 0.03);
  return fondu(salle(b, 0.08, 0.6, 0.15), 0.0005, 0.05);
}
/** Croissance de la tige : petit froissement végétal montant (avant le pop). */
function tige(g: number) {
  const b = bande(0.5, 95020 + g, (t) => 1400 + 3200 * t, 1.4, (t) => att(t, 0.25) * expo(Math.max(0, t - 0.35), 0.04) * 0.45);
  return fondu(b, 0.002, 0.04);
}
/** La fraise du dentiste : « bzzziou » comique (moteur aigu qui monte puis retombe). */
function fraise() {
  const dur = 1.1;
  const b = osc(dur, (t) => 1300 + 900 * lisse(t / 0.25) - 700 * lisse((t - 0.75) / 0.3) + 60 * Math.sin(TAU * 31 * t), (t) => att(t, 0.04) * lisse((dur - t) / 0.2) * 0.45, (ph) => sat(Math.sin(ph) + 0.35 * Math.sin(2 * ph), 1.8));
  ajouter(b, bande(dur, 95030, () => 3200, 2, (t) => att(t, 0.04) * lisse((dur - t) / 0.2) * 0.2), 0);
  return fondu(b, 0.003, 0.05);
}
/** Cour d'école (boucle de 8 s) : rumeur claire d'enfants (formants aigus, sans mots) + quelques cris joyeux lointains. */
function cour() {
  const dur = 8;
  const m = murmure(dur, 95040, 14);
  // transposée vers l'aigu : lecture 1,35x plus rapide (boucle conservée en repliant)
  const n = m.length;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 1.375) % n;
    const i0 = Math.floor(x);
    const fr = x - i0;
    out[i] = m[i0] * (1 - fr) + m[(i0 + 1) % n] * fr;
  }
  const r = rng(95041);
  for (let k = 0; k < 6; k++) {
    const t0 = 0.3 + r() * (dur - 1.2);
    const f0 = 600 + r() * 300;
    const c = osc(0.5, (t) => f0 * (1 + 0.25 * Math.sin(TAU * 2 * t)) * (1 + 0.15 * t), (t) => att(t, 0.05) * lisse((0.5 - t) / 0.2) * 0.08, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph));
    ajouter(out, filtreBande(c, f0 * 2, 1.2), t0, 0.6);
  }
  return periodique(out, (x) => passeBas(x, () => 4000));
}
/** Rires moqueurs (≈ 2 s) : salves « ha-ha » nasales sans mots, plusieurs enfants. */
function rires() {
  const dur = 2.2;
  const b = buf(dur);
  const r = rng(95050);
  for (let v = 0; v < 5; v++) {
    const f0 = 330 + r() * 220;
    const debut = r() * 0.4;
    const n = 4 + Math.floor(r() * 4);
    const per = 0.13 + r() * 0.05;
    for (let k = 0; k < n; k++) {
      const t0 = debut + k * per;
      const s = osc(per * 0.8, (t) => f0 * (1.08 - 0.12 * t / per) * (1 - 0.03 * k), (t) => att(t, 0.01) * expo(t, per * 0.35) * 0.5, (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph), 1.5));
      const fo = filtreBande(s, 900 + 300 * r(), 2.2);
      const sf = bande(per * 0.8, 95051 + v * 13 + k, () => 2200, 1, (t) => att(t, 0.005) * expo(t, 0.03) * 0.25);
      ajouter(b, fo, t0, 0.7);
      ajouter(b, sf, t0, 0.5);
    }
  }
  return fondu(salle(b, 0.1, 0.6, 0.2), 0.003, 0.15);
}
/** Le chapeau de paille arraché : froissement sec de paille + « whoosh ». */
function froissement() {
  const dur = 0.9;
  const b = buf(dur);
  const r = rng(95060);
  for (let k = 0; k < 40; k++) ajouter(b, eclat(0.03, 95061 + k, 2500 + 3500 * r(), 2, 0.004 + 0.004 * r()), r() * 0.35, 0.2 + 0.25 * r());
  ajouter(b, bande(dur, 95100, (t) => 500 + 1800 * lisse(t / 0.3) - 1200 * lisse((t - 0.3) / 0.5), 0.8, (t) => att(t, 0.08) * lisse((dur - t) / 0.45) * 0.6), 0.05);
  return fondu(b, 0.002, 0.08);
}
/** « Wouah » de foule qui recule (≈ 1,8 s) : inspiration collective (souffle) + voyelle « oh » montante à formants, sans mots. */
function wouah() {
  const dur = 1.8;
  const b = buf(dur);
  ajouter(b, bande(0.6, 95110, (t) => 1100 + 600 * t, 0.7, (t) => att(t, 0.2) * expo(t, 0.25) * 0.4), 0);
  const r = rng(95111);
  for (let v = 0; v < 12; v++) {
    const f0 = 170 + r() * 230;
    const t0 = 0.05 + r() * 0.15;
    const s = osc(dur - t0, (t) => f0 * (1 + 0.18 * lisse(t / 0.5)) * (1 + 0.01 * Math.sin(TAU * 5 * t)), (t) => att(t, 0.12) * lisse((dur - t0 - t) / 0.8) * 0.3, (ph) => sat(Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.35 * Math.sin(3 * ph), 1.4));
    const a = filtreBande(s, 520 + 120 * r(), 3);
    const c = filtreBande(s, 950 + 150 * r(), 4);
    for (let i = 0; i < a.length; i++) a[i] = a[i] + 0.4 * c[i];
    ajouter(b, a, t0, 0.8);
  }
  return fondu(salle(b, 0.15, 0.7, 0.3), 0.005, 0.3);
}
/** Tic-tac du réveil (boucle de 2 s : 4 battements). */
function tictac() {
  const dur = 2;
  const b = buf(dur);
  for (let k = 0; k < 4; k++) {
    const f = k % 2 ? 2900 : 3400;
    ajouter(b, bande(0.04, 95120 + k, () => f, 3, (t) => att(t, 0.0003) * expo(t, 0.004)), k * 0.5, 0.6);
    ajouter(b, osc(0.03, () => f * 0.42, (t) => expo(t, 0.006) * 0.25), k * 0.5);
  }
  return b;
}
/** Porte de chambre qui grince (lent, aigu, la nuit). */
function grince() {
  const dur = 1.6;
  const b = buf(dur);
  ajouter(b, osc(1.4, (t) => 520 + 160 * Math.sin(TAU * 0.6 * t) + 90 * Math.sin(TAU * 5.3 * t) + 40 * Math.sin(TAU * 11 * t), (t) => att(t, 0.12) * lisse((1.4 - t) / 0.5) * (0.6 + 0.4 * Math.sin(TAU * 3.1 * t)) * 0.3, (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(5 * ph), 2.2)), 0.05);
  ajouter(b, bande(1.5, 95130, () => 400, 0.6, (t) => att(t, 0.3) * lisse((1.5 - t) / 0.6) * 0.25), 0.02);
  return fondu(salle(b, 0.12, 0.7, 0.3), 0.005, 0.2);
}
/** Pas feutrés (chaussettes sur parquet) : frôlement très doux. */
function pasFeutre(g: number) {
  const b = bande(0.3, 95140 + g, () => 700 + 150 * g, 0.8, (t) => att(t, 0.03) * expo(t, 0.06) * 0.6);
  ajouter(b, osc(0.15, () => 80 + 10 * g, (t) => att(t, 0.01) * expo(t, 0.03) * 0.4), 0.01);
  return fondu(b, 0.003, 0.05);
}
/** CLIC des ciseaux de jardin : deux lames d'acier qui se ferment (métallique, sec). */
function clic(g: number) {
  const b = buf(0.4);
  ajouter(b, bande(0.06, 95150 + g, () => 3800 + 300 * g, 2.5, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.9), 0);
  [2150, 3420, 5100].forEach((f, i) => ajouter(b, osc(0.35, () => f + 40 * g, (t) => att(t, 0.0005) * expo(t, 0.03 + 0.02 * i) * (0.25 - 0.06 * i)), 0.002));
  ajouter(b, eclat(0.05, 95160 + g, 1800, 1.2, 0.01), 0.004, 0.3);
  return fondu(salle(b, 0.06, 0.5, 0.1), 0.0004, 0.05);
}
/** L'eau du vase : petit « gloup » et clapotis (on pose des tiges dans l'eau). */
function eau() {
  const dur = 1.0;
  const b = buf(dur);
  const r = rng(95170);
  for (let k = 0; k < 7; k++) {
    const t0 = k * 0.09 + r() * 0.05;
    const f0 = 600 + r() * 700;
    ajouter(b, osc(0.12, (t) => f0 * (1 + 1.4 * (1 - expo(t, 0.03))), (t) => att(t, 0.002) * expo(t, 0.03) * (0.5 - 0.05 * k)), t0);
  }
  ajouter(b, bande(0.8, 95171, () => 2600, 1, (t) => att(t, 0.02) * expo(t, 0.2) * 0.15), 0);
  return fondu(salle(b, 0.1, 0.6, 0.2), 0.002, 0.1);
}
/** Oiseaux de printemps (boucle de 8 s) : gazouillis inventés, discrets, éloignés. */
function oiseaux() {
  const dur = 8;
  const b = buf(dur);
  const r = rng(95180);
  for (let k = 0; k < 16; k++) {
    const t0 = r() * (dur - 0.8);
    const f0 = 2800 + r() * 2200;
    const n = 2 + Math.floor(r() * 5);
    const sens = r() > 0.5 ? 1 : -1;
    for (let j = 0; j < n; j++) {
      ajouter(b, osc(0.09, (t) => f0 * (1 + sens * 0.25 * (t / 0.09)) * (1 + 0.04 * Math.sin(TAU * 60 * t)), (t) => att(t, 0.004) * lisse((0.09 - t) / 0.03) * 0.22), t0 + j * (0.1 + 0.02 * r()), 0.6 + 0.4 * r());
    }
  }
  const x = new Float32Array(b.length);
  const rv = reverbe(b, 0.6, 0.6);
  for (let i = 0; i < b.length; i++) x[i] = b[i] + rv[i] * 0.2;
  return periodique(x, (y) => passeBas(y, () => 7000));
}
/** Pas de la mère sur les pavés (scène 4, scène 8). */
const pasPave = (g: number) => fondu(pasPierre(g), 0.0005, 0.05);
/** Pétales qui retombent : très léger souffle (rare). */
function souffleDoux() {
  const dur = 1.4;
  return fondu(bruit(dur, 95190, () => 900, (t) => lisse(t / 0.5) * lisse((dur - t) / 0.7) * 0.35), 0.01, 0.3);
}

export function genererFleurs(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  for (let g = 0; g < 3; g++) w(`pop-${g}`, pop(g));
  w("tige", tige(0));
  w("fraise", fraise());
  w("cour", cour());
  w("rires", rires());
  w("froissement", froissement());
  w("wouah", wouah());
  w("tictac", tictac());
  w("grince", grince());
  w("pas-feutre-a", pasFeutre(0));
  w("pas-feutre-b", pasFeutre(1));
  for (let g = 0; g < 3; g++) w(`clic-${g}`, clic(g));
  w("eau", eau());
  w("oiseaux", oiseaux());
  w("pas-a", pasPave(0));
  w("pas-b", pasPave(1));
  w("vent", vent(8, 95200, 520));
  w("souffle", souffleDoux());
}
