/**
 * « Règle n°14 de la ville : un arbre par habitant » (arbres) — le monde : constantes et géométrie PURES (aucun DOM, aucun tsx ; lues
 * par l'histoire, les plans, le dessin et les sons). Une petite ville ORIGINALE de collines, en hiver SEC (gel blanc, givre sur l'herbe,
 * ciel bleu froid, pas de neige) — rien à voir avec la ville de montagne enneigée aux bougies :
 *   - l'AVENUE DES ARBRES (x de -98 à 0, chaussée |z| < 3,6, trottoirs, clôtures basses à |z| = 5,2, jardins givrés jusqu'aux façades à
 *     |z| = FZ), longue rue en pente qui MONTE vers la place (sol en y = PENTE·x) ; maisons de briques et de bois aux couleurs pastel ;
 *     devant CHAQUE maison, un ou deux arbres gris et nus, avec leur PETITE PLAQUE sur piquet (numéro, nom inventé, année) ;
 *   - la PLACE (0 < x < 30, plate) : kiosque, bancs, panneau « RÈGLE N°14 : UN ARBRE PAR HABITANT » à l'entrée, affiche
 *     « RÈGLE N°15 / DEMAIN » sur le mur est ;
 *   - la MAISON n°12 du narrateur (côté nord, x ≈ -26) : façade vert sauge, porte jaune, fenêtre de sa chambre à l'étage ; devant, le
 *     CHÊNE immense de papa et le PETIT ÉRABLE tenu par des tuteurs et des cordes ;
 *   - la cuisine (décor à part, loin au sud).
 * +x = est (vers la place), +z = sud, y = haut. Avatars ≈ 2,9 u (le narrateur, 12 ans : × 0,8 ; papa × 1,08).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Sol, avenue, place
export const PENTE = 0.06;
export const solY = (x: number) => (x < 0 ? PENTE * Math.max(x, -150) : 0);
export const RUE = { x0: -98, x1: 0 };
/** Façades en z = ±FZ ; chaussée |z| < ROUTE ; clôtures en |z| = CLOT. */
export const FZ = 11;
export const ROUTE = 3.6;
export const CLOT = 5.2;
export const PLACE = { x0: 0, x1: 30, z: 18 };

