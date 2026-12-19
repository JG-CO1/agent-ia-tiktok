/**
 * « Dans ce ferry de nuit, le chien noir » (ferry) — construction du décor en listes de boîtes et de plaques.
 * - `ferryFixe()` (repère du FERRY, calculé une fois) : coque bleu marine / bande rouge / blanc, hublots éclairés, nom sur les flancs et
 *   le tableau arrière, pont, pavois, rambardes blanches, salon vitré (fenêtres chaudes, porte étanche), bancs, lanternes, bouées orange,
 *   bittes, cordage, gamelle, pont supérieur, deux cheminées, canots de sauvetage, passerelle vitrée (console, écrans, barre, néons
 *   verts, ailerons, feux de navigation), mât, socle du grand projecteur.
 * - `quaiFixe()` (repère du MONDE, le quai la nuit) : quai, défenses, bittes et amarres, lampadaires orange, passerelle d'embarquement,
 *   portique « EMBARQUEMENT », panneau « FERRY DE NUIT — NE PAS TOUCHER LE CHIEN », gare maritime, ville au loin.
 * - `loinFixe()` (repère du MONDE) : l'île au phare et sa petite plage.
 * - `ferryVivant()` / `mondeVivant()` (chaque image) : porte étanche, horloge, halos des lanternes et des feux, tête du projecteur orientée
 *   vers sa cible ; faisceau, tache sur l'eau, chemin de lune, gerbe de la vague, éclaboussures et bouée du flash-back, faisceau du phare.
 */
import * as THREE from "three";
import { E, boueeLancee, cut, enMer, gerbe, horloge, lieu, plongeons, porte, projecteur, type DonneesF } from "./histoire";
import { BANCS, CHEMINEES, COQUE, EAU, GARE, HAUT, H_BANC, H_LAMPADAIRE, H_PHARE, H_RAMBARDE, ILE, LAMPADAIRES, LANTERNES, LUNE_DIR, PANNEAU, PASSERELLE, PASS_BAS, PASS_HAUT, PASS_LARG, PHARE, PLACE_CHIEN, PLAGE, PORTE, PROJ, QUAI, BITTES, SALON, X_RAMB, Z_RAMB, type V3 } from "./monde";
import { bx, cy, face, liste, pq, rayon, type Liste } from "./objets";
import { PI, alea, k01 } from "./poses";
import { RATIO_EMB, RATIO_GARE, RATIO_HORLOGE, RATIO_NOM, RATIO_PANNEAU, texBouee, texEcran, texEcume, texEmbarquement, texGare, texHaloBlanc, texHaloOr, texHaloRouge, texHaloVert, texHorloge, texNom, texPaillettes, texPanneau, texRayon } from "./toile";

const BLANC = "#E6E9E6";
const MARINE = "#14264A";
const ROUGE = "#B3262B";
const PONT = "#4E5A57";
const RAMB = "#EEF0EE";
const GRIS = "#8A9298";
const SOMBRE = "#22282E";
const ORANGE = "#E8621A";
const FENETRE = "#FFD49A";

function boite(L: Liste, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, k: "mat" | "lisse" | "metal" | "lum" | "sans" = "mat", lum?: number): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, k, undefined, null, lum);
}
/** Barre (boîte allongée) de `a` à `b`, section `ep`. */
function barre(L: Liste, a: V3, b: V3, ep: number, c: string, k: "mat" | "lisse" | "metal" = "lisse"): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  if (long < 1e-4) return;
  const y = d.clone().normalize();
  const ref = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const x = new THREE.Vector3().crossVectors(ref, y).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(ep), y.multiplyScalar(long), z.multiplyScalar(ep)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  L.b.push({ m, c, k });
}
/** Rambarde droite de `a` à `b` (sol), montants tous les `pas`. */
function rambarde(L: Liste, a: V3, b: V3, h = H_RAMBARDE, pas = 1.4): void {
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const n = Math.max(1, Math.round(long / pas));
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    bx(L, [a[0] + (b[0] - a[0]) * k, a[1] + h / 2, a[2] + (b[2] - a[2]) * k], [0.12, h, 0.12], RAMB, "mat");
  }
  // mat : une main courante lisse renvoie la lune droit dans l'objectif
  barre(L, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.16, RAMB, "mat");
  barre(L, [a[0], a[1] + h * 0.64, a[2]], [b[0], b[1] + h * 0.64, b[2]], 0.08, RAMB, "mat");
  barre(L, [a[0], a[1] + h * 0.3, a[2]], [b[0], b[1] + h * 0.3, b[2]], 0.08, RAMB);
}

