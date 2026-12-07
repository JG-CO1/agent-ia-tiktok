/**
 * Bruitages de « Dans cet hôpital… » (vidéo hopital-bracelet) : 100 % synthétisés (déterministes, aucun échantillon externe).
 * Moniteur cardiaque (bip, boucle de 8 s), ronflement du néon, roues de fauteuil / de brancard, portes battantes, pas en chaussons sur le lino et sur le béton des
 * archives, ambiances (couloir de nuit, archives, tunnel), bracelet qui s'allume (carillon doré), bracelet de maman (cloche chaude), feuille de calendrier qui se
 * détache, papier glissé sous la porte, tiroir de classeur, clé, stylo, plateau posé, souvenir chaud (flou doré), respiration, goutte de perfusion, étreinte,
 * accord et note finale.
 * Générés par `npx tsx scripts/gen-sfx-hopital.ts` dans video/public/sfx/hopital/ (la musique « Numbers » est dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe, filtreBande,
  cloche, PARTIELS_CHAUDE, piano, nappe, periodique, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}

// ------------------------------------------------------------------ Le moniteur
/** Un bip de moniteur (1 kHz, bref). */
function bipEn(b: Float32Array, t0: number, g: number) {
  const d = 0.12;
  for (let i = 0; i < Math.round(d * SR); i++) {
    const t = i / SR;
    const j = Math.round(t0 * SR) + i;
    if (j < b.length) b[j] += (sin(1000, t) * 0.8 + sin(2000, t) * 0.12) * att(t, 0.004) * lisse((d - t) / 0.03) * g;
  }
}
function bip() {
  const b = buf(0.4);
  bipEn(b, 0.02, 1);
  return fondu(b, 0.001, 0.05);
}
/** Boucle de 8 s : un bip par seconde, souffle de salle, très léger bourdon d'appareil. */
function moniteurBoucle() {
  const dur = 8;
  const b = buf(dur);
  for (let k = 0; k < 8; k++) bipEn(b, k + 0.05, 1);
  for (let i = 0; i < b.length; i++) b[i] += sin(50, i / SR) * 0.03;
  return b;
}
/** Ligne plate : un seul son continu (non utilisé dans le montage final, gardé pour les variantes). */
function lignePlate() {
  const b = buf(3.0);
  for (let i = 0; i < b.length; i++) b[i] = sin(1000, i / SR) * 0.6 * att(i / SR, 0.01);
  return fondu(b, 0.004, 0.2);
}
function goutte() {
  const b = buf(1.6);
  for (let i = 0; i < Math.round(0.4 * SR); i++) {
    const t = i / SR;
    b[i] += sin(1700 + 900 * expo(t, 0.015), t) * expo(t, 0.05) * att(t, 0.001) * 0.9;
  }
  return fondu(avecSalle(b, 0.6, 0.86, 1.0), 0.0005, 0.6);
}
function respiration() {
  const dur = 4.2;
  const b = buf(dur);
  for (const t0 of [0.2, 2.3]) {
    ajouter(b, bande(1.6, 8801 + Math.round(t0 * 10), (t) => 500 + 600 * Math.sin(Math.PI * Math.min(1, t / 1.4)), 0.9, (t) => Math.sin(Math.PI * Math.min(1, t / 1.5)) ** 1.5 * 0.5), t0, 1);
  }
  return fondu(b, 0.05, 0.4);
}

