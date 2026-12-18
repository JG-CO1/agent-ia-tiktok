/**
 * « Règle n°14 » (arbres) — le décor : une petite ville ORIGINALE de collines en hiver SEC (gel blanc, givre, ciel bleu froid), en listes
 * de boîtes, cylindres, sphères et plaques (cf. objets.tsx). L'AVENUE DES ARBRES en pente (chaussée givrée, trottoirs, jardins d'herbe
 * gelée) ; maisons de briques peintes et de bois aux couleurs pastel ; devant chaque maison, un ou deux arbres GRIS et nus avec leur petite
 * plaque sur piquet ; la place (kiosque, bancs, réverbères, panneau « RÈGLE N°14 », affiche « RÈGLE N°15 / DEMAIN ») ; collines ocre
 * et givrées autour ; la cuisine (décor à part).
 * Ce qui s'anime (fonction de l'image) : fenêtres (allumées la nuit), croix rouges qui se tracent, tampon « CONFORME », valise, le CHÊNE de
 * papa (branches qui tombent, moignons, croix, rameau rouge greffé, bourgeon ; feuillage doré dans le souvenir), l'ÉRABLE (greffes,
 * rubans, feuilles rouges qui apparaissent puis s'illuminent une à une), l'échelle, la lanterne posée, brume de peinture, éclats de givre.
 */
import { A42, A43, A7, AFFICHE15, ARBRES, BOURGEON, CHAMBRE, CHENE, GREFFE8, CHENE_SEGS, BASE_BR, CUISINE, DOUZE, ECH_HAUT, ECH_PIED, ERABLE, FENETRES, FEN_BERCEAU, FZ, GREFFES, H_ERABLE, H_REV, KIOSQUE, M43, MAISONS, PANNEAU14, PENTE, PLACE, PLANTE, REVERBERES, ROUTE, CLOT, RY_PANNEAU14, TABLE, TUTEURS, loc, solDe, solY, type Maison, type Seg } from "./monde";
import { E, TROU_X, TROU_Z, croix7, etatChene, etatErable, lanternePosee, nuit, scene, souvenir, souvenirN, valise43, type DonneesA } from "./histoire";
import { bx, cy, face, liste, pq, sp, tube, type ListeO } from "./objets";
import { PI, alea, k01, tr, type M4, type V3 } from "./poses";
import { RATIO_CONFORME, RATIO_PLAQUE, RATIO_R14, RATIO_R15, texBardage, texBrique, texChaussee, texConforme, texCroix, texFenBerceau, texHaloChaud, texHerbe, texNumero, texPlaqueArbre, texRegle14, texRegle15, texTrottoir } from "./toile";

const PIERRE = "#A8A49A";
const FER = "#24262C";
const BOIS = "#5A3E2A";
const BLANC = "#F2EEE6";
const GIVRE = "#DCE4EC";
const ECORCE = "#8E8A84";
const ECORCE_M = "#5E5952";
const CHENE_C = "#7A7068";
const ERABLE_C = "#7A5A48";
const TERRE = "#5A3E2A";
const ROUGES = ["#E8452A", "#F06A2A", "#D8361E", "#F28A30", "#E85A24"];

