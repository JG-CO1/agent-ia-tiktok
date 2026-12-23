/**
 * Bruitages du lieu « stade98 » (Zinédine Zidane : ouverture à froid, Turin, l'été 98, la finale, le Ballon d'or, 2000) : 100 % synthétisés, déterministes,
 * AUCUN mot, AUCUNE musique, aucun échantillon externe.
 *   Ballon : tete-lente (la tête au ralenti), tete-1..2, frappe-1..2, frappe-corner, jongle-1..2, passe-1..3 (sur les pavés), semelle, conduite, filet-1..3.
 *   Corps : aspire (l'air avant le contact), souffle, souffle-court, halete, coeur, gouttes, saut, reception, plongeon, herbe-1..2, boue-1..2, course, crampons-1..2,
 *   mains-herbe, tape (la main sur l'épaule), front (la main au front), tissu.
 *   Foule : but, but-long, clameur, oh, retenue, bravos, eteint (tout le stade qui s'éloigne). Objets : sifflet, sifflet-double, carton, flash, tableau, rampe, survol,
 *   argent, or, confettis, clocher, porte, assiettes, fanions, tele, klaxon-1..2, micros, signe (le halo doré : tête et pied gauche), metamorphose, alu, rideau.
 *   Boucles (8 s, sans raccord) : amb-stade, amb-pluie, amb-nuit, amb-rue, amb-tunnel, amb-vide.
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

// ------------------------------------------------------------------ Le ballon : vessie qui sonne (note brève qui descend), cuir qui claque
function balle(o: { f: number; cuir: number; corps: number; g: number; dur?: number; grave?: number; rev?: number; sat?: number }) {
  const d = o.dur ?? 0.4, b = buf(d);
  ajouter(b, osc(d, (t) => o.f * (1 + 0.9 * expo(t, 0.012)), (t) => att(t, 0.0012) * expo(t, 0.055) * o.corps), 0);
  ajouter(b, osc(Math.min(d, 0.22), (t) => o.f * 2.35 * (1 + 0.3 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.028) * o.corps * 0.4), 0);
  if (o.grave) ajouter(b, osc(d, (t) => o.grave! * (1 + 0.7 * expo(t, 0.03)), (t) => att(t, 0.003) * expo(t, d * 0.35) * o.corps), 0);
  ajouter(b, bande(0.14, o.g, (t) => 1500 * expo(t, 0.06) + 420, 0.8, (t) => att(t, 0.0007) * expo(t, 0.018) * o.cuir), 0);
  ajouter(b, aigu(0.02, o.g + 7, (t) => expo(t, 0.003) * o.cuir * 0.16), 0);
  for (let i = 0; i < b.length; i++) b[i] = sat(b[i], o.sat ?? 1.4);
  return piece(b, o.rev ?? 0.22, 0.78, 0.45);
}
/** La tête au ralenti : le contact mat, l'os, puis une longue traîne grave et l'air qui se referme. */
function teteLente() {
  const b = buf(2.6);
  ajouter(b, balle({ f: 142, cuir: 1.6, corps: 1.3, g: 11, dur: 0.9, grave: 48, rev: 0, sat: 1.8 }), 0, 1.9);
  ajouter(b, osc(2.3, (t) => 54 - 8 * t, (t) => att(t, 0.03) * expo(t, 0.7) * 0.5), 0.02);
  ajouter(b, bande(1.8, 13, (t) => 900 * expo(t, 0.7) + 150, 0.7, (t) => att(t, 0.05) * expo(t, 0.55) * 0.22), 0.04);
  return piece(b, 0.2, 0.86, 0.9);
}
/** Le filet : la maille qui se tend d'un coup, puis le cordage qui frotte et retombe. */
function filet(g: number, dur = 1.3) {
  const b = buf(dur), r = rng(g);
  ajouter(b, bande(0.3, g + 1, (t) => 2600 * expo(t, 0.16) + 700, 0.9, (t) => att(t, 0.004) * expo(t, 0.075) * 1.1), 0);
  ajouter(b, osc(0.35, (t) => 96 * (1 + 0.4 * expo(t, 0.03)), (t) => att(t, 0.004) * expo(t, 0.09) * 0.7), 0);
  for (let i = 0; i < 34; i++) { const u = (i / 34) ** 1.2; ajouter(b, bande(0.05, g + 5 + i, () => 1700 + 1900 * r(), 1.6, (t) => cl(0.05, t) ** 2), 0.05 + (dur - 0.25) * u, 0.42 * (1 - u) * (0.4 + 0.6 * r())); }
  ajouter(b, cloche(410 + 40 * r(), 0.5, METAL, 0.1, { frappe: 0.1 }), 0.03, 0.12);
  return piece(b, 0.25, 0.8, 0.5);
}
const conduiteB = () => { const b = buf(2.4); for (let i = 0, t = 0.03; t < 2.1; i++) { ajouter(b, balle({ f: 150 + 12 * (i % 3), cuir: 0.5, corps: 0.7, g: 31 + i, dur: 0.18, rev: 0 }), t, 0.8 + 0.2 * (i % 2)); ajouter(b, bruit(0.12, 41 + i, () => 900, (x) => cl(0.12, x) ** 1.5 * 0.35), t + 0.05); t += 0.36 + 0.04 * (i % 2); } return piece(b, 0.12, 0.72, 0.3); };

