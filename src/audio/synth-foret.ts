/**
 * Bruitages du conte « Dans cette forêt, il est interdit de parler à voix haute » (foret) : 100 % synthétisés (déterministes, aucun
 * échantillon externe, AUCUNE voix humaine). Générés par `npx tsx scripts/gen-sfx-foret.ts` dans video/public/sfx/foret/ (crête ≈ −3 dBFS).
 * Ambiances en boucle : le vent dans les feuilles, les oiseaux (gazouillis synthétiques), les insectes du jour, le ruisseau, les grillons
 * de la nuit, la bruine.
 * Ponctuels : les pas sur les feuilles (deux variantes), la course, une branche qui craque, le froissement des feuilles, les arbres qui
 * grincent en se penchant, les ONDES de l'écorce (scintillement doré, signature), le chuchotement (souffle en syllabes, sans mots), le
 * petit souffle d'un éternuement (stylisé, sans voix), la porte de bois, la chaise à bascule, la bombe de peinture (bille + pschitt), le
 * toc creux contre le tronc, la tronçonneuse (ralenti puis arrêt), le camion, la chouette, le déclic de la lampe, le cœur, la montée, le
 * STING (accord chaud et cloche), le carillon du passé, le souffle de transition.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, ecrireSfx, nappe, mf, vent as ventNum } from "./synth-numbers";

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
/** Réverbération de sous-bois (douce, assez courte). */
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.8, damp = 0.5, taille = 1.0) => {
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
/** Un gazouillis (oiseau) : glissando rapide, quelques notes. */
function gazouillis(seed: number, a: number) {
  const r = rng(seed);
  const n = 3 + Math.floor(r() * 5);
  const f0 = 2600 + 1800 * r();
  const b = buf(0.12 * n + 0.2);
  for (let k = 0; k < n; k++) {
    const d = 0.05 + 0.06 * r();
    const fa = f0 * (0.85 + 0.3 * r());
    const fb = fa * (0.7 + 0.6 * r());
    ajouter(b, osc(d, (t) => fa + (fb - fa) * (t / d) + 120 * Math.sin(t * 260), (t) => a * Math.sin((Math.PI * t) / d) ** 0.8), k * (d + 0.03 + 0.04 * r()));
  }
  return b;
}
/** Froissement de feuilles (bruit aigu granuleux). */
function froisse(dur: number, seed: number, a: number) {
  const b = aigu(dur, seed, (t) => a * Math.sin((Math.PI * t) / dur) ** 0.8);
  const r = rng(seed + 7);
  for (let k = 0; k < Math.round(dur * 40); k++) ajouter(b, bruit(0.012, seed + 20 + k, () => 2500 + 2500 * r(), (t) => a * 0.6 * r() * expo(t, 0.004)), r() * dur * 0.95);
  passeHaut(b, 700);
  return b;
}
/** Grincement de bois : scie filtrée, hauteur qui glisse. */
function grinceBois(dur: number, f0: number, f1: number, a: number, seed: number) {
  const g = osc(dur, (t) => f0 + (f1 - f0) * lisse(t / dur) + 4 * Math.sin(t * 29), (t) => a * Math.sin((Math.PI * t) / dur) ** 1.2 * (0.7 + 0.3 * Math.sin(t * 61)), "scie");
  ajouter(g, bande(dur, seed, (t) => f0 * 4 + 150 * Math.sin(t * 9), 3, (t) => a * 0.35 * Math.sin((Math.PI * t) / dur)), 0);
  passeBas(g, () => 1500);
  return g;
}

// ================================================================== Ambiances en boucle
/** Le vent dans les feuilles : souffle large et froissement continu ; 8 s. */
function ventFeuilles() {
  const dur = 8.4;
  const b = ventNum(dur, 98001, 520);
  const f = aigu(dur, 98002, (t) => 0.16 * (0.6 + 0.4 * Math.sin(t * 0.7 + 1)) * (0.7 + 0.3 * Math.sin(t * 2.3)));
  passeHaut(f, 1200);
  ajouter(b, f, 0);
  return boucle(b, 0.4);
}
/** Les oiseaux de la forêt (matin) : gazouillis épars, un appel lointain répété ; 10 s. */
function oiseaux() {
  const dur = 10.4;
  const b = buf(dur);
  const r = rng(98101);
  for (let k = 0; k < 16; k++) {
    const g = gazouillis(98110 + k, 0.12 + 0.12 * r());
    if (r() < 0.5) passeBas(g, () => 3800);
    ajouter(b, g, r() * (dur - 1.2));
  }
  // le coucou lointain (deux notes)
  for (let k = 0; k < 2; k++) {
    const t0 = 1.5 + k * 4.6;
    ajouter(b, osc(0.22, () => 680, (t) => 0.1 * Math.sin((Math.PI * t) / 0.22)), t0);
    ajouter(b, osc(0.3, () => 560, (t) => 0.1 * Math.sin((Math.PI * t) / 0.3)), t0 + 0.3);
  }
  return boucle(humide(b, 0.3, 0.4, 0.82, 0.55, 1.6).subarray(0, b.length).slice(), 0.4);
}
/** Les insectes du jour : bourdonnement léger qui passe, stridulations ; 8 s. */
function insectes() {
  const dur = 8.4;
  const b = buf(dur);
  ajouter(b, osc(dur, (t) => 210 + 25 * Math.sin(t * 1.1), (t) => 0.06 * Math.max(0, Math.sin(t * 0.55)) ** 2, "scie"), 0);
  ajouter(b, bande(dur, 98201, () => 5200, 6, (t) => 0.05 * (0.5 + 0.5 * Math.sin(TAU * 13 * t)) * (0.6 + 0.4 * Math.sin(t * 0.8))), 0);
  passeBas(b, () => 6500);
  return boucle(b, 0.4);
}
/** Le ruisseau : glouglous, chuintement clair ; 8 s. */
function ruisseau() {
  const dur = 8.4;
  const b = bruit(dur, 98301, (t) => 1400 + 400 * Math.sin(t * 0.9), () => 0.18);
  passeHaut(b, 300);
  const r = rng(98302);
  for (let k = 0; k < 90; k++) {
    const d = 0.03 + 0.05 * r();
    const f = 500 + 900 * r();
    ajouter(b, osc(d, (t) => f * (1 + 2.2 * (t / d)), (t) => (0.08 + 0.08 * r()) * Math.sin((Math.PI * t) / d)), r() * (dur - 0.1));
  }
  return boucle(b, 0.4);
}
/** Les grillons de la nuit : stridulations rythmées, deux voix ; 8 s. */
function grillons() {
  const dur = 8.4;
  const b = buf(dur);
  for (const [f, rate, ph, a] of [[4300, 3.1, 0, 0.12], [4700, 2.6, 1.3, 0.09], [3900, 3.5, 2.1, 0.06]] as Array<[number, number, number, number]>)
    ajouter(b, osc(dur, () => f, (t) => a * Math.max(0, Math.sin(TAU * rate * t + ph)) ** 4 * (0.5 + 0.5 * Math.sin(TAU * 31 * t)) ** 2), 0);
  ajouter(b, ventNum(dur, 98401, 300).map((x) => x * 0.25), 0);
  return boucle(b, 0.4);
}
/** La bruine : crépitement fin et régulier sur les feuilles ; 8 s. */
function pluie() {
  const dur = 8.4;
  const b = aigu(dur, 98501, () => 0.2);
  passeHaut(b, 900);
  const r = rng(98502);
  for (let k = 0; k < 400; k++) ajouter(b, bruit(0.01, 98510 + (k % 40), () => 3000 + 3000 * r(), (t) => (0.08 + 0.1 * r()) * expo(t, 0.003)), r() * (dur - 0.02));
  ajouter(b, bruit(dur, 98503, () => 500, () => 0.06), 0);
  return boucle(b, 0.4);
}

// ================================================================== Ponctuels
/** Pas sur les feuilles et la terre : talon sourd, froissement. */
function pas(v: number) {
  const b = buf(0.42);
  ajouter(b, bande(0.3, 98601 + v, () => 260 + 60 * v, 1.2, (t) => 0.7 * expo(t, 0.04) * att(t, 0.003)), 0);
  ajouter(b, froisse(0.3, 98610 + v * 3, 0.35), 0.02);
  return fondu(b);
}
/** La course (pas rapides sur les feuilles, souffle court) ; 2,4 s. */
function course() {
  const dur = 2.4;
  const b = buf(dur);
  for (let k = 0; k < 9; k++) ajouter(b, pas(k % 2), 0.05 + k * 0.25, 0.8);
  for (let k = 0; k < 4; k++) ajouter(b, bande(0.28, 98701 + k, () => 1100, 1.2, (t) => 0.14 * Math.sin((Math.PI * t) / 0.28)), 0.1 + k * 0.55);
  return fondu(b);
}
/** Une branche qui craque sous le pied. */
function branche() {
  const b = buf(0.6);
  const r = rng(98801);
  for (let k = 0; k < 5; k++) ajouter(b, bruit(0.02 + 0.03 * r(), 98810 + k, () => 1800 + 1500 * r(), (t) => (0.7 - 0.1 * k) * expo(t, 0.008)), k * 0.025 + 0.01 * r());
  ajouter(b, osc(0.12, (t) => 180 - 60 * t, (t) => 0.4 * expo(t, 0.03)), 0);
  return fondu(humide(b, 0.25, 0.3, 0.7));
}
/** Les feuilles froissées (un coup de vent, un personnage qui passe). */
function feuilles() {
  return fondu(froisse(1.2, 98901, 0.5), 0.02, 0.2);
}
/** Les arbres qui grincent en se penchant (S1) : craquements longs, graves ; 2,6 s. */
function grince() {
  const b = buf(2.6);
  ajouter(b, grinceBois(1.6, 75, 58, 0.45, 99001), 0);
  ajouter(b, grinceBois(1.2, 110, 90, 0.3, 99002), 0.7);
  ajouter(b, froisse(2.2, 99003, 0.25), 0.2);
  return fondu(humide(b, 0.4, 0.6, 0.8));
}
/** Les ONDES de l'écorce (signature) : scintillement doré, cristallin, qui s'élargit ; 2,6 s. */
function ondes() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(99101);
  const notes = [mf(76), mf(79), mf(83), mf(86), mf(88), mf(91)];
  for (let k = 0; k < 14; k++) {
    const f = notes[Math.floor(r() * notes.length)];
    ajouter(b, osc(1.2, (t) => f * (1 + 0.002 * Math.sin(t * 30)), (t) => 0.08 * expo(t, 0.35) * att(t, 0.004)), 0.05 + k * 0.12 + 0.05 * r());
  }
  ajouter(b, nappe([mf(64), mf(71), mf(76)], 1.6, { att: 0.3, rel: 0.8, coupe: 2400, voix: 3, detune: 6, vol: 0.18, graine: 99102 }), 0);
  ajouter(b, bande(dur, 99103, (t) => 3000 + 2000 * (t / dur), 1.0, (t) => 0.05 * Math.sin((Math.PI * t) / dur)), 0);
  return fondu(humide(b, 0.55, 1.0, 0.86, 0.4, 1.5), 0.01, 0.4);
}
/** Le chuchotement : souffles en syllabes (bruit filtré modulé), sans mots ; 1,8 s. */
function chuchote() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(99201);
  let t0 = 0.05;
  for (let k = 0; k < 7; k++) {
    const d = 0.1 + 0.12 * r();
    const c = 1600 + 2200 * r();
    ajouter(b, bande(d, 99210 + k, () => c, 1.6, (t) => (0.3 + 0.2 * r()) * Math.sin((Math.PI * t) / d) ** 1.5), t0);
    if (r() < 0.5) ajouter(b, bande(0.06, 99230 + k, () => 6000, 2, (t) => 0.25 * Math.sin((Math.PI * t) / 0.06)), t0 + d);
    t0 += d + 0.04 + 0.08 * r();
  }
  passeHaut(b, 600);
  return fondu(humide(b, 0.2, 0.3, 0.7));
}
/** Le petit souffle d'un éternuement (stylisé : aspiration, « tchh » de bruit) — aucune voix. */
function atchoum() {
  const b = buf(1.0);
  ajouter(b, bande(0.35, 99301, (t) => 800 + 1200 * t, 1.0, (t) => 0.2 * (t / 0.35) ** 2), 0);
  ajouter(b, bruit(0.32, 99302, (t) => 4000 * expo(t, 0.15) + 1500, (t) => 0.8 * att(t, 0.006) * expo(t, 0.09)), 0.38);
  return fondu(humide(b, 0.35, 0.5, 0.75));
}
/** La porte de bois : loquet, grincement court. */
function porte() {
  const b = buf(1.3);
  ajouter(b, bruit(0.04, 99401, () => 2500, (t) => 0.6 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.1, () => 700, (t) => 0.2 * expo(t, 0.02)), 0.01);
  ajouter(b, grinceBois(0.7, 220, 160, 0.3, 99402), 0.12);
  ajouter(b, osc(0.2, (t) => 90 - 30 * t, (t) => 0.5 * expo(t, 0.05) * att(t, 0.003)), 0.95);
  return fondu(humide(b, 0.3, 0.4, 0.75));
}
/** La chaise à bascule : deux grincements doux (aller-retour) ; 2,2 s. */
function bascule() {
  const b = buf(2.2);
  ajouter(b, grinceBois(0.5, 300, 240, 0.25, 99501), 0.05);
  ajouter(b, grinceBois(0.45, 260, 320, 0.2, 99502), 1.1);
  return fondu(humide(b, 0.25, 0.3, 0.7));
}
/** La bombe de peinture : la bille qui cliquette, puis le « pschitt » ; 2,4 s. */
function bombe() {
  const b = buf(2.4);
  for (let k = 0; k < 6; k++) ajouter(b, osc(0.03, () => 2900 + 300 * (k % 2), (t) => 0.3 * expo(t, 0.006)), k * 0.09);
  ajouter(b, bruit(1.6, 99601, () => 7000, (t) => 0.55 * att(t, 0.04) * lisse((1.6 - t) / 0.2) * (0.85 + 0.15 * Math.sin(t * 40))), 0.7);
  passeHaut(b, 1500);
  return fondu(b);
}
/** Le toc CREUX contre le tronc : trois coups, résonance grave de cavité ; 1,8 s. */
function toc() {
  const b = buf(1.8);
  for (let k = 0; k < 3; k++) {
    ajouter(b, bruit(0.03, 99701 + k, () => 1200, (t) => 0.5 * expo(t, 0.006)), k * 0.24);
    ajouter(b, osc(0.6, () => 118, (t) => 0.55 * expo(t, 0.16) * att(t, 0.002)), k * 0.24);
    ajouter(b, osc(0.5, () => 236, (t) => 0.2 * expo(t, 0.1) * att(t, 0.002)), k * 0.24);
  }
  return fondu(humide(b, 0.45, 0.5, 0.85, 0.6, 0.8));
}
/** La tronçonneuse : démarre, tourne au ralenti, accélère, puis s'arrête ; 3,2 s. */
function tronconneuse() {
  const dur = 3.2;
  const f = (t: number) => (t < 0.3 ? 30 + 80 * (t / 0.3) : t < 1.6 ? 45 + 3 * Math.sin(t * 20) : t < 2.3 ? 45 + 80 * lisse((t - 1.6) / 0.3) : 125 * Math.max(0, 1 - (t - 2.3) / 0.9));
  const b = osc(dur, f, (t) => 0.35 * att(t, 0.05) * lisse((dur - t) / 0.6), "carre");
  ajouter(b, osc(dur, (t) => f(t) * 2.01, (t) => 0.15 * lisse((dur - t) / 0.6), "scie"), 0);
  ajouter(b, bruit(dur, 99801, (t) => 600 + 4 * f(t), (t) => 0.25 * lisse((dur - t) / 0.6)), 0);
  passeBas(b, () => 2400);
  return fondu(humide(b, 0.25, 0.4, 0.75), 0.005, 0.1);
}
/** Le camion forestier : moteur diesel qui démarre et ronronne ; 3 s. */
function camion() {
  const dur = 3.0;
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const fc = 9 + 3 * lisse(t / 0.6);
    const coup = Math.max(0, Math.sin(TAU * fc * t)) ** 6;
    b[i] = (0.3 * Math.sin(TAU * 42 * t) * (0.6 + 0.4 * coup) + 0.12 * Math.sin(TAU * 84 * t)) * att(t, 0.2) * lisse((dur - t) / 0.8);
  }
  ajouter(b, bruit(dur, 99901, () => 160, (t) => 0.5 * att(t, 0.2) * lisse((dur - t) / 0.8)), 0);
  passeBas(b, () => 800);
  return fondu(b, 0.01, 0.2);
}
/** La chouette : « hou… hou-hou » (sinus glissés), lointaine ; 2,4 s. */
function chouette() {
  const b = buf(2.4);
  const hou = (d: number) => osc(d, (t) => 380 + 40 * Math.sin((Math.PI * t) / d) - 30 * (t / d), (t) => 0.4 * Math.sin((Math.PI * t) / d) ** 1.4);
  ajouter(b, hou(0.55), 0);
  ajouter(b, hou(0.25), 0.95);
  ajouter(b, hou(0.5), 1.3);
  passeBas(b, () => 1200);
  return fondu(humide(b, 0.55, 1.0, 0.85, 0.5, 1.8));
}
/** Le déclic de la lampe torche. */
function lampe() {
  const b = buf(0.25);
  ajouter(b, bruit(0.015, 100001, () => 4000, (t) => 0.8 * expo(t, 0.003)), 0);
  ajouter(b, bruit(0.015, 100002, () => 3000, (t) => 0.5 * expo(t, 0.003)), 0.05);
  return fondu(b);
}
/** Battement de cœur (double, sourd). */
function coeur() {
  const b = buf(0.9);
  ajouter(b, osc(0.18, (t) => 58 - 18 * t, (t) => 0.9 * expo(t, 0.05) * att(t, 0.004)), 0);
  ajouter(b, osc(0.16, (t) => 52 - 14 * t, (t) => 0.6 * expo(t, 0.045) * att(t, 0.004)), 0.22);
  passeBas(b, () => 300);
  return fondu(b);
}
/** Montée de tension (bruit filtré qui monte, grave qui gonfle) ; 2,6 s. */
function montee() {
  const dur = 2.6;
  const b = bande(dur, 100101, (t) => 240 * Math.pow(10, t / dur), 1.2, (t) => 0.45 * (t / dur) ** 1.8);
  ajouter(b, osc(dur, (t) => 55 * Math.pow(1.5, t / dur), (t) => 0.35 * (t / dur) ** 1.5), 0);
  return fondu(b, 0.05, 0.03);
}
/** STING (« Elle s'appelle Margot ») : aspiration, coup grave, cloche de bronze, accord chaud suspendu ; 4,6 s. */
function sting() {
  const dur = 4.6;
  const b = buf(dur);
  ajouter(b, bande(0.4, 100201, (t) => 300 + 2600 * t, 0.9, (t) => 0.28 * (t / 0.4) ** 2), 0);
  ajouter(b, osc(1.6, (t) => 46 - 8 * t, (t) => 0.85 * expo(t, 0.5) * att(t, 0.004)), 0.4);
  ajouter(b, cloche(mf(57), 3.6, PARTIELS_BRONZE, 1.6, { frappe: 0.5 }), 0.4, 0.32);
  ajouter(b, cloche(mf(64), 3.2, PARTIELS_BRONZE, 1.3, { frappe: 0.3 }), 0.43, 0.16);
  ajouter(b, nappe([mf(57), mf(61), mf(64), mf(69)], 3.4, { att: 0.25, rel: 1.6, coupe: 1900, voix: 3, detune: 5, vol: 0.38, graine: 100202 }), 0.45, 0.6);
  return fondu(humide(b, 0.5, 1.4, 0.9));
}
/** Le carillon du passé (petites clochettes de vent, douces) ; 2,6 s. */
function carillon() {
  const b = buf(2.6);
  const r = rng(100301);
  const n = [mf(79), mf(83), mf(86), mf(88), mf(91)];
  for (let k = 0; k < 7; k++) ajouter(b, cloche(n[Math.floor(r() * n.length)], 1.8, PARTIELS_BRONZE, 0.6, { frappe: 0.15, brillance: 5000 }), 0.05 + k * 0.22 + 0.08 * r(), 0.12);
  return fondu(humide(b, 0.5, 0.8, 0.85, 0.45, 1.4));
}
/** Souffle de transition (vers le passé, retour au présent) ; 1,4 s. */
function whoosh() {
  const dur = 1.4;
  const b = bande(dur, 100401, (t) => 400 + 1800 * Math.sin((Math.PI * t) / dur), 0.9, (t) => 0.5 * Math.sin((Math.PI * t) / dur) ** 2);
  return fondu(humide(b, 0.3, 0.5, 0.8), 0.01, 0.2);
}

export function genererForet(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("vent-feuilles", ventFeuilles());
  w("oiseaux", oiseaux());
  w("insectes", insectes());
  w("ruisseau", ruisseau());
  w("grillons", grillons());
  w("pluie", pluie());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("course", course());
  w("branche", branche());
  w("feuilles", feuilles());
  w("grince", grince());
  w("ondes", ondes());
  w("chuchote", chuchote());
  w("atchoum", atchoum());
  w("porte", porte());
  w("bascule", bascule());
  w("bombe", bombe());
  w("toc", toc());
  w("tronconneuse", tronconneuse());
  w("camion", camion());
  w("chouette", chouette());
  w("lampe", lampe());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("carillon", carillon());
  w("whoosh", whoosh());
}
