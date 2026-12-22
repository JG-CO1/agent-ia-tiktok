/**
 * Bruitages du lieu « kinshasa » (Muhammad Ali : ouverture à froid, Kinshasa 1974, Manille 1975, 1978) : 100 % synthétisés, déterministes, AUCUN mot,
 * AUCUNE musique, aucun échantillon externe.
 *   Boxe : aspire (l'air avant le premier coup), masse (le premier coup), gants-1..3, corps-1..2, tete, droite (la droite du K.-O., au ralenti), rate, glisse, poings,
 *   corde, corde-vibre, pas, danse, chute (le géant au sol), toile (le tapis qui tremble), sueur (gouttes en suspension), souffle, coeur.
 *   Foule : clameur, clameur-longue, oh, retenue, bravos. Objets : cloche, flash, coupe (un projecteur qu'on éteint), allume, velo, banderole, carton, ceinture,
 *   eclat, robe, marche, seau, serviette, tabouret, tambour, oreille (tête sonnée), confettis.
 *   Boucles (8 s, sans raccord) : amb-stade, amb-nuit (insectes, air chaud), amb-manille (salle close, ventilateurs), amb-usa, amb-velours (salle vide).
 * Générés par `npx tsx scripts/gen-sfx-ali-kinshasa.ts` dans video/public/sfx/ali-kinshasa/.
 */
import { SR, TAU, aigu, ajouter, att, bande, bruit, buf, cloche, ecrireSfx, expo, filtreBande, fondu, lisse, murmure, passeBas, passeHaut, periodique, reverbe, rng, sat, type Partiel } from "./synth-numbers";

const PI = Math.PI;
const cl = (dur: number, u: number) => Math.sin(PI * Math.min(1, Math.max(0, u / dur)));
/** Résonance du lieu : `humide` = part de réverbération, `queue` = secondes ajoutées. */
const piece = (b: Float32Array, humide: number, decay = 0.8, queue = 0.6) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.42);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return fondu(x, 0.0005, Math.min(0.35, queue * 0.6));
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (TAU * f(t)) / SR; b[i] = forme(ph) * amp(t); }
  return b;
}
const dans = (dst: Float32Array, src: Float32Array, a: number, gain = 1) => { const n = dst.length, o = Math.round(a * SR); for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain; };
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]], METAL: Partiel[] = [[1, 1, 1], [2.32, 0.6, 0.7], [4.25, 0.35, 0.45], [6.63, 0.2, 0.3]];
const BRONZE: Partiel[] = [[1, 1, 1], [1.51, 0.55, 0.8], [2.02, 0.6, 0.7], [2.74, 0.35, 0.5], [3.76, 0.28, 0.34], [5.12, 0.16, 0.2]];