// ------------------------------------------------------------------ Le corps
/** L'air qui s'ouvre avant le contact : aspiration lente qui monte et se coupe net (1,2 s). */
const aspire = () => { const T = 1.2, b = buf(T + 0.01); ajouter(b, bande(T, 51, (t) => 150 + 1700 * (t / T) ** 2.8, 1.1, (t) => (t / T) ** 2.2 * 0.75), 0); ajouter(b, osc(T, (t) => 36 + 38 * (t / T) ** 2, (t) => (t / T) ** 1.8 * 0.75), 0); ajouter(b, bruit(T, 53, (t) => 280 + 520 * (t / T), (t) => (t / T) ** 3 * 1.0), 0); return fondu(b, 0.04, 0.01); };
const souffle = () => { const b = buf(2.1); ajouter(b, bande(0.85, 61, (t) => 780 + 760 * (t / 0.85), 1.4, (t) => cl(0.85, t) ** 1.4 * 0.42), 0); ajouter(b, bande(1.1, 63, (t) => 640 - 230 * t, 1.1, (t) => att(t, 0.08) * cl(1.1, t + 0.2) ** 1.2 * 0.8), 0.92); return b; };
const souffleCourt = () => { const b = buf(0.6); ajouter(b, bande(0.5, 65, (t) => 900 - 500 * t, 1.1, (t) => att(t, 0.03) * expo(t, 0.14)), 0); ajouter(b, bruit(0.3, 67, () => 500, (t) => att(t, 0.02) * expo(t, 0.07) * 0.6), 0); return fondu(b, 0.004, 0.1); };
/** Essoufflé, plié en deux : quatre respirations courtes, serrées. */
const halete = () => { const b = buf(2.6); for (let i = 0; i < 4; i++) { ajouter(b, bande(0.24, 71 + i, (t) => 1000 + 900 * (t / 0.24), 1.3, (t) => cl(0.24, t) ** 1.3 * 0.5), i * 0.62); ajouter(b, bande(0.34, 81 + i, (t) => 760 - 420 * t, 1.0, (t) => att(t, 0.03) * cl(0.34, t + 0.06) ** 1.2), 0.27 + i * 0.62); } return fondu(b, 0.01, 0.15); };
const coeur = () => { const b = buf(1.0); for (const [t0, v] of [[0, 1], [0.27, 0.7]]) { ajouter(b, osc(0.3, (t) => 52 * (1 + 0.8 * expo(t, 0.03)), (t) => att(t, 0.006) * expo(t, 0.075) * v), t0); ajouter(b, bruit(0.1, 91, () => 250, (t) => expo(t, 0.03) * v), t0); } return b; };
/** Gouttes de sueur suspendues dans la lumière. */
const gouttes = () => { const b = buf(3.2), r = rng(95); for (let i = 0; i < 40; i++) { const u = i / 40; ajouter(b, cloche(2300 + 2700 * r(), 0.3, [[1, 1, 1], [2.7, 0.3, 0.4]], 0.05, { frappe: 0.04 }), 0.03 + 2.7 * u + 0.06 * r(), 0.2 * (1 - 0.6 * u) * (0.4 + 0.6 * r())); } return piece(b, 0.6, 0.9, 0.9); };
const sautB = () => { const b = buf(0.8); ajouter(b, bruit(0.12, 101, () => 520, (t) => expo(t, 0.03)), 0); ajouter(b, osc(0.2, (t) => 86 * (1 + 0.6 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.05) * 0.8), 0); ajouter(b, bande(0.6, 103, (t) => 420 + 900 * cl(0.6, t), 0.9, (t) => cl(0.6, t) ** 1.8 * 0.5), 0.08); return piece(b, 0.12, 0.72, 0.2); };
const reception = () => { const b = buf(0.6); for (const [t0, v] of [[0, 1], [0.05, 0.7]]) { ajouter(b, osc(0.4, (t) => 64 * (1 + 0.9 * expo(t, 0.025)), (t) => att(t, 0.003) * expo(t, 0.085) * v), t0); ajouter(b, bruit(0.2, 107, () => 700, (t) => expo(t, 0.045) * v), t0); } return piece(b, 0.16, 0.74, 0.3); };
/** Le gardien qui s'étale : appui, corps dans l'herbe, glissade. */
const plongeonB = () => { const b = buf(1.5); ajouter(b, bruit(0.12, 111, () => 600, (t) => expo(t, 0.03) * 0.7), 0); ajouter(b, bande(0.4, 113, (t) => 500 + 700 * cl(0.4, t), 0.9, (t) => cl(0.4, t) ** 2 * 0.35), 0.05); ajouter(b, osc(0.5, (t) => 58 * (1 + 0.9 * expo(t, 0.03)), (t) => att(t, 0.004) * expo(t, 0.12) * 1.1), 0.5); ajouter(b, bruit(0.7, 117, (t) => 1500 - 1100 * t, (t) => att(t, 0.01) * expo(t, 0.2) * 0.8), 0.5); return piece(b, 0.18, 0.76, 0.4); };
const herbe = (g: number) => { const b = buf(0.3); ajouter(b, osc(0.2, (t) => (70 + g) * (1 + 0.7 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.05) * 0.8), 0); ajouter(b, bande(0.18, 121 + g, (t) => 2300 - 4000 * t, 0.7, (t) => att(t, 0.004) * expo(t, 0.05) * 0.5), 0.004); return piece(b, 0.1, 0.7, 0.2); };
const boue = (g: number) => { const b = buf(0.42); ajouter(b, osc(0.24, (t) => (62 + g) * (1 + 0.8 * expo(t, 0.02)), (t) => att(t, 0.003) * expo(t, 0.055)), 0); ajouter(b, bande(0.2, 131 + g, (t) => 700 + 1500 * t, 1.6, (t) => att(t, 0.004) * expo(t, 0.055) * 0.8), 0); ajouter(b, bande(0.14, 137 + g, (t) => 500 + 2600 * t, 3, (t) => cl(0.14, t) ** 1.5 * 0.4), 0.17); return piece(b, 0.1, 0.7, 0.2); };
const courseB = () => { const b = buf(2.2); for (let i = 0; i < 7; i++) ajouter(b, herbe((i * 5) % 11), 0.02 + i * 0.29, 0.75 + 0.25 * (i % 2)); return b; };
const crampon = (g: number) => { const b = buf(0.36), r = rng(141 + g); for (let i = 0; i < 6; i++) ajouter(b, cloche(1500 + 1300 * r(), 0.09, BOIS, 0.012, { frappe: 0.5, brillance: 5000 }), 0.05 * r() * (i > 2 ? 1.4 : 0.4), 0.5); ajouter(b, osc(0.18, (t) => (92 + g) * (1 + 0.5 * expo(t, 0.015)), (t) => att(t, 0.002) * expo(t, 0.04) * 0.7), 0); return piece(b, 0.5, 0.86, 0.7); };
const mainsHerbe = () => { const b = buf(0.8); for (const t0 of [0, 0.13]) { ajouter(b, osc(0.3, (t) => 74 * (1 + 0.6 * expo(t, 0.02)), (t) => att(t, 0.004) * expo(t, 0.06)), t0); ajouter(b, bande(0.3, 151 + t0 * 50, (t) => 1900 - 3000 * t, 0.8, (t) => att(t, 0.01) * expo(t, 0.09) * 0.6), t0); } return piece(b, 0.08, 0.7, 0.2); };
const tape = () => { const b = buf(0.5); ajouter(b, osc(0.25, (t) => 118 * (1 + 0.5 * expo(t, 0.015)), (t) => att(t, 0.003) * expo(t, 0.05)), 0); ajouter(b, bruit(0.2, 157, () => 1100, (t) => att(t, 0.004) * expo(t, 0.05) * 0.7), 0); ajouter(b, bruit(0.3, 159, () => 1300, (t) => cl(0.3, t) ** 2 * 0.3), 0.12); return piece(b, 0.12, 0.72, 0.2); };
const front = () => { const b = buf(0.5); ajouter(b, osc(0.18, (t) => 176 * (1 + 0.4 * expo(t, 0.01)), (t) => att(t, 0.002) * expo(t, 0.035)), 0); ajouter(b, bande(0.08, 161, () => 1300, 0.9, (t) => att(t, 0.001) * expo(t, 0.016) * 0.7), 0); ajouter(b, osc(0.16, (t) => 168 * (1 + 0.4 * expo(t, 0.01)), (t) => att(t, 0.002) * expo(t, 0.03) * 0.6), 0.17); return piece(b, 0.3, 0.82, 0.4); };
const tissu = () => { const b = buf(0.8); ajouter(b, bruit(0.4, 163, () => 1300, (t) => cl(0.4, t) ** 1.6 * 0.7), 0); ajouter(b, bruit(0.35, 167, () => 1000, (t) => cl(0.35, t) ** 1.6 * 0.5), 0.34); return b; };

