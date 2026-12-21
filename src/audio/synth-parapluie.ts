/**
 * Bruitages du conte « Règle n°17 de la ville : personne n'a le droit de tenir son propre parapluie » (parapluie) :
 * 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix intelligible, aucune imitation d'un son existant). Doux.
 *   pas-flaque : deux pas dans les flaques ; eclabousse : une éclaboussure ; gouttiere : une gouttière qui déborde (glouglou) ;
 *   ouvre-parapluie : déclic du ressort et toile qui claque en s'ouvrant ; ouvre-noir : le même, plus grave et plus lent (vieux parapluie) ;
 *   arrache : la toile arrachée par le vent (claquement, sifflement qui monte) ; claque-toile : une toile qui bat au vent ;
 *   rafale : une rafale de vent ; tonnerre : un grondement de tonnerre ; eclair : le craquement sec de la foudre ; cloche-ecole : la sonnerie
 *   de l'école (timbre de cloche électrique, original) ; rires : rires d'enfants lointains, flous, sans aucun mot ; toux : une toux
 *   rauque, deux fois ; coeur : deux battements feutrés ; montee : tension qui monte ; sting : l'accent ORIGINAL du retournement
 *   (coup grave, nappe dissonante qui se résout, cloche) ; whoosh : passage d'air ; souvenir : scintillement doux (flash-back) ;
 *   pansement : un pansement qu'on décolle et qu'on tapote ; oiseaux : deux oiseaux après la pluie ; carillon : carillon doux de la fin
 *   (motif ORIGINAL en ré mineur → fa majeur).
 *   Boucles (8 s, sans raccord) : pluie-fine (bruine sur les pavés), tempete (averse et vent), tambour-toile (la pluie sur la toile d'un
 *   parapluie, au-dessus de la tête), ecole (la cour sous la pluie : rumeur d'enfants, sans mot).
 * Générés par `npx tsx scripts/gen-sfx-parapluie.ts` dans video/public/sfx/parapluie/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, murmure, vent, periodique, passeBas, passeHaut, filtreBande, cloche as clocheN, PARTIELS_CHAUDE, PARTIELS_BRONZE, mf, riser, nappe } from "./synth-numbers";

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
/** Ajoute `src` dans une boucle de longueur `dst.length` (la queue revient au début : raccord parfait). */
function ajouterBoucle(dst: Float32Array, src: Float32Array, a: number, gain = 1) {
  const n = dst.length;
  const o = Math.round(a * SR);
  for (let i = 0; i < src.length; i++) dst[(((o + i) % n) + n) % n] += src[i] * gain;
}
/** Bruit blanc périodique (n échantillons). */
function blanc(n: number, graine: number) {
  const r = rng(graine);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
}
/** Une goutte : petit « plic » (bruit très court en bande + sinus qui descend). */
function goutte(graine: number, f: number, vol: number) {
  const b = buf(0.05);
  ajouter(b, bande(0.05, graine, () => f, 2.2, (t) => att(t, 0.0003) * expo(t, 0.005) * vol), 0);
  ajouter(b, osc(0.04, (t) => f * 0.6 * (1 + 0.8 * expo(t, 0.004)), (t) => att(t, 0.0003) * expo(t, 0.006) * vol * 0.35), 0);
  return b;
}