// ================================================================== Maisons
function toit(L: ListeO, M: M4, m: Maison, g: number): void {
  const { w, p, h } = m;
  const R = 0.42 * p;
  const th = Math.atan2(R, p / 2);
  const lg = Math.hypot(R, p / 2) + 0.5;
  const n: V3 = [0, Math.cos(th), Math.sin(th)];
  for (const s of [1, -1]) {
    const zc = s > 0 ? -p / 4 : -0.75 * p;
    const off = s > 0 ? 1 : -1;
    // pan d'ardoise ou de tuile, puis une fine pellicule de givre (un peu plus claire, déborde à l'avant)
    bx(L, [0, h + R / 2 - n[1] * 0.1, zc - off * n[2] * 0.1], [w + 0.4, 0.2, lg], m.toit, "mat", [s * th, 0, 0], M);
    bx(L, [0, h + R / 2 + n[1] * 0.04, zc + off * n[2] * 0.04], [w + 0.44, 0.08, lg + 0.04], GIVRE, "mat", [s * th, 0, 0], M);
  }
  const Pg = tr(M, [0, h, -p / 2], undefined, [1, (R / (p / 2)) * 0.97, 0.97]);
  bx(L, [0, 0, 0], [w - 0.04, p / Math.SQRT2, p / Math.SQRT2], m.couleur, "mat", [PI / 4, 0, 0], Pg);
  bx(L, [0, h + R + 0.06, -p / 2], [w + 0.5, 0.16, 0.36], m.toit, "mat", undefined, M);
  if (alea(g * 4.1) > 0.3) {
    const cx = (alea(g) > 0.5 ? 1 : -1) * w * 0.28;
    bx(L, [cx, h + R * 0.85, -p * 0.62], [0.7, 2.0, 0.7], "#8A5A4A", "mat", undefined, M);
    bx(L, [cx, h + R * 0.85 + 1.05, -p * 0.62], [0.84, 0.12, 0.84], "#5A4E4A", "mat", undefined, M);
  }
}
function maison(L: ListeO, m: Maison, g: number): void {
  const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
  const { w, p, h } = m;
  const bois = m.mur >= 6;
  bx(L, [0, (h - 2) / 2, -p / 2], [w, h + 2, p], m.couleur, "mat", undefined, M);
  pq(L, [0, h / 2, 0.02], [w, h], bois ? texBardage(m.couleur, [Math.max(1, Math.round(w / 2.6)), Math.max(1, Math.round(h / 2.6))]) : texBrique(m.couleur, [Math.max(1, Math.round(w / 2.4)), Math.max(1, Math.round(h / 2.4))]), { M, rug: 0.92 });
  // soubassement de pierre, planches d'angle blanches
  bx(L, [0, -0.45, 0.1], [w + 0.04, 1.0, 0.16], PIERRE, "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [s * (w / 2 - 0.08), h / 2, 0.1], [0.16, h, 0.12], BLANC, "mat", undefined, M);
  bx(L, [0, h - 0.06, 0.12], [w + 0.1, 0.16, 0.18], BLANC, "mat", undefined, M);
  toit(L, M, m, g);
  // porte, encadrement, marche, numéro
  if (m.px !== null) {
    const px = m.px;
    bx(L, [px, 1.15, 0.1], [1.06, 2.3, 0.1], m.porte, "lisse", undefined, M);
    bx(L, [px, 1.2, 0.06], [1.36, 2.5, 0.08], BLANC, "mat", undefined, M);
    sp(L, [px + 0.33, 1.15, 0.18], [0.09, 0.09, 0.09], "#C8A040", "metal", undefined, M);
    bx(L, [px, 2.5, 0.42], [1.7, 0.1, 0.7], BLANC, "mat", [0.22, 0, 0], M);
    bx(L, [px, -0.3, 0.45], [1.6, 0.7, 0.9], PIERRE, "mat", undefined, M);
    if (m.detail && m.num > 0 && Math.abs(m.cz) === FZ) pq(L, [px + 1.0, 2.0, 0.11], [0.38, 0.3], texNumero(String(m.num)), { M, rug: 0.5 });
  }
  // fenêtres : encadrement blanc, appui, volets (le carreau est dessiné par `anime`)
  for (const f of FENETRES) {
    if (f.m !== m.id) continue;
    const [x, y] = f.lp;
    for (const s of [-1, 1]) {
      bx(L, [x + s * (f.l / 2 + 0.06), y, 0.1], [0.12, f.h + 0.24, 0.1], BLANC, "mat", undefined, M);
      bx(L, [x, y + s * (f.h / 2 + 0.06), 0.1], [f.l + 0.24, 0.12, 0.1], BLANC, "mat", undefined, M);
    }
    bx(L, [x, y - f.h / 2 - 0.12, 0.2], [f.l + 0.4, 0.1, 0.34], BLANC, "mat", undefined, M);
    if (m.detail && !f.chambre && alea(m.id * 1.7) > 0.4) for (const s of [-1, 1]) bx(L, [x + s * (f.l / 2 + 0.33), y, 0.1], [0.42, f.h + 0.1, 0.06], ["#5A7A9A", "#7A9A6A", "#B8705A", "#6A6A8A"][(m.id + (f.i % 2)) % 4], "mat", undefined, M);
  }
}
/** La maison n°12 : porte jaune, grand numéro « 12 », jardinière, deux bornes de portail. */
function douze(L: ListeO): void {
  const m = DOUZE;
  const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
  const px = m.px ?? 0;
  pq(L, [px + 1.05, 2.0, 0.12], [0.5, 0.4], texNumero("12"), { M, rug: 0.5 });
  bx(L, [px + 1.05, 2.0, 0.1], [0.58, 0.48, 0.04], BLANC, "mat", undefined, M);
  // jardinière sous la fenêtre du bas (bruyères d'hiver)
  const fb = FEN_BERCEAU.lp;
  bx(L, [fb[0], fb[1] - FEN_BERCEAU.h / 2 - 0.35, 0.32], [1.5, 0.3, 0.34], BOIS, "mat", undefined, M);
  for (let k = 0; k < 4; k++) sp(L, [fb[0] - 0.55 + k * 0.36, fb[1] - FEN_BERCEAU.h / 2 - 0.12, 0.32], [0.3, 0.26, 0.26], k % 2 ? "#B85A8A" : "#8A4A6A", "mat", undefined, M);
  // les plaques des deux arbres de la maison (papa : le chêne ; le narrateur : l'érable)
  plaque(L, solDe(m, -3.7, 4.7), 0, 12, "ARNAUD", 1981);
  plaque(L, solDe(m, 4.0, 4.7), 0, 12, "ARNAUD", 2014);
  // bornes du portail
  for (const s of [-1, 1]) {
    const q = solDe(m, px + s * 1.0, FZ - CLOT);
    bx(L, [q[0], q[1] + 0.45, q[2]], [0.34, 0.9, 0.34], PIERRE, "mat");
    bx(L, [q[0], q[1] + 0.94, q[2]], [0.42, 0.08, 0.42], "#8A867E", "mat");
  }
}

// ================================================================== Arbres gris et plaques
function arbre(L: ListeO, segs: Seg[], col: string): void {
  for (const s of segs) tube(L, s.a, s.b, 2 * s.r, s.lvl >= 2 ? "#9A968E" : col, "mat");
}
function plaque(L: ListeO, p: V3, ry: number, num: number, nom: string, annee: number): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0.45, 0], [0.06, 0.9, 0.06], "#6A5038", "mat", undefined, M);
  const w = 0.56;
  bx(L, [0, 0.98, -0.03], [w + 0.06, w / RATIO_PLAQUE + 0.06, 0.04], "#3A3A3A", "mat", undefined, M);
  pq(L, [0, 0.98, 0.0], [w, w / RATIO_PLAQUE], texPlaqueArbre(num, nom, annee), { M, rug: 0.5 });
}

