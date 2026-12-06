/**
 * Bruitages des lieux « maison » (règle n°9 : la maison vide) et « chambre » (règle n°10 + dernière lettre) de la vidéo longue « 10 règles de notre ville… » (lot 13).
 * 100 % synthétisés en local (déterministes, aucun échantillon, AUCUNE voix, aucune musique) avec les primitives de src/audio/synth-numbers.ts.
 * Écrit dans video/public/sfx/longue/maison/ et video/public/sfx/longue/chambre/ ; n'écrit PAS le manifeste partagé numbers-durees.json (les durées sont affichées ici
 * et recopiées dans les fichiers sons.ts des lieux).
 * Lancer : npx tsx scripts/gen-sfx-longue-d.ts
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, buf, sin, expo, att, lisse, rng, ajouter, fondu, bande, aigu, bruit, passeBas, passeHaut, reverbe, filtreBande, marimba, ecrireSfx } from "../src/audio/synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.8, queue = 0.8) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
const durees: Record<string, Record<string, number>> = { maison: {}, chambre: {} };
function ecrire(lieu: "maison" | "chambre", nom: string, b: Float32Array, peak: number) {
  const dir = path.join("video/public/sfx/longue", lieu);
  fs.mkdirSync(dir, { recursive: true });
  ecrireSfx(dir, nom, b, peak);
  durees[lieu][nom] = Math.round((b.length / SR) * 100) / 100;
}

// ------------------------------------------------------------------ Briques
/** Pas sur le gravier : craquements de grains + choc sourd. */
function pasGravier(graine: number) {
  const b = buf(0.5);
  ajouter(b, bande(0.5, graine, (t) => 2800 - 1200 * t, 1.2, (t) => att(t, 0.004) * expo(t, 0.09)), 0, 0.9);
  ajouter(b, aigu(0.4, graine + 3, (t) => (Math.sin(t * 190) > 0.2 ? 1 : 0.2) * att(t, 0.003) * expo(t, 0.05)), 0.02, 0.3);
  for (let i = 0; i < Math.round(0.25 * SR); i++) b[i] += sin(70 * (1 - 0.3 * lisse(i / SR / 0.15)), i / SR) * expo(i / SR, 0.06) * 0.6;
  return fondu(b, 0.001, 0.05);
}
/** Pas sur le bois (parquet) : choc sourd + craquement. */
function pasBois(graine: number, vel = 1) {
  const b = buf(0.45);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += (sin(95 * (1 - 0.35 * lisse(t / 0.12)), t) * expo(t, 0.07) + 0.35 * sin(210, t) * expo(t, 0.025)) * att(t, 0.002) * vel;
  }
  ajouter(b, bande(0.2, graine, () => 900, 2.4, (t) => att(t, 0.002) * expo(t, 0.04)), 0.005, 0.3 * vel);
  return fondu(b, 0.001, 0.05);
}
/** Grincement (bois, métal) : glissement de fréquence avec bruit. */
function grince(dur: number, f0: number, f1: number, graine: number, vib = 7) {
  const b = buf(dur);
  const r = rng(graine);
  let y = 0;
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const u = t / dur;
    const f = f0 + (f1 - f0) * lisse(u) + Math.sin(TAU * vib * t) * f0 * 0.05 + Math.sin(t * 31) * 8;
    ph += (TAU * f) / SR;
    y += 0.2 * (r() * 2 - 1 - y);
    const env = att(t, 0.12) * lisse((dur - t) / 0.25) * (0.6 + 0.4 * Math.sin(TAU * 3.1 * t + 1));
    b[i] = (Math.sin(ph) * 0.5 + Math.sin(ph * 2.01) * 0.3 + Math.sin(ph * 3.02) * 0.15 + y * 0.5) * env;
  }
  return passeBas(b, () => 2600);
}
/** Papier froissé / déplié. */
function papier(dur: number, graine: number, serre = 1) {
  const b = buf(dur);
  const r = rng(graine);
  let nextClic = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    if (t >= nextClic) {
      const a = 0.4 + r() * 0.6;
      const L = Math.round((0.004 + r() * 0.01) * SR);
      for (let j = 0; j < L && i + j < b.length; j++) b[i + j] += (r() * 2 - 1) * a * (1 - j / L) * 0.7;
      nextClic = t + (0.012 + r() * 0.06) / serre;
    }
  }
  const e = buf(dur);
  for (let i = 0; i < e.length; i++) e[i] = b[i] * att(i / SR, 0.05) * lisse((dur - i / SR) / 0.2);
  return passeHaut(passeBas(e, () => 6500), 700);
}
/** Choc de métal / cloche courte (cuillère, tasse, assiette). */
function tintement(f: number, dur: number, tau: number, vel = 1, partiels = [1, 2.76, 5.4, 8.9]) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    partiels.forEach((p, k) => (s += sin(f * p, t, k) * expo(t, tau / (1 + k * 0.7)) * (1 / (1 + k * 0.6))));
    b[i] = s * att(t, 0.0008) * vel;
  }
  return fondu(b, 0.0004, 0.03);
}
/** Vent : bruit passe-bande dont le centre ondule (boucle = fondus). */
function vent(dur: number, graine: number, centre: number, creux = 0.5) {
  return bande(dur, graine, (t) => centre * (1 + 0.28 * Math.sin(TAU * 0.11 * t) + 0.12 * Math.sin(TAU * 0.27 * t + 1)), 0.9, (t) => (0.55 + 0.45 * Math.sin(TAU * 0.09 * t + 0.6) * creux + 0.2 * Math.sin(TAU * 0.23 * t)) * att(t, 1.2) * lisse((dur - t) / 1.2));
}
/** Bourdon chaud d'une lampe (60 Hz adouci + harmoniques) : boucle douce. */
function bourdon(dur: number) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(120, t) * 0.5 + sin(240, t, 1) * 0.22 + sin(360, t, 2) * 0.08) * (0.8 + 0.2 * Math.sin(TAU * 0.4 * t)) * att(t, 0.8) * lisse((dur - t) / 0.8);
  }
  return b;
}