// ================================================================== Le ferry (repère du bateau)
let MEMO_F: Liste | null = null;
export function ferryFixe(): Liste {
  if (MEMO_F) return MEMO_F;
  const L = liste();
  coque(L);
  pontArriere(L);
  salon(L);
  superieur(L);
  passerelle(L);
  MEMO_F = L;
  return L;
}
function coque(L: Liste): void {
  const { x0, x1, z0, z1, proue, quille } = COQUE;
  boite(L, x0, x1, quille, -5.2, z0, z1, MARINE, "lisse");
  boite(L, x0, x1, -5.2, -4.6, z0, z1, ROUGE, "lisse");
  boite(L, x0, x1, -4.6, -0.3, z0, z1, BLANC, "lisse");
  // la proue effilée (tranches de plus en plus étroites, relevées)
  const n = 8;
  for (let i = 0; i < n; i++) {
    const za = z1 + ((proue - z1) * i) / n;
    const zb = z1 + ((proue - z1) * (i + 1)) / n;
    const w = 11 * Math.pow(1 - (i + 0.5) / n, 0.65);
    const bas = quille + 4.5 * ((i + 1) / n) ** 1.5;
    boite(L, -w, w, bas, -5.2, za, zb, MARINE, "lisse");
    boite(L, -w, w, -5.2, -4.6, za, zb, ROUGE, "lisse");
    boite(L, -w, w, -4.6, 0.9 * ((i + 1) / n), za, zb, BLANC, "lisse");
  }
  // pavois (bordé bas au-dessus du pont) le long des flancs et à l'arrière
  for (const s of [-1, 1]) boite(L, s * 10.75, s * 11.1, -0.3, 0.55, z0, z1, BLANC, "lisse");
  boite(L, x0, x1, -0.3, 0.55, z0 - 0.1, z0 + 0.25, BLANC, "lisse");
  // liston sombre en haut de coque
  for (const s of [-1, 1]) boite(L, s * 11.0, s * 11.18, -0.75, -0.45, z0, z1, MARINE, "lisse");
  // hublots éclairés du pont garage / des cabines
  for (const s of [-1, 1])
    for (let z = z0 + 5; z < z1 - 2; z += 3.2) {
      bx(L, [s * 11.05, -2.6, z], [0.12, 0.62, 0.62], FENETRE, "lum", undefined, null, 1.25);
      bx(L, [s * 11.05, -2.6, z], [0.1, 0.78, 0.78], SOMBRE, "lisse");
    }
  // le nom sur les flancs et sur le tableau arrière (inventé)
  const nom = texNom(MARINE);
  for (const s of [-1, 1]) pq(L, [s * 11.14, -3.55, 6], [15, 15 / RATIO_NOM], nom, { r: [0, s * PI / 2, 0], alpha: true, rug: 0.5 });
  pq(L, [0, -2.6, z0 - 0.14], [12, 12 / RATIO_NOM], nom, { r: [0, PI, 0], alpha: true, rug: 0.5 });
  // porte du pont garage sur le tableau arrière (grande rampe relevée)
  boite(L, -5.5, 5.5, -4.4, -0.6, z0 - 0.22, z0 - 0.05, "#C8CCCA", "lisse");
  for (let x = -5; x <= 5; x += 1.25) boite(L, x - 0.05, x + 0.05, -4.3, -0.7, z0 - 0.3, z0 - 0.22, GRIS, "metal");
}
function pontArriere(L: Liste): void {
  // le pont (tout le long), une bande de sécurité jaune au bord de la poupe
  boite(L, -10.75, 10.75, -0.3, 0, COQUE.z0 + 0.25, COQUE.z1, PONT);
  boite(L, -10.5, 10.5, 0, 0.03, -41.2, -40.95, "#D8B020");
  // rambardes : arrière, flancs (portillon d'embarquement à bâbord, z ≈ −18)
  rambarde(L, [-X_RAMB, 0, Z_RAMB], [X_RAMB, 0, Z_RAMB], H_RAMBARDE, 1.32);
  rambarde(L, [X_RAMB, 0, Z_RAMB], [X_RAMB, 0, 38], H_RAMBARDE, 2.0);
  rambarde(L, [-X_RAMB, 0, Z_RAMB], [-X_RAMB, 0, -19.3], H_RAMBARDE, 2.0);
  rambarde(L, [-X_RAMB, 0, -16.7], [-X_RAMB, 0, 38], H_RAMBARDE, 2.0);
  // bouées orange sur la rambarde arrière et à l'arrière du salon
  const b = texBouee();
  for (const x of [-5.6, 5.0]) pq(L, [x, 1.2, Z_RAMB + 0.14], [1.15, 1.15], b, { alpha: true, rug: 0.6 });
  pq(L, [X_RAMB - 0.14, 1.2, -30], [1.15, 1.15], b, { r: [0, -PI / 2, 0], alpha: true, rug: 0.6 });
  // bittes et cordage enroulé
  // (bâbord : ni à x = -8.7, place de Lina et du chien en S6–S8, ni à -5.6, dans l axe du plan s8p3)
  for (const x of [-2.6, 8.7]) {
    cy(L, [x, 0.4, -40.4], [0.6, 0.8, 0.6], "#3A4048", "metal");
    cy(L, [x, 0.84, -40.4], [0.8, 0.1, 0.8], "#3A4048", "metal");
  }
  cy(L, [7.0, 0.13, -40.3], [1.3, 0.26, 1.3], "#BCA57A");
  cy(L, [7.0, 0.27, -40.3], [0.5, 0.04, 0.5], "#2A2A2A");
  // la gamelle du chien, à côté de sa place
  cy(L, [PLACE_CHIEN[0] - 2.0, 0.07, PLACE_CHIEN[2] + 0.9], [0.46, 0.14, 0.46], "#B8BEC4", "metal");
  cy(L, [PLACE_CHIEN[0] - 2.0, 0.11, PLACE_CHIEN[2] + 0.9], [0.36, 0.08, 0.36], "#2A3036", "lisse");
  // bancs contre le salon
  for (const c of BANCS) {
    boite(L, c[0] - 1.7, c[0] + 1.7, H_BANC - 0.12, H_BANC, c[2] - 0.45, c[2] + 0.45, "#7A5A3A", "lisse");
    boite(L, c[0] - 1.7, c[0] + 1.7, H_BANC + 0.15, H_BANC + 1.05, c[2] + 0.5, c[2] + 0.62, "#7A5A3A", "lisse");
    for (const dx of [-1.45, 1.45]) boite(L, c[0] + dx - 0.07, c[0] + dx + 0.07, 0, H_BANC - 0.12, c[2] - 0.35, c[2] + 0.35, GRIS, "metal");
  }
  // coffre à gilets de sauvetage
  boite(L, 7.6, 10.2, 0, 1.1, -27.5, -25.6, "#D8D2C0", "lisse");
  boite(L, 7.55, 10.25, 1.1, 1.2, -27.55, -25.55, ORANGE, "lisse");
}
function salon(L: Liste): void {
  const { x0, x1, z0, z1, h } = SALON;
  // le volume du salon (paroi arrière découpée autour de la porte)
  boite(L, x0, x1, 0, h, z0 + 0.3, z1, BLANC);
  const px0 = PORTE.x - PORTE.l / 2;
  const px1 = PORTE.x + PORTE.l / 2;
  boite(L, x0, px0, 0, h, z0, z0 + 0.3, BLANC);
  boite(L, px1, x1, 0, h, z0, z0 + 0.3, BLANC);
  boite(L, px0, px1, PORTE.h, h, z0, z0 + 0.3, BLANC);
  // l'intérieur, vu par la porte ouverte : lumière chaude
  boite(L, px0 + 0.05, px1 - 0.05, 0.02, PORTE.h - 0.05, z0 + 0.36, z0 + 0.4, "#FFCB80", "lum", 1.3);
  // encadrement de la porte étanche (seuil haut)
  boite(L, px0 - 0.22, px0, 0, PORTE.h + 0.2, z0 - 0.12, z0 + 0.02, GRIS, "metal");
  boite(L, px1, px1 + 0.22, 0, PORTE.h + 0.2, z0 - 0.12, z0 + 0.02, GRIS, "metal");
  boite(L, px0 - 0.22, px1 + 0.22, PORTE.h, PORTE.h + 0.22, z0 - 0.12, z0 + 0.02, GRIS, "metal");
  boite(L, px0, px1, 0, 0.35, z0 - 0.12, z0 + 0.02, GRIS, "metal");
  // fenêtres chaudes : flancs et face arrière
  for (const s of [-1, 1])
    for (let z = z0 + 1; z < z1 - 1.5; z += 3.4) {
      bx(L, [s * (x1 + 0.05), 2.55, z + 1.4], [0.1, 1.7, 2.8], FENETRE, "lum", undefined, null, 1.1);
      bx(L, [s * (x1 + 0.03), 2.55, z + 1.4], [0.06, 1.95, 3.05], "#3A4248", "lisse");
    }
  for (const [a, b] of [[-8.0, -5.6], [-2.4, 0.8], [1.8, 5.2], [6.6, 8.0]] as Array<[number, number]>) {
    boite(L, a, b, 1.6, 3.15, z0 - 0.1, z0, FENETRE, "lum", 1.05);
    boite(L, a - 0.12, b + 0.12, 1.48, 3.27, z0 - 0.06, z0 + 0.01, "#3A4248", "lisse");
  }
  // lanternes jaunes sur la face arrière (cage sombre, verre lumineux)
  for (const p of LANTERNES) {
    boite(L, p[0] - 0.24, p[0] + 0.24, p[1] + 0.26, p[1] + 0.36, p[2] - 0.2, p[2] + 0.28, SOMBRE, "metal");
    boite(L, p[0] - 0.2, p[0] + 0.2, p[1] - 0.3, p[1] - 0.22, p[2] - 0.16, p[2] + 0.24, SOMBRE, "metal");
    bx(L, [p[0], p[1], p[2]], [0.32, 0.5, 0.32], "#FFC45A", "lum", undefined, null, 1.2);
    boite(L, p[0] - 0.05, p[0] + 0.05, p[1] + 0.36, p[1] + 0.7, p[2] + 0.1, p[2] + 0.3, SOMBRE, "metal");
  }
  // distributeur de boissons à l'abri sous l'auvent (tribord)
  boite(L, 7.0, 8.2, 0, 2.6, -22.0 - 1.1, -22.0 - 0.35, "#2A5A9A", "lisse");
  bx(L, [7.6, 1.75, -23.12], [0.9, 0.9, 0.03], "#8FB8DA", "lum", undefined, null, 0.6);
}
function superieur(L: Liste): void {
  const { y, x0, x1, z0, z1 } = HAUT;
  // toit du salon = pont supérieur (avance en auvent au-dessus des bancs)
  boite(L, x0, x1, SALON.h, y, z0, z1, "#C8CCC8");
  boite(L, x0 - 0.05, x1 + 0.05, SALON.h - 0.25, SALON.h, z0 - 0.05, z0 + 0.3, MARINE, "lisse");
  rambarde(L, [x0 + 0.2, y, z0 + 0.2], [x1 - 0.2, y, z0 + 0.2], 1.3, 1.5);
  rambarde(L, [x0 + 0.2, y, z0 + 0.2], [x0 + 0.2, y, PASSERELLE.z0], 1.3, 2.2);
  rambarde(L, [x1 - 0.2, y, z0 + 0.2], [x1 - 0.2, y, PASSERELLE.z0], 1.3, 2.2);
  // deux cheminées
  for (const [x, z] of CHEMINEES) {
    cy(L, [x, y + 3.0, z], [2.6, 6.0, 3.2], BLANC, "lisse");
    cy(L, [x, y + 4.6, z], [2.66, 0.7, 3.26], ROUGE, "lisse");
    cy(L, [x, y + 6.05, z], [2.7, 0.3, 3.3], "#111316", "lisse");
  }
  // canots de sauvetage orange sur bossoirs
  for (const s of [-1, 1])
    for (const z of [-17, -3]) {
      boite(L, s * 7.2, s * 8.8, y + 0.9, y + 1.9, z - 2.4, z + 2.4, ORANGE, "lisse");
      boite(L, s * 7.3, s * 8.7, y + 1.9, y + 2.5, z - 2.1, z + 2.1, "#F2F0E8", "lisse");
      for (const dz of [-1.9, 1.9]) {
        boite(L, s * 6.6, s * 6.8, y, y + 3.1, z + dz - 0.1, z + dz + 0.1, GRIS, "metal");
        boite(L, s * 6.6, s * 8.2, y + 2.9, y + 3.1, z + dz - 0.1, z + dz + 0.1, GRIS, "metal");
      }
    }
  // plafonniers de pont sous l'auvent (ils éclairent le pont arrière)
  for (const x of [-6, 0, 6]) {
    boite(L, x - 0.5, x + 0.5, SALON.h - 0.12, SALON.h, -23.7, -23.2, SOMBRE, "metal");
    bx(L, [x, SALON.h - 0.17, -23.45], [0.8, 0.08, 0.36], "#FFE6B8", "lum", undefined, null, 1.5);
  }
  // sous-face sombre de l'auvent (sinon le plafonnier la « brûle »)
  boite(L, HAUT.x0 + 0.1, HAUT.x1 - 0.1, SALON.h - 0.012, SALON.h - 0.004, HAUT.z0 + 0.3, -22.0, "#3A3E44");
  // conteneurs techniques, manche à air
  boite(L, -2.6, 2.6, y, y + 1.6, -22, -18, "#9AA4A8", "lisse");
  cy(L, [3.4, y + 1.0, -14], [0.5, 2.0, 0.5], BLANC, "lisse");
  cy(L, [3.4, y + 2.1, -13.8], [0.9, 0.7, 0.9], BLANC, "lisse");
}
function passerelle(L: Liste): void {
  const { x0, x1, z0, z1, y0, y1 } = PASSERELLE;
  const yb = y0 + 1.8;
  const yh = y1 - 1.0;
  // paroi arrière, parois latérales et avant (allège + bandeau), montants : vitres sans verre (on voit l'intérieur)
  boite(L, x0, x1, y0, y1, z0, z0 + 0.3, BLANC);
  for (const s of [-1, 1]) {
    boite(L, s * 6.7, s * 7.0, y0, yb, z0 + 0.3, z1, BLANC);
    boite(L, s * 6.7, s * 7.0, yh, y1, z0 + 0.3, z1, BLANC);
    for (const z of [z0 + 0.3, 13.4, 16.7]) boite(L, s * 6.7, s * 7.0, yb, yh, z, z + 0.25, BLANC);
  }
  boite(L, x0, x1, y0, yb, z1 - 0.3, z1, BLANC);
  boite(L, x0, x1, yh, y1, z1 - 0.3, z1, BLANC);
  for (const x of [-6.85, -2.5, 3.6, 6.85]) boite(L, x - 0.14, x + 0.14, yb, yh, z1 - 0.3, z1, BLANC);
  // bandeau bleu sous le toit, toit débordant
  boite(L, x0 - 0.02, x1 + 0.02, yh - 0.22, yh, z1 - 0.32, z1 + 0.02, MARINE, "lisse");
  boite(L, x0 - 0.6, x1 + 0.6, y1, y1 + 0.3, z0 - 0.4, z1 + 0.6, "#D8DCD8");
  // ailerons de passerelle, feux de navigation (rouge bâbord, vert tribord)
  for (const s of [-1, 1]) {
    boite(L, s * 7.0, s * 10.4, y0 - 0.2, y0, 13.0, 19.0, "#C8CCC8");
    rambarde(L, [s * 10.2, y0, 13.2], [s * 10.2, y0, 18.8], 1.3, 1.4);
    boite(L, s * 10.0, s * 10.4, y0 + 1.1, y0 + 1.6, 16.0, 16.5, SOMBRE, "metal");
    bx(L, [s * 10.45, y0 + 1.35, 16.25], [0.12, 0.34, 0.34], s < 0 ? "#FF3030" : "#30FF6A", "lum", undefined, null, 2.2);
  }
  // l'intérieur : plancher sombre, console, écrans, barre, manette, néons verts au plafond
  boite(L, x0 + 0.3, x1 - 0.3, y0, y0 + 0.04, z0 + 0.3, z1 - 0.3, "#2A2E30");
  boite(L, -5.2, 5.2, y0, y0 + 1.25, 18.6, 19.6, "#2A3036", "lisse");
  bx(L, [0, y0 + 1.35, 19.05], [10.4, 0.2, 1.2], "#20262A", "lisse", [-0.35, 0, 0]);
  pq(L, [-2.2, y0 + 1.55, 18.92], [1.5, 1.0], texEcran(0), { r: [-0.55, PI, 0], lum: 0.9 });
  pq(L, [3.2, y0 + 1.55, 18.92], [1.5, 1.0], texEcran(1), { r: [-0.55, PI, 0], lum: 0.85 });
  for (let i = 0; i < 9; i++) bx(L, [-4.6 + i * 1.1, y0 + 1.42, 19.35], [0.12, 0.08, 0.12], i % 3 ? "#FFB030" : "#3AFF8A", "lum", undefined, null, 1.8);
  // la barre (roue) et la manette des moteurs
  cy(L, [-0.4, y0 + 1.95, 18.3], [1.2, 0.08, 1.2], "#5A3A22", "lisse", [PI / 2 - 0.3, 0, 0]);
  cy(L, [-0.4, y0 + 1.95, 18.3], [0.24, 0.3, 0.24], "#B8A070", "metal", [PI / 2 - 0.3, 0, 0]);
  boite(L, 1.5, 2.1, y0 + 1.3, y0 + 1.5, 18.6, 19.0, "#1A1A1E", "lisse");
  for (const x of [-4.2, 4.2]) bx(L, [x, y1 - 0.12, 15.0], [0.18, 0.08, 7.5], "#5AFFA0", "lum", undefined, null, 0.9);
  // sièges de pilotage
  for (const x of [-3.2, 3.6]) {
    cy(L, [x, y0 + 0.5, 16.8], [0.18, 1.0, 0.18], GRIS, "metal");
    boite(L, x - 0.45, x + 0.45, y0 + 1.0, y0 + 1.15, 16.4, 17.2, "#1A1A1E", "lisse");
  }
  // le mât et son feu blanc
  cy(L, [0, y1 + 3.3, 11.2], [0.26, 6.0, 0.26], BLANC, "lisse");
  bx(L, [0, y1 + 6.4, 11.2], [0.3, 0.3, 0.3], "#FFFFFF", "lum", undefined, null, 2.4);
  boite(L, -1.4, 1.4, y1 + 4.6, y1 + 4.75, 11.1, 11.3, BLANC, "lisse");
  // le socle et la fourche du grand projecteur
  boite(L, PROJ[0] - 0.55, PROJ[0] + 0.55, y1 + 0.3, PROJ[1] - 0.85, PROJ[2] - 0.55, PROJ[2] + 0.55, SOMBRE, "metal");
  cy(L, [PROJ[0], PROJ[1] - 0.8, PROJ[2]], [1.3, 0.12, 1.3], SOMBRE, "metal");
}

