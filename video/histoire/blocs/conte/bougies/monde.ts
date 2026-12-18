/**
 * « Règle n°13 de la ville : une bougie par habitant devant sa porte » (bougies) — le monde : constantes et géométrie PURES (aucun DOM,
 * aucun tsx ; lues par l'histoire, les plans, le dessin et les sons). Une petite ville ORIGINALE de montagne en hiver :
 *   - la RUE en pente douce (x de -98 à 0, |z| < 6,5), pavée et enneigée, qui MONTE vers la place (sol en y = PENTE·x) ; de chaque côté,
 *     des maisons de pierre grise et de bois aux portes rouges, jaunes, vertes, toits lourds de neige ; devant CHAQUE porte, une marche
 *     de pierre et une bougie par habitant dans un photophore de verre ;
 *   - un ESCALIER de pierre qui grimpe entre deux maisons (côté nord, x = -50) vers une seconde rangée de maisons, plus haute ;
 *   - la PLACE (0 < x < 30, |z| < 16, plate en y = 0) : fontaine gelée, TOUR À HORLOGE au bout de l'axe de la rue, affiche
 *     « RÈGLE N°14 / DEMAIN » sur le mur ouest de la tour ; à l'entrée de la place, le panneau « RÈGLE N°13 » ;
 *   - la MAISON n°12 du narrateur (rue, côté nord, x ≈ -26) : porte bleu clair, plaque « 12 », lanterne, fenêtre du gâteau, TROIS photophores ;
 *   - la MATERNITÉ du souvenir et le gros plan des deux petites mains (décors à part, loin au sud).
 * +x = est (vers la place), +z = sud, y = haut. Avatars ≈ 2,9 u (le narrateur, 12 ans : × 0,8).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

// ------------------------------------------------------------------ Sol, rue, place
export const PENTE = 0.05;
/** Hauteur du sol (rue en pente, place plate). */
export const solY = (x: number) => (x < 0 ? PENTE * Math.max(x, -140) : 0);
export const RUE = { x0: -98, x1: 0 };
/** Façades de la rue en z = ±FZ. */
export const FZ = 6.5;
export const PLACE = { x0: 0, x1: 30, z: 16 };
/** Hauteur et profondeur des marches de seuil. */
export const MARCHE = { h: 0.28, p: 1.0, l: 2.3 };

