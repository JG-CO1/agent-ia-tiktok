/**
 * « Le radar piéton » (humour) — la rue (liste de boîtes et de plaques, cf. objets.tsx du monde bakoutoubo) et ses accessoires animés.
 * Plein jour, couleurs vives : large trottoir dallé (vraies joints), bordure de granit, route et passage piéton, boutiques pastel aux enseignes
 * INVENTÉES (« PIZZERIA DU COIN », « CAFÉ DES AMIS »…), stores rayés, arbres cubiques, lampadaires, bancs, poubelles, voiture de police municipale
 * cubique (blanche à bande bleue, gyrophare), et le RADAR PIÉTON : boîtier gris sur poteau, gros objectif, barre de flash, afficheur LED,
 * écran-visage en pixels, fente qui crache les contraventions, panneau rond « PIÉTONS 10 ». Aucune marque, aucun logo.
 */
import * as THREE from "three";
import { BANC1, BANC2, BOITE, POUBELLE, PLACE, RADAR, TICKET_H, TICKET_L, arrachage, escargot as posEscargot, feuille, pigeons, radar, retourTicket, type Act, type DonneesR } from "./histoire";
import { bx, liste, pq, type Fam, type Liste } from "../bakoutoubo/objets";
import { boitePizza, escargot, pigeon, repereTicket } from "./persos";
import { PI, alea, borne, centreTete, k01, lisse, mel, repereMain, tr, type M4, type V3 } from "./poses";
import { texAfficheur, texCiel, texEcranRadar, texEnseigne, texObjectif, texPietons, texPlaqueRadar, texPortiere, texTicket, texVitrine } from "./toile";

export const XMIN = -46;
export const XMAX = 20;
const RX = -PI / 2;

// ================================================================== Le radar (partie fixe)
export const radarM = (): M4 => tr(null, RADAR.p, [0, RADAR.ry, 0]);
function radarFixe(L: Liste): void {
  const M = radarM();
  const B = BOITE;
  // poteau gris anthracite, socle, rallonge pour le panneau
  bx(L, [0, 0.06, 0], [0.5, 0.12, 0.5], "#5C6068", "lisse", undefined, M);
  bx(L, [0, 1.15, 0], [0.17, 2.2, 0.17], "#6B7079", "metal", undefined, M);
  bx(L, [0, 3.75, -0.12], [0.12, 1.3, 0.12], "#6B7079", "metal", undefined, M);
  // boîtier
  bx(L, B.c, B.s, "#9EA4AD", "lisse", undefined, M);
  bx(L, [0, B.c[1] + B.s[1] / 2 + 0.03, B.c[2] + 0.06], [B.s[0] + 0.12, 0.06, B.s[2] + 0.2], "#7E848D", "lisse", undefined, M);
  bx(L, [0, B.c[1], B.c[2] - B.s[2] / 2 - 0.04], [B.s[0] - 0.2, B.s[1] - 0.2, 0.08], "#878D96", "lisse", undefined, M);
  // façade sombre autour des éléments
  bx(L, [0, B.c[1], B.face - 0.005], [B.s[0] - 0.08, B.s[1] - 0.08, 0.03], "#2A2D33", "lisse", undefined, M);
  // objectif : pare-soleil, bague, verre
  const o = B.objectif;
  bx(L, [o[0], o[1], o[2] + 0.1], [0.48, 0.48, 0.2], "#33373E", "lisse", undefined, M);
  bx(L, [o[0], o[1], o[2] + 0.21], [0.38, 0.38, 0.03], "#B8BEC6", "metal", undefined, M);
  pq(L, [o[0], o[1], o[2] + 0.235], [0.32, 0.32], texObjectif(), { M, rug: 0.15, metal: 0.2 });
  // cadre de l'écran-visage et de l'afficheur
  const e = B.ecran;
  bx(L, [e[0], e[1], e[2] - 0.005], [0.52, 0.4, 0.03], "#111317", "lisse", undefined, M);
  const a = B.afficheur;
  bx(L, [a[0], a[1], a[2] - 0.005], [1.12, 0.3, 0.03], "#111317", "lisse", undefined, M);
  // barre de flash (boîtier)
  const f = B.flash;
  bx(L, [f[0], f[1], f[2] - 0.06], [1.0, 0.22, 0.3], "#E6E8EC", "lisse", undefined, M);
  // fente (dessous du boîtier)
  const s = B.fente;
  bx(L, [s[0], B.c[1] - B.s[1] / 2 - 0.012, s[2]], [0.52, 0.024, 0.07], "#0A0A0C", "mat", undefined, M);
  // plaque « RADAR PIÉTON » sur le poteau
  pq(L, [0, 1.9, 0.09], [0.62, 0.116], texPlaqueRadar(), { M, rug: 0.6 });
  bx(L, [0, 1.9, 0.07], [0.66, 0.14, 0.03], "#D9DCE0", "lisse", undefined, M);
  // panneau rond « PIÉTONS 10 » (au-dessus du boîtier)
  bx(L, [0, 4.0, -0.09], [0.92, 0.92, 0.04], "#C9CDD3", "metal", undefined, M);
  pq(L, [0, 4.0, -0.06], [0.96, 0.96], texPietons(), { M, alpha: true, rug: 0.5 });
}

