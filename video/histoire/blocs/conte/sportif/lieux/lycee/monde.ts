/**
 * Lieu « lycee » — trois pièces fixes, éloignées l'une de l'autre (chaque plan reste dans la sienne) :
 *  - GYMNASE (origine) : parquet x ∈ [-26, 26], z ∈ [-16, 16], deux paniers (x = ±20,8), gradins au nord, hautes fenêtres au sud, charpente, panneaux lumineux ;
 *    la foule est fabriquée en trois groupes (A, B, C) que le décor fait sautiller (silhouettes en blocs, aucun visage, aucun maillot inscrit) ;
 *  - COULOIR (décalé de OFF_C) : sol carrelé, casiers verts, portes de classes, tableau d'affichage au bout ouest avec la liste de l'équipe (barres grises ILLISIBLES, aucun nom) ;
 *  - CHAMBRE (décalée de OFF_R) : le mur contre lequel il se mesure — un chambranle blanc couvert de traits de crayon (aucun chiffre), lit, fenêtre chaude.
 * Aucun logo, aucun texte, aucun numéro.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "../terrain/pure";
import { H_MARQUES, HOOP_G, OFF_C, OFF_R, X_PANNEAU } from "./histoire";

export type ZonesLycee = {
  gym: THREE.BufferGeometry;
  gymFen: THREE.BufferGeometry;
  cor: THREE.BufferGeometry;
  corFen: THREE.BufferGeometry;
  chambre: THREE.BufferGeometry;
  chambreFen: THREE.BufferGeometry;
  papiers: THREE.BufferGeometry;
  foule: [THREE.BufferGeometry, THREE.BufferGeometry, THREE.BufferGeometry];
};

const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#E6B98F", "#A8734C", "#B58463"];
const HAUTS = ["#2F5A45", "#E8E8E2", "#E8E8E2", "#C9B04A", "#4A7A9A", "#8A6A3A", "#2F5A45", "#B8584A", "#7A8A9A"];
const CHEVEUX = ["#17120F", "#3A2A1E", "#0C0A09", "#5A4030"];

/** Nombre de gradins et dimensions (partagés avec le décor pour poser la foule). */
export const GRADINS = { n: 5, z0: -17.4, pas: 1.95, h0: 1.1, dh: 1.15 };
export const gradinY = (k: number) => GRADINS.h0 + k * GRADINS.dh;
export const gradinZ = (k: number) => GRADINS.z0 - k * GRADINS.pas;
/** Hauteur du sommet de la tête du garçon (échelle 1,02) : trait de crayon final. */
export const Y_NOUVELLE_MARQUE = 3.37;