// ------------------------------------------------------------------ Maisons
export type Maison = {
  id: number;
  cx: number;
  cz: number;
  ry: number;
  w: number;
  p: number;
  h: number;
  /** niveau du sol au pied de la façade */
  y0: number;
  /** pierre (0..3) ou bois (4..5) */
  mur: number;
  toit: string;
  porte: string;
  /** position locale (x) de la porte ; null : pas de porte (rangée du fond) */
  px: number | null;
  /** habitants (= bougies), et bougie EN TROP posée ce soir-là */
  n: number;
  trop?: boolean;
  detail: boolean;
  special?: "famille" | "tour";
  /** la famille de trois qui allume ses bougies sous nos yeux (scène 1) */
  allume?: boolean;
};
export const MURS = ["#8E9096", "#A3A2A0", "#7C8088", "#B2AEA6", "#8A5E3C", "#A06E44"];
export const TOITS = ["#4A3A34", "#3C3A40", "#5A4436"];
export const PORTES = ["#C8322E", "#E8B82A", "#2E8A4E", "#B8402A", "#D8A020", "#3E9A5A"];
export const PORTE12 = "#9ED6F2";
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
let nId = 0;
/** Rangée de maisons : façade au point `place(u)`, tournée selon `ry`, u de u0 à u1 ; `trous` = intervalles de u sans maison. */
function rangee(out: Maison[], u0: number, u1: number, place: (u: number) => [number, number], ry: number, graine: number, o: { detail?: boolean; hmin?: number; dy?: number; plat?: boolean; trous?: Array<[number, number]> } = {}): void {
  let u = u0;
  let n = 0;
  while (u < u1 - 2.5) {
    const trou = o.trous?.find(([a, b]) => u >= a - 0.01 && u < b);
    if (trou) {
      u = trou[1];
      continue;
    }
    const prochain = o.trous?.filter(([a]) => a > u).sort((x, y) => x[0] - y[0])[0];
    const lim = prochain ? Math.min(u1, prochain[0]) : u1;
    let w = Math.min(lim - u, 4.6 + al(graine + n * 3.1) * 1.8);
    if (lim - u - w < 2.6) w = lim - u;
    const [cx, cz] = place(u + w / 2);
    const g = graine + n;
    const h = (o.hmin ?? 6.4) + Math.floor(al(g * 5.3 + 1) * 3) * 1.1;
    const det = o.detail ?? true;
    const pxs = det ? (al(g * 2.3) - 0.5) * Math.max(0, w - 2.4) * 0.8 : null;
    out.push({ id: nId++, cx, cz, ry, w: w - 0.06, p: 8, h, y0: (o.plat ? 0 : solY(cx)) + (o.dy ?? 0), mur: Math.floor(al(g * 7.7) * MURS.length), toit: TOITS[g % TOITS.length], porte: PORTES[(g * 5 + 1) % PORTES.length], px: pxs, n: 1 + Math.floor(al(g * 9.1 + 4) * 4), detail: det });
    u += w;
    n++;
  }
}
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  // rue : côté nord (façades vers le sud, +z) avec le trou de l'escalier ; côté sud (façades vers le nord)
  rangee(out, RUE.x0, RUE.x1 - 0.2, (u) => [u, -FZ], 0, 11, { trous: [[-51.3, -48.7]] });
  rangee(out, RUE.x0, RUE.x1 - 0.2, (u) => [RUE.x1 - 0.2 + RUE.x0 - u, FZ], PI, 53);
  // angles rue / place (façades vers l'est, sur la place)
  rangee(out, -PLACE.z, -FZ - 0.1, (u) => [0.3, u], PI / 2, 71, { plat: true, hmin: 7.2 });
  rangee(out, FZ + 0.1, PLACE.z, (u) => [0.3, u], PI / 2, 77, { plat: true, hmin: 7.2 });
  // place : nord (vers le sud), sud (vers le nord), est (vers l'ouest) avec la tour au bout de l'axe de la rue
  rangee(out, 0.8, PLACE.x1, (u) => [u, -PLACE.z], 0, 91, { plat: true, hmin: 7.4 });
  rangee(out, 0.8, PLACE.x1, (u) => [PLACE.x1 + 0.8 - u, PLACE.z], PI, 97, { plat: true, hmin: 7.4 });
  rangee(out, -PLACE.z, PLACE.z, (u) => [PLACE.x1, -u], -PI / 2, 113, { plat: true, hmin: 7.6, trous: [[-3.2, 3.2]] });
  // bout de la rue (en bas, façades vers l'est)
  rangee(out, -FZ - 4, FZ + 4, (u) => [RUE.x0 - 0.5, u], PI / 2, 131, { detail: false, hmin: 7.6 });
  // seconde rangée, plus haute (village en gradins), derrière la rue nord : on n'en voit que les étages et les toits
  rangee(out, RUE.x0 + 4, -4, (u) => [u, -19], 0, 151, { detail: false, dy: 3.4, hmin: 6.0 });
  rangee(out, RUE.x0 + 4, -4, (u) => [RUE.x0 + 4 - 4 - u, 19.5], PI, 171, { detail: false, dy: -1.2, hmin: 6.6 });
  // la maison n°12 du narrateur
  const iF = out.findIndex((m) => m.ry === 0 && m.cz === -FZ && Math.abs(m.cx + 26) < 3);
  if (iF >= 0) out[iF] = { ...out[iF], special: "famille", w: Math.max(out[iF].w, 5.8), mur: 1, porte: PORTE12, px: 1.0, n: 3, h: Math.max(out[iF].h, 7.5) };
  // la famille de trois qui allume ses bougies (scène 1) : côté nord, près de la place
  const iA = out.findIndex((m) => m.ry === 0 && m.cz === -FZ && Math.abs(m.cx + 9) < 3);
  if (iA >= 0) out[iA] = { ...out[iA], n: 3, px: 0, allume: true };
  // les deux maisons où une bougie est EN TROP ce soir-là (scène 1)
  const iT1 = out.findIndex((m) => m.ry === 0 && m.cz === -FZ && Math.abs(m.cx + 70) < 3);
  if (iT1 >= 0) out[iT1] = { ...out[iT1], trop: true, n: 2, px: 0 };
  const iT2 = out.findIndex((m) => m.ry === PI && m.cz === FZ && Math.abs(m.cx + 45) < 3);
  if (iT2 >= 0) out[iT2] = { ...out[iT2], trop: true, n: 1, px: 0 };
  return out;
})();
export const FAMILLE = MAISONS.find((m) => m.special === "famille")!;
export const TROP1 = MAISONS.find((m) => m.trop && m.ry === 0)!;
export const TROP2 = MAISONS.find((m) => m.trop && m.ry === PI)!;
export const ALLUME = MAISONS.find((m) => m.allume)!;