// ================================================================== La rue
type Bt = { x0: number; x1: number; nom: string; mur: string; store: string; enseigne: [string, string]; sous?: string; h: number };
const BOUTIQUES: Bt[] = [
  { x0: -46, x1: -38, nom: "QUINCAILLERIE", mur: "#9CC7E8", store: "#2F6FB0", enseigne: ["#FFFFFF", "#2F6FB0"], h: 8.2 },
  { x0: -38, x1: -30.5, nom: "CAFÉ DES AMIS", mur: "#A8E0C6", store: "#1F8A5B", enseigne: ["#FFF7E6", "#1F6B48"], h: 7.4 },
  { x0: -30.5, x1: -23, nom: "FLEURISTE", mur: "#F4B6C8", store: "#D2477A", enseigne: ["#FFFFFF", "#C2306A"], h: 8.6 },
  { x0: -23, x1: -16, nom: "PRESSING", mur: "#C9B8F0", store: "#6A4FC4", enseigne: ["#FFFFFF", "#5A3FB4"], h: 7.6 },
  { x0: -16, x1: -9, nom: "BOULANGERIE", mur: "#FCE3A0", store: "#C9862B", enseigne: ["#5A3A1A", "#FFE9B0"], h: 8.4 },
  { x0: -9, x1: -2, nom: "PIZZERIA DU COIN", mur: "#F7A58A", store: "#C8352B", enseigne: ["#FFF7E6", "#B3141C"], sous: "PIZZAS À EMPORTER", h: 7.8 },
  { x0: -2, x1: 5, nom: "LIBRAIRIE", mur: "#B8E3F2", store: "#2A86B0", enseigne: ["#FFFFFF", "#1F6B90"], h: 8.8 },
  { x0: 5, x1: 12, nom: "OPTICIEN", mur: "#FFD1A8", store: "#E2742A", enseigne: ["#FFFFFF", "#C25E18"], h: 7.6 },
  { x0: 12, x1: 20, nom: "ÉPICERIE", mur: "#D6EDA6", store: "#5A9A2A", enseigne: ["#FFFFFF", "#3F7A1A"], h: 8.2 },
];
const ZF = -4.25; // façade des boutiques (côté trottoir)

