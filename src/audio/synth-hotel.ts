/**
 * Bruitages de « Chambre 31 » (vidéo hotel-chambre31) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Grand hôtel Art déco : porte tournante, talons sur marbre, pas sur moquette, pas de cave, sonnette de comptoir, lustre, assiettes, horloge à balancier
 * (coups de cloche), clé qu'on décroche, scintillement de la clé, serrure, porte qui grince, porte qui se ferme, grille de laiton de l'ascenseur,
 * ding, descente de cabine, arrivée ; la BERCEUSE fredonnée par monsieur Paul (mélodie originale, mineure, qui reste en suspens), sa version PIANO
 * et sa version BOÎTE À MUSIQUE qui, elle, se résout en majeur ; tonnerre, pluie, craquement d'éclair ; pleur de nouveau-né (court, très doux) ;
 * glissement de fiche, classeur, tampon, stylo, pages, lettre dépliée, ampoule qui grésille, goutte, reniflement, sanglot étouffé, cœur qui bat,
 * billets et pièces, balancement du berceau, tablier, lumière dorée (arpège de cloches en majeur), oiseaux de l'aube, ambiances (hall, cave, ville la nuit).
 * Générés par `npx tsx scripts/gen-sfx-hotel.ts` dans video/public/sfx/hotel/ (les stems de « Numbers » et les sons communs sont dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bruit, bande, aigu, passeBas, passeHaut, reverbe,
  piano, nappe, cloche, melodieChantee, chant, PARTIELS_BRONZE, PARTIELS_CHAUDE, periodique, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

// ------------------------------------------------------------------ Outils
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
/** Le son + sa réverbération (mélange `humide`), avec `queue` secondes de rab. */
function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2, damp = 0.5) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
/** Boucle exacte avec réverbération (signal périodique répété 3 fois). */
function salleBoucle(src: Float32Array, humide: number, decay = 0.85, damp = 0.45) {
  return periodique(src, (t3) => {
    const r = reverbe(t3, decay, damp);
    for (let i = 0; i < t3.length; i++) t3[i] += r[i] * humide;
  });
}
/** Petit tintement métallique : partiels inharmoniques courts. */
function tintement(f: number, dur: number, tau: number, vol = 1) {
  const b = buf(dur);
  for (const [rp, a, d] of [[1, 1, 1], [2.76, 0.5, 0.5], [5.4, 0.22, 0.25], [8.9, 0.1, 0.12]] as number[][]) {
    for (let i = 0; i < b.length; i++) b[i] += sin(f * rp, i / SR, rp) * a * expo(i / SR, tau * d) * vol * 0.3;
  }
  return fondu(b, 0.0003, 0.05);
}

// ------------------------------------------------------------------ Entrée, pas
function tournante() {
  const dur = 2.8;
  const b = bande(dur, 900, (t) => 500 + 900 * lisse(t / dur), 0.7, (t) => humps(dur, 0.6, 0.9)(t) * 0.5);
  for (const t0 of [0.45, 1.1, 1.75]) {
    for (let i = 0; i < Math.round(0.3 * SR); i++) b[Math.round(t0 * SR) + i] += sin(82, i / SR) * expo(i / SR, 0.06) * 0.5;
    ajouter(b, bande(0.2, 901 + t0 * 10, () => 300, 1.5, (t) => expo(t, 0.04)), t0, 0.5);
  }
  ajouter(b, grincement(1.6, () => 40, (t) => 900 + 300 * t, 6, humps(1.6, 0.2, 0.5), 902), 0.3, 0.14);
  ajouter(b, tintement(2600, 0.7, 0.2), 0.5, 0.18);
  return fondu(avecSalle(b, 0.3, 0.8, 0.6), 0.01, 0.4);
}
function pasMarbre(g: number) {
  const b = buf(0.5);
  ajouter(b, bande(0.04, 910 + g, () => 3000 + 250 * g, 2.5, (t) => expo(t, 0.003)), 0, 1);
  ajouter(b, bande(0.2, 911 + g, () => 620 + 60 * g, 3, (t) => expo(t, 0.02)), 0, 0.8);
  for (let i = 0; i < b.length; i++) b[i] += sin(180 + 10 * g, i / SR) * expo(i / SR, 0.03) * 0.5;
  return fondu(avecSalle(b, 0.45, 0.86, 0.8, 0.3), 0.0002, 0.2);
}
function pasMoquette(g: number) {
  const b = buf(0.3);
  ajouter(b, bande(0.2, 920 + g, () => 260 + 30 * g, 1.2, (t) => lisse(t / 0.01) * expo(t, 0.035)), 0, 0.9);
  for (let i = 0; i < b.length; i++) b[i] += sin(78 + 6 * g, i / SR) * expo(i / SR, 0.04) * 0.55;
  return fondu(b, 0.002, 0.1);
}
function pasCave(g: number) {
  const b = buf(0.4);
  ajouter(b, bande(0.1, 930 + g, () => 700 + 80 * g, 2.2, (t) => expo(t, 0.018)), 0, 0.9);
  ajouter(b, aigu(0.03, 931 + g, (t) => expo(t, 0.006)), 0, 0.22);
  for (let i = 0; i < b.length; i++) b[i] += sin(105 + 8 * g, i / SR) * expo(i / SR, 0.04) * 0.6;
  return fondu(avecSalle(b, 0.6, 0.88, 1.4, 0.55), 0.0005, 0.25);
}

