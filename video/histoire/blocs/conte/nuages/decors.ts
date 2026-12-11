/**
 * « Règle n°8 » (nuages) — les décors (listes de boîtes et de plaques, cf. objets.tsx) et tout ce qui bouge autour des personnages : nuages personnels,
 * pluies d'objets, nuage noir du narrateur et ses éclairs muets, traînée grise, pluie de papiers du jardin, porte, éclat doré final.
 *   lieu 0 : la rue à colombages (pavés mouillés, réverbères, boulangerie, panneau « RÈGLE N°8 »), le quai et la rivière, le pont de pierre, la colline,
 *            la maison isolée de la mère (jardin, barrière, lanterne), le panneau « RÈGLE N°9 » (scène 9) ;
 *   lieu 1 : l'intérieur : étagères jusqu'au plafond, ~ 300 bocaux étiquetés et datés, table, corde à linge où sèchent les papiers, fenêtre sur le jardin.
 */
import { E, H_NUAGE, HABITANTS, chemin, debitDe, eclair, graineDe, nuageNarr, pluie, pluiePapiers, type Act, type Chute, type DonneesN, type Objet } from "./histoire";
import { BOCAL_HEROS, COLLINE, CORDE, FENETRE, JARDIN, LANTERNE, MAISON, MAISONS, NUAGE_MAISON, PANNEAU8, PANNEAU9, PAS_BOCAL, PLATEAU, PONT, RANGEES, REVERBERES, RIVIERE, RUE, SALLE, TABLE, TROT, solY, trainee, zPorte, type Maison } from "./monde";
import { bx, pq, seg, liste, type Fam, type Liste } from "./objets";
import { H_PARA } from "./persos";
import { PI, alea, k01, tr, type V3 } from "./poses";
import { dateBocal, texEnseigne, texEtiquette, texEtiquettes, texHerbe, texPave, texRegle8, texRegle9 } from "./toile";

const BOIS = "#4A3328";

// ================================================================== Rue
function maison(L: Liste, m: Maison): void {
  const s = m.cote;
  const F = RUE.facade;
  const lz = m.za - m.zb;
  const zc = (m.za + m.zb) / 2;
  const X = (d: number) => s * (F + d);
  const j = 0.32; // encorbellement de l'étage
  // corps : rez-de-chaussée, étage en encorbellement
  bx(L, [X(RUE.prof / 2), 1.7, zc], [RUE.prof, 3.4, lz], m.mur);
  bx(L, [X(RUE.prof / 2 - j / 2), 3.4 + (m.h - 3.4) / 2, zc], [RUE.prof + j, m.h - 3.4, lz], m.mur);
  bx(L, [X(-0.05), 0.35, zc], [0.14, 0.7, lz + 0.02], "#9A958C");
  // poutres : sablière, poteaux, croix de Saint-André
  const xf = X(-j - 0.05);
  bx(L, [X(-j / 2 - 0.04), 3.4, zc], [j + 0.18, 0.22, lz + 0.04], BOIS);
  bx(L, [xf, m.h - 0.12, zc], [0.12, 0.24, lz], BOIS);
  bx(L, [xf, (3.4 + m.h) / 2 - 0.35, zc], [0.1, 0.16, lz], BOIS);
  const nb = Math.max(3, Math.round(lz / 1.6));
  const pas = lz / nb;
  for (let i = 0; i <= nb; i++) bx(L, [xf, (3.4 + m.h) / 2, m.zb + i * pas], [0.12, m.h - 3.4, 0.16], BOIS);
  // fenêtres de l'étage (une travée sur deux), croix dans les autres
  for (let i = 0; i < nb; i++) {
    const z = m.zb + (i + 0.5) * pas;
    const yw = (3.4 + m.h) / 2 + 0.25;
    if (i % 2 === 0) {
      const allume = alea(m.za * 3.1 + i) > 0.45;
      bx(L, [X(-j - 0.03), yw, z], [0.08, 1.25, pas * 0.62], "#F4EEE2");
      bx(L, [X(-j - 0.08), yw, z], [0.06, 1.05, pas * 0.48], allume ? "#FFC98A" : "#3A4658", allume ? "lum" : "lisse", undefined, null, allume ? 1.25 : undefined);
      bx(L, [X(-j - 0.11), yw, z], [0.04, 1.05, 0.06], "#F4EEE2");
      bx(L, [X(-j - 0.1), yw, z - pas * 0.38], [0.06, 1.1, pas * 0.2], m.volet);
      bx(L, [X(-j - 0.1), yw, z + pas * 0.38], [0.06, 1.1, pas * 0.2], m.volet);
      bx(L, [X(-j - 0.12), yw - 0.68, z], [0.2, 0.1, pas * 0.7], "#F4EEE2");
    } else {
      const h = m.h - 3.4 - 0.5;
      const ang = Math.atan2(pas, h);
      const l = Math.hypot(pas, h) * 0.92;
      bx(L, [xf, 3.65 + h / 2, z], [0.1, l, 0.12], BOIS, "mat", [ang, 0, 0]);
      bx(L, [xf, 3.65 + h / 2, z], [0.1, l, 0.12], BOIS, "mat", [-ang, 0, 0]);
    }
  }
  // rez-de-chaussée : porte et fenêtres (ou la vitrine de la boulangerie)
  const zp = zPorte(m);
  bx(L, [X(-0.06), 1.12, zp], [0.1, 2.3, 1.3], "#E8E0D0");
  bx(L, [X(-0.1), 1.05, zp], [0.1, 2.1, 1.05], m.boulangerie ? "#6B3E22" : m.volet, "lisse");
  bx(L, [X(-0.17), 1.05, zp + 0.32], [0.06, 0.08, 0.08], "#C9A24A", "metal");
  bx(L, [X(-0.25), 0.07, zp], [0.5, 0.14, 1.4], "#8A857C");
  if (m.boulangerie) {
    for (const dz of [-2.05, 2.05]) {
      bx(L, [X(-0.06), 1.55, zp + dz], [0.1, 1.9, 1.9], "#6B3E22");
      bx(L, [X(-0.1), 1.55, zp + dz], [0.06, 1.6, 1.6], "#FFD9A0", "lum", undefined, null, 1.35);
      for (let k = 0; k < 6; k++) bx(L, [X(-0.18), 0.95 + (k % 2) * 0.18, zp + dz - 0.6 + k * 0.24], [0.12, 0.12, 0.2], k % 3 ? "#C98A3A" : "#A86A2A", "mat", [0, 0, 0.2 * (k % 2)]);
    }
    // store rayé
    for (let k = 0; k < 10; k++) bx(L, [X(-0.65), 2.75, m.zb + 0.5 + (k + 0.5) * ((lz - 1) / 10)], [1.25, 0.1, (lz - 1) / 10], k % 2 ? "#F4EEE2" : "#C9485A", "mat", [0, 0, s * 0.32]);
    // enseigne en potence perpendiculaire à la façade (deux faces)
    const M = tr(null, [X(-1.15), 3.0, m.za - 0.9], [0, 0, 0]);
    bx(L, [s * 0.75, 0.48, 0], [1.4, 0.07, 0.07], "#232129", "metal", undefined, M);
    bx(L, [0, 0, 0], [2.0, 0.6, 0.08], "#6B3E22", "mat", undefined, M);
    pq(L, [0, 0, 0.05], [1.96, 0.42], texEnseigne("BOULANGERIE"), { M, rug: 0.7 });
    pq(L, [0, 0, -0.05], [1.96, 0.42], texEnseigne("BOULANGERIE"), { M, r: [0, PI, 0], rug: 0.7 });
  } else {
    for (const dz of [-1.75, 1.75]) {
      if (Math.abs(dz) > lz / 2 - 0.6) continue;
      bx(L, [X(-0.06), 1.6, zp + dz], [0.08, 1.2, 0.9], "#F4EEE2");
      bx(L, [X(-0.1), 1.6, zp + dz], [0.06, 1.0, 0.72], alea(zp + dz) > 0.6 ? "#FFC98A" : "#3A4658", alea(zp + dz) > 0.6 ? "lum" : "lisse", undefined, null, 1.1);
    }
  }
  // toit à redents (faîtage parallèle à la rue), cheminée
  for (let k = 0; k < 5; k++) {
    const x0 = F - 0.75 + k * 0.62;
    const x1 = F + RUE.prof + 0.3 - k * 0.62;
    bx(L, [s * ((x0 + x1) / 2), m.h + 0.22 + k * 0.42, zc], [x1 - x0, 0.44, lz + 0.5], m.toit, "mouille");
  }
  bx(L, [s * (F + RUE.prof * 0.62), m.h + 2.4, m.za - 1.3], [0.8, 2.2, 0.8], "#8A4A3A");
  bx(L, [s * (F + RUE.prof * 0.62), m.h + 3.55, m.za - 1.3], [1.0, 0.16, 1.0], "#5A3A30");
}
function reverbere(L: Liste, p: V3): void {
  bx(L, [p[0], p[1] + 0.12, p[2]], [0.44, 0.24, 0.44], "#1E2A26", "metal");
  bx(L, [p[0], p[1] + 2.3, p[2]], [0.16, 4.4, 0.16], "#23302C", "metal");
  const y = p[1] + 4.75;
  bx(L, [p[0], y - 0.38, p[2]], [0.5, 0.08, 0.5], "#23302C", "metal");
  bx(L, [p[0], y, p[2]], [0.36, 0.6, 0.36], "#FFD89A", "lum", undefined, null, 1.5);
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) bx(L, [p[0] + dx, y, p[2] + dz], [0.06, 0.66, 0.06], "#23302C", "metal");
  bx(L, [p[0], y + 0.4, p[2]], [0.6, 0.14, 0.6], "#23302C", "metal");
  bx(L, [p[0], y + 0.56, p[2]], [0.2, 0.2, 0.2], "#23302C", "metal");
}
function arbre(L: Liste, p: V3, h: number, g: number): void {
  bx(L, [p[0], p[1] + h * 0.3, p[2]], [0.5, h * 0.6, 0.5], "#5A4030");
  const v = ["#3E6E46", "#4A7A4E", "#36603E"];
  bx(L, [p[0], p[1] + h * 0.7, p[2]], [2.6, 1.9, 2.6], v[g % 3]);
  bx(L, [p[0] + 0.4, p[1] + h * 0.7 + 1.2, p[2] - 0.2], [1.8, 1.4, 1.8], v[(g + 1) % 3]);
  bx(L, [p[0] - 0.6, p[1] + h * 0.7 + 0.3, p[2] + 0.6], [1.4, 1.2, 1.4], v[(g + 2) % 3]);
}
function paveRect(L: Liste, x0: number, x1: number, z0: number, z1: number): void {
  const w = x1 - x0;
  const l = z0 - z1;
  bx(L, [(x0 + x1) / 2, -0.4, (z0 + z1) / 2], [w, 0.7, l], "#2E323A");
  pq(L, [(x0 + x1) / 2, 0.004, (z0 + z1) / 2], [w, l], texPave([w / 4, l / 4]), { r: [-PI / 2, 0, 0], rug: 0.22 });
}