function boutique(L: Liste, b: Bt): void {
  const w = b.x1 - b.x0;
  const xc = (b.x0 + b.x1) / 2;
  const h = b.h;
  // étage (mur plein) et pignon
  bx(L, [xc, (3.4 + h) / 2, ZF - 3], [w - 0.02, h - 3.4, 6], b.mur, "mat");
  bx(L, [xc, h + 0.15, ZF - 2.95], [w + 0.1, 0.3, 6.2], "#F4EFE4", "mat");
  // rez-de-chaussée : piliers, vitrine en retrait de 0,6, porte
  bx(L, [xc, 1.7, ZF - 3.6], [w - 0.02, 3.4, 4.8], "#E8E2D6", "mat");
  bx(L, [b.x0 + 0.3, 1.7, ZF - 0.3], [0.6, 3.4, 0.6], b.mur, "mat");
  bx(L, [b.x1 - 0.3, 1.7, ZF - 0.3], [0.6, 3.4, 0.6], b.mur, "mat");
  bx(L, [xc, 0.25, ZF - 0.55], [w - 1.2, 0.5, 0.3], b.mur, "mat");
  const vx0 = b.x0 + 0.6;
  const vx1 = b.x1 - 2.0;
  bx(L, [(vx0 + vx1) / 2, 1.85, ZF - 1.05], [vx1 - vx0, 2.6, 0.08], "#9FC6DE", "lisse");
  pq(L, [(vx0 + vx1) / 2, 1.85, ZF - 1.0], [vx1 - vx0 - 0.1, 2.5], texVitrine("#5E7E96"), { rug: 0.12, metal: 0.1 });
  for (let x = vx0 + 1.6; x < vx1 - 0.3; x += 1.6) bx(L, [x, 1.85, ZF - 0.97], [0.08, 2.6, 0.06], "#F7F4EC", "lisse");
  bx(L, [(vx0 + vx1) / 2, 3.18, ZF - 0.95], [vx1 - vx0, 0.12, 0.2], "#F7F4EC", "lisse");
  // porte
  bx(L, [b.x1 - 1.3, 1.25, ZF - 1.0], [1.1, 2.5, 0.1], "#6B4A2F", "lisse");
  bx(L, [b.x1 - 1.3, 1.6, ZF - 0.94], [0.8, 1.3, 0.04], "#9FC6DE", "lisse");
  bx(L, [b.x1 - 0.9, 1.2, ZF - 0.9], [0.06, 0.25, 0.06], "#D8C070", "metal");
  // enseigne (caisson en saillie de 0,35)
  bx(L, [xc, 3.62, ZF + 0.12], [w - 1.0, 0.82, 0.3], b.enseigne[0], "lisse");
  pq(L, [xc, 3.62, ZF + 0.285], [w - 1.15, 0.7], texEnseigne(b.nom, b.enseigne[0], b.enseigne[1], b.sous), { rug: 0.5 });
  // store rayé, incliné
  const n = Math.max(6, Math.round((w - 1.4) / 0.5));
  const lw = (w - 1.4) / n;
  for (let i = 0; i < n; i++) bx(L, [b.x0 + 0.7 + lw * (i + 0.5), 2.95, ZF + 0.85], [lw + 0.002, 0.06, 1.75], i % 2 ? "#FFFFFF" : b.store, "mat", [0.42, 0, 0]);
  for (let i = 0; i < n; i++) bx(L, [b.x0 + 0.7 + lw * (i + 0.5), 2.45, ZF + 1.62], [lw + 0.002, 0.3, 0.05], i % 2 ? "#FFFFFF" : b.store, "mat");
  // fenêtres des étages, volets
  for (const y of [4.95, 6.7]) {
    if (y + 0.9 > h) continue;
    for (const fx of [xc - w * 0.24, xc + w * 0.24]) {
      bx(L, [fx, y, ZF + 0.05], [1.2, 1.3, 0.1], "#F7F4EC", "lisse");
      bx(L, [fx, y, ZF + 0.08], [1.0, 1.1, 0.08], "#6E93B0", "lisse");
      bx(L, [fx, y, ZF + 0.13], [0.06, 1.1, 0.04], "#F7F4EC", "lisse");
      bx(L, [fx - 0.85, y, ZF + 0.1], [0.45, 1.3, 0.08], b.store, "mat");
      bx(L, [fx + 0.85, y, ZF + 0.1], [0.45, 1.3, 0.08], b.store, "mat");
      bx(L, [fx, y - 0.72, ZF + 0.18], [1.4, 0.1, 0.3], "#F7F4EC", "lisse");
    }
  }
}
/** Immeubles d'en face (au-delà de la route) : façades simples, fenêtres. */
function enFace(L: Liste): void {
  const COUL = ["#F2C6A0", "#BFD9F2", "#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF", "#F7D9B8", "#B8E0DA"];
  let x = XMIN;
  let i = 0;
  while (x < XMAX) {
    const w = 6 + (i % 3);
    const h = 8 + ((i * 7) % 5);
    const c = COUL[i % COUL.length];
    const xc = x + w / 2;
    bx(L, [xc, h / 2, 19.5], [w - 0.05, h, 6], c, "mat");
    bx(L, [xc, h + 0.12, 19.45], [w + 0.1, 0.24, 6.2], "#F4EFE4", "mat");
    bx(L, [xc, 1.6, 16.45], [w - 1.2, 2.6, 0.1], "#7FA4BE", "lisse");
    for (const y of [4.6, 6.6, 8.6]) {
      if (y + 0.8 > h) continue;
      for (const fx of [xc - w * 0.25, xc + w * 0.25]) {
        bx(L, [fx, y, 16.45], [1.1, 1.2, 0.1], "#F7F4EC", "lisse");
        bx(L, [fx, y, 16.42], [0.9, 1.0, 0.1], "#5F84A2", "lisse");
      }
    }
    x += w;
    i++;
  }
}
function arbre(L: Liste, x: number, z: number, h = 1): void {
  bx(L, [x, 0.02, z], [1.1, 0.04, 1.1], "#6B5A44", "mat");
  bx(L, [x, 1.5 * h, z], [0.32, 3.0 * h, 0.32], "#7A5638", "mat");
  bx(L, [x, 3.6 * h, z], [2.2, 1.4, 2.2], "#4E9A3C", "mat");
  bx(L, [x + 0.2, 4.7 * h, z - 0.1], [1.6, 1.1, 1.6], "#5DB04A", "mat");
  bx(L, [x - 0.1, 5.5 * h, z + 0.1], [0.9, 0.7, 0.9], "#6CC257", "mat");
  bx(L, [x - 0.85, 3.3 * h, z + 0.6], [0.9, 0.8, 0.9], "#56A443", "mat");
}
function lampadaire(L: Liste, x: number, z: number): void {
  bx(L, [x, 0.1, z], [0.36, 0.2, 0.36], "#2F3A45", "lisse");
  bx(L, [x, 2.5, z], [0.14, 5.0, 0.14], "#2F3A45", "metal");
  bx(L, [x, 5.0, z + 0.5], [0.1, 0.1, 1.1], "#2F3A45", "metal");
  bx(L, [x, 4.85, z + 1.0], [0.5, 0.22, 0.5], "#2F3A45", "lisse");
  bx(L, [x, 4.72, z + 1.0], [0.36, 0.06, 0.36], "#FFF6DC", "lisse");
}
function poubelleFixe(L: Liste, x: number, z: number): void {
  bx(L, [x, 0.45, z], [0.55, 0.9, 0.55], "#3E7A4A", "lisse");
  bx(L, [x, 0.93, z], [0.62, 0.08, 0.62], "#2F5E38", "lisse");
}
/** Le banc de la placette (long axe selon z : le livreur le saute). */
function banc1(L: Liste): void {
  const [x, , z] = BANC1.p;
  const l = BANC1.long;
  for (const dz of [-l / 2 + 0.25, l / 2 - 0.25]) {
    bx(L, [x, 0.3, z + dz], [0.56, 0.6, 0.12], "#3A3F47", "metal");
  }
  for (let i = 0; i < 3; i++) bx(L, [x - 0.18 + i * 0.18, 0.63, z], [0.15, 0.07, l], "#B5793F", "lisse");
}
/** Le banc du bout de la rue (dossier contre la façade du café). */
function banc2(L: Liste): void {
  const [x, , z] = BANC2.p;
  for (const dx of [-1.0, 1.0]) {
    bx(L, [x + dx, 0.3, z + 0.05], [0.12, 0.6, 0.56], "#3A3F47", "metal");
    bx(L, [x + dx, 0.95, z - 0.25], [0.12, 0.7, 0.1], "#3A3F47", "metal");
  }
  for (let i = 0; i < 3; i++) bx(L, [x, 0.63, z - 0.18 + i * 0.18], [2.4, 0.07, 0.15], "#B5793F", "lisse");
  for (let i = 0; i < 2; i++) bx(L, [x, 0.95 + i * 0.25, z - 0.3], [2.4, 0.16, 0.06], "#B5793F", "lisse", [-0.12, 0, 0]);
}
/** La voiture de police municipale, cubique (blanche, bande bleue, gyrophare). */
export const VOITURE: V3 = [7.2, -0.22, 6.4];
function voiture(L: Liste): void {
  const M = tr(null, VOITURE, [0, 0, 0]);
  bx(L, [0, 0.68, 0], [4.4, 0.8, 1.95], "#F7F7F4", "lisse", undefined, M);
  bx(L, [0.25, 1.42, 0], [2.5, 0.72, 1.75], "#F7F7F4", "lisse", undefined, M);
  bx(L, [0.25, 1.45, 0], [2.3, 0.56, 1.8], "#27303C", "lisse", undefined, M);
  bx(L, [-1.25, 1.42, 0], [0.5, 0.56, 1.7], "#27303C", "lisse", [0, 0, -0.5], M);
  bx(L, [1.75, 1.42, 0], [0.5, 0.56, 1.7], "#27303C", "lisse", [0, 0, 0.5], M);
  for (const s of [1, -1]) {
    pq(L, [0, 0.66, s * 0.985], [4.2, 1.05], texPortiere(), { M, r: [0, s > 0 ? 0 : PI, 0], rug: 0.35 });
  }
  bx(L, [0, 0.35, 0], [4.5, 0.14, 2.0], "#1F2E55", "lisse", undefined, M);
  for (const [dx, dz] of [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]] as Array<[number, number]>) {
    bx(L, [dx, 0.38, dz * 0.88], [0.78, 0.76, 0.32], "#1A1A1E", "mat", undefined, M);
    bx(L, [dx, 0.38, dz * 1.05], [0.42, 0.42, 0.04], "#B8BEC6", "metal", undefined, M);
  }
  bx(L, [-2.22, 0.75, 0.6], [0.06, 0.22, 0.4], "#FFF8D8", "lisse", undefined, M);
  bx(L, [-2.22, 0.75, -0.6], [0.06, 0.22, 0.4], "#FFF8D8", "lisse", undefined, M);
  bx(L, [2.22, 0.75, 0.6], [0.06, 0.2, 0.36], "#C8202A", "lisse", undefined, M);
  bx(L, [2.22, 0.75, -0.6], [0.06, 0.2, 0.36], "#C8202A", "lisse", undefined, M);
  bx(L, [0.25, 1.85, 0], [1.1, 0.1, 0.5], "#30323A", "lisse", undefined, M);
}
function rue(): Liste {
  const L = liste();
  const xc = (XMIN + XMAX) / 2;
  const W = XMAX - XMIN;
  // trottoir : dalles de 2 × 2 avec de vrais joints (le socle sombre se voit entre elles)
  bx(L, [xc, -0.2, -0.05], [W, 0.3, 8.6], "#8F8A80", "mat");
  for (let x = XMIN; x < XMAX; x += 2)
    for (let z = -4.2; z < 4.0; z += 2) {
      const i = Math.round((x - XMIN) / 2) + Math.round((z + 4.2) / 2);
      bx(L, [x + 1, -0.06, z + 1], [1.94, 0.12, 1.94], i % 2 ? "#DCD6CB" : "#D3CDC1", "mat");
    }
  // bordure de granit, caniveau
  bx(L, [xc, -0.15, 4.12], [W, 0.32, 0.26], "#BDB8AE", "lisse");
  bx(L, [xc, -0.215, 4.45], [W, 0.02, 0.4], "#6A6E76", "mat");
  // route, ligne médiane, passage piéton
  bx(L, [xc, -0.37, 8.3], [W, 0.3, 8.1], "#41454D", "mat");
  for (let x = XMIN + 1; x < XMAX; x += 4) bx(L, [x, -0.212, 8.3], [2.0, 0.02, 0.18], "#F2F2EE", "mat");
  for (let i = 0; i < 5; i++) bx(L, [7.0 + i * 0.95, -0.21, 8.3], [0.5, 0.025, 7.4], "#F7F7F2", "mat");
  // trottoir d'en face
  bx(L, [xc, -0.15, 14.3], [W, 0.3, 3.9], "#D3CDC1", "mat");
  bx(L, [xc, -0.15, 12.4], [W, 0.32, 0.26], "#BDB8AE", "lisse");
  enFace(L);
  for (const b of BOUTIQUES) boutique(L, b);
  // arbres, lampadaires, poubelles, potelets, bancs
  for (const [x, z] of [[-36, 3.2], [-20.5, 3.25], [-15, 3.25], [6.2, 3.3], [13.5, 3.25], [2.9, -2.6], [-27, -3.0]] as Array<[number, number]>) arbre(L, x, z);
  for (const x of [-40, -24, -6.9, 9.6]) lampadaire(L, x, 3.55);
  poubelleFixe(L, -5.0, 3.55);
  poubelleFixe(L, 8.6, 3.55);
  poubelleFixe(L, -33.4, -3.2);
  for (const x of [5.6, 11.6]) bx(L, [x, 0.45, 3.85], [0.16, 0.9, 0.16], "#2F3A45", "lisse");
  banc1(L);
  banc2(L);
  voiture(L);
  radarFixe(L);
  // le ciel : grand panneau peint très loin derrière la rue (de chaque côté)
  pq(L, [xc, 30, -60], [260, 90], texCiel(), { brut: 1.0 });
  pq(L, [xc, 30, 70], [260, 90], texCiel(), { brut: 1.0, r: [0, PI, 0] });
  pq(L, [XMIN - 60, 30, 5], [200, 90], texCiel(), { brut: 1.0, r: [0, PI / 2, 0] });
  pq(L, [XMAX + 60, 30, 5], [200, 90], texCiel(), { brut: 1.0, r: [0, -PI / 2, 0] });
  return L;
}
let memo: Liste | undefined;
/** Décor fixe (calculé une fois). */
export function decor(): Liste {
  return (memo ??= rue());
}

