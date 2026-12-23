/**
 * « Planétarium » — décors fixes. `salle` : la salle ronde (rotonde lambrissée, toits de ville au bas du dôme, 199 fauteuils rouges, boule-projecteur, échelle roulante
 * de pompier en laiton, porte à hublot, petite étoile et sa boîte à pile). `chambre` : la chambre de mamie enfant. Les ampoules du ciel sont une seule liste d'instances.
 */
import * as THREE from "three";
import { cable, cy, bx, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { ASSISE } from "../atelier/decors";
import { AL, BOITE, EA, HP, LARG, LP, PAS_B, PETITE, PI, PLANCHE, PROJ, RANGEE, RH, RYC, SIEGES, U, V, Y0, alea, dome, pol, surEchelle, surPlateau, type Siege } from "./histoire";
import { pt, tr, type M4, type V3 } from "../fleurs/poses";
import { texCiel, texEtiquette, texNuit, texPapi, texToucher, texTravaux } from "./toile";

export const COUL = {
  velours: "#D42A3C", velours2: "#A81D30", bois: "#8A5230", boisF: "#5E3620", laiton: "#E2AE4C", laitonF: "#A87A2C", mur: "#2C4C9A", mur2: "#24407F", tapis: "#26306E", allee: "#C99B3E",
  acier: "#4A5570", noir: "#262C40", or: "#FFC93C", orClair: "#FFF0B0", bleu: "#BFD8FF", creme: "#F6EDDA",
};
const N = false as const;
/** Poutre de `a` à `b` (l = largeur le long de `lat`, ep = épaisseur), découpée en tronçons de 5 u au plus. */
export function poutre(L: ListeO, a: V3, b: V3, l: number, ep: number, c: string, k: Fam, lat: V3 = V, nom: string | false = N): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), lg = d.length(), n = Math.max(1, Math.ceil(lg / 5)), y = d.clone().normalize();
  const x = new THREE.Vector3(...lat), z = new THREE.Vector3().crossVectors(x, y).normalize(); x.crossVectors(y, z).normalize();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const m = new THREE.Matrix4().makeBasis(x.clone().multiplyScalar(l), y.clone().multiplyScalar(lg / n + 0.004), z.clone().multiplyScalar(ep)).setPosition(a[0] + d.x * u, a[1] + d.y * u, a[2] + d.z * u);
    L.b.push({ m, c, k, nom });
  }
}
/** Étoile à cinq branches dans le plan xy de `M` : cinq losanges, un cœur, et une étoile plus claire en relief devant. */
export function etoile(L: ListeO, M: M4, R: number, ep: number, c: string, cc: string, lum: number, k: Fam = "lum"): void {
  const couche = (q: number, e: number, z: number, col: string, l: number) => {
    const r = 0.56 * R * q, al = 0.468;
    for (let i = 0; i < 5; i++) {
      const th = PI / 2 + (i * 2 * PI) / 5, X = new THREE.Vector3(Math.cos(th - al) * r, Math.sin(th - al) * r, 0), Y = new THREE.Vector3(Math.cos(th + al) * r, Math.sin(th + al) * r, 0);
      const m = new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3(0, 0, e)).setPosition((Math.cos(th) * R * q) / 2, (Math.sin(th) * R * q) / 2, z);
      L.b.push({ m: m.premultiply(M), c: col, k, lum: k === "lum" ? l : undefined, nom: N });
    }
    cy(L, [0, 0, z], [R * 0.98 * q, e * 0.98, R * 0.98 * q], col, k, [PI / 2, 0, 0], M, k === "lum" ? l : undefined, N);
  };
  couche(1, ep, 0, c, lum); couche(0.66, ep * 1.3, 0, cc, lum * 1.25);
}
/** Culot de laiton fileté (axe y, sommet vers +y). */
export function culot(L: ListeO, M: M4, d: number, h: number): void {
  cy(L, [0, 0, 0], [d, h, d], COUL.laiton, "metal", undefined, M, undefined, N);
  for (let i = 0; i < 3; i++) cy(L, [0, (i - 1) * h * 0.28, 0], [d * 1.14, h * 0.13, d * 1.14], "#F2CE7A", "metal", [0.1, 0, 0], M, undefined, N);
  cy(L, [0, h * 0.58, 0], [d * 0.42, h * 0.18, d * 0.42], COUL.acier, "metal", undefined, M, undefined, N);
}

