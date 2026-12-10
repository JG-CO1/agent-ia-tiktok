/**
 * « Bakoutoubo » (humour) — les 8 décors (listes de boîtes et de plaques, cf. objets.tsx) et leurs accessoires animés.
 * Chaque décor est centré sur l'origine et dessiné seul (le plan courant donne le `lieu`). Palette : la ville est chaude (crème, bois, rouge, or) ;
 * le turquoise est réservé au héros. Aucun logo, aucune marque, aucun drapeau ; la croix de l'hôpital est VERTE.
 */
import * as THREE from "three";
import { AERO, AVION, CINE, CLUB, ECOLE, HOPITAL, MAIRIE, MARCHE, evAero, evAvion, evCine, evMairie, evMarche, glisseBillet, ligneTableau, patteHamster, siege, sortieTicket, souffle, placeVoyageur, type DonneesB } from "./histoire";
import { bx, lettres, liste, pq, type Fam, type Liste } from "./objets";
import { hamster } from "./persos";
import { PI, alea, borne, k01, tr, type V3 } from "./poses";
import { NOM, texAffiche, texBadge, texBillet, texCielB, texCroix, texEtiquettesN, texGravure, texLigne, texOptotype, texPanneau, texPlaque, texPortrait, texProduit, texRayon, texTableau, texTicket, texture } from "./toile";

type Trou = { a: number; b: number; y0: number; y1: number };
/** Mur dans le plan x = `x` (de z0 à z1, hauteur h), percé d'ouvertures. */
function murX(L: Liste, x: number, z0: number, z1: number, h: number, c: string, trous: Trou[] = [], ep = 0.5, k: Fam = "mat"): void {
  let z = z0;
  for (const t of [...trous].sort((p, q) => p.a - q.a)) {
    if (t.a > z) bx(L, [x, h / 2, (z + t.a) / 2], [ep, h, t.a - z], c, k);
    if (t.y0 > 0) bx(L, [x, t.y0 / 2, (t.a + t.b) / 2], [ep, t.y0, t.b - t.a], c, k);
    if (t.y1 < h) bx(L, [x, (t.y1 + h) / 2, (t.a + t.b) / 2], [ep, h - t.y1, t.b - t.a], c, k);
    z = t.b;
  }
  if (z1 > z) bx(L, [x, h / 2, (z + z1) / 2], [ep, h, z1 - z], c, k);
}
/** Mur dans le plan z = `z` (de x0 à x1). */
function murZ(L: Liste, z: number, x0: number, x1: number, h: number, c: string, trous: Trou[] = [], ep = 0.5, k: Fam = "mat"): void {
  let x = x0;
  for (const t of [...trous].sort((p, q) => p.a - q.a)) {
    if (t.a > x) bx(L, [(x + t.a) / 2, h / 2, z], [t.a - x, h, ep], c, k);
    if (t.y0 > 0) bx(L, [(t.a + t.b) / 2, t.y0 / 2, z], [t.b - t.a, t.y0, ep], c, k);
    if (t.y1 < h) bx(L, [(t.a + t.b) / 2, (t.y1 + h) / 2, z], [t.b - t.a, h - t.y1, ep], c, k);
    x = t.b;
  }
  if (x1 > x) bx(L, [(x + x1) / 2, h / 2, z], [x1 - x, h, ep], c, k);
}
/** Croisillons d'une fenêtre dans un mur x = const. */
function croisee(L: Liste, x: number, t: Trou, c = "#FBF8F0", nv = 1, nh = 1): void {
  const zc = (t.a + t.b) / 2;
  const yc = (t.y0 + t.y1) / 2;
  for (let i = 1; i <= nv; i++) bx(L, [x, yc, t.a + ((t.b - t.a) * i) / (nv + 1)], [0.12, t.y1 - t.y0, 0.1], c);
  for (let i = 1; i <= nh; i++) bx(L, [x, t.y0 + ((t.y1 - t.y0) * i) / (nh + 1), zc], [0.12, 0.1, t.b - t.a], c);
  bx(L, [x, t.y0 - 0.06, zc], [0.8, 0.12, t.b - t.a + 0.3], c);
}
const RX = -PI / 2;

