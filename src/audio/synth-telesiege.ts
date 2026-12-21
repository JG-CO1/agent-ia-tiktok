/**
 * Bruitages du conte « Dans cette station, si tu réponds à la voix du télésiège n°9, il s'arrête en plein ciel » (telesiege) : 100 %
 * synthétisés (déterministes, aucun échantillon externe, AUCUNE voix humaine). Générés par `npx tsx scripts/gen-sfx-telesiege.ts` dans
 * video/public/sfx/telesiege/ (crête ≈ −3 dBFS).
 * Ambiances en boucle : le vent de montagne (souffle large, sifflement dans les câbles), la machinerie du télésiège (ronron du moteur,
 * roulement du câble), la nuit au village (souffle doux, rumeur lointaine).
 * Ponctuels : le « clac-clac » des pinces aux pylônes, le grincement du câble, le grincement du siège qui se balance, le FREIN d'urgence,
 * le redémarrage du moteur, la rafale, les pas dans la neige (deux variantes), les skis au loin, l'avalanche, le GRÉSILLEMENT du
 * haut-parleur, le murmure du haut-parleur (souffle filtré en syllabes, sans mots), le déclic du micro, le carillon d'annonce de la gare,
 * l'autocollant qu'on décolle et qu'on plaque, la barre de sécurité, la porte de la cabane, le radiateur, le cœur, la montée de tension,
 * le STING (accord chaud et cloche), le souffle de transition, la cloche douce du village.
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
/** Réverbération de montagne (large, claire). */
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
/** Grincement métallique : scie filtrée, hauteur qui glisse, léger frottement. */
function grinceMetal(dur: number, f0: number, f1: number, a: number, seed: number) {
  const g = osc(dur, (t) => f0 + (f1 - f0) * lisse(t / dur) + 6 * Math.sin(t * 37), (t) => a * Math.sin((Math.PI * t) / dur) ** 1.3 * (0.65 + 0.35 * Math.sin(t * 83)), "scie");
  ajouter(g, bande(dur, seed, (t) => f0 * 6 + 300 * Math.sin(t * 11), 4, (t) => a * 0.3 * Math.sin((Math.PI * t) / dur)), 0);
  passeBas(g, () => 2600);
  return g;
}
/** Crunch de neige : grains serrés, aigus amortis. */
function crunch(dur: number, seed: number, a: number) {
  const b = buf(dur);
  const r = rng(seed);
  for (let k = 0; k < Math.round(dur * 160); k++) ajouter(b, bruit(0.008, seed + 10 + (k % 30), () => 1800 + 2600 * r(), (t) => a * (0.4 + 0.6 * r()) * expo(t, 0.003)), r() * dur * Math.sin(r() * 1.5));
  ajouter(b, bande(dur, seed + 1, () => 420, 1.2, (t) => a * 0.6 * expo(t, 0.05) * att(t, 0.004)), 0);
  passeBas(b, () => 5200);
  return b;
}

