/**
 * Bruitages de la vidéo longue « 10 règles de notre ville… » — lieux « theatre », « immeuble » et « cour » (lot 13).
 * 100 % synthèse locale (primitives de src/audio/synth-numbers.ts), déterministe, sans voix ni musique de fond. Écrit dans video/public/sfx/longue/<lieu>/.
 * Usage : npx tsx scripts/gen-sfx-longue-c.ts
 */
import { SR, TAU, aigu, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, mf, pasPierre, passeBas, passeHaut, rng, sin } from "../src/audio/synth-numbers";

const OUT = "video/public/sfx/longue";
const sfx = (lieu: string, nom: string, b: Float32Array, peak = 0.8) => ecrireSfx(`${OUT}/${lieu}`, nom, b, peak);

/** Boucle sans coupure : la fin est fondue sous le début. */
function boucle(b: Float32Array, xf = 0.8) {
  const n = Math.round(xf * SR);
  const out = b.slice(0, b.length - n);
  for (let i = 0; i < n; i++) {
    const w = i / n;
    out[i] = b[i] * w + b[b.length - n + i] * (1 - w);
  }
  return out;
}
/** Note de boîte à musique / célesta : partiels inharmoniques qui retombent vite. */
function note(m: number, dur = 2.4, vel = 1) {
  const f = mf(m);
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) * 0.7 + sin(f * 2.76, t, 1) * 0.16 * expo(t, 0.18) + sin(f * 5.4, t, 2) * 0.07 * expo(t, 0.07) + sin(f * 0.5, t) * 0.12) * expo(t, dur * 0.34) * att(t, 0.002) * vel;
  }
  ajouter(b, aigu(0.012, m, (t) => expo(t, 0.002)), 0, 0.12 * vel);
  return fondu(b, 0.0005, dur * 0.2);
}

