/**
 * Bruitages de « Règle n°3 de la ville : ne pas parler à la statue » (vidéo regle-statue) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Pierre qui frotte, qui craque, grains de poussière, doigt de pierre qui se referme, tête qui pivote, genoux de pierre qui plient, main de pierre posée sur un
 * bonnet, bras qui s'ouvrent ; souffle de la statue, murmure de voix SANS PAROLES (voyelles chantées très bas), voix dorée de la mère, lueur dorée (cristal,
 * étincelles, pétales) ; pas sur les pavés, feuilles, vent de la place, grillons, réverbère qui grésille, cloche lointaine ; chuchotement « tais-toi », main sur
 * la bouche, toux discrète ; parchemin, sceau, vote ; étreinte (tissu, soupir, accord chaud), battement de cœur, notes de piano.
 * Générés par `npx tsx scripts/gen-sfx-statue.ts` dans video/public/sfx/statue/ (les stems de musique et les sons communs sont dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe,
  marimba, piano, nappe, periodique, cloche, chant, melodieChantee, PARTIELS_CHAUDE, PARTIELS_BRONZE, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

const humps = (dur: number, a = 0.1, c = 0.25) => (t: number) => lisse(t / a) * lisse((dur - t) / c);
function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
/** Fonction aléatoire lisse (valeurs 0..1 tirées à `taux` Hz, interpolées) : stick-slip, irrégularités. */
function alea(graine: number, taux: number, dur: number) {
  const r = rng(graine);
  const n = Math.ceil(dur * taux) + 3;
  const v = Array.from({ length: n }, () => r());
  return (t: number) => {
    const x = Math.max(0, t) * taux;
    const i = Math.min(n - 2, Math.floor(x));
    return v[i] + (v[i + 1] - v[i]) * lisse(x - i);
  };
}

