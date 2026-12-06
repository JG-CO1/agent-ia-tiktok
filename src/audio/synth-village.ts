/**
 * Bruitages de « Dans ce village, quand quelqu'un pleure, tout le monde s'arrête… » (vidéo village-pleurs) : 100 % synthétisés (déterministes, aucun
 * échantillon externe). Grande cloche de bronze (volée, tintement lointain, cloche étouffée), gel du temps (onde de verre, bourdon glacé en boucle),
 * dégel (carillon chaud), yeux qui se rouvrent, sanglots (lointain, puis tout près), eau de la fontaine (qui court, puis se brise en gel), feuilles et
 * vent, pluie fine des obsèques, goutte sur l'oreiller, oiseaux du matin, chaleur sur la joue, étreinte (tissu), porte qui claque, souffle d'un village
 * entier, battement de cœur, cuillère de soupe, larme qui tombe.
 * Générés par `npx tsx scripts/gen-sfx-village.ts` dans video/public/sfx/village/ (la musique « Numbers » et les pas sur pavés sont dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe, filtreBande,
  cloche, PARTIELS_BRONZE, PARTIELS_CHAUDE, marimba, piano, nappe, periodique, chant, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

const humps = (dur: number, a = 0.1, c = 0.25) => (t: number) => lisse(t / a) * lisse((dur - t) / c);
function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}

// ------------------------------------------------------------------ La cloche du clocher
/** Grande cloche de bronze (Fa3) : partiels de cloche, choc sourd du battant, grande salle. */
function clocheGrande(dur: number, tau: number, vel: number, f = 174.6) {
  const b = buf(dur);
  ajouter(b, cloche(f, dur, PARTIELS_BRONZE, tau, { frappe: 0.45, battement: 0.0024, brillance: 2400 }), 0, 1);
  for (let i = 0; i < Math.round(0.9 * SR); i++) {
    const t = i / SR;
    b[i] += (sin(58 * (1 + 0.5 * expo(t, 0.05)), t) * 0.55 + sin(116, t, 1) * 0.2) * expo(t, 0.13) * att(t, 0.002) * vel;
  }
  return b;
}
function clocheA() {
  return fondu(avecSalle(clocheGrande(7.0, 2.8, 1), 0.5, 0.88, 2.4), 0.0006, 1.6);
}
/** Tintement tenu sous le gel : plus sourd, plus loin, plus doux. */
function clocheB() {
  const b = clocheGrande(6.0, 2.3, 0.7);
  passeBas(b, () => 1900);
  for (let i = 0; i < b.length; i++) b[i] *= 0.75;
  return fondu(avecSalle(b, 0.7, 0.9, 2.2), 0.001, 1.4);
}
/** Dernier coup : la cloche s'éteint sous une main (étouffée, courte). */
function clocheTue() {
  const b = clocheGrande(3.2, 0.55, 0.9);
  passeBas(b, (t) => 2400 - 1600 * lisse(t / 1.2));
  for (let i = 0; i < b.length; i++) b[i] *= lisse((3.2 - i / SR) / 1.2);
  return fondu(avecSalle(b, 0.4, 0.82, 1.2), 0.0006, 0.9);
}