// ================================================================== 1 — L'ÉCOLE
export const CAGE: V3 = [5.6, 1.6, -8.25];
function decorEcole(): Liste {
  const L = liste();
  bx(L, [0, -0.25, 3], [17, 0.5, 25], "#C99A62", "lisse");
  for (let i = 0; i < 8; i++) bx(L, [-7 + i * 2, 0.004, 3], [0.04, 0.01, 24], "#A87C48");
  bx(L, [0, 6.75, 3], [17, 0.5, 25], "#F4EFE4");
  murZ(L, -9.25, -8.5, 8.5, 6.5, "#F5E7C6");
  bx(L, [0, 0.6, -8.97], [16, 1.2, 0.08], "#D9924E");
  murZ(L, 15.25, -8.5, 8.5, 6.5, "#F5E7C6");
  bx(L, [0, 0.6, 14.97], [16, 1.2, 0.08], "#D9924E");
  // mur de droite : la porte par où entre le nouveau
  murX(L, 8.25, -9, 15, 6.5, "#F5E7C6", [{ a: -7.4, b: -5.4, y0: 0, y1: 4.1 }]);
  bx(L, [7.97, 0.6, 5], [0.08, 1.2, 20.6], "#D9924E");
  bx(L, [9.4, 2.05, -6.4], [0.4, 4.3, 3], "#B9A27E");
  bx(L, [8.9, 2.05, -5.25], [1.9, 4.0, 0.12], "#B5793F", "lisse", [0, 0.25, 0]);
  bx(L, [8.0, 4.2, -6.4], [0.2, 0.2, 2.3], "#8A5A33");
  // mur de gauche : quatre grandes fenêtres, le soleil du matin
  const F: Trou[] = [-4, 1, 6, 11].map((z) => ({ a: z - 1.6, b: z + 1.6, y0: 1.7, y1: 5.2 }));
  murX(L, -8.25, -9, 15, 6.5, "#F5E7C6", F);
  for (const t of F) croisee(L, -8.25, t, "#FBF8F0", 1, 1);
  pq(L, [-15, 6, 3], [60, 30], texCielB(false), { r: [0, PI / 2, 0], brut: 1.05 });
  // tableau vert : la liste d'appel
  bx(L, [-1.5, 3.55, -8.95], [8.1, 4.3, 0.14], "#8A5A33", "lisse");
  pq(L, [-1.5, 3.55, -8.87], [7.6, 3.8], texTableau(), { rug: 0.9 });
  bx(L, [-1.5, 1.45, -8.8], [8.1, 0.1, 0.34], "#8A5A33", "lisse");
  bx(L, [-3.6, 1.55, -8.78], [0.5, 0.1, 0.16], "#FBF8F0");
  bx(L, [0.2, 1.54, -8.78], [0.16, 0.08, 0.08], "#FBF8F0");
  pq(L, [5.6, 5.0, -8.99], [3.6, 0.9], texPanneau(["BIENVENUE AU NOUVEAU !"], "#FBF3DC", "#C2431C", 1024, 256, "#E8572A"), { rug: 0.9 });
  // le bureau du prof
  bx(L, [-6.0, 1.12, -6.6], [2.6, 0.12, 1.3], "#B5793F", "lisse");
  bx(L, [-6.0, 0.53, -6.6], [2.4, 1.06, 1.1], "#A56A34");
  bx(L, [-6.4, 1.3, -6.6], [0.34, 0.24, 0.34], "#D8392B", "lisse");
  bx(L, [-6.4, 1.47, -6.6], [0.06, 0.1, 0.06], "#5B3A26");
  // l'armoire et la cage du hamster
  bx(L, [5.6, 0.75, -8.25], [2.6, 1.5, 1.4], "#B5793F", "lisse");
  bx(L, [5.6, 1.55, -8.25], [1.7, 0.1, 1.0], "#D8392B", "lisse");
  bx(L, [5.6, 2.62, -8.25], [1.7, 0.06, 1.0], "#D8392B", "lisse");
  for (let i = 0; i <= 6; i++) {
    const x = 4.78 + (i * 1.64) / 6;
    bx(L, [x, 2.1, -7.77], [0.03, 1.0, 0.03], "#B9C2CC", "metal");
    bx(L, [x, 2.1, -8.73], [0.03, 1.0, 0.03], "#B9C2CC", "metal");
  }
  for (let i = 1; i < 4; i++) {
    bx(L, [4.78, 2.1, -8.73 + i * 0.24], [0.03, 1.0, 0.03], "#B9C2CC", "metal");
    bx(L, [6.42, 2.1, -8.73 + i * 0.24], [0.03, 1.0, 0.03], "#B9C2CC", "metal");
  }
  bx(L, [6.1, 1.68, -8.5], [0.4, 0.16, 0.3], "#F2B632", "lisse");
  // pupitres et chaises : 28 places, une seule libre
  for (let i = 0; i < ECOLE.n; i++) {
    const [x, , z] = siege(i);
    bx(L, [x, 1.0, z - 0.95], [1.9, 0.09, 0.95], "#E6B872", "lisse");
    bx(L, [x, 0.72, z - 1.38], [1.8, 0.5, 0.05], "#D9A55C");
    for (const [dx, dz] of [[-0.87, -1.36], [0.87, -1.36], [-0.87, -0.54], [0.87, -0.54]]) bx(L, [x + dx, 0.48, z + dz], [0.07, 0.96, 0.07], "#8D99A6", "metal");
    bx(L, [x, 0.24, z + 0.05], [0.78, 0.12, 0.72], "#9A6A3C", "lisse");
    bx(L, [x, 0.92, z + 0.42], [0.78, 0.62, 0.08], "#9A6A3C", "lisse");
    for (const [dx, dz] of [[-0.33, -0.25], [0.33, -0.25], [-0.33, 0.4], [0.33, 0.4]]) bx(L, [x + dx, dz > 0 ? 0.6 : 0.09, z + dz], [0.06, dz > 0 ? 1.2 : 0.18, 0.06], "#8D99A6", "metal");
    // sur chaque pupitre : le même cahier
    bx(L, [x + 0.45, 1.06, z - 1.0], [0.5, 0.04, 0.66], i === ECOLE.heros ? "#F2EFE6" : "#E8472A");
  }
  pq(L, [0, 3.8, 14.99], [6.4, 2.4], texPanneau(["L'ALPHABET", "B B B B B B"], "#FBF3DC", "#17171C", 1024, 384, "#E8572A"), { r: [0, PI, 0], rug: 0.9 });
  pq(L, [7.99, 3.9, 4], [4.2, 1.6], texPanneau(["ÉLÈVE DU MOIS :", NOM], "#FBF3DC", "#17171C", 1024, 384, "#F2B632"), { r: [0, -PI / 2, 0], rug: 0.9 });
  // plafonniers
  for (const z of [-4, 3, 10]) for (const x of [-3.6, 3.6]) bx(L, [x, 6.46, z], [2.6, 0.08, 0.6], "#FFF1D6", "lum", undefined, null, 2.4);
  return L;
}

// ================================================================== 2 — LE CLUB DE SPORT
function haltere(L: Liste, p: V3, e = 1, grave = false): void {
  const M = tr(null, p, undefined, e);
  bx(L, [0, 0, 0], [1.5, 0.13, 0.13], "#D8DDE3", "metal", undefined, M);
  for (const c of [-1, 1]) {
    bx(L, [c * 0.62, 0, 0], [0.6, 0.6, 0.6], "#C9CFD6", "metal", undefined, M);
    bx(L, [c * 0.62, 0, 0], [0.5, 0.66, 0.5], "#AEB6BF", "metal", undefined, M);
    bx(L, [c * 0.62, 0, 0], [0.5, 0.5, 0.66], "#AEB6BF", "metal", undefined, M);
    if (grave) {
      pq(L, [c * 0.62, 0, 0.334], [0.48, 0.12], texGravure(), { M, rug: 0.3, metal: 0.85 });
      pq(L, [c * 0.62, 0, -0.334], [0.48, 0.12], texGravure(), { M, r: [0, PI, 0], rug: 0.3, metal: 0.85 });
    }
  }
}
function decorClub(): Liste {
  const L = liste();
  bx(L, [0, -0.25, 0.5], [17, 0.5, 19], "#3B3A40");
  bx(L, [0, 6.75, 0.5], [17, 0.5, 19], "#2E2C33");
  murZ(L, -8.75, -8.5, 8.5, 6.5, "#E3DACB");
  bx(L, [0, 0.9, -8.47], [17, 1.8, 0.08], "#26262B");
  bx(L, [0, 1.86, -8.46], [17, 0.14, 0.09], "#F2B632");
  murZ(L, 9.75, -8.5, 8.5, 6.5, "#E3DACB");
  bx(L, [0, 0.9, 9.47], [17, 1.8, 0.08], "#26262B");
  bx(L, [0, 1.86, 9.46], [17, 0.14, 0.09], "#F2B632");
  murX(L, 8.25, -8.5, 9.5, 6.5, "#D8CFC0");
  bx(L, [7.97, 0.9, 0.5], [0.08, 1.8, 18], "#26262B");
  bx(L, [7.96, 1.86, 0.5], [0.09, 0.14, 18], "#F2B632");
  const F: Trou[] = [-4.5, 0.5, 5.5].map((z) => ({ a: z - 1.9, b: z + 1.9, y0: 3.2, y1: 5.6 }));
  murX(L, -8.25, -8.5, 9.5, 6.5, "#D8CFC0", F);
  for (const t of F) croisee(L, -8.25, t, "#30323A", 2, 0);
  bx(L, [-7.97, 0.9, 0.5], [0.08, 1.8, 18], "#26262B");
  bx(L, [-7.96, 1.86, 0.5], [0.09, 0.14, 18], "#F2B632");
  pq(L, [-15, 6, 0], [60, 30], texCielB(false), { r: [0, PI / 2, 0], brut: 1.05 });
  pq(L, [0, 4.4, -8.49], [9.6, 2.4], texPanneau(["ALLEZ", `${NOM} !`], "#F2B632", "#17171C", 1024, 256, "#17171C"), { rug: 0.9 });
  // estrade du coach
  bx(L, [0, 0.25, -5.6], [3.4, 0.5, 2.4], "#26262B");
  bx(L, [0, 0.47, -4.42], [3.4, 0.08, 0.08], "#F2B632", "lisse");
  // tapis : un par sportif, parfaitement alignés
  for (const z of CLUB.zs) for (const x of CLUB.xs) {
    bx(L, [x, 0.03, z - 1.25], [1.7, 0.06, 3.5], "#F4B23A");
    bx(L, [x + 1.12, 0.3, z - 0.3], [0.2, 0.6, 0.2], "#E8472A", "lisse");
    bx(L, [x + 1.12, 0.65, z - 0.3], [0.12, 0.1, 0.12], "#FBF8F0", "lisse");
    pq(L, [x + 1.12, 0.32, z - 0.401], [0.19, 0.086], texBadge(1), { r: [0, PI, 0], rug: 0.5 });
    bx(L, [x + 1.12, 0.06, z - 1.2], [0.5, 0.12, 0.8], "#FBF8F0");
  }
  // râtelier d'haltères, sac de frappe, banc
  bx(L, [-5.4, 1.0, -8.0], [4.2, 0.1, 0.8], "#30323A", "metal");
  bx(L, [-5.4, 2.0, -8.0], [4.2, 0.1, 0.8], "#30323A", "metal");
  for (const x of [-7.4, -3.4]) bx(L, [x, 1.25, -8.0], [0.12, 2.5, 0.8], "#30323A", "metal");
  for (let i = 0; i < 4; i++) for (const y of [1.25, 2.25]) haltere(L, [-6.75 + i * 0.9, y, -8.0], 0.52);
  bx(L, [6.6, 5.6, -2.6], [0.08, 1.8, 0.08], "#8D99A6", "metal");
  bx(L, [6.6, 3.3, -2.6], [1.0, 2.8, 1.0], "#8E2B2B", "lisse");
  bx(L, [6.6, 3.3, -2.6], [1.04, 0.3, 1.04], "#F2B632", "lisse");
  bx(L, [5.9, 0.5, 6.5], [1.2, 0.2, 3.2], "#26262B", "lisse");
  for (const z of [5.3, 7.7]) bx(L, [5.9, 0.2, z], [1.0, 0.4, 0.14], "#8D99A6", "metal");
  // l'haltère gravé, devant le héros
  haltere(L, CLUB.haltere, 0.9, true);
  // néons
  for (const x of [-4.5, 0, 4.5]) for (const z of [-3.5, 4]) bx(L, [x, 6.42, z], [0.2, 0.1, 5.4], "#F4F7FF", "lum", undefined, null, 3.2);
  return L;
}