// ------------------------------------------------------------------ Les fauteuils
export const HS = ASSISE(EA);
export const INCL = -0.5;
function fauteuil(L: ListeO, s: Siege): void {
  const M = tr(null, s.p, [0, s.ry, 0]), S = "~fauteuil";
  bx(L, [0, 0.12, -0.05], [0.5, 0.24, 0.5], COUL.noir, "metal", undefined, M, undefined, S);
  bx(L, [0, HS - 0.09, 0.02], [0.94, 0.2, 0.92], s.i % 7 === 3 ? COUL.velours2 : COUL.velours, "tissu", [-0.08, 0, 0], M, undefined, S);
  const D = tr(M, [0, HS - 0.02, -0.4], [INCL, 0, 0]);
  bx(L, [0, 0.72, -0.1], [0.96, 1.5, 0.2], COUL.velours, "tissu", undefined, D, undefined, S); bx(L, [0, 1.34, 0.03], [0.74, 0.3, 0.12], COUL.velours2, "tissu", undefined, D, undefined, S);
  bx(L, [0, 0.7, -0.225], [0.9, 1.36, 0.06], COUL.boisF, "bois", undefined, D, undefined, S);
  for (const c of [-1, 1]) { bx(L, [c * 0.53, HS + 0.27, 0.0], [0.13, 0.09, 0.86], COUL.bois, "bois", undefined, M, undefined, S); bx(L, [c * 0.53, HS * 0.5 + 0.06, -0.1], [0.1, HS + 0.36, 0.3], COUL.noir, "metal", undefined, M, undefined, S); }
  bx(L, [0, 1.06, -0.262], [0.24, 0.15, 0.02], COUL.laiton, "metal", undefined, D, undefined, N);
}

// ------------------------------------------------------------------ La boule-projecteur (à l'ancienne : deux globes percés de lentilles)
function projecteur(L: ListeO): void {
  const M = tr(null, PROJ, [0, 0.6, 0]);
  cy(L, [0, 0.14, 0], [2.1, 0.28, 2.1], COUL.boisF, "bois", undefined, M, undefined, "projecteur"); cy(L, [0, 0.32, 0], [1.7, 0.1, 1.7], COUL.laiton, "metal", undefined, M, undefined, N);
  cy(L, [0, 0.72, 0], [0.62, 0.8, 0.62], COUL.acier, "metal", undefined, M, undefined, "projecteur");
  for (const c of [-1, 1]) { bx(L, [c * 0.72, 1.3, 0], [0.12, 1.3, 0.24], COUL.laitonF, "metal", [0, 0, c * -0.1], M, undefined, "projecteur"); sp(L, [c * 0.7, 1.92, 0], [0.26, 0.26, 0.26], COUL.laiton, "metal", undefined, M); }
  const B = tr(M, [0, 1.92, 0], [0.62, 0, 0]);
  cy(L, [0, 0, 0], [0.54, 0.9, 0.54], COUL.laiton, "metal", undefined, B, undefined, N);
  for (const q of [-1, 1]) {
    sp(L, [0, q * 0.74, 0], [1.16, 1.16, 1.16], "#39445F", "lisse", undefined, B);
    for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, a = i * 2.4, r = Math.sqrt(1 - y * y); sp(L, [Math.cos(a) * r * 0.565, q * 0.74 + y * 0.565, Math.sin(a) * r * 0.565], [0.13, 0.13, 0.13], i % 3 ? COUL.laiton : COUL.bleu, "metal", undefined, B); }
  }
}

