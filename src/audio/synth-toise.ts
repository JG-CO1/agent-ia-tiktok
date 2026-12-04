/**
 * Bruitages de « Règle n°1 / La Toise » (vidéo regle-toise) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Cloche d'église lointaine, toise (grincement de bois et de laiton, claquement de règle), talons sur plancher (clics nets), talons posés,
 * pieds nus feutrés, robe qui traîne, tabouret, casserole et cuillère, poêle qui ronronne, papier peint déchiré, crayon, feuilles d'automne,
 * porte de bois, plancher qui craque, trois petits glissandi « boing » très doux, pizzicati, GESTES D'ARPÈGE de « Numbers » (montée, descente,
 * time-lapse accéléré, arpège qui se brise, arpège suspendu), chronomètre de ticks, phrases de piano (thème en version émotion, piano intime,
 * note qui tremble, note finale), accord majeur fragile, accord ample du souvenir de grandeur.
 * Générés par `npx tsx scripts/gen-sfx-toise.ts` dans video/public/sfx/toise/ (les stems et les sons communs sont dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bruit, bande, aigu, passeBas, passeHaut, reverbe, avecReverbe,
  marimba, pizz, piano, nappe, cloche, PARTIELS_BRONZE, SCALES_MIN, SCALES_MAJ, periodique, tic, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

/** Impulsions irrégulières filtrées : grincement de bois ou de laiton (stick-slip). */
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
const humps = (dur: number, a = 0.1, c = 0.25) => (t: number) => lisse(t / a) * lisse((dur - t) / c);
const copie = (b: Float32Array) => Float32Array.from(b);
function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}

// ------------------------------------------------------------------ Place, toise
function eglise(f: number, dur = 6.5) {
  const b = cloche(f, dur, PARTIELS_BRONZE, 1.5, { frappe: 0.1, battement: 0.0013, brillance: 1100 });
  passeBas(b, () => 1500);
  passeBas(b, () => 1700);
  const x = avecSalle(b, 0.9, 0.87, 1.5);
  return fondu(x, 0.01, 1.0);
}
function toiseGrince() {
  const dur = 1.4;
  const b = grincement(dur, (t) => 70 + 50 * t, (t) => 1000 + 500 * lisse(t / dur), 5, humps(dur, 0.1, 0.3), 700);
  // laiton : sifflement fin qui glisse
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = b[i] * 0.8 + sin(1750 + 90 * Math.sin(t * 9), t) * 0.07 * humps(dur, 0.2, 0.35)(t) * (0.6 + 0.4 * Math.sin(t * 31));
  }
  return fondu(b, 0.01, 0.25);
}
function toiseClac(graine: number) {
  const b = buf(1.0);
  ajouter(b, aigu(0.012, 710 + graine, (t) => expo(t, 0.002)), 0, 0.6);
  ajouter(b, bande(0.1, 711 + graine, () => 1500 + 200 * graine, 1.6, (t) => expo(t, 0.012)), 0, 0.9);
  for (let i = 0; i < Math.round(0.2 * SR); i++) b[i] += (sin(380 + 40 * graine, i / SR) + 0.5 * sin(790, i / SR, 1)) * expo(i / SR, 0.035) * 0.8;
  // tintement de laiton, très bref
  for (const [rp, a, d] of [[1, 1, 0.28], [2.76, 0.45, 0.14], [5.4, 0.2, 0.07]] as number[][]) for (let i = 0; i < Math.round(0.9 * SR); i++) b[Math.round(0.008 * SR) + i] += sin(2150 * rp, i / SR, rp) * a * expo(i / SR, d) * 0.14;
  return fondu(b, 0.0004, 0.2);
}
function regleTic() {
  const b = buf(0.14);
  ajouter(b, bande(0.14, 720, () => 1700, 3.5, (t) => expo(t, 0.004)), 0, 1);
  for (let i = 0; i < b.length; i++) b[i] += sin(950, i / SR) * expo(i / SR, 0.012) * 0.5 + sin(2900, i / SR) * expo(i / SR, 0.02) * 0.12;
  return fondu(b, 0.0002, 0.03);
}

