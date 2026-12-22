/**
 * Bruitages du conte « Dans ce phare, la lumière s'éteint dix secondes chaque nuit » (phare) : 100 % synthétisés (déterministes, aucun
 * échantillon externe, AUCUNE voix humaine). Générés par `npx tsx scripts/gen-sfx-phare.ts` dans video/public/sfx/phare/ (≈ −3 dBFS).
 * Ambiances en boucle : la mer calme, le vent du large, le mécanisme du phare (ronron de laiton, engrenages), la pluie.
 * Ponctuels : l'EXTINCTION (gros « clonk » et souffle qui descend), le RALLUMAGE (montée et « clonk »), l'horloge de marine, les pêcheurs
 * (inspiration, grand soupir), les pas (pierre, métal), le TIROIR (ouvert, fermé), la lampe qui y tombe, le camion, les ÉCLAIRS de la
 * lampe (trois « clics » qui sont trois notes : le MÊME motif au souvenir, au twist et à la fin ; version lointaine pour la réponse), la
 * corne de brume, le cœur, la montée de tension, le STING chaud, les mouettes, la clameur étouffée, le chiffon, les feuilles, la porte…
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, PARTIELS_CHAUDE, ecrireSfx, nappe, mf, vent as ventNum } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: "sin" | "scie" | "carre" = "sin") {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += f(t) / SR;
    const x = forme === "sin" ? Math.sin(TAU * ph) : forme === "carre" ? Math.sign(Math.sin(TAU * ph)) : 2 * (ph - Math.floor(ph + 0.5));
    b[i] = x * amp(t);
  }
  return b;
}
const espace = (b: Float32Array, k: number, queue = 0.8, decay = 0.84, damp = 0.45, taille = 1.4) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp, taille);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
/** Boucle sans clic : fondu enchaîné de `f` secondes entre la fin et le début. */
function boucle(b: Float32Array, f = 0.4) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
const cloche01 = (t: number, d: number, p = 1) => Math.sin((Math.PI * Math.min(1, t / d)) / 1) ** p;

// ================================================================== Ambiances en boucle
/** La mer calme : trois vagues douces qui se retirent sur les rochers ; 9 s. */
function mer() {
  const dur = 9.6;
  const b = bruit(dur, 34501, () => 240, () => 0.18);
  for (const [t0, d, a] of [[0.2, 3.4, 0.55], [3.3, 3.2, 0.45], [6.1, 3.4, 0.5]]) {
    ajouter(b, bande(d, 34510 + Math.round(t0 * 10), (t) => 500 + 700 * cloche01(t, d), 0.6, (t) => a * cloche01(t, d, 2)), t0);
    ajouter(b, bruit(d * 0.7, 34530 + Math.round(t0 * 10), () => 3800, (t) => a * 0.16 * cloche01(t, d * 0.7, 2)), t0 + d * 0.35);
  }
  return boucle(b, 0.6);
}
/** Le vent du large, haut perché ; 9 s. */
function ventLarge() {
  const dur = 9.4;
  const b = ventNum(dur, 34601, 420);
  ajouter(b, osc(dur, (t) => 640 + 70 * Math.sin(t * 0.6), (t) => 0.03 * (0.5 + 0.5 * Math.sin(t * 0.8)) ** 2), 0);
  return boucle(b, 0.5);
}
/** Le mécanisme du phare : ronron de laiton, dents d'engrenage, roulement ; 6 s. */
function mecanisme() {
  const dur = 6.4;
  const b = osc(dur, () => 55, (t) => 0.22 * (0.85 + 0.15 * Math.sin(TAU * 0.5 * t)));
  ajouter(b, osc(dur, () => 110.5, () => 0.14), 0);
  ajouter(b, osc(dur, () => 220.6, (t) => 0.06 * (0.6 + 0.4 * Math.sin(TAU * 1 * t))), 0);
  ajouter(b, bruit(dur, 34701, () => 320, () => 0.16), 0);
  for (let k = 0; k < 25; k++) {
    ajouter(b, osc(0.09, () => (k % 2 ? 1180 : 940), (t) => 0.09 * expo(t, 0.018)), 0.05 + k * 0.25);
    ajouter(b, bruit(0.012, 34710 + (k % 3), () => 3000, (t) => 0.14 * expo(t, 0.004)), 0.05 + k * 0.25);
  }
  return boucle(b, 0.4);
}
/** La pluie sur la mer et la pierre ; 6 s. */
function pluie() {
  const dur = 6.5;
  const b = bruit(dur, 34801, () => 5200, () => 0.2);
  passeHaut(b, 700);
  const r = rng(34802);
  for (let k = 0; k < 240; k++) ajouter(b, bruit(0.01, 34810 + (k % 25), () => 1500 + 3000 * r(), (t) => 0.25 * r() * expo(t, 0.003)), r() * (dur - 0.05));
  return boucle(b, 0.5);
}