// ------------------------------------------------------------------ L'échelle roulante
/** Barreaux de l'échelle : hauteur du n-ième. */
export const hBarreau = (n: number) => 0.42 + n * PAS_B;
const NBAR = Math.floor((HP - 0.35) / PAS_B);
/** Haut du mât : deux barreaux au-dessus du plateau ; mamie s'y tient et y accroche sa corde. */
export const mat = (y: number, lat = 0): V3 => surPlateau(2.52 - 0.12 * y, lat, y);
export const ANNEAU = mat(1.72, 0);
function roue(L: ListeO, c: V3, R: number): void {
  const P = (a: number, r: number): V3 => [c[0] + U[0] * Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + U[2] * Math.cos(a) * r];
  for (let i = 0; i < 18; i++) tube(L, P((i * PI) / 9, R - 0.07), P(((i + 1) * PI) / 9, R - 0.07), 0.15, "#C8283A", "lisse");
  for (let i = 0; i < 8; i++) tube(L, P((i * PI) / 4 + 0.2, 0.12), P((i * PI) / 4 + 0.2, R - 0.12), 0.07, COUL.laiton, "metal");
  tube(L, [c[0] - V[0] * 0.14, c[1], c[2] - V[2] * 0.14], [c[0] + V[0] * 0.14, c[1], c[2] + V[2] * 0.14], 0.36, COUL.laiton, "metal");
}
function echelle(L: ListeO): void {
  const e2 = LARG / 2 + 0.06, sol = (r: number, lat: number, y: number): V3 => [U[0] * r + V[0] * lat, y, U[2] * r + V[2] * lat];
  // chariot : quatre longerons de bois rouge, deux grandes roues à rayons, deux petites
  for (const c of [-1, 1]) {
    poutre(L, sol(4.5, c * 0.72, 0.62), sol(7.25, c * 0.72, 0.62), 0.16, 0.3, "#B8242F", "bois", V, "~chariot");
    roue(L, sol(6.55, c * 1.02, 0.92), 0.92);
    cy(L, sol(4.75, c * 0.94, 0.26), [0.5, 0.14, 0.5], COUL.noir, "mat", [PI / 2, 0, (AL * PI) / 180], null, undefined, N);
    // jambes de force jusqu'au milieu de l'échelle
    poutre(L, sol(4.6, c * 0.62, 0.7), surEchelle(8.1, c * 0.5), 0.09, 0.09, COUL.laitonF, "metal", V, N);
    poutre(L, sol(4.6, c * 0.62, 0.7), surEchelle(4.0, c * 0.5), 0.07, 0.07, COUL.laitonF, "metal", V, N);
    // montants (treillis : deux tubes et des croisillons)
    poutre(L, surEchelle(0.3, c * e2), surEchelle(HP, c * e2), 0.11, 0.15, COUL.laiton, "metal", V, N);
    poutre(L, surEchelle(1.0, c * e2, -0.34), surEchelle(HP - 0.5, c * e2, -0.34), 0.08, 0.08, COUL.laitonF, "metal", V, N);
    for (let i = 0; i < 15; i++) tube(L, surEchelle(1.0 + i * 0.77, c * e2, i % 2 ? 0 : -0.34), surEchelle(1.77 + i * 0.77, c * e2, i % 2 ? -0.34 : 0), 0.05, COUL.laitonF, "metal");
    // mât au-dessus du plateau
    poutre(L, mat(-0.1, c * e2), mat(1.75, c * e2), 0.1, 0.12, COUL.laiton, "metal", V, N);
    // garde-corps de côté
    for (const r of [1.0, 2.35]) tube(L, surPlateau(r, c * LP, 0), surPlateau(r, c * LP, 1.02), 0.07, COUL.laiton, "metal");
    for (const y of [0.55, 1.02]) tube(L, surPlateau(1.0, c * LP, y), surPlateau(2.35, c * LP, y), 0.07, COUL.laiton, "metal");
    for (const r of [1.0, 2.35]) sp(L, surPlateau(r, c * LP, 1.08), [0.14, 0.14, 0.14], "#F2CE7A", "metal");
  }
  for (const r of [4.6, 5.8, 7.15]) poutre(L, sol(r, -0.8, 0.62), sol(r, 0.8, 0.62), 0.16, 0.24, "#9E1C28", "bois", U, "~chariot");
  tube(L, sol(6.55, -1.02, 0.92), sol(6.55, 1.02, 0.92), 0.1, COUL.acier, "metal");
  for (let i = 0; i < NBAR; i++) tube(L, surEchelle(hBarreau(i), -e2), surEchelle(hBarreau(i), e2), 0.085, i % 2 ? "#F0C46A" : COUL.laiton, "metal");
  for (const y of [0.45, 0.95, 1.45, 1.75]) tube(L, mat(y, -e2), mat(y, e2), 0.085, COUL.laiton, "metal");
  // plateau de lattes
  const R = [0, RYC, 0] as V3;
  for (let i = 0; i < 6; i++) bx(L, surPlateau(0.98 + i * 0.29, 0, -0.06), [2 * LP + 0.12, 0.12, 0.27], i % 2 ? "#B4743E" : "#A4652F", "bois", R, null, undefined, "plateau");
  for (const c of [-1, 1]) bx(L, surPlateau(1.7, c * LP, -0.17), [0.12, 0.2, 1.72], COUL.laitonF, "metal", R, null, undefined, N);
  tube(L, surPlateau(1.1, -0.9, -0.2), surEchelle(11.2, -e2), 0.07, COUL.laitonF, "metal"); tube(L, surPlateau(1.1, 0.9, -0.2), surEchelle(11.2, e2), 0.07, COUL.laitonF, "metal");
  // anneau de la corde, et l'enseigne « ON RÉPARE LE CIEL » au bout du chariot
  cy(L, ANNEAU, [0.2, 0.05, 0.2], "#F07A1E", "lisse", [PI / 2, 0, 0], null, undefined, N);
  const E = tr(null, sol(4.34, 0, 1.28), [0, RYC, 0]);
  bx(L, [0, 0, -0.04], [2.12, 1.24, 0.08], COUL.laiton, "bois", undefined, E, undefined, "~enseigne"); pq(L, [0, 0, 0.012], [1.98, 1.1], texCiel(), { M: E, rug: 0.7 });
  for (const c of [-1, 1]) bx(L, [c * 0.8, -0.5, -0.12], [0.1, 1.0, 0.1], COUL.boisF, "bois", undefined, E, undefined, N);
}