// ================================================================== Accessoires animés
const P0 = new THREE.Vector3();
const P1 = new THREE.Vector3();
const Q0 = new THREE.Quaternion();
const Q1 = new THREE.Quaternion();
const S0 = new THREE.Vector3();
const S1 = new THREE.Vector3();
const QS = new THREE.Quaternion();
const AXE = new THREE.Vector3(0, 1, 0);
/** Interpolation de deux repères (position en arc de hauteur `arc`, rotation sphérique, vrille `vrille` tours). */
function melM(a: M4, b: M4, k: number, arc = 0, vrille = 0): M4 {
  a.decompose(P0, Q0, S0);
  b.decompose(P1, Q1, S1);
  const u = borne(k);
  const p = P0.clone().lerp(P1, u);
  p.y += arc * Math.sin(PI * u);
  const q = Q0.clone().slerp(Q1, u);
  if (vrille) q.multiply(QS.setFromAxisAngle(AXE, vrille * 2 * PI * (1 - u)));
  return new THREE.Matrix4().compose(p, q, S0.clone().lerp(S1, u));
}
const echelleTicket = (M: M4): M4 => M.clone().multiply(new THREE.Matrix4().makeScale(TICKET_L, TICKET_H, 1));
/** Le ticket sort de la fente (k : 0 rentré → 1 pendu sous le boîtier). */
function sortie(k: number): M4 {
  const f = BOITE.fente;
  return echelleTicket(tr(radarM(), [f[0], f[1] + TICKET_H / 2 - TICKET_H * borne(k) - 0.005, f[2]]));
}
/** Ticket tenu à la main (repère de la main). */
const enMain = (a: Act, cote: "g" | "d"): M4 => echelleTicket(tr(repereMain(a.p, a.ry, a.pose, cote, 1, a.rx ?? 0), [0, -0.18, 0.12], [-0.25, 0, 0]));
/** Ticket n° 7 collé sur l'écran-visage du radar. */
const surRadar = (): M4 => echelleTicket(tr(radarM(), [BOITE.ecran[0], BOITE.ecran[1] - 0.06, BOITE.face + 0.035], [0, 0, -0.08]));
/** Ticket arraché qui flotte au-dessus du livreur (S5) puis file vers le policier. */
function enLAir(n: number, T: number, e: DonneesR["e"], base: V3): M4 {
  const t0 = arrachage(e, n);
  const u = Math.max(0, T - t0);
  const a = alea(n * 7.3);
  const pousse = k01(T, e.gardez - 0.05, e.gardez + 0.7) * 1.6;
  const p: V3 = [base[0] + (a - 0.5) * 2.2 + 0.25 * Math.sin(u * 2.3 + n) + pousse, Math.max(0.3, 3.6 + a * 0.8 - 0.32 * u + 0.12 * Math.sin(u * 3.1 + n)), base[2] + (alea(n * 3.1) - 0.5) * 1.4 + 0.2 * Math.cos(u * 2.7 + n)];
  return echelleTicket(tr(null, p, [0.6 * Math.sin(u * 2.1 + n), u * 1.3 + n, 0.5 * Math.sin(u * 2.9 + n * 2)]));
}

