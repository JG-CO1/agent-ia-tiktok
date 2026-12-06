/**
 * Lieu « chambre » — géométrie fusionnée par zones teintées :
 *   int  : la chambre d'enfant abandonnée (parquet, tapis rond, papier peint rayé et lambris sauge, fenêtre aux rideaux déchirés, lit, bureau et chaise, étagère de jouets cubiques,
 *          coffre à jouets, cubes en désordre, cheval à bascule, boîte métallique, pull corail pendu à une patère, porte ouverte sur le couloir sombre, tricycle et balle oubliés) ;
 *   intL : les parties lumineuses (vitre dorée de la fenêtre, ampoule de la lampe de bureau, lampe du fond du couloir).
 */
import type * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { BOITE, COULOIR, FEN, LIT, PORTE, SALLE, TAPIS, TRICYCLE, BUREAU, CHAISE, LAMPE_B, LAMPE_COULOIR } from "./repere";

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1, r?: V3) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, r, lum);
/** Boîte centrée en (cx, cz) au sol (y0 → y1). */
const bs = (b: Batisseur, cx: number, cz: number, sx: number, sz: number, y0: number, y1: number, c: string, lum = 1, r?: V3) => bx(b, cx - sx / 2, cx + sx / 2, y0, y1, cz - sz / 2, cz + sz / 2, c, lum, r);

type TrouZ = [number, number, number, number]; // z0, z1, y0, y1 (mur perpendiculaire à x)
type TrouX = [number, number, number, number]; // x0, x1, y0, y1 (mur perpendiculaire à z)
function murX(b: Batisseur, xa: number, xb: number, z0: number, z1: number, y0: number, y1: number, c: string, trous: TrouZ[] = [], lum = 1) {
  const T = [...trous].sort((p, q) => p[0] - q[0]);
  let cz = z0;
  for (const t of T) {
    if (t[0] > cz) bx(b, xa, xb, y0, y1, cz, t[0], c, lum);
    if (t[2] > y0) bx(b, xa, xb, y0, t[2], t[0], t[1], c, lum);
    if (t[3] < y1) bx(b, xa, xb, t[3], y1, t[0], t[1], c, lum);
    cz = t[1];
  }
  if (cz < z1) bx(b, xa, xb, y0, y1, cz, z1, c, lum);
}
function murZ(b: Batisseur, za: number, zb: number, x0: number, x1: number, y0: number, y1: number, c: string, trous: TrouX[] = [], lum = 1) {
  const T = [...trous].sort((p, q) => p[0] - q[0]);
  let cx = x0;
  for (const t of T) {
    if (t[0] > cx) bx(b, cx, t[0], y0, y1, za, zb, c, lum);
    if (t[2] > y0) bx(b, t[0], t[1], y0, t[2], za, zb, c, lum);
    if (t[3] < y1) bx(b, t[0], t[1], t[3], y1, za, zb, c, lum);
    cx = t[1];
  }
  if (cx < x1) bx(b, cx, x1, y0, y1, za, zb, c, lum);
}

export const C = {
  papier: "#CDBB8E",
  papierRaye: "#C2AE80",
  lambris: "#7F9078",
  lambrisH: "#93A38A",
  plafond: "#C2B091",
  plancher: ["#8C6B47", "#7E6040", "#946F49", "#765A3C"],
  cadre: "#EBE1C8",
  bois: "#7A5B3A",
  boisClair: "#A98458",
  rideau: "#B0615A",
  metal: "#6C7C72",
  metalSombre: "#4F5C55",
  rouille: "#8A5A3A",
  cubes: ["#C9553A", "#3A6FB0", "#E0A82E", "#4E9A44", "#B07CE0", "#E8E0C8"],
};

export type ZonesChambre = { int: THREE.BufferGeometry; intL: THREE.BufferGeometry };

// ------------------------------------------------------------------ Gabarits d'objets
/** Cube de jeu : boîte colorée + face claire (lettre imaginaire). */
function cube(b: Batisseur, p: V3, s: number, c: string, ry = 0) {
  b.boite(p, [s, s, s], c, [0, ry, 0]);
  b.boite([p[0], p[1] + s / 2 + 0.005, p[2]], [s * 0.6, 0.02, s * 0.6], "#F1E8D2", [0, ry, 0]);
}

