/**
 * « Le permis de s'asseoir » (humour) — le décor de DEBOUT-LES-BAINS (mémorisé : la place, la préfecture et sa salle des épreuves) et
 * les accessoires animés (les meubles qui volent vers la benne, la dernière chaise, le tabouret à une patte, le chronomètre géant,
 * le chien sur sa mini-chaise, le pigeon sur son tabouret miniature, les marques rouges du tampon, l'étoile d'impact, la fumée des pieds,
 * la poussière des chutes). Voir monde.ts pour le plan. Rien d'emprunté : aucun logo, aucune marque, aucune interface de jeu ; textes
 * inventés.
 */
import { L as LL, BANC, BENNE, CABINES, CAFE, CERCLE, CHIEN, CHRONO, ESTRADE, EST, GUICHET3, INVISIBLE, LAMPES, MAISONS_N, MAISONS_S, NORD, OUEST, PALMIERS, PANNEAUX, PIGEON, PLAGE, PREF, PUPITRE, SALLE, SUD, TABLES, TABOURET } from "./monde";
import { DERNIERE, LIEU_S, MINI, acteur, chaiseCercle, chrono, coups, derniereChaise, fumees, impact, meubles, poussieres, sceneA, tabouretS, type Coup, type DonneesE } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { H_ASSISE, faceTampon, meubleB } from "./persos";
import { PI, alea, tr, type M4, type V3 } from "./poses";
import { RATIO_CARTE, RATIO_ENS, RATIO_INTERDIT, RATIO_MARQUE, RATIO_NUM, texBoum, texCadran, texCarte, texDamier, texEnseigne, texFeuille, texInterdit, texMarque, texMer, texNum, texPaves, texPicto, texPointilles, texRayures, texSable } from "./toile";

const BLANC = "#FBF4E8";
const BOIS = "#9A6A3A";

