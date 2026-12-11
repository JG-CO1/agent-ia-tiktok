/**
 * Lieu « akron » — ambiances lumineuses (module SANS React, partagé par plans.ts et Decor.tsx).
 * Une ambiance = dégradé du ciel, brouillard, teintes multiplicatives des zones (bâti, sol, végétation, vitres, lointain, personnages),
 * soleil, lampes allumées, particules. Palette d'Akron : chaude, ambrée, intime ; nuit étoilée à la toute fin.
 */
import type { Teinte } from "../../../../avatar";

export type NomAmb = "neige" | "jour" | "dore" | "soir" | "souvenir" | "classe" | "couloir" | "promise" | "classe2018" | "crepuscule" | "pluie" | "or" | "nuit";
export type Amb = {
  ciel: [string, string, string, string];
  fond: string;
  brume: [string, number, number];
  bat: Teinte;
  veg: Teinte;
  vitres: Teinte;
  loin: Teinte;
  persos: Teinte;
  /** 0 : pas de soleil ; sinon taille du halo (soleil bas à l'ouest) */
  soleil: number;
  soleilCoul: string;
  /** lampadaires allumés (0 → 1) */
  lampes: number;
  ete: boolean;
  etoiles: boolean;
  interieur: boolean;
};

const A = (o: Partial<Amb> & Pick<Amb, "ciel" | "brume" | "bat">): Amb => ({
  fond: o.ciel[1],
  veg: o.bat,
  vitres: [0.34, 0.42, 0.56],
  loin: o.bat,
  persos: o.bat,
  soleil: 0,
  soleilCoul: "#FFD08A",
  lampes: 0,
  ete: false,
  etoiles: false,
  interieur: false,
  ...o,
});