// ------------------------------------------------------------------ La porte, la petite étoile, la boîte à pile
function porte(L: ListeO): void {
  const z = -RH + 0.12;
  for (const c of [-1, 1]) {
    bx(L, [c * 0.5, 1.45, z], [0.97, 2.9, 0.14], COUL.bois, "bois", undefined, null, undefined, "porte");
    bx(L, [c * 0.5, 0.72, z + 0.09], [0.66, 0.86, 0.05], "#A4683E", "bois", undefined, null, undefined, N);
    cy(L, [c * 0.5, 2.0, z + 0.09], [0.66, 0.06, 0.66], COUL.laiton, "metal", [PI / 2, 0, 0], null, undefined, N); cy(L, [c * 0.5, 2.0, z + 0.11], [0.5, 0.05, 0.5], "#FFD894", "lum", [PI / 2, 0, 0], null, 0.55, N);
    bx(L, [c * 0.12, 1.25, z + 0.14], [0.07, 0.62, 0.07], COUL.laiton, "metal", undefined, null, undefined, N);
    bx(L, [c * 1.13, 1.6, z + 0.06], [0.28, 3.2, 0.34], COUL.boisF, "bois", undefined, null, undefined, "chambranle"); bx(L, [c * 1.13, 0.2, z + 0.1], [0.36, 0.4, 0.4], COUL.bois, "bois", undefined, null, undefined, N);
  }
  bx(L, [0, 3.08, z + 0.08], [2.7, 0.34, 0.4], COUL.boisF, "bois", undefined, null, undefined, "linteau"); bx(L, [0, 3.29, z + 0.12], [2.94, 0.12, 0.54], COUL.bois, "bois", undefined, null, undefined, N);
  // potence de laiton de la petite étoile, et son fil qui descend jusqu'à la boîte
  tube(L, [0, 3.36, z + 0.2], [0, 3.46, PETITE[2] - 0.12], 0.05, COUL.laiton, "metal"); tube(L, [0, 3.46, PETITE[2] - 0.12], [0, 3.66, PETITE[2] - 0.05], 0.05, COUL.laiton, "metal");
  const f: V3[] = [[0, 3.4, z + 0.36], [0.55, 3.37, z + 0.42], [1.2, 3.33, z + 0.42], [1.42, 3.0, z + 0.34], [1.5, 2.6, z + 0.32], [BOITE[0] - 0.12, 2.32, BOITE[2] + 0.02]];
  for (let i = 0; i < f.length - 1; i++) tube(L, f[i], f[i + 1], 0.035, "#F2E6C8", "mat");
  // la boîte : fer-blanc crème, étiquette de papi
  const B = tr(null, BOITE, [0, 0, 0.03]);
  bx(L, [0, 0, 0], [0.62, 0.74, 0.24], "#E9DCC0", "tole", undefined, B, undefined, "~boite"); bx(L, [0, 0.4, 0.0], [0.68, 0.07, 0.28], COUL.laitonF, "metal", undefined, B, undefined, N);
  pq(L, [0, 0.12, 0.126], [0.54, 0.3], texEtiquette(), { M: B, rug: 0.85 }); for (const c of [-1, 1]) sp(L, [c * 0.25, 0.31, 0.12], [0.05, 0.05, 0.05], COUL.laiton, "metal", undefined, B);
  // « NE PAS TOUCHER LES ÉTOILES »
  bx(L, [-2.45, 2.02, -16.08], [1.62, 0.92, 0.07], COUL.boisF, "bois", undefined, null, undefined, "~panneau"); pq(L, [-2.45, 2.02, -16.03], [1.5, 0.8], texToucher(), { rug: 0.8 });
  // quelques ampoules basses, à portée de main
  for (const a of RANGEE) { tube(L, [a[0], a[1] - 0.24, a[2] - 0.34], [a[0], a[1] - 0.1, a[2]], 0.045, COUL.laiton, "metal"); cy(L, [a[0], a[1] - 0.14, a[2]], [0.15, 0.12, 0.15], COUL.laiton, "metal", undefined, null, undefined, N); }
}