// ================================================================== 3 — LE SUPERMARCHÉ
const RAYONS = ["#D8392B", "#F2B632", "#F08A24", "#B3202A"];
function decorMarche(): Liste {
  const L = liste();
  bx(L, [0, -0.25, -4.5], [15, 0.5, 24], "#EFE9DC", "lisse");
  for (let i = 0; i < 9; i++) bx(L, [0, 0.004, -15 + i * 2.6], [14, 0.01, 0.05], "#D6CFBF");
  bx(L, [0, 6.25, -4.5], [15, 0.5, 24], "#F7F5EF", "sans");
  murZ(L, -16.25, -7.5, 7.5, 6, "#F2E3C2");
  murZ(L, 7.25, -7.5, 7.5, 6, "#F2E3C2");
  murX(L, -7.25, -16, 7, 6, "#F2E3C2");
  murX(L, 7.25, -16, 7, 6, "#F2E3C2");
  bx(L, [0, 5.3, -15.97], [14, 0.9, 0.08], "#D8392B");
  bx(L, [-6.97, 5.3, -4.5], [0.08, 0.9, 23], "#D8392B");
  bx(L, [6.97, 5.3, -4.5], [0.08, 0.9, 23], "#D8392B");
  // deux rayons : tous les produits portent le même nom
  for (const c of [-1, 1]) {
    const x = c * 3.5;
    bx(L, [x + c * 0.5, 2.0, -9.2], [0.2, 4.0, 11.8], "#F5F5F2");
    bx(L, [x, 4.05, -9.2], [1.2, 0.12, 11.8], "#D8392B", "lisse");
    for (let n = 0; n < 4; n++) {
      const y = 0.2 + n * 0.98;
      bx(L, [x, y, -9.2], [1.1, 0.1, 11.7], "#FFFFFF", "lisse");
      bx(L, [x + c * 0.02, y + 0.42, -9.2], [0.7, 0.74, 11.5], RAYONS[(n + (c > 0 ? 1 : 0)) % 4]);
      pq(L, [x - c * 0.335, y + 0.42, -9.2], [11.5, 0.74], texRayon(RAYONS[(n + (c > 0 ? 1 : 0)) % 4], 2.5), { r: [0, (-c * PI) / 2, 0], rug: 0.55 });
      pq(L, [x - c * 0.556, y, -9.2], [11.7, 0.1], texEtiquettesN(10), { r: [0, (-c * PI) / 2, 0], rug: 0.7 });
    }
    // le rayon du fond, le long du mur
    bx(L, [c * 6.6, 2.0, -9.2], [0.8, 4.0, 11.8], "#F5F5F2");
    for (let n = 0; n < 4; n++) {
      bx(L, [c * 6.45, 0.62 + n * 0.98, -9.2], [0.9, 0.74, 11.5], RAYONS[(n + 2) % 4]);
      pq(L, [c * 5.995, 0.62 + n * 0.98, -9.2], [11.5, 0.74], texRayon(RAYONS[(n + 2) % 4], 2.5), { r: [0, (-c * PI) / 2, 0], rug: 0.55 });
    }
  }
  // têtes de gondole au fond
  bx(L, [0, 1.6, -15.6], [9, 3.2, 0.8], "#F5F5F2");
  for (let n = 0; n < 3; n++) pq(L, [0, 0.62 + n * 0.98, -15.19], [8.6, 0.74], texRayon(RAYONS[n], 2), { rug: 0.55 });
  for (const z of [-5.6, -12.4])
    for (const s of [1, -1]) {
      bx(L, [0, 4.55, z], [3.5, 1.3, 0.1], "#D8392B", "lisse");
      pq(L, [0, 4.55, z + s * 0.056], [3.3, 1.1], texPanneau(["RAYON", NOM], "#FBF8F0", "#17171C", 768, 256), { r: [0, s > 0 ? 0 : PI, 0], rug: 0.8 });
    }
  for (const z of [-5.6, -12.4]) for (const x of [-1.5, 1.5]) bx(L, [x, 5.6, z], [0.04, 0.8, 0.04], "#8D99A6", "metal");
  // la caisse : comptoir, tapis roulant, caisse enregistreuse, afficheur
  bx(L, [0, 0.52, 1.2], [1.5, 1.04, 4.4], "#EDE8DC", "lisse");
  bx(L, [0, 0.14, 1.2], [1.54, 0.28, 4.44], "#D8392B");
  bx(L, [-0.15, 1.05, 0.4], [0.95, 0.03, 2.5], "#26262B");
  bx(L, [0.3, 1.3, 2.5], [0.86, 0.5, 0.74], "#D8392B", "lisse");
  bx(L, [0.3, 1.552, 2.5], [0.7, 0.012, 0.06], "#17171C");
  bx(L, [0.3, 1.9, 2.06], [0.1, 0.7, 0.1], "#8D99A6", "metal");
  bx(L, [0.3, 2.3, 2.06], [1.0, 0.56, 0.12], "#26262B", "lisse");
  pq(L, [0.3, 2.3, 2.125], [0.9, 0.45], texPanneau(["TOTAL", "12,00 €"], "#0B1A10", "#7CFF9A", 512, 256), { lum: 1.15 });
  bx(L, [-0.5, 1.2, 2.9], [0.3, 0.3, 0.3], "#F2B632", "lisse");
  // caisse voisine (fermée), paniers
  bx(L, [4.2, 0.52, 1.2], [1.5, 1.04, 4.4], "#EDE8DC", "lisse");
  bx(L, [4.2, 0.14, 1.2], [1.54, 0.28, 4.44], "#D8392B");
  bx(L, [4.5, 1.3, 2.5], [0.86, 0.5, 0.74], "#D8392B", "lisse");
  for (let i = 0; i < 5; i++) bx(L, [-5.4, 0.12 + i * 0.2, 3.4], [1.0, 0.18, 0.7], "#D8392B", "lisse", [0, 0.05 * i, 0]);
  for (const s of [1, -1]) {
    bx(L, [0, 4.4, 1.2], [2.6, 0.9, 0.1], "#F2B632", "lisse");
    pq(L, [0, 4.4, 1.2 + s * 0.056], [2.4, 0.75], texPanneau(["CAISSE 1"], "#F2B632", "#17171C", 768, 240), { r: [0, s > 0 ? 0 : PI, 0], rug: 0.8 });
  }
  bx(L, [0, 5.4, 1.2], [0.05, 1.2, 0.05], "#8D99A6", "metal");
  pq(L, [-6.99, 3.0, 1.5], [4.4, 2.2], texPanneau(["OFFRE DU JOUR :", NOM], "#FBF8F0", "#B3122A", 1024, 512, "#D8392B"), { r: [0, PI / 2, 0], rug: 0.85 });
  pq(L, [6.99, 3.0, 1.5], [4.4, 2.2], texPanneau(["2 ACHETÉS =", `1 ${NOM} OFFERT`], "#FBF8F0", "#B3122A", 1024, 512, "#D8392B"), { r: [0, -PI / 2, 0], rug: 0.85 });
  // réglettes au plafond
  for (const x of [-4.2, 0, 4.2]) for (const z of [-13, -7.5, -2, 3.5]) bx(L, [x, 5.96, z], [0.22, 0.08, 3.2], "#FFFFFF", "lum", undefined, null, 2.2);
  return L;
}