// ------------------------------------------------------------------ Pierre
/** Frottement de pierre sur pierre (stick-slip) : grave, granuleux. */
function grainPierre(dur: number, graine: number, centre = 420, vol = 1) {
  const a = alea(graine, 14, dur);
  const b = bande(dur, graine, (t) => centre * (0.8 + 0.6 * a(t + 3)), 1.6, (t) => humps(dur, 0.12, 0.3)(t) * (0.25 + 0.75 * a(t) ** 2));
  ajouter(b, bande(dur, graine + 1, () => 2300, 1.2, (t) => humps(dur, 0.1, 0.25)(t) * a(t + 7) ** 3 * 0.35), 0, 1);
  for (let i = 0; i < b.length; i++) b[i] += sin(58 + 14 * a(i / SR), i / SR) * 0.22 * humps(dur, 0.2, 0.3)(i / SR) * a(i / SR + 1);
  for (let i = 0; i < b.length; i++) b[i] *= vol;
  return fondu(b, 0.01, 0.2);
}
function craquePierre(graine = 1) {
  const b = buf(0.9);
  ajouter(b, aigu(0.012, 2000 + graine, (t) => expo(t, 0.002)), 0, 0.7);
  ajouter(b, bande(0.12, 2010 + graine, () => 2600 - 300 * graine, 2.5, (t) => expo(t, 0.012)), 0, 0.9);
  ajouter(b, bande(0.3, 2020 + graine, () => 520, 1.5, (t) => expo(t, 0.06)), 0.004, 0.8);
  for (let i = 0; i < Math.round(0.4 * SR); i++) b[i] += sin(92 - 12 * graine, i / SR) * expo(i / SR, 0.07) * 0.8 * att(i / SR, 0.003);
  ajouter(b, bande(0.04, 2030 + graine, () => 3400, 3, (t) => expo(t, 0.006)), 0.11, 0.35);
  ajouter(b, bande(0.04, 2031 + graine, () => 2900, 3, (t) => expo(t, 0.006)), 0.19, 0.25);
  return fondu(avecSalle(b, 0.25, 0.7, 0.4), 0.0003, 0.2);
}
/** Doigt de pierre qui se replie : frottement court, claquement sourd, quelques grains. */
function doigtPierre() {
  const b = buf(1.5);
  ajouter(b, grainPierre(0.55, 2100, 900, 0.7), 0, 1);
  ajouter(b, craquePierre(2), 0.5, 1);
  ajouter(b, bande(0.5, 2110, () => 700, 1.3, (t) => lisse(t / 0.01) * expo(t, 0.1) * 0.35), 0.56, 1);
  return fondu(avecSalle(b, 0.25, 0.7, 0.4), 0.002, 0.3);
}
/** Tête de pierre qui pivote et s'incline : long grincement grave avec à-coups. */
function tetePierre() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, grainPierre(dur, 2200, 300, 0.9), 0, 1);
  const a = alea(2201, 5, dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(46 + 9 * a(t), t) * 0.3 + sin(92, t, 1) * 0.12) * humps(dur, 0.4, 0.6)(t);
  }
  [0.55, 1.3, 1.95].forEach((t, k) => ajouter(b, bande(0.1, 2210 + k, () => 2100 + 300 * k, 2.5, (u) => expo(u, 0.012) * 0.6), t, 1));
  ajouter(b, craquePierre(1), 2.1, 0.45);
  return fondu(avecSalle(b, 0.3, 0.74, 0.5), 0.01, 0.5);
}
/** Les bras de pierre qui s'ouvrent grands : deux frottements larges. */
function brasPierre() {
  const dur = 2.4;
  const b = buf(dur);
  ajouter(b, grainPierre(dur, 2300, 360, 0.85), 0, 1);
  ajouter(b, grainPierre(dur - 0.3, 2301, 540, 0.5), 0.2, 1);
  for (let i = 0; i < b.length; i++) b[i] += sin(52, i / SR) * 0.22 * humps(dur, 0.5, 0.7)(i / SR);
  ajouter(b, craquePierre(2), 0.35, 0.4);
  ajouter(b, craquePierre(1), 1.5, 0.35);
  return fondu(avecSalle(b, 0.3, 0.76, 0.6), 0.01, 0.6);
}
/** Genoux de pierre qui plient avec effort : grincements, à-coups, choc sourd final, poussière. */
function agenouille() {
  const dur = 2.1;
  const b = buf(dur);
  ajouter(b, grainPierre(1.35, 2400, 340, 1), 0, 1);
  [0.25, 0.62, 0.95].forEach((t, k) => ajouter(b, craquePierre(k + 1), t, 0.5));
  for (let i = 0; i < Math.round(1.2 * SR); i++) b[i] += sin(44 + 10 * Math.sin(TAU * 3 * i / SR), i / SR) * 0.3 * humps(1.2, 0.2, 0.3)(i / SR);
  const tk = 1.3;
  for (let i = 0; i < Math.round(0.7 * SR); i++) {
    const t = i / SR;
    b[Math.round(tk * SR) + i] += (sin(60 * (1 + 0.6 * expo(t, 0.05)), t) * 0.95 + sin(120, t, 1) * 0.3) * expo(t, 0.14) * att(t, 0.003);
  }
  ajouter(b, bande(0.4, 2410, () => 520, 1.3, (t) => lisse(t / 0.004) * expo(t, 0.09) * 0.8), tk, 1);
  ajouter(b, bande(0.8, 2411, (t) => 3600 - 1800 * t, 0.8, (t) => lisse(t / 0.02) * expo(t, 0.26) * 0.2), tk + 0.02, 1);
  return fondu(avecSalle(b, 0.3, 0.78, 0.6), 0.003, 0.5);
}
/** Main de pierre qui se pose doucement sur un bonnet de laine. */
function poseMain() {
  const b = buf(1.1);
  ajouter(b, grainPierre(0.35, 2500, 700, 0.35), 0, 1);
  for (let i = 0; i < Math.round(0.6 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.3 * SR) + i] += (sin(88, t) * 0.8 + sin(176, t, 1) * 0.2) * expo(t, 0.09) * att(t, 0.01);
  }
  ajouter(b, bande(0.3, 2510, () => 330, 1.2, (t) => lisse(t / 0.03) * expo(t, 0.07) * 0.5), 0.3, 1);
  return fondu(avecSalle(b, 0.2, 0.7, 0.4), 0.004, 0.3);
}
/** Grains de poussière de pierre qui tombent. */
function poussiereChute() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(2600);
  for (let k = 0; k < 38; k++) {
    const t0 = dur * Math.pow(r(), 1.5) * 0.9;
    ajouter(b, bande(0.02, 2601 + k, () => 3000 + 3500 * r(), 3, (t) => expo(t, 0.003)), t0, 0.07 + 0.1 * r());
  }
  ajouter(b, bande(dur, 2699, () => 6000, 0.7, humps(dur, 0.1, 0.9)), 0, 0.06);
  return fondu(b, 0.003, 0.5);
}

