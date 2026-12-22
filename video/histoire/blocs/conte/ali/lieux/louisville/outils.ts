/** Aides du lieu « louisville » : acteurs debout plantés, assis, accroupis ; personnages secondaires ; voitures ; petites horloges. PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import type * as THREE from "three";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { PI, debout, k01, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, plante, regarde } from "../../../physique/mouvement";
import { ALI } from "../../commun";
export { F, acteur, PI, k01, pt, tr, bx, cy, sp, tube, nuance };
export type { ActeurM, Style, Face, ListeO, V3, M4, Pose, Mb };

export type OptDebout = { g?: number; regard?: V3; bg?: Mb; bd?: Mb; torse?: number; roulis?: number; y?: number; ouv?: number; tete?: [number, number, number]; ecart?: number } & Partial<ActeurM>;
/** Debout, pieds plantés, qui respire et regarde quelque chose. */
export function tient(id: string, p: V3, ry: number, ech: number, style: Style, face: Face, T: number, o: OptDebout = {}): ActeurM {
  const { g = 0, regard, bg, bd, torse, roulis, y, tete, ecart, ouv, ...r } = o;
  const base = debout(T, g), s = Math.sin(T * 1.7 + g);
  const pose = plante(p, ry, ech, { ...base, y: (y ?? 0) - 0.015, torse: (torse ?? 0.02) + 0.012 * s, roulis: roulis ?? 0, tete: tete ?? (regard ? regarde(p, ry, ech, regard) : [0, 0, 0]), bg: bg ?? base.bg, bd: bd ?? base.bd }, ecart);
  return acteur(id, p, ry, ech, pose, style, face, { ouv: ouv ?? 0, ...r });
}
/** Assis sur une assise à `h`. */
export function pose(id: string, p: V3, ry: number, ech: number, h: number, style: Style, face: Face, T: number, o: OptDebout = {}): ActeurM {
  const { g = 0, regard, bg, bd, torse, tete, ouv, ...r } = o, b = assisSur(T, h, ech, g);
  return acteur(id, p, ry, ech, { ...b, torse: torse ?? b.torse, tete: tete ?? (regard ? regarde([p[0], p[1] - 0.65, p[2]], ry, ech, regard) : b.tete), bg: bg ?? b.bg, bd: bd ?? b.bd }, style, face, { posture: "assis", ouv: ouv ?? 0, ...r });
}
/** Ouverture de bouche d'une rumeur (cris de joie sans mots). */
export const crie = (T: number, g: number): 0 | 1 | 2 => ([2, 1, 2, 2, 1, 2] as const)[Math.floor(T * 6 + g * 2.3) % 6];
export const secousse = (T: number, amp: number): V3 => [Math.sin(T * 61.3) * amp, Math.sin(T * 47.7 + 1) * amp, Math.sin(T * 53.1 + 2) * amp];

/** Plaque texturée transparente posée dans le repère `M`. */
export const pq0 = (L: ListeO, p: V3, s: [number, number], tex: THREE.Texture, M: M4 | null, r?: V3): void => pq(L, p, s, tex, { M, r, alpha: true, rug: 0.9 });