// ================================================================== Briques
type Tex = ReturnType<typeof texPaves>;
/** Sol : plaque texturée horizontale (aucune boîte dessous : rien de coplanaire). */
function sol(L: Liste, x0: number, x1: number, z0: number, z1: number, tex: Tex, y = 0, rug = 0.9): void {
  pq(L, [(x0 + x1) / 2, y, (z0 + z1) / 2], [x1 - x0, z1 - z0], tex, { r: [-PI / 2, 0, 0], rug });
}
/** Fenêtre à cadre (repère : centre, face vers +z local). */
function fenetre(L: Liste, M: M4, l: number, h: number, cadre = BLANC, verre = "#8FD0F0"): void {
  bx(L, [0, 0, 0.1], [l + 0.3, h + 0.3, 0.2], cadre, "lisse", undefined, M);
  bx(L, [0, 0, 0.17], [l, h, 0.1], verre, "lisse", undefined, M);
  bx(L, [0, 0, 0.23], [0.08, h, 0.04], cadre, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.12, 0.3], [l + 0.5, 0.1, 0.4], cadre, "lisse", undefined, M);
}
function volets(L: Liste, M: M4, l: number, h: number, c: string): void {
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.55), 0, 0.12], [0.7, h + 0.2, 0.1], c, "mat", undefined, M);
}
/** Plaque recto-verso. */
function plaque2(L: Liste, p: V3, s: [number, number], tex: Tex, ry: number, o: { lum?: number } = {}): void {
  pq(L, p, s, tex, { r: [0, ry, 0], rug: 0.5, lum: o.lum });
  pq(L, p, s, tex, { r: [0, ry + PI, 0], rug: 0.5, lum: o.lum });
}
/** Maison de station balnéaire (façade tournée de `ry`, 0 = vers +z), coin bas gauche vu de face en `p`. */
function maison(L: Liste, p: V3, ry: number, l: number, h: number, c: string, prof = 8): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [l / 2, h / 2, -prof / 2], [l, h, prof], c, "mat", undefined, M);
  bx(L, [l / 2, h + 0.15, -prof / 2], [l + 0.4, 0.3, prof + 0.4], "#FFFFFF", "mat", undefined, M);
  bx(L, [l / 2, 0.35, 0.06], [l, 0.7, 0.12], "#E8E0D0", "mat", undefined, M);
  const n = Math.max(1, Math.floor(l / 3.2));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((h - 1.5) / 3.1));
  const vol = ["#FFFFFF", "#2E7AE8", "#FFE14A", "#FF7AB8"][Math.floor(alea(l + h) * 4)];
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pas;
      if (e === 0 && i === Math.floor(n / 2)) {
        bx(L, [x, 1.6, 0.06], [1.8, 3.2, 0.12], alea(l + i) > 0.5 ? "#2E7AC8" : "#C83A5A", "lisse", undefined, M);
        bx(L, [x + 0.55, 1.6, 0.16], [0.14, 0.14, 0.1], "#E8B030", "metal", undefined, M);
        continue;
      }
      const W = tr(M, [x, 2.2 + e * 3.1, 0]);
      fenetre(L, W, 1.2, 1.5);
      volets(L, W, 1.2, 1.5, vol);
      if (e > 0 && (i + e) % 2 === 0) bx(L, [x, 2.2 + e * 3.1 - 0.95, 0.55], [1.9, 0.12, 0.9], "#FFFFFF", "lisse", undefined, M);
    }
}
function lampadaire(L: Liste, p: V3): void {
  bx(L, [p[0], 0.25, p[2]], [0.5, 0.5, 0.5], "#1E5A8A", "metal");
  bx(L, [p[0], 2.6, p[2]], [0.18, 4.8, 0.18], "#1E5A8A", "metal");
  bx(L, [p[0], 5.15, p[2]], [0.6, 0.7, 0.6], "#FFF6D0", "lum", undefined, null, 1.05);
  bx(L, [p[0], 5.6, p[2]], [0.8, 0.18, 0.8], "#1E5A8A", "metal");
}
/** Palmier en blocs (tronc en segments inclinés, palmes). */
function palmier(L: Liste, p: V3, h = 1, g = 0): void {
  const M = tr(null, p, [0, g * 1.7, 0], h);
  let x = 0;
  let y = 0;
  for (let i = 0; i < 8; i++) {
    x += 0.12 * Math.sin(g + i * 0.3);
    bx(L, [x, y + 0.45, 0], [0.55 - i * 0.02, 0.85, 0.55 - i * 0.02], i % 2 ? "#9A6A3A" : "#AE7E48", "mat", [0, i * 0.3, 0.04], M);
    y += 0.82;
  }
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * 2 * PI + g;
    bx(L, [x + 1.1 * Math.cos(a), y + 0.1, 1.1 * Math.sin(a)], [2.6, 0.14, 0.7], k % 2 ? "#2FAA4A" : "#3EC45A", "mat", [0, -a, -0.35], M);
  }
  bx(L, [x, y, 0], [0.5, 0.4, 0.5], "#5A3A1A", "mat", undefined, M);
}
function poteau(L: Liste, p: V3, corde: [number, number] | null, c = "#E0101E"): void {
  bx(L, [p[0], 0.06, p[2]], [0.44, 0.12, 0.44], "#C8A040", "metal");
  bx(L, [p[0], 0.5, p[2]], [0.1, 0.9, 0.1], "#D8B048", "metal");
  bx(L, [p[0], 0.98, p[2]], [0.18, 0.1, 0.18], "#D8B048", "metal");
  if (corde) {
    const [dx, dz] = corde;
    const l = Math.hypot(dx, dz);
    bx(L, [p[0] + dx / 2, 0.82, p[2] + dz / 2], [0.08, 0.08, l], c, "mat", [0, Math.atan2(dx, dz), 0]);
  }
}
/** Rangée de poteaux à ruban de A à B. */
function rubans(L: Liste, a: V3, b: V3, n: number, c = "#E0101E"): void {
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p: V3 = [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u];
    poteau(L, p, i < n ? [(b[0] - a[0]) / n, (b[2] - a[2]) / n] : null, c);
  }
}
/** Panneau « INTERDIT DE S'ASSEOIR SANS PERMIS » sur pied. */
function panneauInterdit(L: Liste, p: V3, ry: number): void {
  bx(L, [p[0], 0.06, p[2]], [0.6, 0.12, 0.6], "#3A3A44", "metal");
  bx(L, [p[0], 1.3, p[2]], [0.12, 2.6, 0.12], "#3A3A44", "metal");
  const h = 1.8;
  plaque2(L, [p[0], 2.6 + h / 2 - 0.4, p[2]], [h * RATIO_INTERDIT, h], texInterdit(), ry);
}
/** Le BANC de la place (lattes de bois, pieds de béton), assise à H_ASSISE. */
function banc(L: Liste, p: V3, l: number): void {
  for (const x of [-l / 2 + 0.3, l / 2 - 0.3]) {
    bx(L, [p[0] + x, 0.18, p[2]], [0.28, 0.36, 0.8], "#C8C2B8", "mat");
    bx(L, [p[0] + x, 0.75, p[2] - 0.42], [0.22, 0.9, 0.18], "#C8C2B8", "mat");
  }
  for (let i = 0; i < 3; i++) bx(L, [p[0], 0.38, p[2] + 0.28 - i * 0.28], [l, 0.06, 0.24], BOIS, "lisse");
  for (let i = 0; i < 2; i++) bx(L, [p[0], 0.86 + i * 0.3, p[2] - 0.45], [l, 0.2, 0.06], BOIS, "lisse");
}
/** Le chien (beige, gros nez) assis ; `carte` : la carte rose dans la gueule. */
function chienB(L: Liste, M: M4, T: number, carte: boolean): void {
  const BR = "#E8C08A";
  bx(L, [0, 0.42, -0.05], [0.42, 0.5, 0.5], BR, "mat", [-0.45, 0, 0], M);
  bx(L, [0, 0.82, 0.12], [0.4, 0.38, 0.4], BR, "mat", undefined, M);
  bx(L, [0, 0.75, 0.38], [0.22, 0.18, 0.2], "#F8E4C4", "mat", undefined, M);
  bx(L, [0, 0.8, 0.49], [0.1, 0.08, 0.04], "#17171C", "lisse", undefined, M);
  for (const s of [1, -1]) {
    bx(L, [s * 0.1, 0.92, 0.325], [0.07, 0.07, 0.02], "#17171C", "lisse", undefined, M);
    bx(L, [s * 0.22, 0.88, 0.1], [0.08, 0.32, 0.18], "#A8784A", "mat", [0, 0, s * 0.3], M);
    bx(L, [s * 0.12, 0.2, 0.2], [0.11, 0.4, 0.11], BR, "mat", undefined, M);
    bx(L, [s * 0.15, 0.08, -0.2], [0.13, 0.16, 0.34], BR, "mat", undefined, M);
  }
  bx(L, [0, 0.3, -0.38], [0.07, 0.07, 0.34], BR, "mat", [0.4 + 0.2 * Math.sin(T * 12), 0.5 * Math.sin(T * 12), 0], M);
  bx(L, [0, 0.64, 0.14], [0.42, 0.07, 0.42], "#E0202A", "lisse", undefined, M);
  if (carte) {
    const G = tr(M, [0, 0.72, 0.6], [0, 0, 0.05 * Math.sin(T * 7)]);
    pq(L, [0, 0, 0.01], [0.46, 0.46 / RATIO_CARTE], texCarte(), { M: G, alpha: true, rug: 0.45 });
    pq(L, [0, 0, -0.01], [0.46, 0.46 / RATIO_CARTE], texCarte(), { M: G, alpha: true, rug: 0.45, r: [0, PI, 0] });
  }
}
/** Le pigeon sur son tabouret miniature (il hoche la tête). */
function pigeonB(L: Liste, p: V3, T: number, carte: boolean): void {
  const M = tr(null, p, [0, 0.4, 0]);
  bx(L, [0, 0.16, 0], [0.06, 0.32, 0.06], "#C8CCD4", "metal", undefined, M);
  bx(L, [0, 0.34, 0], [0.32, 0.05, 0.32], "#FF7AB8", "lisse", undefined, M);
  const h = 0.04 * Math.abs(Math.sin(T * 6));
  const P = tr(M, [0, 0.37, 0], [0, 0, 0], 1.4);
  bx(L, [0, 0.12, 0], [0.18, 0.18, 0.3], "#9AA0B0", "mat", undefined, P);
  bx(L, [0, 0.27 + h, 0.12 + h], [0.13, 0.13, 0.13], "#7A8090", "mat", undefined, P);
  bx(L, [0, 0.26 + h, 0.2 + h], [0.05, 0.03, 0.06], "#F2A23A", "lisse", undefined, P);
  bx(L, [0, 0.16, 0.1], [0.14, 0.06, 0.06], "#5AB090", "mat", undefined, P);
  for (const s of [1, -1]) bx(L, [s * 0.045, 0.3 + h, 0.185 + h], [0.025, 0.025, 0.01], "#E8502A", "lisse", undefined, P);
  if (carte) pq(L, [0, 0.27 + h, 0.32], [0.22, 0.22 / RATIO_CARTE], texCarte(), { M: P, alpha: true, rug: 0.45 });
}