// ------------------------------------------------------------------ Coups : gros cuir, corps, air chassé
function coup(o: { f: number; dur?: number; cuir: number; sourd: number; g: number; grave?: number; rev?: number }) {
  const d = o.dur ?? 0.5, b = buf(d);
  ajouter(b, osc(d, (t) => o.f * (1 + 1.6 * expo(t, 0.014)), (t) => att(t, 0.0012) * expo(t, 0.085) * o.sourd), 0);
  if (o.grave) ajouter(b, osc(d, (t) => o.grave! * (1 + 0.8 * expo(t, 0.035)), (t) => att(t, 0.003) * expo(t, d * 0.34) * o.sourd), 0);
  ajouter(b, bande(0.18, o.g, (t) => 1350 * expo(t, 0.08) + 320, 0.8, (t) => att(t, 0.0008) * expo(t, 0.026) * o.cuir), 0);
  ajouter(b, bruit(0.16, o.g + 5, () => 760, (t) => att(t, 0.001) * expo(t, 0.045) * o.sourd * 1.5), 0.002);
  ajouter(b, aigu(0.03, o.g + 9, (t) => expo(t, 0.004) * o.cuir * 0.2), 0);
  ajouter(b, bande(0.2, o.g + 11, (t) => 2600 - 5000 * t, 0.8, (t) => cl(0.2, t) ** 2 * o.cuir * 0.12), 0.015); // l'air qui sort du gant
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.7);
  return piece(b, o.rev ?? 0.2, 0.74, 0.4);
}
/** L'air qui s'ouvre devant le gant : aspiration lente qui monte jusqu'au contact (0,95 s). */
const aspire = () => { const b = buf(0.96), T = 0.95; ajouter(b, bande(T, 41, (t) => 160 + 1500 * (t / T) ** 2.6, 1.1, (t) => (t / T) ** 2 * 0.8), 0); ajouter(b, osc(T, (t) => 38 + 34 * (t / T) ** 2, (t) => (t / T) ** 1.7 * 0.7), 0); ajouter(b, bruit(T, 43, (t) => 300 + 500 * (t / T), (t) => (t / T) ** 3 * 1.1), 0); return fondu(b, 0.03, 0.012); };
const masse = () => { const b = buf(1.8); ajouter(b, coup({ f: 92, dur: 0.9, cuir: 1.1, sourd: 1.25, g: 51, grave: 43, rev: 0.3 }), 0); ajouter(b, osc(1.6, (t) => 41 - 6 * t, (t) => att(t, 0.01) * expo(t, 0.5) * 0.7), 0.01); return piece(b, 0.25, 0.84, 0.7); };
/** La droite : tout se coupe, l'impact, puis une longue traîne grave qui descend. */
function droite() {
  const b = buf(3.0);
  ajouter(b, coup({ f: 112, dur: 1.0, cuir: 1.4, sourd: 1.2, g: 61, grave: 47, rev: 0.35 }), 0, 1);
  ajouter(b, osc(2.7, (t) => 52 - 9 * t, (t) => att(t, 0.02) * expo(t, 0.95) * 0.8), 0.02);
  ajouter(b, bande(2.2, 67, (t) => 1100 * expo(t, 0.8) + 140, 0.7, (t) => att(t, 0.06) * expo(t, 0.7) * 0.26), 0.05);
  return piece(b, 0.42, 0.88, 0.9);
}
const rate = () => fondu(bande(0.5, 71, (t) => 380 + 1500 * cl(0.5, t), 1.0, (t) => cl(0.5, t) ** 2.2), 0.01, 0.1);
/** Cuir contre avant-bras mouillé : le coup dérape. */
const glisse = () => { const b = buf(0.6); ajouter(b, coup({ f: 180, dur: 0.2, cuir: 0.7, sourd: 0.45, g: 81, rev: 0 }), 0, 0.6); ajouter(b, bande(0.42, 83, (t) => 900 + 2300 * (t / 0.42), 1.6, (t) => cl(0.42, t) ** 1.2 * (0.75 + 0.25 * Math.sin(TAU * 47 * t)) * 0.8), 0.03); return piece(b, 0.12, 0.7, 0.2); };
const poings = () => { const b = buf(1.3); ajouter(b, coup({ f: 104, dur: 0.7, cuir: 1.2, sourd: 1.1, g: 91, grave: 52, rev: 0.3 }), 0); ajouter(b, coup({ f: 120, dur: 0.3, cuir: 0.5, sourd: 0.4, g: 97, rev: 0 }), 0.13, 0.35); ajouter(b, bruit(0.9, 99, () => 1500, (t) => att(t, 0.03) * expo(t, 0.22) * 0.25), 0.02); return piece(b, 0.3, 0.82, 0.6); };
/** Corde gainée qui se tend : grincement de chanvre et de tendeur, note grave. */
const corde = (g = 0) => { const b = buf(1.1); ajouter(b, osc(1.0, (t) => 62 + g * 7 + 12 * cl(0.6, t), (t) => att(t, 0.02) * expo(t, 0.3) * 0.8, (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p)), 0); ajouter(b, bande(0.7, 101 + g, (t) => 480 + 420 * cl(0.7, t), 8, (t) => cl(0.7, t) ** 1.2 * 0.55 * (0.5 + 0.5 * Math.sin(TAU * (19 + 8 * t) * t))), 0.02); return piece(b, 0.2, 0.76, 0.3); };
const cordeVibre = () => { const b = buf(1.2); for (const [f, v] of [[58, 1], [71, 0.7], [87, 0.5]]) ajouter(b, osc(1.1, () => f, (t) => att(t, 0.003) * expo(t, 0.26) * v * (0.7 + 0.3 * Math.sin(TAU * 11 * t)), (p) => Math.sin(p) + 0.3 * Math.sin(2 * p)), 0); return piece(b, 0.2, 0.76, 0.3); };
const pas = (g: number) => { const b = buf(0.32); ajouter(b, osc(0.26, (t) => (74 + g) * (1 + 0.8 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.06)), 0); ajouter(b, bruit(0.14, 110 + g, () => 620, (t) => expo(t, 0.032) * 0.8), 0); ajouter(b, bande(0.1, 113 + g, () => 2000, 0.8, (t) => cl(0.1, t) ** 2 * 0.18), 0.02); return piece(b, 0.2, 0.74, 0.3); };
const danse = () => { const b = buf(2.0), r = rng(5); for (let i = 0, t = 0.02; t < 1.85; i++) { ajouter(b, bande(0.1, 121 + i, () => 2100, 0.8, (x) => cl(0.1, x) ** 1.5 * 0.4), t, 0.6 + 0.4 * r()); ajouter(b, osc(0.1, () => 116, (x) => att(x, 0.002) * expo(x, 0.022) * 0.55), t + 0.02); if (i % 4 === 2) ajouter(b, osc(0.06, (x) => 1500 + 900 * x * 14, (x) => cl(0.06, x) * 0.09), t + 0.02); t += i % 3 === 2 ? 0.24 : 0.125 + 0.02 * r(); } return piece(b, 0.14, 0.7, 0.2); };
/** Cent kilos sur des planches : trois contacts (hanches, dos, nuque), le bâti du ring qui résonne. */
function chute() {
  const b = buf(3.2);
  for (const [t0, v] of [[0, 1], [0.06, 0.9], [0.16, 0.5], [0.33, 0.22]]) {
    ajouter(b, osc(2.2, (t) => 47 * (1 + 1.1 * expo(t, 0.03)), (t) => att(t, 0.002) * expo(t, 0.42) * v), t0);
    ajouter(b, osc(0.7, (t) => 121 * (1 + 0.35 * expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.1) * 0.6 * v), t0);
    ajouter(b, bruit(0.5, 131 + t0 * 100, () => 540, (t) => expo(t, 0.08) * 1.7 * v), t0);
    ajouter(b, bande(0.2, 137 + t0 * 100, () => 1700, 0.7, (t) => att(t, 0.001) * expo(t, 0.03) * 0.5 * v), t0);
  }
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], 1.5);
  return piece(b, 0.45, 0.88, 1.2);
}
/** Le tapis et la charpente qui tremblent : claquements qui s'éteignent. */
const toile = () => { const b = buf(1.6), r = rng(141); for (let i = 0; i < 16; i++) { const t0 = 0.05 + i * 0.075 + 0.012 * r(), v = Math.exp(-t0 / 0.42); ajouter(b, cloche(150 + 90 * r(), 0.25, BOIS, 0.05, { frappe: 0.2, brillance: 1800 }), t0, 0.5 * v); ajouter(b, bruit(0.09, 143 + i, () => 900, (t) => cl(0.09, t) * v), t0); } return piece(b, 0.35, 0.82, 0.6); };
/** Gouttes suspendues dans la lumière : grains de verre très doux, épars. */
const sueur = () => { const b = buf(2.4), r = rng(151); for (let i = 0; i < 46; i++) { const u = (i / 46) ** 1.3; ajouter(b, cloche(2400 + 2600 * r(), 0.28, [[1, 1, 1], [2.7, 0.3, 0.4]], 0.05, { frappe: 0.04 }), 0.03 + 1.9 * u + 0.05 * r(), 0.22 * (1 - 0.7 * u) * (0.5 + 0.5 * r())); } return piece(b, 0.55, 0.88, 0.8); };
const souffle = () => { const b = buf(2.0); ajouter(b, bande(0.8, 161, (t) => 820 + 700 * (t / 0.8), 1.4, (t) => cl(0.8, t) ** 1.4 * 0.45), 0); ajouter(b, bande(1.05, 163, (t) => 640 - 230 * t, 1.1, (t) => att(t, 0.08) * cl(1.05, t + 0.2) ** 1.2 * 0.8), 0.88); return b; };
const coeur = () => { const b = buf(1.0); for (const [t0, v] of [[0, 1], [0.27, 0.7]]) { ajouter(b, osc(0.3, (t) => 52 * (1 + 0.8 * expo(t, 0.03)), (t) => att(t, 0.006) * expo(t, 0.075) * v), t0); ajouter(b, bruit(0.1, 165, () => 250, (t) => expo(t, 0.03) * v), t0); } return b; };