// ------------------------------------------------------------------ Souffle, voix sans paroles, lueur
function souffleStatue() {
  const dur = 2.6;
  const b = bande(dur, 2700, (t) => 520 + 520 * Math.sin(Math.PI * t / dur), 0.8, humps(dur, 0.8, 1.1));
  for (let i = 0; i < b.length; i++) b[i] *= 0.65;
  ajouter(b, bande(dur, 2701, () => 90, 2, (t) => humps(dur, 0.9, 1.0)(t) * 0.25), 0, 1);
  return fondu(avecSalle(b, 0.3, 0.8, 0.6), 0.1, 0.8);
}
/** Murmure de voix de femme SANS PAROLES : voyelles chantées très bas, syllabes irrégulières, souffle. */
function murmureVoix(dur = 2.8, graine = 1, niveau = 1) {
  const a = alea(2800 + graine, 3.4, dur + 1);
  const g = alea(2810 + graine, 1.1, dur + 1);
  const x = chant((t) => mf(55 + 3 * g(t) - 1.5 * g(t + 2)), dur, graine % 2 ? "oh" : "mm", {
    vib: 0.006, vibHz: 4.2, souffle: 0.25, amp: (t) => humps(dur, 0.35, 0.6)(t) * (0.15 + 0.85 * lisse((a(t) - 0.28) / 0.45)),
  });
  for (let i = 0; i < x.length; i++) x[i] *= 0.5 * niveau;
  return fondu(avecSalle(x, 0.5, 0.86, 1.2), 0.05, 0.6);
}
/** Lèvres de pierre qui répètent à peine : mêmes syllabes, plus sèches et plus basses. */
function murmureLevres() {
  const dur = 1.9;
  const x = murmureVoix(dur, 2, 0.8);
  return passeBas(x, () => 1700);
}
/** La voix de la mère, dorée : quelques notes chantées sur « oh », très doux, voilées de réverbération. */
function voixDoree(variante = 0) {
  const notes: Array<[number, number, number]> = variante
    ? [[0, 64, 0.75], [0.85, 68, 0.7], [1.6, 71, 0.75], [2.5, 68, 1.3]]
    : [[0, 69, 0.8], [0.9, 72, 0.7], [1.7, 76, 1.2], [2.9, 72, 1.0]];
  const x = melodieChantee(notes, "oh", { total: 4.6, vib: 0.007 });
  for (let i = 0; i < x.length; i++) x[i] *= 0.3 * lisse(i / SR / 0.5);
  return fondu(avecSalle(x, 0.7, 0.9, 2.0), 0.1, 1.6);
}
/** Naissance de la lueur dans la poitrine : nappe cristalline qui monte, étincelles. */
function lueurDoree() {
  const dur = 4.0;
  const b = buf(dur + 1.5);
  const fr = [mf(69), mf(76), mf(81), mf(85), mf(88)];
  ajouter(b, nappe(fr, dur - 0.4, { att: 1.5, rel: 1.6, coupe: 5200, voix: 3, detune: 5, vib: 0.002, vol: 0.34, graine: 31 }), 0, 1);
  for (let k = 0; k < 9; k++) ajouter(b, marimba(88 + (k % 4) * 2 + (k > 4 ? 3 : 0), 0.6, 0.3 + 0.03 * k), 1.0 + k * 0.17 + 0.03 * (k % 3), 0.35);
  for (let i = 0; i < Math.round(1.6 * SR); i++) b[i] += sin(66, i / SR) * 0.12 * lisse(i / SR / 1.2) * lisse((1.6 - i / SR) / 0.4);
  return fondu(avecSalle(b, 0.6, 0.86, 1.4), 0.02, 1.4);
}
function cristal(f = 1760, graine = 1) {
  const b = cloche(f, 2.6, PARTIELS_CHAUDE, 0.55, { frappe: 0.12, brillance: 5200 });
  for (let i = 0; i < b.length; i++) b[i] *= 0.45;
  ajouter(b, aigu(0.006, 2900 + graine, (t) => expo(t, 0.001)), 0, 0.05);
  return fondu(avecSalle(b, 0.5, 0.84, 1.0), 0.0003, 0.8);
}
function etincelles() {
  const b = buf(2.4);
  [84, 88, 91, 95, 96, 91, 88, 93].forEach((m, k) => ajouter(b, marimba(m, 0.7, 0.4 + 0.03 * k), k * 0.12 + 0.02 * (k % 3), 0.5));
  return fondu(avecSalle(b, 0.45, 0.82, 1.0), 0.002, 0.8);
}
/** Pétales et feuilles d'or qui tournent : arpège montant très doux. */
function petales() {
  const b = buf(3.4);
  [72, 76, 79, 84, 88, 91, 96].forEach((m, k) => ajouter(b, marimba(m, 0.9, 0.3 + 0.03 * k), 0.1 + k * 0.2, 0.4));
  ajouter(b, bande(3.0, 3000, (t) => 3000 + 2000 * Math.sin(t * 2), 0.8, humps(3.0, 0.7, 1.4)), 0, 0.05);
  return fondu(avecSalle(b, 0.55, 0.86, 1.2), 0.01, 1.2);
}