// ------------------------------------------------------------------ Maison : plancher, cuisine
function talonClic(graine: number) {
  const b = buf(0.32);
  ajouter(b, bande(0.04, 730 + graine, () => 3300 + 200 * graine, 2.5, (t) => expo(t, 0.0028)), 0, 1);
  ajouter(b, bande(0.2, 731 + graine, () => 520 + 50 * graine, 3, (t) => expo(t, 0.022)), 0, 0.9);
  for (let i = 0; i < b.length; i++) b[i] += sin(170, i / SR) * expo(i / SR, 0.03) * 0.55 + sin(340, i / SR, 1) * expo(i / SR, 0.02) * 0.2;
  return fondu(b, 0.0002, 0.08);
}
function talonPose(graine: number) {
  const b = buf(0.3);
  ajouter(b, bande(0.2, 740 + graine, () => 340 + 40 * graine, 2, (t) => expo(t, 0.03)), 0, 1);
  for (let i = 0; i < b.length; i++) b[i] += sin(130 + 12 * graine, i / SR) * expo(i / SR, 0.05) * 0.9 + sin(520, i / SR) * expo(i / SR, 0.012) * 0.18;
  ajouter(b, bande(0.02, 741 + graine, () => 2000, 2, (t) => expo(t, 0.004)), 0, 0.3);
  return fondu(b, 0.001, 0.1);
}
function pieds(graine: number) {
  const b = buf(0.34);
  ajouter(b, bande(0.2, 750 + graine, () => 380 + 60 * graine, 1.2, (t) => lisse(t / 0.008) * expo(t, 0.04)), 0, 0.9);
  for (let i = 0; i < b.length; i++) b[i] += sin(95 + 10 * graine, i / SR) * expo(i / SR, 0.045) * 0.6;
  ajouter(b, bande(0.1, 751 + graine, () => 1500, 0.8, (t) => lisse(t / 0.015) * expo(t, 0.03) * 0.35), 0.02, 1);
  return fondu(b, 0.002, 0.1);
}
function robe() {
  const dur = 1.9;
  const b = bande(dur, 760, () => 3000, 0.7, humps(dur, 0.25, 0.5));
  const c = bande(dur, 761, (t) => 650 + 150 * Math.sin(t * 3), 0.9, (t) => humps(dur, 0.25, 0.5)(t) * (0.5 + 0.5 * Math.sin(TAU * 1.7 * t)) ** 2);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.5 + c[i] * 0.8;
  ajouter(b, grincement(0.5, () => 55, () => 700, 6, humps(0.5, 0.05, 0.2), 762), 0.9, 0.18);
  return fondu(b, 0.03, 0.4);
}
function tabouret() {
  const dur = 1.35;
  const b = grincement(dur, (t) => 90 - 30 * lisse(t / dur), (t) => 1150 + 450 * Math.sin(TAU * 1.6 * t), 6, (t) => humps(dur, 0.06, 0.2)(t) * (0.55 + 0.45 * Math.abs(Math.sin(TAU * 2.3 * t))), 770);
  ajouter(b, bande(0.15, 771, () => 300, 2, (t) => expo(t, 0.03)), dur - 0.2, 0.5);
  return fondu(b, 0.005, 0.2);
}
function casserole() {
  const b = buf(1.6);
  const r = rng(780);
  for (const [f, a, d] of [[640, 1, 0.12], [1330, 0.7, 0.16], [2180, 0.5, 0.1], [3190, 0.3, 0.07], [4300, 0.16, 0.04]] as number[][]) {
    for (let i = 0; i < b.length; i++) b[i] += sin(f * (1 + 0.004 * r()), i / SR, f) * a * expo(i / SR, d * 2.2) * 0.4;
  }
  ajouter(b, bande(0.1, 781, () => 600, 1.4, (t) => expo(t, 0.02)), 0, 0.8);
  ajouter(b, aigu(0.01, 782, (t) => expo(t, 0.002)), 0, 0.4);
  return fondu(b, 0.0005, 0.4);
}
function cuillere() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(790);
  for (let k = 0; k < 6; k++) {
    const t0 = 0.12 + k * 0.4 + 0.02 * r();
    const f = k % 2 ? 2650 : 2320;
    const n = buf(0.3);
    for (let i = 0; i < n.length; i++) n[i] = (sin(f, i / SR) + 0.4 * sin(f * 2.7, i / SR)) * expo(i / SR, 0.05) * att(i / SR, 0.0005);
    ajouter(b, n, t0, 0.5 - 0.04 * k);
  }
  ajouter(b, bande(dur, 791, () => 2200, 0.8, (t) => humps(dur, 0.1, 0.4)(t) * (0.5 + 0.5 * Math.sin(TAU * 2.5 * t)) * 0.14), 0, 1);
  return fondu(b, 0.01, 0.3);
}
function poele(secondes = 8) {
  const n = Math.round(secondes * SR);
  const r = rng(800);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  const bas = periodique(b, (t3) => passeBas(t3, () => 130));
  const mid = periodique(b, (t3) => passeBas(t3, () => 420));
  const out = new Float32Array(n);
  const f1 = Math.round(0.4 * secondes) / secondes;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = bas[i] * 4.5 * (0.75 + 0.25 * Math.sin(TAU * f1 * t)) + mid[i] * 1.2 * (0.5 + 0.5 * Math.sin(TAU * f1 * 2 * t + 1));
  }
  for (let k = 0; k < 18; k++) {
    const c = bande(0.015, 801 + k, () => 1200 + 2500 * r(), 2, (t) => expo(t, 0.003));
    const t0 = Math.floor(r() * (secondes - 0.2) * SR);
    const g = 0.04 + 0.12 * r();
    for (let i = 0; i < c.length; i++) out[(t0 + i) % n] += c[i] * g;
  }
  return out;
}