// ================================================================== Ambiances en boucle
/** Le vent de montagne : souffle large qui enfle, sifflement fin dans les câbles ; 9 s. */
function ventMontagne() {
  const dur = 9.4;
  const b = ventNum(dur, 32001, 380);
  ajouter(b, ventNum(dur, 32002, 900).map((x, i) => x * 0.45 * (0.5 + 0.5 * Math.sin((i / SR) * 0.7))), 0);
  ajouter(b, osc(dur, (t) => 820 + 60 * Math.sin(t * 0.5), (t) => 0.025 * (0.5 + 0.5 * Math.sin(t * 0.9 + 1)) ** 2), 0);
  return boucle(b, 0.5);
}
/** La machinerie du télésiège : moteur électrique (ronron grave), roulement du câble sur les poulies, cliquetis réguliers ; 8 s. */
function machinerie() {
  const dur = 8.4;
  const b = buf(dur);
  ajouter(b, osc(dur, () => 50, () => 0.22), 0);
  ajouter(b, osc(dur, () => 100.4, () => 0.12), 0);
  ajouter(b, osc(dur, () => 151, (t) => 0.05 * (0.7 + 0.3 * Math.sin(t * 3))), 0);
  ajouter(b, bruit(dur, 32101, () => 260, (t) => 0.3 * (0.8 + 0.2 * Math.sin(TAU * 1.4 * t))), 0);
  for (let k = 0; k < 16; k++) ajouter(b, bruit(0.02, 32110 + (k % 4), () => 2400, (t) => 0.12 * expo(t, 0.006)), 0.2 + k * 0.5);
  passeBas(b, () => 3000);
  return boucle(b, 0.4);
}
/** La nuit au village : souffle doux, rumeur lointaine, quelques tintements ; 9 s. */
function nuit() {
  const dur = 9.4;
  const b = ventNum(dur, 32201, 300).map((x) => x * 0.55);
  ajouter(b, bruit(dur, 32202, () => 180, () => 0.08), 0);
  const r = rng(32203);
  for (let k = 0; k < 4; k++) ajouter(b, cloche(mf(84 + Math.floor(r() * 5)), 1.8, PARTIELS_BRONZE, 0.5, { frappe: 0.1, brillance: 4000 }), 1 + k * 2.1 + r(), 0.03);
  return boucle(b, 0.5);
}

