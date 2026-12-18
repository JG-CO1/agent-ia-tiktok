/**
 * Bruitages du conte « Règle n°13 de la ville : une bougie par habitant » : 100 % synthétisés (déterministes, aucun échantillon externe,
 * AUCUNE voix intelligible, aucune imitation d'un morceau ou d'un son existant). Doux, jamais effrayants.
 *   pfff : une flamme qu'on souffle (souffle bref + petit « fut ») ; eteignoir : la cloche de laiton qui coiffe la mèche (« tink » feutré) ;
 *   allumette : frottement, embrasement ; pas-neige : quatre pas dans la neige fraîche (crissement) ; toc : trois coups de perche sur une
 *   porte de bois ; chuchote : chuchotements sans mots derrière les rideaux ; givre : la rafale de froid qui gèle tout (souffle glacé,
 *   craquements de cristaux) ; porte : une porte de bois qui s'ouvre ; souffle-dore : souffle lumineux et petites cloches qui montent
 *   (la flamme qui se penche) ; coeur : deux battements feutrés ; cloche : cloche de la tour (bronze, un coup) ; boite : boîte à musique
 *   (motif ORIGINAL, le souvenir) ; tic : l'horloge de la maternité (une seconde) ;
 *   boucles : vent-neige (vent doux d'hiver), crepite (crépitement très léger de bougies).
 * Générés par `npx tsx scripts/gen-sfx-bougies.ts` dans video/public/sfx/bougies/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, murmure, vent, periodique, passeBas, cloche as clocheN, PARTIELS_BRONZE, PARTIELS_CHAUDE, mf } from "./synth-numbers";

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

/** Une flamme qu'on souffle : souffle d'air (bande large qui descend), petit « fut » de la mèche. */
function pfff() {
  const dur = 0.7;
  const b = buf(dur);
  ajouter(b, bande(0.45, 99010, (t) => 1800 - 1100 * (t / 0.45), 0.9, (t) => lisse(t / 0.04) * lisse((0.45 - t) / 0.25) * 0.7), 0);
  ajouter(b, bruit(0.3, 99011, () => 700, (t) => lisse(t / 0.03) * expo(t, 0.09) * 0.35), 0.02);
  ajouter(b, osc(0.12, (t) => 220 - 90 * (t / 0.12), (t) => att(t, 0.004) * expo(t, 0.03) * 0.18), 0.32);
  return fondu(salle(b, 0.1, 0.5, 0.15), 0.003, 0.08);
}
/** L'éteignoir de laiton qui coiffe la mèche : « tink » court et feutré. */
function eteignoir() {
  const a = clocheN(1720, 0.8, PARTIELS_CHAUDE, 0.12, { frappe: 0.25, battement: 0.003, brillance: 5200 });
  const out = buf(0.9);
  ajouter(out, a, 0, 0.5);
  ajouter(out, bande(0.05, 99020, () => 3000, 1.2, (t) => att(t, 0.0005) * expo(t, 0.008) * 0.25), 0);
  return fondu(salle(passeBas(out, () => 7000), 0.12, 0.6, 0.2), 0.001, 0.12);
}
/** L'allumette : frottement râpeux, embrasement (souffle qui gonfle), petit crépitement. */
function allumette() {
  const dur = 1.2;
  const b = buf(dur);
  ajouter(b, bande(0.16, 99030, (t) => 3200 + 1600 * (t / 0.16), 1.0, (t) => lisse(t / 0.02) * lisse((0.16 - t) / 0.05) * 0.5), 0);
  ajouter(b, bande(0.9, 99031, (t) => 900 + 300 * Math.sin(TAU * 3 * t), 0.7, (t) => lisse((t - 0.0) / 0.12) * expo(t, 0.35) * 0.55), 0.14);
  const r = rng(99032);
  for (let k = 0; k < 9; k++) ajouter(b, bande(0.02, 99033 + k, () => 2500 + 2500 * r(), 1.5, (t) => att(t, 0.0005) * expo(t, 0.004) * (0.12 + 0.1 * r())), 0.2 + r() * 0.8);
  return fondu(salle(b, 0.08, 0.5, 0.15), 0.002, 0.15);
}
/** Quatre pas dans la neige fraîche : crissement (bruit filtré, granuleux). */
function pasNeige() {
  const per = 0.42;
  const dur = per * 4 + 0.3;
  const b = buf(dur);
  for (let k = 0; k < 4; k++) {
    const g = k % 2;
    const l = 0.22;
    const r = rng(99040 + k);
    ajouter(b, bande(l, 99041 + k, () => 1100 + 400 * g, 0.9, (t) => lisse(t / 0.03) * lisse((l - t) / 0.1) * 0.45 * (0.6 + 0.4 * Math.abs(Math.sin(TAU * 60 * t + r())))), k * per);
    ajouter(b, bruit(l, 99045 + k, () => 4200, (t) => lisse(t / 0.02) * lisse((l - t) / 0.08) * 0.16), k * per);
    ajouter(b, osc(0.08, () => 80, (t) => att(t, 0.004) * expo(t, 0.03) * 0.3), k * per);
  }
  return fondu(salle(b, 0.06, 0.5, 0.15), 0.002, 0.08);
}
/** Trois coups de perche sur une porte de bois (secs, boisés, pas trop forts). */
function toc() {
  const dur = 1.3;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.32, 0.8], [0.64, 0.95]] as Array<[number, number]>) {
    ajouter(b, osc(0.18, (t) => 150 + 80 * expo(t, 0.01), (t) => att(t, 0.0008) * expo(t, 0.035) * a), t0);
    ajouter(b, bande(0.06, 99050 + t0 * 10, () => 900, 1.6, (t) => att(t, 0.0004) * expo(t, 0.01) * 0.5 * a), t0);
  }
  return fondu(salle(b, 0.2, 0.6, 0.3), 0.0005, 0.15);
}
/** Chuchotements sans mots (≈ 2,5 s) : souffles sifflants articulés, très filtrés. */
function chuchote() {
  const dur = 2.6;
  const b = buf(dur);
  const r = rng(99060);
  let t0 = 0.05;
  for (let k = 0; t0 < dur - 0.3; k++) {
    const l = 0.08 + r() * 0.18;
    const c = r() > 0.6 ? 5200 + 1500 * r() : 1600 + 1200 * r();
    ajouter(b, bande(l, 99061 + k, () => c, 2.2, (t) => lisse(t / 0.02) * lisse((l - t) / 0.04) * (0.25 + 0.25 * r())), t0);
    t0 += l + (r() > 0.75 ? 0.18 : 0.03);
  }
  return fondu(salle(passeBas(b, () => 7000), 0.12, 0.55, 0.2), 0.005, 0.2);
}
/** La rafale de givre : souffle glacé qui passe, craquements de cristaux, petit tintement de glace. */
function givre() {
  const dur = 2.6;
  const b = buf(dur);
  ajouter(b, bande(dur, 99070, (t) => 500 + 2500 * (t / dur), 0.8, (t) => lisse(t / 0.15) * lisse((dur - t) / 1.2) * 0.55), 0);
  const r = rng(99071);
  for (let k = 0; k < 26; k++) {
    const t0 = 0.1 + (k / 26) * 1.6 + r() * 0.05;
    ajouter(b, bande(0.025, 99072 + k, () => 4000 + 4000 * r(), 2.0, (t) => att(t, 0.0003) * expo(t, 0.005) * (0.25 + 0.2 * r())), t0);
  }
  for (const [t0, f] of [[0.5, 2637], [0.9, 3136], [1.35, 3520]] as Array<[number, number]>) ajouter(b, osc(0.8, () => f, (t) => att(t, 0.002) * expo(t, 0.18) * 0.07), t0);
  return fondu(salle(b, 0.25, 0.8, 0.6), 0.005, 0.4);
}
/** Une porte de bois qui s'ouvre (grincement doux, loquet). */
function porte() {
  const dur = 1.1;
  const b = buf(dur);
  ajouter(b, bande(0.05, 99080, () => 2200, 1.4, (t) => att(t, 0.0005) * expo(t, 0.008) * 0.5), 0);
  ajouter(b, osc(0.7, (t) => 420 + 160 * Math.sin(TAU * 1.3 * t) + 40 * Math.sin(TAU * 17 * t), (t) => lisse(t / 0.1) * lisse((0.7 - t) / 0.2) * 0.12, (ph) => Math.sin(ph) + 0.4 * Math.sin(2 * ph)), 0.08);
  ajouter(b, bande(0.6, 99081, () => 600, 0.8, (t) => lisse(t / 0.1) * lisse((0.6 - t) / 0.3) * 0.25), 0.1);
  return fondu(salle(b, 0.15, 0.6, 0.25), 0.002, 0.15);
}
/** Souffle lumineux (≈ 2,4 s) : air chaud qui gonfle, petites cloches dorées qui montent. */
function souffleDore() {
  const dur = 2.4;
  const b = buf(dur);
  ajouter(b, bande(dur, 99090, (t) => 600 + 800 * (t / dur), 0.8, (t) => lisse(t / 0.6) * lisse((dur - t) / 1.0) * 0.38), 0);
  const r = rng(99091);
  const notes = [1174.7, 1396.9, 1568, 1760, 2093, 2349.3];
  for (let k = 0; k < 14; k++) {
    const t0 = 0.12 + (k / 14) * 1.5 + r() * 0.05;
    const f = notes[Math.min(notes.length - 1, Math.floor((k / 14) * notes.length + r() * 1.5))];
    ajouter(b, osc(0.7, () => f, (t) => att(t, 0.002) * expo(t, 0.18) * 0.11), t0);
  }
  return fondu(salle(b, 0.28, 0.82, 0.8), 0.005, 0.5);
}
/** Deux battements de cœur feutrés. */
function coeur() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, a] of [[0, 0.9], [0.24, 0.62]] as Array<[number, number]>) ajouter(b, osc(0.25, (t) => 52 + 22 * expo(t, 0.03), (t) => att(t, 0.004) * expo(t, 0.055) * a), t0);
  return fondu(passeBas(b, () => 240), 0.002, 0.2);
}
/** Cloche de la tour : un coup de bronze grave, long, dans l'air froid. */
function clocheTour() {
  const a = clocheN(330, 4.0, PARTIELS_BRONZE, 1.5, { frappe: 0.3, battement: 0.0025, brillance: 2000 });
  const out = buf(4.4);
  ajouter(out, a, 0, 0.9);
  return fondu(salle(passeBas(out, () => 5200), 0.26, 0.84, 1.0), 0.001, 0.7);
}
/** Boîte à musique (≈ 6 s, motif ORIGINAL en ré majeur, tendre) : le souvenir. */
function boite() {
  const dur = 6.4;
  const b = buf(dur);
  const mel: Array<[number, number]> = [[0, 81], [0.4, 78], [0.8, 74], [1.2, 76], [1.6, 78], [2.4, 81], [2.8, 83], [3.2, 81], [3.6, 78], [4.0, 76], [4.8, 74], [5.2, 78]];
  for (const [t0, n] of mel) {
    const f = mf(n);
    ajouter(b, osc(1.4, () => f, (t) => att(t, 0.001) * expo(t, 0.35) * 0.2), t0);
    ajouter(b, osc(0.8, () => f * 3.02, (t) => att(t, 0.001) * expo(t, 0.08) * 0.05), t0);
  }
  for (const [t0, n] of [[0, 62], [1.6, 66], [3.2, 64], [4.8, 62]] as Array<[number, number]>) ajouter(b, osc(1.6, () => mf(n), (t) => att(t, 0.001) * expo(t, 0.5) * 0.12), t0);
  return fondu(salle(b, 0.25, 0.78, 0.8), 0.002, 0.6);
}
/** Tic de l'horloge (un tic-tac, 1 s). */
function tic() {
  const dur = 1.0;
  const b = buf(dur);
  for (const [t0, f] of [[0, 2400], [0.5, 1900]] as Array<[number, number]>) ajouter(b, bande(0.03, 99100 + t0 * 10, () => f, 2.0, (t) => att(t, 0.0003) * expo(t, 0.006) * 0.5), t0);
  return fondu(salle(b, 0.1, 0.5, 0.1), 0.0005, 0.05);
}
/** Vent doux d'hiver (boucle de 8 s). */
function ventNeige() {
  return vent(8, 99110, 360);
}
/** Crépitement très léger de bougies (boucle de 8 s) : petits craquements de mèche, souffle chaud. */
function crepite() {
  const dur = 8;
  const b = buf(dur);
  const r = rng(99120);
  for (let k = 0; k < 70; k++) {
    const t0 = r() * (dur - 0.1);
    ajouter(b, bande(0.02, 99121 + k, () => 1800 + 3000 * r(), 1.6, (t) => att(t, 0.0004) * expo(t, 0.004) * (0.08 + 0.12 * r())), t0);
  }
  ajouter(b, bande(dur, 99200, () => 500, 0.6, () => 0.05), 0);
  return periodique(b, (y) => passeBas(y, () => 6000));
}
/** Rumeur lointaine de la ville (boucle de 8 s, sans mots). */
function rumeur() {
  const m = murmure(8, 99130, 10);
  const out = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) out[i] = m[i] * 0.6;
  return periodique(out, (y) => passeBas(y, () => 3000));
}

export function genererBougies(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("pfff", pfff());
  w("eteignoir", eteignoir());
  w("allumette", allumette());
  w("pas-neige", pasNeige());
  w("toc", toc());
  w("chuchote", chuchote());
  w("givre", givre());
  w("porte", porte());
  w("souffle-dore", souffleDore());
  w("coeur", coeur());
  w("cloche", clocheTour());
  w("boite", boite());
  w("tic", tic());
  w("vent-neige", ventNeige());
  w("crepite", crepite());
  w("rumeur", rumeur());
}