// ------------------------------------------------------------------ Boucles
/** Bruine sur les pavés : nappe de pluie douce + gouttes éparses. */
function pluieFine() {
  const n = Math.round(8 * SR);
  const w = blanc(n, 81000);
  const lit = periodique(w, (t3) => filtreBande(t3, 2600, 0.6));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = lit[i] * 0.22;
  const r = rng(81001);
  for (let k = 0; k < 420; k++) ajouterBoucle(out, goutte(81100 + k, 2200 + 3800 * r(), 0.05 + 0.12 * r()), r() * 8);
  return periodique(out, (y) => passeBas(passeHaut(y, 120), () => 7000));
}
/** Tempête : averse dense, vent qui hurle par rafales, gouttières. */
function tempete() {
  const n = Math.round(8 * SR);
  const w = blanc(n, 81200);
  const averse = periodique(w, (t3) => filtreBande(t3, 1800, 0.45));
  const v = vent(8, 81201, 360);
  const v2 = vent(8, 81202, 820);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = averse[i] * 0.42 + v[i] * 0.55 + v2[i] * 0.18;
  const r = rng(81203);
  for (let k = 0; k < 500; k++) ajouterBoucle(out, goutte(81300 + k, 1500 + 3000 * r(), 0.06 + 0.12 * r()), r() * 8);
  return periodique(out, (y) => passeBas(passeHaut(y, 60), () => 6500));
}
/** La pluie qui tambourine sur la toile du parapluie (au-dessus de la tête) : tocs mats et serrés. */
function tambourToile() {
  const n = Math.round(8 * SR);
  const out = new Float32Array(n);
  const r = rng(81400);
  for (let k = 0; k < 900; k++) {
    const f = 380 + 520 * r();
    const g = buf(0.05);
    ajouter(g, osc(0.05, (t) => f * (1 + 0.25 * expo(t, 0.004)), (t) => att(t, 0.0004) * expo(t, 0.009) * (0.05 + 0.13 * r())), 0);
    ajouter(g, bande(0.03, 81500 + k, () => 1400, 1.5, (t) => att(t, 0.0002) * expo(t, 0.004) * 0.06), 0);
    ajouterBoucle(out, g, r() * 8);
  }
  const w = blanc(n, 81401);
  const fond = periodique(w, (t3) => filtreBande(t3, 900, 0.7));
  for (let i = 0; i < n; i++) out[i] += fond[i] * 0.05;
  return periodique(out, (y) => passeBas(passeHaut(y, 90), () => 4200));
}
/** La cour d'école sous la pluie : rumeur d'enfants (formants flous, aucun mot), pluie fine, une balle qui rebondit. */
function ecole() {
  const m = murmure(8, 81600, 10);
  const p = pluieFine();
  const out = new Float32Array(m.length);
  // rumeur plus aiguë (voix d'enfants) : on garde le haut du murmure
  const mh = periodique(m, (t3) => passeHaut(t3, 500));
  for (let i = 0; i < out.length; i++) out[i] = mh[i] * 0.45 + p[i] * 0.5;
  for (const t0 of [1.4, 1.95, 2.4, 5.6, 6.1]) ajouterBoucle(out, osc(0.08, (t) => 160 + 60 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.025) * 0.05), t0);
  return periodique(out, (y) => passeBas(y, () => 6000));
}

