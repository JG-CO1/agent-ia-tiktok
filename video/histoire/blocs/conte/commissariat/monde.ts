/**
 * « Le commissariat des tickets » (humour) — la salle d'attente (liste de boîtes et de plaques, cf. objets.tsx du monde bakoutoubo) et ses accessoires animés.
 * Plein jour : murs vert d'eau, carrelage beige, néons au plafond, fenêtres lumineuses à gauche, chaises orange en plastique, plantes vertes, fontaine à eau
 * qui fuit (flaque) et panneau « SOL GLISSANT » posé… ailleurs, affiches inventées « UN TICKET, UN SOURIRE » et « MERCI DE VOTRE PATIENCE », guichet vitré
 * avec hygiaphone, piles de formulaires et tampons, écran d'appel rouge bloqué sur « N° 2 », et LA machine à tickets (borne gris-bleu, gros bouton rouge,
 * fente qui crache, écran-visage en pixels, gyrophare). Dehors (S1) : la façade « COMMISSARIAT », le trottoir, la voiture de police cubique blanche à bande bleue.
 */
import { ECRAN, FLAQUE, FONTAINE, GLISSADE, GUICHET, IMPRESSION, MACH, MACHINE, NB_GUIRLANDE, PLANTE, PORTE, RANG_A, SALLE, TEXTES, TICKET_H, TICKET_L, VOITURE, CONE, chaisesB, guirlandeN, machine, papiers, plante, porte, tickets, type Act, type DonneesC } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { PI, alea, borne, centreTete, k01, lisse, mel, tr, type M4, type V3 } from "./poses";
import { texAffiche, texAppel, texCiel, texEcranMachine, texEnseigne, texFormulaire, texGlissant, texPortiere, texPrenez, texTicket, texTicketG, texVitre } from "./toile";

const MUR = "#CFE3D8";
const PLINTHE = "#8DB5A5";
const ORANGE = "#F07A1E";
const CHROME = "#B8BEC6";

// ================================================================== Briques
/** Chaise en plastique orange (repère : sol, centre de l'assise, dossier vers -z). */
export function chaise(L: Liste, M: M4, couleur = ORANGE): void {
  bx(L, [0, 0.58, 0], [0.78, 0.08, 0.72], couleur, "lisse", undefined, M);
  bx(L, [0, 1.0, -0.34], [0.78, 0.76, 0.07], couleur, "lisse", [-0.08, 0, 0], M);
  for (const [x, z] of [[-0.32, -0.28], [0.32, -0.28], [-0.32, 0.28], [0.32, 0.28]] as Array<[number, number]>) bx(L, [x, 0.27, z], [0.05, 0.54, 0.05], CHROME, "metal", undefined, M);
}
/** Plante verte en pot (repère : sol, centre du pot). */
export function plantePot(L: Liste, M: M4, h = 1): void {
  bx(L, [0, 0.27, 0], [0.5, 0.54, 0.5], "#C0643A", "lisse", undefined, M);
  bx(L, [0, 0.55, 0], [0.56, 0.06, 0.56], "#A9532E", "lisse", undefined, M);
  bx(L, [0, 0.56, 0], [0.44, 0.04, 0.44], "#4A3020", "mat", undefined, M);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI + 0.3;
    const L1 = 0.75 + 0.35 * alea(i * 3.7);
    bx(L, [Math.sin(a) * 0.22, 0.6 + 0.38 * L1 * h, Math.cos(a) * 0.22], [0.1, 0.8 * L1 * h, 0.34], i % 2 ? "#2E8B4A" : "#3FA85C", "mat", [0.5 * Math.cos(a), a, -0.5 * Math.sin(a)], M);
  }
}

