/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — les personnages, en boîtes et plaques (lots instanciés du monde
 * « projection »), visage en texture expressive. Apparence FIXE d'un plan à l'autre :
 * - LÉO (~30 ans) : long MANTEAU BLEU VIF jusqu'aux genoux (revers plus sombres), cheveux bruns courts, pantalon gris anthracite, valise cabine grise,
 *   sac à dos gris foncé avec un petit AVION EN PLASTIQUE ROUGE en porte-clés (qui se balance) ;
 * - le GARÇON (6 ans) : pyjama ROUGE à liseré blanc, cheveux bruns en bataille, le même avion rouge (plus grand, dans sa main) ;
 * - la jeune MÈRE : uniforme bleu marine (veste, jupe), foulard bleu ciel, casque-micro, chignon châtain ;
 * - agents d'enregistrement (gris anthracite, cravate moutarde), agent de sûreté (noir, bande jaune), voyageurs aux couleurs variées.
 * Souvenir (S5) : tout se dore… sauf le manteau BLEU. Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { ActC } from "./histoire";
import { bx, cy, pq, type Liste } from "./objets";
import { squelette, tr, type M4, type V3 } from "./poses";
import { meler, texVisage } from "./toile";

export const C = {
  bleu: "#1F63E8",
  bleuF: "#174AB0",
  brun: "#3A2416",
  peau: "#E9BE98",
  peauE: "#F2CDA8",
  anthracite: "#2E3138",
  chauss: "#1E1A18",
  sac: "#2C3038",
  sacF: "#3C424C",
  valise: "#8C939C",
  valiseF: "#5E646C",
  rouge: "#E0262E",
  pyjama: "#D0303A",
  marine: "#1A2646",
  marineF: "#121A32",
  foulard: "#8EC2F0",
  chatain: "#6E4026",
  agent: "#3C414C",
  moutarde: "#D9A21B",
};
const VOY = [
  { haut: "#7A5A3C", bas: "#2E2E34", cheveux: "#2A1C14", peau: "#EBC29E", x: 0 },
  { haut: "#3E6A5A", bas: "#2A2A30", cheveux: "#151215", peau: "#C99A74", x: 1 },
  { haut: "#8A3A3A", bas: "#30282A", cheveux: "#5A3A22", peau: "#F2D0B0", x: 4 },
  { haut: "#5A5A62", bas: "#24242A", cheveux: "#B8B2A8", peau: "#E0B48E", x: 2 },
  { haut: "#C8A04A", bas: "#3A342E", cheveux: "#3A2618", peau: "#A8764E", x: 0 },
  { haut: "#3A4A6A", bas: "#2A2E30", cheveux: "#6A4A30", peau: "#8A5A3A", x: 3 },
  { haut: "#6A4A62", bas: "#2E2A30", cheveux: "#1E1812", peau: "#EBC29E", x: 1 },
  { haut: "#D8D2C8", bas: "#3A3A44", cheveux: "#9A7A52", peau: "#F2D0B0", x: 0 },
  { haut: "#2A5A8A", bas: "#2A2622", cheveux: "#2A1C14", peau: "#C99A74", x: 4 },
  { haut: "#8A6A4A", bas: "#2A2A30", cheveux: "#1E1812", peau: "#E0B48E", x: 2 },
  { haut: "#4A6A3A", bas: "#30282A", cheveux: "#5A3A22", peau: "#A8764E", x: 0 },
  { haut: "#B85A3A", bas: "#24242A", cheveux: "#151215", peau: "#EBC29E", x: 3 },
];
const peauVoy = (v: number) => VOY[v % VOY.length].peau;

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, cuisse = bas): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], cuisse, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], haut, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.4, 0.15, 0.4], peau, "mat", undefined, c);
  }
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.1, 0.83, 0.38], [0.64, 0.12, 0.1], c, "mat", [0, 0, 0.06], H);
}
function cheveuxBataille(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.03], [0.88, 0.14, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.43], [0.88, 0.56, 0.09], c, "mat", undefined, H);
  bx(L, [0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [-0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [0.12, 0.8, 0.41], [0.5, 0.16, 0.07], c, "mat", [0, 0, 0.18], H);
  bx(L, [-0.22, 0.79, 0.4], [0.34, 0.14, 0.07], c, "mat", [0, 0, -0.25], H);
  bx(L, [0.1, 0.95, 0.05], [0.34, 0.2, 0.4], c, "mat", [0.25, 0.3, 0.3], H);
  bx(L, [-0.18, 0.94, -0.18], [0.3, 0.18, 0.34], c, "mat", [-0.3, 0.2, -0.35], H);
}
function chignon(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.56, -0.43], [0.86, 0.52, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.62, -0.1], [0.06, 0.4, 0.64], c, "mat", undefined, H);
  bx(L, [-0.43, 0.62, -0.1], [0.06, 0.4, 0.64], c, "mat", undefined, H);
  bx(L, [0, 0.62, -0.6], [0.42, 0.42, 0.3], c, "mat", undefined, H);
}