/** Point local (repère de la maison : façade en z = 0, +z devant) → monde. */
export function loc(m: Maison, p: V3): V3 {
  const c = Math.cos(m.ry);
  const s = Math.sin(m.ry);
  return [m.cx + p[0] * c + p[2] * s, m.y0 + p[1], m.cz - p[0] * s + p[2] * c];
}

// ------------------------------------------------------------------ Fenêtres (repère local de chaque maison)
export type Fenetre = { m: number; lp: V3; l: number; h: number; i: number; p: V3; etage: number; gateau?: boolean };
export const FENETRES: Fenetre[] = (() => {
  const out: Fenetre[] = [];
  for (const m of MAISONS) {
    const cols = Math.max(1, Math.floor((m.w - 0.3) / 1.7));
    const pas = m.w / cols;
    for (let f = 0; ; f++) {
      const y = 1.75 + f * 2.45;
      if (y + 1.0 > m.h - 0.4) break;
      for (let c = 0; c < cols; c++) {
        const x = -m.w / 2 + pas * (c + 0.5);
        if (f === 0 && m.px !== null && Math.abs(x - m.px) < 1.25) continue;
        if (m.special === "famille" && f === 0) continue;
        out.push({ m: m.id, lp: [x, y, 0.05], l: 0.86, h: 1.3, i: out.length, p: loc(m, [x, y, 0.05]), etage: f });
      }
    }
    // la fenêtre du gâteau (maison n°12, rez-de-chaussée, à gauche de la porte) : plus grande
    if (m.special === "famille") out.push({ m: m.id, lp: [-1.45, 1.75, 0.05], l: 1.7, h: 1.5, i: out.length, p: loc(m, [-1.45, 1.75, 0.05]), etage: 0, gateau: true });
  }
  return out;
})();