// ------------------------------------------------------------------ Hall : comptoir, lustre, horloge, restaurant
function sonnette() {
  const b = buf(2.0);
  for (const [rp, a, d] of [[1, 1, 0.9], [2.76, 0.4, 0.5], [5.4, 0.15, 0.22]] as number[][]) for (let i = 0; i < b.length; i++) b[i] += sin(2093 * rp, i / SR, rp) * a * expo(i / SR, d) * 0.4;
  ajouter(b, aigu(0.008, 940, (t) => expo(t, 0.002)), 0, 0.3);
  return fondu(avecSalle(b, 0.25, 0.8, 0.5), 0.0003, 0.3);
}
function lustre() {
  const dur = 3.2;
  const b = buf(dur);
  const r = rng(950);
  for (let k = 0; k < 16; k++) {
    const t0 = 0.05 + Math.pow(r(), 0.8) * (dur - 1.0);
    ajouter(b, tintement(2400 + 3200 * r(), 0.5, 0.1 + 0.2 * r()), t0, (0.25 + 0.75 * r()) * (1 - 0.5 * t0 / dur));
  }
  return fondu(avecSalle(b, 0.55, 0.88, 1.2, 0.3), 0.01, 0.6);
}
function assiettes() {
  const dur = 2.4;
  const b = buf(dur);
  const r = rng(960);
  for (let k = 0; k < 6; k++) {
    const t0 = 0.1 + k * 0.36 + 0.08 * r();
    ajouter(b, tintement(2200 + 1700 * r(), 0.35, 0.05 + 0.04 * r()), t0, 0.45 + 0.4 * r());
    ajouter(b, bande(0.05, 961 + k, () => 1500, 2, (t) => expo(t, 0.008)), t0, 0.22);
  }
  return fondu(avecSalle(b, 0.25, 0.8, 0.5), 0.01, 0.3);
}
function horlogeCoup() {
  const b = cloche(196, 5.0, PARTIELS_BRONZE, 1.7, { frappe: 0.1, battement: 0.0012, brillance: 1200 });
  passeBas(b, () => 2200);
  return fondu(avecSalle(b, 0.7, 0.87, 1.2), 0.004, 1.2);
}
function horlogeTictac() {
  const b = buf(4.0);
  for (let k = 0; k < 4; k++) {
    const f = k % 2 ? 1100 : 1500;
    ajouter(b, bande(0.08, 970 + k, () => f, 3.5, (t) => expo(t, 0.004)), k, 1);
    for (let i = 0; i < Math.round(0.08 * SR); i++) b[Math.round(k * SR) + i] += sin(f * 0.55, i / SR) * expo(i / SR, 0.012) * 0.35;
  }
  return fondu(avecSalle(b, 0.15, 0.7, 0.4), 0.0005, 0.2);
}