// ------------------------------------------------------------------ Le temps qui s'arrête / qui repart
/** L'onde de gel : choc sourd, voile de givre qui descend, ping de verre. */
function gelOnde() {
  const dur = 2.2;
  const b = buf(dur);
  for (let i = 0; i < Math.round(0.6 * SR); i++) {
    const t = i / SR;
    b[i] += sin(64 * (1 - 0.4 * lisse(t / 0.5)), t) * expo(t, 0.16) * att(t, 0.003) * 0.9;
  }
  ajouter(b, bande(dur, 7101, (t) => 6500 - 5200 * lisse(t / 1.4), 0.9, (t) => lisse(t / 0.04) * lisse((dur - t) / 0.9) * 0.55), 0, 1);
  for (const [f, a, d] of [[3136, 1, 0.35], [4699, 0.6, 0.28], [6272, 0.4, 0.2], [7902, 0.2, 0.14]] as number[][]) {
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(f, t, f) * expo(t - 0.05, d) * (t > 0.05 ? 1 : 0) * a * 0.12;
    }
  }
  return fondu(avecSalle(b, 0.45, 0.86, 1.4), 0.001, 0.8);
}
/** Bourdon glacé (boucle parfaite de 8 s) : tenue grave, cristal lointain, souffle givré, jamais de rythme : le monde retient son souffle. */
function gelBoucle() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const m1 = 0.7 + 0.3 * Math.sin(TAU * 0.125 * t);
    const m2 = 0.6 + 0.4 * Math.sin(TAU * 0.25 * t + 1.2);
    b[i] += (sin(55, t) * 0.55 + sin(110, t, 0.5) * 0.28 + sin(165, t, 1.1) * 0.12) * m1;
    b[i] += (sin(82.5, t, 0.3) * 0.22) * m2;
    b[i] += (sin(1760, t) * 0.012 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t)) + sin(2349.5, t, 0.7) * 0.01 * (0.5 + 0.5 * Math.sin(TAU * 0.25 * t + 2))) * 1.0;
  }
  const r = rng(7102);
  const givre = new Float32Array(n);
  for (let i = 0; i < n; i++) givre[i] = r() * 2 - 1;
  const g = periodique(givre, (x) => filtreBande(x, 3200, 2.4));
  for (let i = 0; i < n; i++) b[i] += g[i] * 0.05 * (0.5 + 0.5 * Math.sin(TAU * 0.125 * (i / SR) + 0.6));
  return b;
}
/** Le dégel : une grande vague chaude (nappe de Fa majeur), un carillon qui monte, des étincelles. */
function degel() {
  const dur = 5.4;
  const b = buf(dur);
  ajouter(b, nappe([53, 60, 65, 69, 72, 77].map(mf), 4.6, { att: 0.9, rel: 2.2, coupe: 2800, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 91 }), 0, 1);
  [[0.0, 65], [0.11, 69], [0.22, 72], [0.34, 77], [0.47, 81], [0.62, 84], [0.8, 89]].forEach(([t, m], k) => ajouter(b, marimba(m, 1.3, 0.5 + 0.05 * k), t, 0.55));
  ajouter(b, cloche(mf(96), 2.8, PARTIELS_CHAUDE, 1.0, { frappe: 0.1, brillance: 5000 }), 0.9, 0.22);
  ajouter(b, bande(dur, 9101, (t) => 500 + 4200 * lisse(t / 1.2), 0.9, (t) => lisse(t / 0.3) * lisse((1.8 - t) / 0.9) * 0.28), 0, 1);
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.004, 1.8);
}
/** Les yeux qui se rouvrent (tous ensemble) : scintillement de verre qui monte, très bref. */
function yeuxRouvrent() {
  const b = buf(2.0);
  [[0, 84], [0.07, 88], [0.14, 91], [0.23, 96]].forEach(([t, m]) => ajouter(b, cloche(mf(m), 1.6, PARTIELS_CHAUDE, 0.5, { frappe: 0.05, brillance: 5200 }), t, 0.5));
  ajouter(b, bande(1.2, 9102, (t) => 2200 + 4800 * lisse(t / 0.5), 1.1, humps(1.2, 0.04, 0.6)), 0, 0.2);
  return fondu(avecSalle(b, 0.4, 0.82, 0.9), 0.001, 0.8);
}
/** Chaleur sur la joue : un souffle tiède, une note douce qui s'ouvre. */
function chaud() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, nappe([60, 67, 72].map(mf), 2.2, { att: 0.7, rel: 1.2, coupe: 1800, voix: 3, detune: 5, vib: 0.003, vol: 0.45, graine: 92 }), 0, 1);
  ajouter(b, bande(dur, 9103, (t) => 700 + 500 * Math.sin(Math.PI * t / dur), 0.7, humps(dur, 0.6, 0.9)), 0, 0.35);
  return fondu(avecSalle(b, 0.4, 0.84, 1.0), 0.02, 1.0);
}

