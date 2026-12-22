/**
 * « Commentateurs sportifs » (humour, lot 33 C) — le décor de DIRECT-LES-BAINS (mémorisé par lieu : la rue-stade et ses façades pastel, la
 * chaussée en pelouse rayée, les mâts de projecteurs, l'abribus, le jardin de Clémence, le grand escalier et ses tribunes ; la chambre, la
 * cuisine, les toilettes) et les accessoires animés (table EN DIRECT, triporteur, bus, tartine, poubelle, papier, gouttes, confettis,
 * chien, murs qui s'effacent côté caméra, habillage de retransmission collé à la caméra). Voir monde.ts pour le plan.
 * Rien d'emprunté : aucun logo, aucune marque, aucune interface de jeu ; textes inventés.
 */
import {
  ABRI, BAC, BUISSON, BUS, CABINE, CHAMBRE, CHUTE, COUSSIN, CUISINE, ESC, ESC_Y, EST, FRIGO, GUERIDON, LIT, MAISONS_N, MAISONS_S, MATS, MURET, NORD, OUEST, PORTE, POUBELLE, ROUTE, SUD, TOILETTES, TRIBUNES, VOIE_BUS, dans, type Maison, type Piece,
} from "./monde";
import { acteur, busX, chien, chute9, confettis, couvercle, gouttes, incrustations, papier, portesBus, poste, rejoue, sceneA, surTete, tartine, type DonneesE } from "./histoire";
import { bx, liste, pq, repereEcran, type Liste } from "./objets";
import { chienB, microB, papierB, tableB, tartineB } from "./persos";
import { PI, alea, borne, k01, sursaut, tr, type M4, type V3 } from "./poses";
import { RATIO_BUG, RATIO_RALENTI, RATIO_SCORE, texBug, texCraie, texDamier, texPanneau, texParquet, texPaves, texPelouse, texRalenti, texScore } from "./toile";

type Tex = ReturnType<typeof texPaves>;
const FLEURS = ["#FF3A6A", "#FFE14A", "#FF8AD0", "#7A5AE8", "#FF7A2A", "#FFFFFF"];
const VERTS = ["#2F9A46", "#3DB356", "#57C968", "#278A3E"];
function sol(L: Liste, x0: number, x1: number, z0: number, z1: number, tex: Tex, y = 0, rug = 0.9): void {
  pq(L, [(x0 + x1) / 2, y, (z0 + z1) / 2], [x1 - x0, z1 - z0], tex, { r: [-PI / 2, 0, 0], rug });
}
/** Panneau texte (face vers +z local) avec son dos. */
function panneau(L: Liste, texte: string, p: V3, l: number, ratio: number, fond: string, encre: string, ry = 0, M: M4 | null = null): void {
  const G = tr(M, p, [0, ry, 0]);
  bx(L, [0, 0, -0.05], [l + 0.08, l / ratio + 0.08, 0.08], fond, "lisse", undefined, G);
  pq(L, [0, 0, 0.02], [l, l / ratio], texPanneau(texte, fond, encre, ratio), { M: G, rug: 0.6 });
}

