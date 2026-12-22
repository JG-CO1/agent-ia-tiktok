/**
 * Bruitages du conte « Règle n°19 : les rires » (rires) : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUN mot, aucune
 * imitation d'un son existant).
 *   RIRES sans mots (syllabes « ha » à formants, souffle du h, hauteur qui retombe) : rire-boulangere (aigu, en cascade), rire-papi (grave,
 *   énorme), rire-famille, rire-ville (foule), gloussement (jumeaux), rire-tom (FORCÉ, chétif, irrégulier, avec un hoquet), pouffe, fou-rire
 *   (Nina et Tom), rire-papa ; grogne : « oooh » de lassitude ;
 *   fwoom : une lumière qui s'allume (souffle chaleureux + grelots) ; eteint : elle s'éteint ; cascade : la ville s'allume ; vague : l'or monte ;
 *   baguette, plume, crayon, cuillere, oreille (« ploc » comique), savon, bois (interrupteur condamné), page, minuit, latte, chaussons,
 *   marches (escalier), chaussettes (petits pas mous), poignee, porte, renifle, coeur, montee, sting (accent ORIGINAL du retournement), whoosh,
 *   assise (caisse), secoue, carillon (motif ORIGINAL de la fin).
 *   Boucles (8 s, sans raccord) : crepuscule (grillons, vent dans le linge), cave (air humide, gouttes), maison-nuit (balancier, bois).
 * Générés par `npx tsx scripts/gen-sfx-rires.ts` dans video/public/sfx/rires/ (crête ≈ −3 dBFS).
 */
import { SR, TAU, buf, expo, att, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, vent, periodique, passeBas, passeHaut, filtreBande, cloche as clocheN, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe, type Partiel } from "./synth-numbers";

const salle = (b: Float32Array, humide: number, decay = 0.78, queue = 0.3) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = forme(ph) * amp(t);
  }
  return b;
}
function dansBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length;
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
const BOIS: Partiel[] = [[1, 1, 1], [2.76, 0.45, 0.45], [5.4, 0.2, 0.25]];
function coupBois(f: number, dur: number, vol: number, graine: number, mat = 1) {
  const b = buf(dur);
  ajouter(b, clocheN(f, dur, BOIS, 0.055 * mat, { frappe: 0.3, brillance: 3000 }), 0, vol * 0.6);
  ajouter(b, osc(Math.min(dur, 0.25), (t) => f * 0.5 * (1 + 0.6 * expo(t, 0.01)), (t) => att(t, 0.001) * expo(t, 0.05 * mat) * vol), 0);
  ajouter(b, bruit(Math.min(dur, 0.08), graine, () => 2600, (t) => att(t, 0.0005) * expo(t, 0.008) * vol * 0.7), 0);
  return b;
}
const froisse = (dur: number, graine: number, f: number, vol: number) => bande(dur, graine, (t) => f * (1 + 0.3 * Math.sin(TAU * 3.1 * t)), 0.8, (t) => Math.sin((Math.PI * t) / dur) ** 1.5 * vol * (0.6 + 0.4 * Math.sin(TAU * 17 * t)));