// ------------------------------------------------------------------ Sanglots
/** Un sanglot : inspiration hachée (souffle qui monte), puis voyelle plaintive qui retombe. */
function sanglot(dur: number, f0: number, vel: number, graine: number) {
  const b = buf(dur);
  const ins = Math.min(0.28, dur * 0.35);
  ajouter(b, bande(ins, 7200 + graine, (t) => 900 + 1700 * lisse(t / ins), 1.0, (t) => lisse(t / ins) * lisse((ins - t) / 0.03) * 0.5), 0, vel * 0.6);
  const vd = dur - ins - 0.02;
  const v = chant((t) => f0 * (1.04 - 0.22 * lisse(t / vd)) * (1 + 0.025 * Math.sin(TAU * 7.5 * t)), vd, "ah", { vib: 0.01, vibHz: 6.0, souffle: 0.12, amp: (t) => lisse(t / 0.05) * lisse((vd - t) / (vd * 0.5)) });
  ajouter(b, v, ins, vel * 0.9);
  return b;
}
/** Plusieurs sanglots, de plus en plus rapprochés, voix entrecoupée. */
function sanglotsSuite(n: number, f0: number, vel: number, pas: number, graine: number) {
  const dur = n * pas + 1.0;
  const b = buf(dur);
  for (let k = 0; k < n; k++) ajouter(b, sanglot(pas * 0.95, f0 * (1 + 0.04 * ((k * 7) % 3)), vel * (0.8 + 0.2 * Math.sin(k * 1.7)), graine + k), k * pas * (1 - 0.04 * k), 1);
  return b;
}
/** Sanglot lointain : étouffé, réverbéré, derrière des murs. */
function sanglotLoin() {
  const b = sanglotsSuite(3, 300, 0.7, 0.82, 1);
  passeBas(b, () => 1500);
  passeHaut(b, 160);
  return fondu(avecSalle(b, 0.7, 0.9, 1.6), 0.02, 0.8);
}
/** Sanglots tout près (le narrateur à genoux) : gorge serrée, souffle, un peu de réverbe de place. */
function sanglotsFort() {
  const b = sanglotsSuite(5, 330, 1.0, 0.62, 21);
  ajouter(b, bande(b.length / SR, 7301, (t) => 1200 + 300 * Math.sin(TAU * 1.6 * t), 0.8, (t) => 0.05 * (0.5 + 0.5 * Math.sin(TAU * 1.6 * t - 1))), 0, 1);
  return fondu(avecSalle(b, 0.3, 0.84, 1.2), 0.02, 0.8);
}
/** Une grande inspiration tremblante (tout le village retient son souffle). */
function souffleGrand() {
  const dur = 3.2;
  const b = bande(dur, 7401, (t) => 500 + 1400 * lisse(t / 1.8), 0.8, (t) => lisse(t / 1.1) * lisse((dur - t) / 1.2) * 0.8 * (1 + 0.15 * Math.sin(TAU * 6 * t)));
  return fondu(avecSalle(b, 0.4, 0.86, 1.0), 0.04, 0.9);
}