export const AMBS: Record<NomAmb, Amb> = {
  // 30 décembre 1984 : crépuscule d'hiver bleu, fenêtres chaudes, neige légère
  neige: A({ ciel: ["#141B36", "#2E3B6A", "#8A6A7E", "#E8A57A"], brume: ["#4A5378", 70, 300], bat: [0.6, 0.66, 0.92], veg: [0.5, 0.55, 0.8], vitres: [1.75, 1.45, 1.0], loin: [0.55, 0.6, 0.9], persos: [0.78, 0.8, 1.0], lampes: 1 }),
  // fin d'après-midi chaude (scène 1)
  jour: A({ ciel: ["#5A8CC8", "#9CC0DE", "#F0D6AA", "#FFE0B0"], brume: ["#EED8B4", 110, 430], bat: [1.1, 1.0, 0.86], veg: [1.08, 1.0, 0.84], loin: [1.04, 0.98, 0.92], persos: [1.16, 1.03, 0.9], soleil: 120 }),
  // heure dorée (le sport)
  dore: A({ ciel: ["#6A86BE", "#E4A880", "#FFC27C", "#FFE0A0"], brume: ["#F2C890", 100, 400], bat: [1.22, 0.96, 0.72], veg: [1.2, 0.95, 0.7], loin: [1.15, 0.92, 0.76], persos: [1.28, 1.0, 0.8], soleil: 190, soleilCoul: "#FFC070" }),
  // heure bleue : lampes du terrain allumées
  soir: A({ ciel: ["#151D40", "#3E4282", "#C67A6E", "#F2AE76"], brume: ["#4A4668", 90, 360], bat: [0.62, 0.6, 0.8], veg: [0.5, 0.52, 0.72], vitres: [1.65, 1.38, 0.95], loin: [0.6, 0.6, 0.85], persos: [0.98, 0.88, 0.9], lampes: 1, soleil: 90, soleilCoul: "#F49A6A" }),
  // souvenir (le petit de deux ans) : chaud, doux
  souvenir: A({ ciel: ["#7AA0D0", "#B4CDE2", "#F6DCB2", "#FFE6BC"], brume: ["#F4DEBC", 80, 330], bat: [1.18, 1.04, 0.88], veg: [1.14, 1.02, 0.84], loin: [1.1, 1.0, 0.9], persos: [1.22, 1.06, 0.92], soleil: 140 }),
  classe: A({ ciel: ["#3A3226", "#3A3226", "#3A3226", "#3A3226"], fond: "#2A241C", brume: ["#2A241C", 60, 200], bat: [1.12, 0.98, 0.8], persos: [1.12, 1.0, 0.86], interieur: true }),
  couloir: A({ ciel: ["#2A2A2A", "#2A2A2A", "#2A2A2A", "#2A2A2A"], fond: "#202020", brume: ["#E8DCC0", 30, 120], bat: [1.04, 1.0, 0.94], persos: [1.06, 1.02, 0.96], interieur: true }),
  // 2018 : matin d'été lumineux
  promise: A({ ciel: ["#3C7ED0", "#7EB2E6", "#D6E8F4", "#F4F0E0"], brume: ["#DCE8F0", 130, 460], bat: [1.08, 1.06, 1.0], veg: [1.06, 1.08, 1.0], loin: [1.0, 1.02, 1.04], persos: [1.12, 1.08, 1.02], soleil: 110, soleilCoul: "#FFF2CC", ete: true }),
  classe2018: A({ ciel: ["#F2EEE4", "#F2EEE4", "#F2EEE4", "#F2EEE4"], fond: "#E8E2D6", brume: ["#E8E2D6", 60, 200], bat: [1.14, 1.12, 1.08], persos: [1.14, 1.1, 1.04], interieur: true, ete: true }),
  // conclusion : crépuscule doré-rose
  crepuscule: A({ ciel: ["#2A2A60", "#8A4A7A", "#F08A5C", "#FFC27C"], brume: ["#B8746C", 100, 400], bat: [0.98, 0.74, 0.68], veg: [0.9, 0.7, 0.62], vitres: [1.62, 1.32, 0.92], loin: [0.92, 0.7, 0.7], persos: [1.08, 0.84, 0.8], lampes: 1, soleil: 210, soleilCoul: "#FF9A5A", ete: true }),
  // pression, défaites, critiques : pluie fine, gris-bleu
  pluie: A({ ciel: ["#141A26", "#26303F", "#3E4858", "#56616F"], brume: ["#323C4A", 45, 220], bat: [0.48, 0.53, 0.64], veg: [0.4, 0.46, 0.56], vitres: [1.3, 1.12, 0.85], loin: [0.46, 0.5, 0.62], persos: [0.58, 0.62, 0.74], lampes: 0.7, ete: true }),
  // titres, records, projets : la lumière dorée revient
  or: A({ ciel: ["#2E2A5E", "#9A5A6E", "#F6A060", "#FFD288"], brume: ["#C88A6A", 100, 400], bat: [1.08, 0.84, 0.66], veg: [1.0, 0.8, 0.6], vitres: [1.8, 1.45, 0.95], loin: [1.0, 0.8, 0.72], persos: [1.2, 0.95, 0.78], lampes: 1, soleil: 220, soleilCoul: "#FFB062", ete: true }),
  // nuit étoilée au-dessus d'Akron
  nuit: A({ ciel: ["#02040C", "#08102C", "#16204A", "#2E3A6A"], brume: ["#0C1226", 220, 900], bat: [0.3, 0.34, 0.52], veg: [0.22, 0.26, 0.4], vitres: [1.85, 1.5, 1.0], loin: [0.32, 0.36, 0.56], persos: [0.55, 0.56, 0.74], lampes: 1, ete: true, etoiles: true }),
};
export const ambDe = (nom?: string): Amb => AMBS[(nom as NomAmb) ?? "jour"] ?? AMBS.jour;

const m = (a: number, b: number, k: number) => a + (b - a) * k;
const mt = (a: Teinte, b: Teinte, k: number): Teinte => [m(a[0], b[0], k), m(a[1], b[1], k), m(a[2], b[2], k)];
/** Mélange numérique de deux ambiances (teintes, lampes) ; le ciel et le brouillard sont gérés à part. */
export function melAmb(a: Amb, b: Amb, k: number): Amb {
  return { ...a, bat: mt(a.bat, b.bat, k), veg: mt(a.veg, b.veg, k), vitres: mt(a.vitres, b.vitres, k), loin: mt(a.loin, b.loin, k), persos: mt(a.persos, b.persos, k), lampes: m(a.lampes, b.lampes, k), soleil: m(a.soleil, b.soleil, k), etoiles: k > 0.5 ? b.etoiles : a.etoiles };
}
/** Couleur hexadécimale intermédiaire (brouillard qui change pendant un plan). */
export function melHex(a: string, b: string, k: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return `#${x.map((v, i) => Math.round(m(v, y[i], k)).toString(16).padStart(2, "0")).join("")}`;
}
