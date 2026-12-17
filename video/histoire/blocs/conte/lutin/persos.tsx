/**
 * « Le lutin a pété un câble » (humour, Noël) — personnages et objets tenus, en boîtes et plaques (lots instanciés du monde bakoutoubo).
 * Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   LE HÉROS : pyjama rayé bleu et blanc, chaussons rouges moelleux, cheveux bruns en pétard (dressés sur la tête quand il craque),
 *   guirlande autour du cou à partir de S5 ; en S8, BONNET VERT de lutin à grelot doré ;
 *   LE LUTIN (échelle 0,65) : tunique verte impeccable à col rouge dentelé, ceinture noire à boucle dorée, collants rayés rouge et blanc,
 *   chaussures vertes recourbées, BONNET ROUGE pointu à grelot, oreilles pointues ; la petite CLOCHE dorée à la main gauche ;
 *   LE PÈRE NOËL (échelle 1,12) : manteau rouge à bordures blanches, gros ventre, ceinture noire, bottes noires, grande barbe blanche,
 *   bonnet rouge à pompon. Aucune marque, aucun logo.
 */
import { squeletteA, type Act } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, tr, pt, type M4, type V3 } from "./poses";
import { RATIO, peauRouge, texCarte, texChrono, texEtiquette, texLettre, texNumero, texPapier, texPresse, texVisage } from "./toile";

export const C = {
  pyjama: "#F4F6FA",
  bleu: "#3B6FD0",
  bleuF: "#2A56A8",
  chausson: "#C8303A",
  cheveuxH: "#4A2C18",
  peauH: "#EDB993",
  vert: "#1F8A3A",
  vertF: "#166A2C",
  rouge: "#D21F2A",
  rougeF: "#A8141E",
  or: "#F2B630",
  peauL: "#F6CBA8",
  peauPN: "#F2C0A0",
  blanc: "#FBFBF8",
  noir: "#18181C",
};
export const peauDe = (a: Act) => ({ heros: C.peauH, lutin: C.peauL, pere_noel: C.peauPN } as Record<string, string>)[a.role] ?? C.peauH;

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; manche?: string; semelle?: string; raies?: string; raiesBras?: string; poignet?: string; bout?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    if (o.raies) {
      for (let i = 0; i < 3; i++) bx(L, [0, -0.08 - i * 0.15, 0], [0.47, 0.06, 0.47], o.raies, "mat", undefined, j);
      for (let i = 0; i < 2; i++) bx(L, [0, -0.06 - i * 0.13, 0], [0.46, 0.06, 0.46], o.raies, "mat", undefined, g);
    }
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "mat", undefined, g);
    if (o.semelle) bx(L, [0, -0.475, 0.06], [0.52, 0.05, 0.66], o.semelle, "mat", undefined, g);
    // chaussures recourbées du lutin : la pointe remonte
    if (o.bout) {
      bx(L, [0, -0.36, 0.44], [0.3, 0.12, 0.32], o.bout, "mat", [-0.6, 0, 0], g);
      bx(L, [0, -0.22, 0.58], [0.14, 0.14, 0.14], C.or, "metal", undefined, g);
    }
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.raiesBras) {
      bx(L, [0, -0.12, 0], [0.45, 0.07, 0.45], o.raiesBras, "mat", undefined, b);
      bx(L, [0, -0.05, 0], [0.44, 0.07, 0.44], o.raiesBras, "mat", undefined, c);
    }
    if (o.manche) bx(L, [0, -0.33, 0], [0.47, 0.08, 0.47], o.manche, "mat", undefined, c);
    if (o.poignet) bx(L, [0, -0.32, 0], [0.5, 0.12, 0.5], o.poignet, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles (pointues pour le lutin), visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  if (a.role === "lutin") {
    for (const s of [1, -1]) {
      bx(L, [s * 0.47, 0.44, -0.04], [0.14, 0.24, 0.14], peau, "mat", undefined, H);
      bx(L, [s * 0.6, 0.6, -0.06], [0.1, 0.3, 0.1], peau, "mat", [0, 0, -s * 0.75], H);
    }
  } else {
    bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
    bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  }
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, peau, face: a.face, ouv: a.ouv }), { M: H });
}
/** Repère de la main (monde). */
export function mainA(a: Act, cote: "g" | "d"): M4 {
  const sq = squeletteA(a);
  return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}