// ================================================================== Place, panneaux, réverbères
function panneau14(L: ListeO): void {
  const M = tr(null, PANNEAU14, [0, RY_PANNEAU14, 0]);
  const w = 3.0;
  const h = w / RATIO_R14;
  const y = 2.55;
  for (const s of [-1, 1]) cy(L, [s * (w / 2 - 0.2), (y + h / 2) / 2, -0.14], [0.14, y + h / 2, 0.14], FER, "metal", undefined, M);
  bx(L, [0, y, -0.06], [w + 0.16, h + 0.16, 0.08], "#C8B060", "metal", undefined, M);
  pq(L, [0, y, 0.0], [w, h], texRegle14(), { M, lum: 0.5 });
  bx(L, [0, y + h / 2 + 0.36, 0.26], [0.5, 0.1, 0.22], FER, "metal", undefined, M);
  bx(L, [0, y + h / 2 + 0.2, 0.12], [0.06, 0.3, 0.06], FER, "metal", undefined, M);
}
/** L'affiche « RÈGLE N°15 / DEMAIN » : sur un panneau d'affichage de bois, à 0,9 du mur est de la place, face à l'ouest. */
function affiche15(L: ListeO): void {
  const M = tr(null, [AFFICHE15[0], 0, AFFICHE15[2]], [0, -PI / 2, 0]);
  const w = 1.5;
  const h = w / RATIO_R15;
  const y = AFFICHE15[1];
  for (const s of [-1, 1]) bx(L, [s * (w / 2 + 0.22), (y + h / 2 + 0.3) / 2, -0.08], [0.16, y + h / 2 + 0.3, 0.16], BOIS, "mat", undefined, M);
  bx(L, [0, y, -0.08], [w + 0.4, h + 0.4, 0.1], "#6A4A30", "mat", undefined, M);
  bx(L, [0, y + h / 2 + 0.3, 0.0], [w + 0.7, 0.12, 0.4], "#3A2A20", "mat", undefined, M);
  pq(L, [0, y, 0.0], [w, h], texRegle15(), { M, lum: 0.45 });
  // petite lampe à potence au-dessus
  bx(L, [0, y + h / 2 + 0.5, 0.35], [0.06, 0.06, 0.6], FER, "metal", undefined, M);
  bx(L, [0, y + h / 2 + 0.42, 0.62], [0.36, 0.12, 0.24], FER, "metal", undefined, M);
}
function kiosque(L: ListeO): void {
  const [x, , z] = KIOSQUE;
  cy(L, [x, 0.3, z], [6.4, 0.6, 6.4], PIERRE, "mat");
  cy(L, [x, 0.62, z], [6.0, 0.04, 6.0], "#8A6A4A", "mat");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    cy(L, [x + Math.cos(a) * 2.8, 2.1, z + Math.sin(a) * 2.8], [0.16, 3.0, 0.16], BLANC, "lisse");
    bx(L, [x + Math.cos(a) * 2.8, 1.05, z + Math.sin(a) * 2.8], [0.05, 0.9, 2.1], BLANC, "mat", [0, -a + PI / 2, 0]);
  }
  for (let k = 0; k < 5; k++) cy(L, [x, 3.7 + k * 0.42, z], [7.0 - k * 1.45, 0.42, 7.0 - k * 1.45], k % 2 ? "#4A6A5A" : "#567A66", "mat");
  cy(L, [x, 6.0, z], [0.1, 1.0, 0.1], "#C8A040", "metal");
}
function reverbere(L: ListeO, x: number, z: number): void {
  const y = solY(x);
  cy(L, [x, y + 0.25, z], [0.4, 0.5, 0.4], FER, "metal");
  cy(L, [x, y + H_REV / 2, z], [0.12, H_REV, 0.12], FER, "metal");
  bx(L, [x, y + H_REV + 0.05, z], [0.5, 0.08, 0.5], FER, "metal");
  bx(L, [x, y + H_REV + 0.62, z], [0.56, 0.12, 0.56], FER, "metal");
}
export const LANTERNES: V3[] = REVERBERES.map(([x, z]) => [x, solY(x) + H_REV + 0.34, z]);

