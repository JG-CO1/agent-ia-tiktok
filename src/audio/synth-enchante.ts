/**
 * Bruitages de « Règle n°5 » (vidéo regle-enchante) : 100 % synthétisés (déterministes, aucun échantillon externe), discrets, jamais de chanson ni de paroles.
 * Poignée de main (claquement doux de paumes), pas sur les pavés, rumeur joyeuse de la place (boucle), oiseaux du matin (boucle), clochette de la boulangerie,
 * sonnette et roue libre d'un vélo, gel de la place (souffle grave), froissement du foulard, papier et pile de lettres, étincelles dorées,
 * carillon de l'horloge, accord et note dorés.
 * Générés par `npx tsx scripts/gen-sfx-enchante.ts` dans video/public/sfx/enchante/ (la musique « Numbers » est dans numbers/).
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

/** Deux paumes qui se serrent : petit claquement mat, très doux (deux timbres). */
function poignee(v: number) {
  const b = buf(0.35);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 150 : 128) * (1 + 0.3 * expo(t, 0.02)), t) * expo(t, 0.03) * att(t, 0.001) * 0.6;
  }
  ajouter(b, bande(0.08, 31001 + v, () => (v ? 1900 : 1500), 1.3, (t) => expo(t, 0.014)), 0, 0.5);
  ajouter(b, bande(0.2, 31003 + v, () => 520 + v * 90, 1.0, (t) => lisse(t / 0.01) * expo(t, 0.05)), 0.005, 0.4);
  return fondu(avecSalle(b, 0.08, 0.7, 0.15), 0.0005, 0.1);
}
/** Un pas léger sur les pavés (deux timbres). */
function pas(v: number) {
  const b = buf(0.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 98 : 86) * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.04) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bande(0.06, 31101 + v, () => (v ? 2400 : 2000), 1.6, (t) => expo(t, 0.012)), 0, 0.5);
  ajouter(b, bande(0.1, 31103 + v, () => 700 + v * 120, 1.4, (t) => lisse(t / 0.008) * expo(t, 0.035)), 0.01, 0.35);
  return fondu(avecSalle(b, 0.1, 0.7, 0.15), 0.0005, 0.1);
}
/** La place un matin : rumeur de foule joyeuse et petits éclats, jamais de voix distincte (boucle de 8 s). */
function foule() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 31201);
  const bas = periodique(src, (x) => filtreBande(x, 400, 0.7));
  const moy = periodique(src, (x) => filtreBande(x, 1300, 0.9));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.5 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t)) + moy[i] * 0.22 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t + 1));
  }
  const r = rng(31202);
  for (let k = 0; k < 24; k++) {
    const t0 = r() * (dur - 0.4);
    const f = 800 + r() * 800;
    const d = 0.1 + 0.14 * r();
    for (let i = 0; i < Math.round(d * SR); i++) {
      const t = i / SR;
      b[(Math.round(t0 * SR) + i) % n] += (sin(f * (1 + 0.3 * Math.sin(t * 40)), t) * 0.5 + sin(f * 2.3, t) * 0.2) * lisse(t / 0.03) * lisse((d - t) / 0.06) * 0.035;
    }
  }
  return b;
}
/** Oiseaux du matin (boucle de 8 s) : petits trilles aigus, espacés. */
function oiseaux() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  const r = rng(31301);
  for (let g = 0; g < 9; g++) {
    const t0 = r() * (dur - 0.8);
    const f = 3200 + r() * 1800;
    const nb = 2 + Math.floor(r() * 4);
    for (let k = 0; k < nb; k++) {
      const c = Math.round((t0 + k * 0.11) * SR);
      for (let i = 0; i < Math.round(0.08 * SR); i++) {
        const t = i / SR;
        b[(c + i) % n] += sin(f * (1 + 0.25 * lisse(t / 0.08)), t) * expo(t, 0.03) * att(t, 0.004) * 0.05;
      }
    }
  }
  return b;
}
/** Clochette de la porte de la boulangerie : deux petites notes claires. */
function clochette() {
  const b = buf(1.6);
  for (const [t0, m] of [[0.0, 96], [0.16, 100]] as Array<[number, number]>) ajouter(b, cloche(mf(m), 0.9, PARTIELS_CHAUDE, 0.5, { frappe: 0.12, brillance: 6500 }), t0, 0.4);
  return fondu(avecSalle(b, 0.2, 0.78, 0.5), 0.001, 0.4);
}
/** Sonnette de vélo : deux « tring » vifs. */
function sonnette() {
  const b = buf(1.2);
  for (const t0 of [0.0, 0.2]) ajouter(b, cloche(mf(100), 0.7, PARTIELS_CHAUDE, 0.35, { frappe: 0.2, brillance: 7500 }), t0, 0.45);
  return fondu(avecSalle(b, 0.14, 0.74, 0.4), 0.001, 0.3);
}
/** Roue libre d'un vélo : cliquetis rapide qui ralentit (1,6 s). */
function rouelibre() {
  const dur = 1.6;
  const b = buf(dur);
  let t = 0;
  let pas_ = 0.035;
  while (t < dur - 0.1) {
    ajouter(b, bande(0.02, 31401 + Math.round(t * 100), () => 3800, 2.2, (u) => expo(u, 0.004)), t, 0.28);
    t += pas_;
    pas_ *= 1.035;
  }
  return fondu(b, 0.002, 0.2);
}
/** Le gel : toute la place se fige, souffle grave qui s'éteint puis creux de silence. */
function gel() {
  const dur = 3.2;
  const b = buf(dur);
  ajouter(b, bande(2.4, 31501, (t) => 260 - 120 * lisse(t / 2.0), 1.0, (t) => lisse(t / 0.25) * lisse((2.4 - t) / 1.4) * 0.5), 0, 1);
  for (let i = 0; i < Math.round(1.8 * SR); i++) {
    const t = i / SR;
    b[i] += sin(55, t) * lisse(t / 0.15) * lisse((1.8 - t) / 1.2) * 0.3;
  }
  return fondu(avecSalle(b, 0.4, 0.86, 1.2), 0.002, 1.2);
}
/** Foulard qu'on plie et déplie : frottement doux. */
function froissement() {
  const b = buf(0.7);
  ajouter(b, bande(0.55, 31601, (t) => 1500 + 600 * Math.sin(TAU * 6 * t), 0.9, (t) => lisse(t / 0.08) * lisse((0.55 - t) / 0.3) * 0.35), 0, 1);
  return fondu(b, 0.003, 0.2);
}
/** Papier : une enveloppe qu'on sort et qu'on retourne. */
function papier() {
  const dur = 1.3;
  const b = buf(dur);
  ajouter(b, bande(0.6, 31701, (t) => 2800 - 900 * lisse(t / 0.4), 1.1, (t) => (0.5 + 0.5 * Math.sin(TAU * 13 * t)) * lisse(t / 0.04) * lisse((0.6 - t) / 0.3) * 0.5), 0, 1);
  ajouter(b, bande(0.4, 31702, () => 5200, 1.5, (t) => lisse(t / 0.02) * expo(t, 0.09) * 0.3), 0.62, 1);
  return fondu(avecSalle(b, 0.16, 0.76, 0.4), 0.003, 0.3);
}
/** Une pile de lettres qui se pose sur le banc : choc mat de papier. */
function pile() {
  const b = buf(0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(110 * (1 + 0.3 * expo(t, 0.03)), t) * expo(t, 0.07) * att(t, 0.002) * 0.6;
  }
  ajouter(b, bande(0.3, 31801, () => 2300, 1.0, (t) => lisse(t / 0.01) * expo(t, 0.07) * 0.5), 0, 1);
  return fondu(avecSalle(b, 0.18, 0.74, 0.4), 0.001, 0.3);
}
/** Étincelles dorées : trois petites notes cristallines qui montent. */
function etincelle() {
  const b = buf(1.8);
  for (const [t0, m] of [[0, 91], [0.09, 95], [0.2, 98], [0.34, 103]] as Array<[number, number]>) ajouter(b, cloche(mf(m), 1.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.05, brillance: 9000 }), t0, 0.28);
  return fondu(avecSalle(b, 0.35, 0.84, 0.8), 0.001, 0.6);
}
/** Carillon de l'horloge de la mairie : un coup de bronze doux. */
function carillon() {
  const dur = 5.0;
  const b = buf(dur);
  ajouter(b, cloche(mf(57), dur, PARTIELS_BRONZE, 1.8, { frappe: 0.25, brillance: 3200 }), 0, 0.8);
  return fondu(avecSalle(b, 0.4, 0.88, 1.8), 0.0005, 1.8);
}
/** Accord doré : la fin (Do majeur étalé, piano et nappe). */
function accordOr() {
  const dur = 8.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([48, 55, 60, 64, 67, 72].map(mf), 5.6, { att: 1.2, rel: 2.2, coupe: 2600, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 197 }), 0, 1);
  for (const [t, m, v] of [[0, 64, 0.55], [0.12, 67, 0.45], [0.24, 72, 0.45], [0.38, 76, 0.4], [0.55, 79, 0.3]] as Array<[number, number, number]>) ajouter(b, piano(m, 5.8, v, 1.8), t, 0.9);
  return fondu(avecSalle(b, 0.55, 0.88, 1.6), 0.005, 2.0);
}
/** Une note de piano seule dans une grande salle. */
function noteOr(m: number, dur = 6.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}

export function genererEnchante(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("poignee-a", poignee(0), 0.6);
  w("poignee-b", poignee(1), 0.6);
  w("pas-a", pas(0), 0.65);
  w("pas-b", pas(1), 0.65);
  w("foule", foule(), 0.5);
  w("oiseaux", oiseaux(), 0.4);
  w("clochette", clochette(), 0.6);
  w("sonnette", sonnette(), 0.6);
  w("roue-libre", rouelibre(), 0.5);
  w("gel", gel(), 0.7);
  w("froissement", froissement(), 0.5);
  w("papier", papier(), 0.6);
  w("pile", pile(), 0.65);
  w("etincelle", etincelle(), 0.6);
  w("carillon", carillon(), 0.8);
  w("accord-or", accordOr(), 0.8);
  w("note-or", noteOr(72), 0.7);
  w("note-or-haute", noteOr(79, 7.5), 0.6);
  ecrireManifeste(dir);
}