// ================================================================== Le quai (repère du monde)
let MEMO_Q: Liste | null = null;
export function quaiFixe(): Liste {
  if (MEMO_Q) return MEMO_Q;
  const L = liste();
  const { bord, y, z0, z1 } = QUAI;
  boite(L, -520, bord, -12, y, z0, z1, "#4C5054");
  boite(L, bord - 0.9, bord - 0.6, y, y + 0.05, z0, z1, "#C8A21A");
  // bordure de quai (chasse-roue) et défenses noires
  boite(L, bord - 0.45, bord, y, y + 0.35, z0, z1, "#6A6E72");
  for (let z = -70; z <= 70; z += 7) cy(L, [bord + 0.45, y - 2.0, z], [0.9, 2.6, 0.9], "#141416");
  // bittes et amarres jusqu'aux bittes du ferry
  for (const z of BITTES) {
    cy(L, [bord - 1.6, y + 0.45, z], [0.7, 0.9, 0.7], "#1A1C20", "lisse");
    cy(L, [bord - 1.6, y + 0.95, z], [0.95, 0.12, 0.95], "#1A1C20", "lisse");
    const zb = z < -20 ? -40.4 : z < 0 ? -26 : z < 20 ? 12 : 34;
    barre(L, [bord - 1.6, y + 0.8, z], [-10.6, 0.5, zb], 0.12, "#BCA57A", "mat");
  }
  // lampadaires orange
  for (const p of LAMPADAIRES) {
    cy(L, [p[0], p[1] + H_LAMPADAIRE / 2, p[2]], [0.26, H_LAMPADAIRE, 0.26], "#2A2E32", "metal");
    boite(L, p[0], p[0] + 1.3, p[1] + H_LAMPADAIRE - 0.15, p[1] + H_LAMPADAIRE, p[2] - 0.08, p[2] + 0.08, "#2A2E32", "metal");
    boite(L, p[0] + 0.8, p[0] + 1.6, p[1] + H_LAMPADAIRE - 0.35, p[1] + H_LAMPADAIRE - 0.1, p[2] - 0.3, p[2] + 0.3, "#2A2E32", "metal");
    boite(L, p[0] + 0.86, p[0] + 1.54, p[1] + H_LAMPADAIRE - 0.45, p[1] + H_LAMPADAIRE - 0.35, p[2] - 0.24, p[2] + 0.24, "#FFAA44", "lum", 2.6);
  }
  // la passerelle d'embarquement (rampe métallique, mains courantes)
  {
    const a = PASS_BAS;
    const b = PASS_HAUT;
    const w = PASS_LARG / 2;
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    bx(L, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, a[2]], [long, 0.2, PASS_LARG], "#8A949A", "metal", [0, 0, ang]);
    for (let i = 1; i < 12; i++) {
      const k = i / 12;
      bx(L, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.03, a[2]], [0.08, 0.06, PASS_LARG - 0.2], "#5A646A", "metal", [0, 0, ang]);
    }
    for (const s of [-1, 1]) {
      const z = a[2] + s * (w - 0.06);
      barre(L, [a[0], a[1] + 1.1, z], [b[0], b[1] + 1.1, z], 0.1, "#C8CCD0");
      for (let i = 0; i <= 6; i++) {
        const k = i / 6;
        barre(L, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 1.1, z], 0.08, "#C8CCD0");
      }
    }
    // portique « EMBARQUEMENT » au pied de la rampe
    const xg = a[0] - 2.2;
    for (const s of [-1, 1]) boite(L, xg - 0.15, xg + 0.15, y, y + 4.6, a[2] + s * 2.4 - 0.15, a[2] + s * 2.4 + 0.15, "#2A2E32", "metal");
    boite(L, xg - 0.2, xg + 0.2, y + 4.0, y + 5.2, a[2] - 2.6, a[2] + 2.6, "#1A2230", "lisse");
    pq(L, [xg - 0.24, y + 4.6, a[2]], [4.8, 4.8 / RATIO_EMB], texEmbarquement(), { r: [0, -PI / 2, 0], lum: 1.2 });
    pq(L, [xg + 0.24, y + 4.6, a[2]], [4.8, 4.8 / RATIO_EMB], texEmbarquement(), { r: [0, PI / 2, 0], lum: 1.2 });
  }
  // le panneau de la règle, face au quai (−x), sur deux poteaux
  {
    const p = PANNEAU;
    const w = 3.4;
    const h = w / RATIO_PANNEAU;
    const yc = p[1] + 1.4 + h / 2;
    for (const s of [-1, 1]) boite(L, p[0] - 0.08, p[0] + 0.08, p[1], yc + h / 2, p[2] + s * (w / 2 - 0.2) - 0.08, p[2] + s * (w / 2 - 0.2) + 0.08, "#3A3E42", "metal");
    boite(L, p[0] + 0.1, p[0] + 0.22, yc - h / 2 - 0.08, yc + h / 2 + 0.08, p[2] - w / 2 - 0.08, p[2] + w / 2 + 0.08, "#2A2E32", "lisse");
    pq(L, [p[0] + 0.02, yc, p[2]], [w, h], texPanneau(), { r: [0, -PI / 2, 0], rug: 0.5 });
  }
  // la gare maritime (fenêtres chaudes, enseigne)
  {
    const g = GARE;
    boite(L, g.x0, g.x1, y, y + g.h, g.z0, g.z1, "#7A766E");
    boite(L, g.x0 - 0.6, g.x1 + 1.2, y + g.h, y + g.h + 0.4, g.z0 - 0.6, g.z1 + 0.6, "#3A3C40");
    for (let z = g.z0 + 2; z < g.z1 - 2; z += 4) {
      boite(L, g.x1, g.x1 + 0.1, y + 0.6, y + 3.6, z, z + 2.8, FENETRE, "lum", 1.15);
      boite(L, g.x1, g.x1 + 0.1, y + 4.6, y + 6.4, z, z + 2.8, z % 8 < 4 ? FENETRE : "#5A5446", z % 8 < 4 ? "lum" : "mat", 1.0);
    }
    boite(L, g.x1 + 0.1, g.x1 + 0.5, y + 7.0, y + 8.6, (g.z0 + g.z1) / 2 - 6.5, (g.z0 + g.z1) / 2 + 6.5, "#1A2230", "lisse");
    pq(L, [g.x1 + 0.56, y + 7.8, (g.z0 + g.z1) / 2], [12, 12 / RATIO_GARE], texGare(), { r: [0, PI / 2, 0], lum: 1.25 });
  }
  // la ville au loin : silhouettes et fenêtres allumées ; collines
  for (let i = 0; i < 44; i++) {
    const x = -150 - alea(i * 3) * 220;
    const z = -260 + i * 12 + alea(i * 5) * 8;
    const h = 8 + alea(i * 7) * 26;
    const w = 8 + alea(i * 11) * 10;
    boite(L, x - w / 2, x + w / 2, y, y + h, z - 5, z + 5, "#0C1018");
    for (let j = 0; j < 4; j++) if (alea(i * 13 + j) > 0.35) bx(L, [x + w / 2 + 0.1, y + 2 + alea(i * 17 + j) * (h - 4), z - 3 + alea(i * 19 + j) * 6], [0.2, 0.9, 1.4], alea(i + j) > 0.3 ? "#FFC870" : "#FFE6B0", "lum", undefined, null, 1.4);
  }
  for (let i = 0; i < 8; i++) bx(L, [-480, y + 10 + 14 * alea(i * 23), -300 + i * 80], [60, 40 + 30 * alea(i * 29), 120], "#070A10");
  MEMO_Q = L;
  return L;
}