function salle(): ListeO {
  const L = liste();
  bx(L, [0, -0.15, 0], [40, 0.3, 40], COUL.tapis, "tissu", undefined, null, undefined, "sol");
  // tapis des allées, filets dorés, constellation tissée autour du projecteur
  for (const [i, a] of [0, 140, 180, 270].entries()) { const M = tr(null, pol(10.6, a), [0, (a * PI) / 180, 0]); for (const z of [-2.85, 2.85]) bx(L, [0, -0.014 + i * 0.001, z], [2.1, 0.06, 5.7], "#3C4DA8", "tissu", undefined, M, undefined, N); for (const c of [-1, 1]) { for (const z of [-2.85, 2.85]) bx(L, [c * 1.02, -0.006, z], [0.07, 0.06, 5.7], COUL.allee, "tissu", undefined, M, undefined, N); for (let k = 0; k < 5; k++) bx(L, [c * 1.12, 0.05, -4.2 + k * 1.9], [0.12, 0.08, 0.12], COUL.laiton, "metal", undefined, M, undefined, N); } }
  cy(L, [0, 0.004, 0], [10.4, 0.02, 10.4], "#303C8C", "tissu", undefined, null, undefined, N); cy(L, [0, 0.01, 0], [9.9, 0.02, 9.9], "#28337A", "tissu", undefined, null, undefined, N);
  for (let i = 0; i < 26; i++) { const p = pol(2.4 + 2.3 * alea(i), i * 137.5); bx(L, [p[0], 0.024, p[2]], [0.13, 0.012, 0.13], COUL.allee, "tissu", [0, 0.78, 0], null, undefined, N); }
  // rotonde
  const NM = 48, la = (2 * PI * RH) / NM + 0.05;
  for (let k = 0; k < NM; k++) {
    const a = (k * 360) / NM; if (k === NM / 2) continue;
    const M = tr(null, pol(RH, a), [0, (a * PI) / 180 + PI, 0]);
    bx(L, [0, 0.62, 0], [la, 1.24, 0.24], COUL.bois, "bois", undefined, M, undefined, "mur"); bx(L, [0, 0.66, 0.13], [la * 0.78, 0.74, 0.05], "#A4683E", "bois", undefined, M, undefined, N); bx(L, [0, 1.27, 0.03], [la, 0.1, 0.34], COUL.laitonF, "metal", undefined, M, undefined, N);
    bx(L, [0, 2.26, -0.02], [la, 2.0, 0.2], k % 2 ? COUL.mur : COUL.mur2, "platre", undefined, M, undefined, "mur");
    bx(L, [0, Y0 + 0.02, 0.1], [la, 0.2, 0.46], COUL.boisF, "bois", undefined, M, undefined, N); bx(L, [0, Y0 - 0.12, 0.2], [la, 0.07, 0.3], COUL.laiton, "metal", undefined, M, undefined, N);
    if (k % 4 === 2) { bx(L, [0, 2.1, 0.14], [0.2, 0.5, 0.1], COUL.laiton, "metal", undefined, M, undefined, N); bx(L, [0, 1.94, 0.26], [0.34, 0.09, 0.2], COUL.laiton, "metal", undefined, M, undefined, N); }
  }
  // les toits de la ville, tout autour du bas du ciel (sauf au-dessus de la porte)
  let az = 13; for (let i = 0; az < 347; i++) {
    const w = 0.7 + 1.0 * alea(i * 3), h = 0.25 + 0.85 * alea(i * 5) ** 1.6, dA = (w / RH) * (180 / PI), a = 180 + az + dA / 2, M = tr(null, pol(RH - 0.22, a, Y0 + 0.12), [0, (a * PI) / 180 + PI, 0]);
    bx(L, [0, h / 2, 0], [w, h, 0.12], i % 2 ? "#16245A" : "#1C2C6A", "sans", undefined, M, undefined, N);
    if (alea(i * 11) > 0.45) bx(L, [0, h + 0.02, 0], [w * 0.62, w * 0.62, 0.11], "#16245A", "sans", [0, 0, PI / 4], M, undefined, N); else bx(L, [w * 0.2, h + 0.12, 0], [0.14, 0.26, 0.1], "#16245A", "sans", undefined, M, undefined, N);
    az += dA + 0.02;
  }
  for (const s of SIEGES) fauteuil(L, s);
  projecteur(L); echelle(L); porte(L);
  return L;
}