// ------------------------------------------------------------------ Papier, crayon, feuilles, bois
function papierDechire(dur: number, graine: number) {
  const b = buf(dur);
  const r = rng(810 + graine);
  let t = 0.02;
  while (t < dur - 0.08) {
    const u = t / dur;
    const g = lisse(u / 0.2) * lisse((1 - u) / 0.35);
    ajouter(b, bande(0.025, 820 + Math.floor(t * 1000), () => 1500 + 3500 * r(), 1.6, (x) => expo(x, 0.005)), t, g * (0.3 + 0.7 * r()));
    t += 0.006 + 0.02 * r() * (1 - 0.5 * g);
  }
  ajouter(b, bande(dur, 811, (x) => 700 + 1400 * x / dur, 0.9, (x) => lisse(x / (dur * 0.3)) * lisse((dur - x) / (dur * 0.4)) * 0.35), 0, 1);
  return fondu(b, 0.005, 0.15);
}
function crayon() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(830);
  let t = 0.08;
  let k = 0;
  while (t < dur - 0.3) {
    const d = 0.16 + 0.08 * r();
    const f = passeHaut(bande(d, 831 + k, (x) => 2800 + 900 * (x / d), 0.7, (x) => lisse(x / 0.03) * lisse((d - x) / 0.05)), 1500);
    ajouter(b, f, t, 0.5);
    t += d + 0.07 + 0.05 * r();
    k++;
  }
  ajouter(b, bande(0.03, 832, () => 900, 2, (x) => expo(x, 0.006)), 0.04, 0.3);
  return fondu(b, 0.005, 0.2);
}
function feuilles() {
  const dur = 3.4;
  const b = buf(dur);
  const r = rng(840);
  for (let k = 0; k < 70; k++) {
    const u = Math.pow(r(), 1.1);
    const t0 = 0.05 + u * (dur - 0.5);
    ajouter(b, bande(0.04 + 0.04 * r(), 841 + k, () => 3000 + 3500 * r(), 1.3, (x) => expo(x, 0.01) * lisse(x / 0.002)), t0, (0.2 + 0.8 * r()) * (0.5 + 0.5 * Math.sin(Math.PI * t0 / dur)));
  }
  ajouter(b, bande(dur, 842, () => 4200, 0.6, humps(dur, 0.6, 1.0)), 0, 0.1);
  return fondu(b, 0.02, 0.5);
}
function porteBois() {
  const b = buf(1.6);
  ajouter(b, bande(0.05, 850, () => 2600, 2.5, (t) => expo(t, 0.004)), 0, 0.7); // le loquet
  for (let i = 0; i < Math.round(0.1 * SR); i++) b[i] += sin(1250, i / SR) * expo(i / SR, 0.01) * 0.25;
  ajouter(b, grincement(0.8, (t) => 55 + 30 * t, (t) => 480 + 220 * t, 5, humps(0.8, 0.08, 0.25), 851), 0.1, 0.8);
  const t0 = 1.0;
  ajouter(b, bande(0.25, 852, () => 380, 1.5, (t) => expo(t, 0.05)), t0, 0.9);
  for (let i = 0; i < Math.round(0.35 * SR); i++) b[Math.round(t0 * SR) + i] += (sin(120, i / SR) * 0.8 + sin(240, i / SR, 1) * 0.3) * expo(i / SR, 0.08);
  return fondu(b, 0.002, 0.25);
}
function plancher(graine: number) {
  const dur = 0.9 + 0.1 * graine;
  return fondu(grincement(dur, (t) => 40 + 35 * (t / dur) * graine, (t) => 600 + 300 * lisse(t / dur), 6, humps(dur, 0.08, 0.25), 860 + graine), 0.005, 0.15);
}