// ====================================================================== THÉÂTRE
function theatre() {
  // grande salle vide : air, souffle de ventilation, réverbération sourde (boucle)
  {
    const d = 11;
    const b = bruit(d, 101, (t) => 160 + 50 * Math.sin(t * 0.5), (t) => 0.5 + 0.2 * Math.sin(t * 0.7));
    const h = bande(d, 102, (t) => 900 + 260 * Math.sin(t * 0.31), 0.7, (t) => 0.08 + 0.05 * Math.sin(t * 0.9));
    const r = rng(103);
    for (let i = 0; i < b.length; i++) b[i] += h[i];
    for (let k = 0; k < 7; k++) ajouter(b, bande(0.25, 110 + k, () => 600 + r() * 600, 2, (t) => expo(t, 0.07) * att(t, 0.01)), r() * (d - 1), 0.12);
    sfx("theatre", "salle", boucle(b), 0.4);
  }
  // ampoule nue : ronron de 100 Hz + grésillement fin (boucle)
  {
    const d = 6.4;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = sin(100, t) * 0.5 + sin(200, t, 0.4) * 0.28 + sin(300, t, 1.1) * 0.14 + sin(50, t) * 0.12;
    }
    const g = aigu(d, 120, () => 0.05);
    passeHaut(g, 3200);
    ajouter(b, g, 0, 0.5);
    const r = rng(121);
    for (let k = 0; k < 14; k++) ajouter(b, bande(0.04, 122 + k, () => 2600 + r() * 2600, 3, (t) => expo(t, 0.007)), r() * (d - 0.2), 0.2);
    sfx("theatre", "ampoule-ronron", boucle(b, 0.4), 0.4);
  }
  // l'ampoule baisse : hauteur qui tombe, ronron qui s'éteint, dernier cliquetis
  {
    const d = 11;
    const b = buf(d);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const k = lisse(t / 10);
      const f = 100 - 38 * k;
      ph += (TAU * f) / SR;
      const env = Math.pow(1 - k, 1.6) * att(t, 0.3);
      b[i] = (Math.sin(ph) * 0.5 + Math.sin(ph * 2 + 0.4) * 0.26 + Math.sin(ph * 3) * 0.1) * env;
    }
    const g = aigu(d, 130, (t) => Math.pow(Math.max(0, 1 - t / 8), 2) * 0.05);
    passeHaut(g, 3000);
    ajouter(b, g, 0, 0.5);
    ajouter(b, bande(0.05, 131, () => 3000, 3, (t) => expo(t, 0.01)), 9.4, 0.4);
    sfx("theatre", "ampoule-baisse", fondu(b, 0.01, 0.6), 0.4);
  }
  // vacillement : l'ampoule hoquette
  {
    const d = 1.4;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = sin(100, t) * (0.2 + 0.6 * Math.abs(Math.sin(t * 38) * Math.sin(t * 13 + 1))) * expo(t, 0.9);
    }
    const r = rng(141);
    for (let k = 0; k < 9; k++) ajouter(b, bande(0.03, 142 + k, () => 2200 + r() * 3000, 3, (t) => expo(t, 0.006)), r() * 1.1, 0.5);
    sfx("theatre", "vacille", fondu(b, 0.002, 0.2), 0.5);
  }
  // craquements de bois (plancher, charpente)
  for (const [nom, seed, f0, f1, dur] of [["craquement-a", 151, 140, 420, 1.3], ["craquement-b", 161, 210, 90, 1.0]] as Array<[string, number, number, number, number]>) {
    const b = bande(dur, seed, (t) => f0 + (f1 - f0) * (t / dur), 6, (t) => lisse(t / 0.15) * lisse((dur - t) / 0.4) * 0.8);
    const r = rng(seed + 1);
    for (let k = 0; k < 9; k++) ajouter(b, bande(0.025, seed + 2 + k, () => 600 + r() * 900, 3.5, (t) => expo(t, 0.005)), 0.1 + r() * (dur - 0.3), 0.5);
    sfx("theatre", nom, avecReverbe(fondu(b, 0.01, 0.3), 0.35, 1.4), 0.5);
  }
  // pas sur les planches (deux variantes)
  for (const [nom, g] of [["pas-bois-a", 1], ["pas-bois-b", 2]] as Array<[string, number]>) {
    const d = 0.4;
    const b = buf(d);
    ajouter(b, bande(d, 170 + g, () => 230 + 40 * g, 1.2, (t) => expo(t, 0.05) * att(t, 0.001)), 0, 0.9);
    ajouter(b, bande(d, 175 + g, () => 1100, 1.5, (t) => expo(t, 0.012) * att(t, 0.001)), 0, 0.3);
    for (let i = 0; i < b.length; i++) b[i] += sin(78 + 8 * g, i / SR) * expo(i / SR, 0.06) * 0.7;
    ajouter(b, bande(0.2, 178 + g, () => 520 + 160 * g, 5, (t) => expo(t, 0.05) * lisse(t / 0.02)), 0.09, 0.14);
    sfx("theatre", nom, avecReverbe(fondu(b, 0.0005, 0.08), 0.4, 1.2), 0.55);
  }
  // siège qui bascule (spectateur qui se lève d'un coup) : ressort + claquement d'assise
  {
    const d = 1.1;
    const b = bande(d, 181, (t) => 300 + 240 * Math.min(1, t / 0.25), 5, (t) => lisse(t / 0.05) * expo(t, 0.18) * 0.7);
    ajouter(b, bande(0.18, 182, () => 190, 1.4, (t) => expo(t, 0.04) * att(t, 0.001)), 0.32, 1.0);
    ajouter(b, aigu(0.03, 183, (t) => expo(t, 0.006)), 0.32, 0.2);
    sfx("theatre", "siege", avecReverbe(fondu(b, 0.003, 0.3), 0.4, 1.5), 0.6);
  }
  // rideau de velours : frottement d'étoffe
  {
    const d = 3.0;
    const b = bruit(d, 191, (t) => 700 + 500 * Math.sin(t * 2.3), (t) => lisse(t / 0.6) * lisse((d - t) / 1.2) * (0.5 + 0.3 * Math.sin(t * 5.1)));
    const f = bande(d, 192, (t) => 1900 + 700 * Math.sin(t * 3.1), 0.9, (t) => lisse(t / 0.5) * lisse((d - t) / 1.2) * 0.25);
    for (let i = 0; i < b.length; i++) b[i] += f[i];
    sfx("theatre", "rideau", avecReverbe(fondu(b, 0.05, 0.6), 0.3, 1.4), 0.4);
  }
  // violoncelle du rêve : note grave tenue, vibrato, qui s'arrête net à la fin de la phrase
  {
    const d = 5.0;
    const b = buf(d);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = mf(45) * (1 + 0.004 * Math.sin(t * 5.6) * lisse(t / 0.8));
      ph += (TAU * f) / SR;
      let s = 0;
      for (let h = 1; h <= 9; h++) s += Math.sin(ph * h + h) / h;
      b[i] = s * lisse(t / 0.5) * lisse((d - t) / 1.4);
    }
    passeBas(b, () => 1800);
    sfx("theatre", "violoncelle", avecReverbe(b, 0.6, 2.2), 0.5);
  }
  // les trois notes de la berceuse (le doublage « fredonne » : timbre de boîte à musique, jamais de voix)
  for (const [nom, m] of [["note-a", 72], ["note-b", 75], ["note-c", 70]] as Array<[string, number]>) sfx("theatre", nom, avecReverbe(note(m, 3.0, 1), 0.5, 2.0), 0.55);
  // la suite que personne ne connaît : quatre notes, la dernière ne s'achève pas (hauteur qui flanche, coupe)
  {
    const d = 8;
    const b = buf(d);
    const seq: Array<[number, number]> = [[0.0, 68], [1.1, 72], [2.2, 75], [3.4, 73]];
    for (const [t0, m] of seq) ajouter(b, note(m, 2.6, 0.9), t0, 1);
    const f = mf(77);
    const dn = buf(1.6);
    let ph = 0;
    for (let i = 0; i < dn.length; i++) {
      const t = i / SR;
      ph += (TAU * f * (1 - 0.1 * lisse(t / 1.4))) / SR;
      dn[i] = Math.sin(ph) * 0.5 * expo(t, 0.7) * att(t, 0.004) * (1 - lisse((t - 1.0) / 0.5));
    }
    ajouter(b, dn, 4.6, 1);
    sfx("theatre", "suite-inachevee", avecReverbe(fondu(b, 0.002, 0.5), 0.5, 2.4), 0.5);
  }
  // souffle qui se brise (le narrateur pleure : pas de voix, seulement l'air)
  {
    const d = 3.4;
    const b = bande(d, 201, (t) => 800 + 250 * Math.sin(t * 2.2), 0.9, (t) => lisse(t / 0.4) * lisse((d - t) / 1.2) * (0.6 + 0.4 * Math.max(0, Math.sin(t * 6.5))));
    sfx("theatre", "souffle-pleur", avecReverbe(fondu(b, 0.05, 0.5), 0.3, 1.2), 0.3);
  }
}