// ------------------------------------------------------------------ Bougies (photophores) devant les portes
export type Bougie = { id: string; m: number; k: number; p: V3 };
/** Bougie k (sur n) d'une maison : sur le bord avant de la marche, 0,42 u d'écart. */
export function posBougie(m: Maison, k: number, n: number): V3 {
  const px = m.px ?? 0;
  return loc(m, [px + (k - (n - 1) / 2) * 0.42, MARCHE.h, MARCHE.p - 0.24]);
}
export const BOUGIES: Bougie[] = (() => {
  const out: Bougie[] = [];
  for (const m of MAISONS) {
    if (m.px === null) continue;
    const n = m.n + (m.trop ? 1 : 0);
    for (let k = 0; k < n; k++) out.push({ id: m.special === "famille" ? `f${k + 1}` : m.trop && k === n - 1 ? `trop${m.ry === 0 ? 1 : 2}` : `b${m.id}-${k}`, m: m.id, k, p: posBougie(m, k, n) });
  }
  // escalier : une bougie sur une marche sur deux (lanternes de l'escalier)
  for (let k = 0; k < 6; k++) out.push({ id: `esc${k}`, m: -1, k, p: [-50 + (k % 2 ? 0.75 : -0.75), solY(-50) + 0.5 + k * 0.62 + 0.25, -FZ - 1.0 - k * 2.0] });
  return out;
})();
export const B1 = BOUGIES.find((b) => b.id === "f1")!.p;
export const B2 = BOUGIES.find((b) => b.id === "f2")!.p;
export const B3 = BOUGIES.find((b) => b.id === "f3")!.p;
/** La maison n°12 : porte (bas, monde), fenêtre du gâteau (centre, monde), lanterne. */
export const PORTE: V3 = loc(FAMILLE, [FAMILLE.px ?? 0, 0, 0]);
export const FENETRE: V3 = loc(FAMILLE, [-1.45, 1.75, 0]);
export const LANTERNE: V3 = loc(FAMILLE, [(FAMILLE.px ?? 0) + 1.0, 2.55, 0.45]);
/** Devant la marche de la maison n°12 (pieds, dans la neige). */
export const DEVANT: V3 = loc(FAMILLE, [FAMILLE.px ?? 0, 0, MARCHE.p + 0.75]);
export const Y12 = FAMILLE.y0;
/** Les voisines d'en face (côté sud, scène 4). */
export const VOISINES: V3 = [FAMILLE.cx + 3.2, solY(FAMILLE.cx + 3.2), FZ - 1.6];

// ------------------------------------------------------------------ Escalier, place
export const ESCALIER = { x: -50, l: 2.4, n: 12, h: 0.31, p: 1.0 };
export const FONTAINE: V3 = [13.5, 0, 3.5];
/** Panneau « RÈGLE N°13 » (place, à l'entrée de la rue, tourné vers le bas de la rue). */
export const PANNEAU13: V3 = [-4.7, solY(-4.7), -4.3];
export const RY_PANNEAU13 = -1.0;
/** Affiche « RÈGLE N°14 / DEMAIN » collée sur le mur d'une maison du nord de la place (centre, monde). */
export const AFFICHE14: V3 = [PLACE.x1 + 0.5 - 2.6 - 0.32, 2.7, 1.75];
/** Tour à horloge, au bout de l'axe de la rue. */
export const TOUR: V3 = [PLACE.x1 + 0.5, 0, 0];
export const H_TOUR = 17;
/** Réverbères (rares : la lumière vient des bougies). */
export const REVERBERES: Array<[number, number]> = [[3.2, -11], [3.2, 11], [26, -11], [26, 11], [-12, -5.2], [-38, 5.2], [-64, -5.2], [-88, 5.2]];
export const H_REV = 4.2;

// ------------------------------------------------------------------ Le souvenir (décors à part)
/** La chambre de maternité (sol, centre) : loin au sud. Mur du fond au nord (fenêtre, horloge), côté +z ouvert. */
export const MAT: V3 = [0, 0, 300];
export const LIT: V3 = [MAT[0] - 1.2, 0, MAT[2] - 1.6];
export const BERCEAU: V3 = [MAT[0] + 1.5, 0, MAT[2] - 1.2];
export const HORLOGE: V3 = [MAT[0] + 0.2, 3.3, MAT[2] - 3.75];
/** Gros plan des deux petites mains (décor à part, échelle × 8). */
export const MAINS: V3 = [40, 0, 300];
/** Le gros plan du registre des flammes (décor à part, loin au sud) : le livre ouvert, le crayon rouge du veilleur. */
export const REGISTRE_GP: V3 = [80, 0, 300];
