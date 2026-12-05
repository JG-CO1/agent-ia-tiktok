/**
 * Bruitages de « Règle n°2 de la ville : une seule photo par maison » (vidéo regle-photo) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Déclic et flash d'appareil, minuteur (bips du compte à rebours, réglage, voyant), cadres posés / qui tremblent / qui tintent, effacement du père
 * (souffle qui se dissout), marteau sur le toit, assiettes, chaise, retournement du carton et plume qui écrit, battement de cœur, grillons de nuit,
 * oiseaux du matin, lampadaire qui s'allume, porte, pas sur l'herbe et sur le bois du perron, tissu tiré par la manche, appareil posé sur le muret,
 * vague, chanson d'Étienne (boîte à musique), phrases de piano (souvenir, lettre, étreinte), accord chaud de l'étreinte, étincelles de cœurs.
 * Générés par `npx tsx scripts/gen-sfx-photo.ts` dans video/public/sfx/photo/ (les stems de musique et les sons communs sont dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe,
  marimba, pizz, piano, nappe, periodique, riser, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

const humps = (dur: number, a = 0.1, c = 0.25) => (t: number) => lisse(t / a) * lisse((dur - t) / c);
function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
/** Impulsions irrégulières filtrées (stick-slip) : grincement de bois, de chaise, de porte. */
function grincement(dur: number, taux: (t: number) => number, centre: (t: number) => number, q: number, env: (t: number) => number, graine: number) {
  const b = buf(dur);
  const r = rng(graine);
  let ph = 0;
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += taux(t) / SR;
    let x = 0;
    if (ph >= 1) {
      ph -= 1;
      x = 0.4 + 0.6 * r();
    }
    x += (r() * 2 - 1) * 0.02;
    const f = 2 * Math.sin((Math.PI * Math.min(centre(t), 9000)) / SR);
    lp += f * bp;
    const hp = x * 6 - lp - bp / q;
    bp += f * hp;
    b[i] = bp * env(t);
  }
  return b;
}

