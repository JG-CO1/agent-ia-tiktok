/**
 * Bruitages du conte « Dans cette piscine, le couloir 6 » (piscine) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE
 * voix). Générés par `npx tsx scripts/gen-sfx-piscine.ts` dans video/public/sfx/piscine/ (crête ≈ −3 dBFS, fondus courts).
 * Ambiances en boucle : la halle la nuit (ronronnement de la filtration, clapotis, gouttes, grande réverbération), le dessous de l'eau
 * (grondement étouffé, bulles lointaines), la piscine du soir (bain de foule lointain, éclaboussures, réverbération) ; la nage (crawl,
 * boucle). Ponctuels : le sifflet, le « clac » des rangées de lampes, les pas mouillés (deux variantes) et secs, le plongeon, la tête qui
 * sort de l'eau, les bulles, le passage sous l'eau (immersion), le bip du capteur, le cliquetis du tableau, la porte qui claque, le clic de
 * la torche, le bourdon des néons (avec coupure), la rue la nuit, le STING (« Le jour de ta naissance »), la nappe dorée du souvenir, la
 * truelle sur les carreaux, un battement de cœur.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, ecrireSfx, murmure, nappe, mf } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = Math.sin(ph) * amp(t);
  }
  return b;
}
/** Ajoute une réverbération (grande salle carrelée) ; `queue` = durée ajoutée (s). */
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.8, damp = 0.4, taille = 1.2) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp, taille);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
/** Boucle sans clic : fond enchaîné de `f` secondes entre la fin et le début. */
function boucle(b: Float32Array, f = 0.3) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
/** Une goutte (bloup) : sinus qui monte vite. */
function goutte(a: number, f0: number) {
  return osc(0.09, (t) => f0 * (1 + 2.2 * (1 - expo(t, 0.012))), (t) => a * expo(t, 0.025) * att(t, 0.002));
}
/** Une bulle qui éclate (petit « blop » aigu). */
function bulle(a: number, f0: number) {
  return osc(0.05, (t) => f0 * (1 + 1.4 * t * 20), (t) => a * expo(t, 0.012) * att(t, 0.001));
}
/** Une éclaboussure : bruit filtré dont la coupure descend. */
function eclabousse(sec: number, seed: number, a: number, haut = 5200) {
  return bruit(sec, seed, (t) => 600 + haut * expo(t, sec * 0.25), (t) => a * att(t, 0.004) * expo(t, sec * 0.3));
}

// ================================================================== Ambiances en boucle
/** La halle la nuit : ronronnement grave de la filtration, clapotis contre la goulotte, gouttes rares, grande réverbération ; 9 s. */
function halle() {
  const dur = 9.4;
  const b = buf(dur);
  // le ronronnement (50 Hz et harmoniques, très bas) + souffle de la ventilation
  ajouter(b, osc(dur, () => 50, () => 0.05), 0);
  ajouter(b, osc(dur, () => 100.3, () => 0.025), 0);
  ajouter(b, bruit(dur, 92001, () => 180, (t) => 0.22 * (0.85 + 0.15 * Math.sin(t * 0.7))), 0);
  // le clapotis (bande 400–900 Hz modulée lentement)
  ajouter(b, bande(dur, 92002, (t) => 520 + 260 * Math.sin(t * 1.3), 1.4, (t) => 0.09 * (0.5 + 0.5 * Math.sin(t * 2.1) * Math.sin(t * 0.9 + 1))), 0);
  const r = rng(92003);
  for (let k = 0; k < 9; k++) ajouter(b, goutte(0.16 + 0.08 * r(), 900 + 900 * r()), 0.3 + r() * (dur - 0.8));
  return boucle(humide(b, 0.55, 0.4, 0.88, 0.35, 1.6).subarray(0, b.length).slice(), 0.5);
}
/** Sous l'eau : grondement étouffé, pression, bulles lointaines ; 8 s. */
function sousEau() {
  const dur = 8.6;
  const b = buf(dur);
  ajouter(b, bruit(dur, 92101, (t) => 160 + 40 * Math.sin(t * 0.8), (t) => 0.55 * (0.8 + 0.2 * Math.sin(t * 0.45))), 0);
  ajouter(b, osc(dur, (t) => 38 + 3 * Math.sin(t * 0.3), () => 0.12), 0);
  const r = rng(92102);
  for (let k = 0; k < 26; k++) {
    const t0 = 0.2 + r() * (dur - 0.6);
    const g = bulle(0.1 + 0.08 * r(), 260 + 380 * r());
    passeBas(g, () => 900);
    ajouter(b, g, t0);
  }
  passeBas(b, () => 700);
  return boucle(humide(b, 0.35, 0.3, 0.82, 0.6).subarray(0, b.length).slice(), 0.5);
}
/** La piscine du soir : bain de foule lointain (sans paroles), éclaboussures, réverbération ; 8 s. */
function soir() {
  const dur = 8.4;
  const b = buf(dur);
  const m = murmure(dur, 92201, 14);
  passeBas(m, () => 1300);
  ajouter(b, m, 0, 0.35);
  ajouter(b, bande(dur, 92202, (t) => 700 + 300 * Math.sin(t * 1.7), 1.2, () => 0.08), 0);
  const r = rng(92203);
  for (let k = 0; k < 14; k++) ajouter(b, eclabousse(0.35 + 0.3 * r(), 92210 + k, 0.12 + 0.12 * r()), 0.2 + r() * (dur - 0.9));
  return boucle(humide(b, 0.6, 0.4, 0.88, 0.35, 1.6).subarray(0, b.length).slice(), 0.5);
}
/** La nage (crawl) : quatre mouvements de bras (entrée de main, traction), battements de jambes ; boucle de 2,5 s. */
function nage() {
  const dur = 2.82;
  const b = buf(dur);
  for (let k = 0; k < 4; k++) {
    const t0 = 0.05 + k * 0.63;
    ajouter(b, eclabousse(0.28, 92300 + k, 0.4, 3800), t0);
    ajouter(b, bande(0.35, 92310 + k, (t) => 300 + 300 * t, 1.0, (t) => 0.18 * att(t, 0.05) * expo(t, 0.12)), t0 + 0.12);
  }
  for (let k = 0; k < 16; k++) ajouter(b, eclabousse(0.08, 92330 + k, 0.08, 2400), 0.02 + k * 0.158);
  return boucle(humide(b, 0.35, 0.3, 0.84).subarray(0, b.length).slice(), 0.3);
}