// ------------------------------------------------------------------ Foule : voix ouvertes, sans aucun mot
function foule(o: { dur: number; n: number; f: [number, number]; monte: number; tombe: number; g: number; voy?: number; souffle?: number; loin?: number }) {
  const b = buf(o.dur), r = rng(o.g), brut = buf(o.dur);
  for (let v = 0; v < o.n; v++) {
    const f0 = o.f[0] * (o.f[1] / o.f[0]) ** r(), t0 = r() * o.monte * 0.8, d = o.dur * (0.55 + 0.45 * r()), vib = 4 + 3 * r(), a = 0.5 + 0.5 * r(), gl = 0.12 + 0.22 * r(), ph = r() * 6, i0 = Math.round(t0 * SR), i1 = Math.min(b.length, Math.round(d * SR));
    let p = r();
    for (let i = i0; i < i1; i++) { const t = (i - i0) / SR, u = t / (d - t0), f = f0 * (1 + gl * Math.sin(PI * Math.min(1, u * 1.6)) - 0.1 * u + 0.02 * Math.sin(TAU * vib * t + ph)); p = (p + f / SR) % 1; brut[i] += (p < 0.55 ? Math.sin((PI * p) / 0.55) ** 2 * 1.5 - 0.41 : -0.41) * a * Math.min(1, t / 0.12) * Math.min(1, (1 - u) * 3); }
  }
  const k = o.voy ?? 1, s = o.souffle ?? 0.45;
  for (const [fc, a, q] of [[640 * k, 1, 3], [1120 * k, 0.75, 4], [2500, 0.18, 5]]) ajouter(b, filtreBande(brut, fc, q), 0, a / Math.sqrt(o.n));
  ajouter(b, bande(o.dur, o.g + 1, (t) => 780 + 260 * Math.sin(t * 2.1), 0.6, (t) => s * (0.8 + 0.2 * Math.sin(TAU * 5.3 * t))), 0);
  ajouter(b, bruit(o.dur, o.g + 3, () => 260, () => s * 1.5), 0);
  ajouter(b, bande(o.dur, o.g + 2, () => 2200, 0.9, (t) => s * 0.35 * (0.75 + 0.25 * Math.sin(TAU * 7.1 * t + 1))), 0);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / o.monte) * (t > o.dur - o.tombe ? lisse((o.dur - t) / o.tombe) : 1); }
  if (o.loin) passeBas(b, () => o.loin!);
  return piece(b, 0.5, 0.9, 1.3);
}
const retenue = () => { const b = buf(1.5); ajouter(b, bande(1.4, 171, (t) => 500 + 1100 * (t / 1.4), 0.9, (t) => cl(1.4, t) ** 1.3 * 0.7), 0); ajouter(b, bruit(1.4, 173, () => 420, (t) => cl(1.4, t) ** 2), 0); return piece(b, 0.5, 0.9, 0.7); };
/** Tout le stade s'éloigne : la clameur glisse derrière une porte qui se ferme. */
const eteint = () => { const b = foule({ dur: 2.6, n: 50, f: [110, 340], monte: 0.05, tombe: 2.2, g: 641 }); passeBas(b, (t) => 180 + 2600 * expo(t, 0.55)); return fondu(b, 0.01, 0.6); };
function bravos(dur: number, n: number, g: number, rev = 0.35) {
  const b = buf(dur), r = rng(g);
  for (let p = 0; p < n; p++) { const per = 0.2 + 0.07 * r(), f = 850 + 1500 * r(), v = 0.35 + 0.65 * r(); for (let t = r() * per, k = 0; t < dur - 0.08; t += per * (0.94 + 0.12 * r()), k++) ajouter(b, bande(0.045, g + p * 31 + k, () => f, 1.3, (x) => att(x, 0.0008) * expo(x, 0.009) * v), t); }
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] *= lisse(t / 0.35) * lisse((dur - t) / 0.9); }
  return piece(b, rev, 0.82, 0.6);
}

