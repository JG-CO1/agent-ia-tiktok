/**
 * Bruitages du conte « Règle n°15 de la ville : une peur = une mèche blanche » (meches) : 100 % synthétisés (déterministes, aucun
 * échantillon externe, AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant). Doux, jamais effrayants.
 *   tchiing : une mèche qui blanchit (scintillement cristallin qui monte) ; tchiing-chaud : une mèche qui redevient brune (même geste,
 *   descendant, timbre chaud) ; glissade : semelles qui dérapent sur les pavés et petite chute ; pas-pave : quatre pas sur les pavés ;
 *   course-pave : une course rapide sur les pavés ; bus-moteur : le bus qui démarre et s'éloigne (moteur grave, ronronnement) ;
 *   bus-portes : portes pneumatiques (soupir d'air, clac) ; feuilles-saut : un corps qui tombe dans un tas de feuilles mortes ;
 *   glace-craque : la glace du lac qui craque (claquements qui filent, résonance grave) ; velo-roue : roue libre du BMX qui cliquette
 *   (descente) ; velo-derape : le dérapage du vélo sur les pavés ; rires : rires d'enfants lointains, sans aucun mot (souffles rythmés,
 *   filtrés) ; peigne : un peigne de métal passé dans les cheveux (dents qui grattent) ; cadran : l'aiguille de l'appareil qui file
 *   (tic-tic-tic) et le bip ; bip-bas : le bip plus doux (98 %) ; page : une page de carnet qu'on tourne ; porte-chambre : une porte de
 *   chambre qui s'ouvre ; coeur : deux battements feutrés ; montee : tension qui monte ; sting : l'accent ORIGINAL de « Ils sont blancs à
 *   cause de moi » (coup grave, nappe dissonante qui se résout, cloches) ; cloche-ecole : la cloche de l'école (deux coups) ; whoosh :
 *   passage d'air ; vent-toit : rafale de vent sur un toit ; carillon : carillon léger de la fin (motif ORIGINAL).
 *   Boucles : ville-lac (après-midi : rumeur légère, eau qui clapote au loin, oiseaux discrets), cour (murmure d'enfants sans mots),
 *   nuit (vent faible, grillon lointain), chambre (silence habité : bourdonnement de lampe, horloge douce).
 * Générés par `npx tsx scripts/gen-sfx-meches.ts` dans video/public/sfx/meches/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, murmure, vent, periodique, passeBas, passeHaut, cloche as clocheN, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe } from "./synth-numbers";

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

/** Une mèche qui blanchit : scintillement cristallin qui monte, souffle clair (≈ 1,6 s). */
function tchiing(descend = false) {
  const dur = 1.7;
  const b = buf(dur);
  const notes = descend ? [88, 84, 81, 76, 72] : [76, 81, 84, 88, 93];
  const r = rng(descend ? 88100 : 88000);
  notes.forEach((n, k) => {
    const t0 = 0.02 + k * 0.07 + r() * 0.01;
    ajouter(b, clocheN(mf(n), 1.2, descend ? PARTIELS_CHAUDE : PARTIELS_BRONZE, descend ? 0.35 : 0.28, { frappe: 0.12, battement: 0.003, brillance: descend ? 3500 : 8000 }), t0, 0.22);
  });
  ajouter(b, bande(0.6, descend ? 88101 : 88001, (t) => (descend ? 6000 - 3000 * (t / 0.6) : 3000 + 4500 * (t / 0.6)), 1.2, (t) => Math.sin((Math.PI * t) / 0.6) ** 2 * 0.18), 0);
  return fondu(salle(b, 0.3, 0.8, 0.6), 0.001, 0.4);
}
/** Semelles qui dérapent sur les pavés, petite chute sur les fesses. */
function glissade() {
  const dur = 1.1;
  const b = buf(dur);
  ajouter(b, bande(0.45, 88010, (t) => 1800 + 900 * Math.sin((TAU * t) / 0.9), 2.2, (t) => lisse(t / 0.04) * lisse((0.45 - t) / 0.1) * 0.45), 0);
  ajouter(b, osc(0.3, (t) => 85 + 40 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.06) * 0.8), 0.42);
  ajouter(b, bande(0.08, 88011, () => 700, 1.0, (t) => att(t, 0.0005) * expo(t, 0.02) * 0.5), 0.42);
  return fondu(salle(b, 0.1, 0.55, 0.2), 0.002, 0.12);
}
/** Pas sur les pavés (n pas, période per). */
function pas(n: number, per: number, graine: number, vol = 1) {
  const dur = per * n + 0.3;
  const b = buf(dur);
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const t0 = k * per + r() * 0.02;
    const a = (0.7 + 0.3 * r()) * vol;
    ajouter(b, osc(0.09, (t) => 120 + 60 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.022) * 0.7 * a), t0);
    ajouter(b, bande(0.05, graine + 1 + k, () => 1500 + 700 * r(), 1.3, (t) => att(t, 0.0004) * expo(t, 0.012) * 0.5 * a), t0);
    ajouter(b, bande(0.04, graine + 40 + k, () => 3200, 1.8, (t) => att(t, 0.0004) * expo(t, 0.008) * 0.15 * a), t0 + 0.05);
  }
  return fondu(salle(b, 0.12, 0.6, 0.2), 0.001, 0.1);
}
/** Le bus démarre et s'éloigne : moteur grave qui monte en régime, puis s'éloigne (≈ 4,5 s). */
function busMoteur() {
  const dur = 4.6;
  const b = buf(dur);
  const reg = (t: number) => 34 + 22 * lisse(t / 1.6) + 8 * lisse((t - 2.0) / 1.5);
  const vol = (t: number) => lisse(t / 0.3) * (1 - 0.75 * lisse((t - 1.8) / 2.6));
  ajouter(b, osc(dur, reg, (t) => vol(t) * 0.55, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph)), 0);
  ajouter(b, bruit(dur, 88020, (t) => 260 + 140 * lisse(t / 1.6), (t) => vol(t) * 0.5), 0);
  ajouter(b, bande(dur, 88021, (t) => 900 + 300 * lisse(t / 1.6), 0.8, (t) => vol(t) * 0.12), 0);
  return fondu(salle(passeBas(b, (t) => 2400 - 1600 * lisse((t - 1.8) / 2.6)), 0.12, 0.6, 0.4), 0.05, 0.6);
}
/** Portes pneumatiques du bus : soupir d'air, glissement, clac. */
function busPortes() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bruit(0.55, 88030, (t) => 5000 - 3000 * (t / 0.55), (t) => att(t, 0.01) * expo(t, 0.18) * 0.6), 0);
  ajouter(b, bande(0.35, 88031, () => 800, 1.2, (t) => lisse(t / 0.05) * lisse((0.35 - t) / 0.1) * 0.3), 0.2);
  ajouter(b, osc(0.12, (t) => 160 + 60 * expo(t, 0.01), (t) => att(t, 0.0006) * expo(t, 0.03) * 0.8), 0.58);
  ajouter(b, bande(0.04, 88032, () => 2400, 2, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.4), 0.58);
  return fondu(salle(b, 0.1, 0.55, 0.2), 0.003, 0.12);
}
/** Un corps qui tombe dans un tas de feuilles mortes : souffle, impact feutré, froissement abondant. */
function feuillesSaut() {
  const dur = 1.9;
  const b = buf(dur);
  ajouter(b, bande(0.35, 88040, (t) => 500 + 1200 * (t / 0.35), 0.7, (t) => (t / 0.35) ** 2 * 0.25), 0);
  ajouter(b, osc(0.25, (t) => 70 + 30 * expo(t, 0.02), (t) => att(t, 0.002) * expo(t, 0.06) * 0.6), 0.35);
  const r = rng(88041);
  for (let k = 0; k < 90; k++) {
    const l = 0.03 + r() * 0.05;
    const t0 = 0.33 + r() ** 1.6 * 1.3;
    ajouter(b, bande(l, 88042 + k, () => 2000 + 3200 * r(), 1.2, (t) => lisse(t / 0.006) * lisse((l - t) / 0.015) * (0.12 + 0.22 * r()) * (1 - (t0 - 0.33) / 1.5)), t0);
  }
  return fondu(salle(b, 0.08, 0.55, 0.2), 0.004, 0.25);
}
/** La glace du lac qui craque : claquements qui filent au loin, résonance grave métallique (≈ 2,2 s). */
function glaceCraque() {
  const dur = 2.3;
  const b = buf(dur);
  const r = rng(88140);
  for (let k = 0; k < 14; k++) {
    const t0 = (k / 14) ** 0.8 * 0.5 + r() * 0.02;
    ajouter(b, bande(0.02, 88141 + k, () => 1600 + 3600 * r(), 2.5, (t) => att(t, 0.0002) * expo(t, 0.004) * (0.5 + 0.4 * r()) * (1 - k / 20)), t0);
  }
  // le « piou » caractéristique de la glace : chirp descendant, résonant
  ajouter(b, osc(1.2, (t) => 2400 * Math.exp(-t * 3.2) + 180, (t) => att(t, 0.002) * expo(t, 0.35) * 0.32), 0.05);
  ajouter(b, osc(1.0, (t) => 1500 * Math.exp(-t * 2.4) + 140, (t) => att(t, 0.002) * expo(t, 0.3) * 0.22), 0.32);
  ajouter(b, osc(1.6, () => 62, (t) => att(t, 0.004) * expo(t, 0.45) * 0.4), 0.04);
  return fondu(salle(b, 0.3, 0.84, 0.8), 0.0005, 0.4);
}
/** Roue libre du BMX qui cliquette, souffle de vitesse (≈ 2 s). */
function veloRoue() {
  const dur = 2.1;
  const b = buf(dur);
  let t = 0.02;
  let k = 0;
  const r = rng(88160);
  while (t < dur - 0.1) {
    ajouter(b, bande(0.008, 88161 + (k % 40), () => 4200 + 600 * r(), 3, (u) => att(u, 0.0002) * expo(u, 0.0018) * 0.35), t);
    t += 0.028 - 0.01 * (t / dur);
    k++;
  }
  ajouter(b, bruit(dur, 88200, (u) => 600 + 900 * (u / dur), (u) => lisse(u / 0.3) * lisse((dur - u) / 0.3) * 0.35), 0);
  return fondu(b, 0.004, 0.2);
}
/** Le dérapage du BMX sur les pavés : crissement de pneu, gravillons. */
function veloDerape() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.7, 88210, (t) => 1400 + 500 * Math.sin((TAU * t) / 0.7), 3.0, (t) => lisse(t / 0.03) * lisse((0.7 - t) / 0.2) * 0.5), 0);
  ajouter(b, bruit(0.7, 88211, () => 3000, (t) => lisse(t / 0.03) * lisse((0.7 - t) / 0.2) * 0.25), 0);
  const r = rng(88212);
  for (let k = 0; k < 20; k++) ajouter(b, bande(0.015, 88213 + k, () => 3000 + 3000 * r(), 2, (t) => att(t, 0.0002) * expo(t, 0.004) * 0.18), 0.1 + r() * 0.8);
  return fondu(salle(b, 0.1, 0.55, 0.2), 0.002, 0.15);
}
/** Rires d'enfants lointains, sans aucun mot : souffles rythmés « ha-ha » filtrés, plusieurs enfants (≈ 2,4 s). */
function rires() {
  const dur = 2.4;
  const b = buf(dur);
  const r = rng(88240);
  for (let v = 0; v < 4; v++) {
    const f0 = 380 + v * 70 + r() * 40;
    const t1 = 0.05 + v * 0.18 + r() * 0.1;
    const n = 4 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const t0 = t1 + k * (0.15 + 0.02 * r());
      const l = 0.1;
      ajouter(b, bande(l, 88241 + v * 10 + k, () => f0 * 2.2, 2.0, (t) => lisse(t / 0.01) * expo(t, 0.04) * 0.25), t0);
      ajouter(b, osc(l, (t) => f0 * (1 - 0.15 * (t / l)) * (1 - 0.04 * k), (t) => lisse(t / 0.01) * expo(t, 0.035) * 0.12, (ph) => Math.sin(ph) + 0.3 * Math.sin(2 * ph)), t0);
    }
  }
  return fondu(salle(passeBas(b, () => 2600), 0.25, 0.75, 0.4), 0.004, 0.3);
}
/** Un peigne de métal passé dans les cheveux (deux passes : dents qui grattent, petit tintement). */
function peigne() {
  const dur = 1.5;
  const b = buf(dur);
  for (const t1 of [0.0, 0.62]) {
    const r = rng(88270 + t1 * 10);
    for (let k = 0; k < 30; k++) ajouter(b, bande(0.006, 88271 + k + t1 * 100, () => 5200 + 1500 * r(), 3, (t) => att(t, 0.0002) * expo(t, 0.0015) * 0.3), t1 + k * 0.014);
    ajouter(b, bruit(0.45, 88300 + t1 * 10, () => 7000, (t) => Math.sin((Math.PI * t) / 0.45) * 0.12), t1);
  }
  ajouter(b, clocheN(mf(96), 0.8, PARTIELS_BRONZE, 0.2, { frappe: 0.1, battement: 0.002, brillance: 9000 }), 0.45, 0.06);
  return fondu(salle(b, 0.12, 0.6, 0.2), 0.001, 0.12);
}
/** L'aiguille de l'appareil qui file (tic-tic-tic de plus en plus vite) puis le bip de lecture. */
function cadran(doux = false) {
  const dur = 1.5;
  const b = buf(dur);
  const r = rng(88320);
  const n = doux ? 5 : 14;
  for (let k = 0; k < n; k++) {
    const t0 = doux ? k * 0.09 : 0.65 * (1 - Math.pow(1 - k / n, 1.8));
    ajouter(b, bande(0.01, 88321 + k, () => 3000 + 300 * r(), 4, (t) => att(t, 0.0002) * expo(t, 0.002) * 0.4), t0);
  }
  const tb = doux ? 0.55 : 0.75;
  const fb = doux ? 1320 : 1760;
  ajouter(b, osc(0.32, () => fb, (t) => lisse(t / 0.005) * lisse((0.32 - t) / 0.02) * 0.32, (ph) => Math.sin(ph) + 0.15 * Math.sin(3 * ph)), tb);
  if (!doux) ajouter(b, osc(0.18, () => fb, (t) => lisse(t / 0.005) * lisse((0.18 - t) / 0.02) * 0.22), tb + 0.4);
  return fondu(salle(b, 0.1, 0.5, 0.2), 0.001, 0.1);
}
/** Une page de carnet qu'on tourne (frottement de papier, claque douce). */
function page() {
  const dur = 0.75;
  const b = buf(dur);
  ajouter(b, bande(0.4, 88340, (t) => 2500 + 2500 * Math.sin((Math.PI * t) / 0.4), 0.9, (t) => Math.sin((Math.PI * t) / 0.4) ** 1.5 * 0.4), 0);
  ajouter(b, bande(0.06, 88341, () => 1200, 1, (t) => att(t, 0.001) * expo(t, 0.015) * 0.35), 0.38);
  return fondu(salle(b, 0.06, 0.5, 0.12), 0.003, 0.08);
}
/** Une porte de chambre qui s'ouvre (loquet, grincement doux). */
function porteChambre() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.05, 88350, () => 2600, 1.6, (t) => att(t, 0.0004) * expo(t, 0.007) * 0.55), 0);
  ajouter(b, osc(0.04, () => 1100, (t) => att(t, 0.0003) * expo(t, 0.008) * 0.3), 0.02);
  ajouter(b, osc(0.75, (t) => 330 + 110 * Math.sin(TAU * 0.9 * t) + 25 * Math.sin(TAU * 13 * t), (t) => lisse(t / 0.12) * lisse((0.75 - t) / 0.25) * 0.1, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0.1);
  ajouter(b, bande(0.6, 88351, () => 500, 0.8, (t) => lisse(t / 0.1) * lisse((0.6 - t) / 0.3) * 0.2), 0.12);
  return fondu(salle(b, 0.15, 0.6, 0.25), 0.002, 0.15);
}
/** Deux battements de cœur feutrés. */
function coeur() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.25, 0.6]] as Array<[number, number]>) ajouter(b, osc(0.25, (t) => 50 + 22 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.055) * a), t0);
  return fondu(passeBas(b, () => 240), 0.002, 0.2);
}
/** Tension qui monte (≈ 2,6 s). */
function montee() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, riser(dur, false), 0, 0.55);
  ajouter(b, osc(dur, (t) => 52 + 8 * (t / dur), (t) => (t / dur) ** 1.5 * lisse((dur - t) / 0.3) * 0.35), 0);
  return fondu(salle(b, 0.2, 0.7, 0.5), 0.01, 0.3);
}
/** STING original (« Ils sont blancs à cause de moi ») : coup grave, nappe dissonante (ré, mi bémol) qui se résout (ré mineur), cloches. */
function sting() {
  const dur = 4.0;
  const b = buf(dur);
  ajouter(b, osc(1.6, (t) => 42 + 30 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.5) * 0.9), 0);
  ajouter(b, bruit(0.5, 88360, () => 700, (t) => att(t, 0.001) * expo(t, 0.12) * 0.25), 0);
  ajouter(b, nappe([mf(50), mf(51), mf(57), mf(62)], 1.5, { att: 0.04, rel: 0.6, vol: 0.5, graine: 88361 }), 0.02);
  ajouter(b, nappe([mf(50), mf(53), mf(57), mf(62), mf(65)], 2.5, { att: 0.5, rel: 1.4, vol: 0.42, graine: 88362 }), 1.15);
  for (const [t0, n] of [[0.0, 74], [1.25, 77], [1.55, 81]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.2, battement: 0.002, brillance: 5000 }), t0, 0.18);
  return fondu(salle(b, 0.3, 0.84, 1.2), 0.001, 0.8);
}
/** La cloche de l'école (deux coups, au loin). */
function clocheEcole() {
  const dur = 3.0;
  const b = buf(dur);
  for (const t0 of [0, 0.75]) ajouter(b, clocheN(mf(72), 2.2, PARTIELS_BRONZE, 0.9, { frappe: 0.25, battement: 0.003, brillance: 3500 }), t0, 0.35);
  return fondu(salle(passeBas(b, () => 4000), 0.35, 0.85, 1.0), 0.001, 0.6);
}
/** Passage d'air (coupe forte), ≈ 0,7 s. */
function whoosh() {
  const dur = 0.75;
  return fondu(bande(dur, 88370, (t) => 400 + 1800 * Math.sin((Math.PI * t) / dur), 0.9, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.6), 0.004, 0.1);
}
/** Une rafale de vent sur le toit (≈ 2,2 s). */
function ventToit() {
  const dur = 2.3;
  const b = buf(dur);
  ajouter(b, bande(dur, 88380, (t) => 500 + 500 * Math.sin((Math.PI * t) / dur), 1.0, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.5), 0);
  ajouter(b, bande(dur, 88381, (t) => 1400 + 800 * Math.sin((Math.PI * t) / dur), 2.0, (t) => Math.sin((Math.PI * t) / dur) ** 3 * 0.18), 0);
  return fondu(b, 0.01, 0.3);
}
/** Carillon léger de la fin (motif ORIGINAL en ré). */
function carillon() {
  const dur = 4.0;
  const b = buf(dur);
  for (const [t0, n] of [[0, 74], [0.36, 78], [0.72, 81], [1.08, 79], [1.6, 78], [2.0, 74]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 1.8, PARTIELS_BRONZE, 0.5, { frappe: 0.2, battement: 0.002, brillance: 4500 }), t0, 0.22);
  return fondu(salle(b, 0.3, 0.84, 1.0), 0.001, 0.6);
}
/** Boucle (8 s) de l'après-midi au bord du lac : rumeur légère, clapotis lointain, quelques oiseaux discrets. */
function villeLac() {
  const m = murmure(8, 88400, 8);
  const v = vent(8, 88401, 380);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.35 + v[i] * 0.35;
  const r = rng(88402);
  for (let k = 0; k < 16; k++) ajouter(out, bande(0.12, 88403 + k, () => 700 + 400 * r(), 2, (t) => Math.sin((Math.PI * t) / 0.12) * 0.05), 0.2 + r() * 7.5);
  for (let k = 0; k < 4; k++) {
    const t0 = 0.6 + k * 1.9 + r() * 0.4;
    const f0 = 3200 + 800 * r();
    for (let j = 0; j < 3; j++) ajouter(out, osc(0.07, (t) => f0 + 900 * Math.sin((TAU * t) / 0.14), (t) => Math.sin((Math.PI * t) / 0.07) * 0.025), t0 + j * 0.11);
  }
  return periodique(out, (y) => passeBas(y, () => 5200));
}
/** Boucle (8 s) de la cour : murmure d'enfants, sans aucun mot, un ballon qui rebondit au loin. */
function cour() {
  const m = murmure(8, 88420, 12);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.55;
  for (const t0 of [1.2, 1.75, 2.2, 5.1, 5.6]) ajouter(out, osc(0.1, (t) => 140 + 40 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.02) * 0.06), t0);
  return periodique(out, (y) => passeBas(y, () => 3000));
}
/** Boucle (8 s) de la nuit : vent faible, un grillon très lointain. */
function nuit() {
  const v = vent(8, 88440, 280);
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] * 0.5;
  for (let k = 0; k < 6; k++) {
    const t0 = 0.4 + k * 1.3;
    for (let j = 0; j < 3; j++) ajouter(out, osc(0.04, () => 4400, (t) => Math.sin((Math.PI * t) / 0.04) * 0.018), t0 + j * 0.06);
  }
  return periodique(out, (y) => passeBas(y, () => 5000));
}
/** Boucle (8 s) d'une chambre le soir : bourdonnement très doux de lampe, horloge lointaine, souffle de pièce. */
function chambre() {
  const n = Math.round(8 * SR);
  const out = new Float32Array(n);
  ajouter(out, osc(8, () => 100, () => 0.02, (ph) => Math.sin(ph) + 0.3 * Math.sin(3 * ph)), 0);
  ajouter(out, bruit(8, 88460, () => 400, () => 0.12), 0);
  for (let k = 0; k < 8; k++) ajouter(out, bande(0.02, 88461 + k, () => 2600 + (k % 2) * 400, 3, (t) => att(t, 0.0003) * expo(t, 0.005) * 0.08), 0.1 + k);
  return periodique(out, (y) => passeHaut(y, 40));
}

export function genererMeches(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("tchiing", tchiing(false));
  w("tchiing-chaud", tchiing(true));
  w("glissade", glissade());
  w("pas-pave", pas(4, 0.42, 88500));
  w("course-pave", pas(8, 0.2, 88520, 0.8));
  w("bus-moteur", busMoteur());
  w("bus-portes", busPortes());
  w("feuilles-saut", feuillesSaut());
  w("glace-craque", glaceCraque());
  w("velo-roue", veloRoue());
  w("velo-derape", veloDerape());
  w("rires", rires());
  w("peigne", peigne());
  w("cadran", cadran(false));
  w("bip-bas", cadran(true));
  w("page", page());
  w("porte-chambre", porteChambre());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("cloche-ecole", clocheEcole());
  w("whoosh", whoosh());
  w("vent-toit", ventToit());
  w("carillon", carillon());
  w("ville-lac", villeLac());
  w("cour", cour());
  w("nuit", nuit());
  w("chambre", chambre());
}
void lisse;