// ================================================================== L'île au phare (repère du monde)
let MEMO_L: Liste | null = null;
export function loinFixe(): Liste {
  if (MEMO_L) return MEMO_L;
  const L = liste();
  const [ix, , iz] = ILE;
  bx(L, [ix + 10, EAU + 4, iz + 30], [150, 14, 70], "#121820");
  bx(L, [ix + 30, EAU + 14, iz + 40], [80, 26, 46], "#0E141C");
  bx(L, [ix - 10, EAU + 9, iz + 52], [60, 22, 40], "#10161E");
  // rochers et socle du phare
  bx(L, [PHARE[0], PHARE[1] - 2, PHARE[2]], [12, 8, 12], "#2A2E34");
  const base = PHARE[1] + 2;
  const sec = 5;
  for (let i = 0; i < sec; i++) {
    const h = H_PHARE / sec;
    const d = 5.0 - i * 0.5;
    cy(L, [PHARE[0], base + h * (i + 0.5), PHARE[2]], [d, h, d], i % 2 ? ROUGE : "#ECECE4", "lisse");
  }
  const yt = base + H_PHARE;
  cy(L, [PHARE[0], yt + 0.3, PHARE[2]], [4.4, 0.6, 4.4], SOMBRE, "metal");
  cy(L, [PHARE[0], yt + 2.0, PHARE[2]], [2.6, 2.8, 2.6], "#FFF2C8", "lum", undefined, null, 2.6);
  cy(L, [PHARE[0], yt + 3.8, PHARE[2]], [3.2, 0.8, 3.2], ROUGE, "lisse");
  // la petite plage au pied du phare : sable, pente vers l'eau, rochers, algues, un vieux poteau
  const [px, py, pz] = PLAGE;
  boite(L, px - 22, px + 22, EAU - 2, py, pz - 2, pz + 16, "#B4A486");
  bx(L, [px, py - 3.2, pz - 5.2], [44, 4.0, 8], "#A89878", "mat", [-0.32, 0, 0]);
  for (let i = 0; i < 9; i++) bx(L, [px - 20 + i * 5 + alea(i) * 2, py + 0.3, pz + 6 + alea(i * 3) * 8], [1.6 + alea(i * 5) * 2.2, 1.2 + alea(i * 7) * 1.6, 1.4 + alea(i * 9) * 2], "#3A3E44", "mat", [0, alea(i * 11) * 3, 0.2]);
  for (let i = 0; i < 14; i++) bx(L, [px - 18 + alea(i * 13) * 36, py + 0.03, pz - 0.5 + alea(i * 17) * 3], [0.9, 0.06, 0.3], "#3A4A2A", "mat", [0, alea(i * 19) * 3, 0]);
  cy(L, [px + 6, py + 1.2, pz + 3.5], [0.3, 2.4, 0.3], "#5A4A3A");
  MEMO_L = L;
  return L;
}