// ================================================================== La salle
function salle(L: Liste): void {
  const { x0, x1, z0, z1, h } = SALLE;
  // carrelage : dalles de 2 × 2 (vrais joints)
  bx(L, [0, -0.25, 0], [x1 - x0 + 0.6, 0.3, z1 - z0 + 0.6], "#B3A894", "mat");
  for (let x = x0; x < x1; x += 2)
    for (let z = z0; z < z1; z += 2) {
      const i = Math.round((x - x0) / 2) + Math.round((z - z0) / 2);
      bx(L, [x + 1, -0.06, z + 1], [1.96, 0.12, 1.96], i % 2 ? "#E4DCCD" : "#D6CCBA", "lisse");
    }
  // murs (épaisseur 0,3, face intérieure sur les bords de la salle), plinthe en relief
  bx(L, [0, h / 2, z0 - 0.15], [x1 - x0 + 0.6, h, 0.3], MUR, "mat");
  bx(L, [0, h / 2, z1 + 0.15], [x1 - x0 + 0.6, h, 0.3], MUR, "mat");
  bx(L, [x0 - 0.15, h / 2, 0], [0.3, h, z1 - z0], MUR, "mat");
  // mur de droite, percé de la porte (z ∈ [1.8, 4.2], h 3.4)
  const za = PORTE.z - PORTE.l / 2;
  const zb = PORTE.z + PORTE.l / 2;
  bx(L, [x1 + 0.15, h / 2, (z0 + za) / 2], [0.3, h, za - z0], MUR, "mat");
  bx(L, [x1 + 0.15, h / 2, (zb + z1) / 2], [0.3, h, z1 - zb], MUR, "mat");
  bx(L, [x1 + 0.15, (PORTE.h + h) / 2, PORTE.z], [0.3, h - PORTE.h, PORTE.l], MUR, "mat");
  bx(L, [x1 + 0.02, PORTE.h + 0.06, PORTE.z], [0.42, 0.12, PORTE.l + 0.2], "#5A6470", "lisse");
  // plinthes (bande vert foncé jusqu'à 1,1 m, en saillie de 0,05)
  bx(L, [0, 0.55, z0 + 0.03], [x1 - x0, 1.1, 0.06], PLINTHE, "mat");
  bx(L, [0, 0.55, z1 - 0.03], [x1 - x0, 1.1, 0.06], PLINTHE, "mat");
  bx(L, [x0 + 0.03, 0.55, 0], [0.06, 1.1, z1 - z0], PLINTHE, "mat");
  bx(L, [x1 - 0.03, 0.55, (z0 + za) / 2], [0.06, 1.1, za - z0], PLINTHE, "mat");
  bx(L, [x1 - 0.03, 0.55, (zb + z1) / 2], [0.06, 1.1, z1 - zb], PLINTHE, "mat");
  // plafond (ne projette pas d'ombre : la lumière principale tombe « des néons ») et néons
  bx(L, [0, h + 0.15, 0], [x1 - x0 + 0.6, 0.3, z1 - z0 + 0.6], "#F2F2EE", "sans");
  for (const x of [-5, -1, 3])
    for (const z of [-3.5, 0, 3.5]) {
      bx(L, [x, h - 0.03, z], [2.5, 0.06, 0.5], "#DADDE2", "sans");
      bx(L, [x, h - 0.09, z], [2.3, 0.06, 0.3], "#F4FAFF", "lum", undefined, null, 2.4);
    }
  // fenêtres lumineuses (mur de gauche)
  for (const z of [-3.2, 0.6, 4.2]) {
    bx(L, [x0 + 0.05, 2.5, z], [0.1, 2.3, 2.1], "#F4F4F0", "lisse");
    pq(L, [x0 + 0.115, 2.5, z], [1.9, 2.1], texVitre("#7FB8E0"), { r: [0, PI / 2, 0], lum: 1.25 });
    bx(L, [x0 + 0.13, 2.5, z], [0.04, 2.1, 0.07], "#F4F4F0", "lisse");
    bx(L, [x0 + 0.2, 1.33, z], [0.3, 0.06, 2.3], "#F4F4F0", "lisse");
  }
  // affiches inventées (mur du fond et mur de gauche), sur un carton épais
  const affiches: Array<[V3, number, string, string, string, "sourire" | "sablier"]> = [
    [[-5.6, 2.75, z0 + 0.08], 0, "UN TICKET, UN SOURIRE", "#FFF2C8", "#1F4FBF", "sourire"],
    [[4.6, 2.75, z0 + 0.08], 0, "MERCI DE VOTRE PATIENCE", "#DDF0E6", "#1F5A3A", "sablier"],
    [[x0 + 0.08, 2.6, -5.0 + 0.2], PI / 2, "MERCI DE VOTRE PATIENCE", "#DDF0E6", "#1F5A3A", "sablier"],
    [[-3.0, 2.75, z1 - 0.08], PI, "UN TICKET, UN SOURIRE", "#FFF2C8", "#1F4FBF", "sourire"],
  ];
  for (const [p, ry, t, f, e, dd] of affiches) {
    const M = tr(null, p, [0, ry, 0]);
    bx(L, [0, 0, -0.02], [1.18, 1.62, 0.04], "#F4F4F0", "mat", undefined, M);
    pq(L, [0, 0, 0.005], [1.1, 1.54], texAffiche(t, f, e, dd), { M, rug: 0.7 });
  }
  // écran d'appel rouge (mur du fond) : caisson noir, bras de fixation
  bx(L, [ECRAN[0], ECRAN[1], ECRAN[2] - 0.08], [1.75, 0.95, 0.2], "#16171B", "lisse");
  bx(L, [ECRAN[0], ECRAN[1] + 0.6, ECRAN[2] - 0.12], [0.1, 0.3, 0.1], "#2A2C32", "metal");
  // horloge murale (mur de gauche, aiguilles figées)
  {
    const M = tr(null, [x0 + 0.08, 3.9, 2.4], [0, PI / 2, 0]);
    bx(L, [0, 0, 0], [0.7, 0.7, 0.06], "#F4F4F0", "lisse", undefined, M);
    bx(L, [0, 0, 0.035], [0.6, 0.6, 0.02], "#FFFFFF", "mat", undefined, M);
    bx(L, [0, 0.12, 0.05], [0.04, 0.26, 0.02], "#17171C", "mat", undefined, M);
    bx(L, [0.08, 0, 0.055], [0.18, 0.03, 0.02], "#17171C", "mat", [0, 0, 0.3], M);
  }
  // plantes vertes, poubelle, table de dépôt près de la porte (les feuilles volantes partent de là)
  for (const [x, z, k] of [[-7.3, -5.4, 1.2], [-7.3, 5.3, 1.1], [7.2, 5.3, 1.0], [4.6, 5.3, 0.9]] as Array<[number, number, number]>) plantePot(L, tr(null, [x, 0, z]), k);
  bx(L, [-6.9, 0.35, 0.2], [0.45, 0.7, 0.45], "#6A7480", "lisse");
  bx(L, [6.7, 1.0, 4.7], [1.3, 0.08, 0.8], "#C9A878", "lisse");
  // présentoir à formulaires au bout du comptoir (la pile qui explose à l'arrivée de l'inspecteur)
  bx(L, [5.05, 1.06, -0.3], [0.62, 0.06, 0.5], "#C9A878", "lisse");
  bx(L, [5.05, 0.52, -0.3], [0.08, 1.04, 0.08], CHROME, "metal");
  bx(L, [5.05, 0.03, -0.3], [0.4, 0.06, 0.4], CHROME, "metal");
  for (const [x, z] of [[6.15, 4.4], [7.25, 4.4], [6.15, 5.0], [7.25, 5.0]] as Array<[number, number]>) bx(L, [x, 0.48, z], [0.06, 0.96, 0.06], CHROME, "metal");
  // rangée A (contre le mur du fond), poutre commune
  bx(L, [mel(RANG_A.xs[0], RANG_A.xs[RANG_A.xs.length - 1], 0.5), 0.42, RANG_A.z - 0.05], [RANG_A.xs[0] - RANG_A.xs[RANG_A.xs.length - 1] - 0.4, 0.07, 0.12], CHROME, "metal");
  for (const x of RANG_A.xs) chaise(L, tr(null, [x, 0, RANG_A.z]));
  // une deuxième rangée contre le mur d'entrée (vide, sans rôle)
  for (const x of [-6.6, -5.6, -4.6, -3.6]) chaise(L, tr(null, [x, 0, 5.2], [0, PI, 0]));
  // fontaine à eau (bonbonne bleue), gobelets
  {
    const M = tr(null, FONTAINE);
    bx(L, [0, 0.52, 0], [0.52, 1.04, 0.46], "#F2F2EE", "lisse", undefined, M);
    bx(L, [0, 1.07, 0], [0.56, 0.06, 0.5], "#D8DCE0", "lisse", undefined, M);
    bx(L, [0, 1.42, 0], [0.38, 0.62, 0.38], "#6FB8E8", "lisse", undefined, M);
    bx(L, [0, 1.78, 0], [0.18, 0.1, 0.18], "#4A90C8", "lisse", undefined, M);
    bx(L, [-0.1, 0.82, 0.25], [0.07, 0.07, 0.06], "#3A7BFF", "lisse", undefined, M);
    bx(L, [0.1, 0.82, 0.25], [0.07, 0.07, 0.06], "#E83A3A", "lisse", undefined, M);
    bx(L, [0.33, 0.8, 0], [0.12, 0.36, 0.12], "#F7F7F7", "mat", undefined, M);
  }
  // la flaque (qui part de la fontaine), et le panneau « SOL GLISSANT »… posé à côté
  bx(L, [FLAQUE[0], 0.012, FLAQUE[2]], [1.8, 0.012, 1.1], "#A8D8F2", "lisse", [0, 0.35, 0]);
  bx(L, [FLAQUE[0] + 0.45, 0.014, FLAQUE[2] - 0.5], [0.9, 0.012, 0.7], "#A8D8F2", "lisse", [0, -0.2, 0]);
  bx(L, [mel(FONTAINE[0], FLAQUE[0], 0.55), 0.016, mel(FONTAINE[2], FLAQUE[2], 0.55)], [0.35, 0.012, 1.3], "#A8D8F2", "lisse", [0, 0.4, 0]);
  {
    const M = tr(null, CONE, [0, -0.5, 0]);
    for (const s of [1, -1]) {
      const F = tr(M, [0, 0.45, s * 0.14], [s * -0.28, s > 0 ? 0 : PI, 0]);
      bx(L, [0, 0, -0.02], [0.52, 0.9, 0.03], "#F2C200", "lisse", undefined, F);
      pq(L, [0, 0, 0.001], [0.5, 0.7], texGlissant(), { M: F, rug: 0.5 });
    }
  }
}