// ================================================================== 4 — LA MAIRIE
function decorMairie(): Liste {
  const L = liste();
  bx(L, [0, -0.3, 1.5], [19, 0.5, 24], "#B9A888");
  for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) bx(L, [-8 + i * 2, -0.02, -9 + j * 2], [1.98, 0.06, 1.98], (i + j) % 2 ? "#F1EADB" : "#C8B48E", "lisse");
  bx(L, [0, 10.25, 1.5], [19, 0.5, 24], "#EFE6D2");
  murZ(L, -10.25, -9.5, 9.5, 10, "#EADFC8");
  murZ(L, 13.25, -9.5, 9.5, 10, "#EADFC8");
  murX(L, 9.25, -10, 13, 10, "#EADFC8");
  const F: Trou[] = [-5.5, -0.5, 4.5, 9.5].map((z) => ({ a: z - 1.3, b: z + 1.3, y0: 2.2, y1: 8.6 }));
  murX(L, -9.25, -10, 13, 10, "#EADFC8", F);
  for (const t of F) croisee(L, -9.25, t, "#6B4226", 1, 3);
  pq(L, [-17, 8, 1.5], [70, 36], texCielB(false), { r: [0, PI / 2, 0], brut: 1.05 });
  // boiseries
  bx(L, [0, 1.6, -9.96], [19, 3.2, 0.1], "#6B4226", "lisse");
  bx(L, [0, 3.26, -9.93], [19, 0.14, 0.16], C_OR, "metal");
  bx(L, [8.96, 1.6, 1.5], [0.1, 3.2, 23], "#6B4226", "lisse");
  bx(L, [8.93, 3.26, 1.5], [0.16, 0.14, 23], C_OR, "metal");
  bx(L, [-8.96, 1.0, 1.5], [0.1, 2.0, 23], "#6B4226", "lisse");
  // tapis rouge
  bx(L, [0, 0.035, 3.8], [2.7, 0.05, 18.4], "#B3202A");
  for (const c of [-1, 1]) bx(L, [c * 1.28, 0.04, 3.8], [0.1, 0.055, 18.4], C_OR, "metal");
  // colonnes
  for (const x of [-5.6, 5.6])
    for (const z of [-7, -2, 3, 8]) {
      bx(L, [x, 5.0, z], [1.0, 9.0, 1.0], "#F3EDDF", "lisse");
      bx(L, [x, 0.35, z], [1.5, 0.7, 1.5], "#E3D9C3", "lisse");
      bx(L, [x, 9.6, z], [1.5, 0.8, 1.5], "#E3D9C3", "lisse");
      bx(L, [x, 9.1, z], [1.2, 0.2, 1.2], C_OR, "metal");
    }
  // le bureau, immense
  bx(L, [0, 0.6, -3.7], [7.6, 1.2, 2.4], "#4E2D1A", "lisse");
  bx(L, [0, 1.25, -3.7], [8.0, 0.12, 2.6], "#6B3E22", "lisse");
  bx(L, [0, 1.12, -2.48], [7.6, 0.06, 0.04], C_OR, "metal");
  bx(L, [0, 0.1, -2.48], [7.6, 0.06, 0.04], C_OR, "metal");
  {
    // la plaque de laiton, sur son chevalet, à droite du bureau
    const p = MAIRIE.plaque;
    const M = tr(null, [p[0], 0, p[2]], [0, MAIRIE.ryPlaque, 0]);
    bx(L, [0, p[1], -0.06], [1.86, 2.44, 0.1], "#8A6A22", "metal", undefined, M);
    bx(L, [0, 0.5, -0.1], [0.16, 1.0, 0.16], "#4E2D1A", "lisse", undefined, M);
    bx(L, [0, 0.06, -0.1], [1.3, 0.12, 0.9], "#4E2D1A", "lisse", undefined, M);
  }
  // sur le bureau : lampe, parapheurs, tampon
  bx(L, [-2.9, 1.36, -3.6], [0.5, 0.1, 0.5], C_OR, "metal");
  bx(L, [-2.9, 1.75, -3.6], [0.08, 0.7, 0.08], C_OR, "metal");
  bx(L, [-2.9, 2.15, -3.6], [0.8, 0.3, 0.5], "#F4C95A", "lum", undefined, null, 1.4);
  for (let i = 0; i < 6; i++) bx(L, [2.7, 1.34 + i * 0.055, -3.7], [0.9, 0.05, 1.2], i % 2 ? "#FBF8F0" : "#E8472A", "mat", [0, 0.06 * i, 0]);
  bx(L, [1.4, 1.42, -3.3], [0.3, 0.24, 0.3], "#6B4226", "lisse");
  bx(L, [1.4, 1.62, -3.3], [0.12, 0.18, 0.12], C_OR, "metal");
  // le fauteuil du maire
  bx(L, [0, 1.9, -6.9], [1.9, 3.8, 0.3], "#8E1F2B");
  bx(L, [0, 3.9, -6.9], [2.2, 0.3, 0.4], "#C9962B", "lisse");
  for (const c of [-1, 1]) bx(L, [c * 1.02, 1.9, -6.9], [0.16, 3.9, 0.4], "#C9962B", "lisse");
  // la galerie des maires : la même tête, d'époque en époque
  for (let i = 0; i < 6; i++) {
    const x = -6.5 + i * 2.6;
    bx(L, [x, 6.3, -9.92], [1.9, 2.3, 0.16], "#C9962B", "lisse");
    pq(L, [x, 6.3, -9.83], [1.6, 2.0], texPortrait(i), { rug: 0.6 });
    bx(L, [x, 4.92, -9.94], [1.1, 0.22, 0.08], "#B8912F", "metal");
  }
  // lustre
  bx(L, [0, 9.3, 1], [0.1, 1.6, 0.1], C_OR, "metal");
  bx(L, [0, 8.4, 1], [2.6, 0.14, 2.6], C_OR, "metal");
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2], [0, 0]]) bx(L, [x, 8.14, 1 + z], [0.3, 0.36, 0.3], "#FFE3A6", "lum", undefined, null, 2.6);
  return L;
}
const C_OR = "#E0B02F";

