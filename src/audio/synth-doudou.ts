/**
 * Bruitages de « Allo doudou » (vidéo allo-doudou) : 100 % synthétisés (déterministes, aucun échantillon externe), discrets, jamais de chanson ni de paroles.
 * Cloche de bronze de la tour, pas légers sur la place et sur le carrelage, fête lointaine (boucle), tiroir de bois, papier de la lettre, plume qui écrit,
 * horloge arrêtée, porte de la mairie, sonnerie de téléphone jouet (deux petites notes), grillons de la nuit, accord et note dorés.
 * Générés par `npx tsx scripts/gen-sfx-doudou.ts` dans video/public/sfx/doudou/ (la musique « Numbers » est dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, reverbe, filtreBande, periodique,
  cloche, PARTIELS_BRONZE, PARTIELS_CHAUDE, piano, nappe, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
function bruitBlanc(n: number, seed: number) {
  const r = rng(seed);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
}

/** La cloche du beffroi : une frappe de bronze, longue résonance, salle d'air. */
function clocheTour() {
  const dur = 6.0;
  const b = buf(dur);
  ajouter(b, cloche(mf(55), dur, PARTIELS_BRONZE, 2.0, { frappe: 0.3, brillance: 3400 }), 0, 0.9);
  ajouter(b, cloche(mf(67), 3.0, PARTIELS_CHAUDE, 1.2, { frappe: 0.1, brillance: 4200 }), 0.02, 0.18);
  return fondu(avecSalle(b, 0.4, 0.88, 2.0), 0.0005, 2.0);
}
/** Un pas léger de basket sur les pavés (deux timbres). */
function pas(v: number) {
  const b = buf(0.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 96 : 84) * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.04) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.06, 21001 + v, () => (v ? 2300 : 1900), 1.6, (t) => expo(t, 0.012)), 0, 0.5);
  ajouter(b, bande(0.1, 21003 + v, () => 700 + v * 120, 1.4, (t) => lisse(t / 0.008) * expo(t, 0.035)), 0.01, 0.35);
  return fondu(avecSalle(b, 0.1, 0.7, 0.15), 0.0005, 0.1);
}
/** Une paire de pas sur le carrelage de la cuisine (plus claire). */
function pasCarrelage() {
  const b = buf(0.25);
  ajouter(b, bande(0.04, 21101, () => 3200, 2.0, (t) => expo(t, 0.008)), 0, 0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(130 * (1 + 0.3 * expo(t, 0.02)), t) * expo(t, 0.035) * att(t, 0.001) * 0.4;
  }
  return fondu(avecSalle(b, 0.16, 0.76, 0.3), 0.0005, 0.1);
}
/** La fête, au loin : rumeur de foule, petits éclats, jamais de voix distincte (boucle de 8 s). */
function fete() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 21201);
  const bas = periodique(src, (x) => filtreBande(x, 380, 0.7));
  const moy = periodique(src, (x) => filtreBande(x, 1250, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + moy[i] * 0.2 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  const r = rng(21202);
  for (let k = 0; k < 18; k++) {
    const t0 = r() * (dur - 0.4);
    const f = 900 + r() * 700;
    const d = 0.12 + 0.15 * r();
    for (let i = 0; i < Math.round(d * SR); i++) {
      const t = i / SR;
      b[(Math.round(t0 * SR) + i) % n] += (sin(f * (1 + 0.3 * Math.sin(t * 40)), t) * 0.5 + sin(f * 2.3, t) * 0.2) * lisse(t / 0.03) * lisse((d - t) / 0.06) * 0.035;
    }
  }
  return b;
}
/** Le tiroir de bois qui glisse et bute. */
function tiroir() {
  const b = buf(1.3);
  ajouter(b, bande(0.75, 21301, (t) => 330 + 260 * lisse(t / 0.6), 1.2, (t) => lisse(t / 0.06) * lisse((0.75 - t) / 0.2) * 0.6), 0, 1);
  for (let i = 0; i < Math.round(0.25 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.72 * SR) + i] += sin(150 * (1 + 0.3 * expo(t, 0.03)), t) * expo(t, 0.05) * att(t, 0.001) * 0.6;
  }
  return fondu(avecSalle(b, 0.18, 0.74, 0.4), 0.002, 0.3);
}
/** Papier de la lettre qui se soulève et se retourne. */
function papier() {
  const dur = 1.3;
  const b = buf(dur);
  ajouter(b, bande(0.6, 21401, (t) => 2800 - 900 * lisse(t / 0.4), 1.1, (t) => (0.5 + 0.5 * Math.sin(TAU * 13 * t)) * lisse(t / 0.04) * lisse((0.6 - t) / 0.3) * 0.5), 0, 1);
  ajouter(b, bande(0.4, 21402, () => 5200, 1.5, (t) => lisse(t / 0.02) * expo(t, 0.09) * 0.3), 0.62, 1);
  return fondu(avecSalle(b, 0.16, 0.76, 0.4), 0.003, 0.3);
}
/** Un trait de plume : petit grattement. */
function plume() {
  const b = buf(0.3);
  ajouter(b, bande(0.22, 21501, (t) => 3600 + 900 * Math.sin(TAU * 18 * t), 1.6, (t) => (0.5 + 0.5 * Math.sin(TAU * 22 * t)) * lisse(t / 0.02) * lisse((0.22 - t) / 0.1) * 0.35), 0, 1);
  return fondu(b, 0.002, 0.1);
}
/** L'horloge arrêtée : un dernier « toc » sourd qui reste dans la pièce. */
function horlogeArret() {
  const dur = 2.6;
  const b = buf(dur);
  for (let i = 0; i < Math.round(0.4 * SR); i++) {
    const t = i / SR;
    b[i] += (sin(172 * (1 + 0.25 * expo(t, 0.02)), t) * 0.8 + sin(344, t, 1) * 0.25) * expo(t, 0.07) * att(t, 0.001);
  }
  ajouter(b, bande(0.05, 21601, () => 1700, 2.5, (t) => expo(t, 0.01)), 0, 0.5);
  ajouter(b, cloche(mf(52), 2.2, PARTIELS_CHAUDE, 1.0, { frappe: 0.05, brillance: 1800 }), 0.0, 0.22);
  return fondu(avecSalle(b, 0.4, 0.86, 1.4), 0.0005, 0.9);
}
/** La grande porte de la mairie : grincement long puis léger choc. */
function porte() {
  const dur = 2.0;
  const b = buf(dur);
  ajouter(b, bande(1.3, 21701, (t) => 480 + 260 * Math.sin(TAU * 1.8 * t) + 220 * lisse(t / 1.1), 7, (t) => lisse(t / 0.12) * lisse((1.3 - t) / 0.4) * 0.5), 0, 1);
  for (let i = 0; i < Math.round(0.3 * SR); i++) {
    const t = i / SR;
    b[Math.round(1.25 * SR) + i] += sin(80 * (1 + 0.3 * expo(t, 0.03)), t) * expo(t, 0.07) * att(t, 0.002) * 0.5;
  }
  return fondu(avecSalle(b, 0.28, 0.82, 0.8), 0.003, 0.4);
}
/** Sonnerie de téléphone jouet : deux petits « tring » aigus qui se répondent (original, sans mélodie). */
function sonnerie() {
  const b = buf(1.6);
  for (const [t0, m] of [[0.0, 96], [0.14, 100], [0.28, 96], [0.42, 100], [0.7, 96], [0.84, 100], [0.98, 96], [1.12, 100]] as Array<[number, number]>) {
    ajouter(b, cloche(mf(m), 0.35, PARTIELS_CHAUDE, 0.25, { frappe: 0.12, brillance: 6500 }), t0, 0.4);
  }
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.001, 0.4);
}
/** Grillons de nuit (boucle de 8 s). */
function grillons() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  const r = rng(21801);
  for (let g = 0; g < 4; g++) {
    const f = 3900 + g * 340;
    const pasT = 0.085 + g * 0.006;
    for (let s = 0; s < 6; s++) {
      const t0 = r() * (dur - 0.9);
      const nb = 3 + Math.floor(r() * 4);
      for (let k = 0; k < nb; k++) {
        const c = Math.round((t0 + k * pasT) * SR);
        for (let i = 0; i < Math.round(0.05 * SR); i++) b[(c + i) % n] += sin(f, i / SR) * expo(i / SR, 0.02) * att(i / SR, 0.003) * 0.05;
      }
    }
  }
  return b;
}
/** Accord doré : la fin (Do majeur étalé, piano et nappe). */
function accordOr() {
  const dur = 8.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([48, 55, 60, 64, 67, 72].map(mf), 5.6, { att: 1.2, rel: 2.2, coupe: 2600, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 97 }), 0, 1);
  for (const [t, m, v] of [[0, 64, 0.55], [0.12, 67, 0.45], [0.24, 72, 0.45], [0.38, 76, 0.4], [0.55, 79, 0.3]] as Array<[number, number, number]>) ajouter(b, piano(m, 5.8, v, 1.8), t, 0.9);
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.005, 2.0);
}
/** Une note de piano seule dans une grande salle (apparition de maman). */
function noteOr(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}
/** Frottement doux de vêtements (pour le soupir de Madame Lopez et le demi-tour des danseurs). */
function froissement() {
  const b = buf(0.7);
  ajouter(b, bande(0.55, 21901, (t) => 1500 + 600 * Math.sin(TAU * 6 * t), 0.9, (t) => lisse(t / 0.08) * lisse((0.55 - t) / 0.3) * 0.35), 0, 1);
  return fondu(b, 0.003, 0.2);
}

export function genererDoudou(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("cloche", clocheTour(), 0.85);
  w("pas-a", pas(0), 0.65);
  w("pas-b", pas(1), 0.65);
  w("pas-carrelage", pasCarrelage(), 0.6);
  w("fete", fete(), 0.5);
  w("tiroir", tiroir(), 0.7);
  w("papier", papier(), 0.6);
  w("plume", plume(), 0.5);
  w("horloge-arret", horlogeArret(), 0.8);
  w("porte", porte(), 0.7);
  w("sonnerie", sonnerie(), 0.6);
  w("grillons", grillons(), 0.4);
  w("accord-or", accordOr(), 0.8);
  w("note-or", noteOr(72), 0.7);
  w("note-or-haute", noteOr(79, 7.5), 0.6);
  w("froissement", froissement(), 0.5);
  ecrireManifeste(dir);
}