// ================================================================== Le guichet
function guichetFixe(L: Liste): void {
  const G = GUICHET;
  const zc = (G.za + G.zb) / 2;
  const lz = G.zb - G.za;
  // comptoir (façade bois clair), plateau
  bx(L, [(G.xa + G.xb) / 2, G.h / 2, zc], [G.xb - G.xa, G.h, lz], "#C9A878", "mat");
  bx(L, [(G.xa + G.xb) / 2 - 0.05, G.h + 0.04, zc], [G.xb - G.xa + 0.2, 0.08, lz + 0.1], "#EDE6D8", "lisse");
  for (let z = G.za + 0.6; z < G.zb - 0.3; z += 0.9) bx(L, [G.xa - 0.02, 0.58, z], [0.04, 0.9, 0.04], "#A88658", "mat");
  // cloisons latérales du guichet (jusqu'au mur), bandeau haut
  for (const z of [G.za - 0.08, G.zb + 0.08]) bx(L, [(G.xa + SALLE.x1) / 2, 1.6, z], [SALLE.x1 - G.xa, 3.2, 0.16], "#BFD6CA", "mat");
  bx(L, [(G.xa + SALLE.x1) / 2, 3.55, zc], [SALLE.x1 - G.xa, 0.7, lz + 0.32], "#BFD6CA", "mat");
  // vitre (cadre alu) et hygiaphone
  bx(L, [G.vitre, 3.17, zc], [0.08, 0.06, lz], CHROME, "metal");
  bx(L, [G.vitre, G.h + 0.12, zc], [0.08, 0.08, lz], CHROME, "metal");
  for (const z of [G.za + 0.03, G.zb - 0.03]) bx(L, [G.vitre, 2.15, z], [0.08, 2.0, 0.06], CHROME, "metal");
  const vt = texVitre("#C8E4F4");
  pq(L, [G.vitre - 0.01, 2.15, zc], [lz - 0.1, 1.95], vt, { r: [0, -PI / 2, 0], opac: 0.22, rug: 0.05 });
  pq(L, [G.vitre + 0.01, 2.15, zc], [lz - 0.1, 1.95], vt, { r: [0, PI / 2, 0], opac: 0.22, rug: 0.05 });
  for (const z of [-2.6, -1.4]) {
    bx(L, [G.vitre, 1.85, z], [0.05, 0.34, 0.34], "#9AA2AC", "metal");
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bx(L, [G.vitre - 0.03, 1.75 + i * 0.1, z - 0.1 + j * 0.1], [0.02, 0.04, 0.04], "#2A2C32", "mat");
    bx(L, [G.vitre, G.h + 0.2, z], [0.12, 0.08, 0.4], "#2A2C32", "mat");
  }
  // enseigne « ACCUEIL » au-dessus
  pq(L, [G.xa - 0.02, 3.55, zc], [2.4, 0.52], texEnseigne("ACCUEIL", "#1F4FBF", "#FFFFFF", 1024, 220), { r: [0, -PI / 2, 0], rug: 0.5 });
  // côté agente : bureau, piles de formulaires, tampons, encreur, bouton rouge, étagère de classeurs
  bx(L, [6.2, 0.98, -2.6], [0.7, 0.06, 2.6], "#C9A878", "lisse");
  for (const [z, n] of [[-3.6, 9], [-3.25, 6], [-1.7, 12]] as Array<[number, number]>) for (let i = 0; i < n; i++) bx(L, [6.15 + alea(i + z) * 0.04, G.h + 0.1 + i * 0.035, z], [0.42, 0.03, 0.3], i % 3 === 2 ? "#FFF2A8" : "#FFFFFF", "mat", [0, (alea(i * 2.1 + z) - 0.5) * 0.2, 0]);
  for (const [z, c] of [[-2.15, "#C8202A"], [-2.0, "#1F4FBF"], [-1.85, "#2E8B4A"]] as Array<[number, string]>) {
    bx(L, [6.05, G.h + 0.15, z], [0.1, 0.06, 0.1], "#2A2A30", "lisse");
    bx(L, [6.05, G.h + 0.24, z], [0.05, 0.14, 0.05], "#7A4A24", "lisse");
    bx(L, [6.05, G.h + 0.12, z], [0.09, 0.02, 0.09], c, "mat");
  }
  bx(L, [6.1, G.h + 0.1, -3.0], [0.26, 0.04, 0.2], "#3A2A2A", "lisse");
  bx(L, [5.95, G.h + 0.12, -1.25], [0.14, 0.06, 0.14], "#D0142C", "lisse");
  for (let k = 0; k < 2; k++) {
    bx(L, [7.6, 1.7 + k * 0.85, -2.6], [0.5, 0.05, 3.2], "#C9A878", "lisse");
    for (let i = 0; i < 14; i++) bx(L, [7.6, 1.98 + k * 0.85, -4.0 + i * 0.2], [0.42, 0.5, 0.15], ["#C8202A", "#1F4FBF", "#2E8B4A", "#E2B33C", "#6A4A9A"][i % 5], "mat");
  }
  // tabouret haut de l'agente
  bx(L, [6.85, 0.92, -2.6], [0.6, 0.08, 0.6], "#2A2C32", "lisse");
  bx(L, [6.85, 0.45, -2.6], [0.08, 0.9, 0.08], CHROME, "metal");
}