// ================================================================== 5 — L'HÔPITAL
function decorHopital(): Liste {
  const L = liste();
  bx(L, [0, -0.25, 1], [20, 0.5, 14], "#E9E4D8", "lisse");
  bx(L, [0, 0.004, 2.1], [19, 0.01, 0.22], "#F08A6B");
  bx(L, [0, 5.75, 1], [20, 0.5, 14], "#FAF8F2");
  murZ(L, -5.75, -10, 10, 5.5, "#F7F1E4");
  bx(L, [0, 0.65, -5.47], [19, 1.3, 0.08], "#F2C9A8");
  bx(L, [0, 1.34, -5.45], [19, 0.1, 0.12], "#FBF8F0", "lisse");
  murZ(L, 7.75, -10, 10, 5.5, "#F7F1E4");
  // mur de gauche : la porte du cabinet
  murX(L, -9.75, -5.5, 7.5, 5.5, "#F7F1E4", [{ a: 2.5, b: 4.7, y0: 0, y1: 4.0 }]);
  bx(L, [-9.47, 0.65, -1.5], [0.08, 1.3, 8], "#F2C9A8");
  bx(L, [-10.6, 2, 3.6], [0.4, 4.2, 3], "#DCD3C0");
  bx(L, [-10.1, 2.0, 4.95], [1.9, 4.0, 0.12], "#FBF8F0", "lisse", [0, -0.3, 0]);
  pq(L, [-9.49, 4.55, 3.6], [2.6, 0.55], texPanneau([`DOCTEUR ${NOM}`], "#FBF8F0", "#17171C", 1024, 216, "#3E9B4F"), { r: [0, PI / 2, 0], rug: 0.8 });
  // mur de droite : fenêtre à stores
  const F: Trou = { a: -2.6, b: 3.4, y0: 1.5, y1: 4.5 };
  murX(L, 9.75, -5.5, 7.5, 5.5, "#F7F1E4", [F]);
  bx(L, [9.47, 0.65, 1], [0.08, 1.3, 13], "#F2C9A8");
  for (let i = 0; i < 13; i++) bx(L, [9.62, 1.62 + i * 0.235, 0.4], [0.2, 0.03, 6.0], "#FBF8F0", "lisse", [0, 0, 0.55]);
  pq(L, [16, 5, 1], [50, 26], texCielB(false), { r: [0, -PI / 2, 0], brut: 1.05 });
  // croix VERTE lumineuse, tableau d'acuité, panneau
  bx(L, [-5.2, 4.0, -5.42], [1.5, 1.5, 0.2], "#FBF8F0", "lisse");
  pq(L, [-5.2, 4.0, -5.31], [1.3, 1.3], texCroix(), { lum: 2.2 });
  bx(L, [1.0, 3.25, -5.46], [1.9, 2.8, 0.08], "#30323A", "lisse");
  pq(L, [1.0, 3.25, -5.41], [1.76, 2.64], texOptotype(), { rug: 0.85 });
  pq(L, [5.6, 4.3, -5.49], [3.6, 0.8], texPanneau(["SALLE D'ATTENTE"], "#3E9B4F", "#FBF8F0", 1024, 228), { rug: 0.8 });
  // deux rangées de sièges reliés
  for (const z of HOPITAL.zs) {
    bx(L, [0, 0.12, z - 0.05], [11.6, 0.1, 0.14], "#8D99A6", "metal");
    for (const x of [-5.9, 0, 5.9]) bx(L, [x, 0.06, z - 0.05], [0.12, 0.12, 0.9], "#8D99A6", "metal");
    for (const x of HOPITAL.xs) {
      bx(L, [x, 0.24, z - 0.02], [1.0, 0.12, 0.84], "#FBF8F0", "lisse");
      bx(L, [x, 0.95, z - 0.44], [1.0, 0.72, 0.09], "#FBF8F0", "lisse");
      bx(L, [x, 0.48, z - 0.44], [0.1, 0.4, 0.06], "#8D99A6", "metal");
    }
  }
  // plante, table basse et revues (toutes les mêmes), distributeur de gel
  bx(L, [-8.4, 0.45, -4.4], [0.9, 0.9, 0.9], "#D98E4A", "lisse");
  for (let i = 0; i < 5; i++) bx(L, [-8.4 + 0.25 * Math.sin(i * 2.1), 1.3 + i * 0.42, -4.4 + 0.25 * Math.cos(i * 1.7)], [0.9 - i * 0.12, 0.5, 0.9 - i * 0.12], i % 2 ? "#4E9B4A" : "#5FB257", "mat", [0, i * 0.6, 0]);
  bx(L, [4.2, 0.4, 3.9], [2.2, 0.12, 1.1], "#D9A55C", "lisse");
  for (const x of [3.4, 5.0]) bx(L, [x, 0.17, 3.9], [0.1, 0.34, 0.9], "#8D99A6", "metal");
  for (let i = 0; i < 4; i++) bx(L, [3.7 + i * 0.36, 0.48 + i * 0.01, 3.9], [0.5, 0.03, 0.7], "#E8472A", "mat", [0, 0.2 * i - 0.3, 0]);
  // dalles lumineuses
  for (const x of [-5.5, 0, 5.5]) for (const z of [-2.5, 3.5]) bx(L, [x, 5.47, z], [1.8, 0.06, 1.8], "#F6FAFF", "lum", undefined, null, 1.7);
  return L;
}