// ================================================================== 0. LA PLACE DE DEBOUT-LES-BAINS
function place(L: Liste): void {
  // sols : la place pavée, la promenade, le sable, la mer
  sol(L, OUEST, PLAGE.x, NORD, SUD, texPaves(13, 7));
  sol(L, PLAGE.x, EST, -8, SUD, texPaves(6, 6));
  sol(L, PLAGE.x, 220, PLAGE.zMer, -8, texSable(20, 3));
  sol(L, 15, 220, -260, PLAGE.zMer, texMer(40, 40), -0.15, 0.25);
  bx(L, [PLAGE.x + 0.1, 0.15, -8.15], [0.3, 0.3, 0.3], "#D8D0C0", "mat");
  bx(L, [(PLAGE.x + EST) / 2, 0.2, -8.2], [EST - PLAGE.x, 0.4, 0.3], "#F2F2EC", "lisse");
  // façades nord
  for (const m of MAISONS_N) maison(L, [m.x0, 0, NORD], 0, m.x1 - m.x0, m.h, m.c);
  prefecture(L);
  cafe(L);
  // façades sud (contrechamps) et ouest
  for (const m of MAISONS_S) maison(L, [m.x1, 0, SUD], PI, m.x1 - m.x0, m.h, m.c);
  maison(L, [OUEST, 0, SUD], PI / 2, SUD - NORD, 10, "#FF8A6A");
  // la plage : cabines rayées, parasols, palmiers, phare au loin
  for (const [x, z, c] of CABINES) {
    bx(L, [x, 1.4, z], [2.2, 2.8, 2.0], "#FFFFFF", "mat");
    pq(L, [x, 1.4, z + 1.02], [2.2, 2.8], texRayures(c, 8), { rug: 0.8 });
    bx(L, [x, 3.0, z], [2.5, 0.3, 2.3], c, "mat");
    bx(L, [x, 3.35, z], [1.6, 0.4, 1.6], c, "mat");
  }
  const cols = ["#E8304A", "#FFE14A", "#2E7AE8", "#2FB55A", "#FF7AB8"];
  for (let i = 0; i < 7; i++) {
    const x = 20 + i * 4.2;
    const z = -25 - 2 * alea(i);
    bx(L, [x, 1.2, z], [0.1, 2.4, 0.1], "#FFFFFF", "metal");
    bx(L, [x, 2.45, z], [2.4, 0.25, 2.4], cols[i % cols.length], "mat", [0, i, 0]);
    bx(L, [x, 2.62, z], [1.4, 0.2, 1.4], cols[(i + 2) % cols.length], "mat", [0, i, 0]);
  }
  bx(L, [70, 4, -70], [4, 8, 4], "#FFFFFF", "mat");
  bx(L, [70, 9, -70], [4.2, 2, 4.2], "#E0202A", "mat");
  bx(L, [70, 10.5, -70], [3, 1, 3], "#FFF6C0", "lum", undefined, null, 1.1);
  for (const [i, [x, z]] of PALMIERS.entries()) palmier(L, [x, 0, z], 1.05, i);
  for (const [x, z] of LAMPES) lampadaire(L, [x, 0, z]);
  for (const [x, z, ry] of PANNEAUX) panneauInterdit(L, [x, 0, z], ry);
  // le BANC (scellé : lui ne partira pas à la benne)
  banc(L, BANC.p, BANC.l);
  // la BENNE géante jaune
  benne(L);
  // fanions au-dessus de la place
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 16; i++) {
      const u = i / 15;
      const x = -20 + u * 34;
      bx(L, [x, 7.6 - 1.0 * Math.sin(PI * u) + k * 0.5, -10 + k * 18], [0.5, 0.55, 0.04], ["#FF4A8A", "#FFD21A", "#3AC8FF", "#7AE84A"][(i + k) % 4], "mat", [0, 0, 0.2]);
    }
  }
  // tables de la terrasse (les chaises sont des meubles animés)
  for (const [x, z] of TABLES) {
    bx(L, [x, 0.04, z], [0.6, 0.08, 0.6], "#3A3A44", "metal");
    bx(L, [x, 0.5, z], [0.12, 0.9, 0.12], "#3A3A44", "metal");
    bx(L, [x, 0.98, z], [1.2, 0.07, 1.2], "#FFFFFF", "lisse");
    bx(L, [x + 0.2, 1.1, z + 0.1], [0.18, 0.18, 0.18], "#FFFFFF", "lisse");
  }
  // le parasol de la terrasse
  for (const [x, z] of [[7.3, -9.3], [12.3, -9.3]] as Array<[number, number]>) {
    bx(L, [x, 1.6, z], [0.12, 3.2, 0.12], "#FFFFFF", "metal");
    bx(L, [x, 3.2, z], [3.6, 0.2, 3.6], "#E8304A", "mat");
    bx(L, [x, 3.38, z], [2.2, 0.18, 2.2], "#FFFFFF", "mat");
  }
}
function prefecture(L: Liste): void {
  const { x0, x1, h, porte } = PREF;
  const z = NORD;
  const ROSE = "#FF9AC8";
  bx(L, [(x0 + x1) / 2, h / 2, z - 5], [x1 - x0, h, 10], ROSE, "mat");
  bx(L, [(x0 + x1) / 2, h + 0.3, z - 5], [x1 - x0 + 0.6, 0.6, 10.6], "#FFFFFF", "mat");
  // fronton à gradins
  for (let i = 0; i < 3; i++) bx(L, [(x0 + x1) / 2, h + 0.9 + i * 0.6, z - 0.5], [x1 - x0 - 2 - i * 3.4, 0.6, 1.0], i % 2 ? "#FFFFFF" : ROSE, "mat");
  // marches
  for (let i = 0; i < 3; i++) bx(L, [porte, 0.12 + i * 0.24 - 0.12, z + 1.6 - i * 0.5], [6.2 - i * 0.6, 0.24 + i * 0.24, 0.5], "#F4E8E0", "mat");
  // colonnes
  for (const x of [x0 + 1.2, porte - 3.2, porte + 3.2, x1 - 1.2]) {
    bx(L, [x, h / 2, z + 0.7], [0.9, h - 1.2, 0.9], "#FFFFFF", "lisse");
    bx(L, [x, 0.3, z + 0.7], [1.3, 0.6, 1.3], "#F4E8E0", "lisse");
    bx(L, [x, h - 0.75, z + 0.7], [1.3, 0.5, 1.3], "#F4E8E0", "lisse");
  }
  // la porte (double, dorée)
  bx(L, [porte, 2.0, z + 0.1], [2.8, 4.0, 0.2], "#C8466A", "lisse");
  bx(L, [porte, 2.0, z + 0.22], [0.08, 4.0, 0.06], "#F2B630", "metal");
  for (const s of [1, -1]) bx(L, [porte + s * 0.35, 2.0, z + 0.26], [0.1, 0.4, 0.06], "#F2B630", "metal");
  bx(L, [porte, 4.2, z + 0.14], [3.2, 0.3, 0.3], "#FFFFFF", "lisse");
  // fenêtres
  for (const x of [x0 + 2.6, x1 - 2.6])
    for (const y of [2.6, 6.4]) {
      const W = tr(null, [x, y, z]);
      fenetre(L, W, 1.3, 2.0, "#FFFFFF", "#9AD8F4");
    }
  // l'ENSEIGNE « PRÉFECTURE DE L'ASSISE »
  const eh = 1.15;
  const ew = 11.0;
  bx(L, [(x0 + x1) / 2, 8.6, z + 0.25], [ew + 0.3, eh + 0.3, 0.3], "#C8105A", "lisse");
  pq(L, [(x0 + x1) / 2, 8.6, z + 0.42], [ew, eh], texEnseigne("PRÉFECTURE DE L'ASSISE", "#FFF4FA", "#C8105A", "#C8105A", ew / eh), { rug: 0.45 });
  // pictogrammes chaise barrée de chaque côté de la porte
  for (const s of [1, -1]) pq(L, [porte + s * 2.0, 5.3, z + 0.25], [1.1, 1.1], texPicto(), { alpha: true, rug: 0.5 });
}
function cafe(L: Liste): void {
  const { x0, x1, h } = CAFE;
  const z = NORD;
  bx(L, [(x0 + x1) / 2, h / 2, z - 4], [x1 - x0, h, 8], "#FFE14A", "mat");
  bx(L, [(x0 + x1) / 2, h + 0.15, z - 4], [x1 - x0 + 0.4, 0.3, 8.4], "#FFFFFF", "mat");
  bx(L, [(x0 + x1) / 2, 0.35, z + 0.06], [x1 - x0, 0.7, 0.12], "#D8C898", "mat");
  // vitrine et porte
  bx(L, [(x0 + x1) / 2 + 1.5, 1.9, z + 0.08], [7.5, 2.8, 0.16], "#9AD8F4", "lisse");
  bx(L, [x0 + 1.6, 1.75, z + 0.08], [1.8, 3.5, 0.16], "#2E7AE8", "lisse");
  // l'auvent rayé rouge et blanc
  const n = 18;
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) bx(L, [x0 + (i + 0.5) * w, 4.1, z + 0.75], [w + 0.01, 0.1, 1.7], i % 2 ? "#FFFFFF" : "#E8304A", "mat", [0.38, 0, 0]);
  bx(L, [(x0 + x1) / 2, 3.68, z + 1.52], [x1 - x0, 0.32, 0.06], "#E8304A", "mat");
  // enseigne « CAFÉ DU REPOS »
  const eh = 1.0;
  bx(L, [(x0 + x1) / 2, 5.4, z + 0.2], [eh * RATIO_ENS + 0.24, eh + 0.24, 0.3], "#2E7AE8", "lisse");
  pq(L, [(x0 + x1) / 2, 5.4, z + 0.37], [eh * RATIO_ENS, eh], texEnseigne("CAFÉ DU REPOS", "#FFFFFF", "#2E7AE8", "#2E7AE8"), { rug: 0.5 });
  // étage
  for (const x of [x0 + 2.5, (x0 + x1) / 2, x1 - 2.5]) {
    const W = tr(null, [x, 7.0, z]);
    fenetre(L, W, 1.3, 1.6);
    volets(L, W, 1.3, 1.6, "#2E7AE8");
  }
  pq(L, [x1 - 0.9, 2.2, z + 0.2], [1.0, 1.0], texPicto(), { alpha: true, rug: 0.5 });
}
function benne(L: Liste): void {
  const [x, , z] = BENNE.p;
  const [lx, h, lz] = BENNE.s;
  const J = "#FFC81A";
  bx(L, [x, 0.25, z], [lx - 0.4, 0.3, lz], "#3A3A44", "metal");
  bx(L, [x, 0.48, z], [lx - 0.2, 0.16, lz - 0.2], J, "mat");
  for (const s of [1, -1]) bx(L, [x, h / 2 + 0.2, z + s * (lz / 2 - 0.08)], [lx, h - 0.4, 0.16], J, "mat");
  for (const s of [1, -1]) bx(L, [x + s * (lx / 2 - 0.12), h / 2 + 0.2, z], [0.16, h - 0.4, lz], J, "mat", [0, 0, s * 0.25]);
  bx(L, [x, h, z + lz / 2], [lx + 0.2, 0.16, 0.24], "#E8A810", "mat");
  bx(L, [x, h, z - lz / 2], [lx + 0.2, 0.16, 0.24], "#E8A810", "mat");
  // bandes noires et jaunes, inscription
  for (let i = 0; i < 6; i++) bx(L, [x - lx / 2 + 0.5 + i * 0.8, 0.75, z + lz / 2 + 0.03], [0.35, 0.3, 0.04], "#17171C", "mat", [0, 0, 0.6]);
  pq(L, [x, 1.55, z + lz / 2 + 0.1], [3.2, 0.62], texEnseigne("BENNE MUNICIPALE", J, "#17171C", "#17171C", 3.2 / 0.62), { rug: 0.6 });
  for (const s of [1, -1]) bx(L, [x + s * 1.6, 0.2, z + s * 0.9], [0.5, 0.5, 0.2], "#17171C", "lisse", [PI / 2, 0, 0]);
}