// ------------------------------------------------------------------ Foule : voix ouvertes, sans aucun mot
function foule(o: { dur: number; n: number; f: [number, number]; monte: number; tombe: number; g: number; voy?: number; souffle?: number; loin?: number }) {
  const b = buf(o.dur), r = rng(o.g), brut = buf(o.dur);
  for (let v = 0; v < o.n; v++) {
    const f0 = o.f[0] * (o.f[1] / o.f[0]) ** r(), t0 = r() * o.monte * 0.8, d = o.dur * (0.55 + 0.45 * r()), vib = 4 + 3 * r(), a = 0.5 + 0.5 * r(), gl = 0.12 + 0.22 * r(), ph = r() * 6;
    let p = r();
    const i0 = Math.round(t0 * SR), i1 = Math.min(b.length, Math.round(d * SR));
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / SR, u = t / (d - t0), f = f0 * (1 + gl * Math.sin(PI * Math.min(1, u * 1.6)) - 0.1 * u + 0.02 * Math.sin(TAU * vib * t + ph));
      p = (p + f / SR) % 1;
      brut[i] += (p < 0.55 ? Math.sin((PI * p) / 0.55) ** 2 * 1.5 - 0.41 : -0.41) * a * Math.min(1, t / 0.12) * Math.min(1, (1 - u) * 3);
    }
  }
  const k = o.voy ?? 1, s = o.souffle ?? 0.45;
  for (const [fc, a, q] of [[620 * k, 1, 3], [1080 * k, 0.75, 4], [2500, 0.18, 5]]) ajouter(b, filtreBande(brut, fc, q), 0, a / Math.sqrt(o.n));
  ajouter(b, bande(o.dur, o.g + 1, (t) => 780 + 260 * Math.sin(t * 2.1), 0.6, (t) => s * (0.8 + 0.2 * Math.sin(TAU * 5.3 * t))), 0);
  ajouter(b, bruit(o.dur, o.g + 3, () => 260, () => s * 1.4), 0); // la masse d'un stade
  ajouter(b, bande(o.dur, o.g + 2, () => 2200, 0.9, (t) => s * 0.35 * (0.75 + 0.25 * Math.sin(TAU * 7.1 * t + 1))), 0);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / o.monte) * (t > o.dur - o.tombe ? lisse((o.dur - t) / o.tombe) : 1); }
  if (o.loin) passeBas(b, () => o.loin!);
  return piece(b, 0.45, 0.88, 1.1);
}
/** Tout le stade inspire en même temps. */
const retenue = () => { const b = buf(1.5); ajouter(b, bande(1.4, 171, (t) => 500 + 1100 * (t / 1.4), 0.9, (t) => cl(1.4, t) ** 1.3 * 0.7), 0); ajouter(b, bruit(1.4, 173, () => 420, (t) => cl(1.4, t) ** 2), 0); return piece(b, 0.5, 0.88, 0.7); };
function bravos(dur: number, n: number, g: number) {
  const b = buf(dur), r = rng(g);
  for (let p = 0; p < n; p++) { const per = 0.2 + 0.07 * r(), f = 850 + 1500 * r(), v = 0.35 + 0.65 * r(); for (let t = r() * per, k = 0; t < dur - 0.08; t += per * (0.94 + 0.12 * r()), k++) ajouter(b, bande(0.045, g + p * 31 + k, () => f, 1.3, (x) => att(x, 0.0008) * expo(x, 0.009) * v), t); }
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / 0.35) * lisse((dur - t) / 0.9); }
  return piece(b, 0.35, 0.82, 0.6);
}