// ------------------------------------------------------------------ Clé, serrure, portes, ascenseur
function cleDecroche() {
  const b = buf(1.0);
  ajouter(b, bande(0.12, 980, (t) => 3400 - 1200 * t / 0.12, 1.4, (t) => lisse(t / 0.01) * expo(t, 0.04)), 0, 0.5);
  for (const [t0, f, v] of [[0.0, 3050, 0.9], [0.07, 3380, 0.6], [0.16, 2850, 0.5], [0.3, 3200, 0.3]] as number[][]) ajouter(b, tintement(f, 0.6, 0.18), t0, v);
  ajouter(b, bande(0.03, 981, () => 800, 2, (t) => expo(t, 0.006)), 0.02, 0.4);
  return fondu(avecSalle(b, 0.2, 0.75, 0.4), 0.0003, 0.3);
}
function cleBrille() {
  const dur = 2.2;
  const b = buf(dur);
  const r = rng(985);
  for (let k = 0; k < 7; k++) ajouter(b, tintement(3500 + 2800 * r(), 0.9, 0.35), k * 0.12 + 0.05 * r(), 0.5 - 0.05 * k);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(3520, t) * 0.3 + sin(4699, t, 1) * 0.2) * lisse(t / 0.05) * expo(t, 0.55) * (0.8 + 0.2 * Math.sin(TAU * 5 * t));
  }
  return fondu(avecSalle(b, 0.5, 0.85, 0.8, 0.35), 0.002, 0.6);
}
function serrure() {
  const b = buf(1.0);
  const clic = (t0: number, f: number, v: number) => {
    ajouter(b, bande(0.04, 990 + f, () => f, 3, (t) => expo(t, 0.004)), t0, v);
    for (let i = 0; i < Math.round(0.05 * SR); i++) b[Math.round(t0 * SR) + i] += sin(f * 0.35, i / SR) * expo(i / SR, 0.01) * 0.3 * v;
  };
  clic(0, 2400, 0.8);
  ajouter(b, grincement(0.28, () => 90, () => 1500, 6, humps(0.28, 0.03, 0.08), 991), 0.05, 0.3);
  clic(0.4, 1500, 1);
  ajouter(b, tintement(2900, 0.4, 0.1), 0.42, 0.12);
  return fondu(avecSalle(b, 0.15, 0.7, 0.4), 0.0003, 0.2);
}
function porteGrince() {
  const dur = 2.6;
  const b = grincement(dur, (t) => 45 + 18 * t, (t) => 360 + 420 * lisse(t / dur), 5, humps(dur, 0.12, 0.5), 995);
  ajouter(b, bande(0.05, 996, () => 2600, 2.5, (t) => expo(t, 0.004)), 0, 0.5);
  ajouter(b, bande(dur, 997, () => 900, 0.7, humps(dur, 0.3, 0.7)), 0, 0.05);
  return fondu(avecSalle(b, 0.2, 0.8, 0.6), 0.003, 0.4);
}
function porteFerme() {
  const b = buf(1.8);
  ajouter(b, bande(0.3, 1000, () => 330, 1.5, (t) => expo(t, 0.06)), 0, 1);
  for (let i = 0; i < Math.round(0.5 * SR); i++) b[i] += (sin(72, i / SR) * 0.9 + sin(144, i / SR, 1) * 0.3) * expo(i / SR, 0.1);
  ajouter(b, bande(0.04, 1001, () => 2300, 2.5, (t) => expo(t, 0.004)), 0.06, 0.4);
  return fondu(avecSalle(b, 0.4, 0.84, 0.8, 0.5), 0.0005, 0.4);
}
function grilleLaiton() {
  const dur = 1.5;
  const out = buf(dur);
  ajouter(out, grincement(0.8, () => 70, (t) => 1500 + 900 * t, 5, humps(0.8, 0.05, 0.15), 1010), 0, 0.5);
  const r = rng(1011);
  for (let k = 0; k < 22; k++) ajouter(out, tintement(1500 + 1200 * r(), 0.25, 0.04), 0.02 + (k / 22) * 0.78 + 0.02 * r(), 0.18 + 0.2 * r());
  ajouter(out, bande(0.2, 1012, () => 420, 1.5, (t) => expo(t, 0.04)), 0.85, 0.9);
  for (let i = 0; i < Math.round(0.3 * SR); i++) out[Math.round(0.85 * SR) + i] += sin(95, i / SR) * expo(i / SR, 0.06) * 0.6;
  ajouter(out, tintement(2200, 0.6, 0.15), 0.86, 0.35);
  return fondu(avecSalle(out, 0.3, 0.8, 0.5), 0.003, 0.3);
}
function ascenseurDing() {
  const b = buf(2.2);
  for (const [rp, a, d] of [[1, 1, 0.7], [1.5, 0.15, 0.35], [2, 0.3, 0.3], [3.01, 0.1, 0.15]] as number[][]) for (let i = 0; i < b.length; i++) b[i] += sin(1568 * rp, i / SR) * a * expo(i / SR, d) * att(i / SR, 0.002);
  return fondu(avecSalle(b, 0.3, 0.8, 0.8), 0.0005, 0.5);
}
function ascenseurDescente() {
  const dur = 7.0;
  const b = buf(dur);
  const r = rng(1020);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    y += 0.01 * (r() * 2 - 1 - y);
    const f = 58 - 3 * Math.min(1, t / dur);
    b[i] = (sin(f, t) * 0.8 + sin(f * 2, t, 0.7) * 0.35 + sin(f * 3.01, t, 1.3) * 0.12 + y * 5) * (0.8 + 0.2 * Math.sin(TAU * 0.35 * t));
  }
  passeBas(b, () => 320);
  // câbles : un très léger frottement qui monte
  ajouter(b, bande(dur, 1021, (t) => 700 + 160 * Math.sin(TAU * 0.6 * t), 1.1, humps(dur, 1.0, 1.4)), 0, 0.05);
  for (let i = 0; i < b.length; i++) b[i] *= lisse(i / SR / 0.9) * lisse((dur - i / SR) / 1.3);
  return b;
}
function ascenseurArrivee() {
  const b = buf(2.6);
  for (let i = 0; i < Math.round(1.1 * SR); i++) {
    const t = i / SR;
    b[i] += (sin(54, t) * 0.7 + sin(108, t, 0.7) * 0.25) * (1 - lisse(t / 1.1)) * 0.6;
  }
  ajouter(b, bande(0.25, 1030, () => 300, 1.4, (t) => expo(t, 0.05)), 1.1, 0.9);
  for (let i = 0; i < Math.round(0.5 * SR); i++) b[Math.round(1.1 * SR) + i] += sin(66, i / SR) * expo(i / SR, 0.1) * 0.9;
  ajouter(b, ascenseurDing(), 1.45, 0.7);
  return fondu(avecSalle(b, 0.25, 0.8, 0.5), 0.003, 0.5);
}

