/**
 * Bruitages de « Règle n°6 » (vidéo regle-ligne) : 100 % synthétisés (déterministes, aucun échantillon externe), jamais de chanson ni de paroles.
 * Feu qui crépite (boucle), vent glacé (boucle), pouls grave de la ligne (battement double, doux et fort), gong de dix-huit heures, pas dans la neige et dans la cendre,
 * pas pressés de la foule (boucle), fissure de glace, frisson de froid, extinction de la lanterne, vide avant la révélation, souffle de braises, étincelles,
 * embrasement de l'aurore, accord ému et note de piano d'aurore.
 * Générés par `npx tsx scripts/gen-sfx-frontiere.ts` dans video/public/sfx/frontiere/ (la musique « Numbers » est dans numbers/ ; tic et toc d'horloge viennent de numbers/).
 */
import {
  SR, TAU, buf, sin, expo, att, mf, lisse, rng, ajouter, fondu, bande, bruit, reverbe, filtreBande, passeBas, periodique,
  cloche, PARTIELS_BRONZE, piano, nappeDouce, ecrireSfx, ecrireManifeste,
} from "./synth-numbers";

function avecSalle(b: Float32Array, humide: number, decay = 0.84, queue = 1.2) {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.5);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
}
function bruitBlanc(n: number, seed: number) {
  const r = rng(seed);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
}