// ------------------------------------------------------------------ Rires (aucun mot)
type Voy = "a" | "i" | "o" | "e";
const FORM: Record<Voy, Array<[number, number, number]>> = { a: [[760, 1, 6], [1250, 0.6, 8], [2700, 0.2, 9]], i: [[360, 1, 5], [2250, 0.45, 9], [3000, 0.2, 10]], o: [[480, 1, 5], [880, 0.6, 7], [2500, 0.08, 9]], e: [[560, 1, 6], [1750, 0.55, 8], [2600, 0.2, 9]] };
/** Une syllabe « h-a » : souffle, puis voix à formants dont la hauteur retombe. */
function syllabe(f0: number, dur: number, v: Voy, vol: number, graine: number, taille = 1, souffle = 0.35) {
  const b = buf(dur + 0.05);
  const gl = (ph: number) => {
    const x = (ph / TAU) % 1;
    return x < 0.6 ? Math.sin((Math.PI * x) / 0.6) ** 2 * 1.6 - 0.5 : -0.5;
  };
  const s = osc(dur, (t) => f0 * (1.05 - 0.16 * (t / dur) + 0.05 * Math.sin(TAU * 11 * t)), (t) => Math.sin((Math.PI * Math.min(1, t / dur)) ** 1) ** 0.8 * expo(t, dur * 0.75), gl);
  for (const [fc, a, q] of FORM[v]) ajouter(b, filtreBande(s, Math.min(7000, fc * taille), q), 0.03, a * vol);
  ajouter(b, bande(0.09, graine, () => 1500 * taille, 0.8, (t) => Math.sin((Math.PI * t) / 0.09) * souffle * vol), 0);
  return b;
}
/** Une phrase de rire : `nb` syllabes à `per` secondes, hauteur qui part de `f0`, monte puis descend. */
function rire(o: { f0: number; nb: number; per: number; v: Voy; graine: number; taille?: number; vol?: number; chute?: number; gigue?: number; souffle?: number; reprise?: boolean }) {
  const { f0, nb, per, v, graine, taille = 1, vol = 0.5, chute = 0.3, gigue = 0.06, souffle = 0.35, reprise = true } = o;
  const r = rng(graine);
  const b = buf(nb * per + 0.75);
  let t0 = 0;
  for (let k = 0; k < nb; k++) {
    const u = k / Math.max(1, nb - 1);
    const f = f0 * (1 + 0.14 * Math.sin(Math.PI * Math.min(1, u * 2.2)) - chute * u) * (1 + gigue * (r() - 0.5) * 2);
    const d = per * (0.62 + 0.16 * r());
    ajouter(b, syllabe(f, d, v, vol * (1 - 0.45 * u) * (0.85 + 0.3 * r()), graine + k * 3, taille, souffle), t0);
    t0 += per * (1 + 0.18 * (r() - 0.5));
  }
  if (reprise) ajouter(b, bande(0.34, graine + 91, (t) => 900 + 1500 * t, 1.1, (t) => Math.sin((Math.PI * t) / 0.34) ** 1.4 * 0.22 * vol), t0 + 0.02);
  return b;
}
function rireBoulangere() {
  const b = buf(2.6);
  ajouter(b, rire({ f0: 430, nb: 8, per: 0.155, v: "a", graine: 95000, taille: 1.15, chute: 0.34 }), 0);
  ajouter(b, rire({ f0: 500, nb: 5, per: 0.15, v: "a", graine: 95050, taille: 1.15, chute: 0.3, vol: 0.34 }), 1.5);
  return fondu(salle(b, 0.28, 0.8, 0.5), 0.003, 0.4);
}
function rirePapi() {
  const b = buf(2.4);
  ajouter(b, rire({ f0: 148, nb: 6, per: 0.21, v: "o", graine: 95100, taille: 0.95, chute: 0.25, vol: 0.75, souffle: 0.5 }), 0);
  ajouter(b, rire({ f0: 168, nb: 4, per: 0.19, v: "a", graine: 95140, taille: 0.95, chute: 0.3, vol: 0.45 }), 1.42);
  ajouter(b, osc(1.6, () => 74, (t) => 0.1 * Math.sin((Math.PI * t) / 1.6) * (0.5 + 0.5 * Math.sin(TAU * 4.8 * t))), 0);
  return fondu(salle(b, 0.2, 0.74, 0.3), 0.003, 0.35);
}
function rirePapa() {
  const b = buf(1.9);
  ajouter(b, rire({ f0: 185, nb: 8, per: 0.17, v: "a", graine: 95200, taille: 1.0, chute: 0.3, vol: 0.6 }), 0);
  return fondu(salle(b, 0.2, 0.74, 0.3), 0.003, 0.35);
}
function rireFamille() {
  const b = buf(2.5);
  ajouter(b, rire({ f0: 150, nb: 9, per: 0.2, v: "o", graine: 95300, taille: 0.95, vol: 0.55 }), 0);
  ajouter(b, rire({ f0: 380, nb: 11, per: 0.155, v: "a", graine: 95330, taille: 1.15, vol: 0.4 }), 0.08);
  ajouter(b, rire({ f0: 520, nb: 12, per: 0.14, v: "i", graine: 95360, taille: 1.25, vol: 0.4 }), 0.16);
  ajouter(b, rire({ f0: 196, nb: 9, per: 0.18, v: "a", graine: 95390, taille: 1.0, vol: 0.38 }), 0.12);
  return fondu(salle(b, 0.24, 0.78, 0.4), 0.003, 0.45);
}
function foule(sec: number, nb: number, graine: number, vol: number) {
  const b = buf(sec + 0.6);
  const r = rng(graine);
  for (let k = 0; k < nb; k++) {
    const h = r();
    ajouter(b, rire({ f0: h < 0.4 ? 140 + 70 * r() : 300 + 240 * r(), nb: 5 + Math.floor(5 * r()), per: 0.14 + 0.06 * r(), v: (["a", "o", "e", "i"] as const)[Math.floor(r() * 4)], graine: graine + 40 + k * 60, taille: h < 0.4 ? 0.95 : 1.18, vol: vol * (0.5 + 0.5 * r()) }), r() * Math.max(0.1, sec - 1.5));
  }
  return passeBas(b, () => 4600);
}
const rireVille = () => fondu(salle(foule(3.6, 22, 95400, 0.3), 0.5, 0.86, 1.0), 0.08, 1.0);
function gloussement() {
  const b = buf(1.6);
  ajouter(b, rire({ f0: 560, nb: 8, per: 0.115, v: "i", graine: 95500, taille: 1.25, vol: 0.5, chute: 0.12, gigue: 0.12 }), 0);
  ajouter(b, rire({ f0: 610, nb: 8, per: 0.108, v: "i", graine: 95560, taille: 1.28, vol: 0.45, chute: 0.1, gigue: 0.14 }), 0.12);
  return fondu(salle(b, 0.16, 0.7, 0.2), 0.003, 0.25);
}
/** Le rire FORCÉ de Tom : « ha… ha… ha », trop régulier puis cassé, sans joie, la voix qui tremble, un hoquet. */
function rireTom() {
  const b = buf(2.5);
  ([[0, 455, 0.17, 0.5], [0.3, 440, 0.16, 0.46], [0.6, 428, 0.17, 0.42], [1.18, 470, 0.15, 0.4], [1.44, 418, 0.2, 0.3]] as Array<[number, number, number, number]>).forEach(([t0, f, d, v], k) => {
    const s = syllabe(f, d, k === 3 ? "e" : "a", v, 95600 + k, 1.3, 0.75);
    for (let i = 0; i < s.length; i++) s[i] *= 0.72 + 0.28 * Math.sin((TAU * 19 * i) / SR);
    ajouter(b, s, t0);
  });
  ajouter(b, bande(0.22, 95690, (t) => 1400 + 5200 * t, 1.4, (t) => Math.sin((Math.PI * t) / 0.22) ** 1.3 * 0.16), 1.86);
  return fondu(salle(b, 0.35, 0.82, 0.6), 0.003, 0.4);
}
function pouffe() {
  const b = buf(0.9);
  ajouter(b, bande(0.2, 95700, (t) => 700 + 1200 * t, 0.9, (t) => att(t, 0.01) * expo(t, 0.05) * 0.8), 0);
  ajouter(b, bande(0.16, 95701, () => 1000, 0.9, (t) => att(t, 0.01) * expo(t, 0.045) * 0.6), 0.26);
  ajouter(b, rire({ f0: 420, nb: 3, per: 0.13, v: "e", graine: 95710, taille: 1.2, vol: 0.3, reprise: false }), 0.4);
  return fondu(salle(b, 0.25, 0.76, 0.3), 0.002, 0.2);
}
function fouRire() {
  const b = buf(3.1);
  ajouter(b, rire({ f0: 540, nb: 15, per: 0.135, v: "a", graine: 95800, taille: 1.28, vol: 0.55, chute: 0.22, gigue: 0.12 }), 0);
  ajouter(b, rire({ f0: 390, nb: 13, per: 0.155, v: "a", graine: 95860, taille: 1.15, vol: 0.5, chute: 0.28, gigue: 0.1 }), 0.05);
  ajouter(b, rire({ f0: 640, nb: 5, per: 0.12, v: "i", graine: 95920, taille: 1.3, vol: 0.32 }), 2.15);
  return fondu(salle(b, 0.28, 0.8, 0.5), 0.003, 0.5);
}
function grogne() {
  const b = buf(0.95);
  for (const [f, v, t0, tl] of [[190, 0.5, 0, 1], [360, 0.34, 0.05, 1.18]]) {
    const s = osc(0.75, (t) => f * (1.12 - 0.42 * (t / 0.75)), (t) => Math.sin((Math.PI * t) / 0.75) ** 0.8, (ph) => Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.4 * Math.sin(3 * ph) + 0.25 * Math.sin(5 * ph));
    for (const [fc, a, q] of FORM.o) ajouter(b, filtreBande(s, fc * tl, q * 0.6), t0, a * v);
  }
  return fondu(salle(b, 0.18, 0.72, 0.2), 0.01, 0.2);
}