/** Le petit avion en plastique rouge (même dessin pour le porte-clés et le jouet de l'enfant), nez vers +z local, longueur ≈ 0,36 × s. */
export function avionJouet(L: Liste, M: M4, s = 1, col: (c: string) => string = (c) => c): void {
  const R = col(C.rouge);
  const B = col("#F4F0E8");
  bx(L, [0, 0, 0], [0.085 * s, 0.085 * s, 0.36 * s], R, "lisse", undefined, M);
  bx(L, [0, 0, 0.195 * s], [0.06 * s, 0.06 * s, 0.05 * s], R, "lisse", undefined, M);
  bx(L, [0, 0.03 * s, 0.12 * s], [0.07 * s, 0.035 * s, 0.07 * s], col("#2A6AD0"), "lisse", undefined, M);
  bx(L, [0, -0.005 * s, 0.03 * s], [0.44 * s, 0.022 * s, 0.11 * s], R, "lisse", undefined, M);
  bx(L, [0, 0.07 * s, -0.15 * s], [0.02 * s, 0.11 * s, 0.07 * s], R, "lisse", undefined, M);
  bx(L, [0, 0.01 * s, -0.16 * s], [0.17 * s, 0.02 * s, 0.06 * s], R, "lisse", undefined, M);
  bx(L, [0, 0.0, 0.0], [0.09 * s, 0.03 * s, 0.25 * s], B, "lisse", undefined, M);
  bx(L, [0, 0, 0.225 * s], [0.16 * s, 0.012 * s, 0.012 * s], col("#F2C84A"), "lisse", undefined, M);
}
/** Valise cabine grise (tirée en biais derrière, ou debout à côté), dans le repère `R` des pieds. */
function valise(L: Liste, R: M4, mode: "tire" | "pose", col: (c: string) => string): void {
  const M = mode === "tire" ? tr(R, [-0.62, 0.08, -1.05], [0.5, 0, 0]) : tr(R, [-0.98, 0.08, 0.1], [0, 0.2, 0]);
  bx(L, [0, 0.47, 0], [0.58, 0.9, 0.36], col(C.valise), "lisse", undefined, M);
  bx(L, [0, 0.47, 0.185], [0.5, 0.78, 0.02], col(C.valiseF), "lisse", undefined, M);
  for (const x of [-0.2, 0.2]) cy(L, [x, 0.0, -0.12], [0.1, 0.06, 0.1], "#1A1A1C", "lisse", [0, 0, Math.PI / 2], M);
  for (const x of [-0.14, 0.14]) bx(L, [x, 1.08, -0.13], [0.04, 0.42, 0.04], "#B8BEC6", "metal", undefined, M);
  bx(L, [0, 1.3, -0.13], [0.36, 0.06, 0.07], "#1E1E22", "lisse", undefined, M);
}
/** Chariot à bagages poussé devant soi (repère des pieds). */
function chariotBagages(L: Liste, R: M4, v: number): void {
  const M = tr(R, [0, 0, 1.25]);
  bx(L, [0, 0.35, 0], [0.9, 0.06, 1.3], "#9AA2AC", "metal", undefined, M);
  for (const x of [-0.42, 0.42]) bx(L, [x, 0.75, -0.62], [0.05, 0.9, 0.05], "#9AA2AC", "metal", undefined, M);
  bx(L, [0, 1.2, -0.66], [0.9, 0.06, 0.06], "#C8302A", "lisse", undefined, M);
  for (const [x, z] of [[-0.38, -0.55], [0.38, -0.55], [-0.38, 0.55], [0.38, 0.55]]) cy(L, [x, 0.1, z], [0.18, 0.08, 0.18], "#1A1A1C", "lisse", [0, 0, Math.PI / 2], M);
  const cols = ["#3A5A8A", "#8A3A3A", "#4A6A3A", "#6A5A3A"];
  bx(L, [0, 0.66, 0.05], [0.8, 0.56, 1.1], cols[v % 4], "lisse", undefined, M);
  bx(L, [0, 1.08, 0.12], [0.62, 0.3, 0.82], cols[(v + 1) % 4], "lisse", undefined, M);
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: ActC): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const col = a.souvenir ? (c: string) => (c === C.bleu || c === C.bleuF ? c : meler(c, "#D8A060", 0.3)) : (c: string) => c;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, peau: col(o.peau) }), { M: H });
  const corps = (haut: string, bas: string, chauss: string, peau: string, o: { buste?: string; cuisse?: string } = {}) => {
    membres(L, sq, col(haut), col(bas), col(chauss), col(peau), col(o.cuisse ?? bas));
    bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], col(o.buste ?? haut), "mat", undefined, T);
    bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], col(o.cuisse ?? bas), "mat", undefined, sq.bassin);
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], col(peau), "mat", undefined, H);
  };
  switch (a.role) {
    case "leo": {
      // long manteau bleu : buste, bras, bassin, et les pans sur les cuisses (jusqu'aux genoux)
      corps(C.bleu, C.anthracite, C.chauss, C.peau, { cuisse: C.bleu });
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.25, 0], [0.5, 0.52, 0.5], col(C.bleu), "mat", undefined, j);
      bx(L, [0, -0.2, 0], [0.98, 0.38, 0.5], col(C.bleu), "mat", undefined, sq.bassin);
      // revers, boutonnage, col relevé, ceinture
      bx(L, [0.14, 0.62, 0.236], [0.16, 0.66, 0.02], col(C.bleuF), "mat", [0, 0, -0.12], T);
      bx(L, [-0.14, 0.62, 0.236], [0.16, 0.66, 0.02], col(C.bleuF), "mat", [0, 0, 0.12], T);
      bx(L, [0, 0.96, 0], [0.8, 0.14, 0.5], col(C.bleuF), "mat", undefined, T);
      for (const y of [0.18, 0.42]) bx(L, [-0.12, y, 0.245], [0.07, 0.07, 0.03], "#0E1A3A", "lisse", undefined, T);
      bx(L, [0, 0.08, 0], [0.94, 0.08, 0.48], col(C.bleuF), "mat", undefined, T);
      // sac à dos (si ce n'est pas le Léo « souvenir » : l'homme du souvenir le porte aussi, c'est le même)
      bx(L, [0, 0.52, -0.42], [0.72, 0.78, 0.36], col(C.sac), "mat", undefined, T);
      bx(L, [0, 0.92, -0.42], [0.74, 0.1, 0.38], col(C.sacF), "mat", undefined, T);
      bx(L, [0, 0.3, -0.62], [0.5, 0.3, 0.06], col(C.sacF), "mat", undefined, T);
      for (const x of [-0.24, 0.24]) bx(L, [x, 0.6, 0.245], [0.1, 0.8, 0.03], col(C.sac), "mat", undefined, T);
      // le petit avion rouge en porte-clés, qui se balance au côté droit du sac
      const Mk = tr(T, [-0.3, 0.2, -0.62], [0, 0, a.balance ?? 0]);
      bx(L, [0, -0.02, 0], [0.05, 0.05, 0.05], "#C8CCD2", "metal", undefined, Mk);
      bx(L, [0, -0.1, 0], [0.018, 0.12, 0.018], "#C8CCD2", "metal", undefined, Mk);
      avionJouet(L, tr(Mk, [0, -0.2, 0], [0, 0.65, 0]), 1.0, col);
      cheveuxCourts(L, H, col(C.brun));
      visage({ peau: C.peau, face: a.face, ouv: a.ouv, sourcil: C.brun });
      break;
    }
    case "enfant": {
      corps(C.pyjama, C.pyjama, "#F2EEE6", C.peauE);
      bx(L, [0, 0.96, 0.02], [0.78, 0.1, 0.5], col("#F6F0E6"), "mat", undefined, T);
      bx(L, [0, 0.5, 0.236], [0.05, 0.82, 0.02], col("#F6F0E6"), "mat", undefined, T);
      for (const y of [0.3, 0.55, 0.8]) bx(L, [0.08, y, 0.245], [0.08, 0.08, 0.03], col("#F6F0E6"), "lisse", undefined, T);
      for (const g of [sq.genouG, sq.genouD]) bx(L, [0, -0.3, 0], [0.47, 0.05, 0.47], col("#F6F0E6"), "mat", undefined, g);
      cheveuxBataille(L, H, col(C.brun));
      visage({ peau: C.peauE, face: a.face, ouv: a.ouv, enfant: true, sourcil: C.brun });
      break;
    }
    case "mere": {
      corps(C.marine, "#2A2A34", C.chauss, "#EEC8A6", { cuisse: C.marine });
      bx(L, [0, -0.3, 0], [0.98, 0.6, 0.52], col(C.marine), "mat", undefined, sq.bassin);
      bx(L, [0.14, 0.62, 0.236], [0.14, 0.62, 0.02], col(C.marineF), "mat", [0, 0, -0.12], T);
      bx(L, [-0.14, 0.62, 0.236], [0.14, 0.62, 0.02], col(C.marineF), "mat", [0, 0, 0.12], T);
      for (const y of [0.25, 0.48]) bx(L, [0, y, 0.245], [0.07, 0.07, 0.03], "#D8B850", "metal", undefined, T);
      // foulard bleu ciel noué
      bx(L, [0, 0.98, 0.05], [0.74, 0.14, 0.52], col(C.foulard), "mat", undefined, T);
      bx(L, [0.12, 0.84, 0.27], [0.16, 0.2, 0.06], col(C.foulard), "mat", [0, 0, 0.4], T);
      bx(L, [-0.06, 0.8, 0.27], [0.12, 0.24, 0.06], col("#6AA6DE"), "mat", [0, 0, -0.3], T);
      // badge
      bx(L, [0.26, 0.7, 0.245], [0.2, 0.08, 0.02], col("#F2F2EE"), "mat", undefined, T);
      chignon(L, H, col(C.chatain));
      // casque-micro : arceau, écouteur, perche
      bx(L, [0, 0.93, -0.02], [0.9, 0.06, 0.12], "#1A1A1E", "lisse", undefined, H);
      bx(L, [0.45, 0.42, 0], [0.08, 0.26, 0.26], "#1A1A1E", "lisse", undefined, H);
      bx(L, [0.42, 0.27, 0.27], [0.03, 0.03, 0.42], "#1A1A1E", "lisse", [0, -0.35, 0], H);
      bx(L, [0.3, 0.27, 0.46], [0.07, 0.07, 0.07], "#2A2A30", "lisse", undefined, H);
      visage({ peau: "#EEC8A6", face: a.face, ouv: a.ouv, cils: true, sourcil: C.chatain, levres: "#A03040" });
      break;
    }
    case "agent": {
      const v = a.v ?? 0;
      corps(C.agent, "#2A2D34", C.chauss, ["#E8C0A0", "#B97A52", "#F0C8A8"][v % 3]);
      bx(L, [0, 0.93, 0.2], [0.42, 0.14, 0.08], "#F0EEE8", "mat", undefined, T);
      bx(L, [0, 0.66, 0.245], [0.1, 0.48, 0.02], C.moutarde, "mat", undefined, T);
      if (v % 3 === 1) chignon(L, H, "#2A1A12");
      else cheveuxCourts(L, H, ["#3A2416", "#1A1210", "#B8B2A8"][v % 3]);
      visage({ peau: ["#E8C0A0", "#B97A52", "#F0C8A8"][v % 3], face: a.face, ouv: a.ouv, cils: v % 3 === 1, sourcil: "#2A1A12" });
      break;
    }
    case "surete": {
      corps("#1E2028", "#1E2028", C.chauss, "#C99A74");
      bx(L, [0, 0.55, 0], [0.94, 0.12, 0.48], "#E8D040", "mat", undefined, T);
      bx(L, [0, 0.86, -0.02], [0.9, 0.16, 0.9], "#1E2028", "mat", undefined, H);
      bx(L, [0, 0.82, 0.5], [0.7, 0.05, 0.3], "#1E2028", "mat", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.86, 0.34, 0.08], "#1A1210", "mat", undefined, H);
      visage({ peau: "#C99A74", face: a.face, ouv: a.ouv, sourcil: "#1A1210", moustache: "#2A1A12" });
      break;
    }
    default: {
      const s = VOY[(a.v ?? 0) % VOY.length];
      const peau = peauVoy(a.v ?? 0);
      corps(s.haut, s.bas, C.chauss, peau);
      bx(L, [0, -0.2, 0], [0.95, 0.34, 0.48], col(s.haut), "mat", undefined, sq.bassin);
      bx(L, [0, 0.98, 0.02], [0.78, 0.14, 0.5], col(meler(s.haut, "#000000", 0.25)), "mat", undefined, T);
      cheveuxCourts(L, H, col(s.cheveux));
      if (s.x === 1) {
        bx(L, [0, 0.88, 0], [0.9, 0.14, 0.9], col("#2A3A5A"), "mat", undefined, H);
        bx(L, [0, 0.84, 0.52], [0.7, 0.05, 0.3], col("#2A3A5A"), "mat", undefined, H);
      } else if (s.x === 2) bx(L, [0, 0.92, -0.02], [0.9, 0.26, 0.9], col("#7A2A3A"), "mat", undefined, H);
      else if (s.x === 3) bx(L, [0, 0.96, 0.02], [0.82, 0.18, 0.54], col("#E8D8B0"), "mat", undefined, T);
      else if (s.x === 4) bx(L, [0, 0.5, -0.4], [0.66, 0.7, 0.3], col("#3A3A42"), "mat", undefined, T);
      visage({ peau, face: a.face, ouv: a.ouv, sourcil: s.cheveux, rides: (a.v ?? 0) % 7 === 3 ? 0.8 : 0, cils: (a.v ?? 0) % 3 === 2 });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  if (a.valise) valise(L, sq.racine, a.valise, col);
  if (a.chariot) chariotBagages(L, sq.racine, a.v ?? 0);
  switch (a.tient) {
    case "avion":
      avionJouet(L, tr(sq.coudeD, [0, -0.52, 0.12], [-0.4, 0, 0]), 1.6, col);
      break;
    case "billet":
      bx(L, [0, -0.5, 0.12], [0.3, 0.02, 0.18], "#F4F2EC", "mat", [0.3, 0, 0], sq.coudeG);
      break;
    case "tel": {
      const M = tr(sq.coudeD, [0, -0.5, 0.12], [-0.9, 0, 0]);
      bx(L, [0, 0, 0], [0.17, 0.3, 0.035], "#14161C", "lisse", undefined, M);
      bx(L, [0, 0, 0.019], [0.14, 0.26, 0.004], "#9CC8FF", "lum", undefined, M, 1.4);
      break;
    }
    default:
      break;
  }
}
export type { V3 };