// ================================================================== 6 — LE CINÉMA
function decorCine(): Liste {
  const L = liste();
  bx(L, [0, -0.25, 0], [17, 0.5, 17], "#7A1E2E");
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) bx(L, [-6.25 + i * 2.5, 0.004, -6.25 + j * 2.5], [0.9, 0.012, 0.9], "#B8862B", "mat", [0, PI / 4, 0]);
  bx(L, [0, 8.25, 0], [17, 0.5, 17], "#231019", "sans");
  murZ(L, -8.25, -8.5, 8.5, 8, "#4A2030");
  murX(L, -8.25, -8.5, 8.5, 8, "#4A2030");
  murX(L, 8.25, -8.5, 8.5, 8, "#4A2030");
  // l'entrée : portes vitrées sur la nuit
  murZ(L, 8.25, -8.5, 8.5, 8, "#4A2030", [{ a: -3, b: 3, y0: 0, y1: 5 }]);
  bx(L, [0, 2.5, 8.7], [6.4, 5.2, 0.2], "#15142B", "lisse");
  for (const x of [-3, -1, 1, 3]) bx(L, [x, 2.5, 8.3], [0.14, 5.0, 0.14], C_OR, "metal");
  bx(L, [0, 5.05, 8.3], [6.2, 0.14, 0.14], C_OR, "metal");
  for (const z of [-7.97, 7.97]) bx(L, [0, 0.5, z], [16.4, 1.0, 0.08], "#2E1220");
  for (const x of [-7.97, 7.97]) bx(L, [x, 0.5, 0], [0.08, 1.0, 16.4], "#2E1220");
  for (const x of [-7.95, 7.95]) for (const z of [-5, 0, 5]) bx(L, [x, 4.6, z], [0.14, 6.6, 0.5], C_OR, "metal");
  // le guichet : comptoir, colonnes, fronton, tableau des séances
  bx(L, [0, 0.6, -4.3], [4.6, 1.2, 1.1], "#B3202A", "lisse");
  bx(L, [0, 1.21, -4.3], [4.9, 0.06, 1.3], "#3A1A12", "lisse");
  bx(L, [0, 1.2, -3.64], [4.9, 0.08, 0.04], C_OR, "metal");
  bx(L, [0, 0.6, -3.74], [4.2, 0.7, 0.03], C_OR, "metal");
  for (const c of [-1, 1]) bx(L, [c * 2.3, 2.9, -4.5], [0.34, 5.8, 0.34], C_OR, "metal");
  bx(L, [0, 5.7, -4.5], [5.4, 1.6, 1.5], "#8E1F2B", "lisse");
  pq(L, [0, 5.7, -3.74], [4.5, 1.05], texPanneau(["CINÉMA"], "#2A0A12", "#FFE08A", 1024, 240), { lum: 1.7 });
  bx(L, [0, 3.0, -6.7], [4.9, 6.0, 0.3], "#5A2436");
  bx(L, [0, 4.15, -6.52], [3.9, 1.7, 0.08], "#17171C", "lisse");
  pq(L, [0, 4.15, -6.47], [3.7, 1.5], texPanneau(["SÉANCES", `14 H   ${NOM}`, `17 H   ${NOM}`, `20 H   ${NOM}`], "#101014", "#FFD66B", 1024, 416), { lum: 1.15 });
  // l'affiche géante, rétro-éclairée
  const a = CINE.affiche;
  bx(L, [a[0], a[1], -8.02], [3.8, 5.5, 0.2], C_OR, "metal");
  pq(L, [a[0], a[1], -7.905], [3.4, 5.1], texAffiche(), { lum: 1.12 });
  // la machine à pop-corn
  bx(L, [-5.7, 0.7, -5.8], [1.8, 1.4, 1.3], "#B3202A", "lisse");
  bx(L, [-5.7, 1.45, -5.8], [1.9, 0.1, 1.4], C_OR, "metal");
  bx(L, [-5.7, 1.8, -5.8], [1.5, 0.6, 1.0], "#F6E3A6", "lum", undefined, null, 1.5);
  for (const [dx, dz] of [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]]) bx(L, [-5.7 + dx, 2.2, -5.8 + dz], [0.08, 1.5, 0.08], C_OR, "metal");
  bx(L, [-5.7, 3.05, -5.8], [1.9, 0.3, 1.4], "#B3202A", "lisse");
  for (let i = 0; i < 4; i++) bx(L, [-5.9 + i * 0.3, 1.62, -5.05], [0.26, 0.42, 0.2], i % 2 ? "#FBF8F0" : "#D8392B", "mat", [0.1, 0, 0]);
  // la file : poteaux dorés, cordon rouge
  for (const c of [-1, 1])
    for (const z of [2.6, 0.2, -2.2]) {
      bx(L, [c * 2.0, 0.6, z], [0.12, 1.2, 0.12], C_OR, "metal");
      bx(L, [c * 2.0, 0.04, z], [0.44, 0.08, 0.44], C_OR, "metal");
      bx(L, [c * 2.0, 1.24, z], [0.2, 0.1, 0.2], C_OR, "metal");
      if (z > -2) bx(L, [c * 2.0, 1.02, z - 1.2], [0.08, 0.08, 2.3], "#B3202A");
    }
  // sortie de secours (verte), étoiles du plafond
  pq(L, [-6.2, 6.2, 7.99], [1.8, 0.6], texPanneau(["SORTIE"], "#0C2A1E", "#3BFFA0", 512, 170), { r: [0, PI, 0], lum: 1.5 });
  for (let i = 0; i < 26; i++) bx(L, [-7 + alea(i) * 14, 7.96, -7 + alea(i + 40) * 14], [0.1, 0.06, 0.1], "#FFE7B0", "lum", undefined, null, 3.2);
  return L;
}