// ------------------------------------------------------------------ Boucles (8 s)
function crepuscule() {
  const v = vent(8, 96000, 380);
  const out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.6;
  // grillons : trilles à deux hauteurs
  for (const [nb, f, vol, dec] of [[10, 4300, 0.1, 0], [8, 3850, 0.07, 0.37], [5, 4700, 0.05, 0.8]] as Array<[number, number, number, number]>) for (let k = 0; k < nb; k++) dansBoucle(out, osc(0.34, () => f, (t) => Math.sin((Math.PI * t) / 0.34) * Math.max(0, Math.sin(TAU * 26 * t)) * vol), dec + (k * 8) / nb);
  // le linge qui claque doucement
  for (const [t0, g] of [[1.4, 1], [3.9, 0.7], [6.3, 0.9]]) dansBoucle(out, froisse(0.4, 96010 + Math.round(t0 * 10), 620, 0.3 * g), t0);
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 7000));
}
function cave() {
  const v = vent(8, 96100, 140);
  const out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.7 + 0.05 * Math.sin((TAU * 55 * i) / SR) * (0.7 + 0.3 * Math.sin((TAU * 0.25 * i) / SR));
  for (const [t0, f, g] of [[0.9, 1150, 0.3], [3.3, 920, 0.22], [5.1, 1320, 0.26], [6.9, 1010, 0.2]]) {
    const g2 = osc(0.1, (t) => f * (1 + 4 * t), (t) => Math.sin((Math.PI * t) / 0.1) * g);
    for (const [d, a] of [[0, 1], [0.13, 0.4], [0.27, 0.2]]) dansBoucle(out, g2, t0 + d, a);
  }
  return periodique(out, (y) => passeBas(passeHaut(y, 40), () => 3600));
}
function maisonNuit() {
  const v = vent(8, 96200, 220);
  const out = new Float32Array(v.length);
  for (let i = 0; i < out.length; i++) out[i] = v[i] * 0.4;
  for (let k = 0; k < 8; k++) dansBoucle(out, coupBois(k % 2 ? 640 : 760, 0.14, 0.42, 96210 + k, 0.5), k);
  dansBoucle(out, osc(0.5, (t) => 210 + 40 * Math.sin(9 * t), (t) => Math.sin((Math.PI * t) / 0.5) ** 2 * 0.05, (ph) => (((ph / TAU) % 1) ** 5) * 2 - 0.33), 5.35);
  return periodique(out, (y) => passeBas(passeHaut(y, 50), () => 4000));
}