/** Tickets en mouvement (crachés, tenus, claqués, arrachés, revenus), boulette, n° 7 sur le radar. */
function ticketsLibres(L: Liste, d: DonneesR, T: number, liv: Act, pol: Act): void {
  const e = d.e;
  const push = (M: M4, n: number) => L.p.push({ m: M, tex: texTicket(n), rug: 0.75 });
  // n° 1 à 4 : crachés par la fente ; n° 5 : écrit dans le carnet
  const routines: Array<{ n: number; spit: number | null; souche: number; colle: number }> = [
    { n: 1, spit: e.spit1, souche: e.souche1, colle: e.colle1 },
    { n: 2, spit: e.spit2, souche: e.souche2, colle: e.colle2 },
    { n: 3, spit: e.spit3, souche: e.souche3, colle: e.colle3 },
    { n: 4, spit: e.spit4, souche: e.souche4, colle: e.colle4 },
    { n: 5, spit: null, souche: e.souche5, colle: e.colle5 },
  ];
  for (const r of routines) {
    if (T >= r.colle) continue;
    const cible = repereTicket(liv, PLACE[r.n]);
    if (r.spit !== null) {
      if (T < r.spit) continue;
      if (T < r.spit + 0.3) push(sortie((T - r.spit) / 0.3), r.n);
      else if (T < r.spit + 0.7) push(melM(sortie(1), enMain(pol, "g"), lisse((T - r.spit - 0.3) / 0.4), 0.7, 1.5), r.n);
      else if (T < r.souche) push(enMain(pol, "g"), r.n);
      else if (T < r.colle - 0.12) push(enMain(pol, "d"), r.n);
      else push(melM(enMain(pol, "d"), cible, (T - (r.colle - 0.12)) / 0.12), r.n);
    } else {
      if (T < r.souche - 0.6) continue;
      if (T < r.souche) push(enMain(pol, "g"), r.n);
      else if (T < r.colle - 0.12) push(enMain(pol, "d"), r.n);
      else push(melM(enMain(pol, "d"), cible, (T - (r.colle - 0.12)) / 0.12), r.n);
    }
  }
  // S5–S6 : arrachés, en l'air, puis ils reviennent se coller sur le livreur qui court
  const base: V3 = [-1.3, 0, 1.6];
  for (let n = 1; n <= 5; n++) {
    const ta = arrachage(e, n);
    const [r0, r1] = retourTicket(e, n);
    if (T < ta || T >= r1) continue;
    const cible = repereTicket(liv, PLACE[n]);
    if (T < ta + 0.3) push(melM(cible, enLAir(n, ta + 0.3, e, base), (T - ta) / 0.3, 0.3, 1), n);
    else if (T < r0) push(enLAir(n, T, e, base), n);
    else push(melM(enLAir(n, r0, e, base), cible, lisse((T - r0) / (r1 - r0)), 0.6, 2), n);
  }
  // n° 6 : imprimé lentement, il pend ; arraché, froissé en boulette, jeté
  if (T >= e.agent && T < e.ahNon + 0.2) push(sortie((T - e.agent) / 1.3), 6);
  else if (T >= e.ahNon + 0.2 && T < e.toi + 0.25) push(enMain(pol, "d"), 6);
  if (T >= e.toi + 0.25) {
    // boulette
    let p: V3;
    const main = repereMain(pol.p, pol.ry, pol.pose, "d", 1, pol.rx ?? 0);
    const mp: V3 = [main.elements[12], main.elements[13], main.elements[14]];
    const tj = e.pas7 + 0.05;
    if (T < tj) p = mp;
    else {
      const u = Math.min(1, (T - tj) / 0.7);
      const dest: V3 = [pol.p[0] - 2.6, 0.12, pol.p[2] + 1.6];
      p = [mel(mp[0], dest[0], u), Math.max(0.12, mel(mp[1], dest[1], u) + 1.2 * Math.sin(PI * u) * (1 - u * 0.3)), mel(mp[2], dest[2], u)];
      if (u >= 1) p = [dest[0] + 0.3 * k01(T, tj + 0.7, tj + 1.2), 0.12, dest[2]];
    }
    const s = 0.2 * Math.min(1, 0.4 + (T - e.toi - 0.25) * 3);
    bx(L, p, [s, s * 0.9, s], "#FFE14A", "mat", [T * 3, T * 2, 0.4]);
    bx(L, [p[0] + 0.04, p[1] + 0.03, p[2]], [s * 0.7, s * 0.7, s * 1.05], "#F2C81E", "mat", [T * 2, 0.6, T]);
  }
  // n° 7 : écrit, arraché du carnet, collé sur l'écran du radar
  if (T >= e.contrav7 - 0.1 && T < e.souche7) push(enMain(pol, "g"), 7);
  else if (T >= e.souche7 && T < e.colle7 - 0.1) push(enMain(pol, "d"), 7);
  else if (T >= e.colle7 - 0.1 && T < e.colle7) push(melM(enMain(pol, "d"), surRadar(), (T - (e.colle7 - 0.1)) / 0.1), 7);
  else if (T >= e.colle7) {
    const M = surRadar();
    const pop = 1 + 0.4 * Math.max(0, Math.exp(-(T - e.colle7) / 0.09) * Math.cos((T - e.colle7) * 22));
    push(M.clone().multiply(new THREE.Matrix4().makeScale(pop, pop, 1)), 7);
  }
  // n° 8 : craché au flash, il file droit sur la casquette du policier
  if (T >= e.flash6 + 0.05 && T < e.spit8) push(sortie((T - e.flash6 - 0.05) / Math.max(0.1, e.spit8 - e.flash6 - 0.05)), 8);
  else if (T >= e.spit8 && T < e.spit8 + 0.33) push(melM(sortie(1), repereTicket(pol, PLACE[8]), (T - e.spit8) / 0.33, 0.15, 1), 8);
}