// ================================================================== 7 — L'AÉROPORT
const DEST = ["PARIS", "LISBONNE", "TOKYO", "MONTRÉAL", "DAKAR", "ROME", "LIMA", "OSLO"];
const HEURES = ["09:10", "09:25", "09:40", "09:55", "10:05", "10:20", "10:45", "11:00"];
function decorAero(): Liste {
  const L = liste();
  bx(L, [0, -0.25, 0.5], [39, 0.5, 30], "#DDD7CC", "lisse");
  for (let i = 0; i < 7; i++) bx(L, [0, 0.004, -11 + i * 4], [38, 0.01, 0.06], "#C4BDAF");
  bx(L, [0, 0.005, 1], [0.3, 0.012, 28], "#F2B632");
  bx(L, [0, 15.25, 0.5], [39, 0.5, 30], "#EDE9E1");
  murZ(L, -13.75, -19.5, 19.5, 15, "#CFC7B9");
  murZ(L, 15.25, -19.5, 19.5, 15, "#CFC7B9");
  // façade vitrée à gauche : meneaux, soleil
  for (let i = 0; i <= 8; i++) bx(L, [-19.2, 7.5, -13.5 + i * 3.56], [0.4, 15, 0.3], "#8D99A6", "metal");
  for (const y of [0.4, 5, 10, 14.8]) bx(L, [-19.2, y, 0.75], [0.4, y < 1 ? 0.8 : 0.25, 28.6], "#8D99A6", "metal");
  pq(L, [-30, 12, 0], [110, 56], texCielB(false), { r: [0, PI / 2, 0], brut: 1.05 });
  // mur de droite : les portes d'embarquement — toutes « B »
  murX(L, 19.25, -13.5, 15, 15, "#CFC7B9", [-8, 0, 8].map((z) => ({ a: z - 1.6, b: z + 1.6, y0: 0, y1: 4.4 })));
  [-8, 0, 8].forEach((z, i) => {
    bx(L, [20.4, 2.2, z], [0.4, 4.6, 3.6], "#9C9486");
    bx(L, [18.95, 5.3, z], [0.14, 1.1, 3.6], "#F2B632", "lisse");
    pq(L, [18.87, 5.3, z], [3.4, 0.95], texPanneau([`PORTE B${i + 1}`], "#F2B632", "#17171C", 768, 216), { r: [0, -PI / 2, 0], rug: 0.7 });
  });
  // piliers, poutres
  for (const x of [-11, 11]) for (const z of [-7, 6]) {
    bx(L, [x, 7.5, z], [1.3, 15, 1.3], "#E7E2D8", "lisse");
    bx(L, [x, 0.5, z], [1.7, 1.0, 1.7], "#B9B2A4", "lisse");
  }
  for (const z of [-7, 6]) bx(L, [0, 14.4, z], [38, 0.8, 0.8], "#B9B2A4");
  // le grand tableau des départs (palettes)
  bx(L, [0, 8.95, -13.2], [10.6, 10.2, 0.6], "#101218", "lisse");
  bx(L, [0, 8.95, -13.3], [11.0, 10.6, 0.5], "#8D99A6", "metal");
  pq(L, [0, 13.2, -12.89], [9.6, 1.0], texPanneau(["DÉPARTS"], "#101218", "#FFD400", 1024, 108), { lum: 1.3 });
  // le comptoir de l'hôtesse
  const h = AERO.hotesse;
  bx(L, [h[0] - 0.2, 0.62, h[2] + 1.1], [2.8, 1.24, 0.9], "#FBF8F0", "lisse");
  bx(L, [h[0] - 0.2, 0.62, h[2] + 1.56], [2.8, 0.5, 0.03], "#F2B632", "lisse");
  bx(L, [h[0] + 1.5, 3.0, h[2] - 0.6], [0.14, 6.0, 0.14], "#8D99A6", "metal");
  bx(L, [h[0] + 0.3, 5.7, h[2] - 0.6], [2.8, 0.9, 0.14], "#F2B632", "lisse");
  pq(L, [h[0] + 0.3, 5.7, h[2] - 0.525], [2.6, 0.75], texPanneau(["EMBARQUEMENT"], "#F2B632", "#17171C", 768, 220), { rug: 0.7 });
  // rangées de sièges d'attente au fond, bacs à plantes
  for (const x of [-13.5, 13.5]) {
    bx(L, [x, 0.3, -11.5], [6.6, 0.14, 0.9], "#30323A", "lisse");
    bx(L, [x, 0.95, -11.95], [6.6, 0.9, 0.12], "#30323A", "lisse");
    for (const c of [-3, 0, 3]) bx(L, [x + c, 0.12, -11.5], [0.12, 0.24, 0.8], "#8D99A6", "metal");
  }
  for (const [x, z] of [[-16, 11], [16, 11.5], [-16.5, -3]]) {
    bx(L, [x, 0.5, z], [1.6, 1.0, 1.6], "#B9B2A4", "lisse");
    for (let i = 0; i < 4; i++) bx(L, [x + 0.3 * Math.sin(i * 2), 1.5 + i * 0.6, z + 0.3 * Math.cos(i * 3)], [1.3 - i * 0.2, 0.7, 1.3 - i * 0.2], i % 2 ? "#4E9B4A" : "#5FB257", "mat", [0, i, 0]);
  }
  // verrières du plafond
  for (const x of [-10, 0, 10]) for (const z of [-3, 9]) bx(L, [x, 14.96, z], [5, 0.08, 1.4], "#FFFFFF", "lum", undefined, null, 2.4);
  return L;
}

// ================================================================== 8 — L'AVION
function decorAvion(): Liste {
  const L = liste();
  const zc = -0.5;
  const lg = 19.6;
  bx(L, [0, -0.15, zc], [7.2, 0.3, lg], "#6A4A52");
  bx(L, [0, 0.012, zc], [1.5, 0.03, lg], "#9A2B3C");
  for (let i = 0; i < 12; i++) bx(L, [0, 0.03, -9.5 + i * 1.6], [0.5, 0.012, 0.12], "#E0B02F", "lum", undefined, null, 1.3);
  // parois percées de hublots, plafond arrondi, coffres
  for (const c of [-1, 1]) {
    const T: Trou[] = AVION.zs.map((z) => ({ a: z - 0.6, b: z + 0.3, y0: 1.75, y1: 2.85 }));
    murX(L, c * 3.55, zc - lg / 2, zc + lg / 2, 3.7, "#F1E8D8", T, 0.3);
    for (const t of T) {
      const z = (t.a + t.b) / 2;
      bx(L, [c * 3.41, 2.3, t.a - 0.05], [0.06, 1.3, 0.1], "#D9CDB8", "lisse");
      bx(L, [c * 3.41, 2.3, t.b + 0.05], [0.06, 1.3, 0.1], "#D9CDB8", "lisse");
      bx(L, [c * 3.41, 2.9, z], [0.06, 0.1, 1.1], "#D9CDB8", "lisse");
      bx(L, [c * 3.41, 1.7, z], [0.06, 0.1, 1.1], "#D9CDB8", "lisse");
    }
    bx(L, [c * 2.95, 4.05, zc], [1.7, 0.3, lg], "#F6F0E4", "mat", [0, 0, -c * 0.62]);
    bx(L, [c * 2.62, 3.5, zc], [1.5, 0.62, lg], "#F8F3E9", "lisse");
    bx(L, [c * 1.86, 3.45, zc], [0.04, 0.4, lg], "#D9CDB8", "lisse");
    bx(L, [c * 1.9, 3.17, zc], [0.2, 0.04, lg], "#FFE2B0", "lum", undefined, null, 1.7);
    pq(L, [c * 9, 3, zc], [44, 16], texCielB(true), { r: [0, (-c * PI) / 2, 0], brut: c < 0 ? 1.3 : 1.0 });
  }
  bx(L, [0, 4.55, zc], [4.6, 0.3, lg], "#F6F0E4");
  // cloison du poste de pilotage
  murZ(L, -9.6, -3.6, 3.6, 4.6, "#E9DFCD", [{ a: -0.95, b: 0.95, y0: 0, y1: 3.45 }], 0.3);
  bx(L, [0, 1.7, -10.6], [2.2, 3.5, 0.2], "#1C2230", "lisse");
  for (let i = 0; i < 9; i++) bx(L, [-0.7 + (i % 3) * 0.7, 1.5 + Math.floor(i / 3) * 0.5, -10.48], [0.34, 0.2, 0.04], ["#FFB23A", "#7CFF9A", "#FF6A4A"][i % 3], "lum", undefined, null, 1.8);
  pq(L, [0, 3.86, -9.44], [2.5, 0.42], texPanneau([`COMMANDANT ${NOM}`], "#2B2B33", "#F4D88A", 1024, 170), { rug: 0.6 });
  murZ(L, 9.4, -3.6, 3.6, 4.6, "#8E1F2B", [], 0.3);
  // sièges : dossier, appuie-tête, accoudoirs
  for (const z of AVION.zs)
    for (const x of AVION.xs) {
      bx(L, [x, 0.18, z + 0.03], [1.04, 0.24, 0.9], "#7E2434");
      bx(L, [x, 1.0, z + 0.56], [1.04, 1.5, 0.2], "#7E2434", "mat", [0.07, 0, 0]);
      bx(L, [x, 1.56, z + 0.45], [0.8, 0.36, 0.04], "#F4EAD6", "mat", [0.07, 0, 0]);
      bx(L, [x + (x < 0 ? -0.56 : 0.56) * (Math.abs(x) > 2 ? 1 : -1), 0.55, z + 0.1], [0.1, 0.1, 0.8], "#3A2A30", "lisse");
    }
  return L;
}