// ================================================================== Le décor fixe
function ville(): ListeO {
  const L = liste();
  // sols lointains (herbe sèche givrée), avenue en pente, place plate, terrasses des rangées hautes et basses
  bx(L, [0, -8, -190], [900, 10, 300], "#B4B096", "mat");
  bx(L, [0, -10, 190], [900, 10, 300], "#B4B096", "mat");
  bx(L, [220, -6, 0], [380, 10, 80], "#B4B096", "mat");
  const th = Math.atan(PENTE);
  const lg = 150;
  const xc = -lg / 2;
  const Mr = tr(null, [xc + Math.sin(th) * 0.5, PENTE * xc - Math.cos(th) * 0.5, 0], [0, 0, th]);
  const zc = -0.5;
  bx(L, [0, 0, zc], [lg / Math.cos(th), 1, 39], "#A8A48C", "mat", undefined, Mr);
  // bandes au sol (sur la pente) : chaussée, trottoirs, jardins
  const lx = (140 / Math.cos(th)) * 1.0;
  const cx = (-70 - xc) / Math.cos(th);
  const Mp = tr(Mr, [0, 0, 0], [-PI / 2, 0, 0]);
  const bande = (z0: number, z1: number, tex: THREE_T) => pq(L, [cx, -(z0 + z1) / 2, 0.505], [lx, Math.abs(z1 - z0)], tex, { M: Mp, rug: 0.9 });
  bande(-ROUTE, ROUTE, texChaussee([Math.round(lx / 9), 1]));
  bande(ROUTE, CLOT, texTrottoir([Math.round(lx / 1.6), 1]));
  bande(-CLOT, -ROUTE, texTrottoir([Math.round(lx / 1.6), 1]));
  bande(CLOT, 19.0, texHerbe([Math.round(lx / 7), 2]));
  bande(-20.0, -CLOT, texHerbe([Math.round(lx / 7), 2]));
  // bordures de trottoir et bordure basse des jardins
  for (const s of [-1, 1]) {
    bx(L, [cx, 0.56, s * ROUTE], [lx, 0.14, 0.22], "#9A968E", "mat", undefined, Mr);
    bx(L, [cx, 0.58, s * CLOT], [lx, 0.18, 0.26], "#B4AE9E", "mat", undefined, Mr);
  }
  // terrasses : en haut au nord (+3,6), en bas au sud (-1,6)
  const Mn = tr(null, [xc + Math.sin(th) * 0.5, PENTE * xc + 3.6 - Math.cos(th) * 0.5, -43], [0, 0, th]);
  bx(L, [0, 0, 0], [lg / Math.cos(th), 1, 46], "#ACA890", "mat", undefined, Mn);
  const Ms = tr(null, [xc + Math.sin(th) * 0.5, PENTE * xc - 1.6 - Math.cos(th) * 0.5, 44], [0, 0, th]);
  bx(L, [0, 0, 0], [lg / Math.cos(th), 1, 50], "#ACA890", "mat", undefined, Ms);
  // la place
  bx(L, [17, -0.5, 0], [34.2, 1, 2 * PLACE.z + 16], "#B8B4AA", "mat");
  pq(L, [15.2, 0.005, 0], [30.4, 2 * PLACE.z], texTrottoir([16, 18]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  // maisons, maison n°12
  MAISONS.forEach((m, g) => maison(L, m, g));
  douze(L);
  // arbres gris de l'avenue et leurs plaques (sauf la croix, animée)
  for (const a of ARBRES) {
    arbre(L, a.segs, a.mort ? ECORCE_M : ECORCE);
    plaque(L, a.plaque, a.ry === 0 ? 0 : PI, a.num, a.nom, a.annee);
  }
  // la terre retournée et le trou de l'arbre du nouveau-né (scène 1), une pelle plantée
  const tr0 = solDe(PLANTE, TROU_X, TROU_Z);
  sp(L, [tr0[0] + 0.9, tr0[1] + 0.05, tr0[2] - 0.5], [1.2, 0.36, 0.9], TERRE, "mat");
  cy(L, [tr0[0], tr0[1] + 0.012, tr0[2]], [0.9, 0.04, 0.9], "#2E2018", "mat");
  tube(L, [tr0[0] + 1.4, tr0[1] + 0.1, tr0[2] - 0.7], [tr0[0] + 1.55, tr0[1] + 1.4, tr0[2] - 0.8], 0.06, "#8A5A32", "mat");
  bx(L, [tr0[0] + 1.38, tr0[1] + 0.12, tr0[2] - 0.7], [0.3, 0.36, 0.04], "#7A7E86", "metal", [0, 0.4, -0.1]);
  // place : kiosque, bancs, réverbères, panneau, affiche
  kiosque(L);
  panneau14(L);
  affiche15(L);
  for (const [x, z] of REVERBERES) reverbere(L, x, z);
  for (const [x, z, r] of [[7.5, 10.5, 0], [21, 11, 0], [21, -9.5, PI], [6, -10, PI]] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, r, 0]);
    bx(L, [0, 0.5, 0], [2.4, 0.12, 0.6], "#7A5236", "mat", undefined, M);
    bx(L, [0, 0.95, -0.28], [2.4, 0.5, 0.08], "#7A5236", "mat", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 1.0, 0.25, 0], [0.12, 0.5, 0.5], FER, "metal", undefined, M);
  }
  // collines ocre givrées et bosquets gris autour (sans ombre portée)
  for (const [x, z, sx, sy, sz, c] of [
    [-60, -150, 260, 70, 120, "#A8986E"],
    [90, -170, 240, 90, 130, "#9E9068"],
    [260, -30, 140, 80, 220, "#A8986E"],
    [240, 150, 160, 70, 200, "#9E9068"],
    [-260, 40, 140, 80, 240, "#A39466"],
    [-220, -140, 170, 80, 160, "#9E9068"],
    [-50, 170, 300, 60, 120, "#A8986E"],
  ] as Array<[number, number, number, number, number, string]>) {
    sp(L, [x, -18, z], [sx, sy, sz], c, "sans");
    sp(L, [x * 0.99, -18 + sy * 0.16, z * 0.99], [sx * 0.55, sy * 0.78, sz * 0.55], "#D4D2C4", "sans");
  }
  for (let i = 0; i < 40; i++) {
    const a = alea(i * 3.7) * PI * 2;
    const r = 70 + alea(i * 5.1) * 60;
    const x = -40 + Math.cos(a) * (r + 20);
    const z = Math.sin(a) * r;
    if (Math.abs(z) < 40) continue;
    const y = z < 0 ? solY(x) + 3.6 : solY(x) - 1.6;
    const h = 6 + alea(i * 2.3) * 5;
    tube(L, [x, y - 1, z], [x, y + h * 0.5, z], 0.5, "#7E7A74", "sans");
    sp(L, [x, y + h * 0.75, z], [h * 0.6, h * 0.55, h * 0.6], "#8E8A84", "sans");
  }
  return L;
}