// ------------------------------------------------------------------ La place : pas, feuilles, vent, nuit
function pasPave(graine: number) {
  const b = buf(0.3);
  ajouter(b, bande(0.14, 3100 + graine, () => 780 + 90 * graine, 1.4, (t) => lisse(t / 0.003) * expo(t, 0.03)), 0, 0.8);
  ajouter(b, bande(0.06, 3110 + graine, () => 3300, 2.5, (t) => lisse(t / 0.002) * expo(t, 0.007)), 0, 0.5);
  for (let i = 0; i < Math.round(0.1 * SR); i++) b[i] += sin(110 + 10 * graine, i / SR) * expo(i / SR, 0.025) * 0.35;
  return fondu(b, 0.001, 0.1);
}
function feuilles() {
  const dur = 1.9;
  const a = alea(3200, 18, dur);
  const b = bande(dur, 3201, () => 4600, 0.7, (t) => humps(dur, 0.1, 0.7)(t) * a(t) ** 3 * 0.8);
  ajouter(b, bande(dur, 3202, () => 1900, 1.0, (t) => humps(dur, 0.1, 0.6)(t) * a(t + 4) ** 3 * 0.35), 0, 1);
  return fondu(b, 0.004, 0.5);
}
function ventPlace() {
  const n = 12;
  const lent = alea(3300, 0.5, n + 2);
  const src = bruit(n, 3301, (t) => 340 + 260 * lent(t), (t) => 0.5 + 0.5 * lent(t + 1.3));
  const per = periodique(src, (x) => passeBas(x, () => 520));
  const r = rng(3302);
  for (let k = 0; k < 20; k++) {
    const t0 = Math.floor(r() * (n - 1));
    const f = bande(0.5, 3310 + k, () => 4300 + 600 * r(), 0.8, (t) => humps(0.5, 0.03, 0.4)(t) * 0.05);
    for (let i = 0; i < f.length; i++) per[(Math.round((t0 + r()) * SR) + i) % per.length] += f[i];
  }
  return per;
}
function grillons(secondes = 8) {
  const n = Math.round(secondes * SR);
  const b = new Float32Array(n);
  const voix = [[4380, 2.0, 36, 0.0], [4720, 1.75, 41, 0.31], [5060, 1.25, 33, 0.67]];
  for (const [fc, gr, pu, dec] of voix) {
    const fper = Math.max(1, Math.round(fc * secondes)) / secondes;
    const gHz = Math.round(gr * secondes) / secondes;
    const pHz = Math.round(pu * secondes) / secondes;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const gph = (t * gHz + dec) % 1;
      const grp = gph < 0.42 ? Math.sin(Math.PI * gph / 0.42) : 0;
      const pph = (t * pHz) % 1;
      const pulse = Math.sin(Math.PI * Math.min(1, pph / 0.55)) ** 2 * (pph < 0.55 ? 1 : 0);
      b[i] += Math.sin(TAU * fper * t) * grp * pulse * 0.07;
    }
  }
  return b;
}
function lampeGresille() {
  const dur = 2.6;
  const b = buf(dur);
  const a = alea(3400, 9, dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const s = sin(100, t) + 0.5 * sin(200, t, 1) + 0.3 * sin(300, t, 2) + 0.12 * sin(1200, t, 3);
    b[i] += s * 0.07 * humps(dur, 0.2, 0.8)(t) * (a(t) > 0.35 ? 1 : 0.3);
  }
  for (const t of [0.25, 0.7, 1.05, 1.62]) ajouter(b, bande(0.025, 3401 + t * 7, () => 2600, 3, (u) => expo(u, 0.004)), t, 0.45);
  return fondu(b, 0.01, 0.8);
}
function clocheLoin() {
  const b = cloche(196, 7.5, PARTIELS_BRONZE, 1.8, { frappe: 0.05, brillance: 1800 });
  for (let i = 0; i < b.length; i++) b[i] *= 0.55;
  passeBas(b, () => 1700);
  return fondu(avecSalle(b, 0.9, 0.9, 2.5), 0.004, 2.0);
}