/** Repère « frontal » à la main : centré sur la main, orienté comme le corps (+z devant le personnage, +y vers le haut), à l'échelle
 *  du personnage : les objets à LIRE (carte, étiquette, lettre) restent face à son regard quel que soit l'angle du bras. */
export function devant(a: Act, cote: "g" | "d"): M4 {
  const p = pt(mainA(a, cote), [0, -0.1, 0.05]);
  return tr(null, p, [0, a.ry, 0], a.ech ?? 1);
}

// ------------------------------------------------------------------ Le gros grelot / la cloche
/** La CLOCHE dorée (repère : poignée dans la main) ; `k` = agitation (0..1), `T` = temps. */
export function cloche(L: Liste, M: M4, k: number, T: number, ech = 1): void {
  const a = k * 0.55 * Math.sin(T * 38);
  const B = tr(M, [0, -0.12, 0.16], [PI + a, 0, 0.3 * a], ech);
  // poignée en bois rouge, collerette, corps évasé, bord épais, battant
  bx(L, [0, -0.2, 0], [0.12, 0.34, 0.12], "#8A1A1A", "lisse", undefined, B);
  bx(L, [0, -0.05, 0], [0.2, 0.06, 0.2], C.or, "metal", undefined, B);
  bx(L, [0, 0.08, 0], [0.26, 0.2, 0.26], C.or, "metal", undefined, B);
  bx(L, [0, 0.24, 0], [0.38, 0.16, 0.38], C.or, "metal", undefined, B);
  bx(L, [0, 0.35, 0], [0.48, 0.08, 0.48], "#FFD860", "metal", undefined, B);
  bx(L, [0.06 * Math.sin(T * 41) * k, 0.42, 0], [0.1, 0.1, 0.1], "#B88A1A", "metal", undefined, B);
}
/** Le BONNET VERT de lutin à grelot (repère : dessus de la tête), légèrement penché. */
export function bonnetVert(L: Liste, H: M4, T: number): void {
  const B = tr(H, [0, 0.8, -0.02], [0, 0, 0.12]);
  bx(L, [0, 0.04, 0], [0.96, 0.18, 0.96], C.blanc, "mat", undefined, B);
  const etages: Array<[number, number]> = [
    [0.22, 0.82],
    [0.42, 0.64],
    [0.6, 0.46],
    [0.76, 0.3],
  ];
  etages.forEach(([y, s], i) => bx(L, [-0.06 * i * i, y, 0], [s, 0.22, s], C.vert, "mat", [0, 0, 0.18 * i], B));
  const bout: V3 = [-0.62, 0.82, 0];
  bx(L, bout, [0.24, 0.12, 0.2], C.vert, "mat", [0, 0, 1.2], B);
  bx(L, [bout[0] - 0.18, bout[1] - 0.06 + 0.02 * Math.sin(T * 9), 0], [0.18, 0.18, 0.18], C.or, "metal", undefined, B);
}