function decorExterieur(): Liste {
  const L = liste();
  // ---- sol général (au-delà des maisons), chaussée pavée, trottoirs, bordures, flaques
  bx(L, [0, -0.6, -10], [160, 1.1, 120], "#3A4038");
  paveRect(L, -RUE.trot, RUE.trot, RUE.z0 + 12, RUE.z1 - 0.4);
  paveRect(L, -14, 14, RUE.z1, PONT.z0);
  for (const s of [1, -1]) {
    bx(L, [s * ((RUE.trot + RUE.facade) / 2 + 0.05), TROT - 0.3, (RUE.z0 + 12 + RUE.z1) / 2], [RUE.facade - RUE.trot + 0.1, 0.6, RUE.z0 + 12 - RUE.z1], "#7C808A", "mouille");
    bx(L, [s * (RUE.trot + 0.12), TROT - 0.28, (RUE.z0 + 12 + RUE.z1) / 2], [0.26, 0.62, RUE.z0 + 12 - RUE.z1], "#A3A7AE", "mouille");
  }
  for (let i = 0; i < 22; i++) {
    const x = (alea(i * 3.3) - 0.5) * 5.2;
    const z = RUE.z0 + 8 - alea(i * 5.9) * (RUE.z0 + 8 - RUE.z1);
    bx(L, [x, 0.012, z], [0.9 + alea(i) * 1.4, 0.02, 0.6 + alea(i * 2) * 1.0], "#27303C", "mouille", [0, alea(i * 7) * 3, 0]);
  }
  for (const m of MAISONS) maison(L, m);
  for (const p of REVERBERES) reverbere(L, p);
  // ---- panneau municipal « RÈGLE N°8 » (sur deux pieds, face à la rue)
  {
    const [x, y, z] = PANNEAU8;
    for (const dz of [-1.0, 1.0]) bx(L, [x, y + 1.3, z + dz], [0.12, 2.6, 0.12], "#23302C", "metal");
    bx(L, [x - 0.06, y + 2.55, z], [0.08, 1.62, 2.48], "#1A2238", "lisse");
    pq(L, [x + 0.005, y + 2.55, z], [2.4, 1.5], texRegle8(), { r: [0, PI / 2, 0], rug: 0.35 });
  }
  // ---- quai, garde-corps, rivière, berges
  for (let x = -14; x <= 14; x += 1.2) if (Math.abs(x) > PONT.x + 0.4) bx(L, [x, 0.55, RUE.z1 - 0.2], [0.12, 1.1, 0.12], "#23302C", "metal");
  for (const s of [1, -1]) bx(L, [s * (PONT.x + 7.6), 1.05, RUE.z1 - 0.2], [14.4, 0.08, 0.08], "#23302C", "metal");
  bx(L, [0, RIVIERE.eau - 0.5, (RIVIERE.z0 + RIVIERE.z1) / 2], [160, 1, RIVIERE.z0 - RIVIERE.z1 + 4], "#3C5868", "mouille");
  bx(L, [0, -1.6, PONT.z0 - 0.6], [160, 3.2, 1.2], "#77706A");
  bx(L, [0, -1.6, PONT.z1 + 0.6], [160, 3.2, 1.2], "#77706A");
  // ---- pont de pierre : tablier, parapets, arche en redents, piles
  const zpc = (PONT.z0 + PONT.z1) / 2;
  const lp = PONT.z0 - PONT.z1;
  bx(L, [0, -0.3, zpc], [PONT.x * 2, 0.6, lp], "#8C857C");
  pq(L, [0, 0.004, zpc], [PONT.x * 2 - 0.2, lp], texPave([1.2, lp / 4]), { r: [-PI / 2, 0, 0], rug: 0.25 });
  for (const s of [1, -1]) {
    bx(L, [s * (PONT.x - 0.2), 0.55, zpc], [0.4, 1.1, lp], "#9A938A");
    bx(L, [s * (PONT.x - 0.2), 1.15, zpc], [0.5, 0.12, lp + 0.1], "#AAA399");
  }
  for (let k = 0; k < 6; k++) {
    const l = lp - 2 - k * 2.3;
    if (l <= 0) break;
    bx(L, [0, -0.85 - k * 0.32, zpc], [PONT.x * 2 - 0.1, 0.34, l], "#8C857C");
  }
  // ---- colline : pente herbeuse (boîte inclinée), chemin de gravier, plateau
  const ang = Math.atan2(COLLINE.h, COLLINE.z0 - COLLINE.z1);
  const lc = Math.hypot(COLLINE.h, COLLINE.z0 - COLLINE.z1);
  const nY = Math.cos(ang);
  const nZ = Math.sin(ang);
  const zm = (COLLINE.z0 + COLLINE.z1) / 2;
  bx(L, [0, COLLINE.h / 2 - nY * 0.6, zm - nZ * 0.6], [120, 1.2, lc + 1.2], "#557F4E", "mat", [ang, 0, 0]);
  bx(L, [0, COLLINE.h / 2 + nY * 0.05, zm + nZ * 0.05], [2.4, 0.1, lc + 0.4], "#A89A80", "mat", [ang, 0, 0]);
  bx(L, [0, PLATEAU - 0.6, -137], [140, 1.2, 66], "#557F4E");
  pq(L, [0, PLATEAU + 0.003, -137], [140, 66], texHerbe([35, 16]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  bx(L, [0, PLATEAU + 0.03, (COLLINE.z1 + JARDIN.z0) / 2], [2.4, 0.06, JARDIN.z0 - COLLINE.z1 + 0.4], "#A89A80");
  bx(L, [0, -0.3, COLLINE.z0 + 0.6], [120, 0.6, 2.4], "#557F4E");
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1;
    const x = s * (5 + alea(i * 1.9) * 22);
    const z = COLLINE.z0 - 3 - alea(i * 4.3) * 70;
    if (z < JARDIN.z0 + 2 && z > JARDIN.z1 - 12 && Math.abs(x) < 14) continue;
    arbre(L, [x, solY(x, z), z], 4.5 + alea(i * 7.7) * 2.5, i);
  }
  for (let i = 0; i < 30; i++) {
    const s = i % 2 ? 1 : -1;
    const x = s * (1.8 + alea(i * 2.7) * 10);
    const z = COLLINE.z0 - alea(i * 6.1) * 38;
    bx(L, [x, solY(x, z) + 0.12, z], [0.4, 0.3, 0.4], ["#E8D86A", "#E8A0B8", "#F4F1E8"][i % 3]);
  }
  // ---- le jardin : barrière blanche, portillon ouvert, lanterne, massifs, pas japonais
  const P = PLATEAU;
  for (let x = -JARDIN.x; x <= JARDIN.x + 0.01; x += 0.45) {
    if (Math.abs(x) < 1.0) continue;
    bx(L, [x, P + 0.55, JARDIN.z0], [0.12, 1.1, 0.08], "#F2EEE6");
  }
  for (const s of [1, -1]) {
    bx(L, [s * (JARDIN.x + 1) / 2, P + 0.75, JARDIN.z0 - 0.06], [JARDIN.x - 1, 0.08, 0.06], "#F2EEE6");
    bx(L, [s * (JARDIN.x + 1) / 2, P + 0.35, JARDIN.z0 - 0.06], [JARDIN.x - 1, 0.08, 0.06], "#F2EEE6");
    for (let z = JARDIN.z0; z >= JARDIN.z1; z -= 0.45) bx(L, [s * JARDIN.x, P + 0.55, z], [0.08, 1.1, 0.12], "#F2EEE6");
    bx(L, [s * (JARDIN.x + 0.06), P + 0.75, (JARDIN.z0 + JARDIN.z1) / 2], [0.06, 0.08, JARDIN.z0 - JARDIN.z1], "#F2EEE6");
    bx(L, [s * 1.05, P + 0.7, JARDIN.z0], [0.2, 1.4, 0.2], "#F2EEE6");
  }
  // portillon ouvert vers l'intérieur
  bx(L, [-1.0 + 0.04, P + 0.55, JARDIN.z0 - 0.95], [0.08, 0.9, 1.9], "#F2EEE6");
  {
    const [x, y, z] = LANTERNE;
    bx(L, [x, y + 1.25, z], [0.16, 2.5, 0.16], "#23302C", "metal");
    bx(L, [x, y + 2.75, z], [0.4, 0.5, 0.4], "#FFC870", "lum", undefined, null, 2.6);
    bx(L, [x, y + 3.05, z], [0.52, 0.12, 0.52], "#23302C", "metal");
    bx(L, [x, y + 2.47, z], [0.46, 0.08, 0.46], "#23302C", "metal");
  }
  for (let i = 0; i < 9; i++) bx(L, [(alea(i * 3.7) - 0.5) * 0.5, P + 0.04, JARDIN.z0 - 1.1 - i * 1.2], [0.9, 0.08, 0.7], "#B8B0A2", "mat", [0, alea(i) * 0.6, 0]);
  for (const s of [1, -1])
    for (let i = 0; i < 6; i++) bx(L, [s * (5.6 - (i % 2) * 0.5), P + 0.3, JARDIN.z1 + 0.8 + i * 1.6], [0.9, 0.6, 0.9], ["#4E8A54", "#E58FA6", "#F2D46A"][i % 3]);
  // tapis de papiers dans l'herbe (trois ans de pluie)
  for (let i = 0; i < 280; i++) {
    const x = (alea(i * 1.31) - 0.5) * (JARDIN.x * 2 - 0.6);
    const z = JARDIN.z0 - 0.4 - alea(i * 2.71) * (JARDIN.z0 - JARDIN.z1 - 0.6);
    if (Math.abs(x) < 0.7) continue;
    bx(L, [x, P + 0.02 + 0.012 * (i % 3), z], [0.27, 0.014, 0.2], alea(i * 5.3) > 0.4 ? "#F7F0DE" : "#EDE3C8", "mat", [0.08 * (alea(i) - 0.5), alea(i * 9.1) * 6.28, 0.08 * (alea(i * 2) - 0.5)]);
  }
  maisonMere(L);
  return L;
}

/** La maison de la mère : murs crème à colombages, porte (dessinée à part : elle s'ouvre), fenêtres éclairées, toit à redents, cheminée. */
function maisonMere(L: Liste): void {
  const P = PLATEAU;
  const { z, l, p, h } = MAISON;
  const x0 = -l / 2;
  const x1 = l / 2;
  const zb = z - p;
  const mur = "#EFE3C8";
  // façade avec trous (porte, deux fenêtres)
  const ep = 0.4;
  const zf = z - ep / 2;
  const trous: Array<[number, number, number, number]> = [
    [-0.7, 0.7, 0, 3.0],
    [-3.3, -1.8, 1.1, 2.6],
    [1.8, 3.3, 1.1, 2.6],
  ].sort((u, v) => u[0] - v[0]) as Array<[number, number, number, number]>;
  let xa = x0;
  for (const [a, b, y0, y1] of trous) {
    if (a > xa) bx(L, [(xa + a) / 2, P + h / 2, zf], [a - xa, h, ep], mur);
    if (y0 > 0) bx(L, [(a + b) / 2, P + y0 / 2, zf], [b - a, y0, ep], mur);
    bx(L, [(a + b) / 2, P + (y1 + h) / 2, zf], [b - a, h - y1, ep], mur);
    xa = b;
  }
  bx(L, [(xa + x1) / 2, P + h / 2, zf], [x1 - xa, h, ep], mur);
  // murs latéraux, arrière, plancher, intérieur chaud derrière la porte
  bx(L, [x0 + ep / 2, P + h / 2, (z + zb) / 2], [ep, h, p], mur);
  bx(L, [x1 - ep / 2, P + h / 2, (z + zb) / 2], [ep, h, p], mur);
  bx(L, [0, P + h / 2, zb + ep / 2], [l, h, ep], mur);
  bx(L, [0, P + 0.05, (z + zb) / 2], [l - 0.2, 0.1, p - 0.2], "#8A6242");
  bx(L, [0, P + 1.8, z - 3.6], [3.4, 3.6, 0.2], "#FFC98A", "lum", undefined, null, 1.0);
  // colombages
  for (const xp of [x0 + 0.1, -1.0, 1.0, x1 - 0.1]) bx(L, [xp, P + h / 2, z + 0.06], [0.16, h, 0.1], BOIS);
  bx(L, [0, P + h - 0.1, z + 0.06], [l, 0.18, 0.1], BOIS);
  bx(L, [0, P + 0.1, z + 0.06], [l, 0.2, 0.1], "#9A958C");
  // encadrement de porte, fenêtres (verre chaud), volets vert sauge, jardinières
  bx(L, [-0.8, P + 1.55, z + 0.08], [0.14, 3.1, 0.12], "#F4EEE2");
  bx(L, [0.8, P + 1.55, z + 0.08], [0.14, 3.1, 0.12], "#F4EEE2");
  bx(L, [0, P + 3.08, z + 0.08], [1.74, 0.16, 0.12], "#F4EEE2");
  for (const [a, b] of [[-3.3, -1.8], [1.8, 3.3]]) {
    const xc = (a + b) / 2;
    bx(L, [xc, P + 1.85, z - 0.05], [b - a, 1.5, 0.08], "#FFD39A", "lum", undefined, null, 1.15);
    bx(L, [xc, P + 1.85, z + 0.05], [0.07, 1.5, 0.08], "#F4EEE2");
    bx(L, [xc, P + 1.85, z + 0.05], [b - a, 0.07, 0.08], "#F4EEE2");
    bx(L, [a - 0.32, P + 1.85, z + 0.1], [0.5, 1.6, 0.08], "#7E9E86");
    bx(L, [b + 0.32, P + 1.85, z + 0.1], [0.5, 1.6, 0.08], "#7E9E86");
    bx(L, [xc, P + 0.95, z + 0.3], [b - a + 0.3, 0.3, 0.45], "#8A5A3A");
    for (let k = 0; k < 4; k++) bx(L, [a + 0.2 + k * 0.36, P + 1.2, z + 0.3], [0.24, 0.24, 0.24], ["#E58FA6", "#F2D46A", "#E8E4F0", "#E07A5A"][k]);
  }
  // perron
  bx(L, [0, P + 0.1, z + 0.45], [2.2, 0.2, 0.9], "#A8A196");
  // toit (faîtage parallèle à la façade), pignons en redents, cheminée
  for (let k = 0; k < 7; k++) {
    const za = z + 0.7 - k * 0.62;
    const zz = zb - 0.7 + k * 0.62;
    if (za - zz < 0.6) break;
    bx(L, [0, P + h + 0.22 + k * 0.42, (za + zz) / 2], [l + 0.9, 0.44, za - zz], "#6B3F37", "mouille");
    bx(L, [x0 + 0.2, P + h + 0.22 + k * 0.42, (za + zz) / 2], [0.4, 0.44, Math.max(0.2, za - zz - 1.2)], mur);
    bx(L, [x1 - 0.2, P + h + 0.22 + k * 0.42, (za + zz) / 2], [0.4, 0.44, Math.max(0.2, za - zz - 1.2)], mur);
  }
  bx(L, [2.6, P + h + 3.2, z - 5.2], [0.9, 2.6, 0.9], "#8A4A3A");
  bx(L, [2.6, P + h + 4.6, z - 5.2], [1.1, 0.18, 1.1], "#5A3A30");
  // quelques papiers tombés sur le toit et coincés dans la barrière
  for (let i = 0; i < 26; i++) {
    const k = i % 6;
    const xx = (alea(i * 4.1) - 0.5) * (l - 0.6);
    bx(L, [xx, P + h + 0.46 + k * 0.42, z + 0.7 - k * 0.62 - 0.32], [0.27, 0.014, 0.2], "#F7F0DE", "mat", [0, alea(i * 3.3) * 6, 0]);
  }
}

// ================================================================== Intérieur
function decorInterieur(): Liste {
  const L = liste();
  const { x: X, z: Z, h: H } = SALLE;
  bx(L, [0, -0.25, 0], [2 * X + 1, 0.5, 2 * Z + 1], "#8A6242", "lisse");
  for (let i = -9; i <= 9; i++) bx(L, [i * 0.55, 0.003, 0], [0.025, 0.006, 2 * Z], "#6A4A32");
  bx(L, [0, H + 0.25, 0], [2 * X + 1, 0.5, 2 * Z + 1], "#E8DCC4", "sans");
  for (let i = -2; i <= 2; i++) bx(L, [i * 2.2, H - 0.15, 0], [0.3, 0.3, 2 * Z], BOIS, "sans");
  const mur = "#E6D8BE";
  bx(L, [0, H / 2, -Z - 0.25], [2 * X + 1, H, 0.5], mur);
  bx(L, [-X - 0.25, H / 2, 0], [0.5, H, 2 * Z + 1], mur);
  // mur de droite percé de la fenêtre
  const F = FENETRE;
  bx(L, [X + 0.25, H / 2, (-Z + F.z0) / 2], [0.5, H, F.z0 + Z], mur);
  bx(L, [X + 0.25, H / 2, (F.z1 + Z) / 2], [0.5, H, Z - F.z1], mur);
  bx(L, [X + 0.25, F.y0 / 2, (F.z0 + F.z1) / 2], [0.5, F.y0, F.z1 - F.z0], mur);
  bx(L, [X + 0.25, (F.y1 + H) / 2, (F.z0 + F.z1) / 2], [0.5, H - F.y1, F.z1 - F.z0], mur);
  // dehors : jour gris de pluie (source de la lumière de fenêtre), croisillons, rideaux, rebord
  bx(L, [X + 3.2, 2.2, (F.z0 + F.z1) / 2], [0.2, 4.4, 5], "#C9D3E0", "lum", undefined, null, 1.05);
  bx(L, [X + 2.0, 0.6, (F.z0 + F.z1) / 2], [0.3, 1.2, 4], "#4E7A4C", "lum", undefined, null, 0.5);
  bx(L, [X + 0.04, (F.y0 + F.y1) / 2, (F.z0 + F.z1) / 2], [0.1, F.y1 - F.y0, 0.08], "#F4EEE2");
  bx(L, [X + 0.04, F.y1 - 0.42, (F.z0 + F.z1) / 2], [0.1, 0.08, F.z1 - F.z0], "#F4EEE2");
  bx(L, [X - 0.15, F.y0 - 0.05, (F.z0 + F.z1) / 2], [0.5, 0.1, F.z1 - F.z0 + 0.4], "#F4EEE2");
  bx(L, [X - 0.3, 2.3, F.z0 - 0.3], [0.12, 2.8, 0.55], "#C98A8A");
  bx(L, [X - 0.3, 2.3, F.z1 + 0.3], [0.12, 2.8, 0.55], "#C98A8A");
  // mur avant (porte vers le jardin)
  bx(L, [(-X - 0.7) / 2 - 0.0, H / 2, Z + 0.25], [X - 0.7 + 0.5, H, 0.5], mur);
  bx(L, [(X + 0.7) / 2, H / 2, Z + 0.25], [X - 0.7 + 0.5, H, 0.5], mur);
  bx(L, [0, (2.4 + H) / 2, Z + 0.25], [1.4, H - 2.4, 0.5], mur);
  bx(L, [0, 1.2, Z + 0.15], [1.3, 2.4, 0.12], "#7A4A2A", "lisse");
  // étagères et bocaux
  let n = 0;
  RANGEES.forEach((R, r) => {
    const lr = R.n * PAS_BOCAL + 0.2;
    const c: V3 = [R.o[0] + R.dir[0] * (R.n - 1) * PAS_BOCAL * 0.5, R.o[1], R.o[2] + R.dir[2] * (R.n - 1) * PAS_BOCAL * 0.5];
    const M = tr(null, c, [0, R.ry, 0]);
    bx(L, [0, -0.04, -0.02], [lr, 0.07, 0.55], "#7A5434", "lisse", undefined, M);
    if (r < 3) for (const s of [-1, 1]) bx(L, [s * (lr / 2 + 0.04), 1.9, -0.02], [0.08, 3.85, 0.55], "#6A4A2E", "mat", undefined, M);
    const dates: Array<string | null> = [];
    for (let j = 0; j < R.n; j++) {
      const x = (j - (R.n - 1) / 2) * PAS_BOCAL;
      const g = r * 37 + j;
      const fill = 0.35 + 0.6 * alea(g * 1.7);
      bx(L, [x, 0.25, 0], [0.36, 0.48, 0.36], "#DCEBF2", "verre", undefined, M);
      bx(L, [x, 0.52, 0], [0.38, 0.07, 0.38], ["#B08A4A", "#C94A4A", "#4A7AC9", "#5E8C61", "#B08A4A"][g % 5], g % 5 === 0 || g % 5 === 4 ? "metal" : "mat", undefined, M);
      bx(L, [x, 0.02 + 0.22 * fill, 0], [0.3, 0.44 * fill, 0.3], alea(g * 2.9) > 0.5 ? "#F3EAD2" : "#EDE0C0", "mat", undefined, M);
      bx(L, [x - 0.04, 0.05 + 0.44 * fill, 0.03], [0.22, 0.02, 0.16], "#F7F0DE", "mat", [0.3, g, 0.4], M);
      const heros = r === BOCAL_HEROS.rangee && j === BOCAL_HEROS.j;
      dates.push(heros ? null : dateBocal(2 + n));
      n++;
    }
    const W = R.n * PAS_BOCAL;
    pq(L, [0, 0.27, 0.205], [W, W * (72 / (160 * R.n))], texEtiquettes(`r${r}`, dates), { M, alpha: true, rug: 0.8 });
    if (r === BOCAL_HEROS.rangee) {
      const x = (BOCAL_HEROS.j - (R.n - 1) / 2) * PAS_BOCAL;
      pq(L, [x, 0.27, 0.205], [0.31, 0.155], texEtiquette(dateBocal(0)), { M, alpha: true, rug: 0.8 });
    }
  });
  // la table : nappe, bocaux ouverts, panier de papiers, tasse
  {
    const [x, , z] = TABLE;
    bx(L, [x, 1.0, z], [2.2, 0.1, 1.4], "#8A5A3A", "lisse");
    for (const [dx, dz] of [[-0.95, -0.55], [0.95, -0.55], [-0.95, 0.55], [0.95, 0.55]]) bx(L, [x + dx, 0.5, z + dz], [0.1, 1.0, 0.1], "#6A4A2E");
    bx(L, [x, 1.06, z], [1.5, 0.02, 1.5], "#EFE6E0");
    for (let k = 0; k < 3; k++) {
      const p: V3 = [x - 0.6 + k * 0.45, 1.3, z - 0.2 + (k % 2) * 0.3];
      bx(L, p, [0.36, 0.48, 0.36], "#DCEBF2", "verre");
      bx(L, [p[0], p[1] - 0.24 + 0.15, p[2]], [0.3, 0.3, 0.3], "#F3EAD2");
    }
    bx(L, [x + 0.6, 1.25, z + 0.1], [0.62, 0.3, 0.46], "#9A6A3A");
    for (let k = 0; k < 6; k++) bx(L, [x + 0.45 + (k % 3) * 0.12, 1.42, z + (k < 3 ? 0 : 0.18)], [0.2, 0.02, 0.15], "#F7F0DE", "mat", [0.3, k, 0.2]);
    bx(L, [x + 0.2, 1.15, z + 0.45], [0.16, 0.16, 0.16], "#F4F1E8", "lisse");
  }
  // la corde à linge : papiers qui sèchent, pinces
  seg(L, CORDE.a, CORDE.b, 0.025, "#D9D0C0");
  for (const p of [CORDE.a, CORDE.b]) bx(L, [p[0], p[1] - 0.05, p[2]], [0.08, 0.2, 0.08], "#6A4A2E");
  for (let k = 0; k < 9; k++) {
    const x = CORDE.a[0] + 0.25 + k * 0.38;
    bx(L, [x, CORDE.a[1] - 0.24, CORDE.a[2]], [0.28, 0.4, 0.012], k % 2 ? "#F7F0DE" : "#EFE4CC", "mat", [0, 0, 0.05 * Math.sin(k * 2.1)]);
    bx(L, [x, CORDE.a[1] - 0.02, CORDE.a[2]], [0.04, 0.12, 0.05], "#B07A4A");
  }
  // suspension (abat-jour, ampoule), tapis, fauteuil près de la fenêtre
  bx(L, [0, H - 0.5, 0.3], [0.03, 1.0, 0.03], "#232129");
  bx(L, [0, H - 1.1, 0.3], [0.8, 0.3, 0.8], "#E8B060", "mat");
  bx(L, [0, H - 1.3, 0.3], [0.26, 0.16, 0.26], "#FFE2A8", "lum", undefined, null, 3.0);
  bx(L, [0.6, 0.012, 0.4], [3.6, 0.02, 2.4], "#8E4A4A");
  bx(L, [3.6, 0.45, 2.4], [1.0, 0.9, 1.0], "#5E8C61");
  bx(L, [3.6, 1.1, 2.85], [1.0, 1.3, 0.2], "#5E8C61");
  return L;
}

const memo: Array<Liste | undefined> = [];
/** Décor fixe d'un lieu (calculé une fois). */
export function decor(lieu: number): Liste {
  return (memo[lieu] ??= lieu === 1 ? decorInterieur() : decorExterieur());
}

// ================================================================== Nuages, objets qui tombent
/** Petit nuage gris « en blocs arrondis » centré en `c`, échelle `s`. */
export function nuage(L: Liste, c: V3, s: number, clair = "#8C95A3", fonce = "#69717E", k: Fam = "sans"): void {
  if (s < 0.02) return;
  const M = tr(null, c, [0, 0, 0], s);
  bx(L, [0, 0, 0], [2.0, 0.62, 1.3], clair, k, undefined, M);
  bx(L, [0, -0.3, 0], [1.8, 0.12, 1.12], fonce, k, undefined, M);
  bx(L, [-0.55, 0.36, 0.05], [0.95, 0.62, 0.95], clair, k, undefined, M);
  bx(L, [0.32, 0.44, -0.05], [1.1, 0.8, 1.0], clair, k, undefined, M);
  bx(L, [0.02, 0.78, 0], [0.62, 0.42, 0.6], clair, k, undefined, M);
  bx(L, [-1.05, 0.06, 0], [0.4, 0.42, 0.9], clair, k, undefined, M);
  bx(L, [1.05, 0.08, 0], [0.42, 0.46, 0.92], clair, k, undefined, M);
  bx(L, [0, 0.06, 0.7], [1.5, 0.42, 0.2], clair, k, undefined, M);
  bx(L, [0, 0.06, -0.7], [1.5, 0.42, 0.2], clair, k, undefined, M);
}
/** Le nuage noir du narrateur : un amas de gros blocs anthracite ; `e` = éclair muet (0..1) qui illumine des veines pâles. `eclat` 0..1 = dislocation dorée. */
export function nuageNoir(L: Liste, c: V3, s: number, T: number, e: number, couleur = "#383D48", eclat = 0, fissures = 0): void {
  const B: Array<[V3, V3]> = [
    [[0, 0, 0], [6.4, 1.7, 3.6]],
    [[-2.3, 1.05, 0.3], [2.8, 1.9, 2.9]],
    [[0.4, 1.45, -0.2], [3.4, 2.5, 3.2]],
    [[2.6, 0.95, 0.2], [2.4, 1.7, 2.6]],
    [[-0.9, 2.45, 0], [1.9, 1.3, 1.9]],
    [[1.3, 2.4, 0.4], [1.6, 1.1, 1.6]],
    [[-3.6, 0.15, 0], [1.2, 1.2, 2.6]],
    [[3.7, 0.2, 0], [1.2, 1.3, 2.4]],
    [[0, 0.3, 2.0], [4.8, 1.2, 0.6]],
    [[0, 0.3, -2.0], [4.8, 1.2, 0.6]],
    [[0, -0.82, 0], [5.6, 0.3, 3.0]],
  ];
  const sombre = "#1E2129";
  B.forEach(([p, t], i) => {
    if (eclat > 0) {
      // dislocation : chaque bloc s'envole vers l'extérieur, rapetisse et se dore
      const dir: V3 = [p[0] + (alea(i) - 0.5) * 2, p[1] + 1.2 + alea(i * 2) * 2, p[2] + (alea(i * 3) - 0.5) * 3];
      const v = 2.2 + 2.4 * alea(i * 5);
      const k = eclat;
      const q: V3 = [c[0] + s * (p[0] + dir[0] * v * k), c[1] + s * (p[1] + dir[1] * v * k * 0.8), c[2] + s * (p[2] + dir[2] * v * k)];
      const r = Math.max(0, 1 - k * 1.15);
      if (r < 0.02) return;
      bx(L, q, [t[0] * s * r, t[1] * s * r, t[2] * s * r], k > 0.15 ? "#FFE2A0" : couleur, k > 0.15 ? "lum" : "sans", [k * alea(i * 7) * 3, k * alea(i * 9) * 3, 0], null, 1.6 * (1 - k * 0.5));
      return;
    }
    bx(L, [c[0] + p[0] * s, c[1] + p[1] * s, c[2] + p[2] * s], [t[0] * s, t[1] * s, t[2] * s], i === 10 ? sombre : couleur, "sans");
  });
  if (eclat > 0) return;
  // veines d'éclairs (muets) sur le ventre et la face avant
  if (e > 0.02) {
    const z = c[2] + 1.85 * s;
    const pts: V3[] = [];
    const n = 5;
    const g = Math.floor(T * 6);
    for (let i = 0; i <= n; i++) pts.push([c[0] + s * (-2.2 + (4.4 * i) / n + (alea(g * 3 + i) - 0.5) * 0.6), c[1] + s * (0.6 - 1.1 * alea(g * 5 + i)), z]);
    for (let i = 0; i < n; i++) seg(L, pts[i], pts[i + 1], 0.09 * s, "#D6DEFF", "lum", 1.2 + 3.2 * e);
    bx(L, [c[0], c[1] - 0.68 * s, c[2]], [5.0 * s, 0.1 * s, 2.6 * s], "#AEB8F0", "lum", undefined, null, 0.4 + 1.6 * e);
  }
  // fissures dorées avant l'éclat (scène 9)
  if (fissures > 0.02) {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * PI * 2 + 0.4;
      const p0: V3 = [c[0] + s * Math.cos(a) * 0.6, c[1] + s * (0.5 + Math.sin(a) * 0.5), c[2] + 1.9 * s];
      const p1: V3 = [c[0] + s * Math.cos(a) * (0.6 + 2.6 * fissures), c[1] + s * (0.5 + Math.sin(a) * (0.5 + 1.2 * fissures)), c[2] + 1.9 * s];
      seg(L, p0, p1, 0.12 * s, "#FFD98A", "lum", 1.5 + 3 * fissures);
    }
  }
}
/** Un objet miniature (repère : centre, rotation, échelle). */
export function objet(L: Liste, kind: Objet, p: V3, r: V3, s: number, g = 0): void {
  if (s < 0.03) return;
  const M = tr(null, p, r, s * 1.25);
  switch (kind) {
    case "pain":
      bx(L, [0, 0, 0], [0.5, 0.15, 0.17], "#5C3A22", "mat", undefined, M);
      for (let i = 0; i < 3; i++) bx(L, [-0.15 + i * 0.15, 0.07, 0], [0.08, 0.03, 0.12], "#5A3A22", "mat", [0, 0.5, 0], M);
      break;
    case "lettre":
      bx(L, [0, 0, 0], [0.34, 0.02, 0.24], "#F4EEE0", "mat", undefined, M);
      bx(L, [0, 0.012, -0.04], [0.24, 0.01, 0.16], "#E2D8C4", "mat", [0, PI / 4, 0], M);
      bx(L, [0.11, 0.014, 0.06], [0.06, 0.012, 0.07], "#E06A8A", "mat", undefined, M);
      break;
    case "bonbon": {
      const c = ["#F06A9A", "#F2C230", "#6ACFA8", "#9A7AE0", "#F08A3C"][g % 5];
      bx(L, [0, 0, 0], [0.16, 0.11, 0.11], c, "lisse", undefined, M);
      bx(L, [0.12, 0, 0], [0.07, 0.15, 0.13], "#FFFFFF", "lisse", undefined, M);
      bx(L, [-0.12, 0, 0], [0.07, 0.15, 0.13], "#FFFFFF", "lisse", undefined, M);
      break;
    }
    case "papier":
      bx(L, [0, 0, 0], [0.27, 0.014, 0.2], g % 3 ? "#F7F0DE" : "#F1E6CC", "mat", undefined, M);
      bx(L, [0, 0.009, 0], [0.012, 0.006, 0.2], "#D8CDB2", "mat", undefined, M);
      break;
    case "tasse":
      bx(L, [0, 0, 0], [0.17, 0.17, 0.17], "#F4F1E8", "lisse", undefined, M);
      bx(L, [0.12, 0, 0], [0.05, 0.1, 0.03], "#F4F1E8", "lisse", undefined, M);
      bx(L, [0, 0.07, 0], [0.13, 0.04, 0.13], "#5A3A22", "mat", undefined, M);
      break;
    case "cle":
      bx(L, [-0.1, 0, 0], [0.12, 0.03, 0.12], "#D9B04A", "metal", undefined, M);
      bx(L, [0.06, 0, 0], [0.22, 0.03, 0.04], "#D9B04A", "metal", undefined, M);
      bx(L, [0.14, 0, 0.04], [0.04, 0.03, 0.05], "#D9B04A", "metal", undefined, M);
      break;
    case "chaussette": {
      const c = ["#C94A4A", "#4A7AC9", "#5E8C61"][g % 3];
      bx(L, [0, 0.06, 0], [0.11, 0.26, 0.11], c, "mat", undefined, M);
      bx(L, [0.07, -0.08, 0], [0.2, 0.1, 0.11], c, "mat", undefined, M);
      bx(L, [0, 0.16, 0], [0.12, 0.05, 0.12], "#F4F1E8", "mat", undefined, M);
      break;
    }
    case "fleur":
      bx(L, [0, -0.05, 0], [0.03, 0.26, 0.03], "#4E7A4C", "mat", [0, 0, 0.5], M);
      bx(L, [0.06, 0.08, 0], [0.13, 0.1, 0.13], "#C98AA8", "mat", undefined, M);
      bx(L, [0.06, 0.08, 0], [0.06, 0.12, 0.06], "#E8D86A", "mat", undefined, M);
      break;
    case "montre":
      bx(L, [0, 0, 0], [0.17, 0.05, 0.17], "#D9B04A", "metal", undefined, M);
      bx(L, [0, 0.03, 0], [0.13, 0.02, 0.13], "#F4F1E8", "lisse", undefined, M);
      bx(L, [0, 0, -0.11], [0.04, 0.04, 0.06], "#D9B04A", "metal", undefined, M);
      break;
    default:
      break;
  }
}
const dessinerChutes = (L: Liste, ch: Chute[]) => ch.forEach((o, i) => objet(L, o.kind, o.p, o.r, o.s, i));