// ------------------------------------------------------------------ Maisons
export type Maison = {
  id: number;
  /** numéro affiché */
  num: number;
  cx: number;
  cz: number;
  ry: number;
  w: number;
  p: number;
  h: number;
  y0: number;
  /** 0..5 brique peinte, 6..9 bardage de bois */
  mur: number;
  couleur: string;
  toit: string;
  porte: string;
  /** position locale (x) de la porte ; null : pas de porte (rangée du fond) */
  px: number | null;
  detail: boolean;
  special?: "douze";
};
export const PASTELS = ["#E8B4B0", "#A8C8E0", "#F2DC9A", "#C4B4DC", "#B4D8C4", "#F0C8A0", "#D8A8A0", "#B8C8D8", "#E8D0B8", "#C8D8A8"];
export const TOITS = ["#5A4A4E", "#4A5058", "#6A4E40", "#58505E"];
export const PORTES = ["#B8403A", "#3A5A8A", "#2E6A4E", "#8A4A6A", "#4A4A54", "#C87A3A"];
export const SAUGE = "#9DB89A";
export const JAUNE = "#F2C230";
let nId = 0;
function rangee(out: Maison[], u0: number, u1: number, place: (u: number) => [number, number], ry: number, graine: number, o: { detail?: boolean; hmin?: number; dy?: number; plat?: boolean; trous?: Array<[number, number]> } = {}): void {
  let u = u0;
  let n = 0;
  while (u < u1 - 3) {
    const trou = o.trous?.find(([a, b]) => u >= a - 0.01 && u < b);
    if (trou) {
      u = trou[1];
      continue;
    }
    const prochain = o.trous?.filter(([a]) => a > u).sort((x, y) => x[0] - y[0])[0];
    const lim = prochain ? Math.min(u1, prochain[0]) : u1;
    let w = Math.min(lim - u, 6.6 + al(graine + n * 3.1) * 2.2);
    if (lim - u - w < 3.4) w = lim - u;
    const [cx, cz] = place(u + w / 2);
    const g = graine + n;
    const h = (o.hmin ?? 6.2) + Math.floor(al(g * 5.3 + 1) * 3) * 1.0;
    const det = o.detail ?? true;
    const mur = Math.floor(al(g * 7.7) * 10);
    out.push({ id: nId++, num: 0, cx, cz, ry, w: w - 0.5, p: 8, h, y0: (o.plat ? 0 : solY(cx)) + (o.dy ?? 0), mur, couleur: PASTELS[(g * 3 + 1) % PASTELS.length], toit: TOITS[g % TOITS.length], porte: PORTES[(g * 5 + 1) % PORTES.length], px: det ? (al(g * 2.3) - 0.5) * Math.max(0, w - 3.4) * 0.6 : null, detail: det });
    u += w;
    n++;
  }
}
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  rangee(out, RUE.x0, RUE.x1 - 0.2, (u) => [u, -FZ], 0, 11);
  rangee(out, RUE.x0, RUE.x1 - 0.2, (u) => [RUE.x1 - 0.2 + RUE.x0 - u, FZ], PI, 53);
  // place : nord, sud, est (avec la rue qui continue au milieu)
  rangee(out, 1.0, PLACE.x1, (u) => [u, -PLACE.z], 0, 91, { plat: true, hmin: 7.4 });
  rangee(out, 1.0, PLACE.x1, (u) => [PLACE.x1 + 1.0 - u, PLACE.z], PI, 97, { plat: true, hmin: 7.4 });
  rangee(out, -PLACE.z, PLACE.z, (u) => [PLACE.x1, -u], -PI / 2, 113, { plat: true, hmin: 7.8, trous: [[-4, 4]] });
  // angles avenue / place (pignons vers la place)
  rangee(out, -PLACE.z, -FZ - 0.5, (u) => [0.4, u], PI / 2, 71, { plat: true, hmin: 7.2, detail: false });
  rangee(out, FZ + 0.5, PLACE.z, (u) => [0.4, u], PI / 2, 77, { plat: true, hmin: 7.2, detail: false });
  // bas de l'avenue, et deux rangées plus hautes sur les collines (on n'en voit que les toits)
  rangee(out, -FZ - 6, FZ + 6, (u) => [RUE.x0 - 1, u], PI / 2, 131, { detail: false, hmin: 7.0 });
  rangee(out, RUE.x0 + 4, -6, (u) => [u, -27], 0, 151, { detail: false, dy: 3.6, hmin: 6.0 });
  rangee(out, RUE.x0 + 4, -6, (u) => [RUE.x0 - 2 - u, 27.5], PI, 171, { detail: false, dy: -1.6, hmin: 6.4 });
  // la maison n°12
  const i12 = out.findIndex((m) => m.ry === 0 && m.cz === -FZ && Math.abs(m.cx + 26) < 4);
  if (i12 >= 0) out[i12] = { ...out[i12], special: "douze", w: Math.max(out[i12].w, 9.0), couleur: SAUGE, porte: JAUNE, px: 0.4, h: 8.0, mur: 7 };
  // numéros : côté nord pairs (de la place vers le bas), côté sud impairs
  const nord = out.filter((m) => m.ry === 0 && m.cz === -FZ).sort((a, b) => b.cx - a.cx);
  const sud = out.filter((m) => m.ry === PI && m.cz === FZ).sort((a, b) => b.cx - a.cx);
  nord.forEach((m, i) => (m.num = m.special ? 12 : 2 * (i + 1) === 12 ? 32 : 2 * (i + 1)));
  sud.forEach((m, i) => (m.num = 1 + 2 * i === 7 ? 27 : 1 + 2 * i));
  // l'arbre mort de l'accroche (n°7, en haut de l'avenue) ; les arbres n°42 et n°43 (voisins, côté sud, plus bas)
  const proche = (l: Maison[], x: number) => l.filter((m) => m.px !== null).sort((a, b) => Math.abs(a.cx - x) - Math.abs(b.cx - x))[0];
  proche(sud, -10).num = 7;
  const m42 = proche(sud, -64);
  m42.num = 42;
  const m43 = sud.filter((m) => m.cx > m42.cx + 1 && m.px !== null).sort((a, b) => a.cx - b.cx)[0];
  m43.num = 43;
  return out;
})();
export const DOUZE = MAISONS.find((m) => m.special === "douze")!;
/** Point local (repère de la maison : façade en z = 0, +z devant) → monde. */
export function loc(m: Maison, p: V3): V3 {
  const c = Math.cos(m.ry);
  const s = Math.sin(m.ry);
  return [m.cx + p[0] * c + p[2] * s, m.y0 + p[1], m.cz - p[0] * s + p[2] * c];
}
/** Point au sol (pente de l'avenue) devant une maison, coordonnées locales. */
export function solDe(m: Maison, x: number, z: number): V3 {
  const p = loc(m, [x, 0, z]);
  return [p[0], solY(p[0]), p[2]];
}