// ------------------------------------------------------------------ Objets tenus
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"], T: number): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "tasse": {
      const G = tr(M, [0, -0.16, 0.16]);
      bx(L, [0, 0, 0], [0.3, 0.36, 0.3], "#F4F0E6", "lisse", undefined, G);
      bx(L, [0, 0.05, 0], [0.31, 0.1, 0.31], C.rouge, "lisse", undefined, G);
      bx(L, [0.2, 0, 0], [0.08, 0.2, 0.06], "#F4F0E6", "lisse", undefined, G);
      break;
    }
    case "cloche":
      cloche(L, M, a.sonne ?? 0, T, a.role === "lutin" ? 1.0 : 0.85);
      break;
    case "paquet": {
      // un PULL emballé (paquet plat, ruban, étiquette)
      const P = tr(devant(a, cote), [0, 0.1, 0.3], [-0.2, 0, 0.15]);
      pq(L, [0, 0, 0.13], [0.95, 0.7], texPapier(3), { M: P, rug: 0.6 });
      bx(L, [0, 0, 0], [0.96, 0.71, 0.25], "#2B5FB8", "mat", undefined, P);
      bx(L, [0, 0, 0], [0.98, 0.1, 0.27], C.or, "lisse", undefined, P);
      bx(L, [0, 0, 0], [0.1, 0.73, 0.27], C.or, "lisse", undefined, P);
      pq(L, [0.24, 0.16, 0.155], [0.34, 0.21], texEtiquette("PULL"), { M: P, rug: 0.7, r: [0, 0, -0.2] });
      break;
    }
    case "chaussettes": {
      // la paire de chaussettes nouée d'un ruban, avec sa GRANDE carte « JOYEUX PIED ! » (face vers l'extérieur de la main)
      const P = tr(devant(a, cote), [0, 0, 0.3]);
      for (const s of [1, -1]) {
        bx(L, [s * 0.15, -0.05, 0], [0.24, 0.7, 0.18], s > 0 ? C.rouge : C.vert, "mat", [0, 0, s * 0.12], P);
        bx(L, [s * 0.15 + s * 0.08, -0.42, 0.08], [0.26, 0.2, 0.34], s > 0 ? C.rouge : C.vert, "mat", [0, 0, s * 0.12], P);
        bx(L, [s * 0.15, 0.28, 0], [0.26, 0.12, 0.2], C.blanc, "mat", undefined, P);
      }
      bx(L, [0, 0.08, 0], [0.62, 0.09, 0.24], C.or, "lisse", undefined, P);
      const W = 1.45;
      const Cc = tr(P, [0, 0.95, 0.2]);
      bx(L, [0, 0, -0.02], [W + 0.04, W / RATIO.carte + 0.04, 0.02], "#E8DCC0", "mat", undefined, Cc);
      pq(L, [0, 0, 0.0], [W, W / RATIO.carte], texCarte(), { M: Cc, rug: 0.6 });
      break;
    }
    case "bol": {
      const G = tr(M, [0, -0.12, 0.22]);
      bx(L, [0, 0, 0], [0.5, 0.2, 0.5], "#F4F0E6", "lisse", undefined, G);
      bx(L, [0, 0.1, 0], [0.56, 0.06, 0.56], "#4A8AC8", "lisse", undefined, G);
      break;
    }
    case "pince": {
      const G = tr(M, [0, -0.15, 0.12], [0.5, 0, 0]);
      for (const s of [1, -1]) bx(L, [s * 0.025, -0.15, 0], [0.025, 0.4, 0.05], "#D8DCE2", "metal", [0, 0, s * 0.06], G);
      bx(L, [0, -0.38, 0], [0.12, 0.08, 0.1], ["#F5C542", "#E8566A", "#7FCBFF"][Math.floor(T * 1.5) % 3], "mat", undefined, G);
      break;
    }
    case "rouleau": {
      // le PAPIER TOILETTE emballé, avec son étiquette « N°001 » (tenu haut, face à la caméra)
      const G = tr(devant(a, cote), [0, 0.1, 0.55]);
      bx(L, [0, 0, 0], [0.82, 0.92, 0.82], C.blanc, "mat", undefined, G);
      pq(L, [0, 0, 0.42], [0.82, 0.92], texPapier(0), { M: G, rug: 0.6 });
      bx(L, [0, 0, 0], [0.84, 0.1, 0.84], C.or, "lisse", undefined, G);
      bx(L, [0, 0.52, 0], [0.32, 0.18, 0.32], C.or, "lisse", [0, 0.6, 0], G);
      const Wn = 0.95;
      bx(L, [0, -0.05, 0.47], [Wn + 0.04, Wn / RATIO.numero + 0.04, 0.03], C.rougeF, "mat", undefined, G);
      pq(L, [0, -0.05, 0.495], [Wn, Wn / RATIO.numero], texNumero(), { M: G, rug: 0.6 });
      break;
    }
    case "lettre": {
      // la LETTRE DE DÉMISSION : rouleau en haut, parchemin qui se déroule jusqu'au sol
      const k = a.lettre ?? 0;
      const W = 1.15;
      const Hmax = W / RATIO.lettre;
      const h = Math.max(0.12, Hmax * k);
      const G = tr(devant(a, cote), [0, 0.1, 0.4]);
      bx(L, [0, 0.02, 0], [W + 0.18, 0.14, 0.14], "#C8A060", "lisse", [0, 0, 0], G);
      if (k > 0.03) {
        pq(L, [0, -h / 2, 0.02], [W, h], texLettre(), { M: G, rug: 0.8 });
        bx(L, [0, -h / 2, 0.0], [W, h, 0.01], "#E8DCB8", "mat", undefined, G);
        bx(L, [0, -h - 0.02, 0], [W + 0.14, 0.12, 0.12], "#C8A060", "lisse", undefined, G);
      } else bx(L, [0, -0.1, 0], [W, 0.18, 0.18], "#F0E2C0", "mat", undefined, G);
      break;
    }
    case "chrono": {
      const G = tr(devant(a, cote), [0, 0.05, 0.2]);
      bx(L, [0, 0, 0], [0.4, 0.4, 0.14], "#D8DCE2", "metal", undefined, G);
      bx(L, [0, 0.25, 0], [0.1, 0.12, 0.1], "#D8DCE2", "metal", undefined, G);
      pq(L, [0, 0, 0.075], [0.34, 0.34], texChrono(), { M: G, rug: 0.4 });
      break;
    }
    case "bloc": {
      const G = tr(devant(a, cote), [0, 0.1, 0.25], [-0.3, 0, 0]);
      bx(L, [0, 0, -0.02], [0.62, 0.8, 0.04], "#8A5A2A", "lisse", undefined, G);
      bx(L, [0, 0.4, 0.01], [0.26, 0.08, 0.06], "#C8CCD2", "metal", undefined, G);
      pq(L, [0, -0.03, 0.005], [0.54, 0.54 / RATIO.presse], texPresse(), { M: G, rug: 0.7 });
      break;
    }
    case "metre": {
      // boîtier jaune du mètre ruban (le ruban est tendu entre les deux mains, voir figure())
      const G = tr(M, [0, -0.12, 0.12]);
      bx(L, [0, 0, 0], [0.36, 0.36, 0.2], "#F2C230", "lisse", undefined, G);
      bx(L, [0, 0, 0.105], [0.18, 0.18, 0.02], "#17171C", "lisse", undefined, G);
      break;
    }
    case "bonnet": {
      const G = tr(M, [0, -0.25, 0.12], [PI, 0, 0], 0.9);
      bonnetVert(L, tr(G, [0, -0.8, 0]), T);
      break;
    }
    default:
      break;
  }
}
/** Le ruban du mètre tendu entre les deux mains du lutin. */
function ruban(L: Liste, a: Act): void {
  const p0 = pt(mainA(a, "d"), [0, -0.12, 0.12]);
  const p1 = pt(mainA(a, "g"), [0, -0.12, 0.12]);
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const l = Math.hypot(dx, dy, dz);
  if (l < 0.05) return;
  const ry = Math.atan2(dx, dz);
  const rx = -Math.asin(dy / l);
  const M = tr(null, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], [rx, ry, 0], 1, "YXZ");
  bx(L, [0, 0, 0], [0.09, 0.012, l], "#F2D23A", "mat", undefined, M);
  for (let i = 1; i < 8; i++) bx(L, [0.02, 0.008, -l / 2 + (i * l) / 8], [0.05, 0.01, 0.012], "#17171C", "mat", undefined, M);
}

