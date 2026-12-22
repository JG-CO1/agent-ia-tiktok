/**
 * Bruitages du conte « Dans cette patinoire, si tu patines seule, une deuxième trace apparaît à côté de la tienne » (patinoire) : 100 %
 * synthétisés (déterministes, aucun échantillon externe, AUCUNE voix humaine). Générés par `npx tsx scripts/gen-sfx-patinoire.ts` dans
 * video/public/sfx/patinoire/ (crête ≈ −3 dBFS).
 * Ambiances en boucle : la grande salle froide (souffle, groupe frigorifique), le bourdonnement des guirlandes, la nuit de neige, le matin
 * (oiseaux lointains). Ponctuels : foulées de patin (deux), trace qui se grave (cristallin), étincelle, glace qui craque, freinage court et
 * long, lames qui passent (gauche, droite), bâtons, clés, portes, roues du fauteuil, glissade, chute douce, « clac » d'une rangée de
 * guirlandes, projecteur, pancarte plantée, cœur, montée, STING (accord chaud et cloche), carillon, surfaceuse, souffle de transition, cloche.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, aigu, passeHaut, passeBas, reverbe, cloche, PARTIELS_BRONZE, ecrireSfx, nappe, mf, vent } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: "sin" | "scie" = "sin") {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += f(t) / SR;
    b[i] = (forme === "sin" ? Math.sin(TAU * ph) : 2 * (ph - Math.floor(ph + 0.5))) * amp(t);
  }
  return b;
}
/** Réverbération de grande salle glacée. */
const salleR = (b: Float32Array, k: number, queue = 0.9, decay = 0.86, damp = 0.35, taille = 1.5) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, damp, taille);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
function boucle(b: Float32Array, f = 0.4) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}
function grince(dur: number, f0: number, f1: number, a: number, seed: number) {
  const g = osc(dur, (t) => f0 + (f1 - f0) * lisse(t / dur) + 6 * Math.sin(t * 37), (t) => a * Math.sin((Math.PI * t) / dur) ** 1.3 * (0.65 + 0.35 * Math.sin(t * 83)), "scie");
  ajouter(g, bande(dur, seed, (t) => f0 * 6 + 300 * Math.sin(t * 11), 4, (t) => a * 0.3 * Math.sin((Math.PI * t) / dur)), 0);
  passeBas(g, () => 2400);
  return g;
}
/** Verre / glace : partiels inharmoniques courts. */
function cristal(f: number, dur: number, a: number) {
  const b = buf(dur);
  for (const [r, k, q] of [[1, 1, 1], [2.32, 0.5, 0.6], [4.25, 0.28, 0.35], [6.63, 0.14, 0.2]]) ajouter(b, osc(dur, () => f * r, (t) => a * k * expo(t, dur * 0.28 * q) * att(t, 0.002)), 0);
  return b;
}
const cloc = (seed: number, f: number, a: number) => {
  const b = buf(0.3);
  ajouter(b, bruit(0.03, seed, () => f * 5, (t) => a * expo(t, 0.007)), 0);
  ajouter(b, osc(0.25, (t) => f * (1 - 0.4 * t), (t) => a * 0.8 * expo(t, 0.05) * att(t, 0.001)), 0);
  return b;
};