// ------------------------------------------------------------------ La berceuse (mélodie originale) : fredonnée, piano, boîte à musique
/** [début en croches de 0,34 s, midi, durée en croches] — mode mineur (Fa mineur) : elle reste en suspens sur le Do. */
const BERCEUSE_MIN: Array<[number, number, number]> = [
  [0, 60, 1.4], [1.5, 65, 1.4], [3, 68, 2.4],
  [5.6, 67, 1.4], [7.1, 65, 1.4], [8.6, 63, 2.4],
  [11.2, 65, 1.4], [12.7, 60, 1.4], [14.2, 63, 1.4], [15.7, 61, 1.4], [17.2, 60, 3.2],
];
/** Même mélodie en Fa majeur : la dernière note se résout sur le Fa. */
const BERCEUSE_MAJ: Array<[number, number, number]> = [
  [0, 60, 1.4], [1.5, 65, 1.4], [3, 69, 2.4],
  [5.6, 67, 1.4], [7.1, 65, 1.4], [8.6, 64, 2.4],
  [11.2, 65, 1.4], [12.7, 60, 1.4], [14.2, 64, 1.4], [15.7, 62, 1.4], [17.2, 65, 3.6],
];
const CR = 0.34;
function berceuseFredonnee() {
  const notes = BERCEUSE_MIN.map(([t, m, d]) => [t * CR, m, d * CR - 0.05] as [number, number, number]);
  const v = melodieChantee(notes, "mm", { vib: 0.012, total: 6.4 });
  passeBas(v, () => 2600);
  return fondu(avecSalle(v, 0.3, 0.8, 1.0), 0.05, 0.8);
}
function pianoBerceuse(maj: boolean, haut = 0) {
  const notes = (maj ? BERCEUSE_MAJ : BERCEUSE_MIN).map(([t, m, d]) => [t * CR * 1.25, m + haut, d] as [number, number, number]);
  const fin = notes[notes.length - 1][0];
  const b = buf(fin + 5.5);
  notes.forEach(([t, m], i) => {
    ajouter(b, piano(m, 4.2, 0.5 - 0.02 * (i % 3), 1.4), t);
    if (i % 3 === 0) ajouter(b, piano(m - 12, 4.5, 0.3, 1.6), t);
  });
  if (maj) for (const [dt, m, v] of [[0.1, 53, 0.35], [0.15, 60, 0.3], [0.2, 69, 0.28]] as number[][]) ajouter(b, piano(m, 5.5, v, 1.8), fin + dt);
  return fondu(avecSalle(b, 0.6, 0.87, 0.5), 0.003, 1.8);
}
function noteFinale() {
  const b = buf(8.0);
  ajouter(b, piano(77, 7, 0.6, 2.2), 0);
  ajouter(b, piano(53, 7, 0.35, 2.2), 0.05);
  ajouter(b, piano(69, 7, 0.25, 2.2), 0.12);
  return fondu(avecSalle(b, 0.8, 0.9, 2.0), 0.002, 2.0);
}
function boiteMusique() {
  const notes = BERCEUSE_MAJ.map(([t, m, d]) => [t * CR * 1.1, m + 12, d] as [number, number, number]);
  const fin = notes[notes.length - 1][0];
  const b = buf(fin + 4.0);
  for (const [t, m] of notes) ajouter(b, cloche(mf(m), 2.2, PARTIELS_CHAUDE, 0.55, { frappe: 0.05, battement: 0.001, brillance: 2600 }), t, 0.7);
  return fondu(avecSalle(b, 0.55, 0.86, 1.0, 0.35), 0.003, 1.5);
}