// ------------------------------------------------------------------ Glissandi très doux (humour sombre), pizzicati
function glissando(courbe: (t: number) => number, dur: number, vibr = 0) {
  const b = buf(dur);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = courbe(t) * (1 + vibr * Math.sin(TAU * 11 * t));
    ph += (TAU * f) / SR;
    b[i] = (Math.sin(ph) + 0.28 * Math.sin(2 * ph + 0.5) + 0.08 * Math.sin(3 * ph)) * lisse(t / 0.012) * expo(t, dur * 0.4) * lisse((dur - t) / 0.12);
  }
  passeBas(b, () => 1900);
  return avecSalle(b, 0.25, 0.7, 0.4);
}

// ------------------------------------------------------------------ Arpèges de « Numbers » (gestes)
function course(notes: number[], temps: number[], vel: number[], opts: { pizz?: boolean; salle?: number; queue?: number } = {}) {
  const fin = temps[temps.length - 1] + 1.4;
  const b = buf(fin);
  notes.forEach((m, i) => ajouter(b, opts.pizz ? pizz(m, 0.35, vel[i]) : marimba(m, 1.0, vel[i]), temps[i]));
  return avecSalle(b, opts.salle ?? 0.25, 0.8, opts.queue ?? 0.6);
}
function arpegeMonte() {
  const sc = SCALES_MIN[0];
  return course(sc, sc.map((_, k) => k * 0.12), sc.map((_, k) => 0.45 + 0.07 * k));
}
function arpegeDescend() {
  const sc = [...SCALES_MIN[0]].reverse();
  return course(sc, sc.map((_, k) => k * 0.11), sc.map((_, k) => 1 - 0.07 * k));
}
function arpegeTimelapse() {
  // 24 degrés de Fa mineur depuis Fa2, de plus en plus vite (0,39 s -> 0,13 s entre deux notes) : le temps qui s'emballe
  const pas = [0, 2, 3, 5, 7, 8, 10];
  const notes: number[] = [];
  const temps: number[] = [];
  const vel: number[] = [];
  let t = 0;
  for (let k = 0; k < 24; k++) {
    notes.push(41 + 12 * Math.floor(k / 7) + pas[k % 7]);
    temps.push(t);
    vel.push(0.4 + 0.6 * (k / 23));
    t += 0.39 * Math.pow(0.95, k);
  }
  return course(notes, temps, vel, { salle: 0.3, queue: 1.0 });
}
function chronoTicks(dur = 6.2) {
  const b = buf(dur + 0.2);
  const T = tic("tic");
  const O = tic("toc");
  let k = 0;
  let prev = 0;
  for (let i = 0; i < Math.round(dur * SR); i++) {
    const t = i / SR;
    const n = Math.floor(3 * t + (14 * t * t * t) / (3 * dur * dur));
    if (n > prev) {
      ajouter(b, k % 2 ? O : T, t, 0.5 + 0.5 * (t / dur));
      k++;
      prev = n;
    }
  }
  return fondu(b, 0.002, 0.05);
}
function arpegeDescendCourt() {
  const sc = [77, 75, 73, 72, 70];
  return course(sc, sc.map((_, k) => k * 0.115), sc.map((_, k) => 1 - 0.14 * k), { salle: 0.25 });
}
function pizzTombe() {
  const dur = 0.9;
  const b = buf(dur);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 659 * Math.pow(0.5, 1.4 * Math.min(1, t / 0.7) ** 1.3);
    ph += (TAU * f) / SR;
    let s = 0;
    for (let k = 1; k <= 7; k += 2) s += (Math.sin(k * ph) / (k * k)) * (k % 4 === 1 ? 1 : -1);
    b[i] = s * 1.2 * att(t, 0.001) * expo(t, 0.22);
  }
  return fondu(avecSalle(b, 0.25, 0.7, 0.4), 0.0004, 0.3);
}
function arpegeBrise() {
  const sc = SCALES_MIN[0];
  const b = buf(2.6);
  for (let k = 0; k < 6; k++) ajouter(b, marimba(sc[k], 1.0, 0.5 + 0.09 * k), k * 0.2);
  // la 7e note se fêle : deux hauteurs qui se battent, un souffle de verre, coupure
  const t0 = 1.2;
  const n = buf(0.7);
  for (let i = 0; i < n.length; i++) {
    const t = i / SR;
    const f = 622.25 * (1 - 0.06 * lisse(t / 0.4));
    n[i] = (sin(f, t) + 0.8 * sin(f * 1.0595 * (1 + 0.03 * Math.sin(t * 40)), t, 1) + 0.5 * sin(f * 3.9, t)) * 0.5 * expo(t, 0.18) * att(t, 0.001);
  }
  ajouter(b, n, t0, 1);
  ajouter(b, aigu(0.18, 870, (t) => expo(t, 0.03)), t0 + 0.02, 0.3);
  for (let k = 0; k < 6; k++) ajouter(b, bande(0.03, 871 + k, () => 3500 + 900 * k, 3, (t) => expo(t, 0.006)), t0 + 0.1 + 0.07 * k, 0.15);
  return fondu(avecSalle(b, 0.28, 0.8, 0.6), 0.0004, 0.5);
}
function arpegeSuspendu() {
  const sc = SCALES_MAJ[0];
  const b = buf(6.5);
  [4, 5, 6].forEach((d, k) => ajouter(b, marimba(sc[d], 1.0, 0.45 + 0.1 * k), k * 0.38));
  ajouter(b, piano(76, 5.5, 0.55, 1.8), 1.14); // Mi5 : la sensible, qui reste suspendue
  return fondu(avecSalle(b, 0.7, 0.88, 2.0), 0.0004, 1.2);
}