// ------------------------------------------------------------------ Voisins, mère
function chuchote() {
  const b = buf(0.9);
  ajouter(b, bande(0.28, 3500, (t) => 6400 - 800 * t / 0.28, 0.7, (t) => lisse(t / 0.03) * lisse((0.28 - t) / 0.1) * 0.8), 0, 1);
  ajouter(b, bande(0.3, 3501, () => 4200, 0.8, (t) => lisse(t / 0.02) * lisse((0.3 - t) / 0.12) * 0.55), 0.3, 1);
  ajouter(b, bande(0.3, 3502, () => 1500, 1.2, (t) => lisse(t / 0.02) * lisse((0.3 - t) / 0.12) * 0.25), 0.3, 1);
  return fondu(avecSalle(b, 0.2, 0.7, 0.3), 0.004, 0.25);
}
function mainBouche() {
  const dur = 0.7;
  const b = bande(dur, 3510, (t) => 900 + 400 * Math.sin(TAU * 5 * t), 0.9, (t) => humps(dur, 0.04, 0.3)(t) * 0.55);
  ajouter(b, bande(dur, 3511, () => 3300, 0.7, humps(dur, 0.03, 0.25)), 0, 0.25);
  return fondu(b, 0.004, 0.2);
}
function tissu() {
  const dur = 0.9;
  const a = alea(3520, 12, dur);
  const b = bande(dur, 3521, (t) => 1100 + 500 * a(t), 0.9, (t) => humps(dur, 0.08, 0.4)(t) * (0.35 + 0.65 * a(t + 2)) * 0.6);
  ajouter(b, bande(dur, 3522, () => 3400, 0.7, (t) => humps(dur, 0.05, 0.3)(t) * a(t + 6) ** 2 * 0.3), 0, 1);
  return fondu(b, 0.005, 0.3);
}
function toux() {
  const b = buf(1.1);
  const coup = (t0: number, g: number) => {
    ajouter(b, bande(0.2, 3530 + Math.round(t0 * 10), (t) => 1500 - 500 * t / 0.2, 1.1, (t) => lisse(t / 0.006) * expo(t, 0.05) * 0.7), t0, g);
    for (let i = 0; i < Math.round(0.14 * SR); i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += (sin(210 * (1 - 0.35 * t / 0.14), t) * 0.5 + sin(420 * (1 - 0.35 * t / 0.14), t, 1) * 0.2) * expo(t, 0.05) * att(t, 0.004) * g * 0.5;
    }
  };
  coup(0.02, 1);
  coup(0.24, 0.7);
  ajouter(b, bande(0.45, 3540, (t) => 1700 - 800 * t / 0.45, 0.9, (t) => lisse(t / 0.05) * lisse((0.45 - t) / 0.2) * 0.2), 0.45, 1);
  return fondu(avecSalle(b, 0.25, 0.72, 0.4), 0.002, 0.25);
}
function parchemin() {
  const dur = 1.3;
  const a = alea(3600, 22, dur);
  const b = bande(dur, 3601, () => 3100, 0.8, (t) => humps(dur, 0.05, 0.4)(t) * a(t) ** 2 * 0.8);
  ajouter(b, bande(dur, 3602, () => 1100, 1.0, (t) => humps(dur, 0.05, 0.4)(t) * a(t + 5) ** 2 * 0.35), 0, 1);
  return fondu(b, 0.004, 0.3);
}
function sceau() {
  const b = buf(0.9);
  for (let i = 0; i < Math.round(0.4 * SR); i++) b[i] += (sin(96, i / SR) * 0.9 + sin(192, i / SR, 1) * 0.2) * expo(i / SR, 0.07) * att(i / SR, 0.004);
  ajouter(b, bande(0.2, 3610, () => 800, 1.4, (t) => expo(t, 0.04)), 0, 0.7);
  ajouter(b, bande(0.2, 3611, (t) => 1500 + 1200 * t / 0.2, 1.2, (t) => lisse(t / 0.02) * expo(t, 0.05) * 0.3), 0.08, 1);
  ajouter(b, bande(0.06, 3612, () => 3200, 3, (t) => expo(t, 0.01)), 0.02, 0.3);
  return fondu(avecSalle(b, 0.25, 0.72, 0.4), 0.002, 0.3);
}
/** Mains qui se lèvent au vote : froissements d'étoffe et un grincement de chaise. */
function vote() {
  const b = buf(1.6);
  [0, 0.12, 0.27, 0.4, 0.55].forEach((t, k) => ajouter(b, tissu(), t, 0.4 - 0.03 * k));
  const a = alea(3620, 9, 1);
  ajouter(b, bande(0.5, 3621, (t) => 480 + 260 * t / 0.5, 5, (t) => humps(0.5, 0.05, 0.2)(t) * (a(t) > 0.4 ? 1 : 0.2) * 0.4), 0.25, 1);
  return fondu(b, 0.005, 0.5);
}
function bancGrince() {
  const dur = 0.8;
  const a = alea(3630, 16, dur);
  const b = bande(dur, 3631, (t) => 420 + 200 * t / dur, 5, (t) => humps(dur, 0.04, 0.3)(t) * (a(t) > 0.4 ? 1 : 0.15) * 0.5);
  ajouter(b, bande(0.2, 3632, () => 300, 1.4, (t) => expo(t, 0.05)), 0, 0.5);
  return fondu(b, 0.003, 0.3);
}