// ================================================================== LA RUE
function maison(L: Liste, m: Maison, sud: boolean): void {
  const l = m.x1 - m.x0;
  const M = tr(null, sud ? [m.x1, 0, SUD] : [m.x0, 0, NORD], [0, sud ? PI : 0, 0]);
  const prof = 8;
  bx(L, [l / 2, m.h / 2, -prof / 2], [l, m.h, prof], m.c, "mat", undefined, M);
  bx(L, [l / 2, m.h + 0.15, -prof / 2], [l + 0.4, 0.3, prof + 0.4], "#FFFFFF", "mat", undefined, M);
  bx(L, [l / 2, m.h + 0.9, -prof / 2 - 0.5], [l + 0.2, 1.2, prof - 1.6], "#E8703A", "mat", undefined, M);
  bx(L, [l * 0.72, m.h + 2.0, -prof / 2], [0.8, 1.4, 0.8], "#C85A3A", "mat", undefined, M);
  bx(L, [l / 2, 0.35, 0.06], [l, 0.7, 0.12], "#F4ECE0", "mat", undefined, M);
  const n = Math.max(1, Math.floor(l / 3.0));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((m.h - 1.5) / 3.0));
  const vol = ["#FFFFFF", "#2E7AE8", "#FF8A3A", "#FF7AB8", "#4AC05A"][Math.floor(alea(l + m.h) * 5)];
  const xPorte = sud ? m.x1 - m.porte : m.porte - m.x0;
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pas;
      const y = 2.1 + e * 3.0;
      if (e === 0 && (m.sansRdc || Math.abs(x - xPorte) < 1.7)) continue;
      // fenêtre grande ouverte sur une pièce chaude ; volets ; appui
      bx(L, [x, y, 0.06], [1.7, 1.9, 0.12], "#FFFFFF", "lisse", undefined, M);
      bx(L, [x, y, 0.1], [1.4, 1.6, 0.1], "#5A3A4A", "mat", undefined, M);
      for (const s of [1, -1]) bx(L, [x + s * 1.12, y, 0.12], [0.5, 1.8, 0.1], vol, "mat", undefined, M);
      bx(L, [x, y - 0.95, 0.4], [1.9, 0.14, 0.8], "#FFFFFF", "lisse", undefined, M);
      if (e > 0) for (let k = 0; k < 4; k++) bx(L, [x - 0.66 + k * 0.44, y - 0.8, 0.72], [0.3, 0.26, 0.24], FLEURS[(k + i) % 4], "mat", undefined, M);
    }
  if (!m.sansRdc) {
    bx(L, [xPorte, PORTE.h / 2 + 0.1, 0.08], [PORTE.l + 0.5, PORTE.h + 0.4, 0.16], "#FFFFFF", "lisse", undefined, M);
    bx(L, [xPorte, PORTE.h / 2, 0.14], [PORTE.l, PORTE.h, 0.14], m.pc, "lisse", undefined, M);
    bx(L, [xPorte + 0.6, 1.4, 0.26], [0.14, 0.14, 0.14], "#FFD23A", "metal", undefined, M);
    bx(L, [xPorte, 0.09, 0.6], [2.4, 0.18, 0.9], "#F4ECE0", "mat", undefined, M);
  }
}
function fanions(L: Liste, x0: number, z0: number, x1: number, z1: number, y: number, n: number, k0 = 0): void {
  const C = ["#FF3B30", "#FFD60A", "#0A84FF", "#34C759", "#FF6FB5"];
  const ry = -Math.atan2(z1 - z0, x1 - x0);
  const l = Math.hypot(x1 - x0, z1 - z0);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const yy = y - 1.0 * 4 * u * (1 - u);
    const p: V3 = [x0 + (x1 - x0) * u, yy, z0 + (z1 - z0) * u];
    bx(L, p, [l / n + 0.05, 0.05, 0.05], "#FFFFFF", "mat", [0, ry, 0]);
    bx(L, [p[0], yy - 0.26, p[2]], [0.44, 0.44, 0.04], C[(i + k0) % 5], "mat", [0, ry, PI / 4]);
  }
}
function buissonB(L: Liste, c: V3, l: number, h: number, p: number, n: number, g: number): void {
  for (let i = 0; i < n; i++) {
    const a = alea(i * 3 + g);
    const b = alea(i * 5 + g + 7);
    const s = 0.62 + 0.4 * alea(i + g * 2);
    bx(L, [c[0] + (a - 0.5) * l, 0.2 + b * h, c[2] + (alea(i * 7 + g) - 0.5) * p], [s, s, s], VERTS[i % 4], "mat", [a * 2, b * 3, a]);
    if (i % 5 === 0) bx(L, [c[0] + (a - 0.5) * l, 0.5 + b * h, c[2] + p / 2 + 0.25], [0.18, 0.18, 0.18], FLEURS[i % 6], "mat", [a, b, 0]);
  }
}
function arbre(L: Liste, x: number, z: number, g: number): void {
  bx(L, [x, 1.4, z], [0.5, 2.8, 0.5], "#A8683A", "mat");
  for (let i = 0; i < 9; i++) bx(L, [x + (alea(i + g) - 0.5) * 2.2, 3.6 + alea(i * 2 + g) * 1.8, z + (alea(i * 3 + g) - 0.5) * 2.2], [1.5, 1.3, 1.5], VERTS[i % 4], "mat", [alea(i), i, 0]);
}
function rue(): Liste {
  const L = liste();
  // trottoirs pavés, chaussée-PELOUSE rayée, lignes blanches de terrain
  sol(L, OUEST - 6, EST + 6, NORD - 1, ROUTE.z0, texPaves(26, 4.5));
  sol(L, OUEST - 6, EST + 6, ROUTE.z1, SUD + 1, texPaves(26, 2.5));
  sol(L, OUEST - 6, EST + 6, ROUTE.z0, ROUTE.z1, texPelouse(20, 1), -0.02);
  for (const z of [ROUTE.z0 + 0.1, ROUTE.z1 - 0.1]) bx(L, [0, 0.03, z], [EST - OUEST + 12, 0.16, 0.3], "#FFFFFF", "mat");
  const zc = (ROUTE.z0 + ROUTE.z1) / 2;
  for (const x of [-30, -15, 0, 15, 30]) bx(L, [x, 0.0, zc], [0.24, 0.08, ROUTE.z1 - ROUTE.z0], "#FFFFFF", "mat");
  // rond central (segments)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI;
    bx(L, [Math.cos(a) * 2.3, 0.0, zc + Math.sin(a) * 2.3], [0.2, 0.08, 0.64], "#FFFFFF", "mat", [0, -a, 0]);
  }
  for (const m of MAISONS_N) maison(L, m, false);
  for (const m of MAISONS_S) maison(L, m, true);
  // bouts de rue : deux grands pignons
  for (const s of [-1, 1]) {
    const x = s > 0 ? EST + 1 : OUEST - 1;
    bx(L, [x + s * 3, 5, 1.5], [6, 10, 34], s > 0 ? "#FFC8D8" : "#BFE8FF", "mat");
    bx(L, [x + s * 3, 10.4, 1.5], [6.6, 0.8, 34.6], "#E8703A", "mat");
    for (let i = 0; i < 5; i++) for (const y of [2.4, 6]) bx(L, [x - s * 0.02, y, -10 + i * 5.6], [0.2, 1.7, 1.4], "#FFFFFF", "lisse");
  }
  // guirlandes de fanions au-dessus de la rue, mâts de projecteurs
  [-40, -22, -12, 1, 11, 26, 38].forEach((x, i) => fanions(L, x, NORD + 0.4, x + (i % 2 ? 4 : -4), SUD - 0.4, 9.4, 26, i));
  for (const [x, z] of MATS) {
    bx(L, [x, 0.4, z], [0.9, 0.8, 0.9], "#2A2A8A", "mat");
    bx(L, [x, 6.2, z], [0.34, 12.4, 0.34], "#E8ECF4", "metal");
    const G = tr(null, [x, 12.6, z], [z < 0 ? 0.5 : -0.5, 0, 0]);
    bx(L, [0, 0, 0], [3.4, 2.2, 0.3], "#2A2A34", "lisse", undefined, G);
    for (let i = 0; i < 6; i++) bx(L, [-1.1 + (i % 3) * 1.1, i < 3 ? 0.52 : -0.52, z < 0 ? 0.2 : -0.2], [0.84, 0.8, 0.12], "#FFF6D0", "lum", undefined, G, 1.35);
  }
  // banderoles de supporters
  const zB = NORD + 0.55;
  panneau(L, "ALLEZ NORBERT", [-1, 3.62, zB], 6.2, 7.2, "#FF7A1A", "#FFFFFF");
  panneau(L, "NORBERT ON T'AIME", [8.6, 3.62, zB], 6.2, 7.2, "#FFFFFF", "#E3141B");
  panneau(L, "TU VAS Y ARRIVER", [-20, 3.62, zB], 5.6, 6.8, "#2A2A8A", "#FFE11A");
  panneau(L, "PRESQUE", [18, 3.62, zB], 5.2, 6.4, "#E83A6A", "#FFFFFF");
  panneau(L, "COURAGE", [28.4, 3.62, zB], 5.2, 6.4, "#FFD23A", "#2A2A8A");
  panneau(L, "ALLEZ NORBERT", [0.2, 3.62, SUD - 0.55], 6.2, 7.2, "#2A2A8A", "#FFFFFF", PI);
  panneau(L, "OLA", [20.2, 3.62, SUD - 0.55], 3.8, 4.6, "#FF7A1A", "#FFFFFF", PI);
  // pots, arbres
  for (let i = 0; i < 12; i++) {
    const x = -44 + i * 7.9;
    if (x < -23 && x > -37) continue;
    bx(L, [x, 0.4, NORD + 1.1], [0.9, 0.8, 0.8], ["#FF7A1A", "#2A7AE8", "#FFFFFF"][i % 3], "lisse");
    for (let k = 0; k < 4; k++) bx(L, [x - 0.2 + (k % 2) * 0.4, 1.0 + 0.16 * (k % 3), NORD + 1.0 + (k > 1 ? 0.25 : 0)], [0.42, 0.42, 0.42], k % 2 ? VERTS[k] : FLEURS[(i + k) % 6], "mat", [k, i, 0]);
  }
  arbre(L, -42, 12.6, 1);
  arbre(L, -20.5, -11.4, 5);
  arbre(L, 15.4, -11.2, 9);
  arbre(L, 40, 12.4, 13);
  arbre(L, 34.5, -10.6, 17);
  // -------------------------------------------------------- le jardin de CLÉMENCE
  bx(L, [(MURET.x0 + MURET.x1) / 2, MURET.h / 2 - 0.06, MURET.z], [MURET.x1 - MURET.x0, MURET.h - 0.12, MURET.p], "#F0B48A", "mat");
  bx(L, [(MURET.x0 + MURET.x1) / 2, MURET.h - 0.06, MURET.z], [MURET.x1 - MURET.x0 + 0.2, 0.12, MURET.p + 0.2], "#FFFFFF", "mat");
  for (let i = 0; i < 14; i++) bx(L, [MURET.x0 + 0.5 + i * 0.6, 0.2 + (i % 3) * 0.24, MURET.z + MURET.p / 2 + 0.02], [0.48, 0.2, 0.06], i % 2 ? "#E09A6A" : "#F8C8A0", "mat");
  for (let i = 0; i < 22; i++) {
    // massif qu'elle arrose, devant le muret
    const x = -12.6 + (i % 11) * 0.46;
    const z = MURET.z + 0.85 + Math.floor(i / 11) * 0.5;
    bx(L, [x, 0.22, z], [0.07, 0.5, 0.07], "#2F9A46", "mat");
    bx(L, [x, 0.52 + 0.1 * (i % 3), z], [0.3, 0.26, 0.3], FLEURS[i % 6], "mat", [0, i, 0.2]);
  }
  bx(L, [-10.3, 0.05, MURET.z + 1.1], [5.6, 0.14, 1.3], "#8A5A34", "mat");
  buissonB(L, [BUISSON[0] - 0.1, 0, BUISSON[2] + 0.95], 4.0, 0.12, 0.5, 26, 3);
  buissonB(L, [BUISSON[0], 0, BUISSON[2] - 1.1], 4.6, 1.3, 0.7, 34, 11);
  for (const s of [-1, 1]) buissonB(L, [BUISSON[0] + s * 2.4, 0, BUISSON[2] - 0.1], 0.6, 1.0, 1.8, 16, 20 + s);
  // -------------------------------------------------------- l'ABRIBUS
  const A = ABRI;
  bx(L, [A.c[0], A.h - 0.12, A.c[2]], [A.l + 0.5, 0.24, A.p + 0.5], "#2A7AE8", "lisse");
  for (const sx of [1, -1]) for (const sz of [1, -1]) bx(L, [A.c[0] + sx * (A.l / 2 - 0.1), (A.h - 0.24) / 2, A.c[2] + sz * (A.p / 2 - 0.1)], [0.16, A.h - 0.24, 0.16], "#E8ECF4", "metal");
  bx(L, [A.c[0], 1.7, A.c[2] - A.p / 2 + 0.1], [A.l - 0.4, 2.2, 0.08], "#BFE8FF", "lisse");
  bx(L, [A.c[0], 0.62, A.c[2] - 0.5], [A.l - 1.2, 0.14, 0.7], "#FF9A4A", "lisse");
  for (const s of [1, -1]) bx(L, [A.c[0] + s * 1.3, 0.3, A.c[2] - 0.5], [0.14, 0.6, 0.6], "#E8ECF4", "metal");
  panneau(L, "ARRÊT DE BUS", [A.c[0], A.h - 0.62, A.c[2] + A.p / 2 + 0.05], 2.9, 5.4, "#FFFFFF", "#2A5AC8");
  // -------------------------------------------------------- le grand ESCALIER, ses tribunes
  bx(L, [ESC.x, ESC_Y / 2, (NORD + ESC.z0 - 0.3) / 2], [ESC.l, ESC_Y, ESC.z0 - 0.3 - NORD], "#FFF4E4", "mat");
  for (let k = 1; k < ESC.n; k++) {
    const y = ESC_Y - ESC.dh * k;
    const z = ESC.z0 + ESC.dz * (k - 1);
    bx(L, [ESC.x, y / 2, z], [ESC.l, y, ESC.dz], k % 2 ? "#FFFFFF" : "#FFEBD2", "mat");
    bx(L, [ESC.x, y + 0.0, z + 0.02], [2.4, 0.08, ESC.dz + 0.04], "#E3141B", "mat");
    bx(L, [ESC.x, y - 0.15, z + ESC.dz / 2], [2.4, 0.3, 0.06], "#B80E16", "mat");
  }
  bx(L, [ESC.x, ESC_Y, (NORD + ESC.z0 - 0.3) / 2], [2.4, 0.08, 1.9], "#E3141B", "mat");
  for (const s of [1, -1]) {
    bx(L, [ESC.x + s * (ESC.l / 2 + 0.06), 0.9, -9.7], [0.14, 1.8, 5.4], "#6A4AC8", "mat", [0.42, 0, 0]);
    bx(L, [ESC.x + s * (ESC.l / 2), 0.7, -7.2], [0.4, 1.4, 0.4], "#FFD23A", "lisse");
    bx(L, [ESC.x + s * (ESC.l / 2), 1.55, -7.2], [0.5, 0.4, 0.5], "#FFFFFF", "lisse", [0, PI / 4, 0]);
  }
  bx(L, [ESC.x, ESC_Y + 1.6, NORD + 0.08], [2.4, 3.4, 0.16], "#FFFFFF", "lisse");
  bx(L, [ESC.x, ESC_Y + 1.5, NORD + 0.14], [1.9, 3.0, 0.14], "#6A4AC8", "lisse");
  panneau(L, "SORTIE DES ARTISTES", [ESC.x, ESC_Y + 3.85, NORD + 0.6], 4.6, 7.0, "#FFD23A", "#2A2A8A");
  for (const tb of TRIBUNES) {
    for (let r = 0; r < 3; r++) {
      const h = 0.45 + r * 0.62;
      bx(L, [tb.x, h / 2, -7.6 - r * 1.15], [tb.l, h, 1.15], r % 2 ? "#FFB45A" : "#FF9A3A", "mat");
      bx(L, [tb.x, h - 0.03, -7.6 - r * 1.15 + 0.52], [tb.l, 0.1, 0.12], "#FFFFFF", "mat");
    }
  }
  return L;
}