// ------------------------------------------------------------------ La chambre de mamie enfant (« depuis toujours »)
export const LIT: V3 = [0, 0, 0];
function chambre(): ListeO {
  const L = liste();
  bx(L, [0, -0.15, 0], [14, 0.3, 14], "#7A5236", "parquet", undefined, null, undefined, "sol"); bx(L, [0, 3, -3.1], [14, 6.4, 0.2], "#5C78C4", "platre", undefined, null, undefined, "mur"); bx(L, [-5.2, 3, 0], [0.2, 6.4, 12], "#4E69B4", "platre", undefined, null, undefined, "mur");
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) bx(L, [-4.2 + i * 1.05, 1.4 + k * 1.25 + (i % 2) * 0.5, -2.985], [0.12, 0.12, 0.02], "#8FA6E0", "papier", [0, 0, PI / 4], null, undefined, N);
  // fenêtre et sa lune
  bx(L, [2.15, 3.2, -2.97], [1.7, 2.5, 0.1], "#F0EADC", "bois", undefined, null, undefined, N); pq(L, [2.15, 3.2, -2.91], [1.46, 2.26], texNuit(), { brut: 1.05 }); bx(L, [2.15, 3.2, -2.88], [0.08, 2.3, 0.06], "#F0EADC", "bois", undefined, null, undefined, N); bx(L, [2.15, 3.3, -2.88], [1.5, 0.08, 0.06], "#F0EADC", "bois", undefined, null, undefined, N);
  for (const c of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [2.15 + c * (1.0 + i * 0.13), 3.1, -2.8 + 0.05 * (i % 2)], [0.15, 3.0, 0.08], i % 2 ? "#C8506A" : "#D8607A", "tissu", undefined, null, undefined, N);
  // lit de fer blanc
  for (const z of [-2.55, 1.35]) { for (const x of [-1.15, 1.15]) { tube(L, [x, 0, z], [x, z < 0 ? 2.3 : 1.5, z], 0.1, "#F2EEE4", "lisse"); sp(L, [x, z < 0 ? 2.36 : 1.56, z], [0.2, 0.2, 0.2], COUL.laiton, "metal"); } for (let i = 1; i < 6; i++) tube(L, [-1.15 + i * 0.383, 0.6, z], [-1.15 + i * 0.383, z < 0 ? 2.1 : 1.35, z], 0.05, "#F2EEE4", "lisse"); tube(L, [-1.15, z < 0 ? 2.1 : 1.35, z], [1.15, z < 0 ? 2.1 : 1.35, z], 0.07, "#F2EEE4", "lisse"); }
  bx(L, [0, 0.62, -0.6], [2.2, 0.42, 3.8], "#F4EFE4", "tissu", undefined, null, undefined, "~matelas"); bx(L, [0, 1.25, -2.2], [1.7, 0.85, 0.32], "#FFFFFF", "tissu", [-0.25, 0, 0], null, undefined, "~oreiller");
  bx(L, [-2.35, 0.55, -2.3], [1.1, 1.1, 0.9], "#B87A48", "bois", undefined, null, undefined, "chevet"); bx(L, [-2.35, 0.75, -1.83], [0.8, 0.3, 0.04], "#C88A56", "bois", undefined, null, undefined, N); sp(L, [-2.35, 0.75, -1.8], [0.1, 0.1, 0.1], COUL.laiton, "metal");
  // petite lampe de chevet éteinte, ours en peluche
  cy(L, [-2.35, 1.3, -2.35], [0.12, 0.42, 0.12], COUL.laiton, "metal"); cy(L, [-2.35, 1.62, -2.35], [0.6, 0.4, 0.6], "#7E93CE", "tissu", undefined, null, undefined, N);
  const O = tr(null, [-0.82, 0.86, -1.62], [0, 0.35, 0]); sp(L, [0, 0.24, 0], [0.42, 0.46, 0.36], "#A8734A", "laine", undefined, O); sp(L, [0, 0.62, 0], [0.4, 0.38, 0.36], "#A8734A", "laine", undefined, O); for (const c of [-1, 1]) { sp(L, [c * 0.17, 0.8, 0], [0.16, 0.16, 0.1], "#8A5A38", "laine", undefined, O); sp(L, [c * 0.08, 0.65, 0.17], [0.05, 0.05, 0.03], "#22201E", "lisse", undefined, O); sp(L, [c * 0.18, 0.04, 0.16], [0.18, 0.16, 0.26], "#A8734A", "laine", undefined, O); } sp(L, [0, 0.56, 0.18], [0.16, 0.13, 0.1], "#D8AE84", "laine", undefined, O);
  bx(L, [0.4, 0.012, 2.6], [4.4, 0.03, 2.4], "#D8607A", "laine", undefined, null, undefined, N);
  return L;
}
export const fixe = memoLieu((ou) => (ou === "chambre" ? chambre() : salle()));