// ------------------------------------------------------------------ Piano, accords
function theme() {
  const b = buf(10.5);
  const notes: Array<[number, number, number]> = [[0, 77, 0.75], [1.35, 72, 0.6], [2.7, 68, 0.6], [4.3, 68, 0.55], [5.6, 77, 0.65], [6.9, 75, 0.5]];
  for (const [t, m, v] of notes) ajouter(b, piano(m, 5.2, v, 1.5), t);
  return fondu(avecSalle(b, 0.75, 0.88, 2.0), 0.002, 1.5);
}
function pianoIntime() {
  const b = buf(8.0);
  const notes: Array<[number, number, number]> = [[0, 53, 0.55], [0.34, 60, 0.45], [0.7, 63, 0.4], [1.25, 68, 0.5], [2.5, 49, 0.55], [2.85, 56, 0.42], [3.22, 60, 0.4], [3.7, 65, 0.42], [4.35, 72, 0.5]];
  for (const [t, m, v] of notes) ajouter(b, piano(m, 5.0, v, 1.5), t);
  return fondu(avecSalle(b, 0.6, 0.87, 2.0), 0.002, 1.5);
}
function pianoTremble() {
  const n = piano(72, 5.2, 0.7, 1.8);
  const b = Float32Array.from(n);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] *= 1 - 0.38 * (0.5 + 0.5 * Math.sin(TAU * 6.4 * t)) * lisse(t / 0.3) * (0.4 + 0.6 * expo(t, 2.2));
  }
  return fondu(avecSalle(b, 0.7, 0.88, 2.0), 0.002, 1.3);
}
function noteFinale() {
  const n = piano(72, 7, 0.6, 2.2);
  return fondu(avecSalle(n, 0.8, 0.9, 2.5), 0.002, 2.0);
}
function accordMajeur() {
  const b = buf(7.0);
  [[0, 65, 0.55], [0.07, 69, 0.45], [0.14, 72, 0.45], [0.22, 79, 0.35]].forEach(([t, m, v]) => ajouter(b, piano(m, 5.5, v, 1.8), t));
  return fondu(avecSalle(b, 0.7, 0.88, 2.0), 0.002, 1.8);
}
function accordGrandeur() {
  const dur = 4.4;
  const fr = [49, 56, 61, 65, 72, 75].map(mf);
  const cordes = nappe(fr, 2.7, { att: 0.95, rel: 1.5, coupe: 2100, voix: 4, detune: 7, vib: 0.0035, vol: 0.5, graine: 7 });
  const cuivre = nappe(fr.slice(0, 5), 2.3, { att: 0.55, rel: 1.4, coupe: 1250, voix: 3, detune: 4, vol: 0.55, graine: 9 });
  const b = buf(dur + 1.4);
  ajouter(b, cordes, 0, 1);
  ajouter(b, cuivre, 0.1, 0.85);
  const x = avecSalle(b, 0.55, 0.86, 0.5);
  return fondu(x, 0.01, 1.2);
}