export function construireLycee(): ZonesLycee {
  const G = new Batisseur(false);
  const GF = new Batisseur(false);
  const C = new Batisseur(false);
  const CF = new Batisseur(false);
  const R = new Batisseur(false);
  const RF = new Batisseur(false);
  const P = new Batisseur(false);
  const FA = new Batisseur(false);
  const FB = new Batisseur(false);
  const FC = new Batisseur(false);

  // =============================================================== GYMNASE
  const g = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => G.boite([x, y, z], [sx, sy, sz], c);
  // parquet : lattes alternées
  for (let i = 0; i < 26; i++) g(-26 + i * 2 + 1, 0.0, 0, 2.0, 0.1, 34, i % 2 ? "#D2924F" : "#C8884A");
  // surfaces peintes (raquettes) et lignes
  const ligne = (cx: number, cz: number, w: number, d: number) => g(cx, 0.09, cz, w, 0.04, d, "#F4F1E4");
  for (const s of [-1, 1]) g(s * 18.4, 0.08, 0, 9.2, 0.04, 6.4, "#2F5A45");
  ligne(0, -12, 46, 0.3);
  ligne(0, 12, 46, 0.3);
  ligne(-23, 0, 0.3, 24.3);
  ligne(23, 0, 0.3, 24.3);
  ligne(0, 0, 0.3, 24);
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI * 2;
    ligne(3.6 * Math.cos(a), 3.6 * Math.sin(a), 0.9, 0.3);
  }
  for (const s of [-1, 1]) {
    ligne(s * 18.4, -3.2, 9.2, 0.3);
    ligne(s * 18.4, 3.2, 9.2, 0.3);
    ligne(s * 13.8, 0, 0.3, 6.4);
    // arc à trois points
    for (let k = 0; k <= 26; k++) {
      const a = -1.18 + (2.36 * k) / 26;
      ligne(s * (23 - 1.6 - 11.2 * Math.cos(a)), 11.2 * Math.sin(a) * 1.0, 0.8, 0.3);
    }
    // cercle des lancers francs
    for (let k = 0; k < 14; k++) {
      const a = -Math.PI / 2 + (Math.PI * k) / 13;
      ligne(s * (13.8 - 3.4 * Math.cos(a) * 1.0), 3.4 * Math.sin(a), 0.6, 0.26);
    }
  }
  // murs : mur du fond (nord), bouts, mur sud
  const mur = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    G.boite([x, y, z], [sx, sy, sz], "#E9DFC4");
    G.boite([x + (sx < 1 ? (x > 0 ? -0.2 : 0.2) : 0), 2.1, z + (sz < 1 ? (z > 0 ? -0.2 : 0.2) : 0)], [sx < 1 ? 0.5 : sx, 4.2, sz < 1 ? 0.5 : sz], "#2F5A45");
  };
  mur(0, 8, -27.2, 56, 16, 0.6);
  mur(-27.2, 8, -5, 0.6, 16, 44);
  mur(27.2, 8, -5, 0.6, 16, 44);
  mur(0, 8, 17.4, 56, 16, 0.6);
  // sol hors-jeu : bandes autour du parquet (carrelage clair)
  G.boite([0, -0.02, 21], [60, 0.04, 14], "#B8A07A");
  G.boite([0, -0.02, -22], [60, 0.04, 14], "#B8A07A");
  // plafond et charpente
  G.boite([0, 16.1, -5], [57, 0.4, 46], "#6F6B63");
  for (let x = -24; x <= 24.1; x += 6) G.boite([x, 15.4, -5], [0.7, 1.2, 46], "#4B4640");
  for (let z = -22; z <= 14; z += 9) G.boite([0, 14.7, z], [56, 0.5, 0.5], "#4B4640");
  // panneaux lumineux (fenêtres du plafond)
  for (let x = -18; x <= 18.1; x += 12) for (let z = -16; z <= 12; z += 14) GF.boite([x, 15.8, z], [5, 0.2, 2.4], "#FFF3D2");
  // hautes fenêtres (mur sud) et lumière
  for (let x = -22; x <= 22.1; x += 7.3) {
    G.boite([x, 10.2, 17.1], [4.6, 4.4, 0.3], "#CDBE98");
    GF.boite([x, 10.2, 17.0], [4.0, 3.8, 0.3], "#CFE6F6");
  }
  // bannières génériques vert et blanc (aucune inscription) sur le mur du fond
  for (let i = 0; i < 5; i++) {
    const x = -19 + i * 9.5;
    G.boite([x, 11, -26.8], [3.0, 3.6, 0.15], i % 2 ? "#E8E8E2" : "#2F5A45");
    G.boite([x, 9.0, -26.8], [3.0, 0.4, 0.2], i % 2 ? "#2F5A45" : "#E8E8E2");
  }
  // paniers aux deux bouts
  for (const s of [-1, 1] as const) {
    const hx = s * HOOP_G[0];
    G.boite([s * 24.8, 7.0, 0], [0.4, 14.0, 0.6], "#6B7380");
    G.boite([s * 23.5, 11.1, 0], [3.0, 0.3, 0.3], "#6B7380");
    G.boite([hx + s * 1.5, 5.7, 0], [0.2, 3.0, 5.0], "#F4F4F4"); // panneau
    G.boite([hx + s * 1.38, 5.45, 0], [0.06, 1.1, 1.8], "#E56A24");
    G.boite([hx + s * 1.35, 5.45, 0], [0.06, 0.8, 1.4], "#F4F4F4");
    G.boite([hx + s * 0.75, 5.0, 0], [1.5, 0.12, 0.12], "#E56A24");
    G.boite([s * 24.8, 0.55, 0], [1.2, 1.1, 1.8], "#2F5A45"); // protection du poteau
    G.boite([s * 24.6, 7.2, 0], [0.6, 12, 0.5], "#5B626E");
  }
  // gradins (nord) : structure, planches, rambarde
  for (let k = 0; k < GRADINS.n; k++) {
    const y = gradinY(k);
    const z = gradinZ(k);
    G.boite([0, y / 2, z], [52, y, GRADINS.pas], k % 2 ? "#6B4A2E" : "#775232");
    G.boite([0, y + 0.06, z], [52, 0.14, GRADINS.pas - 0.05], "#B9854F");
    G.boite([0, y - 0.3, z + GRADINS.pas / 2], [52, 0.5, 0.1], "#2F5A45");
  }
  G.boite([0, 1.8, -16.6], [52, 0.1, 0.1], "#8F959E");
  for (let x = -26; x <= 26.1; x += 4) G.boite([x, 0.95, -16.6], [0.12, 1.9, 0.12], "#8F959E");
  // banc des joueurs (sud), chaises, bouteilles génériques
  for (const x of [-9, 9]) {
    G.boite([x, 0.9, 14.6], [7, 0.2, 1.0], "#775232");
    G.boite([x, 0.45, 14.9], [7, 0.9, 0.2], "#5B626E");
    G.boite([x, 2.2, 15.5], [7, 2.0, 0.2], "#2F5A45");
  }
  // table de marque (sud-est), générique
  G.boite([0, 1.0, 14.8], [6, 2.0, 1.4], "#4B4640");
  // ballons rangés dans un chariot (coin sud-ouest)
  G.boite([-23.5, 1.1, 13.5], [2.6, 0.2, 1.8], "#5B626E");
  for (let i = 0; i < 4; i++) G.boule([-24.4 + i * 0.9, 1.7, 13.5 + (i % 2) * 0.1], [0.3, 0.3, 0.3], "#E56A24", 1);

  // la foule : sièges et silhouettes (A/B/C = groupes qui sautillent en décalage)
  const GR = [FA, FB, FC];
  let id = 0;
  for (let k = 0; k < GRADINS.n; k++) {
    const y = gradinY(k) + 0.14;
    const z = gradinZ(k) - 0.1;
    for (let x = -24.5; x <= 24.6; x += 1.45) {
      id++;
      if (alea(id * 3.1 + 7) < 0.14) continue;
      const B = GR[id % 3];
      const px = x + (alea(id + 11) - 0.5) * 0.5;
      const hh = 1.55 + alea(id + 13) * 0.35;
      const pz = z + (alea(id + 17) - 0.5) * 0.4;
      B.boite([px, y + hh / 2 - 1.3, pz], [1.05, hh + 1.3, 0.8], HAUTS[Math.floor(alea(id + 19) * HAUTS.length)]);
      B.boite([px, y + hh + 0.46, pz], [0.72, 0.72, 0.72], PEAUX[Math.floor(alea(id + 23) * PEAUX.length)]);
      B.boite([px, y + hh + 0.84, pz - 0.02], [0.76, 0.22, 0.76], CHEVEUX[Math.floor(alea(id + 29) * CHEVEUX.length)]);
      if (alea(id + 31) < 0.3) {
        // bras levé (drapeau vert / blanc, sans inscription)
        B.boite([px + 0.7, y + hh * 0.7, pz], [0.24, hh * 0.9, 0.24], PEAUX[Math.floor(alea(id + 37) * PEAUX.length)]);
      }
    }
  }

  // =============================================================== COULOIR (décalé de OFF_C)
  const [cx, , cz] = OFF_C;
  const c = (x: number, y: number, z: number, sx: number, sy: number, sz: number, col: string) => C.boite([cx + x, y, cz + z], [sx, sy, sz], col);
  // sol : carrelage damier (tuiles de 3 unités) et plinthe
  for (let i = -10; i < 10; i++)
    for (let j = -1; j < 1; j++) c(i * 3 + 1.5, 0.0, j * 5 + 2.5, 3.0, 0.1, 5.0, (i + j) % 2 ? "#D9CFB6" : "#C7BCA1");
  // murs, plafond
  c(0, 5.5, -5.4, 64, 11, 0.6, "#E9E0C6"); // nord : casiers devant
  c(0, 5.5, 5.4, 64, 11, 0.6, "#E9E0C6"); // sud : portes
  c(-30.6, 5.5, 0, 0.6, 11, 11, "#E9E0C6"); // ouest : panneau
  c(30.6, 5.5, 0, 0.6, 11, 11, "#E9E0C6");
  c(0, 11.1, 0, 64, 0.4, 11, "#8A8478");
  // bandeau vert et lambris
  for (const z of [-5.05, 5.05]) {
    c(0, 1.9, z, 64, 3.8, 0.2, "#2F5A45");
    c(0, 3.9, z, 64, 0.25, 0.3, "#E9E0C6");
  }
  c(-30.3, 1.9, 0, 0.2, 3.8, 11, "#2F5A45");
  // plafonniers (lumière froide)
  for (let x = -26; x <= 26.1; x += 8) CF.boite([cx + x, 10.8, cz], [4.6, 0.2, 1.4], "#EAF1F6");
  // casiers (mur nord) : colonnes verte et grise, fentes et poignées
  for (let x = -26.6; x <= 29.1; x += 1.6) {
    const i = Math.round((x + 26.6) / 1.6);
    const col = i % 5 === 3 ? "#5B626E" : i % 2 ? "#2F5A45" : "#3A6A52";
    c(x, 3.0, -4.7, 1.5, 6.0, 0.8, col);
    for (let f = 0; f < 4; f++) c(x, 5.2 - f * 0.22, -4.28, 0.9, 0.06, 0.06, "#1D2A24");
    c(x + 0.45, 2.7, -4.25, 0.14, 0.45, 0.1, "#C9CCD2");
    c(x, 6.05, -4.7, 1.55, 0.14, 0.9, "#24432F");
  }
  // portes des salles de classe (mur sud) : cadre, vitre, poignée
  for (const x of [-20, -6, 8, 22]) {
    c(x, 3.5, 4.9, 3.6, 7.0, 0.3, "#6B4A2E");
    c(x, 3.3, 4.7, 2.9, 6.4, 0.3, "#9A6A3C");
    CF.boite([cx + x, 4.8, cz + 4.5], [1.0, 1.9, 0.1], "#BFD3DC");
    c(x + 1.0, 3.0, 4.5, 0.18, 0.5, 0.16, "#C9CCD2");
  }
  // fontaine, banc
  c(-12, 1.0, 4.4, 1.6, 2.0, 1.0, "#9AA2AD");
  c(14, 0.9, -3.5, 5.0, 0.2, 1.1, "#775232");
  c(14, 0.45, -3.5, 4.6, 0.9, 0.2, "#5B626E");
  // tableau d'affichage au bout ouest : liège, cadre, feuilles
  const px = X_PANNEAU + 0.5;
  C.boite([cx + px - 0.4, 5.0, cz], [0.8, 7.0, 10.0], "#6B4A2E");
  C.boite([cx + px, 5.0, cz], [0.2, 6.4, 9.4], "#B9885A");
  // grande feuille « liste de l'équipe » au centre : barres grises (illisibles, aucun nom)
  P.boite([cx + px + 0.2, 5.3, cz], [0.06, 5.2, 3.6], "#F6F3EA");
  P.boite([cx + px + 0.26, 7.4, cz], [0.05, 0.5, 2.3], "#2F5A45"); // titre (barre)
  const longueurs = [2.4, 2.0, 2.5, 1.8, 2.2, 2.4, 1.9, 2.3, 2.1, 1.7, 2.4];
  longueurs.forEach((l, i) => P.boite([cx + px + 0.26, 6.65 - i * 0.37, cz - 1.6 + l / 2 - 0.05 + 0.1], [0.05, 0.16, l * 0.95], "#7C838E"));
  // petites feuilles et affiches colorées de part et d'autre (sans texte)
  const feuilles: Array<[number, number, number, number, string]> = [
    [3.6, 6.4, 1.8, 2.4, "#E8D98A"], [3.4, 3.6, 1.6, 1.6, "#CFE0E8"], [-3.7, 6.5, 1.7, 2.0, "#F0C9B0"], [-3.5, 3.6, 2.2, 1.4, "#D6E6C2"],
    [-3.3, 7.4, 1.4, 1.2, "#CFE0E8"], [3.7, 7.5, 1.4, 1.1, "#F0C9B0"],
  ];
  for (const [dz, y, w, h, col] of feuilles) {
    P.boite([cx + px + 0.2, y, cz + dz], [0.05, h, w], col);
    P.boite([cx + px + 0.24, y + h * 0.3, cz + dz], [0.05, 0.12, w * 0.7], "#8A8F99");
    P.boite([cx + px + 0.24, y - h * 0.05, cz + dz], [0.05, 0.12, w * 0.55], "#8A8F99");
  }

  // =============================================================== CHAMBRE (décalée de OFF_R)
  const [rx, , rz] = OFF_R;
  const r = (x: number, y: number, z: number, sx: number, sy: number, sz: number, col: string) => R.boite([rx + x, y, rz + z], [sx, sy, sz], col);
  // sol de bois, murs, plafond
  for (let i = 0; i < 12; i++) r(-8.25 + i * 1.5, 0.0, 2.4, 1.5, 0.1, 13.2, i % 2 ? "#B98A55" : "#AE7F4C");
  r(0, 5.0, -4.5, 18, 10, 0.6, "#EBD9B4"); // mur du fond
  r(-9.3, 5.0, 2.4, 0.6, 10, 13.2, "#E6D3AC");
  r(9.3, 5.0, 2.4, 0.6, 10, 13.2, "#E6D3AC");
  r(0, 5.0, 9.3, 18, 10, 0.6, "#E6D3AC"); // derrière la caméra
  r(0, 10.1, 2.4, 18, 0.4, 13.2, "#F3E8CC");
  // plinthe et lambris bas
  r(0, 0.5, -4.15, 18, 1.0, 0.2, "#F4EBD2");
  // chambranle blanc (porte) à gauche du garçon : les traits de crayon y sont tracés
  const fx = -1.3;
  r(fx, 4.0, -4.12, 0.8, 8.0, 0.14, "#FBF7EA");
  r(fx, 8.1, -4.1, 1.2, 0.3, 0.2, "#FBF7EA");
  P.boite([rx + fx, 4.0, rz - 4.0], [0.74, 7.9, 0.04], "#FBF7EA");
  // traits de crayon plus anciens (aucun chiffre) : traits courts, un peu irréguliers
  H_MARQUES.forEach((h, i) => {
    P.boite([rx + fx + (i % 2 ? 0.02 : -0.03), h, rz - 3.95], [0.5, 0.045, 0.02], "#5E5A56");
    P.boite([rx + fx + (i % 2 ? 0.12 : -0.1), h + 0.015, rz - 3.95], [0.28, 0.04, 0.02], "#6B6762");
  });
  // fenêtre chaude à l'est, rideaux, lampe de bureau
  r(9.0, 5.6, 1.0, 0.3, 4.4, 5.0, "#F4EBD2");
  RF.boite([rx + 8.95, 5.6, rz + 1.0], [0.3, 3.8, 4.4], "#FFE2A8");
  r(8.8, 5.6, -2.2, 0.5, 5.0, 1.2, "#B8584A");
  r(8.8, 5.6, 4.2, 0.5, 5.0, 1.2, "#B8584A");
  // lit (ouest), couverture verte, oreiller
  r(-7.0, 1.0, 3.6, 4.2, 1.6, 7.5, "#6B4A2E");
  r(-7.0, 1.9, 3.6, 4.0, 0.45, 7.2, "#2F5A45");
  r(-7.0, 2.4, 0.2, 3.0, 0.5, 1.6, "#F4EBD2");
  // bureau et chaise (nord-est) ; petit ballon sur l'étagère
  r(6.2, 2.4, -3.0, 5.0, 0.3, 2.2, "#8A5A33");
  r(4.2, 1.2, -3.0, 0.4, 2.4, 2.0, "#6B4A2E");
  r(8.0, 1.2, -3.0, 0.4, 2.4, 2.0, "#6B4A2E");
  RF.boite([rx + 6.8, 3.6, rz - 3.1], [0.7, 0.7, 0.7], "#FFE7A8");
  r(6.8, 2.9, -3.1, 0.2, 1.1, 0.2, "#5B626E");
  r(3.6, 6.4, -4.1, 3.2, 0.2, 0.6, "#775232");
  R.boule([rx + 3.2, 7.0, rz - 4.0], [0.34, 0.34, 0.34], "#E56A24", 1);
  // fanion vert et affiche (sans texte)
  R.boite([rx + 5.4, 7.2, rz - 4.1], [0.1, 2.4, 1.8], "#E8E8E2");
  R.boite([rx + 5.4, 7.2, rz - 4.05], [0.1, 1.6, 1.2], "#2F5A45");
  // tapis
  r(0.5, 0.06, 4.0, 7.0, 0.04, 5.0, "#C9B27A");

  return {
    gym: G.construire(),
    gymFen: GF.construire(),
    cor: C.construire(),
    corFen: CF.construire(),
    chambre: R.construire(),
    chambreFen: RF.construire(),
    papiers: P.construire(),
    foule: [FA.construire(), FB.construire(), FC.construire()],
  };
}
export type { V3 };