// ------------------------------------------------------------------ La pièce
function piece(b: Batisseur, bl: Batisseur) {
  const { x0, x1, z0, z1, h } = SALLE;
  // sol : lames de parquet (z), certaines plus sombres, quelques lames soulevées
  for (let i = 0; i < 28; i++) {
    const zz = z0 + i * 0.5;
    bx(b, x0, x1, -0.6, 0, zz, zz + 0.5, C.plancher[(i + (i >> 2)) % 4], 0.95 + alea(i) * 0.1);
    if (alea(i * 3) > 0.7) bx(b, x0 + alea(i) * 6, x0 + alea(i) * 6 + 3 + alea(i + 1) * 4, 0, 0.02, zz + 0.04, zz + 0.46, "#6C5238", 1);
  }
  // plafond (taches d'humidité)
  bx(b, x0 - 0.6, x1 + 0.6, h, h + 0.4, z0 - 0.6, z1 + 0.6, C.plafond, 0.9);
  for (let i = 0; i < 6; i++) bx(b, -6 + i * 2.4, -4.2 + i * 2.4, h - 0.02, h, -5 + alea(i) * 9, -3.4 + alea(i) * 9, "#A99874", 1);

  // mur ouest (x = -8) percé de la fenêtre
  murX(b, x0 - 0.6, x0, z0 - 0.6, z1 + 0.6, 0, h, C.papier, [[FEN.z - FEN.demi, FEN.z + FEN.demi, FEN.y0, FEN.y1]]);
  // mur est (x = 8)
  bx(b, x1, x1 + 0.6, 0, h, z0 - 0.6, z1 + 0.6, C.papier);
  // mur nord (z = -7)
  bx(b, x0 - 0.6, x1 + 0.6, 0, h, z0 - 0.6, z0, C.papier);
  // mur sud (z = 7) percé de la porte
  murZ(b, z1, z1 + 0.6, x0 - 0.6, x1 + 0.6, 0, h, C.papier, [[PORTE.x - PORTE.demi, PORTE.x + PORTE.demi, 0, PORTE.h]]);

  // rayures du papier peint (bandes plus sombres) et lambris sauge sur les quatre murs
  for (let i = 0; i < 18; i++) {
    const xx = x0 + 0.4 + i * 0.9;
    bx(b, xx, xx + 0.32, 1.9, h, z0 + 0.0, z0 + 0.04, C.papierRaye); // mur nord
    if (i < 15) {
      const zz = z0 + 0.4 + i * 0.9;
      bx(b, x1 - 0.04, x1, 1.9, h, zz, zz + 0.32, C.papierRaye); // mur est
      bx(b, x0, x0 + 0.04, 1.9, h, zz, zz + 0.32, C.papierRaye); // mur ouest
    }
  }
  const lamb = (xa: number, xb: number, za: number, zb: number) => {
    bx(b, xa, xb, 0, 1.85, za, zb, C.lambris);
  };
  lamb(x0, x0 + 0.08, z0, z1); // ouest
  lamb(x1 - 0.08, x1, z0, z1); // est
  lamb(x0, x1, z0, z0 + 0.08); // nord
  bx(b, x0, PORTE.x - PORTE.demi, 0, 1.85, z1 - 0.08, z1, C.lambris);
  bx(b, PORTE.x + PORTE.demi, x1, 0, 1.85, z1 - 0.08, z1, C.lambris);
  // liseré (cimaise) et plinthe
  bx(b, x0, x0 + 0.14, 1.85, 2.0, z0, z1, C.lambrisH);
  bx(b, x1 - 0.14, x1, 1.85, 2.0, z0, z1, C.lambrisH);
  bx(b, x0, x1, 1.85, 2.0, z0, z0 + 0.14, C.lambrisH);
  bx(b, x0, x1, 0, 0.24, z0, z0 + 0.12, "#5E4E3A");
  bx(b, x0, x0 + 0.12, 0, 0.24, z0, z1, "#5E4E3A");
  bx(b, x1 - 0.12, x1, 0, 0.24, z0, z1, "#5E4E3A");
  // papier décollé : lambeaux plus clairs et trous sombres
  for (let i = 0; i < 12; i++) {
    const xx = x0 + 1 + alea(i * 7) * 14;
    bx(b, xx, xx + 0.6 + alea(i) * 0.6, 3.2 + alea(i + 3) * 2.4, 3.9 + alea(i + 3) * 2.4, z0, z0 + 0.06, i % 3 === 0 ? "#8D7C58" : "#DCCDA4");
  }
  // tache d'humidité sous la fenêtre
  bx(b, x0, x0 + 0.1, 0.3, 1.8, 3.6, 4.6, "#6E7B68");

  // ---------------- fenêtre (mur ouest) : encadrement, croisillons, appui, vitre dorée (intL), rideaux déchirés
  const fz0 = FEN.z - FEN.demi;
  const fz1 = FEN.z + FEN.demi;
  bx(b, x0 - 0.16, x0 + 0.12, FEN.y0 - 0.25, FEN.y0, fz0 - 0.3, fz1 + 0.3, C.cadre); // appui
  bx(b, x0 - 0.1, x0 + 0.1, FEN.y1, FEN.y1 + 0.22, fz0 - 0.22, fz1 + 0.22, C.cadre);
  bx(b, x0 - 0.1, x0 + 0.1, FEN.y0, FEN.y1, fz0 - 0.22, fz0, C.cadre);
  bx(b, x0 - 0.1, x0 + 0.1, FEN.y0, FEN.y1, fz1, fz1 + 0.22, C.cadre);
  bx(b, x0 - 0.2, x0 - 0.04, FEN.y0, FEN.y1, FEN.z - 0.06, FEN.z + 0.06, C.cadre); // meneau
  for (const yy of [FEN.y0 + (FEN.y1 - FEN.y0) * 0.36, FEN.y0 + (FEN.y1 - FEN.y0) * 0.68]) bx(b, x0 - 0.2, x0 - 0.04, yy - 0.06, yy + 0.06, fz0, fz1, C.cadre);
  // vitre : plan lumineux derrière les croisillons
  bx(bl, x0 - 0.5, x0 - 0.42, FEN.y0 - 0.2, FEN.y1 + 0.2, fz0 - 0.2, fz1 + 0.2, "#FFDC96");
  // une vitre fêlée : trait sombre
  b.boite([x0 - 0.22, FEN.y0 + 2.1, FEN.z + 1.2], [0.02, 1.3, 0.04], "#8E7B58", [0, 0, 0.5]);
  // branches d'un arbre dehors (silhouettes sombres sur la vitre dorée)
  for (let i = 0; i < 9; i++) {
    const zz = fz0 + 0.3 + alea(i * 5) * (fz1 - fz0 - 0.6);
    const yy = FEN.y0 + 0.4 + alea(i * 3 + 1) * (FEN.y1 - FEN.y0 - 0.8);
    b.boite([x0 - 0.46, yy, zz], [0.06, 0.1 + alea(i) * 0.1, 0.9 + alea(i + 4) * 1.4], "#3B2A1C", [alea(i + 2) * 0.9 - 0.45, 0, 0.5 - alea(i)]);
  }
  // rideaux (deux pans) : un entier mais usé, un déchiré
  for (const s of [-1, 1]) {
    const zc = FEN.z + s * (FEN.demi + 0.55);
    const rr = s * 0.08;
    for (let k = 0; k < 4; k++) {
      const h2 = s > 0 ? 3.9 - k * 0.55 * alea(k + 2) : 4.6;
      b.boite([x0 + 0.24, FEN.y1 + 0.4 - h2 / 2 + 0.2, zc + s * k * 0.12 - s * 0.3 + (k % 2) * 0.04], [0.2, h2, 0.5], k % 2 ? C.rideau : "#A05850", [0, 0, rr]);
    }
  }
  b.boite([x0 + 0.26, FEN.y1 + 0.55, FEN.z], [0.1, 0.1, FEN.demi * 2 + 2.4], "#5B4630"); // tringle
  // pot mort sur l'appui
  b.cylindre([x0 + 0.4, FEN.y0, FEN.z + 1.8], 0.32, 0.5, "#B0644A", 8, 0.4);
  b.boite([x0 + 0.4, FEN.y0 + 0.75, FEN.z + 1.8], [0.08, 0.5, 0.08], "#5E5430", [0.2, 0, 0.3]);

  // ---------------- porte (mur sud) : encadrement, battant ouvert vers l'intérieur, repères de taille sur le montant
  const px0 = PORTE.x - PORTE.demi;
  const px1 = PORTE.x + PORTE.demi;
  bx(b, px0 - 0.2, px0, 0, PORTE.h + 0.2, z1 - 0.3, z1 + 0.2, C.cadre);
  bx(b, px1, px1 + 0.2, 0, PORTE.h + 0.2, z1 - 0.3, z1 + 0.2, C.cadre);
  bx(b, px0 - 0.2, px1 + 0.2, PORTE.h, PORTE.h + 0.22, z1 - 0.3, z1 + 0.2, C.cadre);
  // battant ouvert contre le mur ouest du couloir de l'encadrement : charnière en (px0, z1 - 0.1)
  b.boite([px0 + 0.25, PORTE.h / 2, z1 - 1.55], [0.2, PORTE.h - 0.05, PORTE.demi * 2], "#8E6B4A", [0, 0.1, 0]);
  b.boite([px0 + 0.38, PORTE.h * 0.7, z1 - 1.55], [0.06, PORTE.h * 0.32, PORTE.demi * 1.3], "#7E5D3E", [0, 0.1, 0]);
  b.boite([px0 + 0.38, PORTE.h * 0.3, z1 - 1.55], [0.06, PORTE.h * 0.32, PORTE.demi * 1.3], "#7E5D3E", [0, 0.1, 0]);
  // repères de taille : traits sur le montant (narrateur bleu, petit frère corail, qui s'arrêtent)
  for (let i = 0; i < 9; i++) {
    bx(b, px1 + 0.2, px1 + 0.24, 0.5 + i * 0.28, 0.54 + i * 0.28, z1 - 0.3, z1 - 0.3 + 0.34 + (i % 2) * 0.12, "#2B5BA8");
  }
  for (let i = 0; i < 5; i++) bx(b, px1 + 0.2, px1 + 0.24, 0.42 + i * 0.22, 0.46 + i * 0.22, z1 - 0.3, z1 - 0.3 + 0.3 + (i % 2) * 0.1, "#D86A5A");

  // ---------------- couloir : sol, murs, plafond, fond ; lampe du fond (intL)
  bx(b, COULOIR.x0, COULOIR.x1, -0.6, 0, COULOIR.z0, COULOIR.z1 + 0.4, "#6C5238");
  bx(b, COULOIR.x0 - 0.4, COULOIR.x0, 0, COULOIR.h, COULOIR.z0, COULOIR.z1 + 0.4, "#7C6E54");
  bx(b, COULOIR.x1, COULOIR.x1 + 0.4, 0, COULOIR.h, COULOIR.z0, COULOIR.z1 + 0.4, "#7C6E54");
  bx(b, COULOIR.x0, COULOIR.x1, COULOIR.h, COULOIR.h + 0.4, COULOIR.z0, COULOIR.z1 + 0.4, "#5F5240");
  bx(b, COULOIR.x0, COULOIR.x1, 0, COULOIR.h, COULOIR.z1, COULOIR.z1 + 0.4, "#7C6E54");
  bx(b, COULOIR.x0, COULOIR.x1, 0, 1.6, COULOIR.z1 - 0.06, COULOIR.z1, "#5E7068");
  bx(b, COULOIR.x0 + 0.04, COULOIR.x0 + 0.1, 0, 1.6, COULOIR.z0, COULOIR.z1, "#5E7068");
  bx(b, COULOIR.x1 - 0.1, COULOIR.x1 - 0.04, 0, 1.6, COULOIR.z0, COULOIR.z1, "#5E7068");
  // lampe du couloir : cordon et douille (l'abat-jour lumineux est animé dans Decor.tsx : c'est la lumière qui s'éteint)
  b.boite([LAMPE_COULOIR[0], LAMPE_COULOIR[1] + 0.35, LAMPE_COULOIR[2]], [0.06, 0.8, 0.06], "#2C2418");
  // tricycle oublié (cubique) et balle
  tricycle(b);
  // porte-manteau dans le couloir : veste du narrateur enfant (bleue) absente, trois patères vides
  for (let i = 0; i < 3; i++) b.boite([COULOIR.x1 - 0.2, 3.4, 8.4 + i * 1.5], [0.3, 0.1, 0.1], "#4A3A28");
}