// ------------------------------------------------------------------ Objets
const toc = (f: number, d: number, g: number) => { const b = buf(d); ajouter(b, cloche(f, d, BOIS, 0.05, { frappe: 0.3, brillance: 3000 }), 0, 0.6); ajouter(b, osc(Math.min(0.2, d), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.045)), 0); ajouter(b, bruit(0.06, g, () => 2400, (t) => expo(t, 0.008) * 0.7), 0); return b; };
/** Sifflet à bille : deux notes serrées, roulement de la bille. */
const sifflet = (coups: Array<[number, number]>) => { const b = buf(coups[coups.length - 1][0] + coups[coups.length - 1][1] + 0.1); coups.forEach(([a, d], i) => { const roule = (t: number) => 0.55 + 0.45 * Math.sin(TAU * 34 * t), env = (t: number) => att(t, 0.012) * lisse((d - t) / 0.05); ajouter(b, osc(d, (t) => 2760 + 60 * Math.sin(TAU * 34 * t), (t) => env(t) * roule(t) * 0.55), a); ajouter(b, osc(d, (t) => 3010 + 50 * Math.sin(TAU * 34 * t + 1), (t) => env(t) * roule(t) * 0.4), a); ajouter(b, bande(d, 181 + i, () => 3000, 2.2, (t) => env(t) * 0.35), a); }); return piece(b, 0.55, 0.9, 1.0); };
const cartonB = () => { const b = buf(0.6); ajouter(b, bande(0.2, 191, (t) => 500 + 3000 * t, 0.9, (t) => cl(0.2, t) ** 2 * 0.8), 0); ajouter(b, bande(0.08, 193, () => 2300, 1, (t) => att(t, 0.0008) * expo(t, 0.012)), 0.2); ajouter(b, osc(0.09, (t) => 210 * (1 + 0.5 * expo(t, 0.01)), (t) => expo(t, 0.02) * 0.5), 0.2); return piece(b, 0.3, 0.8, 0.4); };
const flash = () => { const b = buf(0.4); ajouter(b, aigu(0.05, 201, (t) => att(t, 0.0005) * expo(t, 0.008)), 0); ajouter(b, bande(0.14, 203, () => 2500, 1, (t) => expo(t, 0.022) * 0.9), 0.002); ajouter(b, osc(0.3, (t) => 5000 + 2600 * t, (t) => att(t, 0.05) * expo(t, 0.12) * 0.05), 0.03); return piece(b, 0.2, 0.76, 0.3); };
/** Le tableau d'affichage : volets mécaniques qui basculent, relais, vaste résonance. */
const tableau = () => { const b = buf(0.9); for (let i = 0; i < 9; i++) ajouter(b, toc(520 + 60 * (i % 3), 0.07, 211 + i), 0.02 + i * 0.045, 0.5 + 0.05 * i); ajouter(b, toc(150, 0.3, 223), 0.44, 1.1); ajouter(b, osc(0.35, () => 100, (t) => expo(t, 0.12) * 0.2, (p) => Math.tanh(3 * Math.sin(p))), 0.44); return piece(b, 0.6, 0.9, 1.1); };
const rampe = () => { const b = buf(2.2); ajouter(b, toc(138, 0.3, 231), 0, 1); ajouter(b, cloche(306, 1.2, METAL, 0.3, { frappe: 0.3 }), 0.005, 0.32); ajouter(b, osc(2.0, (t) => 100 + 2 * expo(t, 0.2), (t) => att(t, 0.08) * expo(t, 0.8) * 0.22, (p) => Math.tanh(3 * Math.sin(p))), 0.05); return piece(b, 0.5, 0.9, 1.0); };
const survol = () => { const D = 3.0, b = buf(D); ajouter(b, bande(D, 241, (t) => 260 + 1000 * cl(D, t), 0.8, (t) => cl(D, t) ** 1.6 * 0.9), 0); ajouter(b, bruit(D, 243, (t) => 150 + 260 * cl(D, t), (t) => cl(D, t) ** 1.3 * 1.2), 0); return fondu(b, 0.05, 0.3); };
const tinte = (fs: number[], g: number, dur: number, etal: number, tau = 0.16) => { const b = buf(dur), r = rng(g); fs.forEach((f, i) => ajouter(b, cloche(f, dur * 0.8, METAL, tau, { frappe: 0.12, brillance: 6000 }), i * etal * (0.7 + 0.6 * r()), 0.6 - 0.05 * i)); return piece(b, 0.3, 0.84, 0.5); };
/** L'or : grand scintillement clair, sans mélodie. */
const or = () => { const b = buf(2.6), r = rng(251); [1175, 1760, 2349, 3520].forEach((f, i) => ajouter(b, cloche(f, 1.9, [[1, 1, 1], [2, 0.4, 0.6], [3, 0.2, 0.4]], 0.5, { frappe: 0.05 }), 0.03 * i, 0.34 - 0.05 * i)); for (let i = 0; i < 26; i++) ajouter(b, cloche(3000 + 3000 * r(), 0.25, [[1, 1, 1], [2.7, 0.3, 0.4]], 0.05, { frappe: 0.03 }), 0.1 + 1.7 * r(), 0.07); return piece(b, 0.5, 0.9, 1.0); };
const confettis = () => { const b = buf(2.2), r = rng(261); ajouter(b, bande(0.2, 262, (t) => 500 + 2000 * t, 0.8, (t) => att(t, 0.002) * expo(t, 0.05)), 0, 0.8); ajouter(b, osc(0.25, (t) => 90 * (1 + expo(t, 0.02)), (t) => att(t, 0.002) * expo(t, 0.06) * 0.8), 0); for (let i = 0; i < 90; i++) ajouter(b, bande(0.03, 263 + i, () => 3600, 1, (t) => cl(0.03, t) * 0.14 * (1 - i / 110)), 0.1 + 1.9 * r() * (i / 90) ** 0.6); return piece(b, 0.25, 0.8, 0.5); };
/** Le clocher du quartier : deux coups lointains. */
const clocher = () => { const b = buf(3.6); for (const t0 of [0, 1.35]) ajouter(b, cloche(311, 2.2, BRONZE, 0.95, { frappe: 0.25, brillance: 2600 }), t0, 0.8); passeBas(b, () => 1700); return piece(b, 0.6, 0.92, 1.2); };
const porte = () => { const b = buf(1.4); ajouter(b, toc(190, 0.2, 271), 0, 0.7); ajouter(b, bande(0.6, 273, (t) => 420 + 160 * cl(0.6, t), 8, (t) => cl(0.6, t) ** 1.5 * 0.4 * (0.5 + 0.5 * Math.sin(TAU * 17 * t))), 0.06); [2093, 2637, 2349].forEach((f, i) => ajouter(b, cloche(f, 0.7, [[1, 1, 1], [2.7, 0.4, 0.5]], 0.16, { frappe: 0.1 }), 0.12 + i * 0.09, 0.3)); return piece(b, 0.25, 0.8, 0.5); };
const assiettes = () => { const b = buf(2.2), r = rng(281); for (let i = 0; i < 9; i++) ajouter(b, cloche(1500 + 1700 * r(), 0.3, METAL, 0.05, { frappe: 0.2 }), 0.05 + i * 0.22 + 0.1 * r(), 0.2 + 0.25 * r()); passeBas(b, () => 3200); return piece(b, 0.35, 0.82, 0.5); };
const fanions = () => { const b = buf(1.7); for (let i = 0; i < 8; i++) ajouter(b, bruit(0.18, 291 + i, () => 900 + 600 * Math.sin(i * 2.3) ** 2, (t) => cl(0.18, t) ** 1.6 * (0.5 + 0.5 * Math.sin(i * 1.7) ** 2)), 0.02 + i * 0.18); ajouter(b, bande(1.6, 299, () => 460, 0.7, (t) => cl(1.6, t) * 0.25), 0); return piece(b, 0.2, 0.8, 0.4); };
/** Vieux poste : le tube qui s'allume, souffle de haut-parleur, stade minuscule dedans. */
const tele = () => { const b = buf(3.0); ajouter(b, toc(620, 0.08, 301), 0, 0.6); ajouter(b, osc(0.5, (t) => 60 + 40 * expo(t, 0.1), (t) => att(t, 0.01) * expo(t, 0.12) * 0.7), 0.02); ajouter(b, osc(2.8, () => 4700, (t) => att(t, 0.4) * 0.02 * lisse((2.8 - t) / 0.4)), 0.1); const f = foule({ dur: 2.7, n: 20, f: [130, 330], monte: 0.4, tombe: 1.0, g: 651 }); ajouter(b, filtreBande(f, 1300, 1.6), 0.2, 0.9); return fondu(b.slice(0, Math.round(3.0 * SR)), 0.002, 0.3); };
const klaxon = (fs: number[], coups: Array<[number, number]>) => { const b = buf(coups[coups.length - 1][0] + coups[coups.length - 1][1] + 0.1); for (const [a, d] of coups) fs.forEach((f, i) => ajouter(b, osc(d, () => f, (t) => att(t, 0.02) * lisse((d - t) / 0.05) * 0.4, (p) => Math.tanh(2.2 * Math.sin(p + i)) * 0.6 + 0.3 * Math.sin(2 * p)), a)); passeBas(b, () => 1500); return piece(b, 0.6, 0.9, 1.0); };
const micros = () => { const b = buf(0.8), r = rng(311); for (let i = 0; i < 7; i++) ajouter(b, toc(180 + 160 * r(), 0.1, 313 + i), 0.55 * r(), 0.35 + 0.3 * r()); ajouter(b, bruit(0.7, 319, () => 900, (t) => cl(0.7, t) ** 1.5 * 0.4), 0); return piece(b, 0.3, 0.84, 0.5); };
/** Le signe du film (tête, pied gauche) : un seul frottement de cristal, très doux. */
const signe = () => { const b = buf(1.8); ajouter(b, osc(1.7, (t) => 1174.7 + 2 * Math.sin(TAU * 5 * t), (t) => att(t, 0.18) * expo(t, 0.5) * 0.5), 0); ajouter(b, osc(1.7, (t) => 1762 + 2 * Math.sin(TAU * 4.3 * t), (t) => att(t, 0.25) * expo(t, 0.42) * 0.3), 0); ajouter(b, bande(0.7, 321, (t) => 3000 + 1500 * t, 3, (t) => cl(0.7, t) ** 2 * 0.25), 0); return piece(b, 0.6, 0.9, 1.0); };
/** L'or devient papier d'aluminium : le scintillement tourne, se froisse, se pose. */
const alu = (g: number, dur: number, n: number) => { const b = buf(dur), r = rng(g); for (let i = 0; i < n; i++) ajouter(b, bande(0.018 + 0.03 * r(), g + 1 + i, () => 2600 + 2400 * r(), 1.6, (t) => att(t, 0.001) * expo(t, 0.007) * (0.3 + 0.7 * r())), (dur - 0.08) * r() ** 0.9, 0.8); return b; };
const metamorphose = () => { const b = buf(2.0), r = rng(331); for (let i = 0; i < 30; i++) ajouter(b, cloche(1400 + 2400 * (i / 30) + 300 * r(), 0.4, [[1, 1, 1], [2.7, 0.3, 0.4]], 0.08, { frappe: 0.04 }), 0.02 + 0.03 * i, 0.16); ajouter(b, bande(1.0, 333, (t) => 500 + 1600 * cl(1.0, t), 1, (t) => cl(1.0, t) ** 1.6 * 0.4), 0); ajouter(b, alu(341, 0.9, 60), 0.6, 0.9); ajouter(b, toc(240, 0.15, 349), 1.35, 0.4); return piece(b, 0.4, 0.86, 0.8); };
const rideau = () => { const b = buf(1.8); ajouter(b, bruit(1.6, 351, (t) => 700 + 500 * cl(1.6, t), (t) => cl(1.6, t) ** 1.2 * 0.8), 0); for (let i = 0; i < 12; i++) ajouter(b, cloche(1700 + 60 * i, 0.08, METAL, 0.02, { frappe: 0.3 }), 0.1 + i * 0.11, 0.1); return piece(b, 0.3, 0.84, 0.5); };