/** La cuisine (décor à part) : carrelage, murs crème, fenêtre givrée, table, chaises, assiettes, lampe suspendue, buffet. */
function cuisine(L: ListeO): void {
  const [x, , z] = CUISINE;
  const [tx, , tz] = TABLE;
  bx(L, [x, -0.1, z], [12, 0.2, 10], "#C8B89A", "mat");
  for (let i = 0; i < 12; i++) bx(L, [x - 5.5 + i, 0.004, z], [0.03, 0.01, 10], "#A89878", "mat");
  bx(L, [x, 1.9, tz - 2.6], [12, 3.8, 0.2], "#EFE2C8", "mat");
  bx(L, [x - 5.0, 1.9, z], [0.2, 3.8, 10], "#E8D8BC", "mat");
  bx(L, [x + 5.0, 1.9, z], [0.2, 3.8, 10], "#E8D8BC", "mat");
  bx(L, [x, 3.85, z], [12, 0.12, 10], "#F2EADA", "mat");
  // fenêtre de la cuisine (jour d'hiver), rideaux
  bx(L, [tx + 1.5, 2.0, tz - 2.48], [1.9, 1.6, 0.06], BLANC, "mat");
  bx(L, [tx + 1.5, 2.0, tz - 2.44], [1.6, 1.3, 0.03], "#DCEAF8", "lum", undefined, null, 1.15);
  bx(L, [tx + 1.5, 2.0, tz - 2.4], [0.06, 1.3, 0.04], BLANC, "mat");
  for (const s of [-1, 1]) bx(L, [tx + 1.5 + s * 1.15, 2.05, tz - 2.38], [0.4, 1.9, 0.06], "#C8705A", "mat");
  // table et chaises
  bx(L, [tx, 0.84, tz], [2.1, 0.08, 1.3], "#9A6A42", "mat");
  for (const [sx, sz] of [[-0.95, -0.55], [0.95, -0.55], [-0.95, 0.55], [0.95, 0.55]]) bx(L, [tx + sx, 0.4, tz + sz], [0.08, 0.8, 0.08], "#7A5232", "mat");
  for (const s of [-1, 1]) {
    const c: V3 = [tx + s * 1.3, 0, tz + 0.05];
    bx(L, [c[0], 0.5, c[2]], [0.6, 0.08, 0.6], "#8A5A36", "mat");
    bx(L, [c[0] + s * 0.28, 1.0, c[2]], [0.06, 1.0, 0.56], "#8A5A36", "mat");
    for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) bx(L, [c[0] + dx, 0.24, c[2] + dz], [0.06, 0.48, 0.06], "#6A4428", "mat");
  }
  // assiettes : celle de papa à peine touchée, repoussée ; celle du fils ; pain, pot
  cy(L, [tx - 0.35, 0.9, tz + 0.15], [0.5, 0.03, 0.5], "#F6F2EA", "lisse");
  sp(L, [tx - 0.35, 0.93, tz + 0.15], [0.3, 0.08, 0.26], "#B8743A", "mat");
  cy(L, [tx + 0.55, 0.9, tz - 0.05], [0.5, 0.03, 0.5], "#F6F2EA", "lisse");
  sp(L, [tx + 0.1, 0.95, tz - 0.4], [0.5, 0.16, 0.24], "#D8A860", "mat");
  cy(L, [tx - 0.05, 0.98, tz + 0.35], [0.16, 0.24, 0.16], "#5A7A9A", "lisse");
  // lampe suspendue
  tube(L, [tx, 3.8, tz], [tx, 3.1, tz], 0.02, FER, "metal");
  cy(L, [tx, 3.0, tz], [0.7, 0.22, 0.7], "#3A5A4A", "lisse");
  // buffet contre le mur est, vaisselle
  bx(L, [x + 4.5, 1.0, tz - 0.4], [0.8, 2.0, 2.2], "#7A5232", "mat");
  for (let k = 0; k < 3; k++) cy(L, [x + 4.2, 2.1, tz - 1.0 + k * 0.6], [0.36, 0.2, 0.36], ["#E8E2D6", "#C8D8E8", "#E8C8B8"][k], "lisse");
}

let cache: ListeO | null = null;
/** Décor fixe (construit une fois). */
export function decor(): ListeO {
  if (!cache) {
    cache = ville();
    cuisine(cache);
  }
  return cache;
}

// ================================================================== Ce qui s'anime
type THREE_T = ReturnType<typeof texHerbe>;
const CHAUDES = ["#FFC46A", "#FFD08A", "#FFB85C", "#FFCB78", "#FFDDA0"];
/** Rotation de `v` autour de l'axe unitaire `k` (Rodrigues). */
function rot(v: V3, k: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  const x: V3 = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)];
}
/** Une croix rouge tracée sur la face d'un tronc (`n` = normale horizontale vers l'extérieur), avancement `u`. */
function croix(L: ListeO, base: V3, r: number, n: [number, number], y: number, u: number, s = 0.8): void {
  const q = Math.round(u * 10);
  if (q <= 0) return;
  const p: V3 = [base[0] + n[0] * (r + 0.04), base[1] + y, base[2] + n[1] * (r + 0.04)];
  pq(L, p, [s, s], texCroix(q), { r: [0, Math.atan2(n[0], n[1]), 0], alpha: true, rug: 0.6 });
}
/** Feuilles de l'érable (calculées une fois) : position, couleur, rang d'apparition et rang d'illumination (du bas vers le haut). */
type Feuille = { p: V3; c: string; r: V3; i: number; h: number; g: number };
let FEUILLES: Feuille[] | null = null;
function feuilles(): Feuille[] {
  if (FEUILLES) return FEUILLES;
  const out: Feuille[] = [];
  GREFFES.forEach((g, gi) => {
    const n = 14;
    for (let j = 0; j < n; j++) {
      const u = 0.35 + 0.65 * (j / n);
      const a = alea(gi * 31 + j * 7.1) * PI * 2;
      const rr = 0.12 + 0.28 * alea(gi * 13 + j * 3.3);
      const p: V3 = [g.a[0] + g.d[0] * g.l * u + Math.cos(a) * rr, g.a[1] + g.d[1] * g.l * u + Math.sin(a) * rr * 0.6 + 0.08, g.a[2] + g.d[2] * g.l * u + Math.sin(a + 1) * rr];
      out.push({ p, c: ROUGES[(gi + j) % ROUGES.length], r: [alea(j * 2.1) * 1.2, alea(j * 3.7) * PI, alea(j * 4.3) * 0.8], i: 0, h: 0, g: gi });
    }
  });
  // la cime (au-dessus des greffes)
  for (let j = 0; j < 14; j++) {
    const a = (j / 14) * PI * 2;
    out.push({ p: [ERABLE[0] + Math.cos(a) * 0.35, ERABLE[1] + H_ERABLE + 0.1 + 0.25 * alea(j * 9.1), ERABLE[2] + Math.sin(a) * 0.35], c: ROUGES[j % ROUGES.length], r: [alea(j * 1.1), alea(j * 2.2) * PI, alea(j * 3.3)], i: 0, h: 0, g: -1 });
  }
  const ordreA = out.map((_, k) => k).sort((x, y) => alea(x * 7.7) - alea(y * 7.7));
  ordreA.forEach((k, r) => (out[k].i = r / out.length));
  const ordreH = out.map((_, k) => k).sort((x, y) => out[x].p[1] - out[y].p[1] + 0.15 * (alea(x) - alea(y)));
  ordreH.forEach((k, r) => (out[k].h = r / out.length));
  FEUILLES = out;
  return out;
}