// ------------------------------------------------------------------ Appareil photo : déclic, flash, minuteur
function declic() {
  const b = buf(0.34);
  ajouter(b, bande(0.03, 901, () => 3400, 3, (t) => expo(t, 0.003)), 0, 0.9);
  ajouter(b, bande(0.04, 902, () => 2300, 2.5, (t) => expo(t, 0.004)), 0.052, 0.8);
  for (let i = 0; i < Math.round(0.12 * SR); i++) b[i] += sin(190, i / SR) * expo(i / SR, 0.02) * 0.5;
  for (let i = 0; i < Math.round(0.1 * SR); i++) b[Math.round(0.052 * SR) + i] += sin(260, i / SR) * expo(i / SR, 0.016) * 0.4;
  ajouter(b, bande(0.22, 903, (t) => 900 - 500 * t / 0.22, 1.4, (t) => lisse(t / 0.01) * expo(t, 0.05) * 0.25), 0.1, 1);
  return fondu(b, 0.0002, 0.08);
}
/** Flash : la charge siffle (0,0 → 0,42 s), le pop éclate à 0,42 s, un voile brillant retombe. */
function flash() {
  const dur = 3.0;
  const b = buf(dur);
  const tp = 0.42;
  let ph = 0;
  for (let i = 0; i < Math.round(tp * SR); i++) {
    const t = i / SR;
    ph += (TAU * (1800 + 5200 * (t / tp) ** 2)) / SR;
    b[i] += Math.sin(ph) * 0.16 * lisse(t / 0.08) * (0.6 + 0.4 * (t / tp));
  }
  ajouter(b, aigu(0.05, 910, (t) => expo(t, 0.008)), tp, 1.0);
  ajouter(b, bande(0.5, 911, (t) => 4200 - 2600 * lisse(t / 0.5), 0.9, (t) => lisse(t / 0.004) * expo(t, 0.12)), tp, 0.9);
  for (let i = 0; i < Math.round(1.1 * SR); i++) {
    const t = i / SR;
    b[Math.round(tp * SR) + i] += (sin(78 * (1 + 0.8 * expo(t, 0.05)), t) * 0.8 + sin(156, t, 1) * 0.25) * expo(t, 0.28) * att(t, 0.002);
  }
  const voile = buf(2.4);
  for (let i = 0; i < voile.length; i++) {
    const t = i / SR;
    voile[i] = (sin(3520, t) * 0.5 + sin(5274, t, 1) * 0.3 + sin(7040, t, 2) * 0.18) * expo(t, 0.5) * lisse(t / 0.03) * 0.28;
  }
  ajouter(b, voile, tp + 0.02, 1);
  return fondu(avecSalle(b, 0.5, 0.86, 0.6), 0.003, 0.9);
}
function bip(f: number, dur = 0.1, vol = 1) {
  const b = buf(dur + 0.05);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const s = Math.sin(TAU * f * t) + 0.32 * Math.sin(TAU * f * 3 * t) + 0.1 * Math.sin(TAU * f * 5 * t);
    b[i] = s * vol * att(t, 0.002) * lisse((dur - t) / 0.02);
  }
  return fondu(b, 0.0005, 0.01);
}
function minuteurRegle() {
  const b = buf(0.7);
  [[1318.5, 0], [1568, 0.12], [1760, 0.24], [2093, 0.4]].forEach(([f, t]) => ajouter(b, bip(f, 0.08), t, 0.8));
  return b;
}
function minuteurFinal() {
  const b = buf(0.9);
  [0, 0.14, 0.28].forEach((t) => ajouter(b, bip(2637, 0.09), t, 0.9));
  ajouter(b, bip(3136, 0.4), 0.44, 0.8);
  return fondu(avecSalle(b, 0.15, 0.7, 0.3), 0.0005, 0.15);
}
function ledBip() {
  return fondu(avecSalle(bip(1568, 0.05, 0.6), 0.2, 0.7, 0.25), 0.0005, 0.06);
}
function poseMuret() {
  const b = buf(0.5);
  ajouter(b, bande(0.2, 920, () => 300, 1.6, (t) => expo(t, 0.03)), 0, 0.9);
  for (let i = 0; i < Math.round(0.3 * SR); i++) b[i] += (sin(140, i / SR) * 0.8 + sin(280, i / SR, 1) * 0.25) * expo(i / SR, 0.06);
  ajouter(b, bande(0.03, 921, () => 2600, 3, (t) => expo(t, 0.004)), 0.012, 0.5);
  ajouter(b, bande(0.06, 922, () => 1600, 3, (t) => expo(t, 0.01)), 0.09, 0.25);
  return fondu(b, 0.0004, 0.15);
}