// ================================================================== Ce qui bouge, sur le ferry (repère du bateau)
/** Direction (unitaire) du projecteur vers sa cible, depuis la lampe (repère du bateau, roulis négligé). */
export function dirProj(cible: V3): V3 {
  const d: V3 = [cible[0] - PROJ[0], cible[1] - PROJ[1], cible[2] - PROJ[2]];
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  return [d[0] / n, d[1] / n, d[2] / n];
}
export function ferryVivant(d: DonneesF, T: number, cam: V3): Liste {
  const L = liste();
  const l = lieu(d, T);
  const e = E(d);
  // la porte étanche, sur ses gonds (bord gauche x = −5), s'ouvre vers l'extérieur
  {
    const a = porte(d, T) * 1.75;
    const gx = PORTE.x - PORTE.l / 2;
    const gz = SALON.z0 - 0.06;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const P = (u: number, y: number, w = 0): V3 => [gx + ca * u + sa * w, y, gz - sa * u + ca * w];
    const ry = a;
    bx(L, P(PORTE.l / 2 - 0.02, PORTE.h / 2 + 0.05, -0.06), [PORTE.l - 0.04, PORTE.h - 0.3, 0.12], "#7E888E", "metal", [0, ry, 0]);
    bx(L, P(PORTE.l / 2, 2.6, -0.16), [0.9, 0.5, 0.06], "#9CA6AC", "metal", [0, ry, 0]);
    cy(L, P(PORTE.l - 0.4, 1.6, -0.2), [0.45, 0.06, 0.45], "#B83A2A", "metal", [PI / 2, ry, 0]);
  }
  // l'horloge de la passerelle (23:59 → 00:00), au-dessus de la porte du fond
  pq(L, [0.6, 9.6, PASSERELLE.z0 + 0.34], [1.5, 1.5 / RATIO_HORLOGE], texHorloge(horloge(d, T)), { lum: 1.0 });
  // halos des lanternes, des feux de navigation, des écrans
  const nuit = l !== "ile";
  if (nuit) {
    for (const p of LANTERNES) face(L, [p[0], p[1], p[2] - 0.3], 1.2, cam, texHaloOr(), 0.18 * Math.min(1, Math.max(0, (Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]) - 3) / 6)));
    face(L, [-10.6, PASSERELLE.y0 + 1.35, 16.25], 1.4, cam, texHaloRouge(), 0.7);
    face(L, [10.6, PASSERELLE.y0 + 1.35, 16.25], 1.4, cam, texHaloVert(), 0.7);
    face(L, [0, PASSERELLE.y1 + 6.4, 11.2], 1.6, cam, texHaloBlanc(), 0.6);
    face(L, [0, PASSERELLE.y0 + 1.8, 19.4], 4.0, cam, texHaloVert(), 0.07);
  }
  // la tête du grand projecteur, orientée vers sa cible
  {
    const pr = projecteur(d, T);
    const dir = dirProj(pr.cible);
    const yaw = Math.atan2(dir[0], dir[2]);
    const pitch = Math.asin(Math.max(-1, Math.min(1, dir[1])));
    const r: V3 = [-pitch, yaw, 0];
    const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0], r[1], 0, "YXZ")).setPosition(PROJ[0], PROJ[1], PROJ[2]);
    const loc = (v: V3): V3 => {
      const w = new THREE.Vector3(v[0], v[1], v[2]).applyMatrix4(M);
      return [w.x, w.y, w.z];
    };
    for (const s of [-1, 1]) bx(L, [PROJ[0] + s * 0.82, PROJ[1] - 0.4, PROJ[2]], [0.14, 0.9, 0.4], SOMBRE, "metal", [0, yaw, 0]);
    L.c.push({ m: new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeRotationX(PI / 2).scale(new THREE.Vector3(1.4, 1.5, 1.4))), c: "#3A4046", k: "metal" });
    L.c.push({ m: new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0, 0, 0.78).scale(new THREE.Vector3(1.5, 0.08, 1.5))), c: "#2A2E32", k: "metal" });
    const on = pr.on;
    // près de la caméra (plan par-dessus l'épaule du projecteur) : la lentille ne doit pas tout éblouir
    const pres = Math.min(1, Math.max(0, (Math.hypot(cam[0] - PROJ[0], cam[1] - PROJ[1], cam[2] - PROJ[2]) - 6) / 14));
    L.c.push({ m: new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0, 0, 0.8).scale(new THREE.Vector3(1.22, 0.04, 1.22))), c: on > 0.05 ? "#F4FAFF" : "#5A6470", k: on > 0.05 ? "lum" : "lisse", lum: 1 + 0.9 * on * pres });
    if (on > 0.05) face(L, loc([0, 0, 1.0]), 2.4 * on, cam, texHaloBlanc(), 0.6 * on * pres);
    void e;
  }
  // la gerbe d'eau de la vague (S6), sur le pont et contre le flanc bâbord
  // (les paquets trop près de l'objectif s'effacent : sinon ils bouchent le cadre)
  for (const g of gerbe(d, T)) {
    const pres = Math.min(1, Math.max(0, (Math.hypot(g.p[0] - cam[0], g.p[1] - cam[1], g.p[2] - cam[2]) - 6) / 6));
    face(L, g.p, g.s, cam, texEcume(), g.o * pres, false);
  }
  return L;
}