// ------------------------------------------------------------------ Bruitages ponctuels
/** Deux pas dans les flaques (talon, eau qui gicle). */
function pasFlaque() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 1], [0.42, 0.8]] as Array<[number, number]>) {
    ajouter(b, osc(0.08, (t) => 95 + 40 * expo(t, 0.01), (t) => att(t, 0.002) * expo(t, 0.02) * 0.4 * a), t0);
    ajouter(b, bande(0.22, 81700 + Math.round(t0 * 10), (t) => 1300 + 1600 * (t / 0.22), 0.9, (t) => att(t, 0.003) * expo(t, 0.06) * 0.45 * a), t0 + 0.01);
    const r = rng(81710 + Math.round(t0 * 10));
    for (let k = 0; k < 10; k++) ajouter(b, goutte(81720 + k + Math.round(t0 * 100), 1800 + 2500 * r(), 0.12 * a), t0 + 0.04 + r() * 0.2);
  }
  return fondu(salle(b, 0.06, 0.5, 0.15), 0.001, 0.1);
}
/** Une éclaboussure (une roue ou un pied dans une grande flaque). */
function eclabousse() {
  const dur = 1.0;
  const b = buf(dur);
  ajouter(b, bande(0.6, 81800, (t) => 900 + 2600 * (t / 0.6), 0.8, (t) => att(t, 0.004) * expo(t, 0.14) * 0.6), 0);
  ajouter(b, osc(0.1, (t) => 80 + 50 * expo(t, 0.01), (t) => att(t, 0.002) * expo(t, 0.03) * 0.4), 0);
  const r = rng(81801);
  for (let k = 0; k < 26; k++) ajouter(b, goutte(81810 + k, 1600 + 3500 * r(), 0.1 + 0.1 * r()), 0.08 + r() * 0.6);
  return fondu(salle(b, 0.08, 0.55, 0.2), 0.001, 0.15);
}
/** Une gouttière qui déborde : filet d'eau, glouglous. */
function gouttiere() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(dur, 81900, (t) => 1100 + 300 * Math.sin(TAU * 0.7 * t), 1.2, (t) => lisse(t / 0.3) * lisse((dur - t) / 0.6) * 0.3), 0);
  const r = rng(81901);
  for (let k = 0; k < 18; k++) {
    const f0 = 350 + 400 * r();
    ajouter(b, osc(0.09, (t) => f0 * (1 + 1.4 * (t / 0.09)), (t) => Math.sin((Math.PI * t) / 0.09) * 0.2), 0.1 + r() * (dur - 0.4));
  }
  return fondu(salle(b, 0.1, 0.6, 0.2), 0.01, 0.4);
}
/** Le parapluie qui s'ouvre : déclic du ressort, glissement, toile qui se tend d'un coup (« flop »). `vieux` : plus grave, plus lent. */
function ouvreParapluie(vieux = false) {
  const dur = 1.1;
  const b = buf(dur);
  const k = vieux ? 1.35 : 1;
  ajouter(b, bande(0.03, vieux ? 82001 : 82000, () => 3800 / k, 2.0, (t) => att(t, 0.0002) * expo(t, 0.004) * 0.55), 0);
  ajouter(b, osc(0.03, () => 1900 / k, (t) => att(t, 0.0002) * expo(t, 0.006) * 0.25), 0.003);
  // glissement du coulant sur la tige
  ajouter(b, bande(0.22 * k, vieux ? 82003 : 82002, (t) => 1500 + 1800 * (t / (0.22 * k)), 1.0, (t) => Math.sin((Math.PI * t) / (0.22 * k)) * 0.22), 0.03);
  // la toile se tend : souffle grave + claquement mat
  const t1 = 0.03 + 0.22 * k;
  ajouter(b, bruit(0.35, vieux ? 82005 : 82004, () => 500 / k, (t) => att(t, 0.002) * expo(t, 0.06) * 0.85), t1);
  ajouter(b, osc(0.2, (t) => (110 + 60 * expo(t, 0.02)) / k, (t) => att(t, 0.002) * expo(t, 0.05) * 0.5), t1);
  ajouter(b, bande(0.05, vieux ? 82007 : 82006, () => 2600 / k, 1.6, (t) => att(t, 0.0003) * expo(t, 0.008) * 0.3), t1 + 0.01);
  return fondu(salle(b, 0.08, 0.5, 0.2), 0.001, 0.12);
}
/** La toile qui bat au vent (trois claquements). */
function claqueToile() {
  const dur = 1.1;
  const b = buf(dur);
  for (const [t0, a] of [[0, 1], [0.28, 0.7], [0.5, 0.85]] as Array<[number, number]>) {
    ajouter(b, bruit(0.2, 82100 + Math.round(t0 * 100), () => 700, (t) => att(t, 0.002) * expo(t, 0.035) * 0.8 * a), t0);
    ajouter(b, bande(0.05, 82110 + Math.round(t0 * 100), () => 2200, 1.4, (t) => att(t, 0.0003) * expo(t, 0.007) * 0.3 * a), t0);
  }
  return fondu(salle(b, 0.06, 0.5, 0.15), 0.001, 0.1);
}
/** Le parapluie arraché : claquement, la toile qui se retourne, sifflement qui monte et s'éloigne. */
function arrache() {
  const dur = 2.0;
  const b = buf(dur);
  ajouter(b, claqueToile(), 0, 0.7);
  ajouter(b, bande(0.25, 82200, () => 2600, 1.2, (t) => att(t, 0.001) * expo(t, 0.05) * 0.5), 0.12);
  ajouter(b, bande(1.6, 82201, (t) => 500 + 2200 * (t / 1.6), 1.1, (t) => Math.sin((Math.PI * t) / 1.6) ** 1.5 * 0.5), 0.2);
  return fondu(salle(b, 0.15, 0.6, 0.3), 0.001, 0.3);
}
/** Une rafale de vent (≈ 2 s). */
function rafale() {
  const dur = 2.2;
  const b = buf(dur);
  ajouter(b, bande(dur, 82300, (t) => 300 + 700 * Math.sin((Math.PI * t) / dur), 0.7, (t) => Math.sin((Math.PI * t) / dur) ** 1.6 * 0.7), 0);
  ajouter(b, bande(dur, 82301, (t) => 1400 + 900 * Math.sin((Math.PI * t) / dur), 1.8, (t) => Math.sin((Math.PI * t) / dur) ** 2.5 * 0.2), 0);
  return fondu(b, 0.02, 0.3);
}
/** Le tonnerre : craquement, puis grondement grave qui roule (≈ 4 s). */
function tonnerre() {
  const dur = 4.2;
  const b = buf(dur);
  ajouter(b, bruit(dur, 82400, (t) => 160 + 200 * expo(t, 0.4), (t) => att(t, 0.05) * (0.55 * expo(t, 1.4) + 0.3 * lisse((dur - t) / 1.5) * (0.6 + 0.4 * Math.sin(TAU * 1.3 * t) * Math.sin(TAU * 0.7 * t)))), 0);
  ajouter(b, osc(dur, (t) => 42 + 6 * Math.sin(TAU * 0.9 * t), (t) => att(t, 0.1) * expo(t, 1.2) * 0.35), 0);
  return fondu(salle(passeBas(b, () => 900), 0.25, 0.8, 0.8), 0.01, 0.8);
}
/** Le craquement sec de la foudre (proche). */
function eclair() {
  const dur = 1.6;
  const b = buf(dur);
  const r = rng(82500);
  for (let k = 0; k < 14; k++) ajouter(b, bruit(0.04, 82501 + k, () => 5000, (t) => att(t, 0.0002) * expo(t, 0.006) * (0.4 + 0.5 * r())), k * 0.012 + r() * 0.006);
  ajouter(b, bruit(1.4, 82520, () => 300, (t) => att(t, 0.01) * expo(t, 0.35) * 0.6), 0.05);
  return fondu(salle(b, 0.2, 0.75, 0.5), 0.0005, 0.5);
}
/** La sonnerie de l'école : timbre de cloche frappé très vite (original), ≈ 1,6 s. */
function clocheEcole() {
  const dur = 1.9;
  const b = buf(dur);
  const f = 1240;
  for (let k = 0; k < 28; k++) {
    const t0 = k * 0.05;
    ajouter(b, osc(0.12, () => f, (t) => att(t, 0.0004) * expo(t, 0.04) * 0.22, (ph) => Math.sin(ph) + 0.4 * Math.sin(2.76 * ph) + 0.2 * Math.sin(5.4 * ph)), t0);
  }
  ajouter(b, clocheN(f, 1.2, PARTIELS_BRONZE, 0.25, { frappe: 0.1, battement: 0.004, brillance: 6000 }), 1.35, 0.15);
  return fondu(salle(passeHaut(b, 300), 0.18, 0.7, 0.5), 0.001, 0.4);
}
/** Rires d'enfants lointains, flous (bouffées soufflées à formants, hauteur qui sautille, aucun mot). */
function rires() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(82600);
  for (let v = 0; v < 5; v++) {
    const f0 = 330 + 140 * r();
    const F = 900 + 500 * r();
    const t0 = r() * 0.5;
    const nb = 5 + Math.floor(r() * 4);
    const per = 0.13 + 0.05 * r();
    for (let k = 0; k < nb; k++) {
      const dd = per * 0.75;
      const s = osc(dd, (t) => f0 * (1.04 - 0.08 * k / nb) * (1 + 0.05 * Math.sin(TAU * 7 * t)), (t) => Math.sin((Math.PI * t) / dd) ** 2 * 0.12, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph));
      const h = bande(dd, 82610 + v * 20 + k, () => F, 1.6, (t) => Math.sin((Math.PI * t) / dd) ** 2 * 0.25);
      for (let i = 0; i < s.length; i++) s[i] = s[i] * 0.6 + h[i];
      ajouter(b, filtreBande(s, F, 1.2), t0 + k * per, 1.0);
    }
  }
  return fondu(salle(passeBas(b, () => 3200), 0.3, 0.75, 0.6), 0.01, 0.5);
}
/** Une toux rauque d'adolescent, deux fois (bruit à formants graves, aucun mot). */
function toux() {
  const dur = 1.3;
  const b = buf(dur);
  for (const [t0, a] of [[0, 1], [0.42, 0.75]] as Array<[number, number]>) {
    const d = 0.26;
    const x = bruit(d, 82700 + Math.round(t0 * 10), () => 2600, (t) => att(t, 0.006) * expo(t, 0.07) * a);
    const f1 = filtreBande(x, 520, 2.2);
    const f2 = filtreBande(x, 1250, 2.8);
    const y = buf(d);
    for (let i = 0; i < y.length; i++) y[i] = f1[i] * 1.1 + f2[i] * 0.6 + x[i] * 0.12;
    ajouter(y, osc(0.12, (t) => 130 - 30 * (t / 0.12), (t) => att(t, 0.004) * expo(t, 0.035) * 0.25 * a, (ph) => Math.sin(ph) + 0.5 * Math.sin(2 * ph)), 0);
    ajouter(b, y, t0);
  }
  return fondu(salle(b, 0.1, 0.55, 0.25), 0.001, 0.12);
}
/** Deux battements de cœur feutrés. */
function coeur() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.26, 0.6]] as Array<[number, number]>) ajouter(b, osc(0.25, (t) => 52 + 22 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.055) * a), t0);
  return fondu(passeBas(b, () => 240), 0.002, 0.2);
}
/** Tension qui monte (≈ 2,6 s). */
function montee() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, riser(dur, false), 0, 0.5);
  ajouter(b, osc(dur, (t) => 49 + 9 * (t / dur), (t) => (t / dur) ** 1.5 * lisse((dur - t) / 0.3) * 0.35), 0);
  return fondu(salle(b, 0.2, 0.7, 0.5), 0.01, 0.3);
}
/** STING original (le retournement, « Noé. ») : coup grave, nappe dissonante (ré, mi bémol) qui se résout (ré mineur → fa), cloche. */
function sting() {
  const dur = 4.2;
  const b = buf(dur);
  ajouter(b, osc(1.8, (t) => 37 + 28 * expo(t, 0.05), (t) => att(t, 0.002) * expo(t, 0.55) * 0.9), 0);
  ajouter(b, bruit(0.5, 82800, () => 500, (t) => att(t, 0.001) * expo(t, 0.12) * 0.25), 0);
  ajouter(b, nappe([mf(50), mf(51), mf(57), mf(62)], 1.6, { att: 0.05, rel: 0.6, vol: 0.5, graine: 82801 }), 0.02);
  ajouter(b, nappe([mf(41), mf(53), mf(57), mf(60), mf(65)], 2.6, { att: 0.6, rel: 1.4, vol: 0.4, graine: 82802 }), 1.2);
  for (const [t0, n] of [[0.0, 74], [1.3, 72], [1.62, 77]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 2.2, PARTIELS_CHAUDE, 0.6, { frappe: 0.2, battement: 0.002, brillance: 5000 }), t0, 0.17);
  return fondu(salle(b, 0.3, 0.84, 1.2), 0.001, 0.8);
}
/** Passage d'air, ≈ 0,7 s. */
function whoosh() {
  const dur = 0.75;
  return fondu(bande(dur, 82900, (t) => 400 + 1800 * Math.sin((Math.PI * t) / dur), 0.9, (t) => Math.sin((Math.PI * t) / dur) ** 2 * 0.6), 0.004, 0.1);
}
/** Scintillement doux (entrée dans un souvenir). */
function souvenir() {
  const dur = 2.4;
  const b = buf(dur);
  const r = rng(83000);
  for (let k = 0; k < 9; k++) ajouter(b, clocheN(mf([74, 77, 81, 84, 86][k % 5] + (k > 4 ? 12 : 0)), 1.4, PARTIELS_CHAUDE, 0.4, { frappe: 0.1, battement: 0.003, brillance: 7000 }), k * 0.07 + r() * 0.02, 0.08);
  ajouter(b, bande(1.2, 83001, (t) => 3000 + 3000 * (t / 1.2), 1.0, (t) => Math.sin((Math.PI * t) / 1.2) * 0.08), 0);
  return fondu(salle(b, 0.35, 0.85, 0.8), 0.003, 0.6);
}
/** Un pansement qu'on décolle (papier) puis qu'on tapote deux fois du bout du doigt. */
function pansement() {
  const dur = 1.0;
  const b = buf(dur);
  ajouter(b, bande(0.22, 83100, (t) => 2500 + 3000 * (t / 0.22), 1.2, (t) => Math.sin((Math.PI * t) / 0.22) * 0.35 * (0.7 + 0.3 * Math.sin(TAU * 60 * t))), 0);
  for (const t0 of [0.42, 0.6]) {
    ajouter(b, osc(0.06, (t) => 210 + 60 * expo(t, 0.01), (t) => att(t, 0.001) * expo(t, 0.015) * 0.5), t0);
    ajouter(b, bande(0.04, 83110 + Math.round(t0 * 10), () => 1600, 1.4, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.25), t0);
  }
  return fondu(salle(b, 0.06, 0.5, 0.15), 0.001, 0.1);
}
/** Deux oiseaux après la pluie (petites phrases originales). */
function oiseaux() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(83200);
  for (let k = 0; k < 7; k++) {
    const f0 = 2900 + 1400 * r();
    const d = 0.06 + 0.06 * r();
    ajouter(b, osc(d, (t) => f0 * (1 + 0.35 * Math.sin((Math.PI * t) / d)), (t) => Math.sin((Math.PI * t) / d) ** 2 * 0.25), 0.1 + k * 0.28 + r() * 0.08);
  }
  return fondu(salle(b, 0.15, 0.7, 0.4), 0.002, 0.3);
}
/** Carillon doux de la fin (motif ORIGINAL : ré mineur qui s'ouvre sur fa majeur). */
function carillon() {
  const dur = 4.0;
  const b = buf(dur);
  for (const [t0, n] of [[0, 69], [0.34, 74], [0.68, 77], [1.02, 76], [1.5, 72], [1.95, 77]] as Array<[number, number]>) ajouter(b, clocheN(mf(n), 1.8, PARTIELS_BRONZE, 0.5, { frappe: 0.2, battement: 0.002, brillance: 4500 }), t0, 0.22);
  return fondu(salle(b, 0.3, 0.84, 1.0), 0.001, 0.6);
}

export function genererParapluie(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("pluie-fine", pluieFine());
  w("tempete", tempete());
  w("tambour-toile", tambourToile());
  w("ecole", ecole());
  w("pas-flaque", pasFlaque());
  w("eclabousse", eclabousse());
  w("gouttiere", gouttiere());
  w("ouvre-parapluie", ouvreParapluie(false));
  w("ouvre-noir", ouvreParapluie(true));
  w("claque-toile", claqueToile());
  w("arrache", arrache());
  w("rafale", rafale());
  w("tonnerre", tonnerre());
  w("eclair", eclair());
  w("cloche-ecole", clocheEcole());
  w("rires", rires());
  w("toux", toux());
  w("coeur", coeur());
  w("montee", montee());
  w("sting", sting());
  w("whoosh", whoosh());
  w("souvenir", souvenir());
  w("pansement", pansement());
  w("oiseaux", oiseaux());
  w("carillon", carillon());
}