// ------------------------------------------------------------------ Orage et pluie, pleur de nouveau-né
function tonnerre() {
  const dur = 4.8;
  const r = rng(1040);
  const b = bruit(dur, 1041, (t) => 130 + 150 * expo(t, 0.5), (t) => lisse(t / 0.01) * (expo(t, 0.55) * 0.8 + 0.2 * expo(t, 2.2)));
  for (let k = 0; k < 7; k++) {
    const t0 = 0.4 + k * 0.4 + 0.2 * r();
    ajouter(b, bruit(0.9, 1042 + k, () => 90 + 60 * r(), (t) => lisse(t / 0.05) * expo(t, 0.3)), t0, 0.5 * (1 - k / 9));
  }
  ajouter(b, aigu(0.06, 1043, (t) => expo(t, 0.012)), 0, 0.12);
  passeBas(b, () => 600);
  return fondu(avecSalle(b, 0.45, 0.88, 0.5, 0.6), 0.004, 1.0);
}
function eclair() {
  const b = buf(1.4);
  ajouter(b, aigu(0.2, 1050, (t) => expo(t, 0.03)), 0, 0.8);
  ajouter(b, bande(0.8, 1051, (t) => 2500 - 1700 * lisse(t / 0.8), 0.8, (t) => lisse(t / 0.004) * expo(t, 0.14)), 0, 0.8);
  for (let i = 0; i < Math.round(0.5 * SR); i++) b[i] += sin(70, i / SR) * expo(i / SR, 0.1) * 0.8;
  return fondu(avecSalle(b, 0.3, 0.8, 0.4), 0.0003, 0.4);
}
function pluie(secondes = 8) {
  const n = Math.round(secondes * SR);
  const r = rng(1060);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const out = periodique(src, (t3) => {
    passeBas(t3, () => 6500);
    passeHaut(t3, 900);
  });
  const f = Math.round(0.5 * secondes) / secondes;
  for (let i = 0; i < n; i++) out[i] *= 0.75 + 0.25 * Math.sin(TAU * f * (i / SR));
  for (let k = 0; k < 90; k++) {
    const c = bande(0.02, 1061 + k, () => 2500 + 3500 * r(), 2, (t) => expo(t, 0.004));
    const t0 = Math.floor(r() * (secondes - 0.1) * SR);
    const g = 0.1 + 0.4 * r();
    for (let i = 0; i < c.length; i++) out[(t0 + i) % n] += c[i] * g * 0.15;
  }
  return out;
}
/** Pleur de nouveau-né : deux petits cris aigus et fragiles (très court, très doux). */
function bebePleure() {
  const dur = 2.1;
  const salves: Array<[number, number]> = [[0.05, 0.75], [1.1, 0.8]];
  const f0 = (t: number) => {
    let f = 400;
    for (const [t0, d] of salves) {
      const u = (t - t0) / d;
      if (u >= 0 && u <= 1) f = 380 + 200 * Math.sin(Math.PI * Math.min(1, u * 1.1)) - 60 * u;
    }
    return f;
  };
  const amp = (t: number) => {
    let a = 0;
    for (const [t0, d] of salves) {
      const u = (t - t0) / d;
      if (u >= 0 && u <= 1) a = Math.max(a, lisse(u / 0.15) * lisse((1 - u) / 0.45) * (0.8 + 0.2 * Math.sin(TAU * 18 * t)));
    }
    return a;
  };
  const b = chant(f0, dur, "ah", { vib: 0.025, vibHz: 6.5, amp, souffle: 0.1, tilt: 0.95, plafond: 4800 });
  passeBas(b, () => 3800);
  return fondu(avecSalle(b, 0.3, 0.8, 0.6), 0.02, 0.4);
}