// ------------------------------------------------------------------ Guirlande lumineuse sur un personnage
const AMPOULES = ["#FF3A3A", "#FFD23A", "#3AFF6A", "#3A8AFF", "#FF5AD2"];
function guirlandeSur(L: Liste, sq: Sq, k: number, T: number): void {
  const fil = "#1E5A2A";
  if (k >= 1) {
    // autour du cou (écharpe de fortune)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * PI;
      const p: V3 = [Math.sin(a) * 0.56, 0.98 + 0.05 * Math.sin(a * 2), Math.cos(a) * 0.34];
      bx(L, p, [0.1, 0.1, 0.1], AMPOULES[i % 5], "lum", undefined, sq.torse, 2.2 + 0.6 * Math.sin(T * 6 + i));
    }
    bx(L, [0, 0.98, 0], [1.08, 0.04, 0.72], fil, "mat", undefined, sq.torse);
    // le bout qui pend devant
    for (let i = 0; i < 4; i++) bx(L, [0.22 + 0.02 * i, 0.82 - i * 0.18, 0.3], [0.09, 0.09, 0.09], AMPOULES[(i + 2) % 5], "lum", undefined, sq.torse, 2.2);
  }
  if (k >= 2) {
    // emmêlé : spirales autour du torse et des jambes
    for (let i = 0; i < 22; i++) {
      const a = i * 1.15;
      bx(L, [Math.sin(a) * 0.58, 0.05 + i * 0.045, Math.cos(a) * 0.34], [0.1, 0.1, 0.1], AMPOULES[i % 5], "lum", undefined, sq.torse, 2.4);
    }
    for (const j of [sq.jambeG, sq.jambeD, sq.genouG, sq.genouD]) for (let i = 0; i < 5; i++) {
      const a = i * 1.6;
      bx(L, [Math.sin(a) * 0.3, -0.05 - i * 0.08, Math.cos(a) * 0.3], [0.09, 0.09, 0.09], AMPOULES[(i + 1) % 5], "lum", undefined, j, 2.4);
    }
  }
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauRouge(peauDe(a), a.rouge ?? 0);
  switch (a.role) {
    case "heros": {
      membres(L, sq, C.pyjama, C.bleu, C.chausson, peau, { raies: C.pyjama, raiesBras: C.bleu, poignet: C.bleu });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], C.pyjama, "mat", undefined, Tq);
      for (let i = 0; i < 5; i++) bx(L, [0, 0.1 + i * 0.19, 0], [0.98, 0.07, 0.52], C.bleu, "mat", undefined, Tq);
      // col et boutons du pyjama, poche
      bx(L, [0, 0.95, 0.1], [0.62, 0.12, 0.38], C.bleuF, "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.18 + i * 0.2, 0.262], [0.07, 0.07, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0.26, 0.7, 0.262], [0.22, 0.2, 0.02], C.bleuF, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], C.bleu, "mat", undefined, sq.bassin);
      // chaussons moelleux (pompon)
      for (const g of [sq.genouG, sq.genouD]) bx(L, [0, -0.33, 0.38], [0.2, 0.14, 0.14], "#FFFFFF", "mat", undefined, g);
      tete(L, a, H, peau);
      // cheveux en pétard (mèches pointues) ; dressés quand il craque
      const k = a.cheveux ?? 0;
      bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], C.cheveuxH, "mat", undefined, H);
      bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], C.cheveuxH, "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.68, -0.12], [0.04, 0.24, 0.42], C.cheveuxH, "mat", undefined, H);
      if (!a.bonnet) {
        const meches: Array<[number, number, number]> = [
          [-0.3, 0.2, -0.45],
          [-0.05, 0.25, -0.1],
          [0.22, 0.18, 0.4],
          [0.36, -0.15, 0.7],
          [-0.36, -0.2, -0.7],
          [0.05, -0.28, 0.15],
          [-0.18, -0.05, -0.25],
        ];
        meches.forEach(([x, z, r], i) => {
          const h = 0.3 + 0.08 * (i % 3) + 0.55 * k;
          bx(L, [x + Math.sin(r) * (h / 2) * (1 - 0.7 * k), 0.88 + (h / 2) * (0.85 + 0.15 * k), z], [0.18, h, 0.18], C.cheveuxH, "mat", [0.15 * z * (1 - k), 0.4 * i, r * (1 - 0.75 * k)], H);
        });
      } else bonnetVert(L, H, T);
      guirlandeSur(L, sq, a.guirlande ?? 0, T);
      break;
    }
    case "lutin": {
      membres(L, sq, C.vert, C.rouge, C.vert, peau, { raies: C.blanc, poignet: C.rouge, bout: C.vert });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], C.vert, "mat", undefined, Tq);
      // basque de la tunique (en pointes), col rouge dentelé, ceinture, boutons dorés
      for (let i = 0; i < 6; i++) bx(L, [-0.4 + i * 0.16, -0.08, 0.27], [0.16, 0.22, 0.04], i % 2 ? C.rouge : C.vert, "mat", [0, 0, PI / 4], Tq);
      bx(L, [0, -0.02, 0], [1.02, 0.24, 0.56], C.vert, "mat", undefined, Tq);
      for (let i = 0; i < 6; i++) bx(L, [-0.42 + i * 0.17, 0.98, 0.2], [0.16, 0.16, 0.06], C.rouge, "mat", [0, 0, PI / 4], Tq);
      bx(L, [0, 0.96, 0], [1.0, 0.1, 0.56], C.rouge, "mat", undefined, Tq);
      bx(L, [0, 0.2, 0], [1.0, 0.14, 0.56], C.noir, "lisse", undefined, Tq);
      bx(L, [0, 0.2, 0.29], [0.24, 0.18, 0.03], C.or, "metal", undefined, Tq);
      for (let i = 0; i < 3; i++) bx(L, [0, 0.45 + i * 0.16, 0.27], [0.08, 0.08, 0.03], C.or, "metal", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.53], C.rouge, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // cheveux roux (mèches sur le front), BONNET ROUGE POINTU à revers blanc et grelot
      bx(L, [0, 0.78, 0.36], [0.82, 0.1, 0.12], "#C2561E", "mat", undefined, H);
      bx(L, [0, 0.6, -0.42], [0.84, 0.4, 0.06], "#C2561E", "mat", undefined, H);
      const B = tr(H, [0, 0.8, -0.02], [-0.15, 0, -0.1]);
      bx(L, [0, 0.04, 0], [0.98, 0.2, 0.98], C.blanc, "mat", undefined, B);
      const et: Array<[number, number]> = [
        [0.25, 0.84],
        [0.48, 0.66],
        [0.7, 0.5],
        [0.9, 0.36],
        [1.08, 0.24],
      ];
      et.forEach(([y, s], i) => bx(L, [0, y, -0.05 * i * i], [s, 0.24, s], C.rouge, "mat", [-0.12 * i, 0, 0], B));
      bx(L, [0, 1.1, -0.95], [0.22, 0.22, 0.22], C.or, "metal", undefined, B);
      objet(L, a, "d", a.droite, T);
      objet(L, a, "g", a.gauche, T);
      if (a.droite === "metre") ruban(L, a);
      break;
    }
    case "pere_noel": {
      membres(L, sq, C.rouge, C.rouge, C.noir, peau, { poignet: C.blanc, semelle: "#2A2A30" });
      // bottes hautes
      for (const g of [sq.genouG, sq.genouD]) bx(L, [0, -0.25, 0.02], [0.5, 0.36, 0.5], C.noir, "lisse", undefined, g);
      bx(L, [0, 0.5, 0], [1.04, 1.0, 0.6], C.rouge, "mat", undefined, Tq);
      // le GROS VENTRE, la ceinture, la boucle, la bordure blanche du manteau
      bx(L, [0, 0.35, 0.18], [0.98, 0.66, 0.52], C.rouge, "mat", undefined, Tq);
      bx(L, [0, 0.18, 0.12], [1.08, 0.16, 0.74], C.noir, "lisse", undefined, Tq);
      bx(L, [0, 0.18, 0.5], [0.3, 0.22, 0.03], C.or, "metal", undefined, Tq);
      bx(L, [0, 0.62, 0.45], [0.18, 0.55, 0.04], C.blanc, "mat", undefined, Tq);
      bx(L, [0, -0.08, 0.06], [1.1, 0.16, 0.72], C.blanc, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [1.0, 0.12, 0.55], C.rouge, "mat", undefined, sq.bassin);
      bx(L, [0, -0.2, 0.02], [1.08, 0.3, 0.64], C.rouge, "mat", undefined, sq.bassin);
      bx(L, [0, -0.36, 0.02], [1.12, 0.1, 0.68], C.blanc, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // cheveux blancs sur les côtés, la grande barbe qui descend sur la poitrine, le bonnet rouge à pompon
      bx(L, [0, 0.55, -0.42], [0.86, 0.5, 0.08], C.blanc, "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.43, 0.5, -0.12], [0.08, 0.42, 0.5], C.blanc, "mat", undefined, H);
      bx(L, [0, -0.08, 0.36], [0.82, 0.42, 0.2], C.blanc, "mat", undefined, H);
      bx(L, [0, -0.32, 0.38], [0.6, 0.3, 0.16], C.blanc, "mat", undefined, H);
      const B = tr(H, [0, 0.8, -0.02], [0, 0, -0.25]);
      bx(L, [0, 0.04, 0], [0.98, 0.2, 0.98], C.blanc, "mat", undefined, B);
      [[0.24, 0.84], [0.44, 0.62], [0.6, 0.42]].forEach(([y, s], i) => bx(L, [0.08 * i * i, y, 0], [s, 0.2, s], C.rouge, "mat", [0, 0, -0.25 * i], B));
      bx(L, [0.62, 0.52, 0], [0.26, 0.26, 0.26], C.blanc, "mat", undefined, B);
      objet(L, a, "d", a.droite, T);
      objet(L, a, "g", a.gauche, T);
      return;
    }
    default:
      break;
  }
  if (a.role === "heros") {
    objet(L, a, "d", a.droite, T);
    objet(L, a, "g", a.gauche, T);
  }
}