// ------------------------------------------------------------------ Les murs : néon, ventilation, archives
/** Ronflement de néon (8 s, boucle parfaite) : 100 Hz et harmoniques, grésillement, quelques claquements. */
function neon() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  const r = rng(8301);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const graine = periodique(bruitB, (x) => filtreBande(x, 5200, 1.4));
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const m = 0.8 + 0.2 * Math.sin(TAU * 0.25 * t);
    b[i] += (sin(100, t) * 0.5 + sin(200, t, 0.7) * 0.22 + sin(300, t, 1.9) * 0.1 + sin(500, t, 0.3) * 0.03) * m;
    b[i] += graine[i] * 0.07 * (0.6 + 0.4 * Math.sin(TAU * 0.5 * t + 1));
  }
  for (const t0 of [1.7, 4.2, 6.6]) {
    for (let i = 0; i < Math.round(0.03 * SR); i++) b[(Math.round(t0 * SR) + i) % n] += (r() * 2 - 1) * expo(i / SR, 0.006) * 0.2;
  }
  return b;
}
/** Couloir de nuit (8 s) : ventilation, vague bourdon, rien d'autre. */
function nuitCouloir() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(8302);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const air = periodique(bruitB, (x) => filtreBande(x, 380, 0.5));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = air[i] * (0.4 + 0.1 * Math.sin(TAU * 0.125 * t)) + sin(48, t) * 0.14 + sin(72, t, 0.6) * 0.06 + sin(100, t, 1.1) * 0.025;
  }
  return b;
}
/** Archives (8 s) : très grave, poussière, rare craquement de métal. */
function archivesAir() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(8303);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const air = periodique(bruitB, (x) => filtreBande(x, 220, 0.45));
  const fin = periodique(bruitB, (x) => filtreBande(x, 3800, 1.2));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = air[i] * (0.5 + 0.12 * Math.sin(TAU * 0.25 * t)) + sin(40, t) * 0.16 + sin(60, t, 0.4) * 0.08 + fin[i] * 0.025 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t));
  }
  for (const t0 of [2.4, 5.9]) {
    for (let i = 0; i < Math.round(0.5 * SR); i++) {
      const t = i / SR;
      b[(Math.round(t0 * SR) + i) % n] += sin(310 - 70 * t, t) * expo(t, 0.12) * 0.03;
    }
  }
  return b;
}
/** Souvenir : grand souffle chaud et doré (le flou), 6 s. */
function souvenirChaud() {
  const dur = 6;
  const b = buf(dur + 1.6);
  ajouter(b, nappe([53, 60, 65, 69, 72].map(mf), dur, { att: 1.8, rel: 2.0, coupe: 2000, voix: 4, detune: 7, vib: 0.004, vol: 0.5, graine: 84 }), 0, 1);
  ajouter(b, piano(72, 4.5, 0.4, 1.8), 1.0, 0.7);
  ajouter(b, piano(77, 4.0, 0.34, 1.8), 2.2, 0.6);
  return fondu(avecSalle(b, 0.7, 0.9, 1.4), 0.01, 1.6);
}
/** Tunnel de la rampe (8 s) : souffle profond qui descend. */
function rampeAir() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const r = rng(8304);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const air = periodique(bruitB, (x) => filtreBande(x, 150, 0.6));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = air[i] * (0.55 + 0.2 * Math.sin(TAU * 0.125 * t)) + sin(36, t) * 0.2 + sin(54, t, 0.3) * 0.1;
  }
  return b;
}