// ================================================================== La machine à tickets (partie fixe)
export const machineM = (): M4 => tr(null, MACHINE);
function machineFixe(L: Liste): void {
  const M = machineM();
  bx(L, [0, 0.08, 0], [0.95, 0.16, 0.75], "#2A3A55", "lisse", undefined, M);
  bx(L, [0, 0.83, -0.02], [0.78, 1.34, 0.55], "#8FA3B8", "lisse", undefined, M);
  bx(L, [0, 2.2, 0], [1.02, 1.4, 0.7], "#7D93AB", "lisse", undefined, M);
  bx(L, [0, 2.93, 0], [1.08, 0.08, 0.76], "#2A3A55", "lisse", undefined, M);
  bx(L, [0, 1.52, 0], [1.06, 0.06, 0.74], "#2A3A55", "lisse", undefined, M);
  // cadre de l'écran, boîtier de la fente, socle du bouton
  bx(L, [MACH.ecran[0], MACH.ecran[1], 0.35], [0.74, 0.58, 0.04], "#111317", "lisse", undefined, M);
  bx(L, [MACH.fente[0], MACH.fente[1] + 0.06, 0.38], [0.56, 0.16, 0.1], "#5A6A80", "lisse", undefined, M);
  bx(L, [MACH.fente[0], MACH.fente[1] - 0.005, 0.41], [0.44, 0.02, 0.06], "#07080A", "mat", undefined, M);
  bx(L, [MACH.bouton[0], MACH.bouton[1], 0.36], [0.4, 0.4, 0.04], "#C9CFD6", "metal", undefined, M);
  // plaque « PRENEZ UN TICKET » (colonne) et flèche
  pq(L, [0, 0.62, 0.255], [0.62, 0.24], texPrenez(), { M, rug: 0.5 });
  // support du gyrophare
  bx(L, [0, 3.02, 0], [0.24, 0.12, 0.24], "#2A3A55", "lisse", undefined, M);
}