// ================================================================== Le phare
/** L'EXTINCTION : gros « clonk » de contacteur, souffle et note qui descendent, résonance de la tour ; 3 s. */
function extinction() {
  const b = buf(2.4);
  ajouter(b, bruit(0.05, 34901, () => 2200, (t) => 0.9 * expo(t, 0.012)), 0);
  ajouter(b, osc(0.7, (t) => 96 - 46 * lisse(t / 0.4), (t) => 0.95 * expo(t, 0.17) * att(t, 0.002)), 0);
  ajouter(b, osc(0.6, () => 233, (t) => 0.28 * expo(t, 0.12)), 0);
  ajouter(b, osc(0.5, () => 391, (t) => 0.14 * expo(t, 0.09)), 0);
  ajouter(b, osc(1.8, (t) => 220 * Math.pow(0.22, t / 1.8), (t) => 0.3 * att(t, 0.04) * expo(t, 0.7)), 0.06);
  ajouter(b, bande(1.9, 34902, (t) => 2000 * Math.pow(0.1, t / 1.9), 1.1, (t) => 0.4 * att(t, 0.05) * expo(t, 0.7)), 0.06);
  return fondu(espace(b, 0.45, 1.1, 0.88));
}
/** Le RALLUMAGE : montée électrique, « clonk », halo de laiton ; 2,4 s (le clonk à 0,45 s). */
function rallumage() {
  const b = buf(2.2);
  ajouter(b, osc(0.5, (t) => 60 * Math.pow(4, t / 0.5), (t) => 0.3 * (t / 0.5) ** 1.5), 0);
  ajouter(b, bande(0.5, 35001, (t) => 300 + 3000 * t, 1, (t) => 0.3 * (t / 0.5) ** 2), 0);
  ajouter(b, bruit(0.04, 35002, () => 2600, (t) => 0.7 * expo(t, 0.01)), 0.45);
  ajouter(b, osc(0.4, () => 82, (t) => 0.8 * expo(t, 0.12) * att(t, 0.002)), 0.45);
  ajouter(b, nappe([mf(60), mf(64), mf(67)], 1.6, { att: 0.05, rel: 1.1, coupe: 2400, voix: 2, detune: 5, vol: 0.3, graine: 35003 }), 0.46, 0.7);
  return fondu(espace(b, 0.35, 0.8));
}
/** Le grand levier : ressort, cran ; 0,8 s. */
function levier() {
  const b = buf(0.8);
  for (let k = 0; k < 4; k++) ajouter(b, bruit(0.015, 35101 + k, () => 2400, (t) => 0.4 * expo(t, 0.004)), k * 0.07);
  ajouter(b, osc(0.3, (t) => 300 - 200 * t, (t) => 0.3 * expo(t, 0.07)), 0.24);
  ajouter(b, bruit(0.05, 35110, () => 1600, (t) => 0.8 * expo(t, 0.012)), 0.3);
  ajouter(b, osc(0.3, () => 128, (t) => 0.5 * expo(t, 0.06)), 0.3);
  return fondu(espace(b, 0.2, 0.4));
}
/** L'horloge de marine : deux tics, puis la cloche piquée (deux fois deux coups) ; 2,6 s. */
function horloge() {
  const b = buf(2.6);
  for (const t0 of [0, 0.5, 1.0, 1.5]) ajouter(b, bruit(0.012, 35201, () => 4200, (t) => 0.5 * expo(t, 0.004)), t0);
  for (const t0 of [0.1, 0.34, 0.95, 1.19]) ajouter(b, cloche(mf(81), 1.4, PARTIELS_BRONZE, 0.6, { frappe: 0.4, brillance: 6000 }), t0, 0.3);
  return fondu(espace(b, 0.35, 0.7));
}