// ------------------------------------------------------------------ Roues, portes, pas
/** Roues de fauteuil sur le lino (4 s en boucle) : ronronnement et petit cliquetis régulier. */
function roues() {
  const dur = 4;
  const n = Math.round(dur * SR);
  const r = rng(8401);
  const bruitB = new Float32Array(n);
  for (let i = 0; i < n; i++) bruitB[i] = r() * 2 - 1;
  const rou = periodique(bruitB, (x) => filtreBande(x, 340, 0.8));
  const fin = periodique(bruitB, (x) => filtreBande(x, 2100, 1.5));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = rou[i] * (0.6 + 0.4 * Math.sin(TAU * 3 * t)) * 0.8 + fin[i] * 0.07 * (0.5 + 0.5 * Math.sin(TAU * 3 * t + 1.4)) + sin(62, t) * 0.04;
  }
  for (let k = 0; k < 12; k++) {
    const t0 = k / 3;
    for (let i = 0; i < Math.round(0.02 * SR); i++) b[(Math.round(t0 * SR) + i) % n] += (r() * 2 - 1) * expo(i / SR, 0.004) * 0.25;
  }
  return b;
}
/** Pas de chaussons sur le lino : choc mat + petit couinement de gomme. */
function pasLino(graine: number, f: number) {
  const b = buf(0.4);
  for (let i = 0; i < Math.round(0.12 * SR); i++) b[i] += sin(105 + 15 * (graine % 3), i / SR) * expo(i / SR, 0.03) * att(i / SR, 0.002) * 0.6;
  ajouter(b, bande(0.1, graine, () => 900, 1.8, (t) => expo(t, 0.015)), 0, 0.5);
  for (let i = 0; i < Math.round(0.09 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.02 * SR) + i] += sin(f * (1 - 0.35 * t / 0.09), t) * lisse(t / 0.01) * lisse((0.09 - t) / 0.04) * 0.1;
  }
  return fondu(b, 0.0005, 0.1);
}
/** Pas nus ou en chaussons dans les archives : plus sourd, avec une grande salle. */
function pasSalle(graine: number) {
  const b = buf(0.6);
  for (let i = 0; i < Math.round(0.2 * SR); i++) b[i] += sin(72, i / SR) * expo(i / SR, 0.05) * att(i / SR, 0.003) * 0.7;
  ajouter(b, bande(0.14, graine, () => 520, 1.4, (t) => expo(t, 0.02)), 0, 0.6);
  return fondu(avecSalle(b, 0.7, 0.9, 1.6), 0.0005, 0.6);
}
/** Portes battantes : deux battements qui s'amortissent, un peu d'air. */
function porteBattante() {
  const b = buf(2.4);
  const choc = (t0: number, g: number) => {
    ajouter(b, bande(0.25, 8501 + Math.round(t0 * 100), () => 380, 1.0, (t) => expo(t, 0.05) * att(t, 0.002)), t0, g * 0.9);
    for (let i = 0; i < Math.round(0.4 * SR); i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += (sin(88, t) * 0.7 + sin(176, t, 0.6) * 0.2) * expo(t, 0.08) * att(t, 0.002) * g;
    }
  };
  choc(0.0, 1);
  choc(0.55, 0.55);
  choc(1.0, 0.3);
  ajouter(b, bande(1.4, 8510, (t) => 900 - 400 * t, 0.7, (t) => lisse(t / 0.1) * lisse((1.4 - t) / 0.5) * 0.18), 0, 1);
  return fondu(avecSalle(b, 0.4, 0.84, 0.8), 0.0005, 0.7);
}
function porteDouce() {
  const b = buf(0.8);
  for (let i = 0; i < Math.round(0.2 * SR); i++) b[i] += sin(95, i / SR) * expo(i / SR, 0.04) * att(i / SR, 0.002) * 0.6;
  ajouter(b, bande(0.1, 8521, () => 1500, 2.2, (t) => expo(t, 0.01)), 0.0, 0.6);
  ajouter(b, bande(0.08, 8522, () => 2400, 3, (t) => expo(t, 0.008)), 0.12, 0.3);
  return fondu(avecSalle(b, 0.3, 0.8, 0.5), 0.0005, 0.3);
}
function plateau() {
  const b = buf(0.7);
  ajouter(b, bande(0.2, 8601, () => 1100, 2, (t) => expo(t, 0.025)), 0, 0.9);
  for (let i = 0; i < Math.round(0.25 * SR); i++) b[i] += sin(210, i / SR) * expo(i / SR, 0.04) * att(i / SR, 0.002) * 0.5;
  ajouter(b, bande(0.1, 8602, () => 3200, 4, (t) => expo(t, 0.02)), 0.05, 0.25);
  return fondu(avecSalle(b, 0.3, 0.82, 0.5), 0.0005, 0.35);
}