// ------------------------------------------------------------------ Cadres, verre, bois
function cadrePose(graine: number) {
  const b = buf(0.5);
  ajouter(b, bande(0.15, 930 + graine, () => 650 + 80 * graine, 2, (t) => expo(t, 0.018)), 0, 0.9);
  for (let i = 0; i < Math.round(0.25 * SR); i++) b[i] += (sin(210 + 20 * graine, i / SR) * 0.7 + sin(430, i / SR, 1) * 0.2) * expo(i / SR, 0.04);
  ajouter(b, bande(0.02, 931 + graine, () => 2400, 3, (t) => expo(t, 0.003)), 0, 0.35);
  for (let i = 0; i < Math.round(0.4 * SR); i++) b[Math.round(0.03 * SR) + i] += sin(2850 + 150 * graine, i / SR) * expo(i / SR, 0.05) * 0.06;
  return fondu(b, 0.0004, 0.12);
}
function cadreDecroche() {
  const b = buf(0.9);
  ajouter(b, grincement(0.3, () => 70, () => 1100, 5, humps(0.3, 0.03, 0.1), 940), 0, 0.5);
  ajouter(b, bande(0.03, 941, () => 3000, 3, (t) => expo(t, 0.004)), 0.28, 0.7);
  ajouter(b, bande(0.4, 942, (t) => 700 - 300 * t / 0.4, 1.2, (t) => lisse(t / 0.02) * expo(t, 0.09) * 0.5), 0.3, 1);
  for (let i = 0; i < Math.round(0.3 * SR); i++) b[Math.round(0.3 * SR) + i] += sin(190, i / SR) * expo(i / SR, 0.05) * 0.5;
  return fondu(b, 0.002, 0.2);
}
function cadreDing(f: number, graine: number) {
  const b = buf(1.1);
  for (const [rp, a, d] of [[1, 1, 0.22], [2.4, 0.4, 0.12], [4.6, 0.18, 0.06]] as number[][]) {
    for (let i = 0; i < b.length; i++) b[i] += sin(f * rp, i / SR, rp) * a * expo(i / SR, d) * 0.3 * att(i / SR, 0.0005);
  }
  ajouter(b, aigu(0.008, 950 + graine, (t) => expo(t, 0.0015)), 0, 0.15);
  return fondu(avecSalle(b, 0.3, 0.75, 0.5), 0.0003, 0.3);
}
function cadresTremblent() {
  const dur = 1.7;
  const b = buf(dur);
  const r = rng(960);
  let t = 0.02;
  while (t < dur - 0.1) {
    const u = t / dur;
    const g = lisse(u / 0.15) * lisse((1 - u) / 0.6);
    ajouter(b, bande(0.04, 961 + Math.floor(t * 1000), () => 500 + 1700 * r(), 2, (x) => expo(x, 0.008)), t, g * (0.3 + 0.7 * r()));
    t += 0.02 + 0.06 * r();
  }
  ajouter(b, bande(dur, 962, () => 180, 1.2, (x) => humps(dur, 0.2, 0.7)(x) * (0.5 + 0.5 * Math.sin(TAU * 11 * x)) * 0.12), 0, 1);
  return fondu(b, 0.01, 0.3);
}
function marteau(graine: number) {
  const b = buf(0.6);
  ajouter(b, bande(0.12, 970 + graine, () => 420, 1.6, (t) => expo(t, 0.02)), 0, 0.9);
  for (let i = 0; i < Math.round(0.2 * SR); i++) b[i] += (sin(160, i / SR) * 0.7 + sin(320, i / SR, 1) * 0.2) * expo(i / SR, 0.035);
  for (const [f, a, d] of [[1850 + 120 * graine, 0.5, 0.06], [3100, 0.25, 0.035]] as number[][]) for (let i = 0; i < Math.round(0.35 * SR); i++) b[i] += sin(f, i / SR) * a * expo(i / SR, d) * 0.5;
  ajouter(b, aigu(0.01, 971 + graine, (t) => expo(t, 0.002)), 0, 0.35);
  return fondu(avecSalle(b, 0.12, 0.7, 0.3), 0.0003, 0.2);
}
function assiette(graine: number) {
  const b = buf(0.8);
  for (const [f, a, d] of [[1800, 1, 0.07], [3120, 0.6, 0.05], [4700, 0.3, 0.03], [6200, 0.15, 0.02]] as number[][]) {
    for (let i = 0; i < b.length; i++) b[i] += sin(f * (1 + 0.01 * graine), i / SR, f) * a * expo(i / SR, d) * 0.26 * att(i / SR, 0.0004);
  }
  ajouter(b, bande(0.1, 980 + graine, () => 500, 1.5, (t) => expo(t, 0.015)), 0, 0.7);
  for (let i = 0; i < Math.round(0.15 * SR); i++) b[i] += sin(150, i / SR) * expo(i / SR, 0.02) * 0.4;
  return fondu(avecSalle(b, 0.15, 0.7, 0.3), 0.0003, 0.25);
}
function chaiseGrince() {
  const dur = 1.2;
  const b = grincement(dur, (t) => 80 - 25 * lisse(t / dur), (t) => 1000 + 400 * Math.sin(TAU * 1.5 * t), 6, (t) => humps(dur, 0.05, 0.2)(t) * (0.55 + 0.45 * Math.abs(Math.sin(TAU * 2.1 * t))), 990);
  ajouter(b, bande(0.15, 991, () => 280, 2, (t) => expo(t, 0.03)), dur - 0.2, 0.5);
  return fondu(b, 0.005, 0.2);
}
function papierRetourne() {
  const dur = 0.7;
  const b = buf(dur);
  ajouter(b, bande(dur, 1000, (t) => 2600 - 1700 * t / dur, 0.9, (t) => lisse(t / 0.08) * lisse((0.45 - t) / 0.2) * 0.5), 0, 1);
  ajouter(b, bande(dur, 1001, (t) => 1600, 1.2, (t) => (t > 0.12 && t < 0.4 ? 0.2 * (0.5 + 0.5 * Math.sin(TAU * 18 * t)) : 0)), 0, 1);
  ajouter(b, bande(0.12, 1002, () => 700, 1.8, (t) => expo(t, 0.02)), 0.44, 0.7);
  for (let i = 0; i < Math.round(0.14 * SR); i++) b[Math.round(0.44 * SR) + i] += sin(170, i / SR) * expo(i / SR, 0.03) * 0.35;
  return fondu(b, 0.005, 0.15);
}
function plume(dur: number, graine: number) {
  const b = buf(dur);
  const r = rng(1010 + graine);
  let t = 0.05;
  let k = 0;
  while (t < dur - 0.15) {
    const d = 0.1 + 0.07 * r();
    const f = passeHaut(bande(d, 1011 + graine * 50 + k, (x) => 2500 + 1100 * (x / d), 0.7, (x) => lisse(x / 0.02) * lisse((d - x) / 0.04)), 1400);
    ajouter(b, f, t, 0.42);
    t += d + 0.03 + 0.05 * r();
    k++;
  }
  return fondu(b, 0.005, 0.15);
}