/** Le feu : grondement grave continu et crépitements (boucle de 8 s). */
function crepite() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const src = bruitBlanc(n, 41001);
  const grave = periodique(src, (x) => passeBas(x, () => 380));
  const moyen = periodique(bruitBlanc(n, 41002), (x) => filtreBande(x, 900, 0.8));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = grave[i] * 3.2 * (0.7 + 0.3 * Math.sin(TAU * 0.25 * t + 1)) + moyen[i] * 0.9 * (0.5 + 0.5 * Math.sin(TAU * 0.375 * t));
  }
  const r = rng(41003);
  for (let k = 0; k < 95; k++) {
    const t0 = r() * dur;
    const f = 1800 + r() * 3600;
    const d = 0.004 + 0.02 * r();
    const g = 0.15 + 0.5 * r() * r();
    const o = Math.round(t0 * SR);
    let y = 0;
    const rr = rng(41100 + k);
    for (let i = 0; i < Math.round(d * 6 * SR); i++) {
      const t = i / SR;
      y += (1 - Math.exp((-TAU * f) / SR)) * (rr() * 2 - 1 - y);
      b[(o + i) % n] += y * expo(t, d) * g;
    }
  }
  return b;
}
/** Vent glacé : souffle large qui monte et descend, sifflement aigu (boucle de 8 s). */
function vent() {
  const dur = 8;
  const n = Math.round(dur * SR);
  const bas = periodique(bruitBlanc(n, 41201), (x) => filtreBande(x, 650, 0.9));
  const haut = periodique(bruitBlanc(n, 41202), (x) => filtreBande(x, 2400, 2.4));
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    b[i] = bas[i] * 0.9 * (0.55 + 0.45 * Math.sin(TAU * 0.125 * t + 0.5)) + haut[i] * 0.55 * (0.4 + 0.6 * Math.max(0, Math.sin(TAU * 0.25 * t + 2)));
  }
  return b;
}
/** Pouls de la ligne : battement double très grave (« comme un cœur »). `fort` : plus profond, plus long, avec un halo cristallin. */
function pouls(fort: boolean) {
  const b = buf(fort ? 2.6 : 1.4);
  const un = (t0: number, a: number, f0: number) => {
    for (let i = Math.round(t0 * SR); i < b.length; i++) {
      const t = i / SR - t0;
      const f = f0 * (1 + 0.8 * expo(t, 0.05));
      b[i] += sin(f, t) * expo(t, fort ? 0.28 : 0.16) * att(t, 0.004) * a;
      b[i] += sin(f * 2.01, t) * expo(t, 0.07) * att(t, 0.003) * a * 0.18;
    }
  };
  un(0, 1, fort ? 40 : 46);
  un(fort ? 0.34 : 0.3, 0.62, fort ? 36 : 42);
  ajouter(b, bande(0.2, 41301, () => 220, 1.1, (t) => expo(t, 0.04)), 0, 0.22);
  if (fort) ajouter(b, bande(2.0, 41302, () => 3400, 6, (t) => expo(t, 0.7) * att(t, 0.05)), 0.02, 0.1);
  return fondu(avecSalle(b, fort ? 0.28 : 0.14, 0.8, fort ? 1.6 : 0.5), 0.0006, 0.2);
}
/** Gong de dix-huit heures : grande cloche de bronze grave. */
function gong() {
  const b = cloche(98, 7.5, PARTIELS_BRONZE, 2.4, { frappe: 0.3, battement: 0.0022, brillance: 2400 });
  return fondu(avecSalle(b, 0.45, 0.88, 2.0), 0.001, 1.8);
}
/** Un pas dans la neige fraîche : craquement étouffé (deux timbres). */
function pasNeige(v: number) {
  const b = buf(0.34);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 84 : 72) * (1 + 0.4 * expo(t, 0.03)), t) * expo(t, 0.05) * att(t, 0.002) * 0.5;
  }
  ajouter(b, bande(0.2, 41401 + v, (t) => (v ? 2900 : 2300) - 700 * t, 1.5, (t) => expo(t, 0.045) * (0.6 + 0.4 * Math.sin(TAU * 38 * t))), 0.004, 0.55);
  ajouter(b, bande(0.1, 41403 + v, () => 4200, 2, (t) => expo(t, 0.012)), 0, 0.25);
  return fondu(avecSalle(b, 0.06, 0.6, 0.12), 0.0006, 0.08);
}
/** Un pas dans la cendre : matière sèche, plus grave et crissante. */
function pasCendre(v: number) {
  const b = buf(0.3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin((v ? 104 : 90) * (1 + 0.4 * expo(t, 0.03)), t) * expo(t, 0.04) * att(t, 0.002) * 0.6;
  }
  ajouter(b, bande(0.14, 41501 + v, () => (v ? 1500 : 1200), 1.1, (t) => expo(t, 0.03)), 0.003, 0.5);
  ajouter(b, bande(0.08, 41503 + v, () => 3600, 3, (t) => expo(t, 0.01) * (0.5 + 0.5 * Math.sin(TAU * 90 * t))), 0, 0.25);
  return fondu(avecSalle(b, 0.05, 0.6, 0.1), 0.0006, 0.08);
}
/** Pas pressés de la foule qui avance (boucle de 6 s) : pas irréguliers + souffle de braises. */
function foulePas() {
  const dur = 6;
  const n = Math.round(dur * SR);
  const b = new Float32Array(n);
  const r = rng(41601);
  for (let k = 0; k < 74; k++) {
    const t0 = (k / 74) * dur + (r() - 0.5) * 0.05;
    const f = 70 + r() * 40;
    const g = 0.35 + 0.65 * r();
    const o = Math.round(t0 * SR);
    const nn = Math.round(0.14 * SR);
    let y = 0;
    for (let i = 0; i < nn; i++) {
      const t = i / SR;
      y += (1 - Math.exp((-TAU * (900 + r() * 400)) / SR)) * (r() * 2 - 1 - y);
      b[((o + i) % n + n) % n] += (sin(f, t) * expo(t, 0.03) * 0.55 + y * expo(t, 0.025) * 0.4) * g * att(t, 0.002);
    }
  }
  const grave = periodique(bruitBlanc(n, 41602), (x) => filtreBande(x, 320, 0.7));
  for (let i = 0; i < n; i++) b[i] += grave[i] * 0.5 * (0.6 + 0.4 * Math.sin(TAU * (1 / 3) * (i / SR)));
  return b;
}
/** Fissure dans la glace : claquement net, craquement qui court, résonance cristalline. */
function fissure() {
  const b = buf(1.8);
  ajouter(b, bande(0.06, 41701, () => 4600, 2, (t) => expo(t, 0.008)), 0, 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(1900 * Math.exp(-t * 7) + 260, t) * expo(t, 0.05) * att(t, 0.0008) * 0.45;
  }
  const r = rng(41702);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.05 + k * 0.045 + r() * 0.03;
    ajouter(b, bande(0.05, 41710 + k, () => 2200 + r() * 3600, 3, (t) => expo(t, 0.01)), t0, 0.28 * (1 - k / 11));
  }
  ajouter(b, bande(1.4, 41703, () => 3300, 9, (t) => expo(t, 0.5) * att(t, 0.01)), 0.02, 0.12);
  return fondu(avecSalle(b, 0.3, 0.86, 1.0), 0.0004, 0.4);
}
/** Frisson de froid : souffle aigu qui tremble. */
function frisson() {
  const b = buf(3.2);
  const r = rng(41801);
  let lp = 0;
  let bp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2 * Math.sin((Math.PI * (2600 + 500 * Math.sin(TAU * 0.5 * t))) / SR);
    lp += f * bp;
    const hp = r() * 2 - 1 - lp - bp / 3;
    bp += f * hp;
    b[i] = bp * (0.55 + 0.45 * Math.sin(TAU * 13 * t)) * lisse(t / 0.5) * lisse((3.2 - t) / 1.2);
  }
  return b;
}
/** La lanterne s'éteint : petit déclic, soupir grave qui s'éteint. */
function extinction() {
  const b = buf(2.0);
  ajouter(b, bande(0.03, 41901, () => 3200, 3, (t) => expo(t, 0.006)), 0, 0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += sin(120 * Math.exp(-t * 1.1) + 38, t) * lisse(t / 0.02) * expo(t, 0.55) * 0.7;
    b[i] += sin(180 * Math.exp(-t * 1.4) + 55, t, 1) * lisse(t / 0.02) * expo(t, 0.35) * 0.25;
  }
  ajouter(b, bruit(1.2, 41902, (t) => 700 - 450 * t, (t) => expo(t, 0.3) * lisse(t / 0.05)), 0.01, 0.2);
  return fondu(avecSalle(b, 0.25, 0.85, 1.0), 0.0008, 0.5);
}
/** Le vide avant la révélation : drone très grave qui gonfle, souffle sourd. */
function vide() {
  const b = buf(5.0);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = lisse(t / 2.6) * lisse((5.0 - t) / 1.6);
    b[i] = (sin(55, t) * 0.6 + sin(82.4, t, 1) * 0.28 + sin(110.3, t, 2) * 0.1) * e * (1 + 0.06 * Math.sin(TAU * 0.4 * t));
  }
  ajouter(b, bruit(4.8, 41951, (t) => 160 + 140 * lisse(t / 3), (t) => lisse(t / 2.8) * lisse((4.8 - t) / 1.4)), 0.1, 0.22);
  return avecSalle(b, 0.3, 0.9, 1.2);
}
/** Souffle de braises : le vent qui emporte des braises vers la ligne, crépitements dans l'air. */
function braises() {
  const b = buf(3.4);
  ajouter(b, bruit(3.2, 42001, (t) => 500 + 1700 * lisse(t / 1.4) - 1100 * lisse((t - 1.8) / 1.4), (t) => lisse(t / 0.9) * lisse((3.2 - t) / 1.2)), 0.05, 0.5);
  const r = rng(42002);
  for (let k = 0; k < 34; k++) {
    const t0 = 0.2 + r() * 2.8;
    ajouter(b, bande(0.03, 42010 + k, () => 2500 + r() * 3500, 4, (t) => expo(t, 0.006)), t0, 0.14 + 0.2 * r());
  }
  return fondu(avecSalle(b, 0.14, 0.7, 0.4), 0.01, 0.5);
}
/** Étincelles (gouttes de cristal qui tintent). */
function etincelle() {
  const b = buf(1.6);
  const r = rng(42101);
  for (let k = 0; k < 9; k++) {
    const t0 = k * 0.06 + r() * 0.05;
    const f = 2600 + r() * 3200;
    for (let i = Math.round(t0 * SR); i < Math.min(b.length, Math.round((t0 + 0.9) * SR)); i++) {
      const t = i / SR - t0;
      b[i] += (sin(f, t) + 0.4 * sin(f * 2.76, t)) * expo(t, 0.16) * att(t, 0.001) * 0.2 * (1 - k * 0.07);
    }
  }
  return fondu(avecSalle(b, 0.35, 0.86, 0.9), 0.0005, 0.4);
}
/** L'embrasement : la ligne s'enflamme en aurore (montée de lumière, éclat, résonance). */
function embrasement() {
  const b = buf(7.0);
  // montée : balayage de sinus + souffle
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    if (t < 1.0) b[i] += sin(180 * Math.pow(10, (t / 1.0) * 1.1) * 0.25, t) * lisse(t / 0.9) * 0.25;
  }
  ajouter(b, bruit(1.0, 42201, (t) => 400 + 6000 * t, (t) => lisse(t / 0.95)), 0, 0.28);
  // éclat à t = 1 s
  const e0 = Math.round(1.0 * SR);
  for (let i = e0; i < b.length; i++) {
    const t = (i - e0) / SR;
    b[i] += sin(44 * (1 + 0.6 * expo(t, 0.08)), t) * expo(t, 0.7) * att(t, 0.004) * 0.9;
  }
  ajouter(b, bande(0.6, 42202, () => 1300, 0.8, (t) => expo(t, 0.14)), 1.0, 0.6);
  // aurore : accord scintillant (do majeur élargi) qui s'ouvre
  const accord = nappeDouce([mf(48), mf(55), mf(60), mf(64), mf(67), mf(71)], 3.4, 1.0, 2.4, 0.5);
  ajouter(b, accord, 1.0, 0.7);
  const r = rng(42203);
  for (let k = 0; k < 18; k++) {
    const t0 = 1.1 + r() * 3.2;
    const f = mf([84, 88, 91, 95, 83][k % 5]);
    for (let i = Math.round(t0 * SR); i < Math.min(b.length, Math.round((t0 + 1.2) * SR)); i++) {
      const t = i / SR - t0;
      b[i] += sin(f, t) * expo(t, 0.3) * att(t, 0.002) * 0.07;
    }
  }
  return fondu(avecSalle(b, 0.45, 0.9, 2.2), 0.0005, 1.8);
}
/** Accord ému : la chaleur rejoint le froid (la mineur → la majeur ouvert), nappe chaude. */
function accordEmu() {
  const b = nappeDouce([mf(45), mf(52), mf(57), mf(60), mf(64)], 5.0, 1.4, 2.6, 0.9);
  ajouter(b, nappeDouce([mf(57), mf(61), mf(64), mf(69)], 3.4, 1.8, 2.4, 0.5), 1.8, 0.8);
  return fondu(avecSalle(b, 0.4, 0.88, 1.8), 0.02, 2.2);
}
function noteAurore(m: number, dur = 7.5) {
  return fondu(avecSalle(piano(m, dur, 0.6, 2.0), 0.8, 0.9, 2.5), 0.002, 2.0);
}

export function genererFrontiere(dir: string) {
  const w = (n: string, b: Float32Array, p: number) => ecrireSfx(dir, n, b, p);
  w("crepite", crepite(), 0.55);
  w("vent", vent(), 0.5);
  w("pouls", pouls(false), 0.9);
  w("pouls-fort", pouls(true), 0.95);
  w("gong", gong(), 0.8);
  w("pas-neige-a", pasNeige(0), 0.65);
  w("pas-neige-b", pasNeige(1), 0.65);
  w("pas-cendre-a", pasCendre(0), 0.65);
  w("pas-cendre-b", pasCendre(1), 0.65);
  w("foule-pas", foulePas(), 0.55);
  w("fissure", fissure(), 0.8);
  w("frisson", frisson(), 0.4);
  w("extinction", extinction(), 0.7);
  w("vide", vide(), 0.7);
  w("braises", braises(), 0.6);
  w("etincelle", etincelle(), 0.6);
  w("embrasement", embrasement(), 0.9);
  w("accord-emu", accordEmu(), 0.7);
  w("note-aurore", noteAurore(72), 0.7);
  w("note-aurore-haute", noteAurore(79, 7.5), 0.6);
  ecrireManifeste(dir);
}