// ------------------------------------------------------------------ Objets
const toc = (f: number, d: number, g: number) => { const b = buf(d); ajouter(b, cloche(f, d, BOIS, 0.05, { frappe: 0.3, brillance: 3000 }), 0, 0.6); ajouter(b, osc(Math.min(0.2, d), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bruit(0.06, g, () => 2400, (t) => expo(t, 0.008) * 0.7), 0); return b; };
const gong = () => { const b = buf(3.0); ajouter(b, cloche(696, 2.8, BRONZE, 1.05, { frappe: 0.5, brillance: 6000 }), 0); ajouter(b, aigu(0.02, 181, (t) => expo(t, 0.003) * 0.5), 0); return piece(b, 0.35, 0.86, 0.9); };
const flash = () => { const b = buf(0.4); ajouter(b, aigu(0.05, 191, (t) => att(t, 0.0005) * expo(t, 0.008)), 0); ajouter(b, bande(0.14, 193, () => 2500, 1, (t) => expo(t, 0.022) * 0.9), 0.002); ajouter(b, osc(0.3, (t) => 5000 + 2600 * t, (t) => att(t, 0.05) * expo(t, 0.12) * 0.05), 0.03); return piece(b, 0.2, 0.76, 0.3); };
/** Gros disjoncteur de stade : claquement, tôle, filament qui meurt. */
const coupe = (g: number) => { const b = buf(1.2); ajouter(b, toc(132 - 6 * g, 0.3, 201 + g), 0, 1.1); ajouter(b, cloche(286 - 14 * g, 0.9, METAL, 0.2, { frappe: 0.35 }), 0.004, 0.35); ajouter(b, osc(0.8, (t) => 100 - 46 * t, (t) => expo(t, 0.2) * 0.35, (p) => Math.tanh(3 * Math.sin(p))), 0.01); return piece(b, 0.6, 0.9, 1.1); };
const allume = () => { const b = buf(2.4); ajouter(b, toc(148, 0.3, 211), 0, 1); ajouter(b, cloche(306, 1.2, METAL, 0.3, { frappe: 0.3 }), 0.005, 0.35); ajouter(b, osc(2.2, (t) => 100 + 2 * expo(t, 0.2), (t) => att(t, 0.08) * expo(t, 0.9) * 0.22, (p) => Math.tanh(3 * Math.sin(p))), 0.05); return piece(b, 0.45, 0.88, 0.9); };
/** Roue libre qui ralentit, puis un seul tintement de sonnette, minuscule. */
const velo = () => { const b = buf(4.2); for (let i = 0, t = 0.05; t < 2.9; i++) { ajouter(b, bande(0.014, 221 + i, () => 3000, 3, (x) => expo(x, 0.0032) * 0.7), t, 1 - 0.2 * (t / 2.9)); t += 0.055 + 0.03 * (t / 2.9) + 0.09 * (t / 2.9) ** 4; } for (const t0 of [3.05, 3.2]) ajouter(b, cloche(2093, 1.0, [[1, 1, 1], [2.01, 0.5, 0.6], [3.02, 0.25, 0.4]], 0.28, { frappe: 0.12, brillance: 6000 }), t0, 0.3); return piece(b, 0.5, 0.9, 1.2); };
const banderole = () => { const b = buf(1.7); for (let i = 0; i < 7; i++) ajouter(b, bruit(0.2, 231 + i, () => 700 + 500 * Math.sin(i * 2.3) ** 2, (t) => cl(0.2, t) ** 1.6 * (0.5 + 0.5 * Math.sin(i * 1.7) ** 2)), 0.02 + i * 0.21); ajouter(b, bande(1.6, 239, () => 420, 0.7, (t) => cl(1.6, t) * 0.25), 0); return piece(b, 0.25, 0.8, 0.4); };
const carton = () => { const b = buf(0.5); ajouter(b, bande(0.22, 241, (t) => 900 + 900 * t, 0.9, (t) => cl(0.22, t) ** 2 * 0.6), 0); ajouter(b, osc(0.2, () => 88, (t) => cl(0.2, t) * 0.3), 0.05); ajouter(b, toc(260, 0.16, 243), 0.2, 0.5); return piece(b, 0.2, 0.76, 0.3); };
const tintement = (fs: number[], g: number, dur: number, etal: number) => { const b = buf(dur), r = rng(g); fs.forEach((f, i) => ajouter(b, cloche(f, dur * 0.8, METAL, 0.16, { frappe: 0.12, brillance: 6000 }), i * etal * (0.7 + 0.6 * r()), 0.6 - 0.05 * i)); return piece(b, 0.28, 0.82, 0.5); };
const ceintureB = () => { const b = buf(1.4); ajouter(b, bande(0.35, 251, () => 700, 0.8, (t) => cl(0.35, t) ** 2 * 0.5), 0); ajouter(b, tintement([1180, 1580, 930, 1410, 1780], 253, 1.1, 0.07), 0.12, 0.8); return b; };
const eclat = () => { const b = buf(2.2); [1175, 1568, 2349, 3136].forEach((f, i) => ajouter(b, cloche(f, 1.6, [[1, 1, 1], [2, 0.4, 0.6], [3, 0.2, 0.4]], 0.45, { frappe: 0.06 }), 0.05 * i, 0.4 - 0.06 * i)); return piece(b, 0.45, 0.88, 0.9); };
const robe = () => { const b = buf(0.8); ajouter(b, bruit(0.4, 261, () => 1300, (t) => cl(0.4, t) ** 1.6 * 0.7), 0); ajouter(b, bruit(0.35, 263, () => 1000, (t) => cl(0.35, t) ** 1.6 * 0.5), 0.34); return b; };
const marche = (g: number) => { const b = buf(0.34); ajouter(b, toc(108, 0.32, g), 0); ajouter(b, bande(0.2, g + 3, () => 480, 5, (t) => cl(0.2, t) * 0.12), 0.09); return piece(b, 0.25, 0.78, 0.3); };
const seau = () => { const b = buf(0.9); ajouter(b, cloche(420, 0.8, METAL, 0.16, { frappe: 0.2 }), 0, 0.5); for (const [t0, f, v] of [[0.12, 900, 1], [0.42, 1150, 0.7]]) ajouter(b, osc(0.12, (t) => f * (1 + 4 * t), (t) => att(t, 0.002) * expo(t, 0.022) * v), t0); return piece(b, 0.35, 0.82, 0.6); };
const serviette = () => { const b = buf(0.7); ajouter(b, bruit(0.28, 271, (t) => 700 + 2200 * (t / 0.28), (t) => (t / 0.28) ** 1.5 * 0.7), 0); ajouter(b, bande(0.1, 273, () => 1500, 0.8, (t) => att(t, 0.001) * expo(t, 0.022) * 1.1), 0.28); return piece(b, 0.3, 0.8, 0.4); };
const tabouret = () => { const b = buf(0.8); ajouter(b, bande(0.55, 281, (t) => 340 + 60 * Math.sin(t * 40), 9, (t) => cl(0.55, t) ** 2 * (0.5 + 0.5 * Math.sin(TAU * 19 * t)) * 0.9), 0); ajouter(b, toc(170, 0.2, 283), 0.46, 0.5); return piece(b, 0.3, 0.8, 0.4); };
const tambour = (f: number, g: number) => { const b = buf(0.5); ajouter(b, osc(0.45, (t) => f * (1 + 0.35 * expo(t, 0.02)), (t) => att(t, 0.0015) * expo(t, 0.11)), 0); ajouter(b, bande(0.06, g, () => 1300, 0.9, (t) => expo(t, 0.01) * 0.5), 0); return piece(b, 0.2, 0.76, 0.3); };
/** Tête sonnée : sifflement d'oreille, sang qui bat, tout le reste au loin. */
const oreille = () => { const b = buf(2.4); ajouter(b, osc(2.3, () => 3120, (t) => att(t, 0.25) * expo(t, 1.3) * 0.12), 0); ajouter(b, bruit(2.3, 291, () => 240, (t) => att(t, 0.2) * (0.6 + 0.4 * Math.sin(TAU * 1.25 * t))), 0); for (let i = 0; i < 3; i++) ajouter(b, coeur(), 0.1 + 0.76 * i, 0.8); return fondu(b, 0.05, 0.4); };
const confettis = () => { const b = buf(2.0), r = rng(301); for (let i = 0; i < 90; i++) ajouter(b, bande(0.03, 303 + i, () => 3600, 1, (t) => cl(0.03, t) * 0.12 * (1 - i / 110)), 1.9 * r() * (i / 90) ** 0.6); return piece(b, 0.25, 0.8, 0.5); };

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function rumeur(o: { voix: number; g: number; grave: number; coupe: number; rev: number; claps?: number; plus?: (y: Float32Array) => void }) {
  const m = murmure(8, o.g, o.voix), n = m.length, r = rng(o.g + 7);
  let c = 0;
  for (let i = 0; i < n; i++) c = Math.max(c, Math.abs(m[i]));
  for (let i = 0; i < n; i++) m[i] /= c || 1;
  for (let k = 0; k < (o.claps ?? 0); k++) dans(m, bande(0.05, o.g + 40 + k, () => 900 + 900 * r(), 1.2, (x) => att(x, 0.001) * expo(x, 0.01)), 8 * r(), 0.2 + 0.2 * r());
  let y = periodique(m, (b) => { const w = reverbe(b, 0.88, 0.45); for (let i = 0; i < b.length; i++) b[i] = b[i] * (1 - o.rev) + w[i] * o.rev * 1.4; return b; });
  y = periodique(y, (b) => passeBas(b, () => o.coupe));
  const blanc = new Float32Array(n), q = rng(o.g + 9);
  for (let i = 0; i < n; i++) blanc[i] = q() * 2 - 1;
  const gr = periodique(blanc, (b) => passeBas(passeBas(b, () => 190), () => 190));
  for (let i = 0; i < n; i++) y[i] += gr[i] * o.grave * (0.85 + 0.15 * Math.sin((TAU * 2 * i) / n));
  o.plus?.(y);
  return y;
}
/** Nuit tropicale : insectes par vagues, air chaud, câble qui bourdonne. */
function nuit() {
  const n = Math.round(8 * SR), b = new Float32Array(n), r = rng(401), y = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const air = periodique(b, (x) => filtreBande(x, 300, 0.7)), a = periodique(b, (x) => filtreBande(x, 4300, 9)), c = periodique(b, (x) => filtreBande(x, 5400, 12));
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] = air[i] * 0.2 + a[i] * 0.5 * (0.5 + 0.5 * Math.sin(TAU * 17 * t)) * (0.55 + 0.45 * Math.sin((TAU * 3 * i) / n)) + c[i] * 0.35 * (0.5 + 0.5 * Math.sin(TAU * 23 * t)) * (0.5 + 0.5 * Math.sin((TAU * 2 * i) / n + 2)) + 0.02 * Math.sin(TAU * 100 * t); }
  return y;
}
/** Ventilateurs de plafond : pales lentes, moteur, palier qui couine à peine. */
const ventilos = (y: Float32Array) => { const n = y.length, r = rng(411), w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = r() * 2 - 1; const s = periodique(w, (b) => filtreBande(b, 420, 0.8)); for (let i = 0; i < n; i++) { const t = i / SR; y[i] = y[i] * 0.8 + s[i] * 0.55 * (0.35 + 0.65 * Math.sin(PI * 3.25 * t) ** 6) + 0.04 * (Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t)); } for (let k = 0; k < 6; k++) dans(y, osc(0.12, (t) => 1180 + 300 * t, (t) => cl(0.12, t) * 0.03), 0.4 + k * 1.3333); };
function velours() {
  const n = Math.round(8 * SR), b = new Float32Array(n), r = rng(421), y = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const air = periodique(b, (x) => filtreBande(x, 340, 0.7)), hi = periodique(b, (x) => passeHaut(x, 4500));
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] = air[i] * 0.2 + hi[i] * 0.02 + 0.09 * (Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t)) * (0.8 + 0.2 * Math.sin(TAU * 0.375 * t)); }
  return y;
}