// ------------------------------------------------------------------ Corps, souffles, tissu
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
function souffleDoux() {
  const dur = 1.8;
  const b = bande(dur, 1020, (t) => 900 + 900 * Math.sin(Math.PI * t / dur), 0.7, humps(dur, 0.7, 0.8));
  for (let i = 0; i < b.length; i++) b[i] *= 0.7;
  return fondu(b, 0.05, 0.4);
}
function efface() {
  const dur = 2.2;
  const b = buf(dur);
  ajouter(b, bande(dur, 1030, (t) => 5200 - 3600 * lisse(t / dur), 0.8, (t) => lisse(t / 0.5) * lisse((dur - t) / 1.0) * 0.5), 0, 1);
  // tintement inversé qui se dissout (carillon à rebours)
  const rev = buf(1.4);
  for (const [f, a] of [[1760, 1], [2637, 0.6], [3520, 0.4]] as number[][]) for (let i = 0; i < rev.length; i++) rev[i] += sin(f, i / SR) * a * expo(1.4 - i / SR, 0.35) * 0.1;
  ajouter(b, rev, 0.1, 1);
  for (let i = 0; i < Math.round(dur * SR); i++) {
    const t = i / SR;
    b[i] += sin(330 * (1 - 0.3 * lisse(t / dur)), t) * 0.12 * lisse(t / 0.4) * lisse((dur - t) / 0.9);
  }
  return fondu(avecSalle(b, 0.5, 0.85, 0.8), 0.02, 0.8);
}
function efface2() {
  const dur = 3.0;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(92 * (1 - 0.4 * lisse(t / dur)), t) * 0.6 + sin(184 * (1 - 0.4 * lisse(t / dur)), t, 1) * 0.2) * lisse(t / 0.3) * lisse((dur - t) / 1.4) * 0.8;
  }
  ajouter(b, bande(dur, 1040, (t) => 3800 - 3000 * lisse(t / dur), 0.7, (t) => lisse(t / 0.4) * lisse((dur - t) / 1.2) * 0.4), 0, 1);
  return fondu(avecSalle(b, 0.4, 0.86, 0.8), 0.02, 0.9);
}
function tissuTire() {
  const dur = 0.7;
  const b = bande(dur, 1050, (t) => 700 + 300 * Math.sin(TAU * 4 * t), 0.9, (t) => humps(dur, 0.06, 0.3)(t) * (0.5 + 0.5 * Math.sin(TAU * 6 * t)) ** 2);
  ajouter(b, bande(dur, 1051, () => 3200, 0.7, humps(dur, 0.05, 0.3)), 0, 0.3);
  return fondu(b, 0.005, 0.15);
}
function whooshRue() {
  const dur = 1.5;
  const b = bande(dur, 1060, (t) => 500 + 3500 * Math.sin(Math.PI * t / dur) ** 1.4, 0.8, (t) => lisse(t / 0.5) * lisse((dur - t) / 0.7) * 0.7);
  return fondu(b, 0.02, 0.5);
}
function vague() {
  const dur = 5.0;
  const b = bruit(dur, 1070, (t) => 380 + 900 * Math.sin(Math.PI * t / dur), (t) => lisse(t / 2.0) * lisse((dur - t) / 2.0) * 0.8);
  ajouter(b, bande(dur, 1071, (t) => 2600, 0.6, (t) => lisse((t - 1.6) / 1.0) * lisse((dur - t) / 1.6) * 0.1), 0, 1);
  return fondu(b, 0.05, 1.0);
}