// ================================================================== Ponctuels
/** Le « clac-clac » de la pince qui passe sur les galets d'un pylône. */
function clac() {
  const b = buf(1.0);
  for (let k = 0; k < 4; k++) {
    ajouter(b, bruit(0.03, 32301 + k, () => 2000, (t) => 0.55 * expo(t, 0.008)), k * 0.09);
    ajouter(b, osc(0.12, () => 320 - 30 * k, (t) => 0.3 * expo(t, 0.03) * att(t, 0.001)), k * 0.09);
  }
  return fondu(espace(b, 0.3, 0.4));
}
/** Le câble qui grince (tension, long gémissement métallique) ; 2,2 s. */
function grinceCable() {
  const b = buf(2.2);
  ajouter(b, grinceMetal(1.6, 190, 150, 0.4, 32401), 0);
  ajouter(b, grinceMetal(1.0, 260, 300, 0.22, 32402), 0.9);
  return fondu(espace(b, 0.4, 0.7));
}
/** Le siège qui se balance (articulations qui grincent, aller-retour) ; 2,4 s. */
function grinceSiege() {
  const b = buf(2.4);
  ajouter(b, grinceMetal(0.6, 420, 340, 0.3, 32501), 0.05);
  ajouter(b, grinceMetal(0.55, 360, 440, 0.25, 32502), 1.1);
  ajouter(b, grinceMetal(0.4, 400, 360, 0.15, 32503), 1.9);
  return fondu(espace(b, 0.3, 0.5));
}
/** Le FREIN d'urgence : claquement sec, crissement métallique, choc sourd du câble qui rebondit ; 2,6 s. */
function frein() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bruit(0.06, 32601, () => 3000, (t) => 0.9 * expo(t, 0.012)), 0);
  ajouter(b, osc(0.5, (t) => 70 - 30 * t, (t) => 0.8 * expo(t, 0.12) * att(t, 0.002)), 0);
  ajouter(b, grinceMetal(0.9, 900, 520, 0.3, 32602), 0.03);
  ajouter(b, osc(1.8, () => 38, (t) => 0.35 * expo(t, 0.5) * Math.abs(Math.sin(TAU * 1.6 * t))), 0.2);
  for (let k = 0; k < 5; k++) ajouter(b, bruit(0.02, 32610 + k, () => 2800, (t) => 0.25 * expo(t, 0.006)), 0.35 + k * 0.07);
  return fondu(espace(b, 0.45, 1.0, 0.86));
}
/** Le moteur qui redémarre (montée en régime, cliquetis) ; 2,4 s. */
function redemarrage() {
  const dur = 2.4;
  const f = (t: number) => 18 + 32 * lisse(t / 1.6);
  const b = osc(dur, f, (t) => 0.4 * att(t, 0.4) * lisse((dur - t) / 0.4));
  ajouter(b, osc(dur, (t) => f(t) * 2, (t) => 0.18 * att(t, 0.4) * lisse((dur - t) / 0.4)), 0);
  ajouter(b, bruit(dur, 32701, (t) => 150 + 3 * f(t), (t) => 0.3 * att(t, 0.6) * lisse((dur - t) / 0.4)), 0);
  ajouter(b, bruit(0.05, 32702, () => 2500, (t) => 0.5 * expo(t, 0.01)), 0);
  passeBas(b, () => 2400);
  return fondu(b, 0.005, 0.1);
}
/** Une rafale de vent (souffle qui enfle et retombe) ; 2,6 s. */
function rafale() {
  const dur = 2.6;
  const b = bande(dur, 32801, (t) => 500 + 900 * Math.sin((Math.PI * t) / dur), 0.7, (t) => 0.7 * Math.sin((Math.PI * t) / dur) ** 2);
  ajouter(b, osc(dur, (t) => 700 + 300 * Math.sin((Math.PI * t) / dur), (t) => 0.04 * Math.sin((Math.PI * t) / dur) ** 3), 0);
  return fondu(b, 0.02, 0.2);
}
/** Pas dans la neige tassée. */
function pas(v: number) {
  return fondu(crunch(0.32, 32901 + v * 31, 0.7));
}
/** Les skis au loin (chuintement qui passe, deux virages) ; 2,2 s. */
function glisse() {
  const dur = 2.2;
  const b = bande(dur, 33001, (t) => 2600 + 800 * Math.sin(t * 3), 1.4, (t) => 0.35 * Math.sin((Math.PI * t) / dur) * (0.6 + 0.4 * Math.abs(Math.sin(t * 2.8))));
  passeHaut(b, 900);
  return fondu(espace(b, 0.3, 0.5), 0.05, 0.3);
}
/** L'AVALANCHE : grondement grave qui enfle, craquement initial, souffle ; 3,6 s. */
function avalanche() {
  const dur = 3.6;
  const b = buf(dur);
  ajouter(b, bruit(0.1, 33101, () => 2500, (t) => 0.5 * expo(t, 0.02)), 0);
  ajouter(b, osc(0.4, (t) => 110 - 60 * t, (t) => 0.5 * expo(t, 0.1)), 0);
  ajouter(b, bruit(dur, 33102, (t) => 120 + 200 * Math.sin((Math.PI * t) / dur), (t) => 0.9 * Math.sin((Math.PI * Math.min(1, t / 2.8)) / 1) ** 0.7 * lisse((dur - t) / 0.8)), 0.15);
  ajouter(b, osc(dur, (t) => 34 + 6 * Math.sin(t * 2), (t) => 0.4 * att(t, 1.0) * lisse((dur - t) / 0.8)), 0);
  ajouter(b, bande(dur, 33103, () => 900, 0.8, (t) => 0.25 * att(t, 1.2) * lisse((dur - t) / 1)), 0);
  passeBas(b, () => 1800);
  return fondu(espace(b, 0.5, 1.2, 0.88), 0.005, 0.4);
}
/** Le GRÉSILLEMENT du haut-parleur (avant que la voix parle) ; 0,5 s. */
function gresille() {
  const dur = 0.5;
  const b = buf(dur);
  const r = rng(33201);
  for (let k = 0; k < 60; k++) ajouter(b, bruit(0.006, 33210 + (k % 20), () => 3500 + 2000 * r(), (t) => (0.3 + 0.5 * r()) * expo(t, 0.002)), r() * dur * 0.9);
  ajouter(b, bande(dur, 33202, () => 2200, 2, (t) => 0.25 * Math.sin((Math.PI * t) / dur)), 0);
  ajouter(b, osc(dur, () => 60, (t) => 0.08 * Math.sin((Math.PI * t) / dur)), 0);
  passeHaut(b, 400);
  return fondu(b);
}
/** Le murmure du haut-parleur (voix lointaine, inintelligible : souffle filtré en syllabes, AUCUNE voix) ; 1,8 s. */
function murmureHp() {
  const dur = 1.8;
  const b = buf(dur);
  const r = rng(33301);
  let t0 = 0.05;
  for (let k = 0; k < 8; k++) {
    const d = 0.09 + 0.1 * r();
    const c = 700 + 900 * r();
    ajouter(b, bande(d, 33310 + k, () => c, 3, (t) => (0.35 + 0.2 * r()) * Math.sin((Math.PI * t) / d) ** 1.4), t0);
    t0 += d + 0.03 + 0.06 * r();
  }
  ajouter(b, aigu(dur, 33302, () => 0.03), 0);
  passeHaut(b, 450);
  passeBas(b, () => 3000);
  return fondu(b, 0.01, 0.1);
}
/** Le déclic du micro (bouton enfoncé, petit « pop »). */
function declic() {
  const b = buf(0.35);
  ajouter(b, bruit(0.012, 33401, () => 3500, (t) => 0.8 * expo(t, 0.003)), 0);
  ajouter(b, osc(0.08, (t) => 120 - 40 * t, (t) => 0.4 * expo(t, 0.02)), 0.005);
  ajouter(b, bruit(0.3, 33402, () => 4000, (t) => 0.04 * att(t, 0.05)), 0.02);
  return fondu(b);
}
/** Le carillon d'annonce de la gare (deux notes, « ding-dong ») ; 2,6 s. */
function carillon() {
  const b = buf(2.6);
  ajouter(b, cloche(mf(76), 2.2, PARTIELS_BRONZE, 0.9, { frappe: 0.2, brillance: 4500 }), 0.02, 0.3);
  ajouter(b, cloche(mf(72), 2.0, PARTIELS_BRONZE, 1.0, { frappe: 0.2, brillance: 4500 }), 0.55, 0.3);
  return fondu(espace(b, 0.45, 0.8));
}
/** L'autocollant : on décolle le papier (craquement fin), on plaque et on lisse de la paume ; 1,4 s. */
function autocollant() {
  const b = buf(1.4);
  ajouter(b, bruit(0.35, 33501, (t) => 3000 + 2000 * t, (t) => 0.35 * Math.sin((Math.PI * t) / 0.35) * (0.6 + 0.4 * Math.sin(t * 90))), 0);
  ajouter(b, bruit(0.04, 33502, () => 900, (t) => 0.8 * expo(t, 0.01)), 0.55);
  ajouter(b, osc(0.06, () => 160, (t) => 0.4 * expo(t, 0.015)), 0.55);
  ajouter(b, bruit(0.45, 33503, () => 1500, (t) => 0.2 * Math.sin((Math.PI * t) / 0.45)), 0.75);
  return fondu(b);
}
/** La barre de sécurité qui descend et se verrouille ; 1,2 s. */
function barre() {
  const b = buf(1.2);
  ajouter(b, grinceMetal(0.5, 520, 380, 0.2, 33601), 0);
  ajouter(b, bruit(0.04, 33602, () => 2600, (t) => 0.8 * expo(t, 0.01)), 0.52);
  ajouter(b, osc(0.3, () => 210, (t) => 0.45 * expo(t, 0.06) * att(t, 0.001)), 0.52);
  ajouter(b, osc(0.25, () => 640, (t) => 0.15 * expo(t, 0.04)), 0.52);
  return fondu(espace(b, 0.2, 0.4));
}
/** La porte de la cabane : loquet, gonds qui grincent, courant d'air. */
function porte() {
  const b = buf(1.5);
  ajouter(b, bruit(0.04, 33701, () => 2500, (t) => 0.6 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.1, () => 700, (t) => 0.2 * expo(t, 0.02)), 0.01);
  ajouter(b, grinceMetal(0.7, 260, 190, 0.25, 33702), 0.12);
  ajouter(b, bande(1.2, 33703, () => 600, 0.8, (t) => 0.25 * Math.sin((Math.PI * t) / 1.2)), 0.2);
  return fondu(espace(b, 0.2, 0.4, 0.7, 0.5, 0.7));
}
/** Le radiateur de la cabane (tic-tac de dilatation, sifflement doux) ; 2,4 s. */
function radiateur() {
  const b = buf(2.4);
  for (const t0 of [0.1, 0.75, 1.6]) {
    ajouter(b, bruit(0.015, 33801, () => 3000, (t) => 0.5 * expo(t, 0.004)), t0);
    ajouter(b, osc(0.08, () => 900, (t) => 0.12 * expo(t, 0.02)), t0);
  }
  ajouter(b, bande(2.4, 33802, () => 5200, 5, (t) => 0.05 * Math.sin((Math.PI * t) / 2.4)), 0);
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
  const b = bande(dur, 33901, (t) => 240 * Math.pow(10, t / dur), 1.2, (t) => 0.45 * (t / dur) ** 1.8);
  ajouter(b, osc(dur, (t) => 55 * Math.pow(1.5, t / dur), (t) => 0.35 * (t / dur) ** 1.5), 0);
  return fondu(b, 0.05, 0.03);
}
/** STING (« une canne blanche ») : aspiration, coup grave, cloche de bronze, accord chaud suspendu ; 4,8 s. */
function sting() {
  const dur = 4.8;
  const b = buf(dur);
  ajouter(b, bande(0.4, 34001, (t) => 300 + 2600 * t, 0.9, (t) => 0.28 * (t / 0.4) ** 2), 0);
  ajouter(b, osc(1.6, (t) => 44 - 8 * t, (t) => 0.85 * expo(t, 0.5) * att(t, 0.004)), 0.4);
  ajouter(b, cloche(mf(55), 3.8, PARTIELS_BRONZE, 1.7, { frappe: 0.5 }), 0.4, 0.32);
  ajouter(b, cloche(mf(62), 3.4, PARTIELS_BRONZE, 1.4, { frappe: 0.3 }), 0.43, 0.16);
  ajouter(b, nappe([mf(55), mf(59), mf(62), mf(67)], 3.6, { att: 0.25, rel: 1.7, coupe: 1900, voix: 3, detune: 5, vol: 0.38, graine: 34002 }), 0.45, 0.6);
  return fondu(espace(b, 0.5, 1.4, 0.9));
}
/** Souffle de transition (vers le souvenir, retour au présent) ; 1,4 s. */
function whoosh() {
  const dur = 1.4;
  const b = bande(dur, 34101, (t) => 400 + 1800 * Math.sin((Math.PI * t) / dur), 0.9, (t) => 0.5 * Math.sin((Math.PI * t) / dur) ** 2);
  return fondu(espace(b, 0.3, 0.5, 0.8), 0.01, 0.2);
}
/** La cloche douce du village (au loin, trois coups) ; 4 s. */
function clocheVillage() {
  const b = buf(4.0);
  for (let k = 0; k < 3; k++) ajouter(b, cloche(mf(67), 2.6, PARTIELS_BRONZE, 1.4, { frappe: 0.2, brillance: 2600 }), 0.05 + k * 1.1, 0.28);
  passeBas(b, () => 2400);
  return fondu(espace(b, 0.6, 1.4, 0.88, 0.5, 1.8));
}

export function genererTelesiege(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("vent-montagne", ventMontagne());
  w("machinerie", machinerie());
  w("nuit", nuit());
  w("clac", clac());
  w("grince-cable", grinceCable());
  w("grince-siege", grinceSiege());
  w("frein", frein());
  w("redemarrage", redemarrage());
  w("rafale", rafale());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("glisse", glisse());
  w("avalanche", avalanche());
  w("gresille", gresille());
  w("murmure-hp", murmureHp());
  w("declic", declic());
  w("carillon", carillon());
  w("autocollant", autocollant());
  w("barre", barre());
  w("porte", porte());
  w("radiateur", radiateur());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("whoosh", whoosh());
  w("cloche", clocheVillage());
}