/** Toutes les parties animées : radar (afficheur, écran, flash), tickets, pigeons, escargot, poubelle, boîte à pizza, poussière, gyrophare, feuille. */
export function accessoires(d: DonneesR, T: number, acts: Act[]): Liste {
  const L = liste();
  const e = d.e;
  const liv = acts[0];
  const pol = acts[1];
  const M = radarM();
  const st = radar(d, T);
  // ---- afficheur, écran-visage, flash
  pq(L, [BOITE.afficheur[0], BOITE.afficheur[1], BOITE.afficheur[2] + 0.015], [1.06, 0.26], texAfficheur(st.vitesse, st.pulse), { M, lum: 2.2 + 1.6 * st.pulse });
  pq(L, [BOITE.ecran[0], BOITE.ecran[1], BOITE.ecran[2] + 0.015], [0.48, 0.36], texEcranRadar(st.face, st.ouv), { M, lum: 1.6 });
  const fl = st.flash;
  const f = BOITE.flash;
  bx(L, [f[0], f[1], f[2] + 0.1], [0.92, 0.15, 0.04], fl > 0.02 ? "#FFFFFF" : "#DCE6EE", fl > 0.02 ? "lum" : "lisse", undefined, M, 1 + 7 * fl);
  // le voyant rouge qui clignote (radar en service)
  const voyant = Math.sin(T * 6) > 0.3;
  bx(L, [0.55, 3.07, BOITE.face + 0.02], [0.07, 0.07, 0.03], voyant ? "#FF3030" : "#5A1010", voyant ? "lum" : "lisse", undefined, M, 2.5);
  // ---- tickets
  ticketsLibres(L, d, T, liv, pol);
  // ---- pigeons, escargot, feuille
  const tl = centreTete(liv.p, liv.ry, liv.pose, 1, liv.rx ?? 0);
  for (const g of pigeons(d, T, { livreur: tl })) pigeon(L, g);
  const es = posEscargot(d, T);
  if (es) escargot(L, es.p, es.ry, es.fache, T);
  const fe = feuille(d, T);
  if (fe) bx(L, fe.p, [0.5, 0.03, 0.32], "#E8902A", "mat", fe.r);
  // ---- la poubelle renversée par le livreur (couvercle qui vole, papiers)
  {
    const u = T - e.kick;
    const k = lisse(u / 0.4);
    const Pm = tr(null, [POUBELLE[0] - 1.1 * k, 0, POUBELLE[2] + 0.2 * k], [0, 0, (PI / 2) * k * (u > 0 ? 1 : 0)]);
    const Mp = u > 0 ? Pm : tr(null, POUBELLE, [0, 0, 0]);
    bx(L, [0, 0.45, 0], [0.55, 0.9, 0.55], "#3E7A4A", "lisse", undefined, Mp);
    if (u < 0) bx(L, [0, 0.93, 0], [0.62, 0.08, 0.62], "#2F5E38", "lisse", undefined, Mp);
    else {
      const v = Math.min(u, 1.0);
      const lp: V3 = [POUBELLE[0] - 1.5 - 2.2 * v, Math.max(0.05, 0.95 + 3.2 * v - 4.9 * v * v), POUBELLE[2] + 0.6 * v];
      bx(L, lp, [0.62, 0.08, 0.62], "#2F5E38", "lisse", [u * 9, u * 4, u * 7]);
      for (let i = 0; i < 7; i++) {
        const w = Math.min(u, 0.8);
        const a = alea(i * 4.1);
        bx(L, [POUBELLE[0] - 1.3 - a * 1.6 * (w / 0.8), Math.max(0.03, 0.25 + 1.1 * w * (1 - w / 0.8)), POUBELLE[2] - 0.4 + alea(i * 2.3) * 0.9], [0.22, 0.04, 0.16], i % 2 ? "#F4F4EE" : "#D9CFB8", "mat", [a * 3, i, a]);
      }
    }
  }
  // ---- la boîte à pizza hors de la main : posée au sol pendant le craquage, en vol à la poubelle, ouverte sur les genoux à la fin
  if (liv.tient === "pizza" && !liv.boiteMain) {
    if (T < e.depart) {
      const k = k01(T, e.stop, e.stop + 0.3);
      boitePizza(L, tr(null, [liv.p[0] + 0.55, mel(1.2, 0.06, k), liv.p[2] + 0.55], [0, 0.3 + k * 0.4, 0]));
    } else {
      const u = (T - e.kick) / 0.85;
      const h = repereMain(liv.p, liv.ry, liv.pose, "d");
      const hp: V3 = [h.elements[12], h.elements[13], h.elements[14]];
      const p0: V3 = [POUBELLE[0] + 0.3, 1.3, POUBELLE[2]];
      boitePizza(L, tr(null, [mel(p0[0], hp[0], u), mel(p0[1], hp[1], u) + 2.0 * Math.sin(PI * borne(u)), mel(p0[2], hp[2], u)], [u * 9, u * 3, u * 5]));
    }
  }
  if (liv.tient === "pizzaOuverte") {
    const B: M4 = tr(null, [liv.p[0], 0.62 + 0.23 + 0.32, liv.p[2] + 0.55], [0, 0, 0]);
    bx(L, [0, 0, 0], [0.66, 0.08, 0.62], "#E9D3A8", "mat", undefined, B);
    bx(L, [0, 0.33, -0.33], [0.66, 0.62, 0.04], "#E9D3A8", "mat", [-0.25, 0, 0], B);
    bx(L, [0, 0.055, 0], [0.56, 0.04, 0.52], "#F2C14E", "mat", undefined, B);
    bx(L, [0.16, 0.055, 0.14], [0.24, 0.045, 0.24], "#E9D3A8", "mat", undefined, B);
    for (let i = 0; i < 5; i++) bx(L, [-0.2 + alea(i * 3) * 0.3, 0.08, -0.2 + alea(i * 5) * 0.3], [0.07, 0.03, 0.07], "#C8352B", "mat", undefined, B);
  }
  // ---- poussière du dérapage
  if (T >= e.flash5 && T < e.finStop + 1.2) {
    for (let i = 0; i < 12; i++) {
      const tb = e.flash5 + i * 0.05;
      const age = T - tb;
      if (age < 0 || age > 0.9) continue;
      const xb = mel(e.xFlash, e.xFlash - 0.85, borne((tb - e.flash5) / (e.finStop - e.flash5)));
      const s = 0.15 + 0.55 * age * (1 - age / 1.1);
      bx(L, [xb - 0.15 - age * 0.4 + 0.2 * alea(i), 0.1 + age * 0.55, 2.45 + (alea(i * 3) - 0.5) * 0.8], [s, s, s], i % 2 ? "#D9CDB4" : "#E6DCC6", "mat", [i, age * 2, i * 0.5]);
    }
  }
  // ---- gyrophare de la voiture (pendant la poursuite et après)
  {
    const actif = T >= e.depart2 - 0.3;
    const ph = Math.sin(T * 13) > 0;
    const G = tr(null, VOITURE);
    bx(L, [-0.05, 1.98, 0], [0.48, 0.18, 0.42], actif && ph ? "#3A7BFF" : "#1F3570", actif && ph ? "lum" : "lisse", undefined, G, 4);
    bx(L, [0.55, 1.98, 0], [0.48, 0.18, 0.42], actif && !ph ? "#FF3A3A" : "#6A1A1A", actif && !ph ? "lum" : "lisse", undefined, G, 4);
  }
  return L;
}
export { RX };
export type { Fam };