// ------------------------------------------------------------------ Lumière
/** « Fwoom » : souffle chaleureux qui s'ouvre, accord doux, grelots. */
function fwoom(ton = 0, vif = 1) {
  const b = buf(1.5);
  ajouter(b, bande(0.8, 96300, (t) => 260 + 1500 * Math.min(1, t / 0.16) * expo(t, 0.5), 0.8, (t) => att(t, 0.05) * expo(t, 0.2) * 0.85), 0);
  ajouter(b, osc(0.6, (t) => 80 + 70 * Math.min(1, t / 0.12), (t) => att(t, 0.03) * expo(t, 0.16) * 0.55), 0);
  ajouter(b, nappe([mf(60 + ton), mf(67 + ton), mf(72 + ton)], 1.2, { att: 0.05, rel: 0.8, vol: 0.2, graine: 96301 }), 0.03);
  const r = rng(96310);
  for (let k = 0; k < 7; k++) ajouter(b, clocheN(mf([84, 91, 88, 96, 93, 100, 95][k] + ton), 0.8, PARTIELS_CHAUDE, 0.22, { frappe: 0.1, brillance: 9000 }), 0.05 + k * 0.045 + 0.02 * r(), 0.075 * vif);
  return fondu(salle(b, 0.28, 0.82, 0.5), 0.002, 0.5);
}
function eteint() {
  const b = buf(1.5);
  ajouter(b, bande(1.3, 96400, (t) => 1700 * expo(t, 0.45) + 180, 0.8, (t) => att(t, 0.08) * expo(t, 0.42) * 0.6), 0);
  ajouter(b, osc(1.3, (t) => 250 * expo(t, 0.7) + 55, (t) => att(t, 0.05) * expo(t, 0.4) * 0.4), 0);
  for (let k = 0; k < 4; k++) ajouter(b, clocheN(mf([88, 84, 79, 72][k]), 0.8, PARTIELS_CHAUDE, 0.25, { frappe: 0.08, brillance: 5000 }), k * 0.14, 0.07);
  return fondu(salle(b, 0.3, 0.82, 0.5), 0.004, 0.5);
}
/** La ville s'allume fenêtre après fenêtre : gamme de fwooms légers qui montent. */
function cascade() {
  const b = buf(2.6);
  const G = [60, 64, 67, 71, 72, 76, 79, 83, 84, 88, 91, 95];
  G.forEach((m, k) => {
    const t0 = 1.35 * (k / G.length) ** 0.85;
    ajouter(b, clocheN(mf(m + 5), 1.2, PARTIELS_CHAUDE, 0.4, { frappe: 0.12, battement: 0.002, brillance: 8000 }), t0, 0.14);
    ajouter(b, bande(0.3, 96500 + k, (t) => 500 + 90 * k + 900 * expo(t, 0.08), 0.8, (t) => att(t, 0.015) * expo(t, 0.07) * 0.3), t0);
  });
  ajouter(b, nappe([mf(53), mf(60), mf(65), mf(69), mf(72)], 2.5, { att: 0.6, rel: 1.1, vol: 0.3, graine: 96520 }), 0.05);
  return fondu(salle(b, 0.36, 0.86, 0.8), 0.002, 0.8);
}
/** L'or monte dans la maison : grande vague qui s'ouvre. */
function vague() {
  const d = 1.9;
  const b = buf(d);
  ajouter(b, bande(d, 96600, (t) => 240 + 2600 * (t / d) ** 1.4, 0.8, (t) => Math.sin(Math.PI * Math.min(1, t / d) ** 0.8) ** 1.2 * 0.7), 0);
  ajouter(b, nappe([mf(48), mf(55), mf(60), mf(64), mf(67)], d, { att: 0.5, rel: 0.7, vol: 0.4, graine: 96601 }), 0);
  for (let k = 0; k < 12; k++) ajouter(b, clocheN(mf(72 + [0, 4, 7, 12, 16, 19][k % 6] + (k > 5 ? 5 : 0)), 0.7, PARTIELS_CHAUDE, 0.2, { frappe: 0.1, brillance: 8000 }), 0.15 + k * 0.1, 0.07);
  return fondu(salle(b, 0.3, 0.84, 0.7), 0.01, 0.6);
}