// ------------------------------------------------------------------ Papier, tiroir, clé, stylo
function pageCalendrier() {
  const b = buf(0.9);
  ajouter(b, aigu(0.4, 8701, (t) => lisse(t / 0.02) * lisse((0.4 - t) / 0.25) * (0.5 + 0.5 * Math.sin(TAU * 22 * t)) * 0.4), 0, 1);
  ajouter(b, bande(0.45, 8702, (t) => 1800 - 800 * t, 0.8, (t) => lisse(t / 0.02) * expo(t, 0.14) * 0.6), 0, 1);
  return fondu(b, 0.001, 0.3);
}
function papierPorte() {
  const b = buf(1.6);
  ajouter(b, bande(1.2, 8711, (t) => 1500 + 900 * t, 0.7, (t) => lisse(t / 0.06) * lisse((1.2 - t) / 0.3) * (0.55 + 0.45 * Math.sin(TAU * 9 * t)) * 0.55), 0, 1);
  ajouter(b, aigu(1.2, 8712, (t) => lisse(t / 0.06) * lisse((1.2 - t) / 0.3) * 0.12), 0, 1);
  return fondu(b, 0.003, 0.3);
}
function tiroir() {
  const b = buf(2.0);
  ajouter(b, bande(1.1, 8721, (t) => 520 + 380 * lisse(t / 1.0), 1.6, (t) => lisse(t / 0.08) * lisse((1.1 - t) / 0.2) * 0.55), 0, 1);
  for (let i = 0; i < Math.round(0.5 * SR); i++) {
    const t = i / SR;
    b[Math.round(1.05 * SR) + i] += (sin(118, t) * 0.7 + sin(236, t, 0.5) * 0.25) * expo(t, 0.09) * att(t, 0.003) * 0.9;
  }
  ajouter(b, bande(0.2, 8722, () => 2300, 2.5, (t) => expo(t, 0.03)), 1.05, 0.4);
  return fondu(avecSalle(b, 0.45, 0.88, 0.9), 0.003, 0.7);
}
function cle() {
  const b = buf(1.4);
  const r = rng(8731);
  for (let k = 0; k < 6; k++) {
    const t0 = 0.02 + k * 0.07 + r() * 0.03;
    const f = 2400 + 1200 * r();
    for (let i = 0; i < Math.round(0.3 * SR); i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += (sin(f, t) * 0.5 + sin(f * 2.76, t, 1) * 0.25) * expo(t, 0.07) * att(t, 0.001) * (0.6 + 0.4 * r());
    }
  }
  return fondu(avecSalle(b, 0.25, 0.8, 0.6), 0.0004, 0.5);
}
function stylo() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(8741);
  let t = 0.1;
  while (t < dur - 0.2) {
    const d = 0.1 + 0.18 * r();
    const f = 2600 + 1400 * r();
    ajouter(b, bande(d, 8742 + Math.round(t * 100), () => f, 1.4, (x) => lisse(x / 0.015) * lisse((d - x) / 0.04) * 0.5), t, 1);
    t += d + 0.03 + 0.07 * r();
  }
  return fondu(b, 0.003, 0.2);
}

