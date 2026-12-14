/**
 * Bruitages du conte « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) : 100 % synthétisés (déterministes, aucun échantillon
 * externe, AUCUNE voix). Générés par `npx tsx scripts/gen-sfx-cimetiere.ts` dans video/public/sfx/cimetiere/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 * Vent d'automne dans les arbres (boucle), grillons de nuit (boucle), chouette au loin, corbeau, petits oiseaux de l'aube ; la cloche de tombe
 * (bronze, ~1,2 kHz) et la petite cloche (plus aiguë) ; la terre qui remonte d'un coup (grondement + éboulis), la terre qui se referme doucement ;
 * le « flouf » des fleurs recrachées ; la pelle ; pas sur le gravier ; le clic de la lampe torche ; la porte de la chapelle qui grince ; les feuilles.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, reverbe, cloche as clocheP, PARTIELS_BRONZE, ecrireSfx } from "./synth-numbers";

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
function boucle(b: Float32Array, f = 0.4) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}

/** Vent d'automne dans les arbres : souffle large à rafales lentes, feuillage (bruit aigu modulé) ; boucle de 12 s. */
function vent() {
  const dur = 12.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 52001, (t) => 380 + 140 * Math.sin(t * 0.45), 0.7, (t) => 0.3 * (0.6 + 0.4 * Math.sin(t * 0.52 + 1))), 0);
  const f = aigu(dur, 52002, (t) => 0.05 * Math.max(0, 0.35 + 0.65 * Math.sin(t * 0.52 + 0.6)) ** 2);
  passeHaut(f, 2500);
  ajouter(b, f, 0);
  return boucle(b, 0.4);
}
/** Grillons de nuit : trilles à ~4,4 kHz en salves, deux insectes décalés, très doux ; boucle de 8 s. */
function grillons() {
  const dur = 8.4;
  const b = buf(dur);
  const r = rng(52101);
  for (const [f0, per, ph, g] of [[4400, 0.62, 0, 1], [4950, 0.83, 0.3, 0.7]] as Array<[number, number, number, number]>) {
    for (let t0 = ph; t0 < dur - 0.3; t0 += per * (0.92 + 0.16 * r())) {
      const salve = osc(0.16, () => f0, (t) => Math.max(0, Math.sin(TAU * 32 * t)) ** 2 * lisse(t / 0.02) * lisse((0.16 - t) / 0.03) * 0.25 * g);
      ajouter(b, salve, t0);
    }
  }
  ajouter(b, bruit(dur, 52102, () => 300, () => 0.04), 0);
  return boucle(b, 0.4);
}
/** Chouette au loin : « hou… hou-hou », sinus grave qui glisse, réverbéré. */
function chouette() {
  const b = buf(2.6);
  for (const [t0, d, g] of [[0, 0.42, 1], [0.75, 0.2, 0.7], [1.0, 0.5, 0.9]] as Array<[number, number, number]>)
    ajouter(b, osc(d, (t) => 395 - 40 * (t / d), (t) => lisse(t / 0.06) * lisse((d - t) / 0.12) * 0.5 * g), t0);
  return fondu(humide(b, 0.9, 0.9).subarray(0, Math.round(2.6 * SR)).slice(), 0.003, 0.4);
}
/** Corbeau au loin : deux croassements (bruit nasillard filtré, glissement grave). */
function corbeau() {
  const b = buf(1.6);
  for (const t0 of [0, 0.55]) {
    const c = osc(0.32, (t) => 520 - 160 * t, (t) => lisse(t / 0.02) * lisse((0.32 - t) / 0.08) * 0.3);
    for (let i = 0; i < c.length; i++) c[i] = Math.tanh(c[i] * 6) * 0.25;
    ajouter(b, c, t0);
    ajouter(b, bande(0.32, 52201 + t0 * 10, () => 1200, 2, (t) => lisse(t / 0.02) * lisse((0.32 - t) / 0.08) * 0.25), t0);
  }
  return fondu(humide(b, 0.6, 0.5).subarray(0, Math.round(1.6 * SR)).slice(), 0.003, 0.3);
}
/** Petits oiseaux de l'aube : gazouillis courts et aigus, épars. */
function oiseaux() {
  const dur = 6;
  const b = buf(dur);
  const r = rng(52301);
  for (let k = 0; k < 16; k++) {
    const t0 = r() * (dur - 0.5);
    const f0 = 2800 + r() * 2200;
    const n = 2 + Math.floor(r() * 4);
    for (let j = 0; j < n; j++) ajouter(b, osc(0.07, (t) => f0 * (1 + 0.5 * (t / 0.07)), (t) => Math.sin((Math.PI * t) / 0.07) * 0.18), t0 + j * 0.09);
  }
  return fondu(humide(b, 0.4, 0.4).subarray(0, dur * SR).slice(), 0.05, 0.6);
}
/** Cloche de tombe (bronze) : une frappe, résonance de 2,5 s. `f` : 1 240 Hz (grande), 1 660 Hz (la petite). */
function clocheTombe(f: number) {
  const c = clocheP(f, 2.8, PARTIELS_BRONZE, 0.75, { frappe: 0.18, battement: 0.002, brillance: 4200 });
  return fondu(humide(c, 0.5, 0.6), 0.0005, 0.3);
}
/** La terre qui remonte d'un coup : choc sourd, grondement, éboulis de mottes, retombées. */
function terre() {
  const dur = 2.4;
  const b = buf(dur);
  ajouter(b, osc(0.9, (t) => 62 - 22 * t, (t) => att(t, 0.004) * expo(t, 0.28) * 0.9), 0);
  ajouter(b, bruit(dur, 52401, (t) => 180 + 500 * expo(t, 0.2), (t) => att(t, 0.01) * expo(t, 0.55) * 0.9), 0);
  const r = rng(52402);
  for (let k = 0; k < 46; k++) {
    const t0 = 0.05 + r() * 1.5 * r();
    ajouter(b, bande(0.08, 52410 + k, () => 400 + r() * 1400, 1.2, (t) => att(t, 0.001) * expo(t, 0.018)), t0, 0.2 + 0.3 * r());
  }
  return fondu(b, 0.002, 0.5);
}
/** La terre qui se referme doucement : souffle de terre meuble, éboulement lent, sans choc. */
function terreDouce() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bruit(dur, 52501, () => 420, (t) => lisse(t / 0.5) * lisse((dur - t) / 1.0) * 0.6), 0);
  const r = rng(52502);
  for (let k = 0; k < 30; k++) ajouter(b, bande(0.06, 52510 + k, () => 600 + r() * 900, 1.2, (t) => att(t, 0.002) * expo(t, 0.02)), 0.2 + r() * 1.9, 0.12 + 0.12 * r());
  return fondu(b, 0.01, 0.5);
}
/** « Flouf » : les fleurs recrachées (souffle court qui monte) et une pluie de pétales. */
function flouf() {
  const dur = 1.4;
  const b = buf(dur);
  ajouter(b, bande(0.5, 52601, (t) => 500 + 2400 * t, 0.8, (t) => lisse(t / 0.05) * expo(t, 0.16) * 0.7), 0);
  const r = rng(52602);
  for (let k = 0; k < 24; k++) ajouter(b, bande(0.03, 52610 + k, () => 2500 + r() * 2500, 2, (t) => expo(t, 0.006)), 0.4 + r() * 0.9, 0.08 + 0.1 * r());
  return fondu(b, 0.003, 0.3);
}
/** Coup de pelle : la lame entre dans la terre (raclement), la pelletée retombe (bruit sourd). */
function pelle() {
  const dur = 0.95;
  const b = buf(dur);
  ajouter(b, bande(0.2, 52701, () => 1800, 1.4, (t) => att(t, 0.003) * expo(t, 0.06) * 0.6), 0);
  ajouter(b, bruit(0.2, 52702, () => 900, (t) => att(t, 0.003) * expo(t, 0.05) * 0.5), 0);
  ajouter(b, bruit(0.45, 52703, () => 500, (t) => att(t, 0.004) * expo(t, 0.12) * 0.7), 0.48);
  return fondu(b, 0.002, 0.1);
}
/** Pas sur le gravier : crissement court (grains) + appui sourd. */
function gravier(g: number) {
  const dur = 0.32;
  const b = buf(dur);
  ajouter(b, bruit(dur, 52801 + g, () => 260, (t) => att(t, 0.002) * expo(t, 0.03) * 0.6), 0);
  const r = rng(52810 + g);
  for (let k = 0; k < 18; k++) ajouter(b, bande(0.02, 52820 + g * 40 + k, () => 2500 + r() * 3500, 2, (t) => expo(t, 0.004)), r() * 0.12, 0.08 + 0.1 * r());
  return fondu(b, 0.001, 0.05);
}
/** Clic de la lampe torche. */
function clic() {
  const b = buf(0.12);
  ajouter(b, bande(0.05, 52901, () => 3200, 3, (t) => att(t, 0.0005) * expo(t, 0.004)), 0);
  ajouter(b, bande(0.05, 52902, () => 2100, 3, (t) => att(t, 0.0005) * expo(t, 0.005) * 0.7), 0.035);
  return fondu(b, 0.0005, 0.03);
}
/** La porte de bois de la chapelle qui grince (frottement à hauteur variable) puis qui cogne doucement. */
function grince() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(53001);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 230 + 120 * Math.sin(t * 2.6) + 60 * Math.sin(t * 7.1);
    ph += (TAU * f) / SR;
    const env = lisse(t / 0.1) * lisse((1.3 - t) / 0.3) * (t < 1.3 ? 1 : 0);
    b[i] = (Math.sin(ph) + 0.6 * Math.sin(2 * ph + 1) + 0.3 * Math.sin(3 * ph)) * env * (0.55 + 0.45 * Math.abs(Math.sin(TAU * 21 * t))) * 0.2 + (r() * 2 - 1) * env * 0.02;
  }
  ajouter(b, bruit(0.3, 53002, () => 220, (t) => att(t, 0.003) * expo(t, 0.06) * 0.5), 1.35);
  return fondu(humide(b, 0.35, 0.4).subarray(0, Math.round(dur * SR)).slice(), 0.003, 0.2);
}
/** Feuilles mortes soulevées par une rafale. */
function feuilles() {
  const dur = 2.2;
  const b = aigu(dur, 53101, (t) => lisse(t / 0.4) * lisse((dur - t) / 0.9) * 0.3 * (0.6 + 0.4 * Math.sin(t * 9)));
  passeHaut(b, 2200);
  ajouter(b, bande(dur, 53102, () => 700, 0.7, (t) => lisse(t / 0.4) * lisse((dur - t) / 0.9) * 0.25), 0);
  return fondu(b, 0.02, 0.4);
}

export function genererCimetiere(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("vent", vent());
  w("grillons", grillons());
  w("chouette", chouette());
  w("corbeau", corbeau());
  w("oiseaux", oiseaux());
  w("cloche", clocheTombe(1240));
  w("cloche-aigue", clocheTombe(1660));
  w("terre", terre());
  w("terre-douce", terreDouce());
  w("flouf", flouf());
  w("pelle", pelle());
  w("gravier-a", gravier(0));
  w("gravier-b", gravier(1));
  w("clic", clic());
  w("grince", grince());
  w("feuilles", feuilles());
}