function tricycle(b: Batisseur) {
  const [x, , z] = TRICYCLE;
  // roue avant (octogone à deux boîtes croisées) et deux roues arrière
  const roue = (cx: number, cz: number, r: number, large: number) => {
    for (let k = 0; k < 3; k++) b.boite([cx, r, cz], [large, r * 2, r * 2 * 0.42], "#26262E", [(k * Math.PI) / 3, 0, 0]);
    b.boite([cx + (cx > x ? 0.03 : -0.03), r, cz], [large * 1.2, r * 0.6, r * 0.6], "#B8B2A0");
  };
  roue(x, z + 1.4, 0.62, 0.14);
  roue(x - 0.55, z - 0.55, 0.38, 0.14);
  roue(x + 0.55, z - 0.55, 0.38, 0.14);
  b.boite([x, 0.95, z + 0.2], [0.18, 0.18, 1.8], "#B8423A", [0.0, 0, 0]);
  b.boite([x, 0.7, z + 1.4], [0.14, 1.4, 0.14], "#B8423A", [0.25, 0, 0]);
  b.boite([x, 1.45, z + 1.3], [1.1, 0.12, 0.12], "#DDD6C4");
  b.boite([x - 0.55, 1.45, z + 1.3], [0.16, 0.18, 0.4], "#26262E");
  b.boite([x + 0.55, 1.45, z + 1.3], [0.16, 0.18, 0.4], "#26262E");
  b.boite([x, 1.12, z - 0.4], [0.7, 0.14, 0.7], "#26262E");
  b.boite([x, 0.7, z - 0.55], [1.2, 0.1, 0.1], "#B8423A");
}

