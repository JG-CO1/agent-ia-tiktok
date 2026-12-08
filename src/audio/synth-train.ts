/**
 * Bruitages de « Dans ce train de nuit… » (vidéo train-couchette) : 100 % synthétisés (déterministes, aucun échantillon externe), discrets, sans chanson ni paroles.
 * Roulis du train (boucle : grondement sourd + « ta-dam » des joints de rail), joint isolé, sifflet de contrôleur, porte coulissante, pas feutrés sur la moquette du couloir,
 * souffle du tunnel, grincement de caisse, froissement de couverture, freinage doux, grésillement d'une lampe qui vacille, accord final chaud.
 * Générés par `npx tsx scripts/gen-sfx-train.ts` dans video/public/sfx/train/ (la musique « Numbers » est dans numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, reverbe, filtreBande, periodique,
  cloche, PARTIELS_CHAUDE, piano, nappe, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

function avecSalle(b: Float32Array, humide: number, decay = 0.8, queue = 0.8) {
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
/** Un joint de rail : deux claquements sourds rapprochés (« ta-dam »). Écrit dans b (circulaire) à t0. */
function joint(b: Float32Array, t0: number, vol: number) {
  const n = b.length;
  for (const [dt, v, f] of [[0, 1, 78], [0.115, 0.8, 70]] as Array<[number, number, number]>) {
    const c = Math.round((t0 + dt) * SR);
    for (let i = 0; i < Math.round(0.22 * SR); i++) {
      const t = i / SR;
      b[(c + i) % n] += (sin(f * (1 + 0.5 * expo(t, 0.02)), t) * 0.8 + sin(f * 2.7, t) * 0.18 * expo(t, 0.02)) * expo(t, 0.05) * att(t, 0.0015) * vol * v;
    }
    const r = rng(777 + c);
    let y = 0;
    for (let i = 0; i < Math.round(0.05 * SR); i++) {
      const t = i / SR;
      y += 0.45 * (r() * 2 - 1 - y);
      b[(c + i) % n] += y * expo(t, 0.01) * 0.16 * vol * v;
    }
  }
}
/** Roulis : grondement sourd continu + joints de rail réguliers (boucle de 4,4 s, 8 temps de 0,55 s). */
function roulis() {
  const dur = 4.4;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 31001);
  const gronde = periodique(src, (x) => filtreBande(x, 95, 0.6));
  const souffle = periodique(src, (x) => filtreBande(x, 520, 0.5));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = gronde[i] * 0.9 * (0.8 + 0.2 * Math.sin(TAU * (t / dur) * 2)) + souffle[i] * 0.14;
  }
  for (let k = 0; k < 8; k++) joint(b, k * 0.55, k % 4 === 0 ? 0.55 : 0.4);
  return b;
}
/** Un joint de rail isolé. */
function railClic() {
  const b = buf(0.6);
  joint(b, 0, 0.9);
  return fondu(avecSalle(b, 0.12, 0.7, 0.2), 0.001, 0.2);
}
/** Le sifflet du contrôleur : une note aiguë qui vibre (petit « fiiiiu », sans mélodie). */
function sifflet() {
  const dur = 1.1;
  const b = buf(dur + 0.4);
  const r = rng(31101);
  for (let i = 0; i < Math.round(dur * SR); i++) {
    const t = i / SR;
    const f = 2650 + 70 * Math.sin(TAU * 28 * t) + 90 * lisse(t / 0.12);
    const env = lisse(t / 0.04) * lisse((dur - t) / 0.25) * 0.5;
    b[i] += (sin(f, t) * 0.7 + sin(f * 2, t) * 0.12 + (r() * 2 - 1) * 0.1) * env;
  }
  return fondu(avecSalle(b, 0.16, 0.8, 0.4), 0.003, 0.3);
}
/** Porte coulissante de compartiment : roulement de galets + butée douce. */
function porteCoulisse() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.8, 31201, (t) => 420 + 160 * Math.sin(TAU * 7 * t) + 260 * lisse(t / 0.7), 2.2, (t) => lisse(t / 0.08) * lisse((0.8 - t) / 0.18) * 0.55), 0, 1);
  ajouter(b, bande(0.8, 31202, (t) => 2200 + 400 * Math.sin(TAU * 11 * t), 1.4, (t) => lisse(t / 0.1) * lisse((0.8 - t) / 0.3) * 0.14), 0, 1);
  for (let i = 0; i < Math.round(0.25 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.8 * SR) + i] += sin(105 * (1 + 0.3 * expo(t, 0.03)), t) * expo(t, 0.05) * att(t, 0.002) * 0.45;
  }
  return fondu(avecSalle(b, 0.12, 0.72, 0.3), 0.003, 0.2);
}
/** Un pas feutré sur la moquette du couloir (deux timbres). */
function pas(v: number) {
  const b = buf(0.28);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 88 : 76) * (1 + 0.35 * expo(t, 0.02)), t) * expo(t, 0.045) * att(t, 0.002) * 0.6;
  }
  ajouter(b, bande(0.08, 31301 + v, () => (v ? 1300 : 1050), 1.3, (t) => expo(t, 0.018)), 0, 0.3);
  return fondu(avecSalle(b, 0.05, 0.6, 0.1), 0.001, 0.1);
}
/** L'entrée dans le tunnel : un souffle qui monte puis retombe, avec le grondement qui se resserre. */
function tunnel() {
  const dur = 3.2;
  const b = buf(dur);
  ajouter(b, bande(dur, 31401, (t) => 220 + 480 * Math.sin(Math.PI * Math.min(1, t / dur)), 0.9, (t) => lisse(t / 1.0) * lisse((dur - t) / 1.2) * 0.9), 0, 1);
  ajouter(b, bande(dur, 31402, (t) => 900 + 700 * Math.sin(Math.PI * Math.min(1, t / dur)), 1.1, (t) => lisse(t / 0.9) * lisse((dur - t) / 1.0) * 0.28), 0, 1);
  return fondu(b, 0.05, 0.6);
}
/** Grincement de la caisse (boiserie qui travaille). */
function grincement() {
  const dur = 1.5;
  const b = buf(dur);
  ajouter(b, bande(1.2, 31501, (t) => 520 + 380 * lisse(t / 0.5) - 300 * lisse((t - 0.6) / 0.5), 9, (t) => lisse(t / 0.12) * lisse((1.2 - t) / 0.4) * 0.4 * (0.6 + 0.4 * Math.sin(TAU * 9 * t))), 0, 1);
  return fondu(avecSalle(b, 0.18, 0.76, 0.4), 0.004, 0.4);
}
/** Froissement de couverture : tissu lourd qu'on déplie puis qu'on pose. */
function couverture() {
  const b = buf(1.2);
  ajouter(b, bande(0.9, 31601, (t) => 900 + 700 * Math.sin(TAU * 4 * t), 0.8, (t) => lisse(t / 0.1) * lisse((0.9 - t) / 0.4) * (0.5 + 0.5 * Math.sin(TAU * 7 * t + 1)) * 0.4), 0, 1);
  for (let i = 0; i < Math.round(0.2 * SR); i++) {
    const t = i / SR;
    b[Math.round(0.8 * SR) + i] += sin(90 * (1 + 0.3 * expo(t, 0.03)), t) * expo(t, 0.05) * att(t, 0.004) * 0.25;
  }
  return fondu(avecSalle(b, 0.1, 0.7, 0.2), 0.004, 0.3);
}
/** Freinage doux : un grincement qui descend, très discret. */
function frein() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(dur, 31701, (t) => 2300 - 1500 * lisse(t / dur), 8, (t) => lisse(t / 0.4) * lisse((dur - t) / 1.0) * 0.28), 0, 1);
  ajouter(b, bande(dur, 31702, (t) => 160 - 50 * lisse(t / dur), 0.8, (t) => lisse(t / 0.5) * lisse((dur - t) / 0.9) * 0.4), 0, 1);
  return fondu(avecSalle(b, 0.2, 0.78, 0.6), 0.01, 0.8);
}
/** Lampe qui vacille : grésillement bref. */
function lampe() {
  const dur = 0.7;
  const b = buf(dur);
  const r = rng(31801);
  for (const t0 of [0.0, 0.16, 0.3, 0.46]) {
    const c = Math.round(t0 * SR);
    for (let i = 0; i < Math.round(0.07 * SR); i++) {
      const t = i / SR;
      b[c + i] += ((r() * 2 - 1) * 0.35 + sin(100, t) * 0.4) * expo(t, 0.02) * att(t, 0.001);
    }
  }
  return fondu(b, 0.001, 0.1);
}
/** Accord final : la chaleur de l'aube (Fa majeur étalé, nappe et piano). */
function accord() {
  const dur = 8.0;
  const b = buf(dur + 1.5);
  ajouter(b, nappe([41, 53, 57, 60, 65, 69].map(mf), 5.8, { att: 1.4, rel: 2.2, coupe: 2400, voix: 4, detune: 6, vib: 0.003, vol: 0.5, graine: 131 }), 0, 1);
  for (const [t, m, v] of [[0.0, 65, 0.5], [0.14, 69, 0.42], [0.28, 72, 0.42], [0.45, 77, 0.34]] as Array<[number, number, number]>) ajouter(b, piano(m, 5.8, v, 1.8), t, 0.9);
  return fondu(avecSalle(b, 0.5, 0.88, 1.6), 0.005, 2.0);
}
/** Une cloche de gare lointaine : une seule note feutrée (annonce du quai vide). */
function gongGare() {
  const dur = 3.5;
  const b = buf(dur);
  ajouter(b, cloche(mf(60), dur, PARTIELS_CHAUDE, 1.4, { frappe: 0.15, brillance: 2400 }), 0, 0.5);
  return fondu(avecSalle(b, 0.35, 0.84, 1.4), 0.002, 1.2);
}

export function genererTrain(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("roulis", roulis(), 0.5);
  w("rail-clic", railClic(), 0.6);
  w("sifflet", sifflet(), 0.5);
  w("porte", porteCoulisse(), 0.6);
  w("pas-a", pas(0), 0.5);
  w("pas-b", pas(1), 0.5);
  w("tunnel", tunnel(), 0.6);
  w("grincement", grincement(), 0.45);
  w("couverture", couverture(), 0.5);
  w("frein", frein(), 0.4);
  w("lampe", lampe(), 0.4);
  w("accord", accord(), 0.8);
  w("gong", gongGare(), 0.55);
  ecrireManifeste(dir);
}