// ------------------------------------------------------------------ Eau, feuilles, pluie
/** Fontaine qui court (boucle de 8 s) : filet d'eau, bulles, éclaboussures. */
function fontaine() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(7501);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const eau = periodique(bruitB, (x) => filtreBande(x, 2600, 0.55));
  const haut = periodique(bruitB, (x) => filtreBande(x, 5600, 1.2));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = eau[i] * 0.5 + haut[i] * 0.28 * (0.6 + 0.4 * Math.sin(TAU * 0.5 * (i / SR)));
  for (let k = 0; k < 90; k++) {
    const t0 = r() * (dur - 0.3);
    const f = 900 + r() * 2200;
    const d = 0.04 + 0.05 * r();
    for (let i = 0; i < Math.round(d * 2 * SR); i++) {
      const j = (Math.round(t0 * SR) + i) % n;
      const t = i / SR;
      b[j] += sin(f * (1 + 1.4 * t / d), t) * expo(t, d * 0.5) * att(t, 0.002) * 0.05;
    }
  }
  return b;
}
/** L'eau se fige dans l'air : éclaboussure qui monte puis plus rien (cristal). */
function eauGelee() {
  const dur = 2.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 7502, (t) => 4200 - 1800 * lisse(t / 0.6), 1.0, (t) => (t < 0.55 ? lisse(t / 0.05) : 0) * 0.6), 0, 1);
  const r = rng(7503);
  for (let k = 0; k < 22; k++) {
    const t0 = 0.02 + 0.5 * r() ** 1.3;
    ajouter(b, bande(0.05, 7510 + k, () => 3600 + r() * 3500, 3, (t) => expo(t, 0.008)), t0, 0.22 + 0.2 * r());
  }
  for (const [f, a] of [[3520, 1], [4699, 0.6], [5588, 0.4]] as number[][]) {
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(f, t, f) * expo(t - 0.55, 0.3) * (t > 0.55 ? 1 : 0) * a * 0.06;
    }
  }
  return fondu(avecSalle(b, 0.4, 0.84, 1.0), 0.002, 0.7);
}
/** Feuilles qui frissonnent dans le vent (boucle de 8 s). */
function feuilles() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(7601);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const b = periodique(src, (x) => filtreBande(x, 4300, 0.9));
  const lo = periodique(src, (x) => filtreBande(x, 900, 0.8));
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const rafale = 0.4 + 0.35 * Math.sin(TAU * 0.25 * t + 1) + 0.25 * Math.sin(TAU * 0.5 * t + 2);
    const cris = 0.5 + 0.5 * Math.sin(TAU * 7 * t + 3 * Math.sin(TAU * 0.125 * t));
    b[i] = (b[i] * (0.4 + 0.6 * cris) * 0.9 + lo[i] * 0.4) * Math.max(0.05, rafale);
  }
  return b;
}
/** Pluie fine sur un cimetière (boucle de 8 s). */
function pluie() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(7701);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const a = periodique(src, (x) => filtreBande(x, 5200, 0.7));
  const c = periodique(src, (x) => filtreBande(x, 1500, 0.6));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = a[i] * 0.45 + c[i] * 0.3;
  for (let k = 0; k < 180; k++) {
    const t0 = r() * (dur - 0.1);
    const f = 2500 + r() * 3500;
    for (let i = 0; i < Math.round(0.03 * SR); i++) b[(Math.round(t0 * SR) + i) % n] += sin(f, i / SR) * expo(i / SR, 0.006) * 0.05 * r();
  }
  return b;
}
/** Une goutte qui tombe dans une chambre silencieuse (plic aigu qui résonne). */
function goutte() {
  const b = buf(1.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(1250 + 700 * expo(t, 0.03), t) * expo(t, 0.05) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.03, 7801, () => 4200, 2.5, (t) => expo(t, 0.005)), 0, 0.4);
  return fondu(avecSalle(b, 0.55, 0.86, 1.0), 0.0004, 0.6);
}
/** Larme qui tombe sur la pierre : goutte plus sourde, plus petite. */
function larme() {
  const b = buf(1.1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(760 + 380 * expo(t, 0.04), t) * expo(t, 0.07) * att(t, 0.001) * 0.6;
  }
  ajouter(b, bande(0.025, 7802, () => 3000, 2.2, (t) => expo(t, 0.005)), 0, 0.3);
  return fondu(avecSalle(b, 0.5, 0.84, 0.8), 0.0004, 0.5);
}
/** Oiseaux du matin dans la fenêtre ouverte (6 s). */
function oiseauxMatin() {
  const dur = 6.0;
  const b = buf(dur);
  const r = rng(7901);
  const gazou = (t0: number, f0: number, nb: number) => {
    for (let k = 0; k < nb; k++) {
      const d = 0.06 + 0.05 * r();
      const f1 = f0 * (0.8 + 0.7 * r());
      const f2 = f0 * (0.9 + 0.8 * r());
      const c = buf(d + 0.02);
      let ph = 0;
      for (let i = 0; i < c.length; i++) {
        const t = i / SR;
        ph += (TAU * (f1 + (f2 - f1) * (t / d) + 140 * Math.sin(TAU * 32 * t))) / SR;
        c[i] = Math.sin(ph) * lisse(t / 0.008) * lisse((d - t) / 0.02) * 0.5;
      }
      ajouter(b, c, t0 + k * (d + 0.04), 0.6);
    }
  };
  [[0.2, 3800, 6], [1.2, 4400, 3], [2.3, 3400, 8], [3.5, 4700, 4], [4.4, 4000, 6], [5.3, 3600, 3]].forEach(([t, f, n]) => gazou(t, f, n));
  return fondu(avecSalle(b, 0.25, 0.7, 0.4), 0.01, 0.2);
}