// ------------------------------------------------------------------ Gestes
function baguette() {
  // le mari fait tournoyer sa baguette : deux « swish », puis la croûte qui craque
  const b = buf(1.1);
  for (const [t0, f] of [[0, 900], [0.38, 1200]]) ajouter(b, bande(0.3, 96700 + f, (t) => f * (0.6 + Math.sin((Math.PI * t) / 0.3)), 1.1, (t) => Math.sin((Math.PI * t) / 0.3) ** 2 * 0.5), t0);
  const r = rng(96710);
  for (let k = 0; k < 22; k++) ajouter(b, bande(0.02, 96720 + k, () => 1800 + 2600 * r(), 1.8, (t) => att(t, 0.0004) * expo(t, 0.003) * (0.3 + 0.6 * r())), 0.74 + 0.2 * r());
  return fondu(b, 0.003, 0.05);
}
function plume() {
  const b = buf(0.8);
  for (let k = 0; k < 6; k++) ajouter(b, bande(0.12, 96800 + k, (t) => 3200 + 1600 * (k % 2 ? t / 0.12 : 1 - t / 0.12), 1.1, (t) => Math.sin((Math.PI * t) / 0.12) * 0.42), k * 0.11);
  return fondu(b, 0.003, 0.06);
}
function crayon() {
  const b = buf(1.1);
  const r = rng(96900);
  for (let k = 0; k < 13; k++) {
    const d = 0.05 + 0.03 * r();
    ajouter(b, bande(d, 96910 + k, () => 2300 + 900 * r(), 1.6, (t) => Math.sin((Math.PI * t) / d) * (0.4 + 0.3 * r())), k * 0.08);
  }
  return fondu(b, 0.002, 0.05);
}
function cuillere() {
  const b = buf(0.9);
  for (const [t0, f, v] of [[0, 2350, 0.6], [0.24, 2050, 0.45], [0.5, 2500, 0.5]]) ajouter(b, clocheN(f, 0.5, [[1, 1, 1], [2.7, 0.5, 0.5], [4.6, 0.25, 0.3]], 0.09, { frappe: 0.3, brillance: 8000 }), t0, v * 0.7);
  return fondu(salle(b, 0.18, 0.72, 0.2), 0.001, 0.12);
}
/** « Ploc » : la cuillère dans l'oreille ; un ressort triste. */
function oreille() {
  const b = buf(0.95);
  ajouter(b, osc(0.09, (t) => 320 + 5200 * t, (t) => Math.sin((Math.PI * t) / 0.09) * 0.9), 0);
  ajouter(b, osc(0.7, (t) => (300 - 150 * (t / 0.7)) * (1 + 0.09 * Math.sin(TAU * 13 * t)), (t) => att(t, 0.01) * expo(t, 0.22) * 0.5, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph)), 0.12);
  return fondu(salle(b, 0.15, 0.7, 0.2), 0.001, 0.15);
}
function savon() {
  const b = buf(1.2);
  const r = rng(97000);
  for (let k = 0; k < 17; k++) {
    const f = 380 + 1100 * r();
    ajouter(b, osc(0.07, (t) => f * (1 + 7 * t), (t) => Math.sin((Math.PI * t) / 0.07) * 0.35), 0.95 * r());
  }
  ajouter(b, osc(0.16, (t) => 240 + 2600 * t, (t) => Math.sin((Math.PI * t) / 0.16) * 0.6), 0);
  return fondu(salle(b, 0.18, 0.72, 0.2), 0.002, 0.12);
}
function bois() {
  const b = buf(0.6);
  ajouter(b, coupBois(230, 0.4, 0.9, 97100, 1.1), 0);
  ajouter(b, coupBois(310, 0.25, 0.4, 97101, 0.8), 0.11);
  return fondu(salle(b, 0.2, 0.72, 0.2), 0.001, 0.1);
}
function page() {
  const b = buf(0.75);
  ajouter(b, froisse(0.42, 97200, 2700, 0.6), 0);
  ajouter(b, bande(0.12, 97201, (t) => 1800 + 9000 * t, 1.1, (t) => att(t, 0.01) * expo(t, 0.03) * 0.7), 0.34);
  return fondu(b, 0.004, 0.08);
}
/** La comtoise de minuit : deux coups graves. */
function minuit() {
  const b = buf(2.8);
  for (const t0 of [0, 0.95]) ajouter(b, clocheN(mf(50), 2.2, PARTIELS_BRONZE, 0.75, { frappe: 0.25, battement: 0.003, brillance: 3200 }), t0, 0.6);
  return fondu(salle(b, 0.35, 0.84, 0.8), 0.002, 0.8);
}
function latte() {
  const b = buf(0.8);
  const g = osc(0.6, (t) => 150 + 70 * Math.sin(7 * t) + 50 * t, (t) => Math.sin((Math.PI * t) / 0.6) ** 1.3 * 0.4, (ph) => (((ph / TAU) % 1) ** 5) * 2 - 0.33);
  ajouter(b, filtreBande(g, 640, 3), 0, 1);
  ajouter(b, filtreBande(g, 1500, 4), 0, 0.5);
  ajouter(b, coupBois(170, 0.14, 0.3, 97300, 0.7), 0.5);
  return fondu(salle(b, 0.2, 0.74, 0.25), 0.004, 0.1);
}
function chaussons() {
  const b = buf(1.3);
  [0, 0.42, 0.84].forEach((t0, k) => {
    ajouter(b, froisse(0.16, 97400 + k, 700, 0.35), t0);
    ajouter(b, osc(0.1, (t) => 105 + 40 * expo(t, 0.01), (t) => att(t, 0.003) * expo(t, 0.025) * 0.5), t0 + 0.05);
  });
  return fondu(b, 0.003, 0.06);
}
function marches() {
  const b = buf(1.7);
  [0, 0.4, 0.8, 1.2].forEach((t0, k) => {
    ajouter(b, coupBois(128 + 9 * (k % 2), 0.3, 0.6, 97500 + k, 1), t0);
    if (k % 2) ajouter(b, latte(), t0 + 0.02, 0.35);
  });
  return fondu(salle(b, 0.28, 0.8, 0.4), 0.001, 0.2);
}
function chaussettes() {
  const b = buf(1.0);
  [0, 0.17, 0.35, 0.52, 0.7].forEach((t0, k) => {
    ajouter(b, osc(0.09, (t) => 170 + 60 * expo(t, 0.01), (t) => att(t, 0.003) * expo(t, 0.022) * 0.55), t0);
    ajouter(b, froisse(0.12, 97600 + k, 1100, 0.22), t0 + 0.02);
  });
  return fondu(salle(b, 0.2, 0.76, 0.2), 0.002, 0.08);
}
function poignee() {
  const b = buf(0.7);
  for (const [t0, f, v] of [[0, 1500, 0.4], [0.2, 1180, 0.55], [0.34, 820, 0.7]]) ajouter(b, clocheN(f, 0.18, [[1, 1, 1], [2.4, 0.6, 0.6], [4.4, 0.3, 0.4]], 0.02, { frappe: 0.6, brillance: 7000 }), t0, v);
  ajouter(b, coupBois(300, 0.1, 0.35, 97700, 0.5), 0.35);
  return fondu(salle(b, 0.3, 0.8, 0.3), 0.001, 0.1);
}
function porte() {
  const b = buf(1.4);
  const g = osc(1.1, (t) => 170 + 120 * Math.sin(t * 3.4) + 70 * t, (t) => Math.sin((Math.PI * t) / 1.1) ** 1.2 * 0.45, (ph) => (((ph / TAU) % 1) ** 5) * 2 - 0.33);
  ajouter(b, filtreBande(g, 720, 3), 0.02, 0.9);
  ajouter(b, filtreBande(g, 1700, 5), 0.02, 0.5);
  ajouter(b, coupBois(140, 0.3, 0.4, 97800, 1.2), 0);
  return fondu(salle(b, 0.35, 0.84, 0.6), 0.002, 0.3);
}
function renifle() {
  const b = buf(0.7);
  for (const [t0, d, v] of [[0, 0.16, 0.5], [0.25, 0.26, 0.6]]) ajouter(b, bande(d, 97900 + Math.round(t0 * 10), (t) => 1700 + 2600 * (t / d), 1.6, (t) => Math.sin((Math.PI * t) / d) ** 1.2 * v * (0.75 + 0.25 * Math.sin(TAU * 42 * t))), t0);
  return fondu(salle(b, 0.25, 0.78, 0.3), 0.003, 0.1);
}
function coeur() {
  const b = buf(0.85);
  for (const [t0, a] of [[0, 1], [0.27, 0.7]]) ajouter(b, osc(0.3, (t) => 46 + 28 * expo(t, 0.03), (t) => att(t, 0.006) * expo(t, 0.08) * a), t0);
  return fondu(passeBas(b, () => 240), 0.004, 0.1);
}
const montee = () => {
  const b = buf(2.2);
  ajouter(b, riser(2.2), 0, 0.5);
  ajouter(b, osc(2.2, (t) => 58 + 26 * (t / 2.2) ** 2, (t) => (t / 2.2) ** 2 * 0.5), 0);
  return fondu(b, 0.02, 0.012);
};
/** L'accent du retournement : coup grave feutré, accord mineur qui se fendille, une petite boîte à musique cassée par-dessus. */
function sting() {
  const b = buf(4.6);
  ajouter(b, osc(2.0, (t) => 39 + 36 * expo(t, 0.045), (t) => att(t, 0.002) * expo(t, 0.6) * 0.9), 0);
  ajouter(b, bruit(0.4, 98000, () => 420, (t) => att(t, 0.001) * expo(t, 0.1) * 0.2), 0);
  ajouter(b, nappe([mf(38), mf(50), mf(57), mf(60), mf(65)], 2.2, { att: 0.03, rel: 0.9, vol: 0.46, graine: 98001 }), 0.01);
  ajouter(b, nappe([mf(43), mf(50), mf(58), mf(62), mf(69)], 2.6, { att: 0.6, rel: 1.4, vol: 0.36, graine: 98002 }), 1.3);
  for (const [t0, n, v] of [[0.02, 81, 1], [0.42, 77, 0.8], [0.82, 76, 0.75], [1.36, 74, 0.8], [2.1, 69, 0.6]]) ajouter(b, clocheN(mf(n), 1.8, PARTIELS_CHAUDE, 0.45, { frappe: 0.18, battement: 0.004, brillance: 6500 }), t0, 0.16 * v);
  return fondu(salle(b, 0.34, 0.86, 1.2), 0.001, 1.0);
}
const whoosh = () => fondu(bande(0.6, 98100, (t) => 350 + 1700 * Math.sin((Math.PI * t) / 0.6), 0.9, (t) => Math.sin((Math.PI * t) / 0.6) ** 2 * 0.6), 0.004, 0.08);
function assise() {
  const b = buf(0.6);
  ajouter(b, coupBois(180, 0.3, 0.6, 98200, 0.9), 0.05);
  ajouter(b, froisse(0.4, 98201, 800, 0.4), 0);
  return fondu(salle(b, 0.25, 0.78, 0.3), 0.003, 0.12);
}
function secoue() {
  const b = buf(0.6);
  for (let k = 0; k < 5; k++) ajouter(b, froisse(0.1, 98300 + k, 1500 + 300 * (k % 2), 0.5), k * 0.085);
  return fondu(b, 0.003, 0.05);
}
function carillon() {
  const b = buf(3.8);
  [[0, 65], [0.34, 72], [0.68, 69], [1.02, 77], [1.5, 81], [1.5, 84]].forEach(([t0, n]) => ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.12, battement: 0.002, brillance: 6000 }), t0, 0.22));
  ajouter(b, nappe([mf(53), mf(60), mf(65), mf(69)], 3.2, { att: 0.5, rel: 1.6, vol: 0.16, graine: 98400 }), 0.3);
  return fondu(salle(b, 0.3, 0.84, 0.6), 0.002, 0.9);
}