// ------------------------------------------------------------------ Papiers, cave, émotions
function fiche() {
  const dur = 0.9;
  const b = bande(dur, 1070, (t) => 2200 + 1500 * t, 0.8, humps(dur, 0.15, 0.35));
  ajouter(b, bande(0.05, 1071, () => 1200, 2, (t) => expo(t, 0.01)), 0.02, 0.35);
  for (let i = 0; i < b.length; i++) b[i] *= 0.5;
  return fondu(b, 0.005, 0.2);
}
function papierPlie(dur = 1.2) {
  const b = buf(dur);
  const r = rng(1075);
  let t = 0.02;
  while (t < dur - 0.1) {
    const u = t / dur;
    ajouter(b, bande(0.03, 1076 + Math.floor(t * 1000), () => 1800 + 3000 * r(), 1.6, (x) => expo(x, 0.006)), t, lisse(u / 0.1) * lisse((1 - u) / 0.3) * (0.2 + 0.8 * r()));
    t += 0.01 + 0.07 * r();
  }
  return fondu(b, 0.004, 0.2);
}
function page() {
  const dur = 0.7;
  const b = bande(dur, 1080, (t) => 1200 + 3000 * lisse(t / 0.3), 0.7, (t) => lisse(t / 0.05) * expo(t, 0.14));
  ajouter(b, bande(0.06, 1081, () => 700, 2, (t) => expo(t, 0.012)), 0.3, 0.5);
  return fondu(b, 0.003, 0.2);
}
function classeur() {
  const b = grincement(0.9, (t) => 60 - 20 * t, () => 800, 5, humps(0.9, 0.05, 0.2), 1085);
  const out = buf(1.4);
  ajouter(out, b, 0, 0.6);
  ajouter(out, bande(0.2, 1086, () => 450, 1.5, (t) => expo(t, 0.03)), 0.95, 0.8);
  for (let i = 0; i < Math.round(0.3 * SR); i++) out[Math.round(0.95 * SR) + i] += sin(110, i / SR) * expo(i / SR, 0.05) * 0.5;
  return fondu(avecSalle(out, 0.3, 0.8, 0.4), 0.003, 0.3);
}
function tampon() {
  const b = buf(0.6);
  ajouter(b, bande(0.12, 1090, () => 500, 1.4, (t) => expo(t, 0.02)), 0, 1);
  for (let i = 0; i < Math.round(0.2 * SR); i++) b[i] += sin(130, i / SR) * expo(i / SR, 0.03) * 0.8;
  ajouter(b, aigu(0.01, 1091, (t) => expo(t, 0.002)), 0, 0.18);
  ajouter(b, bande(0.2, 1092, () => 2500, 1, (t) => lisse(t / 0.03) * expo(t, 0.06)), 0.04, 0.12);
  return fondu(b, 0.0005, 0.15);
}
function stylo() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(1095);
  let t = 0.06;
  let k = 0;
  while (t < dur - 0.3) {
    const d = 0.1 + 0.08 * r();
    ajouter(b, passeHaut(bande(d, 1096 + k, (x) => 3200 + 800 * (x / d), 0.7, (x) => lisse(x / 0.02) * lisse((d - x) / 0.04)), 1800), t, 0.4);
    t += d + 0.04 + 0.05 * r();
    k++;
  }
  return fondu(b, 0.004, 0.2);
}
function ampoule(secondes = 4) {
  const n = Math.round(secondes * SR);
  const b = new Float32Array(n);
  const r = rng(1100);
  let y = 0;
  const f = 100;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    y += 0.2 * (r() * 2 - 1 - y);
    const flick = 0.85 + 0.15 * Math.sin(TAU * (1 / secondes) * 3 * t);
    b[i] = (sin(f, t) * 0.5 + sin(f * 2, t, 0.8) * 0.35 + sin(f * 3, t, 1.7) * 0.2 + sin(f * 7, t, 0.4) * 0.05) * flick + y * 0.06;
  }
  return periodique(b, (t3) => {
    passeBas(t3, () => 1200);
  });
}
function goutte() {
  const b = buf(2.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(1500 + 700 * Math.exp(-t / 0.02), t) * expo(t, 0.03) * att(t, 0.001) * 0.9;
  }
  ajouter(b, bande(0.02, 1110, () => 3000, 2, (t) => expo(t, 0.004)), 0, 0.2);
  return fondu(avecSalle(b, 0.8, 0.88, 1.6, 0.4), 0.0005, 0.6);
}
function reniflement() {
  const b = buf(0.9);
  ajouter(b, bande(0.22, 1120, (t) => 900 + 1800 * lisse(t / 0.2), 1.2, (t) => lisse(t / 0.06) * lisse((0.22 - t) / 0.08)), 0, 0.9);
  ajouter(b, bande(0.14, 1121, (t) => 1200 + 1400 * lisse(t / 0.14), 1.2, (t) => lisse(t / 0.04) * lisse((0.14 - t) / 0.06)), 0.42, 0.6);
  return fondu(b, 0.005, 0.2);
}
/** Sanglot étouffé d'homme : trois soupirs voisés très graves, puis un souffle. */
function sanglot() {
  const dur = 3.0;
  const salves: Array<[number, number]> = [[0.1, 0.55], [0.95, 0.5], [1.75, 0.8]];
  const f0 = (t: number) => {
    let f = 150;
    for (const [t0, d] of salves) {
      const u = (t - t0) / d;
      if (u >= 0 && u <= 1) f = 190 - 55 * u + 12 * Math.sin(TAU * 7 * t);
    }
    return f;
  };
  const amp = (t: number) => {
    let a = 0;
    for (const [t0, d] of salves) {
      const u = (t - t0) / d;
      if (u >= 0 && u <= 1) a = Math.max(a, lisse(u / 0.2) * lisse((1 - u) / 0.6));
    }
    return a * 0.7;
  };
  const b = chant(f0, dur, "oh", { vib: 0.02, vibHz: 7, amp, souffle: 0.5, tilt: 1.2, plafond: 3000 });
  passeBas(b, () => 2200);
  return fondu(avecSalle(b, 0.25, 0.8, 0.6), 0.02, 0.5);
}
function coeur() {
  const b = buf(2.2);
  const toc = (t0: number, f: number, v: number) => {
    for (let i = 0; i < Math.round(0.25 * SR); i++) b[Math.round(t0 * SR) + i] += sin(f, i / SR) * expo(i / SR, 0.05) * att(i / SR, 0.006) * v;
  };
  for (const t0 of [0.0, 0.95]) {
    toc(t0, 52, 1);
    toc(t0 + 0.2, 62, 0.65);
  }
  return fondu(passeBas(b, () => 220), 0.003, 0.3);
}
function pieces() {
  const dur = 1.9;
  const b = buf(dur);
  ajouter(b, papierPlie(0.8), 0, 0.5);
  const r = rng(1130);
  for (const t0 of [0.55, 0.78, 1.0, 1.18]) ajouter(b, tintement(2800 + 900 * r(), 0.5, 0.12), t0, 0.6);
  return fondu(avecSalle(b, 0.2, 0.7, 0.4), 0.003, 0.3);
}
function berceauBalance() {
  const dur = 3.2;
  const b = grincement(dur, (t) => 8 + 3 * Math.sin(t * 2), (t) => 520 + 120 * Math.sin(TAU * 0.9 * t), 6, (t) => humps(dur, 0.3, 0.5)(t) * (0.35 + 0.65 * Math.max(0, Math.sin(TAU * 0.9 * t)) ** 2), 1140);
  ajouter(b, bande(0.06, 1141, () => 300, 2, (t) => expo(t, 0.015)), 1.1, 0.25);
  return fondu(avecSalle(b, 0.15, 0.7, 0.4), 0.01, 0.5);
}
function tissu() {
  const dur = 1.3;
  const b = bande(dur, 1150, () => 2600, 0.7, humps(dur, 0.15, 0.4));
  const c = bande(dur, 1151, (t) => 600 + 100 * Math.sin(t * 4), 0.9, (t) => humps(dur, 0.15, 0.4)(t) * (0.5 + 0.5 * Math.sin(TAU * 2.2 * t)) ** 2);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.4 + c[i] * 0.8;
  return fondu(b, 0.02, 0.3);
}