// ================================================================== LES INTÉRIEURS
function chambre(): Liste {
  const L = liste();
  const q = CHAMBRE;
  const D = (x: number, y: number, z: number) => dans(q, x, y, z);
  sol(L, q.o[0] + q.x0, q.o[0] + q.x1, q.o[2] + q.z0, q.o[2] + q.z1, texParquet(4, 4));
  // tapis, lit, tête de lit, couette, oreillers
  bx(L, D(0, 0.03, 1.2), [6.4, 0.08, 4.4], "#FF9AB8", "mat");
  bx(L, D(0, 0.04, 1.2), [5.6, 0.1, 3.6], "#FFD0DC", "mat");
  const zc = (LIT.z0 + LIT.z1) / 2;
  bx(L, D(0, 0.3, zc), [LIT.l + 0.2, 0.36, LIT.z1 - LIT.z0 + 0.1], "#B8703A", "mat");
  bx(L, D(0, 0.6, zc), [LIT.l, 0.3, LIT.z1 - LIT.z0], "#FFFFFF", "mat");
  bx(L, D(0, 1.25, LIT.z0 - 0.05), [LIT.l + 0.5, 1.9, 0.24], "#C87A3E", "mat");
  bx(L, D(0, 0.94, -2.2), [LIT.l + 0.12, 0.62, 3.1], "#3A7AE8", "mat");
  bx(L, D(0, 1.0, -3.6), [LIT.l + 0.16, 0.56, 0.5], "#FFFFFF", "mat");
  for (let i = 0; i < 9; i++) bx(L, D(-0.95 + (i % 3) * 0.95, 1.25, -3.0 + Math.floor(i / 3) * 0.9), [0.42, 0.06, 0.42], "#FFD23A", "mat", [0, PI / 4, 0]);
  for (const s of [1, -1]) bx(L, D(s * 0.72, 1.05, -4.75), [1.2, 0.8, 0.36], "#FFFFFF", "mat", [-0.25, 0, 0]);
  // tables de nuit, lampe, réveil
  for (const s of [1, -1]) {
    bx(L, D(s * 2.4, 0.45, -4.6), [1.1, 0.9, 1.0], "#C87A3E", "mat");
    bx(L, D(s * 2.4, 0.5, -4.08), [0.24, 0.08, 0.06], "#FFD23A", "metal");
  }
  bx(L, D(-2.4, 1.2, -4.6), [0.14, 0.6, 0.14], "#FFD23A", "metal");
  bx(L, D(-2.4, 1.68, -4.6), [0.7, 0.56, 0.7], "#FFE9B0", "lum", undefined, null, 1.05);
  bx(L, D(2.4, 1.14, -4.5), [0.56, 0.48, 0.3], "#E3141B", "lisse");
  bx(L, D(2.4, 1.14, -4.33), [0.4, 0.34, 0.06], "#FFFFFF", "lisse");
  bx(L, D(2.4, 1.2, -4.28), [0.04, 0.16, 0.04], "#1A1A22", "mat");
  bx(L, D(2.45, 1.14, -4.28), [0.13, 0.04, 0.04], "#1A1A22", "mat");
  // armoire, commode, chaussettes qui traînent, plante
  bx(L, D(-4.4, 1.9, 0.6), [1.5, 3.8, 2.6], "#9AD8D0", "mat");
  for (const z of [0.0, 1.2]) bx(L, D(-3.62, 1.9, z), [0.08, 3.3, 1.08], "#C8F0EA", "mat");
  bx(L, D(-3.55, 1.9, 0.55), [0.1, 0.4, 0.08], "#FFD23A", "metal");
  bx(L, D(3.9, 0.7, 5.4), [2.4, 1.4, 1.0], "#FFB45A", "mat");
  bx(L, D(4.7, 0.4, 1.6), [0.8, 0.8, 0.8], "#FFFFFF", "lisse");
  for (let i = 0; i < 6; i++) bx(L, D(4.7 + 0.3 * (alea(i) - 0.5), 1.2 + 0.22 * i, 1.6 + 0.3 * (alea(i + 4) - 0.5)), [0.6, 0.5, 0.6], VERTS[i % 4], "mat", [i, i * 2, 0]);
  bx(L, D(2.6, 0.1, -0.6), [0.24, 0.14, 0.6], "#3AB84A", "mat", [0, 0.6, 0]);
  bx(L, D(3.1, 0.1, 0.3), [0.24, 0.14, 0.6], "#FF6FB5", "mat", [0, -0.5, 0]);
  return L;
}
function cuisine(): Liste {
  const L = liste();
  const q = CUISINE;
  const D = (x: number, y: number, z: number) => dans(q, x, y, z);
  sol(L, q.o[0] + q.x0, q.o[0] + q.x1, q.o[2] + q.z0, q.o[2] + q.z1, texDamier("#FFFFFF", "#9ADFD2", 5, 5.5), 0, 0.5);
  // le frigo-podium (menthe, poignées chromées)
  const f = FRIGO;
  bx(L, D(f.x, f.h / 2, f.z), [f.l, f.h, f.p], "#FF8FA8", "lisse");
  for (const s of [1, -1]) {
    bx(L, D(f.x + s * f.l * 0.25, f.h / 2 + 0.04, f.z + f.p / 2 + 0.05), [f.l / 2 - 0.1, f.h - 0.3, 0.1], "#FFA6BA", "lisse");
    bx(L, D(f.x + s * 0.2, f.h / 2 + 0.1, f.z + f.p / 2 + 0.16), [0.09, 0.9, 0.12], "#E8ECF4", "metal");
  }
  bx(L, D(f.x + 0.9, 1.35, f.z + f.p / 2 + 0.13), [0.5, 0.6, 0.03], "#FFFFFF", "mat", [0, 0, 0.08]);
  bx(L, D(f.x - 0.8, 1.2, f.z + f.p / 2 + 0.13), [0.44, 0.44, 0.03], "#FFE14A", "mat", [0, 0, -0.1]);
  // plan de travail, évier, plaques, crédence, étagères
  bx(L, D(-2.65, 0.62, -4.75), [5.3, 1.24, 1.3], "#FFD87A", "mat");
  for (let i = 0; i < 5; i++) bx(L, D(-4.8 + i * 1.06, 0.62, -4.07), [0.94, 1.0, 0.08], "#FFE6A8", "mat");
  for (let i = 0; i < 5; i++) bx(L, D(-4.8 + i * 1.06, 0.98, -4.0), [0.4, 0.07, 0.08], "#E8703A", "lisse");
  bx(L, D(-2.65, 1.3, -4.72), [5.4, 0.14, 1.42], "#FFFFFF", "lisse");
  bx(L, D(-3.6, 1.62, -5.1), [0.1, 0.6, 0.1], "#E8ECF4", "metal");
  bx(L, D(-3.6, 1.9, -4.9), [0.1, 0.1, 0.5], "#E8ECF4", "metal");
  for (const y of [3.2, 4.2]) {
    bx(L, D(-2.6, y, -5.1), [4.6, 0.12, 0.7], "#C87A3E", "mat");
    for (let i = 0; i < 6; i++) bx(L, D(-4.4 + i * 0.72, y + 0.32, -5.1), [0.4, 0.5, 0.4], ["#E3141B", "#2A7AE8", "#FFD23A", "#34C759", "#FF7A1A", "#FFFFFF"][(i + Math.round(y)) % 6], "lisse");
  }
  // guéridon, grille-pain chromé, assiette, beurrier
  const g = GUERIDON;
  bx(L, D(g.x, g.h - 0.05, g.z), [2.1, 0.1, 1.4], "#FFFFFF", "lisse");
  bx(L, D(g.x, g.h / 2, g.z), [0.2, g.h, 0.2], "#E8703A", "lisse");
  bx(L, D(g.x, 0.06, g.z), [1.1, 0.12, 1.0], "#E8703A", "lisse");
  bx(L, D(g.x - 0.5, g.h + 0.32, g.z), [0.86, 0.6, 0.5], "#D8DCE4", "metal");
  for (const z of [-0.1, 0.1]) bx(L, D(g.x - 0.5, g.h + 0.625, g.z + z), [0.64, 0.02, 0.08], "#202024", "mat");
  bx(L, D(g.x + 0.35, g.h + 0.03, g.z + 0.15), [0.86, 0.06, 0.8], "#7AC8FF", "lisse");
  bx(L, D(g.x + 0.75, g.h + 0.1, g.z - 0.45), [0.4, 0.16, 0.26], "#FFE44A", "lisse");
  // table et chaises côté droit
  bx(L, D(4.1, 1.05, 1.6), [1.9, 0.12, 2.6], "#C87A3E", "mat");
  for (const s of [1, -1]) bx(L, D(4.1, 0.5, 1.6 + s * 1.05), [1.5, 1.0, 0.14], "#A8602E", "mat");
  bx(L, D(4.1, 1.32, 1.4), [0.6, 0.42, 0.6], "#FFFFFF", "lisse");
  for (let i = 0; i < 4; i++) bx(L, D(3.95 + (i % 2) * 0.3, 1.62, 1.28 + Math.floor(i / 2) * 0.28), [0.28, 0.28, 0.28], ["#FF3A3A", "#FF9A2A", "#8AD83A", "#FFE14A"][i], "lisse", [0, i, 0]);
  return L;
}
function toilettes(): Liste {
  const L = liste();
  const q = TOILETTES;
  const D = (x: number, y: number, z: number) => dans(q, x, y, z);
  sol(L, q.o[0] + q.x0, q.o[0] + q.x1, q.o[2] + q.z0, q.o[2] + q.z1, texDamier("#FFFFFF", "#7AB8F0", 4, 5), 0, 0.45);
  const c = CABINE;
  // cabine : montants, deux joues, LA PORTE fermée
  for (const s of [1, -1]) {
    bx(L, D(s * (c.l / 2 + 0.5), c.h / 2, c.z), [1.0, c.h, 0.2], "#FFD87A", "lisse");
    bx(L, D(s * (c.l / 2 + 0.95), c.h / 2, (c.z + q.z0) / 2), [0.16, c.h, c.z - q.z0], "#FFD87A", "lisse");
  }
  bx(L, D(0, c.h / 2 + 0.05, c.z), [c.l - 0.1, c.h - 0.2, 0.18], "#2FA8A0", "lisse");
  for (const y of [0.85, 2.0]) bx(L, D(0, y, c.z + 0.1), [c.l - 0.7, 0.86, 0.06], "#3CC0B6", "lisse");
  bx(L, D(1.3, 1.42, c.z + 0.2), [0.36, 0.14, 0.2], "#FFD23A", "metal");
  bx(L, D(1.3, 1.66, c.z + 0.12), [0.24, 0.16, 0.06], "#E3141B", "lum", undefined, null, 1.0);
  panneau(L, "WC", [q.o[0], 3.3 + 1.75, q.o[2] + q.z0 + 0.62], 1.7, 1.9, "#2A5AC8", "#FFFFFF");
  panneau(L, "VESTIAIRE", [q.o[0] - 0.1, 1.62, q.o[2] + c.z + 0.26], 1.9, 3.2, "#FFFFFF", "#E3141B");
  // lavabo, miroir, distributeur, plante, poubelle
  bx(L, D(-3.7, 0.95, 1.4), [1.3, 0.34, 1.7], "#FFFFFF", "lisse");
  bx(L, D(-3.9, 0.45, 1.4), [0.5, 0.8, 0.6], "#FFFFFF", "lisse");
  bx(L, D(-4.1, 1.35, 1.4), [0.1, 0.4, 0.1], "#E8ECF4", "metal");
  bx(L, D(-4.36, 2.7, 1.4), [0.12, 1.9, 1.7], "#FFD23A", "lisse");
  bx(L, D(-4.28, 2.7, 1.4), [0.1, 1.6, 1.4], "#D8F0FF", "lisse");
  bx(L, D(3.7, 0.45, 0.6), [0.9, 0.9, 0.9], "#FF7A1A", "lisse");
  for (let i = 0; i < 7; i++) bx(L, D(3.7 + 0.5 * (alea(i) - 0.5), 1.15 + 0.24 * i, 0.6 + 0.5 * (alea(i + 5) - 0.5)), [0.62, 0.5, 0.62], VERTS[i % 4], "mat", [i, i * 2, 0]);
  // néons au plafond
  for (const x of [-1.6, 1.6]) {
    bx(L, D(x, q.h - 0.2, 0.8), [0.34, 0.14, 3.6], "#FFFFFF", "lum", undefined, null, 1.5);
  }
  return L;
}
/** Murs et plafond d'une pièce : ne sont dessinés que si la caméra est du côté INTÉRIEUR (maison de poupée). */
function murs(L: Liste, q: Piece, cam: V3, c: string, bas: string, o: { fenetre?: number; rayures?: string } = {}): void {
  const [ox, , oz] = q.o;
  const lx = q.x1 - q.x0;
  const lz = q.z1 - q.z0;
  const mx = ox + (q.x0 + q.x1) / 2;
  const mz = oz + (q.z0 + q.z1) / 2;
  const e = 0.3;
  if (cam[1] < q.h - 0.1) bx(L, [mx, q.h + e / 2, mz], [lx + 0.6, e, lz + 0.6], "#FFFDF6", "sans");
  const plinthe = (p: V3, s: V3) => bx(L, p, s, "#FFFFFF", "sans");
  if (cam[2] > oz + q.z0 + 0.1) {
    bx(L, [mx, q.h / 2, oz + q.z0 - e / 2], [lx + 0.6, q.h, e], c, "sans");
    bx(L, [mx, 0.8, oz + q.z0 + 0.03], [lx, 1.6, 0.06], bas, "sans");
    plinthe([mx, 1.65, oz + q.z0 + 0.06], [lx, 0.12, 0.12]);
    if (o.rayures) for (let i = 0; i < 6; i++) bx(L, [ox + q.x0 + 0.95 + i * 1.83, (q.h + 1.7) / 2, oz + q.z0 + 0.03], [0.6, q.h - 1.7, 0.05], o.rayures, "sans");
    if (o.fenetre !== undefined) {
      const x = ox + o.fenetre;
      bx(L, [x, 3.7, oz + q.z0 + 0.1], [2.5, 2.3, 0.14], "#FFFFFF", "sans");
      bx(L, [x, 3.7, oz + q.z0 + 0.16], [2.1, 1.9, 0.1], "#A8E0FF", "lum", undefined, null, 1.1);
      bx(L, [x, 3.7, oz + q.z0 + 0.23], [0.12, 1.9, 0.08], "#FFFFFF", "sans");
      bx(L, [x, 3.7, oz + q.z0 + 0.23], [2.1, 0.12, 0.08], "#FFFFFF", "sans");
      for (const s of [1, -1]) bx(L, [x + s * 1.45, 3.6, oz + q.z0 + 0.3], [0.7, 2.7, 0.2], "#FF9A4A", "sans");
    }
  }
  if (cam[2] < oz + q.z1 - 0.1) {
    bx(L, [mx, q.h / 2, oz + q.z1 + e / 2], [lx + 0.6, q.h, e], c, "sans");
    bx(L, [mx, 0.8, oz + q.z1 - 0.03], [lx, 1.6, 0.06], bas, "sans");
    plinthe([mx, 1.65, oz + q.z1 - 0.06], [lx, 0.12, 0.12]);
    // une porte
    bx(L, [mx - 1.6, 1.6, oz + q.z1 - 0.08], [2.0, 3.2, 0.16], "#FFFFFF", "sans");
    bx(L, [mx - 1.6, 1.55, oz + q.z1 - 0.14], [1.6, 2.9, 0.16], "#E8703A", "sans");
  }
  for (const s of [1, -1] as const) {
    const x = ox + (s > 0 ? q.x1 : q.x0);
    if (s > 0 ? cam[0] > x - 0.1 : cam[0] < x + 0.1) continue;
    bx(L, [x + (s * e) / 2, q.h / 2, mz], [e, q.h, lz + 0.6], c, "sans");
    bx(L, [x - s * 0.03, 0.8, mz], [0.06, 1.6, lz], bas, "sans");
    plinthe([x - s * 0.06, 1.65, mz], [0.12, 0.12, lz]);
  }
}