// ------------------------------------------------------------------ MAISON
function maison() {
  ecrire("maison", "vent-nuit", vent(16, 11, 520, 1), 0.5);
  ecrire("maison", "vent-grave", passeBas(vent(16, 12, 220, 1), () => 380), 0.5);
  // pas dans le gravier (deux pas alternés) et pas sur le seuil
  const p = buf(1.1);
  ajouter(p, pasGravier(21), 0, 1);
  ajouter(p, pasGravier(22), 0.52, 0.9);
  ecrire("maison", "pas-gravier", p, 0.7);
  const q = buf(1.2);
  ajouter(q, pasBois(31), 0, 1);
  ajouter(q, pasBois(32), 0.55, 0.9);
  ecrire("maison", "pas-seuil", q, 0.7);
  // trousseau de clés : cliquetis métalliques aigus
  const k = buf(1.8);
  for (let i = 0; i < 16; i++) {
    const r = rng(40 + i);
    ajouter(k, tintement(2400 + r() * 2800, 0.5, 0.05 + r() * 0.05, 0.4 + r() * 0.5, [1, 2.4, 4.7]), i * 0.07 + r() * 0.04, 0.7 * (1 - i / 22));
  }
  ecrire("maison", "cles", salle(k, 0.2, 0.7, 0.5), 0.6);
  ecrire("maison", "lanterne-grince", grince(1.3, 520, 640, 51, 4), 0.35);
  // porte d'entrée qui grince et s'ouvre
  const d = buf(3.0);
  ajouter(d, grince(2.6, 180, 420, 61, 5.5), 0.1, 1);
  ajouter(d, pasBois(62, 0.7), 0.02, 0.8);
  ecrire("maison", "porte-grince", salle(d, 0.25, 0.8, 0.6), 0.65);
  // horloge : tic-tac (quatre battements)
  const tt = buf(4.0);
  for (let i = 0; i < 8; i++) {
    const f = i % 2 ? 1500 : 1900;
    ajouter(tt, tintement(f, 0.12, 0.012, 0.8, [1, 2.7]), i * 0.5, 0.9);
    ajouter(tt, bande(0.06, 70 + i, () => f * 1.2, 3, (t) => att(t, 0.001) * expo(t, 0.012)), i * 0.5, 0.5);
  }
  ecrire("maison", "tictac", salle(tt, 0.12, 0.7, 0.3), 0.45);
  ecrire("maison", "tasse", salle(tintement(1750, 0.9, 0.12, 1, [1, 2.9, 5.8]), 0.18, 0.7, 0.5), 0.5);
  const as = buf(1.2);
  ajouter(as, tintement(1250, 0.8, 0.09, 1, [1, 2.5, 4.9]), 0, 0.9);
  ajouter(as, tintement(1480, 0.7, 0.08, 0.8, [1, 2.5, 4.9]), 0.32, 0.8);
  ecrire("maison", "assiettes", salle(as, 0.2, 0.7, 0.5), 0.5);
  ecrire("maison", "bourdon-lampe", bourdon(8), 0.22);
  ecrire("maison", "papier-lettre", papier(2.0, 81, 1), 0.5);
  ecrire("maison", "papier-froisse", papier(1.0, 82, 2), 0.45);
  // silhouettes qui dînent derrière les rideaux : couverts et verres lointains, sans voix
  const di = buf(6);
  for (let i = 0; i < 14; i++) {
    const r = rng(90 + i);
    ajouter(di, tintement(1600 + r() * 2200, 0.35, 0.03 + r() * 0.03, 0.3 + r() * 0.4, [1, 2.7, 5.1]), 0.2 + r() * 5.4, 0.5);
  }
  passeBas(di, () => 3200);
  ecrire("maison", "diner-couverts", salle(di, 0.35, 0.82, 0.8), 0.28);
  // chaleur de la fin : souffle chaud montant (sans mélodie)
  const ch = buf(8);
  ajouter(ch, bande(8, 101, (t) => 400 + 260 * lisse(t / 6), 0.8, (t) => lisse(t / 5) * lisse((8 - t) / 1.5) * 0.7), 0, 1);
  ecrire("maison", "chaleur", ch, 0.28);
}