export function genererAliKinshasa(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("aspire", aspire()); S("masse", masse(), 0.8);
  S("gants-1", coup({ f: 128, cuir: 1.1, sourd: 1, g: 11, grave: 60 })); S("gants-2", coup({ f: 142, cuir: 1.2, sourd: 0.9, g: 17, grave: 66 })); S("gants-3", coup({ f: 116, cuir: 1, sourd: 1.1, g: 23, grave: 56 }));
  S("corps-1", coup({ f: 84, cuir: 0.4, sourd: 1.2, g: 29, grave: 52 })); S("corps-2", coup({ f: 94, cuir: 0.5, sourd: 1.15, g: 31, grave: 56 })); S("tete", coup({ f: 158, cuir: 1.35, sourd: 0.8, g: 37, dur: 0.6, grave: 70, rev: 0.3 }));
  S("droite", droite(), 0.8); S("rate", rate()); S("glisse", glisse()); S("poings", poings(), 0.75); S("corde", corde(0)); S("corde-2", corde(1)); S("corde-vibre", cordeVibre());
  S("pas-1", pas(0)); S("pas-2", pas(9)); S("danse", danse()); S("chute", chute(), 0.85); S("toile", toile()); S("sueur", sueur(), 0.5); S("souffle", souffle()); S("coeur", coeur());
  S("clameur", foule({ dur: 3.0, n: 60, f: [110, 360], monte: 0.45, tombe: 1.5, g: 601 })); S("clameur-longue", foule({ dur: 6.4, n: 90, f: [105, 420], monte: 0.3, tombe: 2.8, g: 611, souffle: 0.55 })); S("oh", foule({ dur: 1.8, n: 56, f: [105, 290], monte: 0.16, tombe: 1.3, g: 621, voy: 0.72, souffle: 0.55 }));
  S("retenue", retenue(), 0.6); S("bravos", bravos(3.4, 50, 631));
  S("cloche", gong()); S("flash", flash()); for (let i = 0; i < 6; i++) S(`coupe-${i + 1}`, coupe(i)); S("allume", allume()); S("velo", velo(), 0.6); S("banderole", banderole()); S("carton", carton());
  S("ceinture", ceintureB()); S("eclat", eclat(), 0.6); S("robe", robe()); S("marche-1", marche(341)); S("marche-2", marche(347)); S("seau", seau()); S("serviette", serviette()); S("tabouret", tabouret());
  S("tambour-1", tambour(98, 351)); S("tambour-2", tambour(147, 357)); S("oreille", oreille(), 0.6); S("confettis", confettis(), 0.5);
  S("amb-stade", rumeur({ voix: 34, g: 701, grave: 1.3, coupe: 1900, rev: 0.75, claps: 30 }), 0.6); S("amb-nuit", nuit(), 0.45); S("amb-manille", rumeur({ voix: 20, g: 711, grave: 0.6, coupe: 1500, rev: 0.45, claps: 10, plus: ventilos }), 0.6);
  S("amb-usa", rumeur({ voix: 26, g: 721, grave: 0.8, coupe: 2300, rev: 0.6, claps: 34 }), 0.6); S("amb-velours", velours(), 0.4);
}