// ------------------------------------------------------------------ Lumière dorée, aube, ambiances
function lumiereDoree() {
  const dur = 7.0;
  const b = buf(dur);
  [[0, 77], [0.16, 81], [0.32, 84], [0.5, 89], [0.75, 93]].forEach(([t, m], i) => ajouter(b, cloche(mf(m), 3.2, PARTIELS_CHAUDE, 0.7, { frappe: 0.04, battement: 0.001, brillance: 3000 }), t, 0.55 - 0.05 * i));
  const pad = nappe([53, 57, 60, 65, 69].map(mf), 5.0, { att: 1.0, rel: 1.8, coupe: 1700, voix: 3, detune: 5, vib: 0.003, vol: 0.4, graine: 11 });
  ajouter(b, pad, 0.1, 0.9);
  return fondu(avecSalle(b, 0.5, 0.88, 0.6, 0.35), 0.01, 2.0);
}
function oiseaux() {
  const dur = 6.0;
  const b = buf(dur);
  const r = rng(1160);
  const phrases = [0.2, 0.9, 1.7, 2.6, 3.3, 4.3, 5.0];
  phrases.forEach((t0, p) => {
    const n = 2 + Math.floor(r() * 4);
    const base = 2800 + 1200 * r();
    let t = t0;
    for (let k = 0; k < n; k++) {
      const d = 0.05 + 0.07 * r();
      const f1 = base * (0.9 + 0.5 * r());
      const f2 = f1 * (r() < 0.5 ? 1.35 : 0.8);
      const c = buf(d);
      let ph = 0;
      for (let i = 0; i < c.length; i++) {
        const u = i / c.length;
        ph += (TAU * (f1 + (f2 - f1) * u)) / SR;
        c[i] = (Math.sin(ph) + 0.2 * Math.sin(2 * ph)) * lisse(u / 0.1) * lisse((1 - u) / 0.3);
      }
      ajouter(b, c, t, 0.3 + 0.25 * r());
      t += d + 0.04 + 0.05 * r();
    }
    void p;
  });
  return fondu(avecSalle(b, 0.3, 0.8, 0.8), 0.02, 0.8);
}
function airHotel(secondes = 8) {
  const n = Math.round(secondes * SR);
  const r = rng(1170);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (t3) => passeBas(t3, () => 180));
  const mid = periodique(src, (t3) => passeBas(t3, () => 900));
  const out = new Float32Array(n);
  const f1 = Math.round(0.25 * secondes) / secondes;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = bas[i] * 5 * (0.8 + 0.2 * Math.sin(TAU * f1 * t)) + mid[i] * 0.8 * (0.5 + 0.5 * Math.sin(TAU * f1 * 2 * t + 1));
    out[i] += sin(120, t) * 0.04 * (0.5 + 0.5 * Math.sin(TAU * f1 * t + 2)); // léger ronflement de ventilation
  }
  return out;
}
function airCave(secondes = 8) {
  const n = Math.round(secondes * SR);
  const r = rng(1180);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (t3) => passeBas(t3, () => 95));
  const out = new Float32Array(n);
  const f1 = Math.round(0.25 * secondes) / secondes;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = bas[i] * 7 * (0.75 + 0.25 * Math.sin(TAU * f1 * t)) + sin(55, t) * 0.05 * (0.6 + 0.4 * Math.sin(TAU * 2 * f1 * t));
  }
  // gouttes (réverbérées en boucle)
  const g = new Float32Array(n);
  for (const t0 of [1.3, 4.9, 6.2]) {
    for (let i = 0; i < Math.round(0.4 * SR); i++) {
      const t = i / SR;
      g[Math.round(t0 * SR) + i] += sin(1300 + 600 * Math.exp(-t / 0.02), t) * expo(t, 0.03) * att(t, 0.001) * 0.25;
    }
  }
  const gs = salleBoucle(g, 0.8, 0.88, 0.4);
  for (let i = 0; i < n; i++) out[i] += g[i] + gs[i];
  return out;
}
function villeNuit(secondes = 8) {
  const n = Math.round(secondes * SR);
  const r = rng(1190);
  const src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = r() * 2 - 1;
  const bas = periodique(src, (t3) => passeBas(t3, () => 110));
  const mid = periodique(src, (t3) => passeBas(t3, () => 420));
  const out = new Float32Array(n);
  const f1 = Math.round(0.25 * secondes) / secondes;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = bas[i] * 5 * (0.8 + 0.2 * Math.sin(TAU * f1 * t)) + mid[i] * 0.9 * (0.5 + 0.5 * Math.sin(TAU * f1 * 2 * t + 2));
  }
  return out;
}