// ------------------------------------------------------------------ Qui est qui
const B1 = "#8E5E40", B2 = "#7A5038", B3 = "#A9714A", B4 = "#5E3C2A", C1 = "#F0C8A4", C2 = "#E8B48C", C3 = "#D8A070";
export const QUI = {
  /** l'enfant, plus petit : même visage, salopette puis tee-shirt */ petit: { ...ALI.enfant, tenue: "salopette", haut: "#F0E6D0", bas: "#4A6A9A" } as Style,
  mere: { peau: B3, poil: "#1A1210", iris: "#3A2416", coupe: "chignon", tenue: "robe", haut: "#6A8AB0", bas: "#6A8AB0", pied: "#4A3020", c2: "#F4EEDF", c3: "#C8505A" } as Style,
  pere: { peau: "#8A5838", poil: "#17110F", iris: "#2E1C12", coupe: "court", tenue: "chemise", haut: "#E8E0CC", bas: "#4A4038", pied: "#2E2018", c2: "#F8F4E8" } as Style,
  policier: { peau: "#EBC09C", poil: "#6A5440", iris: "#4A6A8A", coupe: "degrade", tenue: "chemise", haut: "#4A6EA2", bas: "#22304E", pied: "#1A1A20", c2: "#3A5A8A", c3: "#1E2C4C", acc: ["casquette", "cravate"], carrure: 1.1 } as Style,
  /** le même à la salle : manches retroussées, sans casquette */ coach: { peau: "#EBC09C", poil: "#6A5440", iris: "#4A6A8A", coupe: "degrade", tenue: "chemise", haut: "#4A6EA2", bas: "#22304E", pied: "#F0ECE4", c2: "#3A5A8A", bras: true, carrure: 1.1 } as Style,
  voleur: { peau: C2, poil: "#2A2A30", coupe: "court", tenue: "veste", haut: "#3A3A44", bas: "#4A4E5A", pied: "#26262C", c2: "#2A2A32", acc: ["casquette"], c3: "#2A2A32" } as Style,
  rival: { peau: C1, poil: "#8A5E34", iris: "#4A6A8A", coupe: "degrade", tenue: "tshirt", haut: "#F6F4EE", bas: "#2E4A9A", pied: "#2A2A30", c2: "#DCE4F0", c3: "#23418E", court: true, acc: ["gants"] } as Style,
  arbitre: { peau: C2, poil: "#8E8A86", coupe: "couronne", tenue: "chemise", haut: "#EDF0F4", bas: "#1E1E24", pied: "#121216", c2: "#FFFFFF", c3: "#15151A", acc: ["noeud"] } as Style,
  prof: { peau: B2, poil: "#2A2220", coupe: "chignon", tenue: "veste", haut: "#7A4A5A", bas: "#4A3A44", pied: "#2A1E1A", c2: "#F4EEDF", c3: "#C8A04A", jupe: "#4A3A44", acc: ["lunettes"] } as Style,
  prof2: { peau: B4, poil: "#8E8A86", coupe: "couronne", tenue: "costume", haut: "#5A5A4A", bas: "#4A4A3E", pied: "#1E1A16", c2: "#FFFFFF", c3: "#7A3A2A", acc: ["cravate", "lunettes"] } as Style,
  prof3: { peau: B3, poil: "#1E1614", coupe: "carre", tenue: "pull", haut: "#3E6A6A", bas: "#3A3A44", pied: "#2A1E1A", c2: "#F0E6D0" } as Style,
  directeur: { peau: B2, poil: "#9A958E", iris: "#2E1C12", coupe: "court", tenue: "costume", haut: "#4A3A2E", bas: "#4A3A2E", pied: "#1E1612", c2: "#FFFFFF", c3: "#A8842E", acc: ["cravate", "lunettes"], carrure: 1.08 } as Style,
  lyceen: { ...ALI.jeune, tenue: "pull", haut: "#C8973E", bas: "#3E4A66", c2: "#7A2A2E", c3: undefined } as Style,
  serveur: { peau: C1, poil: "#5A4030", iris: "#4A5A6A", coupe: "degrade", tenue: "chemise", haut: "#F6F4EE", bas: "#26262C", pied: "#16161A", c2: "#FFFFFF", c3: "#15151A", acc: ["noeud"] } as Style,
  fille: { peau: B1, poil: "#1E1614", coupe: "tresses", tenue: "tshirt", haut: "#F2C23C", bas: "#4A6AB8", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#E0506A" } as Style,
  gars: { peau: C3, poil: "#2A1E18", coupe: "boucles", tenue: "hoodie", haut: "#3E8AA0", bas: "#3A3A48", pied: "#F4F0E8", c2: "#FFFFFF" } as Style,
  ado: { peau: B4, poil: "#120E0C", coupe: "afro", tenue: "hoodie", haut: "#D85A3A", bas: "#33405E", pied: "#F4F0E8", c2: "#FFE0B0" } as Style,
  /** le gamin d'aujourd'hui : douze ans, sweat rouge, les mêmes gants */ gamin: { peau: "#96623E", poil: "#17110F", iris: "#3A2416", coupe: "boucles", tenue: "tshirt", haut: "#F0E6D0", bas: "#3E5C8E", pied: "#F4F0E8", c2: "#C83A32", c3: "#C83A32", acc: ["gants"] } as Style,
};
/** Passants variés (années 40-60 si `epoque`, sinon aujourd'hui). */
export function passant(g: number, epoque = true): Style {
  const PX = [C1, B2, C2, B3, C3, B4], P0 = ["#2A1E18", "#8A5E34", "#17110F", "#C8A060", "#5A4030", "#8E8A86"], H = ["#7A4A3A", "#3E5A7A", "#5A6A4A", "#8A6A9A", "#B8903A", "#4A4A54", "#9A3A3E", "#D8CDB4"], q = (n: number) => { const x = Math.sin(g * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  const femme = q(1) > 0.5, haut = H[Math.floor(q(2) * 8)];
  return {
    peau: PX[Math.floor(q(3) * 6)], poil: P0[Math.floor(q(4) * 6)], coupe: femme ? (["carre", "chignon", "queue", "long"] as const)[Math.floor(q(5) * 4)] : (["court", "degrade", "meche", "court"] as const)[Math.floor(q(5) * 4)],
    tenue: epoque ? (femme ? "robe" : q(6) > 0.4 ? "costume" : "manteau") : (["tshirt", "hoodie", "veste", "chemise", "pull"] as const)[Math.floor(q(6) * 5)], haut, bas: femme && epoque ? haut : ["#3A3A44", "#4A4038", "#33405E", "#5A5A54"][Math.floor(q(7) * 4)], pied: "#2A2220", c2: "#F4EEDF", c3: ["#3A2A22", "#5A4A3A", "#2E3440"][Math.floor(q(8) * 3)],
    acc: epoque && !femme && q(9) > 0.35 ? ["chapeau"] : undefined,
  };
}

// ------------------------------------------------------------------ Voitures génériques (aucune marque)
export type SpecVoiture = { c: string; toit?: string; roue?: number; /** cabriolet : sièges à l'air */ decap?: boolean; /** corbillard : longue caisse vitrée, fleurs */ corbillard?: boolean; taxi?: boolean; phares?: number; moderne?: boolean; vitres?: string; solide?: boolean };
/** Voiture des années 1940-50, tout en rondeurs. Repère local : +z = l'avant, posée au sol. Longueur ≈ 7,4 u (corbillard 9). */
export function voiture(L: ListeO, M: M4, o: SpecVoiture): void {
  const c = o.c, l = o.corbillard ? 9 : 7.4, w = 2.7, K: Fam = "lisse", CH = "#D8DCE2", B = (p: V3, s: V3, col: string, k: Fam = K, r?: V3, nom: string | false = false, lum?: number) => bx(L, p, s, col, k, r, M, lum, nom);
  const S = (p: V3, s: V3, col: string, k: Fam = K, lum?: number) => sp(L, p, s, col, k, undefined, M, lum), so = o.solide === false ? false : "voiture";
  const za = l / 2 - 1.45, zr = -l / 2 + 1.6;
  B([0, 0.82, 0], [w - 0.34, 0.72, l - 0.5], c, K, undefined, so);
  B([0, 0.42, 0], [w - 0.5, 0.24, l - 0.9], "#22242A", "mat");
  // capot bombé, coffre arrondi
  B([0, 1.26, za - 0.02], [w - 1.0, 0.42, 2.3], c, K, [0.05, 0, 0]); B([0, 1.42, za - 0.2], [w - 1.7, 0.2, 2.0], c, K, [0.05, 0, 0]);
  S([0, 1.2, l / 2 - 0.45], [w - 1.0, 0.72, 0.7], c);
  if (!o.corbillard) { B([0, 1.2, zr - 0.25], [w - 0.7, 0.4, 1.7], c, K, [-0.12, 0, 0]); S([0, 1.12, -l / 2 + 0.5], [w - 0.7, 0.74, 0.9], c); }
  // ailes et marchepied
  for (const s of [-1, 1]) for (const z of [za, zr]) {
    cy(L, [s * (w / 2 - 0.2), 0.72, z], [1.62, 0.46, 1.62], c, K, [0, 0, PI / 2], M, undefined, false);
    B([s * (w / 2 - 0.2), 0.74, z + (z > 0 ? -0.62 : 0.62)], [0.46, 0.5, 0.9], c, K, [z > 0 ? -0.24 : 0.24, 0, 0]);
    cy(L, [s * (w / 2 - 0.02), 0.52, z], [1.04, 0.3, 1.04], "#1E1E22", "cuir", [0, 0, PI / 2], M, undefined, false);
    if (!o.moderne) cy(L, [s * (w / 2 + 0.125), 0.52, z], [0.78, 0.02, 0.78], "#F2EEE4", "mat", [0, 0, PI / 2], M, undefined, false);
    cy(L, [s * (w / 2 + 0.135), 0.52, z], [0.5, 0.04, 0.5], CH, "metal", [0, 0, PI / 2], M, undefined, false);
    for (let i = 0; i < 4; i++) { const a = (o.roue ?? 0) + (i * PI) / 2; bx(L, [s * (w / 2 + 0.16), 0.52 + Math.sin(a) * 0.14, z + Math.cos(a) * 0.14], [0.02, 0.05, 0.05], "#8A8E96", "metal", undefined, M, undefined, false); }
  }
  for (const s of [-1, 1]) { B([s * (w / 2 - 0.2), 0.42, 0], [0.4, 0.09, l - 4.4], "#2A2A30", "mat"); B([s * (w / 2 - 0.16), 1.06, -0.1], [0.03, 0.04, l - 2.6], CH, "metal"); }
  // cabine
  const V = o.vitres ?? "#4A5A6A", zc = o.corbillard ? -1.0 : -0.55, lc = o.corbillard ? 5.4 : 3.1;
  if (!o.decap) {
    B([0, 1.72, zc], [w - 0.72, 0.86, lc], V, "lisse", undefined, so);
    B([0, 2.2, zc], [w - 0.7, 0.22, lc + 0.02], o.toit ?? c); B([0, 2.32, zc], [w - 1.1, 0.12, lc - 0.5], o.toit ?? c);
    const m = o.corbillard ? [-lc / 2, -lc / 2 + 1.9, lc / 2 - 1.5, lc / 2] : [-lc / 2, 0.05, lc / 2];
    for (const z of m) for (const s of [-1, 1]) B([s * (w / 2 - 0.355), 1.72, zc + z * 0.985], [0.07, 0.88, 0.16], c);
    for (const s of [-1, 1]) B([s * (w / 2 - 0.35), 1.34, zc], [0.08, 0.14, lc], c);
    for (const z of [-1, 1]) B([0, 1.34, zc + z * (lc / 2)], [w - 0.72, 0.14, 0.08], c);
  } else {
    B([0, 1.24, zc + 1.35], [w - 0.8, 0.12, 0.3], c); B([0, 1.62, zc + 1.6], [w - 0.75, 0.62, 0.04], "#BFE0EA", "verre", [-0.35, 0, 0]);
    for (const s of [-1, 1]) B([s * (w / 2 - 0.36), 1.62, zc + 1.58], [0.06, 0.64, 0.06], CH, "metal", [-0.35, 0, 0]);
    B([0, 0.99, zc + 0.5], [w - 0.8, 0.3, 0.85], o.toit ?? "#B8323A", "cuir"); B([0, 1.36, zc + 0.05], [w - 0.8, 0.62, 0.2], o.toit ?? "#B8323A", "cuir", [-0.12, 0, 0]);
    B([0, 0.99, zc - 0.8], [w - 0.8, 0.3, 0.8], o.toit ?? "#B8323A", "cuir"); B([0, 1.3, zc - 1.36], [w - 0.7, 0.44, 0.5], c, K, undefined, "arriere de la voiture");
  }
  // chromes : pare-chocs, calandre, phares, feux
  for (const s of [-1, 1]) { B([0, 0.5, s * (l / 2 + 0.02)], [w - 0.1, 0.2, 0.16], CH, "metal"); for (const x of [-0.7, 0.7]) B([x, 0.56, s * (l / 2 + 0.08)], [0.14, 0.34, 0.14], CH, "metal"); }
  for (let i = 0; i < 6; i++) B([0, 0.74 + i * 0.075, l / 2 - 0.2 + 0.02 * i * (i < 3 ? 1 : -0.6)], [1.2 - 0.05 * i, 0.032, 0.14], CH, "metal");
  for (const s of [-1, 1]) {
    S([s * (w / 2 - 0.42), 1.02, l / 2 - 0.42], [0.46, 0.46, 0.52], CH, "metal");
    S([s * (w / 2 - 0.42), 1.02, l / 2 - 0.2], [0.36, 0.36, 0.14], "#FFF4D8", (o.phares ?? 0) > 0 ? "lum" : "lisse", 1 + (o.phares ?? 0));
    S([s * (w / 2 - 0.34), 0.86, -l / 2 + 0.1], [0.18, 0.24, 0.14], "#D8242A", "lisse");
  }
  if (o.taxi) { B([0, 2.46, zc], [0.7, 0.2, 0.3], "#FFF0C0", "lum", undefined, false, 1.3); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) B([s * (w / 2 - 0.15), 1.02, -1.9 + i * 0.36], [0.03, 0.14, 0.18], i % 2 ? "#1A1A1E" : "#F6F2EA", "lisse"); }
  if (o.corbillard) {
    B([0, 2.42, zc], [w - 0.9, 0.05, lc - 0.4], CH, "metal");
    for (const s of [-1, 1]) for (const z of [-1.9, -0.4]) B([s * (w / 2 - 0.34), 1.72, zc + z], [0.03, 0.5, 0.5], "#F4EEDF", "tissu");
  }
}
/** Bouquet : feuilles et roses. */
export function bouquet(L: ListeO, p: V3, e = 1, c = "#D8283A", g = 0): void {
  const M = tr(null, p, [0, g, 0], e);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; bx(L, [Math.sin(a) * 0.16, -0.05, Math.cos(a) * 0.16], [0.12, 0.05, 0.3], "#3E7A3A", "mat", [0.4, a, 0], M, undefined, false); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 + 0.022 * i; sp(L, [Math.sin(a) * r, 0.05 + 0.02 * (9 - i), Math.cos(a) * r], [0.15, 0.13, 0.15], i % 3 ? c : nuance(c, 1.25), "tissu", undefined, M); }
}