// ------------------------------------------------------------------ Fenêtres (repère local)
export type Fenetre = { m: number; lp: V3; l: number; h: number; i: number; p: V3; etage: number; chambre?: boolean; berceau?: boolean };
export const FENETRES: Fenetre[] = (() => {
  const out: Fenetre[] = [];
  for (const m of MAISONS) {
    const cols = Math.max(1, Math.floor((m.w - 0.4) / 2.0));
    const pas = m.w / cols;
    for (let f = 0; ; f++) {
      const y = 1.75 + f * 2.7;
      if (y + 1.0 > m.h - 0.3) break;
      for (let c = 0; c < cols; c++) {
        const x = -m.w / 2 + pas * (c + 0.5);
        if (f === 0 && m.px !== null && Math.abs(x - m.px) < 1.35) continue;
        const ch = m.special === "douze" && f === 1 && c === cols - 1;
        const be = m.special === "douze" && f === 0 && c === cols - 1;
        out.push({ m: m.id, lp: [x, y, 0.05], l: ch ? 1.3 : 1.0, h: ch ? 1.45 : 1.4, i: out.length, p: loc(m, [x, y, 0.05]), etage: f, chambre: ch, berceau: be });
      }
    }
  }
  return out;
})();
export const CHAMBRE = FENETRES.find((f) => f.chambre)!;
export const FEN_BERCEAU = FENETRES.find((f) => f.berceau)!;