export type Lieu = "rue" | "chambre" | "cuisine" | "toilettes";
export const lieuDe = (s: number): Lieu => (s === 0 ? "chambre" : s === 2 ? "cuisine" : s === 4 ? "toilettes" : "rue");
const memo = new Map<Lieu, Liste>();
export function decor(l: Lieu): Liste {
  let L = memo.get(l);
  if (!L) {
    L = l === "chambre" ? chambre() : l === "cuisine" ? cuisine() : l === "toilettes" ? toilettes() : rue();
    memo.set(l, L);
  }
  return L;
}

// ================================================================== ACCESSOIRES ANIMÉS
function busB(L: Liste, d: DonneesE, T: number): void {
  const x = busX(d.e, T);
  const y = 0.03 * Math.sin(T * 34);
  const M = tr(null, [x, y, VOIE_BUS], [0, 0, 0]);
  const { l, larg: w, h } = BUS;
  const c = "#FFB81A";
  const c2 = "#E8302A";
  bx(L, [0, 0.36, 0], [l, 0.2, w - 0.1], "#4A4A58", "mat", undefined, M);
  // porte (côté trottoir nord) : ouverture x ∈ [1.85, 3.35]
  const a = 1.85;
  const b = 3.35;
  const zN = -w / 2 + 0.06;
  bx(L, [(-l / 2 + a) / 2, 0.9, zN], [a + l / 2, 1.1, 0.12], c, "lisse", undefined, M);
  bx(L, [(b + l / 2) / 2, 0.9, zN], [l / 2 - b, 1.1, 0.12], c, "lisse", undefined, M);
  bx(L, [(-l / 2 + a) / 2, 1.3, zN - 0.05], [a + l / 2, 0.2, 0.08], c2, "lisse", undefined, M);
  bx(L, [0, 0.9, w / 2 - 0.06], [l, 1.1, 0.12], c, "lisse", undefined, M);
  bx(L, [0, 1.3, w / 2 + 0.0], [l, 0.2, 0.08], c2, "lisse", undefined, M);
  for (const s of [1, -1]) {
    bx(L, [s * (l / 2 - 0.06), 0.9, 0], [0.12, 1.1, w], c, "lisse", undefined, M);
    for (const z of [1, -1]) bx(L, [s * (l / 2 - 0.1), 2.1, z * (w / 2 - 0.1)], [0.2, 1.6, 0.2], c, "lisse", undefined, M);
  }
  for (const px of [-2.6, -0.6, 1.3 + 0.55 - 0.1, 3.45]) for (const z of [1, -1]) bx(L, [px, 2.1, z * (w / 2 - 0.07)], [0.16, 1.6, 0.12], c, "lisse", undefined, M);
  // toit, bandeau « LIGNE 14 », vitre sud (fond clair de l'habitacle)
  bx(L, [0, 3.2, 0], [l + 0.1, 0.62, w + 0.1], c, "lisse", undefined, M);
  bx(L, [0, h - 0.13, 0], [l - 0.6, 0.24, w - 0.5], "#FFFFFF", "lisse", undefined, M);
  bx(L, [0, 2.1, w / 2 - 0.2], [l - 0.4, 1.56, 0.06], "#BFE8FF", "lisse", undefined, M);
  pq(L, [-1.4, 3.2, -w / 2 - 0.1], [3.4, 0.52], texPanneau("LIGNE 14", "#14172E", "#FFE11A", 6.5, "#14172E"), { M, r: [0, PI, 0], brut: 0.95 });
  pq(L, [-l / 2 - 0.1, 3.2, 0], [1.5, 0.5], texPanneau("14", "#14172E", "#FFE11A", 3, "#14172E"), { M, r: [0, -PI / 2, 0], brut: 0.95 });
  pq(L, [l / 2 + 0.1, 3.2, 0], [1.5, 0.5], texPanneau("14", "#14172E", "#FFE11A", 3, "#14172E"), { M, r: [0, PI / 2, 0], brut: 0.95 });
  for (const s of [1, -1]) {
    bx(L, [l / 2 + 0.03, 0.8, s * 0.95], [0.1, 0.32, 0.4], "#FFF8D0", "lum", undefined, M, 1.3);
    bx(L, [-l / 2 - 0.03, 0.8, s * 0.95], [0.1, 0.3, 0.36], "#FF2A2A", "lum", undefined, M, 1.1);
  }
  // portes à deux battants
  const o = portesBus(d.e, T);
  for (const s of [1, -1]) {
    const px = (a + b) / 2 + s * (0.37 + 0.62 * o);
    bx(L, [px, 1.66, zN - 0.1], [0.72, 2.4, 0.08], "#E8302A", "lisse", undefined, M);
    bx(L, [px, 1.95, zN - 0.15], [0.52, 1.5, 0.05], "#BFE8FF", "lisse", undefined, M);
  }
  // roues
  const rot = x / 0.5;
  for (const rx of [-2.9, 3.0])
    for (const z of [1, -1]) {
      const W = tr(M, [rx, 0.46, z * (w / 2 - 0.12)], [0, 0, -rot]);
      for (const r of [0, PI / 4]) bx(L, [0, 0, 0], [0.8, 0.8, 0.34], "#1E1E26", "mat", [0, 0, r], W);
      bx(L, [0, 0, z * 0.05], [0.4, 0.4, 0.34], "#E8ECF4", "metal", undefined, W);
    }
  // fumée au départ
  const u0 = T - d.e.part4;
  if (u0 > 0)
    for (let i = 0; i < 12; i++) {
      const t0 = d.e.part4 + i * 0.12;
      const u = T - t0;
      if (u < 0 || u > 1.1) continue;
      const s = 0.35 + 0.9 * u;
      bx(L, [busX(d.e, t0) - l / 2 - 0.4 - 0.5 * u, 0.5 + 1.1 * u, VOIE_BUS - 0.6 + 0.5 * (alea(i) - 0.5)], [s, s, s], "#F0F0F4", "sans", [i, i * 2, u], null);
    }
}
function triporteurB(L: Liste, p: V3, T: number): void {
  const M = tr(null, [p[0], 0, p[2]], [0, 0, 0]);
  bx(L, [0, 0.52, -0.5], [3.7, 0.2, 2.7], "#FF7A1A", "lisse", undefined, M);
  bx(L, [0, 0.42, 0.86], [3.7, 0.26, 0.12], "#FFFFFF", "lisse", undefined, M);
  const rot = p[2] / 0.38;
  for (const [x, z] of [[-1.5, 0.4], [1.5, 0.4], [-1.5, -1.5], [1.5, -1.5]]) {
    const W = tr(M, [x * 1.08, 0.38, z], [rot, 0, 0]);
    for (const r of [0, PI / 4]) bx(L, [0, 0, 0], [0.24, 0.66, 0.66], "#1E1E26", "mat", [r, 0, 0], W);
    bx(L, [0, 0, 0], [0.3, 0.3, 0.3], "#FFD23A", "lisse", undefined, W);
  }
  // deux drapeaux à damier orange
  for (const s of [1, -1]) {
    bx(L, [s * 1.72, 2.1, -1.7], [0.07, 3.2, 0.07], "#FFFFFF", "lisse", undefined, M);
    for (let i = 0; i < 4; i++) bx(L, [s * 1.72 + s * (0.18 + i * 0.28), 3.3 + 0.07 * Math.sin(T * 9 - i), -1.7 + 0.06 * Math.sin(T * 11 - i)], [0.29, 0.7, 0.05], i % 2 ? "#FFFFFF" : "#FF7A1A", "mat", undefined, M);
  }
}
function poubelleB(L: Liste, d: DonneesE, T: number): void {
  const e = d.e;
  const s = sceneA(e, T);
  const { l, p, h } = BAC;
  const tremble = s === 7 && T > e.toi8 && T < e.jaillit ? 0.05 * Math.sin(T * 60) * k01(T, e.toi8, e.elle) : 0;
  const saut = s === 7 ? 0.12 * Math.max(0, sursaut(T, e.jaillit, 14, 0.2)) : 0;
  const M = tr(null, [POUBELLE[0] + tremble, saut, POUBELLE[2]], [0, 0, tremble * 0.5]);
  const v = "#1FA05A";
  for (const z of [1, -1]) bx(L, [0, h / 2 + 0.1, z * (p / 2 - 0.05)], [l, h - 0.1, 0.1], v, "lisse", undefined, M);
  for (const x of [1, -1]) bx(L, [x * (l / 2 - 0.05), h / 2 + 0.1, 0], [0.1, h - 0.1, p - 0.2], v, "lisse", undefined, M);
  bx(L, [0, 0.3, 0], [l - 0.2, 0.2, p - 0.2], "#0E4A2A", "mat", undefined, M);
  bx(L, [0, h + 0.02, p / 2], [l + 0.1, 0.14, 0.16], "#2FC070", "lisse", undefined, M);
  for (const x of [-0.9, 0.9]) bx(L, [x, 0.14, 0.4], [0.24, 0.28, 0.28], "#1E1E26", "mat", undefined, M);
  pq(L, [0, 0.78, p / 2 + 0.06], [2.0, 0.5], texPanneau("POUBELLE", "#FFFFFF", "#1FA05A", 4, "#FFFFFF"), { M, rug: 0.6 });
  // couvercle articulé à l'arrière
  const k = couvercle(e, T);
  const C = tr(M, [0, h + 0.1, -p / 2], [-1.95 * k, 0, 0]);
  bx(L, [0, 0.06, p / 2], [l + 0.16, 0.14, p + 0.16], "#FFD23A", "lisse", undefined, C);
  bx(L, [0, 0.16, p / 2], [l - 0.5, 0.1, p - 0.4], "#FFE06A", "lisse", undefined, C);
  bx(L, [0, 0.18, p + 0.02], [0.8, 0.1, 0.14], "#1FA05A", "lisse", undefined, C);
}
function eclaboussure(L: Liste, d: DonneesE, k: number): void {
  // la flaque de beurre, en étoile, et des gouttes
  const o = dans(CUISINE, CHUTE[0], 0, CHUTE[1]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 2 * PI;
    const r = (0.3 + 0.25 * alea(i)) * k;
    bx(L, [o[0] + Math.cos(a) * r, 0.03, o[2] + Math.sin(a) * r], [0.5 * k + 0.02, 0.06, 0.2 + 0.1 * alea(i + 3)], "#FFE02A", "lisse", [0, -a, 0]);
    bx(L, [o[0] + Math.cos(a + 0.3) * r * 2.4, 0.04, o[2] + Math.sin(a + 0.3) * r * 2.4], [0.13, 0.07, 0.13], "#FFE02A", "lisse", [0, a, 0]);
  }
  void d;
}
export function accessoires(d: DonneesE, T: number, cam: { pos: V3; look: V3; fov: number }, mini: boolean): Liste {
  const L = liste();
  const e = d.e;
  if (mini) {
    // cuisine floue ; DEUX micros à bonnette tendus vers la bouche de Norbert, des bords de l'image
    murs(L, CUISINE, cam.pos, "#FFE3B8", "#FF9A6A", { fenetre: -2.6 });
    return L;
  }
  const s = sceneA(e, T);
  const lieu = lieuDe(s);
  if (lieu === "chambre") murs(L, CHAMBRE, cam.pos, "#BFE3FF", "#8FC4F2", { fenetre: 3.6, rayures: "#D6EEFF" });
  if (lieu === "cuisine") murs(L, CUISINE, cam.pos, "#FFE3B8", "#FF9A6A", { fenetre: 4.0 });
  if (lieu === "toilettes") murs(L, TOILETTES, cam.pos, "#D8F0FA", "#8AC8E8");

  // ---- la table EN DIRECT, où qu'elle surgisse
  const q = poste(e, T);
  if (q) {
    let p = q.p;
    if (q.quoi === "buisson" && s === 5) {
      const k = k01(T, e.il6 - 0.38, e.il6 - 0.12);
      p = [p[0], -1.3 * (1 - k), p[2]];
    }
    if (q.quoi === "trip") triporteurB(L, q.p, T);
    if (q.quoi !== "porte" && q.quoi !== "poubelle") tableB(L, p, q.ry, q.ech, q.micros, T);
    if (q.quoi === "porte") {
      const k = k01(T, e.ah5 - 0.2, e.ah5);
      const G = tr(null, dans(TOILETTES, 0, CABINE.h - 0.34 - 0.02 * (1 - k), CABINE.z + 0.26));
      panneau(L, "EN DIRECT", [0, 0, 0.06], 1.7, 3.8, "#E3141B", "#FFFFFF", 0, G);
    }
  }
  if (s === 5 && T > e.il6 - 0.4 && T < e.il6 + 0.7)
    for (let i = 0; i < 16; i++) {
      // feuilles projetées quand la table surgit du buisson
      const u = T - (e.il6 - 0.35);
      const a = alea(i) * 2 * PI;
      bx(L, [BUISSON[0] + Math.cos(a) * (0.8 + 2.2 * u), Math.max(0.05, 1.2 + (3 + 2 * alea(i + 3)) * u - 6 * u * u), BUISSON[2] + 0.6 + Math.sin(a) * (0.5 + 1.4 * u)], [0.24, 0.05, 0.16], VERTS[i % 4], "mat", [T * 6 + i, i, T * 4]);
    }
  // ---- S3 : la tartine
  if (s === 2) {
    const t = tartine(d, T);
    if (t) {
      tartineB(L, tr(null, t.p, t.r));
    }
    const Tr = rejoue(e, T);
    const k = borne((Tr - e.splat3) / 0.12);
    if (k > 0) eclaboussure(L, d, k);
    if (T >= e.rejoue3) {
      const c = dans(CUISINE, CHUTE[0] - 0.31, 1.27, CHUTE[1] + 0.7);
      const ry = Math.atan2(cam.pos[0] - c[0], cam.pos[2] - c[2]);
      pq(L, c, [3.6, 3.6], texCraie("tartine", (T - e.rejoue3) / 1.1), { r: [0, ry, 0], alpha: true, brut: 1.0, dessus: true });
    }
  }
  // ---- S4 : le bus
  if (s === 3) busB(L, d, T);
  if (lieu === "rue") poubelleB(L, d, T);
  // ---- S7 : micros posés (ils restent par terre), papier, feuille morte dans la rue vide
  if ((s === 6 && T >= e.pose7) || (s === 7 && T < e.jaillit)) {
    const surTable = s === 6 && T < e.depart;
    for (const i of [0, 1]) {
      if (surTable) microB(L, tr(null, [0.6 - 0.75 + i * 1.5, 1.3, -6.4], [PI / 2, 0, 0.6 - i * 1.2]));
      else microB(L, tr(null, [-0.3 + i * 0.9, 0.16, -4.2 + i * 0.3], [PI / 2, 0, 0.5 - i * 1.3]));
    }
  }
  const pa = papier(d, T);
  if (pa) papierB(L, tr(null, pa, [T * 9, T * 6, 0]), 1.5);
  if (pa && T < e.vol1)
    for (let i = 1; i < 9; i++) {
      const tq = T - i * 0.055;
      const b = papier(d, tq);
      if (b) bx(L, b, [0.12 - i * 0.008, 0.12 - i * 0.008, 0.12 - i * 0.008], "#FFFFFF", "lum", [i, i, 0], null, 0.9);
    }
  if (s === 6 && T >= e.vide) {
    const u = T - e.vide;
    for (let i = 0; i < 5; i++) bx(L, [-9 + i * 2.6 + u * (1.5 + 0.3 * i), 0.14 + 0.24 * Math.abs(Math.sin(u * 4 + i * 2)), -1.6 - i * 0.7], [0.3, 0.05, 0.22], ["#E8803A", "#D8A02A"][i % 2], "mat", [u * 5 + i, i, u * 3]);
  }
  // ---- S8 : la poubelle explose : couvercle, épluchures ; peau de banane sur la tête de Jacky
  if (s === 7 && T >= e.jaillit) {
    const j = acteur(d, T, "jacky");
    if (j) {
      const b = surTete(j, [0.02, 1.14, 0.1]);
      const G = tr(null, b, [0, j.ry, 0.1]);
      for (let i = 0; i < 4; i++) bx(L, [0.26 * Math.sin((i * PI) / 2), -0.06, 0.26 * Math.cos((i * PI) / 2)], [0.16, 0.08, 0.5], "#FFE11A", "lisse", [0.55, (i * PI) / 2, 0], G);
      bx(L, [0, 0.08, 0], [0.14, 0.24, 0.14], "#8A6A1A", "mat", undefined, G);
    }
    const u = T - e.jaillit;
    if (u < 1.5)
      for (let i = 0; i < 26; i++) {
        const a = alea(i * 3) * 2 * PI;
        const v = 1.4 + 2.6 * alea(i + 40);
        const y = 1.6 + (5 + 3 * alea(i + 80)) * u - 7.5 * u * u;
        if (y < 0.05) continue;
        bx(L, [POUBELLE[0] + Math.cos(a) * v * u, y, POUBELLE[2] + Math.sin(a) * v * u], [0.32, 0.08, 0.18], ["#FFE11A", "#E83A2A", "#8AD83A", "#FF9A2A", "#FFFFFF"][i % 5], "mat", [T * 8 + i, i, T * 5]);
      }
  }
  // ---- S9 : le gros coussin rose (il s'écrase à l'impact)
  if (lieu === "rue") {
    const Tr = rejoue(e, T);
    const c9 = s === 8 ? chute9(e, Tr) : 0;
    const ec = c9 >= 1 ? 0.28 + 0.2 * Math.max(0, sursaut(Tr, e.pouf9, 12, 0.25)) : 0;
    bx(L, [COUSSIN[0], 0.42 * (1 - ec), COUSSIN[2]], [3.5 + ec, 0.84 * (1 - ec), 2.5 + ec], "#FF7AB0", "mat");
    bx(L, [COUSSIN[0], 0.42 * (1 - ec), COUSSIN[2]], [3.0 + ec, 0.98 * (1 - ec), 2.0 + ec], "#FF9AC6", "mat");
    for (const sx of [1, -1]) for (const sz of [1, -1]) bx(L, [COUSSIN[0] + sx * (1.8 + ec / 2), 0.42, COUSSIN[2] + sz * (1.3 + ec / 2)], [0.34, 0.34, 0.34], "#FFD23A", "mat", [0.5, 0.6, 0]);
    if (c9 >= 1 && Tr - e.pouf9 < 0.9) {
      const u = Tr - e.pouf9;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 2 * PI;
        bx(L, [COUSSIN[0] + Math.cos(a) * (1.6 + 2.2 * u), 0.6 + (2.4 + 1.6 * alea(i)) * u - 2.6 * u * u, COUSSIN[2] + Math.sin(a) * (1.1 + 1.6 * u)], [0.24, 0.06, 0.12], "#FFFFFF", "mat", [T * 3 + i, i, T * 4]);
      }
    }
    if (s === 8 && T >= e.rejoue9 && T < e.finRejoue9) {
      const c: V3 = [ESC.x + 0.1, 2.0, -6.4];
      const ry = Math.atan2(cam.pos[0] - c[0], cam.pos[2] - c[2]);
      pq(L, c, [4.0, 4.0], texCraie("marche", (T - e.rejoue9) / 1.1), { r: [0, ry, 0], alpha: true, brut: 1.0, dessus: true });
    }
  }
  // ---- gouttes, confettis, chien
  for (const g of gouttes(d, T)) bx(L, g.p, [g.k, g.k * 1.5, g.k], g.c, "lisse");
  for (const c of confettis(e, T)) bx(L, c.p, [0.24, 0.05, 0.16], c.c, "mat", c.r);
  const ch = chien(e, T);
  if (ch) chienB(L, ch.p, ch.ry, ch.souffle, T);

  // ---- HABILLAGE DE RETRANSMISSION (collé à la caméra)
  for (const i of incrustations(e)) {
    if (T < i.t0 || T >= i.t1) continue;
    const k = Math.min(1, (T - i.t0) / 0.12);
    const pose = (tex: Tex, sx: number, sy: number, fl: number, ratio: number) => L.p.push({ m: repereEcran(cam, 1.2, sx, sy, fl, ratio), tex, alpha: true, brut: 1.0, dessus: true });
    if (i.quoi === "score") pose(texScore(i.a!, i.sa!, i.b!, i.sb!), 0.5, 0.185, 0.8 * (0.85 + 0.15 * k), RATIO_SCORE);
    else if (i.quoi === "ralenti") pose(texRalenti(Math.floor(T * 3) % 2 === 0), 0.5, 0.185, 0.56, RATIO_RALENTI);
    else pose(texBug(i.quoi === "hors"), 0.825, 0.098, 0.26, RATIO_BUG);
  }
  return L;
}