// ------------------------------------------------------------------ Gestes
function etreinteTissu() {
  const dur = 1.9;
  const b = bande(dur, 8001, (t) => 900 + 500 * Math.sin(Math.PI * t / dur), 0.8, (t) => lisse(t / 0.12) * lisse((dur - t) / 0.7) * (0.6 + 0.4 * Math.sin(TAU * 5 * t)) ** 2 * 0.7);
  ajouter(b, bande(dur, 8002, () => 2800, 0.7, humps(dur, 0.08, 0.7)), 0, 0.2);
  for (let i = 0; i < Math.round(0.5 * SR); i++) b[Math.round(0.28 * SR) + i] += sin(70, i / SR) * expo(i / SR, 0.12) * att(i / SR, 0.01) * 0.35;
  return fondu(b, 0.005, 0.5);
}
function porteVite() {
  const b = buf(1.2);
  ajouter(b, bande(0.12, 8101, () => 1800, 2.5, (t) => expo(t, 0.012)), 0, 0.9);
  for (let i = 0; i < Math.round(0.4 * SR); i++) b[i] += (sin(120, i / SR) * 0.8 + sin(240, i / SR, 1) * 0.3) * expo(i / SR, 0.07) * att(i / SR, 0.002);
  ajouter(b, bande(0.5, 8102, () => 420, 1.6, (t) => expo(t, 0.09)), 0.02, 0.5);
  return fondu(avecSalle(b, 0.25, 0.8, 0.5), 0.0005, 0.4);
}
function coeur() {
  const b = buf(1.1);
  const bat = (t0: number, g: number) => {
    for (let i = 0; i < Math.round(0.45 * SR); i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += (sin(54 * (1 + 0.5 * expo(t, 0.04)), t) * 0.9 + sin(108, t, 1) * 0.25) * expo(t, 0.09) * att(t, 0.006) * g;
    }
  };
  bat(0.0, 1);
  bat(0.3, 0.7);
  return fondu(b, 0.003, 0.3);
}
function cuillere() {
  const b = buf(1.0);
  for (const [f, a, d] of [[2637, 1, 0.1], [3951, 0.5, 0.07], [5274, 0.25, 0.05]] as number[][]) {
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(f, t, f * 0.1) * expo(t, d) * att(t, 0.0008) * a * 0.3;
    }
  }
  ajouter(b, bande(0.02, 8201, () => 5000, 3, (t) => expo(t, 0.004)), 0, 0.5);
  return fondu(avecSalle(b, 0.35, 0.8, 0.6), 0.0003, 0.4);
}
/** Piano doux : note de l'étreinte (Fa majeur, large). */
function accordBras() {
  const dur = 7.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([53, 60, 65, 69, 72, 77].map(mf), 5.2, { att: 1.0, rel: 2.0, coupe: 2400, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 93 }), 0, 1);
  [[0, 65, 0.55], [0.1, 69, 0.45], [0.2, 72, 0.45], [0.32, 77, 0.4]].forEach(([t, m, v]) => ajouter(b, piano(m, 5.5, v, 1.8), t, 0.9));
  return fondu(avecSalle(b, 0.55, 0.88, 1.5), 0.005, 1.8);
}
function noteSeule(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}
/** Grande montée sourde sous la cloche (le narrateur bouge, tout le reste dort). */
function pasFurtif() {
  const b = buf(0.5);
  ajouter(b, bande(0.2, 8301, () => 520, 1.2, (t) => lisse(t / 0.008) * expo(t, 0.04)), 0, 0.8);
  for (let i = 0; i < Math.round(0.15 * SR); i++) b[i] += sin(105, i / SR) * expo(i / SR, 0.035) * 0.45;
  return fondu(b, 0.001, 0.15);
}

export function genererVillage(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("cloche-a", clocheA(), 0.92);
  w("cloche-b", clocheB(), 0.8);
  w("cloche-tue", clocheTue(), 0.85);
  w("gel-onde", gelOnde(), 0.9);
  w("gel-boucle", gelBoucle(), 0.6);
  w("degel", degel(), 0.9);
  w("yeux-rouvrent", yeuxRouvrent(), 0.75);
  w("chaud", chaud(), 0.6);
  w("sanglot-loin", sanglotLoin(), 0.6);
  w("sanglots-fort", sanglotsFort(), 0.8);
  w("souffle-grand", souffleGrand(), 0.65);
  w("fontaine", fontaine(), 0.5);
  w("eau-gelee", eauGelee(), 0.8);
  w("feuilles", feuilles(), 0.45);
  w("pluie", pluie(), 0.5);
  w("goutte", goutte(), 0.7);
  w("larme", larme(), 0.65);
  w("oiseaux-matin", oiseauxMatin(), 0.55);
  w("etreinte-tissu", etreinteTissu(), 0.7);
  w("porte-vite", porteVite(), 0.8);
  w("coeur", coeur(), 0.85);
  w("cuillere", cuillere(), 0.55);
  w("accord-bras", accordBras(), 0.8);
  w("note-seule", noteSeule(72), 0.7);
  w("note-finale", noteSeule(69, 7.5), 0.7);
  w("pas-furtif", pasFurtif(), 0.6);
  void aigu;
  void bruit;
  ecrireManifeste(dir);
}