// ================================================================== Ambiances en boucle
function salle() {
  const dur = 9.4;
  const b = vent(dur, 33301, 260).map((x) => x * 0.6);
  ajouter(b, osc(dur, () => 50, () => 0.1), 0);
  ajouter(b, osc(dur, () => 100.2, (t) => 0.05 * (0.8 + 0.2 * Math.sin(t * 2.1))), 0);
  ajouter(b, bruit(dur, 33302, () => 200, () => 0.12), 0);
  return boucle(b, 0.5);
}
function lampes() {
  const dur = 6.4;
  const b = buf(dur);
  for (const [f, a] of [[100, 0.2], [200, 0.16], [300, 0.09], [500, 0.05], [700, 0.03]]) ajouter(b, osc(dur, () => f, (t) => a * (0.85 + 0.15 * Math.sin(t * 1.9 + f))), 0);
  ajouter(b, bande(dur, 33401, () => 3000, 3, (t) => 0.03 * (0.6 + 0.4 * Math.sin(t * 3.1))), 0);
  return boucle(b, 0.4);
}
function nuitNeige() {
  const dur = 9.4;
  const b = vent(dur, 33501, 420).map((x, i) => x * (0.5 + 0.3 * Math.sin((i / SR) * 0.8)));
  ajouter(b, bande(dur, 33502, () => 900, 2, (t) => 0.05 * (0.5 + 0.5 * Math.sin(t * 0.7 + 1)) ** 2), 0);
  return boucle(b, 0.5);
}
function matin() {
  const dur = 9.4;
  const b = vent(dur, 33601, 500).map((x) => x * 0.3);
  const r = rng(33602);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.6 + k * 0.92 + 0.4 * r();
    const f = 2300 + 1500 * r();
    const n = 2 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) ajouter(b, osc(0.11, (t) => f * (1 + 0.16 * Math.sin((Math.PI * t) / 0.11) - 0.05 * j), (t) => 0.1 * Math.sin((Math.PI * t) / 0.11) ** 2), t0 + j * 0.15, 0.7);
  }
  return boucle(salleR(b, 0.35, 0.01), 0.5);
}