// ------------------------------------------------------------------ Trois mille ampoules (une seule géométrie, des matrices calculées une fois)
export type Ampoule = { m: M4; p: V3; c: string; lum: number; ph: number; v: number; g: number };
export const AMPOULES: Ampoule[] = (() => {
  const A: Ampoule[] = [], NB = 3000, or = PI * (3 - Math.sqrt(5));
  const T3 = ["#FFF6DC", "#CFE2FF", "#FFDC92"];
  for (let i = 0; i < NB; i++) {
    // semis régulier et bougé, resserré le long de la voie lactée
    let el = (Math.asin(0.035 + 0.96 * ((i + 0.5) / NB)) * 180) / PI, az = (((i * or * 180) / PI) % 360) + 5 * (alea(i) - 0.5);
    el += 2.6 * (alea(i * 3) - 0.5);
    if (i % 3 === 0) { const s = alea(i * 13) * 2 - 1, b = (alea(i * 17) + alea(i * 19) + alea(i * 23) - 1.5) * 0.26, q = new THREE.Vector3(Math.sin(s * 1.45), Math.max(0.05, Math.cos(s * 1.45)), b).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.75).normalize(); el = (Math.asin(q.y) * 180) / PI; az = (Math.atan2(q.x, q.z) * 180) / PI; }
    el = Math.max(2.2, Math.min(88, el)); if (Math.abs(((az % 360) + 360) % 360 - 180) < 8 && el < 7) el += 6; // au-dessus de la porte, la petite étoile reste seule
    const u = alea(i * 29), g = u > 0.965 ? 2 : u > 0.72 ? 1 : 0, t = [0.066, 0.115, 0.2][g] * (0.85 + 0.3 * alea(i * 31)), p = dome(az, el, 0.985);
    A.push({ m: tr(null, p, [0.6 + alea(i) * 2, 0.8 + alea(i * 7) * 2, 0], t), p, c: T3[Math.floor(alea(i * 37) * 2.999)], lum: [1.5, 2.2, 3.0][g], ph: alea(i * 41) * 6.28, v: 0.7 + 1.1 * alea(i * 43), g });
  }
  return A;
})();