const DECORS = [decorEcole, decorClub, decorMarche, decorMairie, decorHopital, decorCine, decorAero, decorAvion];
const memo: Array<Liste | undefined> = [];
/** Décor fixe d'un lieu (calculé une fois). */
export function decor(lieu: number): Liste {
  return (memo[lieu] ??= (DECORS[lieu] ?? decorEcole)());
}

// ================================================================== Accessoires animés
export function accessoires(d: DonneesB, T: number, lieu: number): Liste {
  const L = liste();
  switch (lieu) {
    case 0:
      hamster(L, CAGE, 0.35, patteHamster(d, T), T);
      break;
    case 2: {
      const e = evMarche(d);
      const k = sortieTicket(d, T);
      if (k > 0.001) {
        const t = MARCHE.ticket;
        const h = 0.9;
        const flotte = k > 0.98 ? 0.012 * Math.sin(T * 5) : 0;
        pq(L, [t[0], t[1] - h / 2 + k * h, t[2] + flotte], [0.72, h], texTicket(), { rug: 0.9, r: [-0.06 * k, 0, 0] });
      }
      // le paquet de pâtes, posé sur le tapis
      if (T >= e.caisse) {
        const g = borne((T - e.caisse) / 1.6);
        const M = tr(null, [-0.15, 1.16, -0.4 + 1.3 * g], [-PI / 2, 0, 0.3]);
        bx(L, [0, 0, 0], [0.42, 0.56, 0.18], "#F2B632", "mat", undefined, M);
        pq(L, [0, 0, 0.092], [0.42, 0.525], texProduit("#F2B632", "PÂTES"), { M });
      }
      break;
    }
    case 3: {
      const e = evMairie(d);
      const n = T >= e.l3 ? 3 : T >= e.l2 ? 2 : T >= e.l1 ? 1 : 0;
      const p = MAIRIE.plaque;
      pq(L, [0, p[1], 0], [1.7, 2.267], texPlaque(n), { M: tr(null, [p[0], 0, p[2]], [0, MAIRIE.ryPlaque, 0]), rug: 0.45, metal: 0.5 });
      break;
    }
    case 5: {
      const e = evCine(d);
      const k = glisseBillet(d, T);
      if (k > 0.001) {
        const b = CINE.billet;
        pq(L, [b[0] * k, b[1], b[2] - 0.75 * (1 - k)], [1.1, 0.55], texBillet(), { r: [RX, 0, 0.12 * (1 - k)], rug: 0.9 });
      }
      // ampoules du fronton : un chenillard
      for (let i = 0; i < 16; i++) {
        const on = (i + Math.floor(T * 6)) % 3 === 0;
        bx(L, [-2.4 + i * 0.32, 4.98, -3.82], [0.16, 0.16, 0.16], "#FFD27A", "lum", undefined, null, on ? 3.4 : 1.05);
        bx(L, [-2.4 + i * 0.32, 6.42, -3.82], [0.16, 0.16, 0.16], "#FFD27A", "lum", undefined, null, on ? 1.05 : 3.4);
      }
      // cadre d'ampoules de l'affiche
      const a = CINE.affiche;
      for (let i = 0; i < 9; i++) for (const c of [-1, 1]) bx(L, [a[0] + c * 1.82, a[1] - 2.4 + i * 0.6, -7.9], [0.14, 0.14, 0.1], "#FFD27A", "lum", undefined, null, (i + Math.floor(T * 5)) % 2 ? 3.0 : 1.2);
      void e;
      break;
    }
    case 6: {
      const e = evAero(d);
      for (let i = 0; i < AERO.lignes; i++) {
        const l = ligneTableau(d, T, i);
        const tex = texLigne(HEURES[i], l.bak ? NOM : DEST[i], `B${(i % 3) + 1}`, l.vol > 0 ? 1 + (l.vol % 5) : 0);
        pq(L, [0, 12.1 - 1.06 * i, -12.89], [9.6, 1.05], tex, { lum: 1.35 });
      }
      // « STOP ! » : lettres rouges géantes au-dessus du héros, onde de choc au sol
      const ks = (T - e.stop) / 0.16;
      if (T >= e.stop - 0.02 && T < e.je + 0.3) {
        const ech = ks < 1 ? 0.4 + 0.75 * Math.max(0, ks) : 1.15 - 0.15 * k01(T, e.stop + 0.16, e.stop + 0.3);
        const es = ech * (1 - k01(T, e.je + 0.1, e.je + 0.3));
        lettres(L, "STOP!", [AERO.heros[0], 3.95, AERO.heros[2] + 0.2], 0, 0.105, "#FFF6E8", 1.7, es, 0.03, T, "#D2160C");
        // cartouche rouge derrière le mot : il se lit d'un coup, même devant la foule
        const Ms = tr(null, [AERO.heros[0], 3.95, AERO.heros[2] + 0.2], [0, 0, 0], es);
        bx(L, [0, 0, -0.16], [3.1, 1.1, 0.06], "#D2160C", "mat", undefined, Ms);
        bx(L, [0, 0, -0.2], [3.25, 1.25, 0.05], "#5A0805", "mat", undefined, Ms);
      }
      const ko = (T - e.stop) / 0.7;
      if (ko > 0 && ko < 1) pq(L, [AERO.heros[0], 0.05, AERO.heros[2]], [2 + 26 * ko, 2 + 26 * ko], texAnneau(), { r: [RX, 0, 0], brut: 1.1, alpha: true, opac: Math.round(16 * (1 - ko)) / 20 });
      // valises lâchées : elles glissent, poussées par le souffle
      const s = souffle(d, T);
      if (s > 0.05)
        for (let i = 0; i < AERO.n; i++) {
          const p = placeVoyageur(i);
          const dx = p[0] - AERO.heros[0];
          const dz = p[2] - AERO.heros[2];
          const r = Math.hypot(dx, dz) || 1;
          const g = (s * 6.5) / (1 + r * 0.16);
          bx(L, [p[0] + (dx / r) * g + 0.7, 0.16, p[2] + (dz / r) * g], [0.3, 0.7, 0.86], "#B5651D", "lisse", [PI / 2, i * 1.3 + s * 2, 0]);
        }
      break;
    }
    case 7: {
      const e = evAvion(d);
      // confettis : ils tombent du plafond à « nouveau maire »
      const u = T - e.nouveau - 0.05;
      if (u > 0) {
        const COUL = ["#FFD400", "#E8472A", "#FBF8F0", "#E0318C", "#F08A24"];
        for (let i = 0; i < 150; i++) {
          const t0 = alea(i * 1.7) * 0.9;
          const v = u - t0;
          if (v < 0) continue;
          const x = -2.9 + alea(i * 3.3) * 5.8 + 0.25 * Math.sin(v * 3 + i);
          const z = -6.5 + alea(i * 5.9) * 9.5;
          const y = Math.max(0.02, 4.3 - v * (1.2 + alea(i * 9.1) * 0.9));
          const pose = y <= 0.03;
          bx(L, [x, y, z], [0.13, 0.02, 0.09], COUL[i % 5], "mat", pose ? [0, i, 0] : [v * 7 + i, i, v * 5]);
        }
      }
      break;
    }
    default:
      break;
  }
  return L;
}
/** Anneau de l'onde de choc (transparent). */
function texAnneau(): THREE.CanvasTexture {
  return texture("bk-anneau", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 84, 128, 128, 126);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.6, "rgba(255,244,230,0.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