// ------------------------------------------------------------------ Lumière : bracelets
function carillonBracelet() {
  const b = buf(3.2);
  [[0.0, 76, 1], [0.14, 80, 0.8], [0.28, 83, 0.7], [0.42, 88, 0.55]].forEach(([t, m, v]) => {
    ajouter(b, cloche(mf(m), 2.4, PARTIELS_CHAUDE, 1.0, { frappe: 0.25, brillance: 6000 }), t, v * 0.7);
  });
  ajouter(b, aigu(1.4, 8801, (t) => lisse(t / 0.2) * lisse((1.4 - t) / 0.9) * 0.05), 0, 1);
  return fondu(avecSalle(b, 0.5, 0.88, 1.4), 0.001, 1.2);
}
/** Cloche chaude du bracelet de maman (plus lente, plus grave). */
function brMere() {
  const b = buf(5.5);
  ajouter(b, cloche(mf(72), 4.6, PARTIELS_CHAUDE, 1.8, { frappe: 0.2, brillance: 3500 }), 0, 0.8);
  ajouter(b, cloche(mf(79), 4.0, PARTIELS_CHAUDE, 1.5, { frappe: 0.2, brillance: 3500 }), 0.35, 0.55);
  ajouter(b, nappe([60, 67, 72].map(mf), 3.6, { att: 1.4, rel: 1.6, coupe: 1800, voix: 3, detune: 5, vib: 0.003, vol: 0.35, graine: 85 }), 0, 1);
  return fondu(avecSalle(b, 0.6, 0.9, 1.6), 0.002, 1.8);
}
/** Étincelles dorées (couloir final) : petite pluie de notes. */
function orFinal() {
  const dur = 7.5;
  const b = buf(dur);
  const notes = [72, 76, 79, 84, 79, 76, 88, 84];
  notes.forEach((m, k) => ajouter(b, cloche(mf(m + 12), 2.6, PARTIELS_CHAUDE, 1.1, { frappe: 0.2, brillance: 6000 }), 0.2 + k * 0.45, 0.4));
  ajouter(b, nappe([48, 55, 60, 64, 67, 72].map(mf), 6.0, { att: 1.2, rel: 2.4, coupe: 2600, voix: 4, detune: 6, vib: 0.003, vol: 0.55, graine: 86 }), 0, 1);
  return fondu(avecSalle(b, 0.6, 0.9, 1.5), 0.005, 2.2);
}
function etreinte() {
  const b = buf(1.4);
  ajouter(b, bande(1.1, 8851, (t) => 700 + 500 * lisse(t / 0.6), 0.7, (t) => lisse(t / 0.12) * lisse((1.1 - t) / 0.5) * 0.45), 0, 1);
  for (let i = 0; i < Math.round(0.5 * SR); i++) b[i] += sin(66, i / SR) * expo(i / SR, 0.1) * att(i / SR, 0.02) * 0.4;
  return fondu(b, 0.005, 0.5);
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
/** Le noir qui s'abat sur « PERSONNE » : coup sourd + souffle. */
function coupSourd() {
  const b = buf(1.8);
  for (let i = 0; i < Math.round(0.9 * SR); i++) {
    const t = i / SR;
    b[i] += sin(52 * (1 + 0.6 * expo(t, 0.05)), t) * expo(t, 0.18) * att(t, 0.003) * 0.9 + sin(104, t, 1) * expo(t, 0.1) * 0.15;
  }
  ajouter(b, bruit(1.2, 8861, (t) => 600 - 300 * t, (t) => lisse(t / 0.05) * expo(t, 0.4) * 0.25), 0, 1);
  return fondu(avecSalle(b, 0.4, 0.86, 1.0), 0.001, 0.8);
}
void [passeHaut, passeBas];

export function genererHopital(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("bip", bip(), 0.6);
  w("moniteur-boucle", moniteurBoucle(), 0.5);
  w("ligne-plate", lignePlate(), 0.4);
  w("goutte", goutte(), 0.7);
  w("respiration", respiration(), 0.5);
  w("neon", neon(), 0.5);
  w("nuit-couloir", nuitCouloir(), 0.5);
  w("archives-air", archivesAir(), 0.55);
  w("souvenir-chaud", souvenirChaud(), 0.7);
  w("rampe-air", rampeAir(), 0.55);
  w("roues", roues(), 0.55);
  w("pas-lino-a", pasLino(8411, 2300), 0.6);
  w("pas-lino-b", pasLino(8412, 2700), 0.6);
  w("pas-salle-a", pasSalle(8421), 0.6);
  w("pas-salle-b", pasSalle(8422), 0.6);
  w("porte-battante", porteBattante(), 0.8);
  w("porte-douce", porteDouce(), 0.7);
  w("plateau", plateau(), 0.7);
  w("page-calendrier", pageCalendrier(), 0.6);
  w("papier-porte", papierPorte(), 0.55);
  w("tiroir", tiroir(), 0.75);
  w("cle", cle(), 0.6);
  w("stylo", stylo(), 0.5);
  w("carillon-bracelet", carillonBracelet(), 0.7);
  w("bracelet-mere", brMere(), 0.75);
  w("or-final", orFinal(), 0.75);
  w("etreinte", etreinte(), 0.6);
  w("coeur", coeur(), 0.85);
  w("note-seule", noteSeule(72), 0.7);
  w("note-finale", noteSeule(69, 7.5), 0.7);
  w("coup-sourd", coupSourd(), 0.85);
  ecrireManifeste(dir);
}
