/**
 * Bruitages du conte « Règle n°14 de la ville : un arbre par habitant » : 100 % synthétisés (déterministes, aucun échantillon externe,
 * AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant). Doux, jamais effrayants.
 *   corbeaux : deux cris de corneilles lointaines (timbre rauque, filtré, réverbéré) ; pas-givre : quatre pas sur l'herbe gelée (craquant) ;
 *   bombe-bille : on secoue une bombe de peinture (la bille qui cliquette) ; bombe-pscht : le jet de peinture (deux traits) ;
 *   tampon : un tampon encreur frappé sur une plaque ; metre : le mètre-ruban qu'on déroule puis qui se rembobine ;
 *   valise : une valise posée lourdement sur le seuil ; craquement : le bois qui casse (éclats secs) ; chute-branche : la branche qui
 *   tombe et frappe le sol gelé (impact lourd, rameaux, givre) ; feuilles : bruissement de feuilles (l'érable) ; toux : une toux
 *   douce, étouffée dans le poing ; echelle : l'échelle posée contre l'écorce (deux coups de bois) ; scie : quelques allers-retours de
 *   scie à main ; ruban : un ruban de greffe qu'on serre ; porte : une porte qui s'ouvre ; coeur : deux battements feutrés ;
 *   montee : tension qui monte ; sting : l'accent ORIGINAL de « Tu es né trop tôt » (coup grave, nappe dissonante qui se résout,
 *   cloches) ; pop-bourgeon : le bourgeon qui éclot (petit « pop » et tintement) ; lumiere-feuilles : les feuilles qui s'illuminent une à
 *   une (clochettes qui montent) ; carillon : carillon léger de la fin (motif ORIGINAL) ; whoosh : passage d'air sur une coupe forte ;
 *   boucles : vent-hiver (vent sec d'hiver, jour), nuit-hiver (vent faible, givre qui craque au loin), rumeur (la ville, sans mots).
 * Générés par `npx tsx scripts/gen-sfx-arbres.ts` dans video/public/sfx/arbres/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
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
const dent = (ph: number) => {
  const x = (ph / TAU) % 1;
  return 2 * x - 1;
};

/** Deux cris de corneilles lointaines (rauques, filtrés, réverbérés). */
function corbeaux() {
  const dur = 2.2;
  const b = buf(dur);
  for (const [t0, f0, l] of [[0.05, 720, 0.28], [0.55, 680, 0.32], [1.25, 760, 0.22]] as Array<[number, number, number]>) {
    const c = osc(l, (t) => f0 - 160 * (t / l) + 30 * Math.sin(TAU * 38 * t), (t) => lisse(t / 0.03) * lisse((l - t) / 0.08) * 0.32, (ph) => 0.6 * dent(ph) + 0.4 * Math.sin(2 * ph));
    ajouter(b, c, t0);
    ajouter(b, bande(l, 77000 + t0 * 100, () => f0 * 1.6, 1.4, (t) => lisse(t / 0.03) * lisse((l - t) / 0.08) * 0.22), t0);
  }
  return fondu(salle(passeBas(b, () => 2600), 0.45, 0.84, 1.0), 0.003, 0.5);
}
/** Quatre pas sur l'herbe gelée et le trottoir givré : craquant fin. */
function pasGivre() {
  const per = 0.46;
  const dur = per * 4 + 0.3;
  const b = buf(dur);
  for (let k = 0; k < 4; k++) {
    const l = 0.2;
    const r = rng(77010 + k);
    ajouter(b, bande(l, 77011 + k, () => 2300 + 500 * (k % 2), 1.1, (t) => lisse(t / 0.02) * lisse((l - t) / 0.08) * 0.4 * (0.5 + 0.5 * Math.abs(Math.sin(TAU * 90 * t + r())))), k * per);
    for (let j = 0; j < 6; j++) ajouter(b, bande(0.012, 77020 + k * 10 + j, () => 4000 + 3000 * r(), 2.0, (t) => att(t, 0.0003) * expo(t, 0.003) * 0.25), k * per + r() * 0.14);
    ajouter(b, osc(0.08, () => 90, (t) => att(t, 0.004) * expo(t, 0.03) * 0.3), k * per);
  }
  return fondu(salle(b, 0.06, 0.5, 0.15), 0.002, 0.08);
}
/** On secoue une bombe de peinture : la bille qui cliquette (≈ 1 s). */
function bombeBille() {
  const dur = 1.1;
  const b = buf(dur);
  const r = rng(77030);
  for (let k = 0; k < 12; k++) {
    const t0 = k * 0.075 + r() * 0.008;
    ajouter(b, bande(0.02, 77031 + k, () => 3400 + 600 * r(), 3.0, (t) => att(t, 0.0002) * expo(t, 0.0035) * (0.5 + 0.3 * r())), t0);
    ajouter(b, osc(0.03, () => 1900 + 200 * r(), (t) => att(t, 0.0003) * expo(t, 0.006) * 0.15), t0);
  }
  return fondu(salle(b, 0.06, 0.5, 0.1), 0.001, 0.08);
}
/** Le jet de peinture : deux traits de « pscht » (le X). */
function bombePscht() {
  const dur = 1.5;
  const b = buf(dur);
  for (const [t0, l] of [[0, 0.55], [0.75, 0.6]] as Array<[number, number]>) {
    ajouter(b, bruit(l, 77040 + t0 * 10, () => 9000, (t) => lisse(t / 0.02) * lisse((l - t) / 0.05) * 0.5), t0);
    ajouter(b, bande(l, 77042 + t0 * 10, () => 5200, 0.8, (t) => lisse(t / 0.02) * lisse((l - t) / 0.05) * 0.35), t0);
  }
  return fondu(passeHaut(b, 1200), 0.002, 0.06);
}
/** Le tampon encreur frappé sur la plaque (« tchac » sourd et sec). */
function tampon() {
  const dur = 0.6;
  const b = buf(dur);
  ajouter(b, osc(0.12, (t) => 180 + 120 * expo(t, 0.01), (t) => att(t, 0.0006) * expo(t, 0.03) * 0.9), 0);
  ajouter(b, bande(0.05, 77050, () => 1400, 1.2, (t) => att(t, 0.0003) * expo(t, 0.01) * 0.6), 0);
  ajouter(b, bande(0.03, 77051, () => 3200, 1.5, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.25), 0.11);
  return fondu(salle(b, 0.08, 0.5, 0.15), 0.0005, 0.08);
}
/** Le mètre-ruban : déroulé (cliquetis rapides), puis rembobiné (sifflement, clac). */
function metre() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(77060);
  for (let k = 0; k < 24; k++) ajouter(b, bande(0.008, 77061 + k, () => 3800 + 400 * r(), 3, (t) => att(t, 0.0002) * expo(t, 0.002) * 0.3), 0.02 + k * 0.022);
  ajouter(b, bande(0.35, 77090, (t) => 2400 + 2000 * (t / 0.35), 1.2, (t) => lisse(t / 0.03) * lisse((0.35 - t) / 0.05) * 0.3), 1.0);
  ajouter(b, osc(0.06, () => 900, (t) => att(t, 0.0003) * expo(t, 0.01) * 0.5), 1.36);
  return fondu(salle(b, 0.06, 0.5, 0.1), 0.001, 0.08);
}
/** Une valise posée lourdement sur le seuil : bruit sourd, petit cliquetis de fermoir. */
function valise() {
  const dur = 1.0;
  const b = buf(dur);
  ajouter(b, osc(0.35, (t) => 70 + 50 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.07) * 1.0), 0);
  ajouter(b, bande(0.12, 77100, () => 500, 0.9, (t) => att(t, 0.0005) * expo(t, 0.03) * 0.6), 0);
  ajouter(b, bande(0.02, 77101, () => 3300, 2, (t) => att(t, 0.0002) * expo(t, 0.004) * 0.25), 0.09);
  ajouter(b, bande(0.02, 77102, () => 2900, 2, (t) => att(t, 0.0002) * expo(t, 0.004) * 0.18), 0.16);
  return fondu(salle(b, 0.12, 0.55, 0.2), 0.0008, 0.15);
}
/** Le bois qui casse : craquement fibreux, éclats secs. */
function craquement() {
  const dur = 0.9;
  const b = buf(dur);
  const r = rng(77110);
  for (let k = 0; k < 18; k++) {
    const t0 = 0.0 + (k / 18) * 0.35 + r() * 0.02;
    ajouter(b, bande(0.025, 77111 + k, () => 700 + 2600 * r(), 1.4, (t) => att(t, 0.0002) * expo(t, 0.006) * (0.4 + 0.5 * r())), t0);
  }
  ajouter(b, osc(0.2, (t) => 120 + 60 * expo(t, 0.02), (t) => att(t, 0.001) * expo(t, 0.05) * 0.6), 0.33);
  return fondu(salle(b, 0.18, 0.7, 0.35), 0.0005, 0.15);
}
/** La branche tombe et frappe le sol gelé : souffle de chute, impact lourd, rameaux, givre qui gicle. */
function chuteBranche() {
  const dur = 2.0;
  const b = buf(dur);
  ajouter(b, bande(0.6, 77130, (t) => 500 + 900 * (t / 0.6), 0.7, (t) => (t / 0.6) ** 2 * 0.3), 0);
  const ti = 0.6;
  ajouter(b, osc(0.7, (t) => 48 + 40 * expo(t, 0.03), (t) => att(t, 0.001) * expo(t, 0.16) * 1.0), ti);
  ajouter(b, bruit(0.4, 77131, () => 900, (t) => att(t, 0.0005) * expo(t, 0.08) * 0.7), ti);
  const r = rng(77132);
  for (let k = 0; k < 22; k++) ajouter(b, bande(0.03, 77133 + k, () => 1200 + 3500 * r(), 1.5, (t) => att(t, 0.0003) * expo(t, 0.008) * (0.2 + 0.3 * r())), ti + 0.02 + r() * 0.5);
  for (let k = 0; k < 14; k++) ajouter(b, bande(0.012, 77160 + k, () => 5000 + 3000 * r(), 2.5, (t) => att(t, 0.0002) * expo(t, 0.003) * 0.2), ti + 0.05 + r() * 0.35);
  return fondu(salle(b, 0.22, 0.78, 0.6), 0.003, 0.3);
}
/** Bruissement de feuilles (≈ 2,4 s). */
function feuilles() {
  const dur = 2.4;
  const b = buf(dur);
  const r = rng(77180);
  for (let k = 0; k < 60; k++) {
    const l = 0.04 + r() * 0.06;
    ajouter(b, bande(l, 77181 + k, () => 2200 + 2600 * r(), 1.2, (t) => lisse(t / 0.01) * lisse((l - t) / 0.02) * (0.1 + 0.15 * r())), 0.1 + r() * (dur - 0.5));
  }
  ajouter(b, bande(dur, 77250, () => 3000, 0.6, (t) => lisse(t / 0.5) * lisse((dur - t) / 0.8) * 0.12), 0);
  return fondu(salle(b, 0.1, 0.6, 0.3), 0.005, 0.3);
}
/** Une toux douce, étouffée dans le poing (deux secousses). */
function toux() {
  const dur = 1.1;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.34, 0.6]] as Array<[number, number]>) {
    const l = 0.22;
    ajouter(b, bande(l, 77260 + t0 * 10, (t) => 520 - 180 * (t / l), 0.9, (t) => att(t, 0.006) * expo(t, 0.06) * a), t0);
    ajouter(b, osc(0.12, (t) => 150 - 30 * (t / 0.12), (t) => att(t, 0.005) * expo(t, 0.04) * 0.35 * a), t0);
  }
  return fondu(salle(passeBas(b, () => 1800), 0.08, 0.5, 0.15), 0.003, 0.12);
}
/** L'échelle posée contre l'écorce : deux coups de bois. */
function echelle() {
  const dur = 0.9;
  const b = buf(dur);
  for (const [t0, a] of [[0, 1], [0.18, 0.7]] as Array<[number, number]>) {
    ajouter(b, osc(0.15, (t) => 210 + 90 * expo(t, 0.01), (t) => att(t, 0.0006) * expo(t, 0.03) * a), t0);
    ajouter(b, bande(0.05, 77270 + t0 * 10, () => 1100, 1.6, (t) => att(t, 0.0003) * expo(t, 0.01) * 0.5 * a), t0);
  }
  return fondu(salle(b, 0.16, 0.6, 0.25), 0.0005, 0.12);
}
/** Quelques allers-retours de scie à main (≈ 2 s). */
function scie() {
  const dur = 2.1;
  const b = buf(dur);
  const per = 0.42;
  for (let k = 0; k < 5; k++) {
    const l = per * 0.9;
    const aller = k % 2 === 0;
    ajouter(b, bande(l, 77280 + k, (t) => (aller ? 1500 : 1300) + 300 * Math.sin((TAU * t) / l), 2.2, (t) => Math.sin((Math.PI * t) / l) * 0.5 * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 70 * t)))), k * per);
    ajouter(b, bruit(l, 77290 + k, () => 6000, (t) => Math.sin((Math.PI * t) / l) * 0.12), k * per);
  }
  return fondu(salle(b, 0.1, 0.55, 0.2), 0.004, 0.12);
}
/** Le ruban de greffe qu'on serre (frottement de tissu, petit grincement). */
function ruban() {
  const dur = 0.8;
  const b = buf(dur);
  ajouter(b, bande(0.45, 77300, (t) => 1800 + 1400 * (t / 0.45), 1.6, (t) => lisse(t / 0.03) * lisse((0.45 - t) / 0.06) * 0.45), 0);
  ajouter(b, osc(0.2, (t) => 900 + 500 * (t / 0.2), (t) => lisse(t / 0.02) * lisse((0.2 - t) / 0.05) * 0.08), 0.3);
  return fondu(salle(b, 0.06, 0.5, 0.15), 0.002, 0.08);
}
/** Une porte de bois qui s'ouvre (grincement doux, loquet). */
function porte() {
  const dur = 1.1;
  const b = buf(dur);
  ajouter(b, bande(0.05, 77310, () => 2200, 1.4, (t) => att(t, 0.0005) * expo(t, 0.008) * 0.5), 0);
  ajouter(b, osc(0.7, (t) => 380 + 140 * Math.sin(TAU * 1.1 * t) + 30 * Math.sin(TAU * 15 * t), (t) => lisse(t / 0.1) * lisse((0.7 - t) / 0.2) * 0.12, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0.08);
  ajouter(b, bande(0.6, 77311, () => 600, 0.8, (t) => lisse(t / 0.1) * lisse((0.6 - t) / 0.3) * 0.22), 0.1);
  return fondu(salle(b, 0.15, 0.6, 0.25), 0.002, 0.15);
}
/** Deux battements de cœur feutrés. */
function coeur() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.25, 0.6]] as Array<[number, number]>) ajouter(b, osc(0.25, (t) => 50 + 22 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.055) * a), t0);
  return fondu(passeBas(b, () => 240), 0.002, 0.2);
}
/** Tension qui monte (≈ 3 s) : souffle filtré ascendant, grave qui gonfle. */
function montee() {
  const dur = 3.0;
  const b = buf(dur);
  ajouter(b, riser(dur, false), 0, 0.6);
  ajouter(b, osc(dur, (t) => 55 + 8 * (t / dur), (t) => (t / dur) ** 1.5 * lisse((dur - t) / 0.3) * 0.35), 0);
  return fondu(salle(b, 0.2, 0.7, 0.5), 0.01, 0.3);
}
/** STING original (« Tu es né trop tôt ») : coup grave, nappe dissonante (sol, la bémol) qui se résout (sol majeur), cloches. */
function sting() {
  const dur = 4.2;
  const b = buf(dur);
  ajouter(b, osc(1.6, (t) => 44 + 30 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.5) * 0.9), 0);
  ajouter(b, bruit(0.5, 77320, () => 700, (t) => att(t, 0.001) * expo(t, 0.12) * 0.25), 0);
  const n1 = nappe([mf(55), mf(56), mf(62), mf(67)], 1.6, { att: 0.05, rel: 0.6, vol: 0.5, graine: 77321 });
  ajouter(b, n1, 0.02);
  const n2 = nappe([mf(55), mf(59), mf(62), mf(67), mf(71)], 2.6, { att: 0.5, rel: 1.4, vol: 0.45, graine: 77322 });
  ajouter(b, n2, 1.2);
  for (const [t0, n] of [[0.0, 79], [1.3, 83], [1.6, 86]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.2, battement: 0.002, brillance: 5000 }), t0, 0.18);
  return fondu(salle(b, 0.3, 0.84, 1.2), 0.001, 0.8);
}
/** Le bourgeon qui éclot : petit « pop » doux et un tintement clair. */
function popBourgeon() {
  const dur = 1.4;
  const b = buf(dur);
  ajouter(b, osc(0.08, (t) => 600 + 900 * (t / 0.08), (t) => att(t, 0.001) * expo(t, 0.02) * 0.6), 0);
  ajouter(b, bande(0.03, 77330, () => 2500, 1.5, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.3), 0);
  ajouter(b, clocheN(mf(88), 1.2, PARTIELS_CHAUDE, 0.35, { frappe: 0.15, battement: 0.002, brillance: 7000 }), 0.05, 0.35);
  return fondu(salle(b, 0.25, 0.8, 0.6), 0.0008, 0.4);
}
/** Les feuilles qui s'illuminent une à une : clochettes qui montent, souffle chaud (≈ 2,6 s). */
function lumiereFeuilles() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(dur, 77340, (t) => 700 + 700 * (t / dur), 0.8, (t) => lisse(t / 0.5) * lisse((dur - t) / 1.0) * 0.3), 0);
  const notes = [69, 71, 74, 76, 78, 81, 83, 86];
  const r = rng(77341);
  for (let k = 0; k < 16; k++) {
    const t0 = 0.08 + (k / 16) * 1.8 + r() * 0.04;
    const n = notes[Math.min(notes.length - 1, Math.floor((k / 16) * notes.length))];
    ajouter(b, osc(0.7, () => mf(n), (t) => att(t, 0.002) * expo(t, 0.2) * 0.1), t0);
    ajouter(b, osc(0.4, () => mf(n) * 2.01, (t) => att(t, 0.002) * expo(t, 0.08) * 0.03), t0);
  }
  return fondu(salle(b, 0.3, 0.82, 0.8), 0.005, 0.5);
}
/** Carillon léger de la fin (motif ORIGINAL en sol majeur). */
function carillon() {
  const dur = 4.0;
  const b = buf(dur);
  for (const [t0, n] of [[0, 79], [0.36, 83], [0.72, 86], [1.08, 84], [1.6, 83], [2.0, 79]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 1.8, PARTIELS_BRONZE, 0.5, { frappe: 0.2, battement: 0.002, brillance: 4500 }), t0, 0.22);
  return fondu(salle(b, 0.3, 0.84, 1.0), 0.001, 0.6);
}
/** Passage d'air (coupe forte), ≈ 0,7 s. */
function whoosh() {
  const dur = 0.75;
  return fondu(bande(dur, 77350, (t) => 400 + 1800 * Math.sin((Math.PI * t) / dur), 0.9, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.6), 0.004, 0.1);
}
/** Vent sec d'hiver (boucle de 8 s), le jour. */
function ventHiver() {
  return vent(8, 77360, 430);
}
/** La nuit d'hiver (boucle de 8 s) : vent faible et grave, givre qui craque très loin. */
function nuitHiver() {
  const v = vent(8, 77370, 300);
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] * 0.55;
  const r = rng(77371);
  for (let k = 0; k < 10; k++) ajouter(out, bande(0.02, 77372 + k, () => 3000 + 3000 * r(), 2, (t) => att(t, 0.0003) * expo(t, 0.005) * 0.06), 0.3 + r() * 7.2);
  return periodique(out, (y) => passeBas(y, () => 5000));
}
/** Rumeur lointaine de la ville (boucle de 8 s, sans mots). */
function rumeur() {
  const m = murmure(8, 77380, 9);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.6;
  return periodique(out, (y) => passeBas(y, () => 2800));
}

export function genererArbres(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("corbeaux", corbeaux());
  w("pas-givre", pasGivre());
  w("bombe-bille", bombeBille());
  w("bombe-pscht", bombePscht());
  w("tampon", tampon());
  w("metre", metre());
  w("valise", valise());
  w("craquement", craquement());
  w("chute-branche", chuteBranche());
  w("feuilles", feuilles());
  w("toux", toux());
  w("echelle", echelle());
  w("scie", scie());
  w("ruban", ruban());
  w("porte", porte());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("pop-bourgeon", popBourgeon());
  w("lumiere-feuilles", lumiereFeuilles());
  w("carillon", carillon());
  w("whoosh", whoosh());
  w("vent-hiver", ventHiver());
  w("nuit-hiver", nuitHiver());
  w("rumeur", rumeur());
}