// ================================================================== Ce qui bouge, dans le monde
/** Chemin de lune sur l'eau (plaque additive à plat, de la caméra vers la lune). */
function cheminLune(L: Liste, cam: V3, brut: number): void {
  const hx = LUNE_DIR[0];
  const hz = LUNE_DIR[2];
  const n = Math.hypot(hx, hz) || 1;
  const ax = -hx / n;
  const az = -hz / n;
  // la plaque, à plat : son +y local pointe vers la caméra (bout étroit de la texture côté caméra)
  const ry = Math.atan2(-ax, -az);
  const long = 520;
  const c: V3 = [cam[0] - ax * (long / 2 + 8), EAU + 0.05, cam[2] - az * (long / 2 + 8)];
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, ry, 0, "YXZ")), new THREE.Vector3(150, long, 1));
  L.p.push({ m, tex: texPaillettes(), brut: Math.round(brut * 20) / 20, additif: true });
}
export function mondeVivant(d: DonneesF, T: number, cam: V3, versMonde: (v: V3) => V3): Liste {
  const L = liste();
  const l = lieu(d, T);
  const e = E(d);
  // la lune sur l'eau (pas dans le passé, couvert, ni à l'aube)
  if (l === "mer" || l === "veille" || l === "quai") cheminLune(L, cam, l === "quai" ? 0.35 : 0.6);
  // le faisceau du projecteur, la tache sur l'eau, le halo de la lampe
  const pr = projecteur(d, T);
  if (pr.on > 0.02 && enMer(l)) {
    const dir = dirProj(pr.cible);
    const o = versMonde([PROJ[0] + dir[0] * 0.9, PROJ[1] + dir[1] * 0.9, PROJ[2] + dir[2] * 0.9]);
    const c = pr.cible;
    const dv: V3 = [c[0] - o[0], c[1] - o[1], c[2] - o[2]];
    const long = Math.hypot(dv[0], dv[1], dv[2]);
    const u: V3 = [dv[0] / long, dv[1] / long, dv[2] / long];
    // vu dans l'axe (caméra près du projecteur ou de la cible), le ruban se replie en une nappe blanche : on l'efface
    const vc: V3 = [o[0] - cam[0], o[1] - cam[1], o[2] - cam[2]];
    const nv = Math.hypot(vc[0], vc[1], vc[2]) || 1;
    const cx = (u[1] * vc[2] - u[2] * vc[1]) / nv, cyy = (u[2] * vc[0] - u[0] * vc[2]) / nv, cz = (u[0] * vc[1] - u[1] * vc[0]) / nv;
    const axe = Math.min(1, Math.max(0, (Math.hypot(cx, cyy, cz) - 0.12) / 0.3));
    rayon(L, o, u, long, 5.5, cam, texRayon("blanc"), 0.32 * pr.on * axe);
    rayon(L, o, u, long, 2.0, cam, texRayon("blanc"), 0.48 * pr.on * axe);
    // la tache de lumière sur les vagues (plaque à plat, étirée dans l'axe du faisceau)
    const ry = Math.atan2(u[0], u[2]);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(c[0], EAU + 0.35, c[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, ry, 0, "YXZ")), new THREE.Vector3(14, 26, 1));
    L.p.push({ m, tex: texHaloBlanc(), brut: Math.round(0.55 * pr.on * 20) / 20, additif: true });
    face(L, [c[0], EAU + 1.2, c[2]], 7, cam, texHaloBlanc(), 0.16 * pr.on);
  }
  // les halos des lampadaires du quai
  if (l === "quai") for (const p of LAMPADAIRES) face(L, [p[0] + 1.2, p[1] + H_LAMPADAIRE - 0.6, p[2]], 4.2, cam, texHaloOr(), 0.55);
  // le phare : lanterne et faisceau qui tourne
  {
    const yt = PHARE[1] + 2 + H_PHARE + 2.0;
    const top: V3 = [PHARE[0], yt, PHARE[2]];
    face(L, top, 22, cam, texHaloOr(), l === "ile" ? 0.35 : 0.75);
    const a = T * 0.9;
    const u: V3 = [Math.sin(a), 0, Math.cos(a)];
    rayon(L, top, u, 160, 9, cam, texRayon("or"), l === "ile" ? 0.12 : 0.3);
  }
  // flash-back : éclaboussures, anneaux d'écume, la bouée lancée
  if (l === "passe")
    for (const [x, z, t0, f] of plongeons(d)) {
      const u = T - t0;
      if (u < 0 || u > 2.2) continue;
      for (let i = 0; i < 14; i++) {
        const a = alea(i * 3 + Math.round(t0 * 10)) * 2 * PI;
        const v = 2 + 3 * alea(i * 7);
        const vy = 5 + 5 * alea(i * 11);
        const y = EAU + vy * u - 9 * u * u;
        if (y < EAU) continue;
        face(L, [x + Math.cos(a) * v * u * 0.5, y, z + Math.sin(a) * v * u * 0.5], (0.5 + 0.9 * alea(i * 13)) * f, cam, texEcume(), 0.8 * (1 - u / 2.2), false);
      }
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, EAU + 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0)), new THREE.Vector3(1.5 + 3 * u * f, 1.5 + 3 * u * f, 1));
      L.p.push({ m, tex: texEcume(), brut: Math.round(0.6 * (1 - u / 2.2) * 20) / 20, alpha: true });
    }
  const b = boueeLancee(d, T);
  if (b) pq(L, b, [1.3, 1.3], texBouee(), { r: [-PI / 2 + 0.4, 0.5, 0], alpha: true, rug: 0.6 });
  void k01;
  void cut;
  void e;
  return L;
}
export { BANCS };