// ------------------------------------------------------------------ Lumière, porte, pas
function lampadaire() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.03, 1080, () => 2400, 3, (t) => expo(t, 0.004)), 0, 0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const s = sin(100, t) + 0.5 * sin(200, t, 1) + 0.25 * sin(300, t, 2);
    b[i] += s * 0.1 * lisse((t - 0.02) / 0.25) * lisse((dur - t) / 0.7) * (1 + 0.1 * Math.sin(TAU * 7 * t));
  }
  for (let i = 0; i < b.length; i++) b[i] += sin(1200 + 900 * lisse((i / SR - 0.02) / 0.2), i / SR) * 0.04 * expo(i / SR, 0.25) * att(i / SR, 0.02);
  return fondu(b, 0.0005, 0.5);
}
function porteOuvre() {
  const b = buf(1.5);
  ajouter(b, bande(0.05, 1090, () => 2600, 2.5, (t) => expo(t, 0.004)), 0, 0.6);
  ajouter(b, grincement(1.0, (t) => 50 + 30 * t, (t) => 460 + 240 * t, 5, humps(1.0, 0.08, 0.3), 1091), 0.08, 0.7);
  ajouter(b, bande(0.25, 1092, () => 320, 1.5, (t) => expo(t, 0.05)), 1.1, 0.4);
  return fondu(b, 0.002, 0.3);
}
function pasHerbe(graine: number) {
  const b = buf(0.3);
  ajouter(b, bande(0.2, 1100 + graine, () => 420 + 60 * graine, 0.9, (t) => lisse(t / 0.01) * expo(t, 0.045)), 0, 0.8);
  ajouter(b, bande(0.14, 1101 + graine, () => 3600, 0.8, (t) => lisse(t / 0.006) * expo(t, 0.03) * 0.5), 0.01, 1);
  for (let i = 0; i < Math.round(0.12 * SR); i++) b[i] += sin(95 + 8 * graine, i / SR) * expo(i / SR, 0.03) * 0.4;
  return fondu(b, 0.002, 0.08);
}
function pasBois(graine: number) {
  const b = buf(0.34);
  ajouter(b, bande(0.2, 1110 + graine, () => 360 + 50 * graine, 2, (t) => expo(t, 0.03)), 0, 0.9);
  for (let i = 0; i < Math.round(0.25 * SR); i++) b[i] += sin(120 + 10 * graine, i / SR) * expo(i / SR, 0.05) * 0.7 + sin(480, i / SR) * expo(i / SR, 0.012) * 0.15;
  return fondu(b, 0.001, 0.1);
}