// ================================================================== Les éclairs : trois clics, trois notes (sol, do, mi)
const NOTES = [67, 72, 76];
function eclair(k: number, loin: boolean) {
  const b = buf(loin ? 1.8 : 1.1);
  if (!loin) {
    ajouter(b, bruit(0.008, 35301, () => 3800, (t) => 0.7 * expo(t, 0.0025)), 0);
    ajouter(b, osc(0.03, () => 1500, (t) => 0.3 * expo(t, 0.006)), 0.001);
    ajouter(b, bruit(0.007, 35302, () => 3000, (t) => 0.35 * expo(t, 0.0025)), 0.17);
  }
  ajouter(b, cloche(mf(NOTES[k]), loin ? 1.6 : 1.0, PARTIELS_CHAUDE, loin ? 0.9 : 0.6, { frappe: loin ? 0.02 : 0.12, brillance: loin ? 1800 : 3600 }), 0.004, loin ? 0.7 : 0.5);
  if (loin) {
    passeBas(b, () => 2200);
    return fondu(espace(b, 0.8, 1.2, 0.9, 0.5, 1.9), 0.004, 0.3);
  }
  return fondu(espace(b, 0.22, 0.5));
}

// ================================================================== Corps, objets
/** Les pêcheurs gonflent leurs poumons (souffle filtré, aucune voix) ; 0,8 s. */
function inspire() {
  const b = buf(0.85);
  for (let k = 0; k < 3; k++) ajouter(b, bande(0.6, 35401 + k, (t) => 900 + 1700 * t + 200 * k, 1.6, (t) => 0.4 * (t / 0.6) ** 1.4 * lisse((0.6 - t) / 0.05)), k * 0.05);
  return fondu(b, 0.02, 0.04);
}
/** Le grand soupir de soulagement (souffles qui retombent) ; 1,4 s. */
function soupir() {
  const b = buf(1.4);
  for (let k = 0; k < 4; k++) ajouter(b, bande(1.0, 35501 + k, (t) => 1500 - 800 * t + 160 * k, 1.3, (t) => 0.4 * att(t, 0.04) * expo(t, 0.33)), k * 0.07);
  return fondu(espace(b, 0.15, 0.3), 0.01, 0.1);
}
function pasPierre(v: number) {
  const b = buf(0.25);
  ajouter(b, bruit(0.05, 35601 + v * 7, () => 1500 + 300 * v, (t) => 0.7 * expo(t, 0.012)), 0);
  ajouter(b, osc(0.1, () => 120 - 14 * v, (t) => 0.5 * expo(t, 0.02)), 0);
  return fondu(espace(b, 0.15, 0.25));
}
function pasMetal(v: number) {
  const b = buf(0.4);
  ajouter(b, bruit(0.02, 35701 + v * 7, () => 2600, (t) => 0.6 * expo(t, 0.006)), 0);
  for (const [f, a] of [[310, 0.4], [742, 0.24], [1290, 0.12]]) ajouter(b, osc(0.35, () => f * (v ? 1.09 : 1), (t) => a * expo(t, 0.07)), 0);
  ajouter(b, osc(0.12, () => 95, (t) => 0.5 * expo(t, 0.03)), 0);
  return fondu(espace(b, 0.45, 0.7, 0.86));
}
/** Le tiroir : bois qui glisse, butée. */
function tiroir(ouvre: boolean) {
  const b = buf(0.6);
  const d = ouvre ? 0.24 : 0.2;
  ajouter(b, bruit(d, 35801, (t) => 700 + 900 * (t / d), (t) => 0.4 * cloche01(t, d) * (0.7 + 0.3 * Math.sin(t * 160))), 0);
  ajouter(b, bruit(0.05, 35802, () => 1100, (t) => 0.8 * expo(t, 0.012)), d);
  ajouter(b, osc(0.2, () => (ouvre ? 170 : 115), (t) => 0.6 * expo(t, 0.04)), d);
  return fondu(espace(b, 0.12, 0.25, 0.6, 0.5, 0.6));
}
/** La lampe qui tombe au fond du tiroir et roule ; 0,9 s. */
function lampeTombe() {
  const b = buf(0.9);
  for (const [t0, a] of [[0, 0.9], [0.13, 0.45], [0.22, 0.25]]) {
    ajouter(b, bruit(0.03, 35901, () => 1900, (t) => a * expo(t, 0.008)), t0);
    ajouter(b, osc(0.12, () => 420, (t) => a * 0.4 * expo(t, 0.025)), t0);
    ajouter(b, osc(0.12, () => 160, (t) => a * 0.5 * expo(t, 0.03)), t0);
  }
  ajouter(b, bruit(0.5, 35910, () => 600, (t) => 0.2 * expo(t, 0.16) * (0.6 + 0.4 * Math.sin(t * 60))), 0.26);
  return fondu(b);
}
/** Le camion de déménagement : démarrage, moteur qui s'éloigne ; 3 s. */
function camion() {
  const dur = 3.0;
  const f = (t: number) => 34 + 22 * lisse(t / 1.2) - 10 * lisse((t - 1.3) / 0.3) + 12 * lisse((t - 1.6) / 1.2);
  const env = (t: number) => att(t, 0.12) * lisse((dur - t) / 1.4);
  const b = osc(dur, f, (t) => 0.4 * env(t), "scie");
  ajouter(b, osc(dur, (t) => f(t) * 2.01, (t) => 0.2 * env(t), "carre"), 0);
  ajouter(b, bruit(dur, 36001, () => 400, (t) => 0.4 * env(t)), 0);
  passeBas(b, (t) => 1000 - 180 * t);
  return fondu(b, 0.01, 0.3);
}
/** La corne de brume, très loin ; 2,6 s. */
function corne() {
  const dur = 2.4;
  const env = (t: number) => att(t, 0.25) * lisse((dur - t) / 0.8);
  const b = osc(dur, (t) => 98 - 2 * t, (t) => 0.4 * env(t), "scie");
  ajouter(b, osc(dur, (t) => 147 - 3 * t, (t) => 0.24 * env(t), "scie"), 0);
  passeBas(b, () => 420);
  return fondu(espace(b, 0.7, 1.4, 0.9, 0.5, 1.9), 0.02, 0.4);
}
function coeur() {
  const b = buf(0.9);
  ajouter(b, osc(0.18, (t) => 58 - 18 * t, (t) => 0.9 * expo(t, 0.05) * att(t, 0.004)), 0);
  ajouter(b, osc(0.16, (t) => 52 - 14 * t, (t) => 0.6 * expo(t, 0.045) * att(t, 0.004)), 0.22);
  passeBas(b, () => 300);
  return fondu(b);
}
function montee() {
  const dur = 2.4;
  const b = bande(dur, 36101, (t) => 220 * Math.pow(9, t / dur), 1.2, (t) => 0.42 * (t / dur) ** 1.8);
  ajouter(b, osc(dur, (t) => 49 * Math.pow(1.5, t / dur), (t) => 0.35 * (t / dur) ** 1.5), 0);
  return fondu(b, 0.05, 0.03);
}
/** STING chaud : grave feutré, cloche, accord de do majeur suspendu, scintillement ; 4,8 s (le coup à 0,4 s). */
function sting() {
  const b = buf(4.8);
  ajouter(b, bande(0.4, 36201, (t) => 300 + 2400 * t, 0.9, (t) => 0.24 * (t / 0.4) ** 2), 0);
  ajouter(b, osc(1.6, (t) => 49 - 6 * t, (t) => 0.8 * expo(t, 0.5) * att(t, 0.004)), 0.4);
  ajouter(b, cloche(mf(60), 3.8, PARTIELS_CHAUDE, 1.7, { frappe: 0.3 }), 0.4, 0.36);
  ajouter(b, cloche(mf(67), 3.4, PARTIELS_CHAUDE, 1.4, { frappe: 0.2 }), 0.44, 0.24);
  ajouter(b, nappe([mf(48), mf(55), mf(60), mf(64), mf(71)], 3.8, { att: 0.3, rel: 1.8, coupe: 2200, voix: 3, detune: 6, vol: 0.4, graine: 36202 }), 0.42, 0.7);
  for (let k = 0; k < 5; k++) ajouter(b, cloche(mf([84, 88, 91, 95, 96][k]), 1.4, PARTIELS_CHAUDE, 0.5, { frappe: 0.05, brillance: 5000 }), 0.6 + k * 0.16, 0.06);
  return fondu(espace(b, 0.5, 1.4, 0.9));
}
/** Trois mouettes (cris modulés, synthétiques) ; 2,2 s. */
function mouettes() {
  const b = buf(2.2);
  for (const [t0, f, a] of [[0.05, 1500, 0.4], [0.42, 1420, 0.34], [0.8, 1350, 0.28], [1.5, 1650, 0.16]]) {
    const o = osc(0.32, (t) => f * (1 + 0.35 * Math.sin((Math.PI * t) / 0.32)) + 40 * Math.sin(t * 160), (t) => a * cloche01(t, 0.32, 0.8), "scie");
    passeBas(o, () => 3800);
    ajouter(b, o, t0);
  }
  passeHaut(b, 700);
  return fondu(espace(b, 0.6, 1.0, 0.86, 0.5, 1.7), 0.01, 0.2);
}
/** La clameur étouffée du quai (souffles formantiques, aucun mot, aucune voix) ; 2,2 s. */
function clameur() {
  const dur = 2.2;
  const b = buf(dur);
  const r = rng(36301);
  for (let k = 0; k < 16; k++) {
    const d = 0.5 + 0.6 * r();
    const f = 420 + 480 * r();
    ajouter(b, bande(d, 36310 + k, (t) => f * (1 + 0.5 * cloche01(t, d)), 5, (t) => 0.5 * cloche01(t, d, 0.8)), r() * 1.0);
    ajouter(b, osc(d, (t) => (f / 2.6) * (1 + 0.3 * cloche01(t, d)), (t) => 0.07 * cloche01(t, d), "scie"), r() * 0.9);
  }
  passeBas(b, () => 1500);
  return fondu(espace(b, 0.45, 0.8), 0.02, 0.2);
}
/** Le chiffon qui crisse sur le verre ; 1,2 s. */
function chiffon() {
  const b = buf(1.2);
  for (let k = 0; k < 3; k++) {
    ajouter(b, bande(0.34, 36401 + k, (t) => 2300 + 900 * Math.sin((Math.PI * t) / 0.34), 2.5, (t) => 0.4 * cloche01(t, 0.34)), k * 0.38);
    ajouter(b, osc(0.2, (t) => 1500 + 260 * Math.sin(t * 16), (t) => 0.035 * cloche01(t, 0.2)), k * 0.38 + 0.08);
  }
  return fondu(b);
}
/** Les feuilles du calendrier qui s'envolent, une à une ; 1,2 s. */
function feuilles() {
  const b = buf(1.25);
  for (let k = 0; k < 11; k++) ajouter(b, bruit(0.09, 36501 + k, (t) => 2200 + 14000 * t, (t) => (0.3 + 0.03 * k) * cloche01(t, 0.09)), k * 0.098);
  passeHaut(b, 500);
  return fondu(b);
}
/** La porte du phare : loquet, bois lourd ; 1 s. */
function porte() {
  const b = buf(1.0);
  ajouter(b, bruit(0.03, 36601, () => 2300, (t) => 0.6 * expo(t, 0.007)), 0);
  ajouter(b, osc(0.45, (t) => 210 - 60 * t + 6 * Math.sin(t * 40), (t) => 0.13 * cloche01(t, 0.45), "scie"), 0.05);
  ajouter(b, osc(0.25, () => 74, (t) => 0.8 * expo(t, 0.06)), 0.42);
  ajouter(b, bruit(0.05, 36602, () => 900, (t) => 0.6 * expo(t, 0.014)), 0.42);
  return fondu(espace(b, 0.35, 0.7));
}
/** Souffle de transition ; 1,2 s. */
function whoosh() {
  const dur = 1.2;
  return fondu(espace(bande(dur, 36701, (t) => 400 + 1900 * Math.sin((Math.PI * t) / dur), 0.9, (t) => 0.5 * cloche01(t, dur, 2)), 0.3, 0.5, 0.8), 0.01, 0.2);
}
/** Les bonnets lancés : petits souffles d'étoffe qui montent ; 0,9 s. */
function bonnets() {
  const b = buf(0.9);
  for (let k = 0; k < 4; k++) ajouter(b, bande(0.36, 36801 + k, (t) => 500 + 2200 * t, 1, (t) => 0.4 * cloche01(t, 0.36, 1.5)), k * 0.07);
  return fondu(b, 0.01, 0.1);
}
/** Les étoiles qui surgissent : scintillement très doux ; 2,2 s. */
function etoiles() {
  const b = buf(2.2);
  const r = rng(36901);
  for (let k = 0; k < 11; k++) ajouter(b, cloche(mf([79, 84, 86, 88, 91, 96][Math.floor(r() * 6)]), 1.2, PARTIELS_CHAUDE, 0.5, { frappe: 0.03, brillance: 5200 }), 0.1 * k + 0.08 * r(), 0.12);
  return fondu(espace(b, 0.6, 1.0, 0.88), 0.01, 0.3);
}
/** Un ciré qui se retourne, une étreinte : froissement ; 0,6 s. */
function cire() {
  const b = buf(0.6);
  for (let k = 0; k < 4; k++) ajouter(b, bruit(0.12, 37001 + k, () => 2600 + 400 * k, (t) => 0.4 * cloche01(t, 0.12) * (0.6 + 0.4 * Math.sin(t * 300))), k * 0.09);
  passeHaut(b, 500);
  return fondu(b);
}

export function genererPhare(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("mer", mer());
  w("vent-large", ventLarge());
  w("mecanisme", mecanisme());
  w("pluie", pluie());
  w("extinction", extinction());
  w("rallumage", rallumage());
  w("levier", levier());
  w("horloge", horloge());
  for (let k = 0; k < 3; k++) {
    w(`eclair-${k + 1}`, eclair(k, false));
    w(`reponse-${k + 1}`, eclair(k, true));
  }
  w("inspire", inspire());
  w("soupir", soupir());
  w("pas-pierre-a", pasPierre(0));
  w("pas-pierre-b", pasPierre(1));
  w("pas-metal-a", pasMetal(0));
  w("pas-metal-b", pasMetal(1));
  w("tiroir-ouvre", tiroir(true));
  w("tiroir-ferme", tiroir(false));
  w("lampe-tombe", lampeTombe());
  w("camion", camion());
  w("corne", corne());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("mouettes", mouettes());
  w("clameur", clameur());
  w("chiffon", chiffon());
  w("feuilles", feuilles());
  w("porte", porte());
  w("whoosh", whoosh());
  w("bonnets", bonnets());
  w("etoiles", etoiles());
  w("cire", cire());
}