// ------------------------------------------------------------------ L'étreinte
function etreinte() {
  const dur = 5.6;
  const b = buf(dur);
  ajouter(b, tissu(), 0, 0.9);
  ajouter(b, tissu(), 0.3, 0.6);
  ajouter(b, bande(1.8, 3700, (t) => 1500 - 500 * lisse(t / 1.8), 0.9, humps(1.8, 0.5, 0.9)), 0.9, 0.35);
  ajouter(b, nappe([mf(53), mf(60), mf(65), mf(69), mf(72)], 4.2, { att: 1.0, rel: 1.8, coupe: 2200, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 41 }), 0.5, 0.8);
  [[0.6, 65, 0.5], [0.7, 69, 0.4], [0.82, 72, 0.4]].forEach(([t, m, v]) => ajouter(b, piano(m, 4.0, v, 1.6), t, 0.8));
  return fondu(avecSalle(b, 0.55, 0.88, 1.5), 0.004, 1.6);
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
function noteSeule(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}
/** Bascule vers le souvenir : carillon qui s'étire vers le haut, voile doré. */
function souvenirOr() {
  const dur = 2.6;
  const b = buf(dur + 1);
  [[0, 72], [0.18, 76], [0.36, 79], [0.54, 84], [0.74, 88]].forEach(([t, m], k) => ajouter(b, cristal(mf(m), k), t, 0.5));
  ajouter(b, bande(dur, 3800, (t) => 800 + 3600 * lisse(t / dur), 0.8, humps(dur, 0.6, 1.2)), 0, 0.22);
  return fondu(avecSalle(b, 0.5, 0.86, 1.0), 0.005, 1.0);
}
/** Retour du souvenir : le carillon redescend, la teinte se refroidit. */
function souvenirRetour() {
  const dur = 2.2;
  const b = buf(dur + 1);
  [[0, 88], [0.2, 84], [0.4, 79], [0.62, 76], [0.86, 69]].forEach(([t, m], k) => ajouter(b, cristal(mf(m), k + 5), t, 0.45));
  ajouter(b, bande(dur, 3801, (t) => 4200 - 3000 * lisse(t / dur), 0.8, humps(dur, 0.2, 1.4)), 0, 0.2);
  return fondu(avecSalle(b, 0.5, 0.86, 1.0), 0.005, 1.0);
}

export function genererStatue(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("grain-pierre-a", grainPierre(1.4, 2100, 420), 0.7);
  w("grain-pierre-b", grainPierre(0.8, 2150, 640), 0.7);
  w("craque-pierre-a", craquePierre(1), 0.8);
  w("craque-pierre-b", craquePierre(2), 0.8);
  w("doigt-pierre", doigtPierre(), 0.85);
  w("tete-pierre", tetePierre(), 0.8);
  w("bras-pierre", brasPierre(), 0.8);
  w("agenouille", agenouille(), 0.9);
  w("pose-main", poseMain(), 0.8);
  w("poussiere-chute", poussiereChute(), 0.6);
  w("souffle-statue", souffleStatue(), 0.55);
  w("murmure-a", murmureVoix(2.8, 1), 0.55);
  w("murmure-b", murmureVoix(3.2, 2), 0.55);
  w("murmure-levres", murmureLevres(), 0.5);
  w("voix-doree-a", voixDoree(0), 0.6);
  w("voix-doree-b", voixDoree(1), 0.6);
  w("lueur-doree", lueurDoree(), 0.75);
  w("cristal-a", cristal(1760, 1), 0.6);
  w("cristal-b", cristal(2349, 2), 0.6);
  w("etincelles", etincelles(), 0.65);
  w("petales", petales(), 0.6);
  w("pas-pave-a", pasPave(1), 0.7);
  w("pas-pave-b", pasPave(2), 0.7);
  w("feuilles", feuilles(), 0.5);
  w("vent-place", ventPlace(), 0.5);
  w("grillons", grillons(8), 0.5);
  w("lampe-gresille", lampeGresille(), 0.5);
  w("cloche-loin", clocheLoin(), 0.7);
  w("chuchote", chuchote(), 0.6);
  w("main-bouche", mainBouche(), 0.5);
  w("tissu", tissu(), 0.55);
  w("toux", toux(), 0.6);
  w("parchemin", parchemin(), 0.6);
  w("sceau", sceau(), 0.8);
  w("vote", vote(), 0.55);
  w("banc-grince", bancGrince(), 0.6);
  w("etreinte", etreinte(), 0.8);
  w("coeur", coeur(), 0.85);
  w("note-seule", noteSeule(72), 0.7);
  w("note-finale", noteSeule(69, 7.5), 0.7);
  w("souvenir-or", souvenirOr(), 0.7);
  w("souvenir-retour", souvenirRetour(), 0.7);
  void passeHaut;
  ecrireManifeste(dir);
}