export type Anime = { L: ListeO; H: ListeO; brume: ListeO };
export function anime(d: DonneesA, T: number, cam: V3, look: V3): Anime {
  const L = liste();
  const Hh = liste();
  const Br = liste();
  const e = E(d);
  decor();
  const fb = souvenir(d, T);
  const nk = nuit(d, T);
  const sc = scene(d, T);
  void look;
  // ---------------- fenêtres (sombres le jour, beaucoup allumées la nuit) ; la chambre ; la fenêtre du berceau (souvenir)
  for (const f of FENETRES) {
    const m = MAISONS[f.m];
    const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
    if (fb && f.berceau) {
      pq(L, [f.lp[0], f.lp[1], 0.1], [f.l, f.h], texFenBerceau(), { M, lum: 0.85 });
      continue;
    }
    const on = nk > 0.5 && (f.chambre || alea(f.i * 1.913 + 7) < 0.55);
    if (on) bx(L, f.lp, [f.l, f.h, 0.06], f.chambre ? "#FFD08A" : CHAUDES[f.i % CHAUDES.length], "lum", undefined, M, Math.round((f.chambre ? 1.3 : 0.9 + 0.5 * alea(f.i * 1.7)) * 10) / 10);
    else bx(L, f.lp, [f.l, f.h, 0.06], nk > 0.5 ? "#1E2438" : "#4A5A70", "lisse", undefined, M);
    bx(L, [f.lp[0], f.lp[1], f.lp[2] + 0.05], [0.05, f.h, 0.04], BLANC, "mat", undefined, M);
    bx(L, [f.lp[0], f.lp[1] + 0.12, f.lp[2] + 0.05], [f.l, 0.05, 0.04], BLANC, "mat", undefined, M);
  }
  // ---------------- réverbères (allumés la nuit) ; lampes du panneau et de l'affiche
  for (const p of LANTERNES) {
    bx(L, p, [0.42, 0.5, 0.42], nk > 0.5 ? "#FFD8A0" : "#D8DCE0", nk > 0.5 ? "lum" : "lisse", undefined, null, 1.5);
    if (nk > 0.5 && Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 80) face(Hh, p, 1.3, 0.3, cam, texHaloChaud());
  }
  if (nk > 0.5) {
    const M = tr(null, PANNEAU14, [0, RY_PANNEAU14, 0]);
    const h = 3.0 / RATIO_R14;
    bx(L, [0, 2.55 + h / 2 + 0.3, 0.3], [0.4, 0.04, 0.16], "#FFE8B0", "lum", undefined, M, 2.0);
    const Ma = tr(null, [AFFICHE15[0], 0, AFFICHE15[2]], [0, -PI / 2, 0]);
    bx(L, [0, AFFICHE15[1] + 1.5 / RATIO_R15 / 2 + 0.35, 0.62], [0.28, 0.03, 0.18], "#FFE8B0", "lum", undefined, Ma, 2.2);
  }
  // ---------------- la cuisine : abat-jour allumé
  bx(L, [TABLE[0], 2.92, TABLE[2]], [0.5, 0.04, 0.5], "#FFE2A8", "lum", undefined, null, 1.8);
  // ---------------- croix rouges (n°7 et n°43), tampon « CONFORME » (n°42), valise (n°43)
  if (!fb) {
    const n7: [number, number] = [0, -1];
    croix(L, A7.p, 0.22 * (A7.h / 7) + 0.02, n7, 1.45, croix7(d, T), 0.9);
    const u43 = T < e.a43P - 0.1 ? 0 : k01(T, e.croix43 - 0.25, e.croix43F + 0.15);
    croix(L, A43.p, 0.22 * (A43.h / 7) + 0.02, [0, -1], 1.45, u43, 0.9);
    if (T >= e.conforme && T < e.s3 + 0.5) {
      const p = A42.plaque;
      const s = Math.min(1, 0.7 + (T - e.conforme) * 6);
      const M = tr(null, p, [0, PI, 0]);
      pq(L, [0.02, 0.98, 0.03], [0.44 * s, (0.44 * s) / RATIO_CONFORME], texConforme(), { M, r: [0, 0, 0.12], alpha: true, rug: 0.6 });
    }
    const v = valise43(d, T);
    if (v.k > 0) {
      const q = solDe(M43, (M43.px ?? 0) + 0.75, 1.05);
      const M = tr(null, [q[0], q[1] + 0.3 + v.y, q[2]], [0, M43.ry + 0.2, 0]);
      bx(L, [0, 0, 0], [0.74, 0.54, 0.26], "#7A4A2A", "mat", undefined, M);
      bx(L, [0, 0, 0], [0.08, 0.56, 0.28], "#5A3420", "mat", undefined, M);
      bx(L, [0, 0.31, 0], [0.22, 0.08, 0.06], "#2A2220", "mat", undefined, M);
    }
  }
  // ---------------- le chêne de papa
  {
    const ec = etatChene(d, T);
    const sousB4 = CHENE_SEGS.filter((s) => s.br === 4 && s.lvl >= 2).slice(0, 4);
    for (const s of CHENE_SEGS) {
      if (s.br >= 0 && !ec.la[s.br]) {
        const ch = ec.chute.find((c) => c.br === s.br);
        if (!ch) continue;
        // la branche qui tombe : craque (bascule), chute libre, se couche au sol, rebondit à peine
        const piv = BASE_BR[s.br];
        const u = ch.u;
        const bascule = Math.min(0.28, u * 1.8);
        const tc = Math.max(0, u - 0.15);
        const drop = Math.min(piv[1] - CHENE[1] - 0.45, 0.5 * 22 * tc * tc);
        const ang = bascule + Math.min(0.9, tc * 1.6);
        const dir: V3 = [BASE_BR[s.br][0] - CHENE[0], 0, BASE_BR[s.br][2] - CHENE[2]];
        const fin = CHENE_SEGS.filter((q) => q.br === s.br && q.lvl === 1).slice(-1)[0].b;
        const hd: V3 = [fin[0] - piv[0], 0, fin[2] - piv[2]];
        const hl = Math.hypot(hd[0], hd[2]) || 1;
        const axe: V3 = [hd[2] / hl, 0, -hd[0] / hl];
        void dir;
        const sort = (p: V3): V3 => {
          const r = rot([p[0] - piv[0], p[1] - piv[1], p[2] - piv[2]], axe, ang);
          return [piv[0] + r[0] + (hd[0] / hl) * 0.6 * tc, Math.max(solY(piv[0]) + 0.12, piv[1] + r[1] - drop), piv[2] + r[2] + (hd[2] / hl) * 0.6 * tc];
        };
        tube(L, sort(s.a), sort(s.b), 2 * s.r, s.lvl >= 2 ? "#8E867C" : CHENE_C, "mat");
        continue;
      }
      if (ec.scie && sousB4.includes(s)) continue;
      tube(L, s.a, s.b, 2 * s.r, s.lvl >= 2 ? "#8E867C" : CHENE_C, "mat");
    }
    // moignons des branches perdues (coupe claire)
    if (ec.moignons) {
      for (let k = 0; k < 7; k++) {
        if (ec.la[k]) continue;
        const s = CHENE_SEGS.find((q) => q.br === k && q.lvl === 1)!;
        const v: V3 = [s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]];
        const l = Math.hypot(...v) || 1;
        const b: V3 = [s.a[0] + (v[0] / l) * 0.5, s.a[1] + (v[1] / l) * 0.5, s.a[2] + (v[2] / l) * 0.5];
        tube(L, s.a, b, 2 * s.r * 0.95, CHENE_C, "mat");
        sp(L, b, [2 * s.r * 0.9, 2 * s.r * 0.9, 2 * s.r * 0.9], "#C8B48A", "mat");
      }
    }
    // la croix rouge sur le tronc (face à la rue)
    croix(L, CHENE, 0.68, [0, 1], 1.55, ec.croix, 1.15);
    // souvenir : le chêne en feuilles (vert doré)
    if (ec.feuilles) {
      for (const [i, s] of CHENE_SEGS.entries()) {
        if (s.lvl < 2 || i % 2) continue;
        const k = 0.7 + 0.5 * alea(i * 1.3);
        sp(L, s.b, [1.3 * k, 1.0 * k, 1.3 * k], ["#A8B048", "#C8B850", "#98A040", "#D0A848"][i % 4], "mat");
      }
    }
    // scène 8 : le rameau rouge greffé sur le chêne (ruban), le bourgeon qui éclot
    if (ec.rouge > 0.01) {
      // un rameau fin, plusieurs feuilles d'érable lobées (trois lobes en éventail), le ruban serré à la jonction
      const k = Math.min(1, ec.rouge * 1.6);
      const g = GREFFE8;
      const b: V3 = [g[0] + 0.15 * k, g[1] + 0.85 * k, g[2] + 0.75 * k];
      tube(L, g, b, 0.045, "#8A3A22", "mat");
      const m: V3 = [(g[0] + b[0]) / 2, (g[1] + b[1]) / 2, (g[2] + b[2]) / 2];
      const s1: V3 = [m[0] - 0.32 * k, m[1] + 0.3 * k, m[2] + 0.12 * k];
      const s2: V3 = [m[0] + 0.3 * k, m[1] + 0.22 * k, m[2] + 0.18 * k];
      tube(L, m, s1, 0.028, "#8A3A22", "mat");
      tube(L, m, s2, 0.028, "#8A3A22", "mat");
      const pts: Array<[V3, number]> = [[b, 0.2], [s1, 1.4], [s2, -1.1], [[(m[0] + b[0]) / 2 + 0.08, (m[1] + b[1]) / 2, (m[2] + b[2]) / 2 + 0.1], 2.4], [[(m[0] + s1[0]) / 2, (m[1] + s1[1]) / 2 + 0.06, (m[2] + s1[2]) / 2 + 0.08], -2.2]];
      for (const [i, [p, az]] of pts.entries()) {
        const c = ROUGES[i % ROUGES.length];
        for (const dl of [-0.7, 0, 0.7]) sp(L, [p[0] + Math.sin(az + dl) * 0.09, p[1] + 0.05 + (dl === 0 ? 0.03 : 0), p[2] + Math.cos(az + dl) * 0.09], [0.08, 0.02, 0.17], c, "mat", [0.9, az + dl, 0]);
      }
      if (ec.rouge > 0.6) {
        const n = [0.15, 0.85, 0.75];
        const ln = Math.hypot(n[0], n[1], n[2]);
        const u: V3 = [n[0] / ln, n[1] / ln, n[2] / ln];
        tube(L, [g[0] + u[0] * 0.02, g[1] + u[1] * 0.02, g[2] + u[2] * 0.02], [g[0] + u[0] * 0.13, g[1] + u[1] * 0.13, g[2] + u[2] * 0.13], 0.075, "#F0D8A0", "mat");
        // les deux bouts du ruban qui pendent
        tube(L, [g[0] + u[0] * 0.08 + 0.06, g[1] + u[1] * 0.08, g[2] + u[2] * 0.08 + 0.04], [g[0] + 0.1, g[1] - 0.18, g[2] + 0.1], 0.018, "#F0D8A0", "mat");
        tube(L, [g[0] + u[0] * 0.08 + 0.06, g[1] + u[1] * 0.08, g[2] + u[2] * 0.08 + 0.04], [g[0] + 0.16, g[1] - 0.14, g[2] + 0.02], 0.018, "#F0D8A0", "mat");
      }
    }
    if (ec.bourgeon > 0.01) {
      const k = ec.bourgeon;
      tube(L, [BOURGEON[0] - 0.05, BOURGEON[1] - 0.45, BOURGEON[2] - 0.35], BOURGEON, 0.035, "#8E867C", "mat");
      sp(L, BOURGEON, [0.06 + 0.02 * k, 0.1, 0.06 + 0.02 * k], "#6E9A34", "mat");
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2 + 0.4;
        sp(L, [BOURGEON[0] + Math.cos(a) * 0.08 * k, BOURGEON[1] + 0.06 + 0.05 * k, BOURGEON[2] + Math.sin(a) * 0.08 * k], [0.12 * k, 0.025, 0.06 * k], i % 2 ? "#E8602A" : "#9AC04A", "mat", [0, -a, 0.7 * k]);
      }
    }
  }
  // ---------------- l'érable (greffes, rubans, tuteurs, feuilles rouges qui s'illuminent)
  {
    const er = etatErable(d, T);
    const ta = er.taille;
    const ER = ERABLE;
    const sc3 = (p: V3): V3 => [ER[0] + (p[0] - ER[0]) * ta, ER[1] + (p[1] - ER[1]) * ta, ER[2] + (p[2] - ER[2]) * ta];
    tube(L, ER, [ER[0], ER[1] + H_ERABLE * ta + 0.15, ER[2]], 0.17 * Math.max(0.5, ta), ERABLE_C, "mat");
    if (ta < 0.5) {
      // le tout petit érable sans racines, planté dans la terre retournée
      sp(L, [ER[0], ER[1] + 0.02, ER[2]], [1.0, 0.2, 0.8], TERRE, "mat");
      for (const [y, az] of [[0.55, 0.6], [0.75, 2.8], [0.9, 4.6]]) tube(L, [ER[0], ER[1] + y, ER[2]], [ER[0] + Math.sin(az) * 0.3, ER[1] + y + 0.25, ER[2] + Math.cos(az) * 0.3], 0.03, ERABLE_C, "mat");
    }
    for (let i = 0; i < er.greffes; i++) {
      const g = GREFFES[i];
      const kN = i === 6 ? er.nouvelle : 1;
      if (kN <= 0.01) continue;
      const a = sc3(g.a);
      const l = g.l * ta * (0.4 + 0.6 * kN);
      const b: V3 = [a[0] + g.d[0] * l, a[1] + g.d[1] * l, a[2] + g.d[2] * l];
      tube(L, a, b, 0.07, "#8E8A84", "mat");
      const m: V3 = [a[0] + g.d[0] * l * 0.6, a[1] + g.d[1] * l * 0.6, a[2] + g.d[2] * l * 0.6];
      tube(L, m, [m[0] + g.d[2] * 0.3 * ta, m[1] + 0.3 * ta, m[2] - g.d[0] * 0.3 * ta], 0.04, "#8E8A84", "mat");
      if (er.rubans) {
        const r0: V3 = [a[0] + g.d[0] * 0.07, a[1] + g.d[1] * 0.07, a[2] + g.d[2] * 0.07];
        const r1: V3 = [a[0] + g.d[0] * 0.2, a[1] + g.d[1] * 0.2, a[2] + g.d[2] * 0.2];
        tube(L, r0, r1, 0.14, i === 6 ? "#F2E2B0" : "#E0C890", "mat");
      }
    }
    if (ta > 0.5) {
      for (const [p0, p1] of TUTEURS) {
        tube(L, p0, [p1[0], p1[1] * 1 + 0.0, p1[2]], 0.08, "#B89A6A", "mat");
        tube(L, p1, [ER[0], ER[1] + 1.25, ER[2]], 0.025, "#D8C8A0", "mat");
      }
    }
    if (er.feuilles > 0.01 && ta >= 1) {
      for (const f of feuilles()) {
        if (f.g === 6 && er.nouvelle < 0.9) continue;
        if (f.i > er.feuilles) continue;
        const k = Math.min(1, (er.feuilles - f.i) * 6);
        const allume = er.lumiere > f.h;
        if (allume) {
          sp(L, f.p, [0.26 * k, 0.07, 0.22 * k], "#FF5A26", "lum", f.r, null, 1.35);
          if (Math.round(f.h * 40) % 3 === 0) face(Hh, f.p, 0.7, 0.35, cam, texHaloChaud());
        } else sp(L, f.p, [0.26 * k, 0.07, 0.22 * k], f.c, "mat", f.r);
      }
    }
  }
  // ---------------- l'échelle (à partir de la nuit de la scène 5), la lanterne posée
  if (!fb && T >= e.nuitP - 0.7) {
    const a = ECH_PIED;
    const b = ECH_HAUT;
    const dir: V3 = [b[0] - a[0], 0, b[2] - a[2]];
    const dl = Math.hypot(dir[0], dir[2]) || 1;
    const side: V3 = [(dir[2] / dl) * 0.28, 0, (-dir[0] / dl) * 0.28];
    for (const s of [-1, 1]) tube(L, [a[0] + side[0] * s, a[1], a[2] + side[2] * s], [b[0] + side[0] * s, b[1] + 0.3, b[2] + side[2] * s], 0.08, "#B8925A", "mat");
    const n = 15;
    for (let i = 1; i < n; i++) {
      const u = i / n;
      const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] + 0.3 - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      tube(L, [p[0] - side[0], p[1], p[2] - side[2]], [p[0] + side[0], p[1], p[2] + side[2]], 0.05, "#A8824A", "mat");
    }
  }
  const lp = lanternePosee(d, T);
  if (lp) {
    const M = tr(null, lp);
    bx(L, [0, 0.17, 0], [0.32, 0.05, 0.32], FER, "metal", undefined, M);
    bx(L, [0, -0.17, 0], [0.32, 0.05, 0.32], FER, "metal", undefined, M);
    bx(L, [0, 0, 0], [0.24, 0.3, 0.24], "#FFC870", "lum", undefined, M, 2.4);
    face(Hh, lp, 1.6, 0.5, cam, texHaloChaud());
  }
  // ---------------- brume de peinture, éclats de givre
  for (const b of sc.brume) sp(Br, b.p, [0.16 + 0.2 * (1 - b.k), 0.16 + 0.2 * (1 - b.k), 0.16 + 0.2 * (1 - b.k)], "#D8302A", "pale");
  for (const g of sc.eclats) bx(L, g.p, [0.07 * g.k + 0.02, 0.05 * g.k + 0.02, 0.07 * g.k + 0.02], "#F2F8FF", "lum", [g.p[0] * 3, g.p[2] * 5, 0], null, 1.1);
  void souvenirN;
  void DOUZE;
  void CHAMBRE;
  void loc;
  return { L, H: Hh, brume: Br };
}