// ------------------------------------------------------------------ Ambiances (boucles de 8 s)
function rumeur(o: { voix: number; g: number; grave: number; coupe: number; rev: number; claps?: number; plus?: (y: Float32Array) => void }) {
  const m = murmure(8, o.g, o.voix), n = m.length, r = rng(o.g + 7);
  let c = 0;
  for (let i = 0; i < n; i++) c = Math.max(c, Math.abs(m[i]));
  for (let i = 0; i < n; i++) m[i] /= c || 1;
  for (let k = 0; k < (o.claps ?? 0); k++) dans(m, bande(0.05, o.g + 40 + k, () => 900 + 900 * r(), 1.2, (x) => att(x, 0.001) * expo(x, 0.01)), 8 * r(), 0.2 + 0.2 * r());
  let y = periodique(m, (b) => { const w = reverbe(b, 0.9, 0.45); for (let i = 0; i < b.length; i++) b[i] = b[i] * (1 - o.rev) + w[i] * o.rev * 1.4; return b; });
  y = periodique(y, (b) => passeBas(b, () => o.coupe));
  const gr = periodique(blanc(n, o.g + 9), (b) => passeBas(passeBas(b, () => 190), () => 190));
  for (let i = 0; i < n; i++) y[i] += gr[i] * o.grave * (0.85 + 0.15 * Math.sin((TAU * 2 * i) / n));
  o.plus?.(y);
  return y;
}
function blanc(n: number, g: number) { const b = new Float32Array(n), q = rng(g); for (let i = 0; i < n; i++) b[i] = q() * 2 - 1; return b; }
const N8 = Math.round(8 * SR);
function pluie() { const w = blanc(N8, 401), a = periodique(w, (b) => filtreBande(b, 2600, 0.6)), c = periodique(w, (b) => filtreBande(b, 700, 0.6)), y = new Float32Array(N8), r = rng(403); for (let i = 0; i < N8; i++) y[i] = a[i] * 0.34 + c[i] * 0.3 * (0.8 + 0.2 * Math.sin((TAU * 3 * i) / N8)); for (let k = 0; k < 150; k++) dans(y, bande(0.03, 405 + k, () => 1500 + 2600 * r(), 2.5, (t) => att(t, 0.0008) * expo(t, 0.006)), 8 * r(), 0.12 + 0.3 * r() ** 2); return y; }
/** Nuit d'été en ville : grillon régulier, air tiède, lampadaire qui bourdonne. */
function nuit() { const w = blanc(N8, 411), air = periodique(w, (x) => filtreBande(x, 280, 0.7)), y = new Float32Array(N8); for (let i = 0; i < N8; i++) { const t = i / SR; y[i] = air[i] * 0.26 + 0.018 * (Math.sin(TAU * 100 * t) + 0.5 * Math.sin(TAU * 200 * t)); } for (let k = 0; k < 10; k++) for (let j = 0; j < 3; j++) dans(y, osc(0.045, () => 4150, (t) => cl(0.045, t) * 0.09), 0.2 + k * 0.8 + j * 0.06); return y; }
/** Rue pavoisée l'été : rumeur de voisins, moineaux. */
const oiseaux = (y: Float32Array) => { const r = rng(421); for (let k = 0; k < 16; k++) { const f = 3000 + 1400 * r(), t0 = 8 * r(); for (let j = 0; j < 2 + Math.floor(3 * r()); j++) dans(y, osc(0.07, (t) => f + 900 * Math.sin(PI * (t / 0.07)), (t) => cl(0.07, t) * 0.07), t0 + j * 0.11); } };
function tunnel() { const w = blanc(N8, 431), a = periodique(w, (b) => filtreBande(b, 210, 0.8)), h = periodique(w, (b) => passeHaut(b, 5000)), m = rumeur({ voix: 26, g: 433, grave: 0.9, coupe: 520, rev: 0.9 }), y = new Float32Array(N8); for (let i = 0; i < N8; i++) { const t = i / SR; y[i] = m[i] * 0.7 + a[i] * 0.2 + h[i] * 0.012 + 0.03 * (Math.sin(TAU * 100 * t) + 0.6 * Math.sin(TAU * 300 * t)) * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)); } return y; }
function vide() { const w = blanc(N8, 441), a = periodique(w, (b) => filtreBande(b, 360, 0.7)), g = periodique(w, (b) => passeBas(b, () => 140)), y = new Float32Array(N8); for (let i = 0; i < N8; i++) y[i] = a[i] * 0.3 * (0.6 + 0.4 * Math.sin((TAU * 2 * i) / N8)) + g[i] * 0.5; for (const t0 of [1.2, 5.1]) dans(y, cloche(620, 0.9, METAL, 0.2, { frappe: 0.1 }), t0, 0.03); return y; }