// ------------------------------------------------------------------ Arbres
export type Seg = { a: V3; b: V3; r: number; lvl: number; br: number };
export type Arbre = { id: string; num: number; nom: string; annee: number; p: V3; ry: number; h: number; mort: boolean; m: number; segs: Seg[]; plaque: V3 };
const NOMS = ["MOREL", "FAURE", "ROCHE", "BLANC", "LEROY", "GARNIER", "BRUN", "PERRIN", "CLÉMENT", "AUBRY", "MARCHAND", "RENAUD", "LEMAIRE", "VIDAL", "BARRE", "NOËL", "CARON", "DUVAL", "JOLY", "MAILLARD"];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const nrm = (a: V3): V3 => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
/** Direction (azimut `az`, élévation `el`) → vecteur unité. */
const dirAE = (az: number, el: number): V3 => [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
/** Branche courbée en `n` segments (rayon dégressif) ; renvoie le point final. */
function branche(out: Seg[], a: V3, d: V3, l: number, r0: number, r1: number, n: number, lvl: number, br: number, courbe: V3 = [0, -0.12, 0]): V3 {
  let p = a;
  let dd = d;
  for (let i = 0; i < n; i++) {
    const q = add(p, mul(dd, l / n));
    out.push({ a: p, b: q, r: r0 + ((r1 - r0) * i) / Math.max(1, n - 1), lvl, br });
    p = q;
    dd = nrm(add(dd, courbe));
  }
  return p;
}
/** Arbre gris et nu (tous les arbres de la ville sauf l'érable) : tronc, 4-6 maîtresses branches, rameaux. `dos` = azimut vers la façade. */
export function arbreGris(base: V3, h: number, g: number, dos: number): Seg[] {
  const out: Seg[] = [];
  const ht = h * (0.38 + 0.08 * al(g));
  const top = branche(out, base, nrm([0.06 * (al(g * 2) - 0.5), 1, 0.06 * (al(g * 3) - 0.5)]), ht, 0.22 * (h / 7), 0.17 * (h / 7), 2, 0, -1, [0, 0, 0]);
  const nb = 4 + Math.floor(al(g * 5) * 3);
  for (let k = 0; k < nb; k++) {
    let az = (k / nb) * PI * 2 + al(g * 7 + k) * 0.8;
    // jamais vers la façade de trop près
    if (Math.cos(az - dos) > 0.7) az += 1.2;
    const el = 0.75 + 0.45 * al(g * 11 + k);
    const a: V3 = add(base, [0, ht * (0.7 + 0.3 * al(g * 13 + k)), 0]);
    const l = h * (0.42 + 0.18 * al(g * 17 + k));
    const fin = branche(out, k === 0 ? top : a, dirAE(az, el), l, 0.1 * (h / 7), 0.05 * (h / 7), 2, 1, k, [0, 0.05, 0]);
    for (let j = 0; j < 2; j++) {
      const az2 = az + (j ? 0.7 : -0.7) * (0.6 + al(g + k * 3 + j));
      branche(out, add(fin, [0, -0.2, 0]), dirAE(az2, el + 0.2), l * 0.45, 0.04 * (h / 7), 0.025 * (h / 7), 1, 2, k);
    }
  }
  return out;
}
/** Arbres de l'avenue : un ou deux par jardin (devant chaque maison de la rue), plaque sur piquet devant chacun. */
export const ARBRES: Arbre[] = (() => {
  const out: Arbre[] = [];
  let g = 0;
  for (const m of MAISONS) {
    if (m.px === null || m.special || Math.abs(m.cz) !== FZ) continue;
    const deux = m.w > 7.4 && al(m.id * 3.3) > 0.45;
    const xs = deux ? [-m.w / 2 + 1.6, m.w / 2 - 1.6] : [m.px > 0 ? -m.w / 4 - 0.4 : m.w / 4 + 0.4];
    xs.forEach((x, j) => {
      if (Math.abs(x - m.px!) < 1.6) x += x > m.px! ? 1.4 : -1.4;
      const z = 3.2 + 0.8 * al(m.id * 5.1 + j);
      const base = solDe(m, x, z);
      const h = 6.5 + 2.8 * al(m.id * 9.7 + j);
      const plaque = solDe(m, x + 0.9, z + 1.1);
      out.push({ id: `a${m.id}-${j}`, num: m.num, nom: NOMS[(m.id * 7 + j) % NOMS.length], annee: 1940 + Math.floor(al(m.id * 2.9 + j) * 80), p: base, ry: m.ry, h, mort: false, m: m.id, segs: arbreGris(base, h, g++, m.ry === 0 ? PI : 0), plaque });
    });
  }
  return out;
})();
const parNum = (n: number) => ARBRES.find((a) => a.num === n)!;
/** L'arbre mort de l'accroche (n°7, en haut de l'avenue, côté sud), les arbres n°42 (conforme) et n°43 (croix rouge). */
export const A7 = parNum(7);
export const A42 = parNum(42);
export const A43 = parNum(43);
A7.mort = true;
A43.mort = true;
export const M7 = MAISONS.find((m) => m.id === A7.m)!;
export const M42 = MAISONS.find((m) => m.id === A42.m)!;
export const M43 = MAISONS.find((m) => m.id === A43.m)!;
/** La maison où l'on plante l'arbre d'un nouveau-né (scène 1) : côté nord, vers x = -46. */
export const PLANTE = MAISONS.filter((m) => m.ry === 0 && m.cz === -FZ && m.px !== null && !m.special).sort((a, b) => Math.abs(a.cx + 46) - Math.abs(b.cx + 46))[0];

// ------------------------------------------------------------------ Le chêne de papa, l'érable du narrateur (maison n°12)
export const CHENE: V3 = solDe(DOUZE, -2.6, 3.4);
export const ERABLE: V3 = solDe(DOUZE, 2.7, 3.6);
export const PORTE12: V3 = solDe(DOUZE, DOUZE.px ?? 0, 0);
export const PORTAIL: V3 = solDe(DOUZE, DOUZE.px ?? 0, FZ - CLOT);
/** Les maîtresses branches du chêne (0 et 1 tombent en scène 4 ; 2 et 3 disparaissent ensuite ; un rameau de 4 est scié en scène 7). */
export const CHENE_SEGS: Seg[] = (() => {
  const out: Seg[] = [];
  const b = CHENE;
  branche(out, b, [0, 1, 0], 4.6, 0.72, 0.56, 3, 0, -1, [0.0, 0, 0.0]);
  const specs: Array<[number, number, number, number]> = [
    // [azimut (0 = vers la rue), élévation, hauteur de départ, longueur]
    [-1.25, 0.32, 3.9, 6.0],
    [1.0, 0.38, 4.3, 5.6],
    [-0.35, 0.62, 4.6, 6.4],
    [2.3, 0.7, 4.8, 3.6],
    [0.45, 0.55, 3.7, 5.0],
    [-2.4, 0.78, 5.0, 3.4],
    [0.05, 1.05, 4.7, 6.2],
  ];
  specs.forEach(([az, el, y, l], k) => {
    const a: V3 = add(b, [0, y, 0]);
    const fin = branche(out, a, dirAE(az, el), l, 0.34, 0.16, 3, 1, k, [0, -0.06, 0]);
    for (let j = 0; j < 3; j++) {
      const u = 0.45 + j * 0.25;
      const p0 = add(a, mul(dirAE(az, el), l * u * 0.95));
      const az2 = az + (j % 2 ? 0.8 : -0.8) + 0.2 * al(k * 3 + j);
      const f2 = branche(out, p0, dirAE(az2, el + 0.35), l * 0.42, 0.12, 0.07, 2, 2, k);
      for (const s of [-1, 1]) branche(out, f2, dirAE(az2 + s * 0.6, el + 0.5), l * 0.2, 0.05, 0.04, 1, 3, k);
    }
    branche(out, fin, dirAE(az, el + 0.6), l * 0.25, 0.06, 0.04, 1, 3, k);
  });
  return out;
})();
/** Base de chaque maîtresse branche (pivot de chute). */
export const BASE_BR = [0, 1, 2, 3, 4, 5, 6].map((k) => CHENE_SEGS.find((s) => s.br === k && s.lvl === 1)!.a);
/** L'échelle contre le chêne : pied (sol) et haut (contre le tronc). */
export const ECH_PIED: V3 = solDe(DOUZE, -1.05, 3.85);
export const ECH_HAUT: V3 = (() => {
  const p = solDe(DOUZE, -2.0, 3.55);
  return [p[0], p[1] + 4.6, p[2]];
})();
/** Hauteur de l'érable et ses greffes (points de départ sur le tronc, direction). */
export const H_ERABLE = 2.5;
export type Greffe = { a: V3; d: V3; l: number; k: number };
export const GREFFES: Greffe[] = [
  [1.15, -0.7, 0.55, 1.05],
  [1.45, 1.2, 0.5, 1.15],
  [1.7, 2.6, 0.65, 0.95],
  [1.95, -2.1, 0.75, 1.0],
  [2.15, 0.25, 0.9, 1.1],
  [2.35, 3.9, 0.95, 0.85],
  // la greffe de cette nuit (scène 7)
  [1.3, 0.75, 0.35, 1.0],
].map(([y, az, el, l], k) => ({ a: add(ERABLE, [0.04 * Math.sin(y * 3), y, 0.03 * y]), d: dirAE(az, el), l, k }));
/** Les tuteurs (pieds au sol) et leur sommet. */
export const TUTEURS: Array<[V3, V3]> = [0.4, 2.5, 4.6].map((a) => {
  const p: V3 = add(ERABLE, [Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62]);
  return [p, add(ERABLE, [Math.sin(a) * 0.28, 1.85, Math.cos(a) * 0.28])];
});

// ------------------------------------------------------------------ Place, panneaux
/** Panneau « RÈGLE N°14 » (trottoir sud, en haut de l'avenue, tourné vers le bas de l'avenue). */
export const PANNEAU14: V3 = [-5.5, solY(-5.5), 4.75];
export const RY_PANNEAU14 = -2.0;
/** Affiche « RÈGLE N°15 / DEMAIN » collée sur le mur est de la place (face à l'ouest). */
export const AFFICHE15: V3 = [PLACE.x1 - 0.5 - 0.4, 2.9, -7.2];
export const KIOSQUE: V3 = [15, 0, 6];
export const REVERBERES: Array<[number, number]> = [[3, -9], [3, 9], [26, -12], [26, 12], [-14, -4.6], [-40, 4.6], [-62, -4.6], [-86, 4.6], [-26, 4.6]];
export const H_REV = 4.4;

// ------------------------------------------------------------------ La cuisine (décor à part)
export const CUISINE: V3 = [0, 0, 320];
export const TABLE: V3 = [CUISINE[0], 0, CUISINE[2] - 0.6];

// ------------------------------------------------------------------ La greffe de la scène 8 (rameau rouge sur le chêne) et le bourgeon
export const GREFFE8: V3 = [ECH_HAUT[0] - 0.42, ECH_HAUT[1] + 0.35, ECH_HAUT[2] + 0.28];
export const BOURGEON: V3 = [GREFFE8[0] + 0.12, GREFFE8[1] + 0.55, GREFFE8[2] + 0.42];