// ================================================================== Ponctuels
/** Le sifflet du maître-nageur : bille qui roule (trille) sur ~2,9 kHz. */
function sifflet() {
  const dur = 0.95;
  const b = osc(dur, (t) => 2860 + 90 * Math.sin(TAU * 34 * t) * lisse(t / 0.05), (t) => 0.5 * att(t, 0.015) * lisse((dur - t) / 0.08));
  ajouter(b, aigu(dur, 92401, (t) => 0.06 * att(t, 0.01) * lisse((dur - t) / 0.08)), 0);
  return fondu(humide(b, 0.4, 0.8, 0.86));
}
/** « Clac » : le gros interrupteur d'une rangée de lampes + le bourdon qui s'arrête. */
function clac() {
  const b = buf(0.9);
  ajouter(b, bruit(0.05, 92501, () => 3000, (t) => 0.9 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.12, () => 140, (t) => 0.5 * expo(t, 0.03)), 0);
  ajouter(b, osc(0.25, () => 100, (t) => 0.12 * expo(t, 0.08)), 0.01);
  return fondu(humide(b, 0.6, 1.0, 0.88, 0.35, 1.6));
}
/** Pas mouillé sur le carrelage (claquement humide). */
function pasMouille(v: number) {
  const b = buf(0.3);
  ajouter(b, bruit(0.06, 92600 + v, () => 2600 + 600 * v, (t) => 0.7 * expo(t, 0.012)), 0);
  ajouter(b, bande(0.12, 92610 + v, () => 1200 + 300 * v, 2, (t) => 0.4 * expo(t, 0.03)), 0.008);
  return fondu(humide(b, 0.3, 0.3, 0.8));
}
/** Pas secs (semelles, hall et rue). */
function pasSec() {
  const b = buf(0.25);
  ajouter(b, bruit(0.05, 92701, () => 1800, (t) => 0.6 * expo(t, 0.01)), 0);
  ajouter(b, osc(0.06, () => 120, (t) => 0.4 * expo(t, 0.015)), 0);
  return fondu(humide(b, 0.15, 0.2, 0.75));
}
/** Le plongeon : impact, gerbe, puis bouillonnement. */
function plongeon() {
  const b = buf(1.8);
  ajouter(b, osc(0.25, (t) => 90 - 40 * t, (t) => 0.7 * expo(t, 0.05) * att(t, 0.003)), 0);
  ajouter(b, eclabousse(0.9, 92801, 0.9, 6500), 0);
  ajouter(b, bande(1.2, 92802, (t) => 900 - 500 * t, 0.8, (t) => 0.35 * att(t, 0.08) * expo(t, 0.4)), 0.1);
  const r = rng(92803);
  for (let k = 0; k < 18; k++) ajouter(b, bulle(0.12 * r(), 400 + 600 * r()), 0.15 + r() * 1.2);
  return fondu(humide(b, 0.45, 0.9, 0.86));
}
/** La tête qui sort de l'eau : eau qui ruisselle, petite gerbe. */
function remontee() {
  const b = buf(1.2);
  ajouter(b, eclabousse(0.4, 92901, 0.55, 4000), 0);
  ajouter(b, bande(0.9, 92902, (t) => 1600 + 800 * Math.sin(t * 9), 1.5, (t) => 0.25 * att(t, 0.05) * expo(t, 0.35)), 0.05);
  return fondu(humide(b, 0.4, 0.6, 0.84));
}
/** Un chapelet de bulles qui remontent (sous l'eau). */
function bulles() {
  const b = buf(1.6);
  const r = rng(93001);
  for (let k = 0; k < 30; k++) ajouter(b, bulle(0.2 + 0.25 * r(), 220 + 500 * r()), 0.02 + 1.3 * Math.pow(r(), 1.4));
  passeBas(b, () => 1400);
  return fondu(humide(b, 0.3, 0.3, 0.8, 0.6));
}
/** Le passage de la caméra sous l'eau : souffle qui se ferme, grondement. */
function immersion() {
  const b = buf(1.3);
  ajouter(b, bruit(1.0, 93101, (t) => 5000 * expo(t, 0.08) + 200, (t) => 0.6 * att(t, 0.01) * expo(t, 0.3)), 0);
  ajouter(b, osc(1.2, () => 45, (t) => 0.3 * att(t, 0.05) * expo(t, 0.5)), 0.02);
  return fondu(b);
}
/** Le bip du capteur (deux tons courts, électronique). */
function bip() {
  const b = buf(0.6);
  ajouter(b, osc(0.09, () => 1760, (t) => 0.45 * lisse(t / 0.004) * lisse((0.09 - t) / 0.006)), 0);
  ajouter(b, osc(0.14, () => 2350, (t) => 0.45 * lisse(t / 0.004) * lisse((0.14 - t) / 0.01)), 0.11);
  return fondu(humide(b, 0.45, 0.6, 0.86));
}
/** Le tableau qui change : cliquetis de relais + petit bourdon. */
function tableau() {
  const b = buf(0.8);
  const r = rng(93201);
  for (let k = 0; k < 7; k++) ajouter(b, bruit(0.02, 93210 + k, () => 4200, (t) => (0.35 + 0.2 * r()) * expo(t, 0.004)), k * 0.035 + 0.01 * r());
  ajouter(b, osc(0.35, () => 120, (t) => 0.08 * att(t, 0.01) * expo(t, 0.12)), 0);
  return fondu(humide(b, 0.4, 0.6, 0.86));
}
/** La porte (battant à barre anti-panique) qui claque. */
function porte() {
  const b = buf(1.4);
  ajouter(b, bruit(0.08, 93301, () => 2600, (t) => 0.5 * expo(t, 0.015)), 0);
  ajouter(b, bruit(0.15, 93302, () => 700, (t) => 0.9 * expo(t, 0.04)), 0.07);
  ajouter(b, osc(0.3, () => 70, (t) => 0.6 * expo(t, 0.06)), 0.07);
  return fondu(humide(b, 0.6, 1.0, 0.88, 0.35, 1.6));
}
/** Le clic de la torche. */
function torche() {
  const b = buf(0.2);
  ajouter(b, bruit(0.012, 93401, () => 6000, (t) => 0.8 * expo(t, 0.002)), 0);
  ajouter(b, bruit(0.012, 93402, () => 5000, (t) => 0.5 * expo(t, 0.002)), 0.045);
  return fondu(b);
}
/** Les néons des vestiaires : bourdon (100 Hz + harmoniques) qui s'arrête net avec un « tic » ; 3,4 s. */
function neon() {
  const dur = 3.4;
  const b = buf(dur);
  const fin = 3.0;
  const env = (t: number) => (t < fin ? 1 : 0) * att(t, 0.2);
  for (const [f, a] of [[100, 0.12], [200, 0.06], [300, 0.05], [500, 0.02]] as Array<[number, number]>) ajouter(b, osc(dur, () => f, (t) => a * env(t)), 0);
  ajouter(b, bande(dur, 93501, () => 2400, 3, (t) => 0.03 * env(t)), 0);
  ajouter(b, bruit(0.04, 93502, () => 3000, (t) => 0.6 * expo(t, 0.008)), fin);
  return fondu(humide(b, 0.25, 0.3, 0.8));
}
/** La rue la nuit : rumeur lointaine de la ville, vent dans les tilleuls ; 5 s (non bouclée). */
function rue() {
  const dur = 5.0;
  const b = buf(dur);
  ajouter(b, bruit(dur, 93601, () => 220, (t) => 0.5 * att(t, 0.4) * lisse((dur - t) / 0.6)), 0);
  ajouter(b, bande(dur, 93602, (t) => 1100 + 500 * Math.sin(t * 0.7), 0.7, (t) => 0.1 * (0.6 + 0.4 * Math.sin(t * 1.1)) * att(t, 0.4) * lisse((dur - t) / 0.6)), 0);
  return fondu(b);
}
/** STING : coup grave, cloche de bronze et montée inversée (sur « Le jour de ta naissance »). */
function sting() {
  const dur = 4.2;
  const b = buf(dur);
  // aspiration (bruit inversé qui monte) juste avant
  ajouter(b, bande(0.45, 93701, (t) => 300 + 2500 * t, 0.9, (t) => 0.3 * (t / 0.45) ** 2), 0);
  ajouter(b, osc(1.6, (t) => 46 - 8 * t, (t) => 0.9 * expo(t, 0.5) * att(t, 0.004)), 0.45);
  ajouter(b, cloche(mf(57), 3.4, PARTIELS_BRONZE, 1.6, { frappe: 0.6 }), 0.45, 0.35);
  ajouter(b, cloche(mf(64), 3.0, PARTIELS_BRONZE, 1.3, { frappe: 0.3 }), 0.47, 0.18);
  return fondu(humide(b, 0.5, 1.4, 0.9));
}
/** La nappe dorée du souvenir : accord majeur scintillant (cordes douces + petites cloches), 6 s. */
function dore() {
  const dur = 6.4;
  const b = nappe([mf(57), mf(61), mf(64), mf(69), mf(73)], dur, { att: 0.9, rel: 1.6, coupe: 2400, voix: 3, detune: 6, vol: 0.5, graine: 93801 });
  const r = rng(93802);
  const notes = [76, 81, 85, 88, 81, 85];
  notes.forEach((m, k) => ajouter(b, cloche(mf(m), 1.8, PARTIELS_BRONZE, 0.9, { frappe: 0.2 }), 0.4 + k * 0.7 + 0.1 * r(), 0.08));
  return fondu(humide(b, 0.45, 1.2, 0.88), 0.01, 0.4);
}
/** La truelle sur les carreaux (chantier) : raclement + pose du carreau. */
function truelle() {
  const b = buf(0.8);
  ajouter(b, bande(0.35, 93901, (t) => 2200 + 1200 * t, 2.5, (t) => 0.4 * att(t, 0.03) * lisse((0.35 - t) / 0.05)), 0);
  ajouter(b, bruit(0.05, 93902, () => 2200, (t) => 0.7 * expo(t, 0.01)), 0.42);
  ajouter(b, osc(0.08, () => 520, (t) => 0.2 * expo(t, 0.02)), 0.42);
  return fondu(humide(b, 0.4, 0.5, 0.84));
}
/** Un battement de cœur (poum-poum), sourd. */
function coeur() {
  const b = buf(0.9);
  for (const [t0, k] of [[0, 1], [0.24, 0.7]] as Array<[number, number]>) ajouter(b, osc(0.32, (t) => 52 + 26 * expo(t, 0.03), (t) => k * expo(t, 0.065) * lisse(t / 0.008)), t0);
  passeBas(b, () => 320);
  return fondu(humide(b, 0.15, 0.3));
}

export function genererPiscine(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("halle", halle());
  w("sous-eau", sousEau());
  w("soir", soir());
  w("nage", nage());
  w("sifflet", sifflet());
  w("clac", clac());
  w("pas-a", pasMouille(0));
  w("pas-b", pasMouille(1));
  w("pas-sec", pasSec());
  w("plongeon", plongeon());
  w("remontee", remontee());
  w("bulles", bulles());
  w("immersion", immersion());
  w("bip", bip());
  w("tableau", tableau());
  w("porte", porte());
  w("torche", torche());
  w("neon", neon());
  w("rue", rue());
  w("sting", sting());
  w("dore", dore());
  w("truelle", truelle());
  w("coeur", coeur());
}
void passeHaut;