export function genererRires(dir: string) {
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, 0.7); // crête ≈ −3 dBFS
  w("crepuscule", crepuscule());
  w("cave", cave());
  w("maison-nuit", maisonNuit());
  w("rire-boulangere", rireBoulangere());
  w("rire-papi", rirePapi());
  w("rire-papa", rirePapa());
  w("rire-famille", rireFamille());
  w("rire-ville", rireVille());
  w("rire-tom", rireTom());
  w("gloussement", gloussement());
  w("pouffe", pouffe());
  w("fou-rire", fouRire());
  w("grogne", grogne());
  w("fwoom", fwoom());
  w("fwoom-2", fwoom(4));
  w("fwoom-3", fwoom(7));
  w("eteint", eteint());
  w("cascade", cascade());
  w("vague", vague());
  w("baguette", baguette());
  w("plume", plume());
  w("crayon", crayon());
  w("cuillere", cuillere());
  w("oreille", oreille());
  w("savon", savon());
  w("bois", bois());
  w("page", page());
  w("minuit", minuit());
  w("latte", latte());
  w("chaussons", chaussons());
  w("marches", marches());
  w("chaussettes", chaussettes());
  w("poignee", poignee());
  w("porte", porte());
  w("renifle", renifle());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("whoosh", whoosh());
  w("assise", assise());
  w("secoue", secoue());
  w("carillon", carillon());
}