// ------------------------------------------------------------------ Le mobilier
function mobilier(b: Batisseur, bl: Batisseur) {
  const { x1, z0 } = SALLE;
  // ---------------- tapis rond (anneaux) : fané, avec bordure
  b.disque([TAPIS[0], 0.02, TAPIS[2]], 4.2, "#7C5B58", 36);
  b.disque([TAPIS[0], 0.03, TAPIS[2]], 3.5, "#9A7A5E", 36);
  b.disque([TAPIS[0], 0.04, TAPIS[2]], 2.6, "#6F5A62", 36);
  b.disque([TAPIS[0], 0.05, TAPIS[2]], 1.6, "#A88660", 28);

  // ---------------- lit : cadre, tête de lit découpée, matelas, couverture pliée, oreiller, ours cubique
  const lx = (LIT.x0 + LIT.x1) / 2;
  const lz = (LIT.z0 + LIT.z1) / 2;
  const lw = LIT.x1 - LIT.x0;
  const ll = LIT.z1 - LIT.z0;
  bx(b, LIT.x0, LIT.x1, 0.35, 0.8, LIT.z0, LIT.z1, C.bois);
  for (const [dx, dz] of [[0.1, 0.1], [lw - 0.1, 0.1], [0.1, ll - 0.1], [lw - 0.1, ll - 0.1]]) bs(b, LIT.x0 + dx, LIT.z0 + dz, 0.28, 0.28, 0, 0.4, "#5E4630");
  bx(b, LIT.x0, LIT.x1, 0.8, 2.6, LIT.z0, LIT.z0 + 0.22, C.bois); // tête de lit
  bx(b, LIT.x0 + 0.3, LIT.x1 - 0.3, 2.6, 2.9, LIT.z0 + 0.04, LIT.z0 + 0.2, "#8A6A46");
  for (let i = 0; i < 3; i++) b.boite([LIT.x0 + 0.9 + i * 1.2, 2.0, LIT.z0 + 0.25], [0.5, 0.5, 0.06], "#E0A82E", [0, 0, Math.PI / 4]);
  bx(b, LIT.x0 + 0.12, LIT.x1 - 0.12, 0.8, 1.1, LIT.z0 + 0.22, LIT.z1 - 0.1, "#E4DAC0"); // matelas
  bx(b, LIT.x0 + 0.1, LIT.x1 - 0.1, 1.08, 1.22, LIT.z0 + 1.7, LIT.z1 - 0.06, "#5F7D93"); // couverture
  bx(b, LIT.x0 + 0.1, LIT.x0 + 0.5, 0.5, 1.2, LIT.z0 + 3.2, LIT.z0 + 4.2, "#5F7D93", 0.95); // pan qui pend
  bx(b, LIT.x0 + 0.1, LIT.x1 - 0.1, 1.0, 1.1, LIT.z0 + 1.7, LIT.z0 + 1.84, "#4E6A7E");
  b.boite([lx, 1.28, LIT.z0 + 0.95], [lw * 0.62, 0.32, 0.9], "#F1E8D6", [0.08, 0, 0]); // oreiller
  // ours cubique
  const o: V3 = [LIT.x1 - 1.2, 1.55, LIT.z0 + 1.05];
  b.boite(o, [0.6, 0.55, 0.45], "#B58A55");
  b.boite([o[0], o[1] + 0.5, o[2]], [0.5, 0.45, 0.45], "#B58A55");
  b.boite([o[0] - 0.22, o[1] + 0.82, o[2]], [0.16, 0.16, 0.14], "#B58A55");
  b.boite([o[0] + 0.22, o[1] + 0.82, o[2]], [0.16, 0.16, 0.14], "#B58A55");
  b.boite([o[0], o[1] + 0.48, o[2] + 0.24], [0.2, 0.16, 0.06], "#6A4A2A");
  // table de chevet + livre
  bs(b, LIT.x0 - 0.8, LIT.z0 + 0.8, 1.1, 1.1, 0, 1.2, C.boisClair);
  bs(b, LIT.x0 - 0.8, LIT.z0 + 0.8, 1.2, 1.2, 1.2, 1.28, "#B89868");
  bs(b, LIT.x0 - 0.8, LIT.z0 + 0.8, 0.6, 0.45, 1.28, 1.4, "#3A5A7A");

  // ---------------- bureau (angle nord-ouest), plateau à 1,75 ; chaise ; lampe (ampoule en intL) ; papiers
  const bw = BUREAU.x1 - BUREAU.x0;
  const bd = BUREAU.z1 - BUREAU.z0;
  bx(b, BUREAU.x0, BUREAU.x1, BUREAU.haut - 0.14, BUREAU.haut, BUREAU.z0, BUREAU.z1, "#9C7B4E");
  bx(b, BUREAU.x0 + 0.1, BUREAU.x0 + 0.34, 0, BUREAU.haut - 0.14, BUREAU.z0 + 0.1, BUREAU.z1 - 0.1, C.bois);
  bx(b, BUREAU.x1 - 1.3, BUREAU.x1 - 0.1, 0, BUREAU.haut - 0.14, BUREAU.z0 + 0.1, BUREAU.z1 - 0.1, C.bois);
  for (let i = 0; i < 3; i++) bx(b, BUREAU.x1 - 1.25, BUREAU.x1 - 0.15, 0.2 + i * 0.5, 0.6 + i * 0.5, BUREAU.z1 - 0.1, BUREAU.z1 - 0.04, "#8A6A46");
  for (let i = 0; i < 3; i++) b.boite([BUREAU.x1 - 0.7, 0.4 + i * 0.5, BUREAU.z1 - 0.02], [0.2, 0.06, 0.04], "#C9A24A");
  // chaise
  bs(b, CHAISE[0], CHAISE[2], 1.3, 1.3, 0.85, 0.98, "#A88660");
  for (const [dx, dz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) bs(b, CHAISE[0] + dx, CHAISE[2] + dz, 0.16, 0.16, 0, 0.88, "#6E5236");
  bx(b, CHAISE[0] - 0.62, CHAISE[0] + 0.62, 0.98, 2.4, CHAISE[2] + 0.55, CHAISE[2] + 0.68, "#8E6E48");
  bx(b, CHAISE[0] - 0.62, CHAISE[0] + 0.62, 1.5, 1.62, CHAISE[2] + 0.5, CHAISE[2] + 0.55, "#5E4630");
  // lampe de bureau : pied, bras, abat-jour (cône), ampoule lumineuse
  b.cylindre([LAMPE_B[0], BUREAU.haut, LAMPE_B[2]], 0.36, 0.1, "#3A3A34", 10);
  b.boite([LAMPE_B[0], BUREAU.haut + 0.75, LAMPE_B[2]], [0.09, 1.3, 0.09], "#4A4A44", [0, 0, 0.22]);
  b.boite([LAMPE_B[0] + 0.28, BUREAU.haut + 1.38, LAMPE_B[2]], [0.09, 0.9, 0.09], "#4A4A44", [0, 0, -1.0]);
  b.cylindre([LAMPE_B[0] + 0.75, BUREAU.haut + 1.0, LAMPE_B[2]], 0.5, 0.5, "#3D7A5E", 10, 0.18);
  // papiers : cahier ouvert, pile de lettres liées d'un ruban, encrier, pot à crayons
  bx(b, -6.1, -4.9, BUREAU.haut, BUREAU.haut + 0.05, -6.5, -5.5, "#F1E8D0");
  bx(b, -5.0, -4.6, BUREAU.haut, BUREAU.haut + 0.05, -6.4, -5.9, "#EDE3C8");
  for (let i = 0; i < 6; i++) bx(b, -7.2 + (i % 2) * 0.04, -6.55 + (i % 2) * 0.04, BUREAU.haut + i * 0.05, BUREAU.haut + (i + 1) * 0.05, -6.7, -6.2, "#EFE5C8");
  bx(b, -7.2, -6.55, BUREAU.haut + 0.1, BUREAU.haut + 0.16, -6.52, -6.46, "#B8423A");
  b.cylindre([-5.5, BUREAU.haut, -5.3], 0.16, 0.25, "#2A2A30", 8);
  b.cylindre([-4.4, BUREAU.haut, -6.5], 0.22, 0.45, "#B0644A", 8);
  for (let i = 0; i < 4; i++) b.boite([-4.4 + (i - 1.5) * 0.06, BUREAU.haut + 0.7, -6.5], [0.04, 0.6, 0.04], ["#3A6FB0", "#C9553A", "#E0A82E", "#4E9A44"][i], [0.1 * (i - 1.5), 0, 0.12 * (i - 1.5)]);

  // ---------------- étagère de jouets (mur est), coffre à jouets (mur est, sud), cheval à bascule
  const ex = x1 - 0.5;
  bx(b, x1 - 1.1, x1, 0, 4.8, -4.6, -4.4, C.bois);
  bx(b, x1 - 1.1, x1, 0, 4.8, 0.4, 0.6, C.bois);
  for (const y of [0.0, 1.5, 3.0, 4.5]) bx(b, x1 - 1.1, x1, y, y + 0.12, -4.6, 0.6, C.boisClair);
  for (let r = 0; r < 3; r++) {
    const y = 0.12 + r * 1.5;
    for (let i = 0; i < 4; i++) cube(b, [ex, y + 0.35, -4.0 + i * 1.1 + alea(r * 7 + i) * 0.3], 0.7, C.cubes[(r * 3 + i) % 6], alea(r + i) * 0.4);
    if (r === 1) {
      bx(b, ex - 0.4, ex + 0.4, y, y + 0.9, -1.1, -0.2, "#3A5A7A"); // livres
      bx(b, ex - 0.3, ex + 0.3, y, y + 0.7, -0.15, 0.3, "#8A3A32");
    }
  }
  // coffre à jouets ouvert
  bs(b, x1 - 1.0, 3.6, 1.8, 2.8, 0, 1.3, "#2F6B7A");
  bx(b, x1 - 1.9, x1 - 0.1, 1.3, 1.36, 2.2, 5.0, "#5E4630");
  b.boite([x1 - 0.2, 2.1, 3.6], [0.1, 1.5, 3.0], "#2F6B7A", [0, 0, -1.0]);
  cube(b, [x1 - 1.0, 1.65, 3.2], 0.55, "#C9553A", 0.3);
  cube(b, [x1 - 1.1, 1.65, 4.1], 0.55, "#E0A82E", 0.5);
  // cubes en désordre autour du tapis, tour écroulée
  const jets: Array<[number, number, number]> = [[-2.9, 3.1, 0], [-2.2, 3.7, 1], [-2.7, 4.3, 2], [3.1, 3.0, 3], [3.9, 4.4, 4], [-4.2, -0.4, 5], [5.2, 0.8, 1], [-1.4, 5.0, 2], [2.2, -1.6, 0]];
  jets.forEach(([x, z, k], i) => cube(b, [x, 0.3, z], 0.6, C.cubes[(k + i) % 6], alea(i * 3) * 1.4));
  cube(b, [-2.5, 0.9, 3.5], 0.6, "#3A6FB0", 0.2);
  b.boite([-2.0, 0.35, 2.5], [0.62, 0.62, 0.62], "#4E9A44", [0.1, 0.6, 0.1]);
  // petit train de bois (quatre cubes + roues)
  for (let i = 0; i < 4; i++) {
    const p: V3 = [1.0 + i * 0.85, 0.34, 4.6 + (i % 2) * 0.1];
    b.boite(p, [0.7, 0.5, 0.5], C.cubes[i], [0, 0.05, 0]);
    b.boite([p[0], 0.16, p[2] - 0.27], [0.5, 0.2, 0.06], "#3A3A34");
    b.boite([p[0], 0.16, p[2] + 0.27], [0.5, 0.2, 0.06], "#3A3A34");
  }
  b.boite([1.0, 0.8, 4.6], [0.2, 0.4, 0.2], "#26262E"); // cheminée de la locomotive
  // cheval à bascule cubique
  const cx = 5.6;
  const cz = 5.4;
  b.boite([cx, 0.2, cz], [0.14, 0.14, 2.4], "#7A5B3A", [0, 0, 0]);
  b.boite([cx + 0.7, 0.2, cz], [0.14, 0.14, 2.4], "#7A5B3A");
  b.boite([cx + 0.35, 0.95, cz], [0.6, 0.8, 1.7], "#B58A55");
  b.boite([cx + 0.35, 1.5, cz + 0.85], [0.5, 0.9, 0.5], "#B58A55", [0.4, 0, 0]);
  b.boite([cx + 0.35, 1.85, cz + 1.25], [0.4, 0.4, 0.75], "#B58A55", [0.2, 0, 0]);
  b.boite([cx + 0.35, 1.5, cz + 0.35], [0.5, 0.15, 0.7], "#8A3A32");
  b.boite([cx + 0.35, 1.2, cz - 0.9], [0.14, 0.6, 0.14], "#3A2A1C", [-0.5, 0, 0]);

  // ---------------- petite bibliothèque contre le mur ouest (près de la porte), patère et pull corail de l'enfant disparu
  bx(b, -8, -6.7, 0, 4.2, 3.6, 6.6, C.bois);
  for (let i = 0; i < 4; i++) bx(b, -8, -6.5, 0.95 + i * 1.0, 1.05 + i * 1.0, 3.6, 6.6, C.boisClair);
  for (let r = 0; r < 4; r++) {
    let z = 3.75;
    for (let i = 0; i < 9 && z < 6.3; i++) {
      const w = 0.2 + alea(r * 9 + i) * 0.25;
      bx(b, -7.9, -7.0, 0.05 + r * 1.0 + 0.06 + (r === 0 ? 0.02 : 0), 0.05 + r * 1.0 + 0.7 + alea(i + r * 3) * 0.2, z, z + w, ["#B8423A", "#3A5A7A", "#4E7A4A", "#B09050", "#6A4A7A", "#8A6A46"][(i + r) % 6]);
      z += w + 0.02;
    }
  }
  // patère près de la porte (mur est du couloir de la pièce) : le pull corail du petit frère
  b.boite([x1 - 0.1, 3.7, 5.3], [0.2, 0.12, 0.12], "#4A3A28");
  b.boite([x1 - 0.3, 3.15, 5.3], [0.14, 1.1, 0.9], "#D86A5A", [0, 0, 0.05]);
  b.boite([x1 - 0.32, 3.0, 5.85], [0.12, 0.85, 0.34], "#D86A5A", [0.2, 0, 0.05]);
  b.boite([x1 - 0.32, 3.0, 4.75], [0.12, 0.85, 0.34], "#D86A5A", [-0.2, 0, 0.05]);
  b.boite([x1 - 0.2, 3.62, 5.3], [0.14, 0.16, 0.5], "#B7544A");

  // ---------------- la boîte métallique (corps ; le couvercle et les lettres sont animés dans Decor.tsx)
  bs(b, BOITE.x, BOITE.z, BOITE.dx, BOITE.dz, 0, BOITE.h, C.metal);
  bs(b, BOITE.x, BOITE.z, BOITE.dx + 0.1, BOITE.dz + 0.1, 0, 0.14, C.metalSombre);
  bs(b, BOITE.x, BOITE.z, BOITE.dx + 0.08, BOITE.dz + 0.08, BOITE.h - 0.14, BOITE.h, C.metalSombre);
  bs(b, BOITE.x, BOITE.z, BOITE.dx - 0.3, BOITE.dz - 0.3, BOITE.h - 0.01, BOITE.h + 0.0, "#2C3A34");
  // plafonnier en papier (lanterne) avec fil
  b.cylindre([0.2, 4.4, 1.0], 0.9, 1.1, "#D8C9A0", 10, 0.8);
  b.boite([0.2, 5.8, 1.0], [0.04, 1.8, 0.04], "#2C2418");
  void z0;
}

export function construireChambre(): ZonesChambre {
  const int = new Batisseur(true);
  const intL = new Batisseur(true);
  piece(int, intL);
  mobilier(int, intL);
  return { int: int.construire(), intL: intL.construire() };
}