// ================================================================== Dehors
function dehors(L: Liste): void {
  const h = SALLE.h;
  // façade : socle de pierre, étage, corniche, fenêtres, enseigne « COMMISSARIAT »
  const pa = PORTE.z - PORTE.l / 2;
  const pb = PORTE.z + PORTE.l / 2;
  bx(L, [8.45, 0.35, (-6.3 + pa) / 2], [0.3, 0.7, pa + 6.3], "#B9AE9C", "mat");
  bx(L, [8.45, 0.35, (pb + 6.3) / 2], [0.3, 0.7, 6.3 - pb], "#B9AE9C", "mat");
  bx(L, [8.6, 0.03, PORTE.z], [0.6, 0.06, PORTE.l + 0.4], "#8F8A80", "lisse");
  bx(L, [8.15, h + 1.15, 0], [0.3, 2.3, 12.6], "#E8DCC4", "mat");
  bx(L, [8.4, h + 2.35, 0], [0.8, 0.2, 13.0], "#F4EFE4", "mat");
  for (const z of [-4.2, -1.3]) {
    bx(L, [8.33, 2.3, z], [0.06, 2.0, 1.6], "#F4F4F0", "lisse");
    pq(L, [8.37, 2.3, z], [1.4, 1.8], texVitre("#5E7E96"), { r: [0, PI / 2, 0], rug: 0.12, metal: 0.1 });
    bx(L, [8.5, 1.25, z], [0.3, 0.08, 1.8], "#F4F4F0", "lisse");
  }
  for (const z of [-4.2, -1.3, 3.0]) {
    bx(L, [8.33, h + 1.1, z], [0.06, 1.3, 1.4], "#F4F4F0", "lisse");
    pq(L, [8.37, h + 1.1, z], [1.2, 1.1], texVitre("#5E7E96"), { r: [0, PI / 2, 0], rug: 0.12, metal: 0.1 });
  }
  bx(L, [8.55, 4.45, PORTE.z], [0.3, 0.8, 4.4], "#1F2E55", "lisse");
  pq(L, [8.71, 4.45, PORTE.z], [4.2, 0.7], texEnseigne("COMMISSARIAT", "#1F2E55", "#FFFFFF", 1400, 230), { r: [0, PI / 2, 0], rug: 0.5 });
  // drapeau-lanterne bleue à côté de la porte
  bx(L, [8.6, 3.0, 0.9], [0.3, 0.42, 0.3], "#3A6BD8", "lum", undefined, null, 1.6);
  bx(L, [8.45, 3.0, 0.9], [0.1, 0.08, 0.1], "#2A2C32", "metal");
  // trottoir, bordure, rue, trottoir d'en face, immeubles d'en face
  bx(L, [11, -0.2, 0], [5.4, 0.3, 30], "#8F8A80", "mat");
  for (let x = 8.3; x < 13.2; x += 1.6) for (let z = -14; z < 16; z += 1.6) bx(L, [x + 0.8, -0.06, z + 0.8], [1.55, 0.12, 1.55], (Math.round(x * 2) + Math.round(z)) % 2 ? "#DCD6CB" : "#D3CDC1", "mat");
  bx(L, [13.6, -0.15, 0], [0.26, 0.32, 30], "#BDB8AE", "lisse");
  bx(L, [18.5, -0.37, 0], [9.6, 0.3, 30], "#41454D", "mat");
  for (let z = -14; z < 16; z += 4) bx(L, [18.5, -0.212, z], [0.18, 0.02, 2.0], "#F2F2EE", "mat");
  bx(L, [24.8, -0.15, 0], [3.2, 0.3, 30], "#D3CDC1", "mat");
  const COUL = ["#F2C6A0", "#BFD9F2", "#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF"];
  for (let i = 0; i < 6; i++) {
    const z = -14 + i * 5;
    const hh = 8 + (i % 3) * 1.6;
    bx(L, [29, hh / 2, z + 2.5], [6, hh, 4.96], COUL[i], "mat");
    for (const y of [2, 4.2, 6.4]) for (const dz of [1.2, 3.8]) bx(L, [25.98, y, z + dz], [0.06, 1.2, 1.0], "#6E93B0", "lisse");
  }
  // la voiture de police (cubique, blanche, bande bleue), garée le long du trottoir
  const M = tr(null, VOITURE, [0, PI / 2, 0]);
  bx(L, [0, 0.68, 0], [4.4, 0.8, 1.95], "#F7F7F4", "lisse", undefined, M);
  bx(L, [0.25, 1.42, 0], [2.5, 0.72, 1.75], "#F7F7F4", "lisse", undefined, M);
  bx(L, [0.25, 1.45, 0], [2.3, 0.56, 1.8], "#27303C", "lisse", undefined, M);
  bx(L, [-1.25, 1.42, 0], [0.5, 0.56, 1.7], "#27303C", "lisse", [0, 0, -0.5], M);
  bx(L, [1.75, 1.42, 0], [0.5, 0.56, 1.7], "#27303C", "lisse", [0, 0, 0.5], M);
  for (const s of [1, -1]) pq(L, [0, 0.66, s * 0.985], [4.2, 1.05], texPortiere(), { M, r: [0, s > 0 ? 0 : PI, 0], rug: 0.35 });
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
  // portière conducteur restée ouverte (il est sorti en trombe)
  bx(L, [-0.55, 1.05, -1.55], [1.1, 1.3, 0.08], "#F7F7F4", "lisse", [0, -0.9, 0], M);
  // ciel : grands panneaux peints très loin
  pq(L, [60, 30, 0], [200, 90], texCiel(), { brut: 1.0, r: [0, -PI / 2, 0] });
  pq(L, [10, 30, -70], [200, 90], texCiel(), { brut: 1.0 });
  pq(L, [10, 30, 70], [200, 90], texCiel(), { brut: 1.0, r: [0, PI, 0] });
}