export function genererHotel(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("tournante", tournante(), 0.7);
  w("pas-marbre-a", pasMarbre(1), 0.85);
  w("pas-marbre-b", pasMarbre(2), 0.85);
  w("pas-moquette-a", pasMoquette(1), 0.7);
  w("pas-moquette-b", pasMoquette(2), 0.7);
  w("pas-cave-a", pasCave(1), 0.8);
  w("pas-cave-b", pasCave(2), 0.8);
  w("sonnette", sonnette(), 0.7);
  w("lustre", lustre(), 0.55);
  w("assiettes", assiettes(), 0.6);
  w("horloge-coup", horlogeCoup(), 0.8);
  w("horloge-tictac", horlogeTictac(), 0.7);
  w("cle-decroche", cleDecroche(), 0.8);
  w("cle-brille", cleBrille(), 0.6);
  w("serrure", serrure(), 0.85);
  w("porte-grince", porteGrince(), 0.7);
  w("porte-ferme", porteFerme(), 0.85);
  w("grille-laiton", grilleLaiton(), 0.8);
  w("ascenseur-ding", ascenseurDing(), 0.75);
  w("ascenseur-descente", ascenseurDescente(), 0.7);
  w("ascenseur-arrivee", ascenseurArrivee(), 0.8);
  w("berceuse-fredonnee", berceuseFredonnee(), 0.8);
  w("berceuse-piano", pianoBerceuse(false), 0.75);
  w("berceuse-piano-majeur", pianoBerceuse(true), 0.75);
  w("boite-musique", boiteMusique(), 0.7);
  w("piano-final", noteFinale(), 0.75);
  w("tonnerre", tonnerre(), 0.85);
  w("eclair", eclair(), 0.85);
  w("pluie", pluie(8), 0.5);
  w("bebe-pleure", bebePleure(), 0.6);
  w("fiche", fiche(), 0.6);
  w("papier-plie", papierPlie(1.2), 0.6);
  w("page", page(), 0.6);
  w("classeur", classeur(), 0.8);
  w("tampon", tampon(), 0.85);
  w("stylo", stylo(), 0.55);
  w("ampoule", ampoule(4), 0.35);
  w("goutte", goutte(), 0.6);
  w("reniflement", reniflement(), 0.5);
  w("sanglot", sanglot(), 0.6);
  w("coeur", coeur(), 0.85);
  w("pieces", pieces(), 0.7);
  w("berceau-balance", berceauBalance(), 0.5);
  w("tissu", tissu(), 0.5);
  w("lumiere-doree", lumiereDoree(), 0.8);
  w("oiseaux", oiseaux(), 0.55);
  w("air-hotel", airHotel(8), 0.5);
  w("air-cave", airCave(8), 0.5);
  w("ville-nuit", villeNuit(8), 0.5);
  ecrireManifeste(dir);
}