// ====================================================================== IMMEUBLE
function immeuble() {
  // couloir : air, lointain bourdonnement de néon, quelques grincements d'immeuble (boucle)
  {
    const d = 11;
    const b = bruit(d, 301, (t) => 220 + 60 * Math.sin(t * 0.4), () => 0.4);
    const n = buf(d);
    for (let i = 0; i < n.length; i++) n[i] = sin(120, i / SR) * 0.04 + sin(240, i / SR, 1) * 0.02;
    for (let i = 0; i < b.length; i++) b[i] += n[i];
    const r = rng(302);
    for (let k = 0; k < 5; k++) ajouter(b, bande(0.5, 310 + k, (t) => 280 + 160 * t, 5, (t) => lisse(t / 0.1) * lisse((0.5 - t) / 0.3) * 0.5), r() * (d - 1.5), 0.2);
    sfx("immeuble", "couloir", boucle(b), 0.4);
  }
  // appartement blanc : ton de pièce froid, écho creux (boucle)
  {
    const d = 11;
    const b = bruit(d, 321, (t) => 130 + 40 * Math.sin(t * 0.3), () => 0.45);
    const h = bande(d, 322, (t) => 4800 + 600 * Math.sin(t * 0.7), 1.2, () => 0.015);
    for (let i = 0; i < b.length; i++) b[i] += h[i];
    sfx("immeuble", "appart", boucle(b), 0.35);
  }
  // pas sur carrelage (couloir) et pas dans l'appartement vide (réverbération longue)
  for (const [nom, g] of [["pas-carrelage-a", 1], ["pas-carrelage-b", 2]] as Array<[string, number]>) sfx("immeuble", nom, avecReverbe(pasPierre(g + 3), 0.3, 0.8), 0.55);
  for (const [nom, g] of [["pas-vide-a", 1], ["pas-vide-b", 2]] as Array<[string, number]>) sfx("immeuble", nom, avecReverbe(pasPierre(g + 6), 1.0, 2.4, 0.9, 0.2), 0.55);
  // pinceau qui trempe : plouf épais de peinture
  {
    const d = 1.1;
    const b = buf(d);
    ajouter(b, bande(d, 331, (t) => 380 + 700 * Math.min(1, t / 0.2), 1.2, (t) => lisse(t / 0.02) * expo(t, 0.12)), 0, 1.0);
    ajouter(b, bande(d, 332, () => 1700, 1.5, (t) => (t > 0.12 ? expo(t - 0.12, 0.1) * lisse((t - 0.12) / 0.01) : 0)), 0, 0.5);
    for (let i = 0; i < b.length; i++) b[i] += sin(130 - 40 * Math.min(1, i / SR / 0.3), i / SR) * expo(i / SR, 0.09) * 0.5;
    sfx("immeuble", "pinceau-trempe", fondu(b, 0.001, 0.3), 0.55);
  }
  // gouttes de peinture sur le sol (deux timbres)
  for (const [nom, f] of [["goutte-a", 1500], ["goutte-b", 1150]] as Array<[string, number]>) {
    const d = 0.5;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = sin(f * (1 + 0.8 * Math.min(1, t / 0.05)), t) * expo(t, 0.03) * att(t, 0.0005);
    }
    ajouter(b, aigu(0.02, f, (t) => expo(t, 0.004)), 0, 0.2);
    sfx("immeuble", nom, avecReverbe(fondu(b, 0.0003, 0.1), 0.4, 0.8), 0.45);
  }
  // pinceau sur le mur : coups longs de poils mouillés
  {
    const d = 2.4;
    const b = bande(d, 341, (t) => 2200 + 900 * Math.sin(t * 5.2), 0.9, (t) => lisse(t / 0.15) * lisse((d - t) / 0.5) * (0.4 + 0.4 * Math.sin(t * 4.6) ** 2));
    sfx("immeuble", "pinceau-mur", fondu(b, 0.01, 0.3), 0.35);
  }
  // rouleau de peinture blanche : va-et-vient humide (boucle)
  {
    const d = 5.6;
    const b = bande(d, 351, (t) => 1500 + 500 * Math.sin(TAU * t / 1.4), 0.8, (t) => 0.4 + 0.35 * Math.sin(TAU * t / 1.4 - 1) ** 2);
    const g = bruit(d, 352, () => 450, (t) => 0.2 + 0.15 * Math.sin(TAU * t / 1.4));
    for (let i = 0; i < b.length; i++) b[i] += g[i];
    sfx("immeuble", "rouleau", boucle(b, 0.6), 0.35);
  }
  // porte qui grince et se referme
  {
    const d = 2.0;
    const b = bande(d, 361, (t) => 420 + 380 * Math.sin(Math.min(1, t / 1.5) * 1.5), 7, (t) => lisse(t / 0.1) * lisse((1.9 - t) / 0.35) * 0.8);
    ajouter(b, bande(d, 362, (t) => 900 + 400 * t, 4, (t) => lisse(t / 0.2) * lisse((1.8 - t) / 0.4) * 0.25), 0, 1);
    sfx("immeuble", "porte", avecReverbe(fondu(b, 0.01, 0.2), 0.45, 1.2), 0.5);
  }
  // crayon d'enfant sur une feuille : gribouillis rapides
  {
    const d = 1.6;
    const r = rng(371);
    const b = buf(d);
    for (let k = 0; k < 11; k++) ajouter(b, bande(0.14, 372 + k, () => 3200 + r() * 1800, 1.4, (t) => lisse(t / 0.02) * lisse((0.14 - t) / 0.05)), 0.05 + k * 0.13, 0.5 + 0.4 * r());
    sfx("immeuble", "crayon", fondu(b, 0.005, 0.15), 0.3);
  }
  // le trait froid : nappe aiguë qui monte lentement, écho de pièce vide (sur la phrase manuscrite)
  {
    const d = 8;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const e = lisse(t / 3) * lisse((d - t) / 2.5);
      b[i] = (sin(mf(79), t) * 0.4 + sin(mf(79) * 1.004, t, 1) * 0.4 + sin(mf(67), t) * 0.25 + sin(mf(91), t, 2) * 0.05 * Math.sin(t * 0.9) ** 2) * e;
    }
    sfx("immeuble", "nappe-froide", avecReverbe(b, 0.5, 2.0), 0.3);
  }
}