// ================================================================== Ponctuels
/** Une foulée de patin : attaque de carre, long chuintement. */
function foulee(v: number) {
  const dur = 0.95;
  const b = bande(dur, 33701 + v * 17, (t) => 3200 - 1300 * t + 300 * v, 1.1, (t) => 0.5 * att(t, 0.09) * expo(t, 0.33));
  ajouter(b, bande(0.35, 33702 + v * 17, () => 1100 + 150 * v, 1.6, (t) => 0.35 * Math.sin((Math.PI * t) / 0.35) ** 2), 0.02);
  ajouter(b, bruit(0.05, 33703 + v, () => 4500, (t) => 0.15 * expo(t, 0.012)), 0.03);
  passeHaut(b, 420);
  return fondu(salleR(b, 0.25, 0.5), 0.01, 0.15);
}
/** La trace qui se grave seule : crissement fin et poussière de cristal ; 1,6 s. */
function gravure() {
  const dur = 1.6;
  const b = bande(dur, 33801, (t) => 4200 + 900 * Math.sin(t * 5), 3, (t) => 0.35 * Math.sin((Math.PI * t) / dur) * (0.6 + 0.4 * Math.sin(t * 61)));
  const r = rng(33802);
  for (let k = 0; k < 16; k++) ajouter(b, cristal(1500 + 2200 * r(), 0.5, 0.07 + 0.06 * r()), 0.05 + 1.1 * r());
  return fondu(salleR(b, 0.5, 0.9), 0.02, 0.3);
}
function etincelle() {
  const b = buf(1.6);
  [84, 88, 91, 96].forEach((n, k) => ajouter(b, cristal(mf(n), 1.0, 0.24 - 0.03 * k), 0.02 + k * 0.075));
  return fondu(salleR(b, 0.5, 0.9), 0.003, 0.3);
}
/** La glace qui craque : claquements secs qui filent. */
function craque() {
  const b = buf(1.3);
  const r = rng(33901);
  let t0 = 0;
  for (let k = 0; k < 7; k++) {
    ajouter(b, bruit(0.03, 33910 + k, () => 2500 + 1800 * r(), (t) => (0.8 - 0.09 * k) * expo(t, 0.006)), t0);
    ajouter(b, osc(0.18, (t) => (900 + 700 * r()) * Math.exp(-t * 7) + 160, (t) => (0.45 - 0.05 * k) * expo(t, 0.03)), t0);
    t0 += 0.04 + 0.12 * r();
  }
  return fondu(salleR(b, 0.45, 0.9));
}
function freinageCourt() {
  const dur = 0.7;
  const b = bande(dur, 34001, (t) => 3600 - 2200 * t, 0.9, (t) => 0.6 * att(t, 0.05) * lisse((dur - t) / 0.3));
  passeHaut(b, 500);
  return fondu(salleR(b, 0.25, 0.5), 0.005, 0.2);
}
/** Le grand freinage des quatre lames : raclement qui monte, gerbe de glace qui retombe ; 1,5 s. */
function freinage() {
  const dur = 1.1;
  const b = bande(dur, 34101, (t) => 4200 - 2700 * lisse(t / 0.6), 0.8, (t) => 0.9 * att(t, 0.08) * lisse((dur - t) / 0.45) * (0.8 + 0.2 * Math.sin(t * 140)));
  ajouter(b, grince(0.55, 1250, 760, 0.22, 34102), 0.04);
  ajouter(b, osc(0.4, () => 85, (t) => 0.4 * expo(t, 0.12) * att(t, 0.01)), 0.38);
  const r = rng(34103);
  for (let k = 0; k < 40; k++) ajouter(b, cristal(2500 + 3500 * r(), 0.12, 0.05 + 0.06 * r()), 0.4 + 0.65 * r() * r());
  return fondu(salleR(b, 0.35, 0.8), 0.005, 0.2);
}
/** Des lames de patin qui passent dans le noir : roulement métallique et sifflement ; 1,7 s. */
function lames(v: number) {
  const dur = 1.7;
  const e = (t: number) => Math.sin((Math.PI * t) / dur) ** 1.6;
  const b = bande(dur, 34201 + v * 9, (t) => 1500 + 1300 * Math.sin((Math.PI * t) / dur) + 200 * v, 1.6, (t) => 0.6 * e(t) * (0.75 + 0.25 * Math.sin(TAU * (6.5 + v) * t)));
  ajouter(b, osc(dur, (t) => (2350 + 220 * v) * (1.03 - 0.05 * (t / dur)), (t) => 0.05 * e(t) ** 2 * (0.6 + 0.4 * Math.sin(t * 40))), 0);
  ajouter(b, bruit(dur, 34203 + v, () => 260, (t) => 0.25 * e(t)), 0);
  return fondu(salleR(b, 0.55, 1.0), 0.02, 0.3);
}
const baton = (v: number) => {
  const b = buf(0.6);
  ajouter(b, cloc(34301 + v, 420 + 90 * v, 0.7), 0);
  ajouter(b, cristal(1700 + 260 * v, 0.2, 0.18), 0.004);
  return fondu(salleR(b, 0.3, 0.6));
};
function cles() {
  const b = buf(1.1);
  const r = rng(34401);
  for (let k = 0; k < 14; k++) ajouter(b, cristal(2600 + 3000 * r(), 0.22, 0.12 + 0.16 * r()), 0.02 + 0.8 * r());
  passeHaut(b, 900);
  return fondu(salleR(b, 0.2, 0.4));
}
function porteMaison() {
  const b = buf(1.2);
  ajouter(b, grince(0.5, 210, 170, 0.18, 34501), 0);
  ajouter(b, osc(0.4, (t) => 95 - 40 * t, (t) => 0.9 * expo(t, 0.09) * att(t, 0.002)), 0.42);
  ajouter(b, bruit(0.08, 34502, () => 900, (t) => 0.7 * expo(t, 0.02)), 0.42);
  ajouter(b, bruit(0.02, 34503, () => 3200, (t) => 0.4 * expo(t, 0.005)), 0.5);
  return fondu(salleR(b, 0.18, 0.5, 0.75, 0.5, 0.7));
}
function porteNuit() {
  const b = buf(1.8);
  ajouter(b, cloc(34601, 300, 0.6), 0);
  ajouter(b, grince(0.8, 180, 240, 0.25, 34602), 0.1);
  ajouter(b, bande(1.5, 34603, (t) => 500 + 500 * Math.sin((Math.PI * t) / 1.5), 0.8, (t) => 0.35 * Math.sin((Math.PI * t) / 1.5)), 0.25);
  return fondu(salleR(b, 0.35, 0.7));
}
function roues() {
  const dur = 1.8;
  const b = bruit(dur, 34701, () => 420, (t) => 0.5 * Math.sin((Math.PI * t) / dur) ** 0.7);
  for (let k = 0; k < 9; k++) ajouter(b, bruit(0.02, 34710 + k, () => 1900, (t) => 0.25 * expo(t, 0.005)), 0.12 + k * 0.18);
  ajouter(b, grince(0.4, 620, 560, 0.05, 34702), 0.5);
  return fondu(b, 0.05, 0.3);
}
function glissade() {
  const dur = 1.3;
  const b = bande(dur, 34801, (t) => 2600 - 1700 * (t / dur), 0.8, (t) => 0.7 * att(t, 0.1) * (1 - t / dur) ** 0.8);
  ajouter(b, bruit(dur, 34802, () => 500, (t) => 0.35 * att(t, 0.1) * (1 - t / dur)), 0);
  return fondu(salleR(b, 0.35, 0.7), 0.01, 0.2);
}
function chuteDouce() {
  const b = buf(0.8);
  ajouter(b, osc(0.35, (t) => 92 - 60 * t, (t) => 0.9 * expo(t, 0.08) * att(t, 0.003)), 0);
  ajouter(b, bruit(0.18, 34901, () => 800, (t) => 0.5 * expo(t, 0.04)), 0);
  ajouter(b, bande(0.5, 34902, () => 2400, 1, (t) => 0.2 * expo(t, 0.15)), 0.06);
  return fondu(salleR(b, 0.35, 0.7));
}
/** Une rangée de guirlandes qui s'éteint : contacteur lourd qui résonne dans la salle. */
function clac() {
  const b = buf(0.7);
  ajouter(b, bruit(0.04, 35001, () => 2200, (t) => 0.9 * expo(t, 0.008)), 0);
  ajouter(b, osc(0.35, (t) => 130 - 60 * t, (t) => 0.75 * expo(t, 0.07) * att(t, 0.001)), 0);
  ajouter(b, osc(0.2, () => 510, (t) => 0.2 * expo(t, 0.03)), 0.003);
  return fondu(salleR(b, 0.6, 1.3, 0.89));
}
function projecteur() {
  const b = buf(1.5);
  ajouter(b, clac(), 0, 0.8);
  ajouter(b, osc(1.2, (t) => 100 + 20 * lisse(t / 0.2), (t) => 0.1 * att(t, 0.1) * lisse((1.2 - t) / 0.6), "scie"), 0.05);
  return fondu(b, 0.002, 0.3);
}
function pancarte() {
  const b = buf(0.9);
  ajouter(b, cloc(35101, 210, 0.7), 0);
  ajouter(b, cloc(35102, 190, 1.0), 0.26);
  return fondu(salleR(b, 0.35, 0.7));
}
function coeur() {
  const b = buf(0.85);
  ajouter(b, osc(0.18, (t) => 60 - 18 * t, (t) => 0.9 * expo(t, 0.05) * att(t, 0.004)), 0);
  ajouter(b, osc(0.16, (t) => 54 - 14 * t, (t) => 0.6 * expo(t, 0.045) * att(t, 0.004)), 0.21);
  passeBas(b, () => 320);
  return fondu(b);
}
function montee() {
  const dur = 1.9;
  const b = bande(dur, 35201, (t) => 260 * Math.pow(9, t / dur), 1.2, (t) => 0.45 * (t / dur) ** 1.8);
  ajouter(b, osc(dur, (t) => 55 * Math.pow(1.5, t / dur), (t) => 0.35 * (t / dur) ** 1.5), 0);
  return fondu(b, 0.05, 0.03);
}
/** STING (la lumière sur Lou) : aspiration, coup grave, cloche, accord de ré majeur chaud, poussière de cristal ; 4,8 s. */
function sting() {
  const b = buf(4.8);
  ajouter(b, bande(0.4, 35301, (t) => 300 + 2600 * t, 0.9, (t) => 0.28 * (t / 0.4) ** 2), 0);
  ajouter(b, osc(1.6, (t) => 46 - 8 * t, (t) => 0.8 * expo(t, 0.5) * att(t, 0.004)), 0.4);
  ajouter(b, cloche(mf(62), 3.8, PARTIELS_BRONZE, 1.7, { frappe: 0.4 }), 0.4, 0.3);
  ajouter(b, cloche(mf(69), 3.4, PARTIELS_BRONZE, 1.4, { frappe: 0.3 }), 0.44, 0.16);
  ajouter(b, nappe([mf(50), mf(57), mf(62), mf(66), mf(69)], 3.6, { att: 0.25, rel: 1.7, coupe: 2100, voix: 3, detune: 5, vol: 0.36, graine: 35302 }), 0.45, 0.6);
  const r = rng(35303);
  for (let k = 0; k < 12; k++) ajouter(b, cristal(1800 + 2600 * r(), 0.5, 0.05), 0.5 + 1.4 * r());
  return fondu(salleR(b, 0.5, 1.4, 0.9));
}
function carillon() {
  const b = buf(2.4);
  [74, 78, 81].forEach((n, k) => ajouter(b, cloche(mf(n), 1.8, PARTIELS_BRONZE, 0.9, { frappe: 0.12, brillance: 5000 }), 0.02 + k * 0.2, 0.26));
  return fondu(salleR(b, 0.5, 0.9));
}
/** La surfaceuse qui s'arrête : moteur au ralenti, dernier soubresaut ; 3,4 s. */
function surfaceuse() {
  const dur = 3.2;
  const f = (t: number) => 32 - 12 * lisse((t - 1.4) / 1.4);
  const g = (t: number) => att(t, 0.2) * lisse((dur - t) / 1.2);
  const b = osc(dur, f, (t) => 0.35 * g(t), "scie");
  ajouter(b, bruit(dur, 35401, () => 240, (t) => 0.35 * g(t) * (0.7 + 0.3 * Math.sin(TAU * f(t) * 0.25 * t))), 0);
  passeBas(b, () => 700);
  return fondu(salleR(b, 0.3, 0.5), 0.05, 0.3);
}
function whoosh() {
  const dur = 1.4;
  const b = bande(dur, 35501, (t) => 400 + 1900 * Math.sin((Math.PI * t) / dur), 0.9, (t) => 0.5 * Math.sin((Math.PI * t) / dur) ** 2);
  ajouter(b, aigu(dur, 35502, (t) => 0.02 * Math.sin((Math.PI * t) / dur) ** 2), 0);
  return fondu(salleR(b, 0.3, 0.5, 0.8), 0.01, 0.2);
}
function clocheFin() {
  const b = buf(3.0);
  ajouter(b, cloche(mf(74), 2.8, PARTIELS_BRONZE, 1.5, { frappe: 0.15, brillance: 3600 }), 0.02, 0.3);
  ajouter(b, cloche(mf(69), 2.6, PARTIELS_BRONZE, 1.4, { frappe: 0.1, brillance: 3000 }), 0.35, 0.2);
  return fondu(salleR(b, 0.5, 1.2, 0.88));
}

export function genererPatinoire(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("salle", salle());
  w("lampes", lampes());
  w("nuit-neige", nuitNeige());
  w("matin", matin());
  w("glisse-a", foulee(0));
  w("glisse-b", foulee(1));
  w("gravure", gravure());
  w("etincelle", etincelle());
  w("craque", craque());
  w("freinage-court", freinageCourt());
  w("freinage", freinage());
  w("lames-a", lames(0));
  w("lames-b", lames(1));
  w("baton-a", baton(0));
  w("baton-b", baton(1));
  w("cles", cles());
  w("porte-maison", porteMaison());
  w("porte-nuit", porteNuit());
  w("roues", roues());
  w("glissade", glissade());
  w("chute-douce", chuteDouce());
  w("clac", clac());
  w("projecteur", projecteur());
  w("pancarte", pancarte());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("carillon", carillon());
  w("surfaceuse", surfaceuse());
  w("whoosh", whoosh());
  w("cloche", clocheFin());
}