// ------------------------------------------------------------------ Nature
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
  const sourd = bruit(secondes, 1120, () => 700, () => 0.012);
  const per = periodique(sourd, (x) => passeBas(x, () => 700));
  for (let i = 0; i < n; i++) b[i] += per[i];
  return b;
}
function oiseaux() {
  const dur = 8.0;
  const b = buf(dur);
  const r = rng(1130);
  const chant = (t0: number, f0: number, nb: number) => {
    for (let k = 0; k < nb; k++) {
      const d = 0.07 + 0.05 * r();
      const f1 = f0 * (0.8 + 0.7 * r());
      const f2 = f0 * (0.9 + 0.8 * r());
      const c = buf(d + 0.02);
      let ph = 0;
      for (let i = 0; i < c.length; i++) {
        const t = i / SR;
        ph += (TAU * (f1 + (f2 - f1) * (t / d) + 120 * Math.sin(TAU * 30 * t))) / SR;
        c[i] = Math.sin(ph) * lisse(t / 0.01) * lisse((d - t) / 0.02) * 0.5;
      }
      ajouter(b, c, t0 + k * (d + 0.045), 0.6);
    }
  };
  [[0.4, 3600, 5], [1.5, 4300, 3], [2.9, 3300, 7], [4.3, 4600, 4], [5.5, 3900, 6], [6.6, 3500, 3]].forEach(([t, f, n]) => chant(t, f, n));
  return fondu(avecSalle(b, 0.25, 0.7, 0.4), 0.01, 0.2);
}

// ------------------------------------------------------------------ Musique : chanson, piano, accords
function chansonEtienne() {
  // boîte à musique : petite chanson d'Étienne en Do majeur, simple, un peu fausse de nostalgie
  const b = buf(7.0);
  const mel: Array<[number, number, number]> = [
    [0.0, 72, 0.5], [0.42, 76, 0.45], [0.84, 79, 0.5], [1.4, 76, 0.4],
    [2.0, 81, 0.5], [2.42, 79, 0.45], [2.84, 76, 0.45], [3.4, 74, 0.4],
    [4.0, 72, 0.5], [4.42, 74, 0.4], [4.84, 76, 0.45], [5.4, 79, 0.5],
  ];
  for (const [t, m, v] of mel) ajouter(b, marimba(m + 12, 0.9, v), t, 0.8);
  for (const [t, m] of [[0, 48], [2.0, 53], [4.0, 55]] as number[][]) ajouter(b, piano(m, 2.4, 0.3, 1.2), t, 0.5);
  return fondu(avecSalle(b, 0.45, 0.85, 1.5), 0.002, 1.2);
}
function pianoSouvenir() {
  const b = buf(9.0);
  const notes: Array<[number, number, number]> = [[0, 72, 0.5], [0.7, 68, 0.42], [1.5, 65, 0.45], [2.6, 63, 0.42], [3.5, 65, 0.4], [4.6, 68, 0.45], [5.8, 72, 0.5]];
  for (const [t, m, v] of notes) ajouter(b, piano(m, 4.8, v, 1.5), t);
  return fondu(avecSalle(b, 0.7, 0.88, 2.0), 0.002, 1.8);
}
function pianoLettre() {
  const b = buf(8.5);
  const notes: Array<[number, number, number]> = [[0, 65, 0.45], [0.55, 68, 0.4], [1.1, 72, 0.4], [2.0, 77, 0.5], [3.4, 75, 0.4], [4.8, 72, 0.45]];
  for (const [t, m, v] of notes) ajouter(b, piano(m, 4.8, v, 1.5), t);
  return fondu(avecSalle(b, 0.75, 0.88, 2.0), 0.002, 1.8);
}
function noteSeule(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}
function accordEtreinte() {
  const dur = 7.5;
  const fr = [53, 60, 65, 69, 72, 77].map(mf);
  const cordes = nappe(fr, 5.2, { att: 1.1, rel: 2.0, coupe: 2400, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 11 });
  const b = buf(dur + 1.5);
  ajouter(b, cordes, 0, 1);
  [[0, 65, 0.55], [0.08, 69, 0.45], [0.16, 72, 0.45], [0.26, 77, 0.4]].forEach(([t, m, v]) => ajouter(b, piano(m, 5.5, v, 1.8), t, 0.9));
  return fondu(avecSalle(b, 0.55, 0.88, 1.5), 0.005, 1.8);
}
function etincelles() {
  const b = buf(2.6);
  const sc = [84, 88, 91, 93, 96, 91, 88, 96];
  sc.forEach((m, k) => ajouter(b, marimba(m, 0.7, 0.4 + 0.04 * k), k * 0.13 + 0.02 * (k % 3), 0.5));
  return fondu(avecSalle(b, 0.45, 0.82, 1.0), 0.002, 0.8);
}
function montee() {
  return fondu(riser(3.2, false), 0.01, 0.4);
}