export function genererToise(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("eglise-a", eglise(174.61), 0.7);
  w("eglise-b", eglise(130.81), 0.7);
  w("toise-grince", toiseGrince(), 0.7);
  w("toise-clac-a", toiseClac(1), 0.9);
  w("toise-clac-b", toiseClac(2), 0.9);
  w("regle-tic", regleTic(), 0.8);
  w("talon-a", talonClic(1), 0.9);
  w("talon-b", talonClic(2), 0.9);
  w("talon-pose-a", talonPose(1), 0.85);
  w("talon-pose-b", talonPose(2), 0.85);
  w("pieds-nus-a", pieds(1), 0.7);
  w("pieds-nus-b", pieds(2), 0.7);
  w("robe", robe(), 0.6);
  w("tabouret", tabouret(), 0.7);
  w("casserole", casserole(), 0.8);
  w("cuillere", cuillere(), 0.6);
  w("poele", poele(8), 0.5);
  w("papier-dechire-a", papierDechire(1.3, 1), 0.8);
  w("papier-dechire-b", papierDechire(0.8, 2), 0.7);
  w("crayon", crayon(), 0.6);
  w("feuilles", feuilles(), 0.6);
  w("porte-bois", porteBois(), 0.8);
  w("plancher-a", plancher(1), 0.6);
  w("plancher-b", plancher(2), 0.6);
  w("boing-voute", glissando((t) => 620 - 230 * lisse(t / 0.4), 0.9), 0.6);
  w("boing-genoux", glissando((t) => (t < 0.28 ? 600 - 220 * lisse(t / 0.28) : t < 0.5 ? 380 + 90 * lisse((t - 0.28) / 0.22) : 470 - 140 * lisse((t - 0.5) / 0.3)), 1.0), 0.6);
  w("boing-boule", glissando((t) => 700 - 420 * lisse(t / 0.6), 1.0, 0.05), 0.6);
  [[1, 65], [2, 68], [3, 72], [4, 77]].forEach(([i, m]) => w(`pizz-${i}`, avecSalle(pizz(m, 0.45, 1), 0.15, 0.7, 0.3), 0.8));
  w("arpege-monte", arpegeMonte(), 0.8);
  w("arpege-descend", arpegeDescend(), 0.8);
  w("arpege-timelapse", arpegeTimelapse(), 0.85);
  w("chrono-ticks", chronoTicks(5.5), 0.8);
  w("arpege-descend-court", arpegeDescendCourt(), 0.8);
  w("pizz-tombe", pizzTombe(), 0.8);
  w("arpege-brise", arpegeBrise(), 0.85);
  w("arpege-suspendu", arpegeSuspendu(), 0.8);
  w("theme-emotion", theme(), 0.8);
  w("piano-intime", pianoIntime(), 0.75);
  w("piano-tremble", pianoTremble(), 0.75);
  w("piano-final", noteFinale(), 0.75);
  w("accord-majeur", accordMajeur(), 0.75);
  w("accord-grandeur", accordGrandeur(), 0.85);
  ecrireManifeste(dir);
}