let memo: Liste | undefined;
/** Décor fixe (calculé une fois). */
export function decor(): Liste {
  if (!memo) {
    const L = liste();
    salle(L);
    guichetFixe(L);
    machineFixe(L);
    dehors(L);
    memo = L;
  }
  return memo;
}

// ================================================================== Accessoires animés
const echelleT = (M: M4, e = 1): M4 => tr(M, [0, 0, 0], undefined, [TICKET_L * e, TICKET_H * e, 1]);
/** Ticket qui sort de la fente (k : 0 rentré → 1 pendu sous la fente), légère oscillation. */
export function ticketFente(k: number, T = 0): M4 {
  const f = MACH.fente;
  const b = borne(k);
  return echelleT(tr(machineM(), [f[0], f[1] + TICKET_H / 2 - TICKET_H * b - 0.005, f[2] + 0.02], [0.05 * Math.sin(T * 3.1) * b, 0, 0.03 * Math.sin(T * 2.3) * b]));
}
/** Repère de la guirlande : position le long du ruban (0 = à la fente), chute verticale de 1,6 puis serpentin au sol vers la salle. */
function surGuirlande(s: number, i: number): M4 {
  const f = MACH.fente;
  const base: V3 = [MACHINE[0] + f[0], f[1], MACHINE[2] + f[2] + 0.02];
  const chute = base[1] - 0.03;
  if (s < chute) return tr(null, [base[0], base[1] - s, base[2]], [0.06 * Math.sin(i * 1.3), 0, 0.04 * Math.sin(i)]);
  const u = s - chute;
  const z = base[2] + 0.25 + u * 0.36;
  const x = base[0] + 1.1 * Math.sin(u * 1.5) + 0.12 * (alea(i * 2.7) - 0.5);
  const dx = 1.1 * 1.5 * Math.cos(u * 1.5);
  return tr(null, [x, 0.03 + 0.012 * (i % 3), z], [-PI / 2, Math.atan2(dx, 0.36), 0]);
}

