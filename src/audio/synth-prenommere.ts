/**
 * Bruitages du conte « Règle n°10 de la ville : après le coucher du soleil, ne prononce jamais le prénom de ta mère » : 100 % synthétisés
 * (déterministes, aucun échantillon externe, AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant).
 * Cloche du soir (bronze), grillons (boucle), rumeur du café (boucle : voix sans mots, tasses), « toc » doux sur le cœur, chuchotement de la
 * bibliothèque (souffle sans mots), tiroir qui coulisse, papiers, pas qui courent et pas sur les pavés, rivière sous le pont (boucle), vent (boucle),
 * « clic » chauds des fenêtres qui s'allument, montée de la cascade, scintillement du fondu (âgée → jeune), porte qui grince, gazouillis de bébé
 * (très discret, voyelles synthétiques sans mots).
 * Générés par `npx tsx scripts/gen-sfx-prenommere.ts` dans video/public/sfx/prenommere/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, sat, ecrireSfx, pasPierre, murmure, vent, periodique, passeBas, filtreBande, cloche as clocheN, PARTIELS_BRONZE, swellGrave } from "./synth-numbers";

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

/** Cloche du soir : un coup de bronze grave et long, lointain (réverbération de la vallée). */
function clocheSoir() {
  const b = clocheN(196, 4.2, PARTIELS_BRONZE, 1.6, { frappe: 0.4, battement: 0.002, brillance: 2200 });
  return fondu(salle(passeBas(b, () => 5200), 0.3, 0.86, 1.2), 0.001, 0.6);
}
/** Grillons (boucle de 8 s) : trilles aigus en salves, deux ou trois insectes, lointains. */
function grillons() {
  const dur = 8;
  const b = buf(dur);
  const r = rng(96010);
  for (let v = 0; v < 3; v++) {
    const f0 = 4300 + v * 420 + r() * 120;
    const per = 0.42 + r() * 0.25;
    for (let t0 = r() * per; t0 < dur - 0.3; t0 += per * (0.85 + 0.3 * r())) {
      const n = 3 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) ajouter(b, osc(0.022, () => f0, (t) => att(t, 0.002) * expo(t, 0.008) * (0.22 - 0.05 * v)), t0 + k * 0.03);
    }
  }
  const x = new Float32Array(b.length);
  const rv = reverbe(b, 0.6, 0.5);
  for (let i = 0; i < b.length; i++) x[i] = b[i] * 0.7 + rv[i] * 0.3;
  return periodique(x, (y) => passeBas(y, () => 7500));
}
/** Rumeur du café (boucle de 8 s) : voix sans mots (formants), tasses et cuillères. */
function cafe() {
  const dur = 8;
  const m = murmure(dur, 96020, 12);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.8;
  const r = rng(96021);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.2 + r() * (dur - 0.6);
    const f = 2600 + r() * 1800;
    ajouter(out, osc(0.25, () => f, (t) => att(t, 0.0005) * expo(t, 0.05) * 0.08), t0);
    ajouter(out, osc(0.2, () => f * 1.52, (t) => att(t, 0.0005) * expo(t, 0.03) * 0.04), t0);
  }
  return periodique(out, (y) => passeBas(y, () => 5000));
}
/** « Toc » doux sur le cœur (paume contre un pull) : battement sourd et chaud. */
function toc(g: number) {
  const b = buf(0.35);
  ajouter(b, osc(0.25, (t) => 95 + 25 * g + 60 * expo(t, 0.02), (t) => att(t, 0.002) * expo(t, 0.05) * 0.9), 0);
  ajouter(b, bande(0.08, 96030 + g, () => 700, 1.0, (t) => att(t, 0.001) * expo(t, 0.012) * 0.4), 0);
  return fondu(salle(b, 0.05, 0.5, 0.1), 0.001, 0.05);
}
/** Chuchotement de la bibliothèque (≈ 2,6 s) : souffle à formants découpé en syllabes, sans mots. */
function chuchote() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(96040);
  let t0 = 0.05;
  while (t0 < dur - 0.25) {
    const l = 0.09 + r() * 0.14;
    const f1 = 1600 + r() * 1800;
    const s = bande(l, 96041 + Math.round(t0 * 1000), (t) => f1 + 500 * Math.sin(TAU * 3 * t), 2.2, (t) => att(t, 0.02) * lisse((l - t) / 0.04) * (0.5 + 0.3 * r()));
    ajouter(b, s, t0, 0.8);
    if (r() > 0.6) ajouter(b, bande(0.06, 96100 + Math.round(t0 * 997), () => 6200, 3, (t) => att(t, 0.004) * expo(t, 0.015) * 0.5), t0 + l * 0.6);
    t0 += l + (r() > 0.75 ? 0.12 : 0.02);
  }
  return fondu(salle(b, 0.12, 0.7, 0.3), 0.01, 0.2);
}
/** Tiroir en bois qui coulisse et cogne. */
function tiroir(g: number) {
  const dur = 0.7;
  const b = buf(dur);
  ajouter(b, bande(0.42, 96110 + g, (t) => 900 + 500 * t, 1.0, (t) => att(t, 0.05) * lisse((0.42 - t) / 0.1) * 0.5), 0);
  ajouter(b, osc(0.25, () => 150 + 20 * g, (t) => att(t, 0.001) * expo(t, 0.04) * 0.8), 0.42);
  ajouter(b, bande(0.1, 96120 + g, () => 1500, 1.4, (t) => att(t, 0.001) * expo(t, 0.015) * 0.6), 0.42);
  return fondu(salle(b, 0.08, 0.6, 0.15), 0.003, 0.06);
}
/** Papiers vidés d'un tiroir : froissement sec. */
function papier() {
  const dur = 1.2;
  const b = buf(dur);
  const r = rng(96130);
  for (let k = 0; k < 50; k++) ajouter(b, bande(0.035, 96131 + k, () => 2600 + 3800 * r(), 2, (t) => att(t, 0.001) * expo(t, 0.006 + 0.005 * r())), r() * (dur - 0.2), 0.15 + 0.25 * r());
  return fondu(b, 0.002, 0.1);
}
/** Pas qui courent sur les pavés (plus secs, plus rapprochés). */
const pasCourse = (g: number) => {
  const b = pasPierre(g + 4);
  for (let i = 0; i < b.length; i++) b[i] *= 1.2;
  return fondu(b, 0.0005, 0.04);
};
const pasPave = (g: number) => fondu(pasPierre(g), 0.0005, 0.05);
/** La rivière sous le pont (boucle de 8 s) : écoulement grave + clapotis. */
function riviere() {
  const dur = 8;
  const b = bruit(dur, 96140, () => 600, () => 0.5);
  const r = rng(96141);
  for (let k = 0; k < 60; k++) {
    const t0 = r() * (dur - 0.2);
    const f0 = 500 + r() * 900;
    ajouter(b, osc(0.08, (t) => f0 * (1 + 0.8 * (1 - expo(t, 0.02))), (t) => att(t, 0.003) * expo(t, 0.02) * 0.12), t0);
  }
  return periodique(b, (y) => passeBas(y, () => 2600));
}
/** « Clic » chaud d'une fenêtre qui s'allume : petit interrupteur + tintement chaud très bref. */
function clic(g: number) {
  const b = buf(0.5);
  ajouter(b, bande(0.03, 96150 + g, () => 2400 + 400 * g, 2.5, (t) => att(t, 0.0004) * expo(t, 0.004) * 0.8), 0);
  const f = [880, 988, 1175][g % 3];
  ajouter(b, osc(0.45, () => f, (t) => att(t, 0.004) * expo(t, 0.12) * 0.22), 0.005);
  ajouter(b, osc(0.45, () => f * 2, (t) => att(t, 0.004) * expo(t, 0.07) * 0.08), 0.005);
  return fondu(salle(b, 0.1, 0.6, 0.15), 0.0004, 0.08);
}
/** Montée de la cascade (≈ 2,4 s) : souffle chaud qui gonfle + accord qui s'ouvre. */
function montee() {
  const dur = 2.6;
  const b = swellGrave(dur);
  for (let i = 0; i < b.length; i++) b[i] *= 0.5;
  for (const [f, a] of [[220, 0.12], [277.2, 0.1], [329.6, 0.1], [440, 0.07], [554.4, 0.05]] as Array<[number, number]>) {
    ajouter(b, osc(dur, (t) => f * (1 + 0.002 * Math.sin(TAU * 4 * t)), (t) => lisse(t / 1.6) * lisse((dur - t) / 0.5) * a, (ph) => sat(Math.sin(ph) + 0.25 * Math.sin(2 * ph), 1.2)), 0);
  }
  return fondu(salle(b, 0.2, 0.8, 0.8), 0.01, 0.4);
}
/** Scintillement du fondu lumineux (âgée → jeune) : petites cloches aiguës qui montent. */
function scintille() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(96160);
  const notes = [1318.5, 1568, 1760, 2093, 2349.3, 2637];
  for (let k = 0; k < 14; k++) {
    const t0 = (k / 14) * 1.3 + r() * 0.06;
    const f = notes[Math.min(notes.length - 1, Math.floor((k / 14) * notes.length + r() * 1.5))];
    ajouter(b, osc(0.6, () => f, (t) => att(t, 0.002) * expo(t, 0.16) * 0.14), t0);
    ajouter(b, osc(0.6, () => f * 2.01, (t) => att(t, 0.002) * expo(t, 0.08) * 0.04), t0);
  }
  ajouter(b, bande(dur, 96161, (t) => 5000 + 3000 * t, 1.2, (t) => lisse(t / 0.8) * lisse((dur - t) / 0.6) * 0.06), 0);
  return fondu(salle(b, 0.25, 0.8, 0.6), 0.005, 0.3);
}
/** Porte qui grince (le souvenir : la porte s'ouvre sur la nuit). */
function grince() {
  const dur = 1.4;
  const b = buf(dur);
  ajouter(b, osc(1.2, (t) => 430 + 140 * Math.sin(TAU * 0.7 * t) + 70 * Math.sin(TAU * 6.1 * t), (t) => att(t, 0.1) * lisse((1.2 - t) / 0.4) * (0.6 + 0.4 * Math.sin(TAU * 2.7 * t)) * 0.3, (ph) => sat(Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(5 * ph), 2.0)), 0.04);
  ajouter(b, bande(1.3, 96170, () => 380, 0.6, (t) => att(t, 0.3) * lisse((1.3 - t) / 0.5) * 0.2), 0.02);
  return fondu(salle(b, 0.12, 0.7, 0.3), 0.005, 0.2);
}
/** Gazouillis de bébé (≈ 1,2 s) : deux voyelles synthétiques glissées (« a-ou »), très douces, sans mots. */
function bebe() {
  const dur = 1.2;
  const b = buf(dur);
  const voix = (t0: number, l: number, f0: number, monte: number) => {
    const s = osc(l, (t) => f0 * (1 + monte * Math.sin((Math.PI * t) / l)) * (1 + 0.02 * Math.sin(TAU * 6 * t)), (t) => att(t, 0.04) * lisse((l - t) / 0.08) * 0.5, (ph) => sat(Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph), 1.3));
    const a = filtreBande(s, 1100, 3);
    const c = filtreBande(s, 2700, 4);
    for (let i = 0; i < a.length; i++) a[i] = a[i] + 0.5 * c[i];
    ajouter(b, a, t0);
  };
  voix(0.05, 0.35, 420, 0.25);
  voix(0.48, 0.5, 470, -0.2);
  return fondu(salle(b, 0.15, 0.6, 0.2), 0.01, 0.15);
}

export function genererPrenommere(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("cloche", clocheSoir());
  w("grillons", grillons());
  w("cafe", cafe());
  w("toc-0", toc(0));
  w("toc-1", toc(1));
  w("chuchote", chuchote());
  w("tiroir-0", tiroir(0));
  w("tiroir-1", tiroir(1));
  w("papier", papier());
  w("course-a", pasCourse(0));
  w("course-b", pasCourse(1));
  w("pas-a", pasPave(0));
  w("pas-b", pasPave(1));
  w("riviere", riviere());
  w("vent", vent(8, 96180, 430));
  for (let g = 0; g < 3; g++) w(`clic-${g}`, clic(g));
  w("montee", montee());
  w("scintille", scintille());
  w("grince", grince());
  w("bebe", bebe());
}