/** Tout ce qui bouge dans un lieu (hors personnages) à l'instant T. `cam` = position de la caméra (on ne calcule que ce qui est assez proche). */
export function accessoires(d: DonneesN, T: number, lieu: number, acts: Act[], cam: V3): Liste {
  const L = liste();
  const e = E(d);
  const loin = (p: V3, r: number) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) > r;
  if (lieu === 1) {
    // papiers qui tombent derrière la fenêtre
    const ch: Chute[] = [];
    pluie(ch, { graine: 91, kind: "papier", T, t0: 0, centre: () => [SALLE.x + 1.6, 5.2, (FENETRE.z0 + FENETRE.z1) / 2], rayon: 1.4, debit: 3, flotte: true, repos: 0.1 });
    for (const o of ch) if (o.p[1] > 0.3) objet(L, "papier", o.p, o.r, o.s);
    return L;
  }
  // ---------------------------------------------------------------- nuages personnels et leurs pluies (habitants de la rue)
  const ch: Chute[] = [];
  for (const a of acts) {
    const h = HABITANTS.find((x) => x.id === a.id);
    if (!h || loin(a.p, 62)) continue;
    const ech = a.ech ?? 1;
    const apparait = h.id[0] === "o" ? k01(T, e.ici + 0.15 + Number(h.id[1]) * 0.55 + 0.2, e.ici + 0.15 + Number(h.id[1]) * 0.55 + 0.7) : 1;
    const centre = (t: number): V3 => {
      const c = chemin(d, h.id, t).p;
      return [c[0], c[1] + H_NUAGE * Math.max(0.85, ech) + 0.12 * Math.sin(t * 1.4 + h.v), c[2]];
    };
    const cc = centre(T);
    nuage(L, cc, (h.role === "enfant" ? 0.62 : 0.85) * apparait);
    const boulanger = h.role === "boulanger";
    pluie(ch, {
      graine: graineDe(h),
      kind: h.objet,
      T,
      t0: h.id[0] === "o" ? e.ici + 0.15 + Number(h.id[1]) * 0.55 + 0.7 : -10,
      centre,
      rayon: boulanger ? 0.7 : h.role === "enfant" ? 0.75 : 1.05,
      debit: debitDe(h),
      cible: (t) => {
        const c = chemin(d, h.id, t).p;
        if (boulanger) return { c, r: 0.5, y: c[1] + 3.25 };
        return a.para ? { c, r: 1.15 * ech * a.para.ouvert, y: c[1] + (H_PARA + 0.45) * ech } : null;
      },
      s: h.role === "enfant" ? 0.85 : 1,
    });
  }
  dessinerChutes(L, ch);
  // ---------------------------------------------------------------- le nuage du narrateur, la traînée, le nuage de la maison
  const nn = nuageNarr(d, T);
  const fl = eclair(T, 3) * (T < e.s6 ? 1 : 0.5);
  const eclat = k01(T, e.eclate - 0.05, e.eclate + 1.7);
  const fiss = k01(T, e.audessus, e.eclate);
  if (T < e.s6 - 0.2) {
    nuageNoir(L, nn.c, nn.s, T, fl);
    const kT = k01(T, e.etire - 0.1, e.trainee + 0.6);
    if (kT > 0.001) {
      const z0 = nn.c[2];
      const n = 46;
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        if (u > kT) break;
        const p = trainee(u * 0.97, z0);
        p[1] = Math.max(p[1], nn.c[1] - 0.4 + 2 * u);
        const sz = 1.25 + 0.55 * Math.sin(i * 1.7) - 0.4 * Math.sin(PI * u);
        const ondule = 0.25 * Math.sin(T * 2 + i * 0.8);
        bx(L, [p[0], p[1] + ondule, p[2]], [2.2 * sz, 1.3 * sz, 2.4 * sz], i % 3 ? "#5E646F" : "#6C727C", "sans", [0, i * 0.4, 0]);
        bx(L, [p[0] + 0.6 * sz, p[1] + ondule + 0.55 * sz, p[2] + 0.3], [1.3 * sz, 1.0 * sz, 1.4 * sz], "#707680", "sans", [0, i, 0]);
      }
    }
  }
  // nuage au-dessus de la maison (il y pleut depuis trois ans) : dislocation dorée à l'éclat
  if (!loin(NUAGE_MAISON, 200)) nuageNoir(L, NUAGE_MAISON, 1.25, T, T > e.s6 ? fl * 0.6 : 0, "#4A505B", eclat, fiss);
  // pluie de papiers sur le jardin
  if (!loin([0, 0, (JARDIN.z0 + JARDIN.z1) / 2], 90)) {
    const pp: Chute[] = [];
    pluiePapiers(d, T, pp);
    // plan de l'appel (« Pas abonné ? ») : aucun papier ne passe devant les deux visages (couloir caméra → étreinte)
    const calme = T > e.abonne - 0.5 && T < e.toi;
    dessinerChutes(L, calme ? pp.filter((o) => !(Math.abs(o.p[0] - 0.3) < 1.5 && o.p[2] > -120 && o.p[2] < -112.5 && o.p[1] > PLATEAU + 1.2 && o.p[1] < PLATEAU + 4.2)) : pp);
  }
  // ---------------------------------------------------------------- l'éclat en soleil : rayons dorés, poussière de lumière
  if (T > e.audessus - 0.1) {
    const kR = k01(T, e.eclate - 0.3, e.eclate + 0.5) * (1 - 0.55 * k01(T, e.abonne, e.abonne + 2));
    if (kR > 0.01) {
      const c = NUAGE_MAISON;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * PI * 2 + T * 0.05;
        const l = (26 + 16 * alea(i * 3.1)) * (0.4 + 0.6 * kR);
        const b: V3 = [c[0] + Math.cos(a) * l, c[1] + Math.sin(a) * l * 0.75 + 4, c[2] - 6 - 10 * alea(i)];
        seg(L, [c[0], c[1] + 1.5, c[2] - 2], b, (0.22 + 0.25 * alea(i * 5)) * (0.5 + kR), "#FFD98A", "lum", 0.8 + 0.6 * kR);
      }
    }
    if (eclat > 0) {
      for (let i = 0; i < 60; i++) {
        const t0 = e.eclate + alea(i * 2.3) * 1.2;
        const a = T - t0;
        if (a < 0 || a > 7) continue;
        const p: V3 = [(alea(i * 4.7) - 0.5) * 16, PLATEAU + 0.5 + alea(i * 6.1) * 4 + a * (0.8 + alea(i) * 0.6), (JARDIN.z0 + JARDIN.z1) / 2 - 2 + (alea(i * 8.3) - 0.5) * 12];
        const s = 0.12 * (1 - a / 7);
        bx(L, p, [s, s, s], "#FFE6A8", "lum", [a, a * 1.3, 0], null, 1.6);
      }
    }
  }
  // ---------------------------------------------------------------- la porte de la maison (s'ouvre vers l'intérieur), le panneau « RÈGLE N°9 »
  {
    const k = k01(T, e.ouvre - 0.25, e.ouvre + 0.12);
    const M = tr(null, [0.68, PLATEAU, MAISON.z - 0.15], [0, -1.75 * k, 0]);
    bx(L, [-0.68, 1.47, 0], [1.34, 2.92, 0.12], "#7A4A2A", "lisse", undefined, M);
    bx(L, [-1.18, 1.35, 0.09], [0.08, 0.08, 0.08], "#C9A24A", "metal", undefined, M);
    for (const y of [0.7, 2.2]) bx(L, [-0.68, y, 0.07], [1.1, 0.08, 0.04], "#5A3420", "lisse", undefined, M);
  }
  {
    // plaque émaillée « RÈGLE N°9 / DEMAIN » au-dessus de la porte : elle apparaît (petit rebond) quand la voix dit « Règle n°9 »
    const kP = k01(T, e.regle9 - 0.25, e.regle9 + 0.2);
    if (kP > 0.01) {
      const s = kP * (1 + 0.12 * Math.sin(kP * PI));
      const M = tr(null, PANNEAU9, [0, 0, 0], s);
      bx(L, [0, 0, -0.03], [1.72, 0.9, 0.05], "#1A2238", "lisse", undefined, M);
      pq(L, [0, 0, 0.002], [1.64, 0.82], texRegle9(), { M, rug: 0.35 });
    }
  }
  return L;
}