// ====================================================================== COUR
function cour() {
  // vent de fin d'après-midi dans la cour, grains de poussière sur les pavés (boucle)
  {
    const d = 11;
    const b = bruit(d, 401, (t) => 420 + 200 * Math.sin(t * 0.45) + 90 * Math.sin(t * 1.3), (t) => 0.5 + 0.3 * Math.sin(t * 0.37 + 1));
    const r = rng(402);
    for (let k = 0; k < 40; k++) ajouter(b, bande(0.02, 410 + k, () => 4800 + r() * 2800, 3, (t) => expo(t, 0.004)), r() * (d - 0.2), 0.05 + 0.1 * r());
    sfx("cour", "vent-cour", boucle(b), 0.4);
  }
  // crépuscule : grillons très lointains (modulation lente, jamais de mélodie) (boucle)
  {
    const d = 8;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const p = Math.max(0, Math.sin(TAU * 11 * t)) * Math.max(0, Math.sin(TAU * 0.5 * t - 0.5));
      b[i] = sin(4300, t) * p * 0.06 + sin(4500, t, 1) * p * 0.04;
    }
    sfx("cour", "crepuscule", boucle(b, 0.5), 0.2);
  }
  // lampadaire : bourdonnement de ballast et grésillement léger (boucle)
  {
    const d = 5.2;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = sin(100, t) * 0.4 + sin(200, t, 0.7) * 0.22 + sin(300, t) * 0.08;
    }
    const g = aigu(d, 421, () => 0.03);
    passeHaut(g, 3500);
    ajouter(b, g, 0, 0.5);
    sfx("cour", "lampadaire", boucle(b, 0.4), 0.3);
  }
  // pas sur les pavés (deux variantes), voisins des pas de la place
  for (const [nom, g] of [["pas-pave-a", 2], ["pas-pave-b", 5]] as Array<[string, number]>) sfx("cour", nom, avecReverbe(pasPierre(g), 0.35, 0.9), 0.55);
  // étoffe d'un geste ample (le père qui explique, puis dont les bras retombent)
  {
    const d = 0.9;
    const b = bande(d, 431, (t) => 1100 + 900 * Math.sin(t * 3.5), 0.9, (t) => lisse(t / 0.12) * lisse((d - t) / 0.4) * 0.7);
    sfx("cour", "geste", fondu(b, 0.01, 0.25), 0.3);
  }
  // l'ombre démesurée : bourdon grave qui gonfle (boucle)
  {
    const d = 10;
    const b = buf(d);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = (sin(mf(33), t) * 0.5 + sin(mf(33) * 1.006, t, 1) * 0.4 + sin(mf(45), t, 2) * 0.15 * Math.sin(t * 0.6) ** 2) * (0.7 + 0.3 * Math.sin(TAU * t / 10));
    }
    sfx("cour", "bourdon-ombre", boucle(b, 1.0), 0.3);
  }
  // papier de photographie : froissement tendu, puis retournement (claquement sec du carton)
  {
    const d = 1.0;
    const b = bande(d, 441, (t) => 3000 + 1200 * Math.sin(t * 14), 0.8, (t) => lisse(t / 0.04) * lisse((d - t) / 0.4) * 0.4 * (0.5 + 0.5 * Math.sin(t * 38) ** 2));
    sfx("cour", "papier", fondu(b, 0.003, 0.25), 0.35);
  }
  {
    const d = 1.1;
    const b = buf(d);
    ajouter(b, bande(0.4, 451, (t) => 2200 - 800 * t, 0.9, (t) => lisse(t / 0.03) * expo(t, 0.09)), 0, 0.8);
    ajouter(b, bande(0.1, 452, () => 1400, 2.5, (t) => expo(t, 0.012)), 0.3, 0.9);
    sfx("cour", "photo-retournee", fondu(b, 0.002, 0.3), 0.45);
  }
  // battement de cœur (étouffé)
  {
    const d = 1.1;
    const b = buf(d);
    for (const [t0, g] of [[0.0, 1.0], [0.24, 0.7]] as Array<[number, number]>) {
      const h = buf(0.3);
      for (let i = 0; i < h.length; i++) {
        const t = i / SR;
        h[i] = sin(52 - 14 * Math.min(1, t / 0.08), t) * expo(t, 0.06) * att(t, 0.004) * g;
      }
      ajouter(b, h, t0, 1);
    }
    sfx("cour", "coeur", fondu(b, 0.001, 0.2), 0.5);
  }
  // note grave qui monte : le deuxième enfant derrière la mère (puis la date)
  {
    const d = 4.0;
    const b = buf(d);
    let ph = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      ph += (TAU * mf(40 + 2 * lisse(t / 3))) / SR;
      b[i] = (Math.sin(ph) * 0.6 + Math.sin(ph * 2) * 0.22 + Math.sin(ph * 3) * 0.08) * lisse(t / 1.2) * lisse((d - t) / 1.4);
    }
    sfx("cour", "note-grave", avecReverbe(b, 0.5, 1.8), 0.45);
  }
}

theatre();
immeuble();
cour();
console.log("sons écrits dans", OUT, "(theatre, immeuble, cour)");