/** Toutes les parties animées : machine (écran, bouton, gyrophare), tickets, guirlande, chaises B, plante, papiers, porte, formulaire, gouttes. */
export function accessoires(d: DonneesC, T: number, acts: Act[]): Liste {
  const L = liste();
  const e = d.e;
  const M = machineM();
  const st = machine(d, T);
  // ---- machine : écran-visage, bouton (enfoncé), gyrophare
  pq(L, [MACH.ecran[0], MACH.ecran[1], 0.375], [0.66, 0.5], texEcranMachine(st.face, st.ouv), { M, lum: 1.7 });
  bx(L, [MACH.bouton[0], MACH.bouton[1], 0.42 - 0.05 * st.bouton], [0.26, 0.26, 0.1], "#E0202A", st.bouton > 0.3 ? "lum" : "lisse", undefined, M, 1.4);
  {
    const on = st.gyro > 0.5 && Math.sin(T * 14) > -0.2;
    bx(L, [0, 3.2, 0], [0.3, 0.26, 0.3], on ? "#FF5A1A" : "#C8501A", on ? "lum" : "lisse", [0, T * 9 * st.gyro, 0], M, 3.5);
    bx(L, [0, 3.36, 0], [0.18, 0.06, 0.18], "#2A3A55", "lisse", undefined, M);
  }
  // ---- écran d'appel « N° 2 » (il clignote faiblement, figé depuis toujours)
  pq(L, [ECRAN[0], ECRAN[1], ECRAN[2] + 0.035], [1.6, 0.8], texAppel(1), { lum: 2.2 });
  // ---- les tickets à la fente (impression puis pendus jusqu'à l'arrachage)
  const tk = tickets(e);
  for (let i = 0; i < tk.length; i++) {
    const k = tk[i];
    if (T < k.imp || T >= k.arr) continue;
    L.p.push({ m: ticketFente((T - k.imp) / IMPRESSION, T), tex: texTicket(...TEXTES[i]), rug: 0.7 });
  }
  // ---- la guirlande (S5) : le ruban sort sans fin et serpente au sol
  const g = guirlandeN(e, T);
  if (g.n > 0) {
    const dt = (e.guirlande1 - e.guirlande0) / NB_GUIRLANDE;
    const tire = k01(T, e.releve, e.releve + 0.6) * (MACH.fente[1] + TICKET_H);
    const sortie = Math.min(g.n * TICKET_H, (T - e.guirlande0) * (TICKET_H / dt)) + tire;
    for (let i = 0; i < g.n; i++) {
      const s = sortie - (i + 0.5) * TICKET_H;
      if (s < -TICKET_H / 2) continue;
      L.p.push({ m: echelleT(surGuirlande(Math.max(0, s), i)), tex: i === 0 ? texTicket(...TEXTES[5]) : texTicketG(i), rug: 0.7 });
    }
  }
  // ---- chaises de la rangée B
  for (const c of chaisesB(e, T)) chaise(L, tr(null, c.p, c.r));
  // ---- la plante lancée (finit à l'envers sur la tête du dormeur)
  const dor = acts.find((a) => a.id === "dormeur");
  const td: V3 = dor ? centreTete(dor.p, dor.ry, dor.pose, 1, dor.rx ?? 0) : [-3.8, 2.3, -5];
  const pl = plante(e, T, td);
  plantePot(L, tr(null, pl.p, pl.r), 0.85);
  // ---- les feuilles volantes (entrée de l'inspecteur)
  for (const p of papiers(e, T)) bx(L, p.p, [0.42, 0.012, 0.3], "#FBFAF5", "mat", p.r);
  // ---- la porte battante (deux battants vitrés, s'ouvrent vers l'intérieur)
  {
    const a = porte(e, T);
    const za = PORTE.z - PORTE.l / 2;
    const zb = PORTE.z + PORTE.l / 2;
    const l = PORTE.l / 2 - 0.03;
    for (const [z0, s] of [[za, 1], [zb, -1]] as Array<[number, number]>) {
      const B = tr(null, [SALLE.x1 + 0.15, 0, z0], [0, -s * a, 0]);
      bx(L, [0, PORTE.h / 2, s * (l / 2 + 0.01)], [0.08, PORTE.h - 0.04, l], "#5A6470", "metal", undefined, B);
      pq(L, [0.05, PORTE.h / 2 + 0.1, s * (l / 2 + 0.01)], [l - 0.24, PORTE.h - 0.6], texVitre("#9FC6DE"), { M: B, r: [0, PI / 2, 0], rug: 0.1 });
      pq(L, [-0.05, PORTE.h / 2 + 0.1, s * (l / 2 + 0.01)], [l - 0.24, PORTE.h - 0.6], texVitre("#9FC6DE"), { M: B, r: [0, -PI / 2, 0], rug: 0.1 });
      bx(L, [-0.1, 1.3, s * (l - 0.15)], [0.06, 0.06, 0.4], CHROME, "metal", undefined, B);
    }
  }
  // ---- le formulaire B-12, en trois exemplaires, plaqué contre la vitre (côté usager)
  if (T >= e.formulaire - 0.25) {
    const k = lisse(k01(T, e.formulaire - 0.25, e.formulaire + 0.05));
    const couche = T >= e.passe;
    const teintes = ["#FFF6B8", "#FFD6E2", "#FFFFFF"];
    for (let i = 0; i < 3; i++) {
      const z = -2.45 + 0.2 * (i - 1) * k;
      if (!couche) pq(L, [mel(5.75, 5.52, k) - 0.012 * (2 - i), GUICHET.h + 0.38 + 0.04 * i, z], [0.48, 0.66], texFormulaire(teintes[i]), { r: [-0.08 * 0, -PI / 2, (i - 1) * 0.06], rug: 0.8 });
      else pq(L, [5.45, GUICHET.h + 0.09 + 0.006 * i, -2.0 + 0.1 * i], [0.48, 0.66], texFormulaire(teintes[i]), { r: [-PI / 2, 0, PI / 2 + 0.2 * i], rug: 0.8 });
    }
  }
  // ---- gouttes de la fontaine, gerbe d'eau de la glissade
  for (let i = 0; i < 3; i++) {
    const u = (((T * 0.9 + i / 3) % 1) + 1) % 1;
    bx(L, [FONTAINE[0] - 0.1, 0.8 - 0.78 * u * u, FONTAINE[2] + 0.28], [0.04, 0.06, 0.04], "#8FD0F4", "lisse");
  }
  if (T >= e.glisse - 0.05 && T < e.glisse + 1.0) {
    const u = T - (e.glisse - 0.05);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 2 * PI;
      const v = 1.2 + 1.4 * alea(i * 5.1);
      const y = 0.05 + 4.2 * u * v * 0.5 - 4.9 * u * u;
      if (y < 0) continue;
      bx(L, [GLISSADE[0] + Math.cos(a) * u * v, y, GLISSADE[2] + Math.sin(a) * u * v], [0.07, 0.07, 0.07], "#B8E2F8", "lisse");
    }
  }
  void SALLE;
  void PLANTE;
  return L;
}