// ================================================================== 1. LA PRÉFECTURE : SALLE DES ÉPREUVES
function salle(L: Liste): void {
  const o = LL(1, 0, 0, 0);
  const P = (x: number, y: number, z: number): V3 => [o[0] + x, y, o[2] + z];
  const { x0, x1, z0, h } = SALLE;
  const z1 = 16;
  const MUR = "#FFB8D4";
  sol(L, o[0] + x0, o[0] + x1, o[2] + z0, o[2] + z1, texDamier(16, 13), 0, 0.4);
  bx(L, P((x0 + x1) / 2, h / 2, z0 - 0.3), [x1 - x0 + 1.2, h, 0.6], MUR, "mat");
  for (const x of [x0 - 0.3, x1 + 0.3]) bx(L, P(x, h / 2, (z0 + z1) / 2), [0.6, h, z1 - z0], MUR, "mat");
  bx(L, P((x0 + x1) / 2, h + 0.2, (z0 + z1) / 2), [x1 - x0 + 1.2, 0.4, z1 - z0 + 0.6], "#FFF4F8", "sans");
  // lambris et plinthes
  bx(L, P((x0 + x1) / 2, 0.7, z0 + 0.06), [x1 - x0, 1.4, 0.12], "#E8508A", "lisse");
  bx(L, P((x0 + x1) / 2, 1.45, z0 + 0.14), [x1 - x0, 0.12, 0.12], "#FFFFFF", "lisse");
  for (const [x, sg] of [[x0, 1], [x1, -1]] as Array<[number, number]>) {
    bx(L, P(x + sg * 0.06, 0.7, (z0 + z1) / 2), [0.12, 1.4, z1 - z0], "#E8508A", "lisse");
    // fenêtres latérales (lumière)
    for (const z of [-5, 2]) bx(L, P(x + sg * 0.12, 4.6, z), [0.1, 3.2, 2.6], "#E8F8FF", "lum", undefined, null, 1.15);
  }
  // néons
  for (let i = 0; i < 4; i++)
    for (const z of [-5, 2]) {
      bx(L, P(-12 + i * 8, h - 0.2, z), [3.0, 0.12, 0.4], "#F4FAFF", "lum", undefined, null, 1.5);
      bx(L, P(-12 + i * 8, h - 0.08, z), [3.2, 0.1, 0.55], "#C8CCD4", "metal");
    }
  // la banderole « SALLE DES ÉPREUVES »
  const bh = 0.9;
  bx(L, P(0, 9.02, z0 + 0.12), [9.4, bh + 0.2, 0.2], "#C8105A", "lisse");
  pq(L, P(0, 9.02, z0 + 0.25), [9.2, bh], texEnseigne("SALLE DES ÉPREUVES", "#FFFFFF", "#C8105A", "#C8105A", 9.2 / bh), { rug: 0.45 });
  // le CHRONOMÈTRE GÉANT (cadran ; aiguille et chiffres : accessoires)
  const [cx, cy] = CHRONO.p;
  bx(L, P(cx, cy, z0 + 0.2), [CHRONO.r * 2 + 0.4, CHRONO.r * 2 + 0.4, 0.4], "#7C828E", "lisse");
  bx(L, P(cx, cy + CHRONO.r + 0.3, z0 + 0.2), [0.6, 0.2, 0.3], "#C8CCD4", "metal");
  bx(L, P(cx, cy + CHRONO.r + 0.47, z0 + 0.2), [1.0, 0.14, 0.32], "#E0101E", "lisse");
  pq(L, P(cx, cy, z0 + 0.42), [CHRONO.r * 2, CHRONO.r * 2], texCadran(), { alpha: true, rug: 0.4 });
  bx(L, P(cx, cy - CHRONO.r - 0.95, z0 + 0.2), [2.9, 1.2, 0.3], "#2A2A34", "lisse");
  // le GUICHET 3 (mur du fond, ouest)
  const [gx, , gz] = GUICHET3;
  bx(L, P(gx, 0.6, gz + 0.6), [3.2, 1.2, 0.8], "#FFFFFF", "lisse");
  bx(L, P(gx, 1.25, gz + 0.6), [3.4, 0.1, 1.0], "#E8508A", "lisse");
  bx(L, P(gx, 2.4, z0 + 0.15), [2.6, 2.0, 0.1], "#BFE8F8", "lisse");
  bx(L, P(gx, 2.4, z0 + 0.12), [2.9, 2.3, 0.06], "#FFFFFF", "lisse");
  bx(L, P(gx, 4.1, z0 + 0.18), [2.6, 0.95, 0.2], "#2E7AE8", "lisse");
  pq(L, P(gx, 4.1, z0 + 0.3), [2.4, 0.8], texEnseigne("GUICHET 3", "#2E7AE8", "#FFFFFF", "#FFFFFF", 3.0), { rug: 0.5 });
  // les chaises de toutes les formes, EXPOSÉES au mur comme des trophées (signature)
  const expo: Array<[number, "chaise" | "tabouret" | "fauteuil" | "pouf", string]> = [
    [-6.5, "chaise", "#FFE14A"],
    [-4.2, "tabouret", "#3FD0C8"],
    [5.0, "chaise", "#2E7AE8"],
    [7.2, "pouf", "#FF7AB8"],
  ];
  for (const [x, s, c] of expo) {
    bx(L, P(x, 4.2, z0 + 0.15), [1.6, 0.12, 0.6], "#FFFFFF", "lisse");
    meubleB(L, s, c, tr(null, P(x, 4.26, z0 + 0.5)));
    pq(L, P(x, 6.6, z0 + 0.1), [0.8, 0.8], texPicto(), { alpha: true, rug: 0.5 });
  }
  // zone A : contour en pointillés de la chaise invisible, pupitre du jury (feuille)
  pq(L, P(INVISIBLE[0], 0.03, INVISIBLE[2] - 0.15), [1.2, 1.2], texPointilles(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.6 });
  const [px, , pz] = PUPITRE;
  bx(L, P(px, 0.55, pz), [1.6, 1.1, 0.9], "#C8105A", "lisse");
  bx(L, P(px, 1.14, pz), [1.8, 0.08, 1.1], "#FFFFFF", "lisse");
  pq(L, P(px - 0.2, 1.19, pz + 0.05), [0.6, 0.8], texFeuille(), { r: [-PI / 2, 0, 0.2], rug: 0.8 });
  rubans(L, P(INVISIBLE[0] - 2.4, 0, INVISIBLE[2] - 2.2), P(INVISIBLE[0] + 2.0, 0, INVISIBLE[2] - 2.2), 3);
  // zone B : le cercle des 4 chaises musicales (tapis rond)
  pq(L, P(CERCLE.c[0], 0.03, CERCLE.c[1]), [7.4, 7.4], texPicto(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.7 });
  for (let j = 0; j < 4; j++) {
    const ch = chaiseCercle(j);
    meubleB(L, "chaise", ["#FF3FA8", "#3AE84A", "#9A4AFF", "#FF8A1A"][j], tr(null, P(ch.x, 0, ch.z), [0, ch.ry, 0]));
  }
  // zone C : l'estrade (marches) et ses rubans
  const [ex, , ez] = ESTRADE.p;
  const [sx, sy, sz] = ESTRADE.s;
  bx(L, P(ex, sy / 2, ez), [sx, sy, sz], "#2E7AE8", "lisse");
  bx(L, P(ex, sy + 0.02, ez), [sx - 0.3, 0.04, sz - 0.3], "#FFE14A", "mat");
  bx(L, P(ex, sy / 4, ez + sz / 2 + 0.3), [1.6, sy / 2, 0.6], "#2E7AE8", "lisse");
  rubans(L, P(ex + sx / 2 + 0.8, 0, ez - sz / 2), P(ex + sx / 2 + 0.8, 0, ez + sz / 2 + 1.5), 2);
  // plantes en pot
  for (const x of [x0 + 0.9, x1 - 0.9]) {
    bx(L, P(x, 0.45, z0 + 0.9), [1.0, 0.9, 1.0], "#E86A3A", "mat");
    bx(L, P(x, 1.7, z0 + 0.9), [1.4, 1.8, 1.4], "#3EAA4A", "mat", [0, 0.4, 0]);
  }
  void TABOURET;
}