export function genererZidaneStade98(dir: string): void {
  const S = (nom: string, b: Float32Array, pic = 0.7) => ecrireSfx(dir, nom, b, pic);
  S("tete-lente", teteLente(), 0.85); S("tete-1", balle({ f: 168, cuir: 1.1, corps: 1, g: 17, dur: 0.5, grave: 62, sat: 1.6 }), 0.8); S("tete-2", balle({ f: 182, cuir: 1.2, corps: 1, g: 23, dur: 0.5, grave: 66, sat: 1.6 }), 0.8);
  S("frappe-1", balle({ f: 118, cuir: 1.3, corps: 1.1, g: 29, dur: 0.5, grave: 54, sat: 1.7 })); S("frappe-2", balle({ f: 128, cuir: 1.2, corps: 1.1, g: 37, dur: 0.5, grave: 58, sat: 1.7 })); S("frappe-corner", balle({ f: 136, cuir: 1.4, corps: 1, g: 43, dur: 0.7, grave: 60, rev: 0.45, sat: 1.7 }));
  S("jongle-1", balle({ f: 208, cuir: 0.7, corps: 0.9, g: 47, dur: 0.25, rev: 0.16 })); S("jongle-2", balle({ f: 226, cuir: 0.7, corps: 0.9, g: 53, dur: 0.25, rev: 0.16 }));
  for (const [i, f] of [186, 172, 198].entries()) S(`passe-${i + 1}`, balle({ f, cuir: 0.9, corps: 0.9, g: 57 + i * 6, dur: 0.3, rev: 0.4 }));
  S("semelle", balle({ f: 96, cuir: 0.35, corps: 0.8, g: 73, dur: 0.35, rev: 0.1 }), 0.6); S("conduite", conduiteB(), 0.6); S("filet-1", filet(501)); S("filet-2", filet(541)); S("filet-3", filet(581, 1.0));
  S("aspire", aspire()); S("souffle", souffle()); S("souffle-court", souffleCourt()); S("halete", halete()); S("coeur", coeur()); S("gouttes", gouttes(), 0.45); S("saut", sautB()); S("reception", reception()); S("plongeon", plongeonB());
  S("herbe-1", herbe(0)); S("herbe-2", herbe(8)); S("boue-1", boue(0)); S("boue-2", boue(9)); S("course", courseB()); S("crampons-1", crampon(0)); S("crampons-2", crampon(11)); S("mains-herbe", mainsHerbe()); S("tape", tape()); S("front", front()); S("tissu", tissu());
  S("but", foule({ dur: 3.4, n: 80, f: [115, 440], monte: 0.14, tombe: 1.9, g: 601, souffle: 0.6 }), 0.8); S("but-long", foule({ dur: 6.6, n: 100, f: [110, 460], monte: 0.18, tombe: 3.0, g: 611, souffle: 0.6 }), 0.8);
  S("clameur", foule({ dur: 3.0, n: 60, f: [110, 360], monte: 0.45, tombe: 1.5, g: 621 })); S("oh", foule({ dur: 1.8, n: 56, f: [105, 290], monte: 0.16, tombe: 1.3, g: 631, voy: 0.72, souffle: 0.55 })); S("retenue", retenue(), 0.6); S("eteint", eteint()); S("bravos", bravos(3.4, 50, 661)); S("bravos-salle", bravos(2.6, 30, 671, 0.55));
  S("sifflet", sifflet([[0, 0.42]]), 0.6); S("sifflet-double", sifflet([[0, 0.16], [0.24, 0.5]]), 0.6); S("carton", cartonB()); S("flash", flash()); S("tableau", tableau()); S("rampe", rampe()); S("survol", survol());
  S("argent-1", tinte([1180, 1580, 930, 1410, 1780], 253, 1.2, 0.06)); S("argent-2", tinte([1320, 990, 1660, 1870], 257, 1.2, 0.07)); S("or", or(), 0.6); S("confettis", confettis(), 0.6);
  S("clocher", clocher(), 0.6); S("porte", porte()); S("assiettes", assiettes(), 0.5); S("fanions", fanions()); S("tele", tele(), 0.6); S("klaxon-1", klaxon([392, 494], [[0, 0.16], [0.26, 0.16], [0.52, 0.4]]), 0.5); S("klaxon-2", klaxon([330, 415], [[0, 0.5], [0.66, 0.24]]), 0.5);
  S("micros", micros()); S("signe", signe(), 0.5); S("metamorphose", metamorphose(), 0.6); S("alu", alu(361, 0.7, 40), 0.5); S("rideau", rideau(), 0.6);
  S("amb-stade", rumeur({ voix: 36, g: 701, grave: 1.3, coupe: 2000, rev: 0.75, claps: 34 }), 0.6); S("amb-pluie", pluie(), 0.45); S("amb-nuit", nuit(), 0.4); S("amb-rue", rumeur({ voix: 16, g: 711, grave: 0.35, coupe: 2400, rev: 0.35, claps: 8, plus: oiseaux }), 0.5); S("amb-tunnel", tunnel(), 0.5); S("amb-vide", vide(), 0.4);
}