// ------------------------------------------------------------------ Objets mobiles
/** Pancarte de chantier pliante, posée au pied de l'échelle en semaine. */
export function travaux(L: ListeO, p: V3, ry: number): void {
  const M = tr(null, p, [0, ry, 0]);
  for (const c of [1, -1]) { const F = tr(M, [0, 0.72, c * 0.2], [c * -0.24, c > 0 ? 0 : PI, 0]); bx(L, [0, 0, -0.03], [0.98, 1.42, 0.05], "#FFC91E", "lisse", undefined, F, undefined, "~pancarte"); pq(L, [0, 0.12, 0.0], [0.9, 0.98], texTravaux(), { M: F, rug: 0.6 }); }
}
/** Planche entre deux escabeaux, devant la porte. */
export function echafaudage(L: ListeO): void {
  const { x0, x1, y, z, l } = PLANCHE;
  bx(L, [(x0 + x1) / 2, y - 0.07, z], [x1 - x0 + 0.5, 0.14, l], "#D9A05A", "bois", undefined, null, undefined, "planche");
  for (const x of [x0 + 0.35, x1 - 0.35]) { for (const s of [-1, 1]) { poutre(L, [x, 0, z + s * 0.72], [x, y - 0.12, z + s * 0.24], 0.62, 0.08, "#E8E2D4", "tole", [1, 0, 0], N); } for (const q of [0.4, 0.8, 1.2]) bx(L, [x, q, z + 0.72 - 0.4 * q], [0.6, 0.06, 0.26], "#C8302E", "lisse", undefined, null, undefined, N); }
}
/** Escabeau à marches face à la porte (le lendemain). `p` = au pied, il monte vers −z. */
export const ESC = { z0: -13.85, pas: 0.38, prof: 0.27, n: 5, x: 1.24, l: 1.0 };
export const marcheEsc = (n: number): V3 => [ESC.x, ESC.pas * n, ESC.z0 - ESC.prof * n];
export function escabeau(L: ListeO): void {
  for (let n = 1; n <= ESC.n; n++) { const q = marcheEsc(n); bx(L, [q[0], q[1] - 0.05, q[2] - (n === ESC.n ? 0.12 : 0)], [ESC.l, 0.1, n === ESC.n ? 0.62 : 0.36], n === ESC.n ? "#C8302E" : "#D9A05A", "bois", undefined, null, undefined, "marche"); }
  const h = marcheEsc(ESC.n), b: V3 = [ESC.x, 0, ESC.z0 + 0.05];
  for (const c of [-1, 1]) { poutre(L, [b[0] + c * 0.53, 0, b[2]], [h[0] + c * 0.53, h[1], h[2]], 0.08, 0.2, "#B4743E", "bois", [1, 0, 0], N); poutre(L, [h[0] + c * 0.5, h[1] - 0.05, h[2] - 0.3], [h[0] + c * 0.56, 0, h[2] - 0.62], 0.08, 0.12, "#B4743E", "bois", [1, 0, 0], N); tube(L, [h[0] + c * 0.53, h[1], h[2] - 0.3], [h[0] + c * 0.53, h[1] + 0.9, h[2] - 0.3], 0.07, COUL.laiton, "metal"); }
}
/** Caisse à outils rouge ; `ouv` 0..1 : couvercle ouvert, la photo de papi dedans. */
export function caisse(L: ListeO, M: M4, ouv: number): M4 {
  bx(L, [0, 0.2, 0], [1.0, 0.4, 0.56], "#D8303A", "tole", undefined, M, undefined, "~caisse"); bx(L, [0, 0.41, 0], [0.9, 0.03, 0.46], "#5A1218", "mat", undefined, M, undefined, N);
  if (ouv > 0.3) { tube(L, pt(M, [-0.36, 0.44, 0.06]), pt(M, [0.1, 0.5, 0.14]), 0.07, "#F0B428", "lisse"); tube(L, pt(M, [0.1, 0.5, 0.14]), pt(M, [0.36, 0.52, 0.18]), 0.035, "#C6CCD6", "metal"); for (let i = 0; i < 4; i++) sp(L, [-0.3 + i * 0.2, 0.44, -0.1], [0.13, 0.13, 0.13], ["#FFE9A8", "#CFE2FF"][i % 2], "lisse", undefined, M); }
  const C = tr(M, [0, 0.42, -0.28], [-1.75 * ouv, 0, 0]);
  bx(L, [0, 0.05, 0.28], [1.0, 0.1, 0.56], "#C8242E", "tole", undefined, C, undefined, N); bx(L, [0, 0.14, 0.28], [0.44, 0.06, 0.09], COUL.noir, "lisse", undefined, C, undefined, N);
  const Ph = tr(C, [0, -0.012, 0.29], [PI / 2, 0, 0]);
  if (ouv > 0.15) { bx(L, [0, 0, -0.006], [0.44, 0.55, 0.012], "#F3E7CB", "papier", undefined, Ph, undefined, N); pq(L, [0, 0, 0.002], [0.43, 0.54], texPapi(), { M: Ph, rug: 0.7 }); bx(L, [0.12, 0.27, 0.006], [0.18, 0.07, 0.006], "#E8D9A0", "papier", [0, 0, -0.2], Ph, undefined, N); }
  return Ph;
}
/** Une pile ronde. */
export function pile(L: ListeO, M: M4, vieille = false): void { cy(L, [0, 0, 0], [0.13, 0.34, 0.13], vieille ? "#6A6E7A" : "#E8382E", "lisse", undefined, M, undefined, N); cy(L, [0, 0.13, 0], [0.135, 0.09, 0.135], vieille ? "#8A7A50" : "#FFC93C", "metal", undefined, M, undefined, N); cy(L, [0, 0.19, 0], [0.05, 0.04, 0.05], "#C6CCD6", "metal", undefined, M, undefined, N); }
/** Sandwich. */
export function sandwich(L: ListeO, M: M4, reste = 1): void { bx(L, [0, 0.06, 0], [0.46 * reste, 0.09, 0.26], "#E3B06A", "mat", undefined, M, undefined, N); bx(L, [0, 0, 0], [0.5 * reste, 0.04, 0.3], "#6CBB3C", "herbe", undefined, M, undefined, N); bx(L, [0, -0.025, 0], [0.47 * reste, 0.03, 0.28], "#F49A8A", "mat", undefined, M, undefined, N); bx(L, [0, -0.07, 0], [0.46 * reste, 0.08, 0.26], "#D89E56", "mat", undefined, M, undefined, N); }
/** Corde de sécurité (souple) entre deux points. */
export const corde = (L: ListeO, a: V3, b: V3, creux: number): void => { cable(L, a, b, creux, 0.055, "#FF8A2A", 8); };
/** Mousqueton : anneau de quatre tiges. */
export function mousqueton(L: ListeO, p: V3, r: V3): void { const M = tr(null, p, r); for (const [q, s] of [[[-0.05, 0, 0], [0.025, 0.2, 0.025]], [[0.05, 0, 0], [0.025, 0.2, 0.025]], [[0, 0.1, 0], [0.12, 0.028, 0.028]], [[0, -0.1, 0], [0.12, 0.028, 0.028]]] as Array<[V3, V3]>) bx(L, q, s, "#D6DEEA", "metal", undefined, M, undefined, N); }