// ------------------------------------------------------------------ CHAMBRE
function chambre() {
  ecrire("chambre", "vent-fenetre", vent(16, 111, 380, 1), 0.4);
  // poussière : très léger souffle aigu
  ecrire("chambre", "air-poussiere", fondu(bande(14, 112, (t) => 3200 + 600 * Math.sin(t * 0.7), 0.7, (t) => 0.4 * att(t, 1.5) * lisse((14 - t) / 1.5)), 0.01, 0.01), 0.1);
  ecrire("chambre", "parquet", grince(1.2, 130, 200, 121, 3.5), 0.4);
  const p = buf(1.3);
  ajouter(p, pasBois(131, 0.9), 0, 1);
  ajouter(p, pasBois(132, 0.8), 0.62, 1);
  ecrire("chambre", "pas-lents", p, 0.55);
  // couvercle de la boîte : grincement métallique puis choc de la charnière
  const bo = buf(2.4);
  ajouter(bo, grince(1.5, 330, 700, 141, 9), 0, 0.9);
  ajouter(bo, tintement(420, 0.9, 0.18, 0.7, [1, 2.3, 4.1, 6.2]), 1.35, 0.8);
  ajouter(bo, bande(0.3, 142, () => 1800, 1.6, (t) => att(t, 0.002) * expo(t, 0.05)), 1.35, 0.6);
  ecrire("chambre", "boite-couvercle", salle(bo, 0.25, 0.8, 0.6), 0.6);
  ecrire("chambre", "lettres-froissement", papier(2.2, 151, 1.4), 0.5);
  ecrire("chambre", "lettre-depliee", papier(1.8, 152, 0.9), 0.5);
  // plume sur le papier : grattement léger régulier
  const pl = buf(4);
  for (let i = 0; i < 12; i++) {
    const r = rng(160 + i);
    const d0 = 0.15 + r() * 0.22;
    ajouter(pl, bande(d0, 161 + i, () => 3600 + 900 * r(), 1.4, (t) => lisse(t / 0.03) * lisse((d0 - t) / 0.06) * (0.7 + 0.3 * Math.sin(t * 90))), i * 0.3 + r() * 0.07, 0.8);
  }
  ecrire("chambre", "plume", pl, 0.28);
  // carillon d'enfance : boîte à musique (marimba aigu doublé), trois courtes phrases sans mélodie reconnaissable
  const ca = buf(4.6);
  [84, 88, 91, 88, 93, 91, 88, 84].forEach((m, i) => ajouter(ca, marimba(m, 1.2, 0.5), i * 0.42, 0.8));
  ecrire("chambre", "carillon-enfance", salle(ca, 0.45, 0.88, 1.6), 0.4);
  // cubes de bois qui s'entrechoquent / s'écroulent
  const cu = buf(2.0);
  for (let i = 0; i < 9; i++) {
    const r = rng(170 + i);
    ajouter(cu, tintement(300 + r() * 380, 0.2, 0.03, 0.6 + r() * 0.4, [1, 2.2, 3.7]), (i < 4 ? i * 0.07 : 0.3 + (i - 4) * 0.18) + r() * 0.03, 0.8);
  }
  ecrire("chambre", "cubes", salle(cu, 0.15, 0.7, 0.4), 0.55);
  // enfant qui court : pas rapides et légers
  const co = buf(2.4);
  for (let i = 0; i < 10; i++) ajouter(co, pasBois(180 + i, 0.55), 0.05 + i * 0.2, 0.7);
  ecrire("chambre", "course-enfant", co, 0.5);
  // tricycle : grincement de roue qui tourne seule
  const tr = buf(3.2);
  ajouter(tr, grince(3.0, 900, 1300, 191, 2.2), 0, 0.6);
  for (let i = 0; i < 12; i++) ajouter(tr, tintement(2400, 0.06, 0.01, 0.4, [1, 2.5]), 0.1 + i * 0.25, 0.4);
  ecrire("chambre", "tricycle", fondu(tr, 0.2, 0.6), 0.28);
  // lampe qui vacille puis s'éteint : bourdon qui se tord + claquement sec
  const am = buf(2.0);
  for (let i = 0; i < am.length; i++) {
    const t = i / SR;
    const on = t < 1.2 ? (0.55 + 0.45 * Math.sin(t * 38) * Math.sin(t * 17 + 1)) * (1 - lisse((t - 0.7) / 0.5)) : 0;
    am[i] = (sin(100 + 30 * lisse(t / 1.2), t) * 0.5 + sin(300, t, 1) * 0.2) * Math.max(0, on) * att(t, 0.02);
  }
  ajouter(am, tintement(2100, 0.25, 0.02, 0.9, [1, 3.1]), 1.2, 0.9);
  ecrire("chambre", "lampe-eteinte", salle(am, 0.2, 0.7, 0.8), 0.45);
  // balle qui roule lentement dans le couloir
  const ba = buf(6);
  ajouter(ba, bande(6, 201, (t) => 220 + 90 * Math.sin(t * 5.2), 1.0, (t) => (0.5 + 0.5 * Math.sin(t * 5.2 + 1)) * att(t, 0.5) * lisse((6 - t) / 1.5) * 0.7), 0, 1);
  ecrire("chambre", "balle-roule", ba, 0.25);
  // cachet de cire qui craque
  const ci = buf(0.8);
  ajouter(ci, bande(0.25, 211, () => 2600, 2.2, (t) => att(t, 0.001) * expo(t, 0.03)), 0.0, 1);
  ajouter(ci, aigu(0.2, 212, (t) => att(t, 0.001) * expo(t, 0.02)), 0.0, 0.5);
  ecrire("chambre", "cachet", salle(ci, 0.12, 0.6, 0.3), 0.5);
  // cartons : petits tintements (un par règle)
  ecrire("chambre", "carton", salle(tintement(2600, 0.8, 0.14, 1, [1, 2.0, 3.0, 4.2]), 0.3, 0.8, 0.8), 0.4);
  // souvenir lumineux : voile scintillant montant (bruit filtré + partiels aigus), sans mélodie
  const so = buf(5);
  ajouter(so, bande(5, 221, (t) => 1500 + 1500 * lisse(t / 3.5), 1.1, (t) => lisse(t / 1.8) * lisse((5 - t) / 2) * 0.5), 0, 1);
  for (let i = 0; i < 5; i++) for (let j = 0; j < so.length; j++) {
    const t = j / SR;
    so[j] += sin(880 * (1 + i * 0.5) * (1 + 0.002 * i), t, i) * lisse(t / 1.4) * lisse((5 - t) / 2) * 0.06;
  }
  ecrire("chambre", "souvenir-lumiere", salle(so, 0.4, 0.88, 1.2), 0.35);
  // battement de cœur lointain (tension, sans voix)
  const co2 = buf(1.2);
  for (const t0 of [0, 0.3]) for (let i = 0; i < Math.round(0.22 * SR); i++) co2[Math.round(t0 * SR) + i] += sin(55, i / SR) * expo(i / SR, 0.06) * att(i / SR, 0.005) * (t0 ? 0.7 : 1);
  ecrire("chambre", "coeur", co2, 0.55);
  // porte de la chambre : grincement long
  ecrire("chambre", "porte-grince", salle(grince(2.4, 170, 360, 231, 5), 0.25, 0.8, 0.6), 0.55);
  // final : grande vague blanche-dorée (souffle qui s'ouvre) — sans musique
  const fi = buf(4);
  ajouter(fi, bande(4, 241, (t) => 700 + 3200 * lisse(t / 3.2), 0.9, (t) => lisse(t / 2.6) * lisse((4 - t) / 0.5) * 0.9), 0, 1);
  for (let j = 0; j < fi.length; j++) {
    const t = j / SR;
    fi[j] += (sin(523.25, t) * 0.12 + sin(784, t, 1) * 0.08 + sin(1046.5, t, 2) * 0.06) * lisse(t / 2.4) * lisse((4 - t) / 0.7);
  }
  ecrire("chambre", "eclat-final", salle(fi, 0.4, 0.88, 1.0), 0.45);
}

maison();
chambre();
console.log("Bruitages « maison » et « chambre » générés dans video/public/sfx/longue/ ; durées (s) :");
console.log(JSON.stringify(durees, null, 1));
void [filtreBande, bruit];