const memo = new WeakMap<object, Liste>();
export function decor(d: DonneesE): Liste {
  let Lst = memo.get(d.e);
  if (!Lst) {
    Lst = liste();
    place(Lst);
    salle(Lst);
    memo.set(d.e, Lst);
  }
  return Lst;
}

// ================================================================== ACCESSOIRES
/** Où le caoutchouc du tampon touche, au coup `c` (calculé sur la pose réelle de l'inspectrice). */
export function pointCoup(d: DonneesE, c: Coup): V3 | null {
  const a = acteur(d, c.t + 0.01, "inspectrice");
  return a ? faceTampon(a) : null;
}
/** Hauteur de la surface frappée. */
const Y_CIBLE: Record<Coup["cible"], number> = { banc: H_ASSISE + 0.02, pupitre: 1.2, parquet: 0.04, tabouret: ESTRADE.s[1] + H_ASSISE + 0.06, front: 0, pv: 0 };
function marque(L: Liste, p: V3, ry: number, k = 1): void {
  pq(L, p, [0.62 * k, (0.62 * k) / RATIO_MARQUE], texMarque(), { r: [-PI / 2, 0, ry], alpha: true, rug: 0.7 });
}
export function accessoires(d: DonneesE, T: number, cam: V3, mini = false): Liste {
  const Lst = liste();
  const e = d.e;
  const s = sceneA(e, T);
  const lieu = LIEU_S[s];
  if (mini) {
    // la miniature : la chaise interdite sous Lucien
    meubleB(Lst, "chaise", "#FFC81A", tr(null, MINI.chaise, [0, MINI.chaiseRy, 0]));
    return Lst;
  }
  if (lieu === 0) {
    // ---- les meubles de la place (terrasse, tabourets, fauteuil, poufs, canapé, transat, mini-chaise du chien)
    for (const m of meubles(d, T)) {
      if (m.id === DERNIERE && s === 7 && m.etat !== "benne") continue;
      if (m.etat === "benne" && s < 5) continue;
      meubleB(Lst, m.sorte, m.c, tr(null, m.p, [m.r[0], m.ry, m.r[2]]));
    }
    // la DERNIÈRE CHAISE de la ville, posée (S8)
    const dc = derniereChaise(d, T);
    if (dc) meubleB(Lst, "chaise", "#F2C21A", tr(null, dc.p, [0, dc.ry, 0]));
    // le chien sur sa mini-chaise (par terre une fois la chaise partie)
    const mc = meubles(d, T).find((m) => m.id === "mc");
    const assisChaise = !mc || mc.etat === "place";
    chienB(Lst, tr(null, [CHIEN[0], assisChaise ? 0.4 : 0, CHIEN[2] + 0.05], [0, -0.15, 0], 1.25), T, s === 1 && T >= e.carteC - 0.1 && T < e.ils + 1.0);
    pigeonB(Lst, [PIGEON[0], 0, PIGEON[2]], T, s === 1 && T >= e.chien - 0.1);
    // la marque du tampon sur le banc
    if (T >= e.coup1) {
      const p = pointCoup(d, coups(e)[0]);
      if (p) marque(Lst, [p[0], Y_CIBLE.banc, Math.max(BANC.p[2] - 0.3, Math.min(BANC.p[2] + 0.3, p[2]))], 0.15);
    }
  } else {
    // ---- la salle des épreuves : le chronomètre (aiguille + chiffres), le tabouret à une patte, les marques
    const o = LL(1, 0, 0, 0);
    const sec = chrono(d, T);
    const [cx, cy] = CHRONO.p;
    const a = ((60 - sec) / 60) * 2 * PI;
    const Mh = tr(null, [o[0] + cx, cy, o[2] + SALLE.z0 + 0.46], [0, 0, -a]);
    bx(Lst, [0, CHRONO.r * 0.4, 0], [0.12, CHRONO.r * 0.85, 0.04], "#E0101E", "lisse", undefined, Mh);
    bx(Lst, [0, 0, 0.02], [0.3, 0.3, 0.05], "#17171C", "lisse", undefined, Mh);
    pq(Lst, [o[0] + cx, cy - CHRONO.r - 0.95, o[2] + SALLE.z0 + 0.37], [2.6, 2.6 / RATIO_NUM], texNum(s === 2 || s === 4 ? sec : 60), { lum: 1.3 });
    // le tabouret à une patte (il vacille avec Lucien, tombe… et se relève tout seul)
    const tb = tabouretS(d, T);
    const Mt = tr(null, [o[0] + TABOURET[0] + (s === 4 && T >= e.assis5 && T < e.tombe5 ? 0.25 * (tb.a * 0.5) : 0), TABOURET[1], o[2] + TABOURET[2]], [tb.rx, 0, tb.a]);
    meubleB(Lst, "tabouret", "#E0202A", Mt, s === 4 && T >= e.coup5);
    // les marques : la feuille du pupitre (S3), le parquet à côté du nez de Lucien (S4)
    for (const c of coups(e)) {
      if (T < c.t || sceneA(e, c.t) !== s) continue;
      if (c.cible !== "pupitre" && c.cible !== "parquet") continue;
      const p = pointCoup(d, c);
      if (p) marque(Lst, [p[0], Y_CIBLE[c.cible], p[2]], c.cible === "pupitre" ? 0.2 : -0.3, c.cible === "pupitre" ? 0.85 : 1.2);
    }
    // les notes de musique du manège (S4) qui flottent au-dessus du cercle
    if (s === 3 && T >= e.manege4 && T < e.stop4 + 0.1) {
      for (let i = 0; i < 6; i++) {
        const u = (T * 0.6 + i / 6) % 1;
        const an = i * 1.3 + T * 0.8;
        const p = LL(1, CERCLE.c[0] + 3.2 * Math.sin(an), 3.0 + 2.2 * u, CERCLE.c[1] + 3.2 * Math.cos(an));
        const M = tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0]);
        bx(Lst, [0, 0, 0], [0.32, 0.24, 0.06], "#17171C", "lisse", undefined, M);
        bx(Lst, [0.13, 0.38, 0], [0.06, 0.8, 0.06], "#17171C", "lisse", undefined, M);
        bx(Lst, [0.26, 0.7, 0], [0.26, 0.1, 0.06], "#17171C", "lisse", [0, 0, -0.5], M);
      }
    }
  }
  // ---- l'ÉTOILE D'IMPACT au coup de tampon (tournée vers la caméra)
  const im = impact(e, T);
  if (im.c && im.k > 0.05 && im.c.cible !== "pv") {
    let p = pointCoup(d, im.c);
    if (im.c.cible === "front") {
      const l = acteur(d, T, "lucien");
      if (l) p = [p ? p[0] : l.p[0], p ? p[1] : 1.6, p ? p[2] : l.p[2]];
    }
    if (p) {
      const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
      const k = 0.6 + 1.4 * (1 - im.k);
      pq(Lst, [p[0], p[1] + 0.1, p[2]], [k, k], texBoum(), { r: [0, ry, (T - im.c.t) * 3], alpha: true, brut: 1.4, opac: Math.min(1, im.k * 1.6) });
    }
  }
  // ---- fumée des pieds (S1), poussière des chutes et de l'avalanche
  for (const f of fumees(d, T)) if (f.o > 0.05) pq(Lst, f.p, [f.r * 2, f.r * 2], texBoum(), { r: [0, Math.atan2(cam[0] - f.p[0], cam[2] - f.p[2]), f.r * 7], alpha: true, opac: f.o * 0.4, brut: 1.0, dessus: false }), bx(Lst, f.p, [f.r, f.r, f.r], "#F4F4F4", "mat", [f.r * 5, f.r * 3, 0]);
  for (const p of poussieres(d, T)) if (p.o > 0.05) bx(Lst, p.p, [p.r * p.o * 1.4, p.r * p.o * 1.4, p.r * p.o * 1.4], "#E8DCC8", "mat", [p.r * 3, p.r * 5, 0]);
  return Lst;
}
export { SUD };