export function genererPhoto(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("declic-appareil", declic(), 0.85);
  w("flash", flash(), 0.95);
  w("bip", bip(1760, 0.09), 0.6);
  w("bip-aigu", bip(2349, 0.09), 0.62);
  w("bip-pressant", bip(2793, 0.07), 0.65);
  w("minuteur-regle", minuteurRegle(), 0.7);
  w("minuteur-final", minuteurFinal(), 0.8);
  w("led-bip", ledBip(), 0.5);
  w("pose-muret", poseMuret(), 0.85);
  w("cadre-pose-a", cadrePose(1), 0.8);
  w("cadre-pose-b", cadrePose(2), 0.8);
  w("cadre-decroche", cadreDecroche(), 0.8);
  w("cadre-ding-a", cadreDing(2093, 1), 0.6);
  w("cadre-ding-b", cadreDing(2349, 2), 0.6);
  w("cadre-ding-c", cadreDing(2637, 3), 0.6);
  w("cadres-tremblent", cadresTremblent(), 0.7);
  w("marteau-a", marteau(1), 0.85);
  w("marteau-b", marteau(2), 0.85);
  w("assiette-a", assiette(1), 0.75);
  w("assiette-b", assiette(2), 0.75);
  w("chaise-grince", chaiseGrince(), 0.7);
  w("papier-retourne", papierRetourne(), 0.75);
  w("plume-a", plume(1.2, 1), 0.6);
  w("plume-b", plume(1.3, 2), 0.6);
  w("plume-c", plume(1.1, 3), 0.6);
  w("coeur", coeur(), 0.85);
  w("souffle-doux", souffleDoux(), 0.55);
  w("efface", efface(), 0.7);
  w("efface-grave", efface2(), 0.75);
  w("tissu-tire", tissuTire(), 0.7);
  w("whoosh-rue", whooshRue(), 0.65);
  w("vague", vague(), 0.6);
  w("lampadaire", lampadaire(), 0.6);
  w("porte-ouvre", porteOuvre(), 0.75);
  w("pas-herbe-a", pasHerbe(1), 0.7);
  w("pas-herbe-b", pasHerbe(2), 0.7);
  w("pas-bois-a", pasBois(1), 0.8);
  w("pas-bois-b", pasBois(2), 0.8);
  w("grillons", grillons(8), 0.5);
  w("oiseaux", oiseaux(), 0.55);
  w("chanson-etienne", chansonEtienne(), 0.75);
  w("piano-souvenir", pianoSouvenir(), 0.75);
  w("piano-lettre", pianoLettre(), 0.75);
  w("note-seule", noteSeule(72), 0.7);
  w("note-finale", noteSeule(69, 7.5), 0.7);
  w("accord-etreinte", accordEtreinte(), 0.8);
  w("etincelles", etincelles(), 0.7);
  w("montee", montee(), 0.6);
  void pizz;
  ecrireManifeste(dir);
}
