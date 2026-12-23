/** « Règle n°22 » (fenetre) — le MONDE : quel lieu, qui, quels objets solides, quelle lumière (lune bleue, lampes d'or, aube rose). PUR. */
import { porte } from "../atelier/decors";
import { bx, cy, liste, sp, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { texPanneau } from "../atelier/toile";
import { PI, k01, mel, pt, tr, type V3 } from "../fleurs/poses";
import { gens, sqDe } from "./acteurs";
import { FOND_TRACE, SOCLE, avenue, fixe } from "./decors";
import { effets } from "./effets";
import { texEcriteau } from "./toile";
import { BOUL, DAME, E, FAC, FEN_CH, FEN_MA, MAMIE, MUR_X, RENE, TABLE, seg, type Donnees, type Plan } from "./histoire";

export const LIEU: Record<Plan, string> = {
  oeil: "chambre", pupille: "chambre", regle: "rue", volets: "facade", verre: "manger", boum: "rue", traces: "matin", mamie: "manger", tel: "chambre", leve: "chambre", elle: "chambre", place: "place-jour", chut: "chambre",
  suit: "rue", maisons: "rue", rene: "rue", dame: "rue", boulanger: "rue", main: "rue", lampe: "rene", capte: "rue", effet: "haut", chez: "rue", dehors: "manger", seule: "manger", assiettes: "manger", courant: "manger", deranger: "manger", part: "manger", regarde: "rue", abonne: "place-nuit", question: "manger",
};
const F = false as const;
/** Panneau planté dans la neige, petit toit de neige. */
function panneau(L: ListeO, p: V3, ry: number, tex: ReturnType<typeof texPanneau>, l: number, h: number, y: number): void {
  const c = Math.cos(ry), s = Math.sin(ry), q = (x: number, z = 0): V3 => [p[0] + x * c + z * s, 0, p[2] - x * s + z * c];
  for (const x of [-l * 0.34, l * 0.34]) { const a = q(x); bx(L, [a[0], y / 2, a[2]], [0.16, y, 0.14], "#6A4A30", "bois", [0, ry, 0], null, undefined, "panneau"); }
  const b = q(0, 0.02); bx(L, [b[0], y, b[2]], [l + 0.16, h + 0.16, 0.14], "#6A4A30", "bois", [0, ry, 0], null, undefined, "panneau"); const t = q(0, 0.105); L.p.push({ m: bxM([t[0], y, t[2]], ry, l, h), tex, brut: 1.02 }); bx(L, [b[0], y + h / 2 + 0.17, b[2]], [l + 0.4, 0.24, 0.46], "#EEF4FF", "neige", [0, ry, 0.02], null, undefined, F);
}
/** Écriteau cloué ou planté : cadre de bois, neige dessus ; `y` = milieu, `sol` = pied du poteau (absent : accroché au mur). */
function ecriteau(L: ListeO, p: V3, ry: number, rz: number, tex: ReturnType<typeof texPanneau>, l: number, h: number, sol?: number): void {
  const M = tr(null, p, [0, ry, rz]); if (sol !== undefined) bx(L, [0, (sol - p[1]) / 2, -0.1], [0.13, p[1] - sol, 0.11], "#6A4A30", "bois", undefined, M, undefined, "ecriteau");
  bx(L, [0, 0, 0], [l + 0.12, h + 0.12, 0.1], "#6A4A30", "bois", undefined, M, undefined, F); L.p.push({ m: tr(M, [0, 0, 0.062], [0, 0, 0], [l, h, 1] as V3), tex, brut: 1.0 }); bx(L, [0, h / 2 + 0.1, 0.02], [l + 0.2, 0.13, 0.26], "#EEF4FF", "neige", [0, 0, 0.015], M, undefined, F);
}
const bxM = (p: V3, ry: number, l: number, h: number) => tr(null, p, [0, ry, 0], [l, h, 1]);
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d);
  if (s === "regle") panneau(L, [-1.35, 0, 21.2], 0.2, texPanneau({ titre: "RÈGLE N°22", lignes: ["LE SOIR DE NOËL,", "NE REGARDE PAS", "DEHORS"], fond: "#FFF6E0", encre: "#23303E", bord: "#8E2F2A", ratio: 0.82, neuf: true }), 2.5, 2.05, 2.75);
  if (s === "abonne") panneau(L, [-3.1, 0, 3.6], 0.24, texPanneau({ titre: "RÈGLE N°23", lignes: ["DEMAIN"], fond: "#FFF6E0", encre: "#23303E", bord: "#1F5A4C", ratio: 0.7, neuf: true }), 2.1, 1.47, 3.0);
  if (s === "volets") ecriteau(L, [0, 6.74, 0.32], 0, 0.012 * Math.sin(T * 2.1) + (T > e.secoue ? 0.05 * Math.exp(-(T - e.secoue) / 0.4) * Math.sin(T * 38) : 0), texEcriteau("volets", ["FERMEZ VOS VOLETS"], 0.185, "#23407E", "#FFF3D6", "#E8C46A"), 3.7, 0.685);
  if (s === "place") ecriteau(L, [-1.25, 3.55, 4.75], 0.1, -0.02, texEcriteau("dort", ["ELLE DORT", "LE JOUR"], 0.5, "#F4E6C4", "#3A2A20", "#A8432F"), 2.1, 1.05, 0);
  if (s === "traces") ecriteau(L, [-1.36, 0.95, -0.7], 0.2, 0.04, texEcriteau("bain", ["BAIGNADE", "INTERDITE"], 0.5, "#FFFFFF", "#C22F2A", "#C22F2A"), 1.36, 0.68, FOND_TRACE);
  if (s === "place") { // le bonhomme de neige de l'enfant
    const x = 1.72, z = -2.0; for (const [y, r] of [[0.42, 0.95], [1.05, 0.68]] as Array<[number, number]>) cy(L, [x, y, z], [r, r * 0.86, r], "#F4F8FF", "neige", undefined, null, undefined, "bonhomme"); sp(L, [x, 0.42, z], [1.05, 0.9, 1.05], "#F4F8FF", "neige"); sp(L, [x, 1.08, z], [0.76, 0.7, 0.76], "#F4F8FF", "neige"); sp(L, [x, 1.58, z], [0.52, 0.5, 0.52], "#F4F8FF", "neige"); bx(L, [x + 0.06, 1.58, z + 0.34], [0.07, 0.07, 0.3], "#E8863A", "mat", [0, 0.2, 0], null, undefined, F); for (const q of [-0.09, 0.13]) sp(L, [x + q, 1.67, z + 0.24], [0.06, 0.06, 0.05], "#23262E", "lisse");
  }
  if (ou === "manger") {
    const a = s === "courant" ? 1.75 * k01(T, e.ouvre - 0.1, e.ouvre + 0.1) + 0.06 * Math.exp(-Math.max(0, T - e.ouvre) / 0.2) * Math.sin(T * 30) * (T > e.ouvre ? 1 : 0) : 0;
    porte(L, [MUR_X, 0, 4.35], -PI / 2, -a, { l: 1.6, h: 3.16, c: "#2F7A62" });
    if (s === "seule" || s === "question") {
      bx(L, [0, 2.7, 8.3], [9.2, 5.4, 0.2], "#D9A56C", "platre", undefined, null, undefined, "mur"); bx(L, [0, 0.6, 8.17], [8.8, 1.2, 0.06], "#4E7A68", "bois", undefined, null, undefined, F);
      for (const [x, y, l, h, c] of [[-2.2, 2.9, 1.1, 0.85, "#5E86B0"], [-0.7, 3.2, 0.7, 0.9, "#C8574A"], [1.9, 2.95, 1.3, 1.0, "#6E9A6A"]] as Array<[number, number, number, number, string]>) { bx(L, [x, y, 8.15], [l, h, 0.08], "#B8863A", "bois", undefined, null, undefined, F); bx(L, [x, y, 8.1], [l - 0.18, h - 0.18, 0.04], c, "papier", undefined, null, undefined, F); }
      bx(L, [0.6, 1.0, 7.85], [2.0, 2.0, 0.5], "#7A4A2C", "bois", undefined, null, undefined, "armoire"); for (let i = 0; i < 7; i++) bx(L, [-0.2 + 0.26 * i, 2.2, 7.85], [0.16, 0.42, 0.3], ["#C8574A", "#3E7C8C", "#D8A04A", "#6E9A6A"][i % 4], "papier", undefined, null, undefined, F);
    }
    bx(L, [0, 4.72, 3.1], [9.0, 0.16, 6.2], "#8A5E3C", "sans", undefined, null, undefined, F); for (let i = 0; i < 4; i++) bx(L, [0, 4.58, 0.7 + 1.6 * i], [8.8, 0.18, 0.2], "#6E4628", "sans", undefined, null, undefined, F);
    if (s === "dehors" || s === "assiettes") bx(L, [0.1, 0.33, -0.82], [1.5, 0.34, 0.95], "#8A5A36", "bois", undefined, null, undefined, "caisse");
    if (s === "mamie") bx(L, [0.42, 0.31, 1.28], [0.62, 0.62, 0.5], "#8A5230", "bois", undefined, null, undefined, "tabouret");
    if (s === "question") bx(L, [-0.46, 0.18, 0.86], [0.95, 0.36, 0.8], "#8A5230", "bois", undefined, null, undefined, "tabouret");
  }
  return L;
}

// ------------------------------------------------------------------ Lumière
const Nu = ECLAIRAGES.nuit, Jo = ECLAIRAGES.jour, IN = ECLAIRAGES.interieurNuit;
const CIEL = { ...Nu.ciel, zen: "#0C1642", mil: "#243C8C", hor: "#5068B4", nuages: 0.5 };
const NUIT: Eclairage = { ...Nu, ciel: CIEL, hemi: ["#7C94E0", "#4C5890", 0.7], envI: 0.28, soleil: { dir: [0.45, 0.72, 0.62], c: "#B4C6FF", i: 1.15, ombre: 0.62, zone: 24 }, appoint: ["#FFE0C4", 0.12] };
const OR = "#FFC070", RV = (x: number, z: number, y = 4.9): V3 => [x, y, z];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), s = seg(d, T), tete = (id: string): V3 => { const q = sqDe(d, T, id); return q ? pt(q.tete, [0, 0.4, 0]) : [0, 2, 0]; };
  if (ou === "chambre") {
    const Lp: Lampe[] = [{ p: [2.3, 1.7, 2.7], c: "#FFBE78", i: 5.5, dd: 7 }], n = tete("nino"), geant = ["oeil", "pupille", "elle", "chut", "leve"].includes(s);
    if (s !== "chut") Lp.push({ p: [n[0] + 0.1, n[1] - 0.2, n[2] + 1.25], c: "#9CCBFF", i: s === "tel" || s === "leve" ? 0.6 : 0.95, dd: 3.4 });
    if (geant) Lp.push({ p: [-1.5, FEN_CH + 1.0, -0.42], c: "#A9C4FF", i: s === "leve" ? 2.6 : s === "elle" || s === "chut" ? 5 : 2.4, dd: 7 }, { p: [1.25, FEN_CH - 0.9, -0.42], c: "#FFC890", i: s === "elle" || s === "chut" ? 3.4 : 1.6, dd: 6 });
    if (s === "leve") Lp.push({ p: [n[0] + 0.9, n[1] + 0.75, n[2] + 0.3], c: "#FFB85C", i: 1.7 * k01(T, e.yeux + 0.1, e.yeux + 0.5), dd: 3.4 });
    if (s === "oeil" || s === "pupille" || s === "elle") Lp.push({ p: [-1.6, 3.0, 2.4], c: "#9AB8FF", i: 2.4, dd: 5 });
    if (s === "chut") Lp.push({ p: [0.55, 2.75, -0.7], c: "#FFD29A", i: 3.4, dd: 3.4 }, { p: [-1.6, 3.0, 2.4], c: "#9AB8FF", i: 2.2, dd: 5 });
    return { ...IN, ciel: CIEL, hemi: ["#7E94DC", "#4E4458", s === "tel" ? 0.5 : 0.56], envI: 0.22, soleil: { dir: [0.35, 0.75, 0.95], c: "#A9BCF6", i: 0.62, ombre: 0.45, zone: 12 }, appoint: ["#C4D4FF", 0.1], lampes: Lp };
  }
  if (ou === "manger") {
    const [tx, th, tz] = TABLE, dehors = s === "seule" || s === "question", chaud = s === "part" ? k01(T, e.part + 0.2, e.part + 1.5) : s === "question" ? 1 : s === "deranger" ? 0.45 : 0, vac = 1 + 0.06 * Math.sin(T * 9) * Math.sin(T * 5.3), Lp: Lampe[] = [{ p: [tx, th + 1.15, tz + 0.1], c: "#FFB65E", i: (s === "mamie" ? 2.4 : 2.7) * vac * (1 + 0.5 * chaud), dd: 7.5 }];
    Lp.push({ p: [0.2, 4.1, 3.3], c: "#FFD6A0", i: mel(s === "mamie" ? 9 : 4.6, 11, chaud), dd: 11 }, { p: [3.1, 2.6, 1.7], c: "#FFB878", i: 2.4, dd: 5 });
    if (s === "dehors" || s === "assiettes") Lp.push({ p: [-0.7, FEN_MA + 0.7, -1.5], c: "#A9C0FF", i: 2.6, dd: 4.5 });
    if (s === "seule") Lp.push({ p: [-0.35, 2.05, 0.85], c: "#FFCB8E", i: 3.4, dd: 5 });
    if (s === "part") Lp.push({ p: [-0.7, FEN_MA + 0.7, -0.45], c: "#FFC98A", i: 3.0 * k01(T, e.statue - 0.7, e.statue), dd: 6 }, { p: [0.1, 2.5, 4.9], c: "#FFDCB4", i: 4.4, dd: 6 });
    if (s === "question") Lp.push({ p: [0.1, 2.7, -1.6], c: "#FFDDB4", i: 4.6, dd: 6 });
    if (s === "courant") Lp.push({ p: [3.9, 2.6, 5.0], c: "#A9C4FF", i: 5 * k01(T, e.ouvre, e.ouvre + 0.2), dd: 6 }, { p: [0.4, 2.6, 5.0], c: "#FFDCB4", i: 3.6, dd: 6 });
    if (s === "deranger") Lp.push({ p: [0.5, 2.6, 4.2], c: "#FFDCB4", i: 3.4, dd: 5.5 });
    return { ...IN, ciel: CIEL, hemi: [dehors ? "#8EA0E0" : "#C8B0B8", "#6A4A3C", mel(dehors ? 0.5 : 0.46, 0.7, chaud * 0.7)], envI: 0.24, soleil: dehors ? { dir: [0.4, 0.8, -0.7], c: "#B4C6FF", i: 0.8, ombre: 0.55, zone: 12 } : { dir: [0.3, 0.8, 0.6], c: "#FFD8B0", i: mel(0.35, 0.6, chaud), ombre: 0.5, zone: 11 }, appoint: ["#FFE0C4", mel(0.1, 0.15, chaud)], lampes: Lp };
  }
  if (ou === "rene") { const k = k01(T, e.or, e.or + 0.35); return { ...IN, ciel: CIEL, hemi: [k > 0.5 ? "#E8D0B8" : "#7C94D8", "#4A4048", mel(0.44, 0.66, k)], envI: 0.2, soleil: { dir: [-0.5, 0.7, 0.7], c: k > 0.5 ? "#FFE0B8" : "#A4B8F0", i: mel(0.55, 0.5, k), ombre: 0.5, zone: 10 }, appoint: ["#D8DCFF", 0.1], lampes: [{ p: [0.05, 3.0, 0.75], c: "#FFC470", i: 15 * k, dd: 9 }, { p: [2.2, 0.7, -1.0], c: "#FF8A4A", i: 1.8, dd: 4 }, { p: [0.9, 2.6, 2.8], c: k > 0.4 ? "#FFD8A8" : "#8CA8F0", i: 2.6 + 1.6 * k, dd: 5.5 }] }; }
  if (ou === "facade") return { ...NUIT, soleil: { ...NUIT.soleil, zone: 11 }, lampes: [[-1.75, 5.4], [1.75, 5.4], [-1.75, 2.1], [1.75, 2.1]].map(([x, y], i) => ({ p: [x + 0.5, y + 0.4, 0.1] as V3, c: OR, i: 3.4 * (1 - k01(T, e.clacs[i] - 0.1, e.clacs[i])) + 0.5, dd: 5 })).concat([{ p: [0, 3.2, 5.5], c: "#B8CAFF", i: 9, dd: 13 }]) };
  if (ou === "matin") return { ...Jo, ciel: { ...Jo.ciel, zen: "#5C86C8", mil: "#E8A8B0", hor: "#FFD9A8", sol: [-0.7, 0.22, -0.55], solC: "#FFC890", halo: 0.5, disque: 0, nuages: 0.6 }, hemi: ["#E4D4EE", "#B8A8C4", 0.72], envI: 0.4, soleil: { dir: [-0.75, 0.42, 0.45], c: "#FFC79A", i: 2.3, ombre: 0.78, zone: 15 }, appoint: ["#FFE6D4", 0.13] };
  if (ou === "place-jour") return { ...Jo, ciel: { ...Jo.ciel, zen: "#4E7CB8", mil: "#94B8DC", hor: "#F2DCC4", nuages: 0.62, sol: [-0.8, 0.3, 0.5], solC: "#FFD9A6" }, hemi: ["#BCD0F0", "#98A6C4", 0.62], envI: 0.36, soleil: { dir: [-0.8, 0.42, 0.62], c: "#FFDDB2", i: 2.35, ombre: 0.8, zone: 17 }, appoint: ["#FFF2E6", 0.12] };
  if (ou === "place-nuit") return { ...NUIT, soleil: { ...NUIT.soleil, dir: [-0.4, 0.7, 0.75], zone: 18 }, appoint: ["#FFE0C0", 0], lampes: [{ p: [0, 5.4, 3.4], c: "#FFCC8A", i: 26, dd: 18 }, { p: [4.0, 5, -5.5], c: OR, i: 20, dd: 15 }, { p: [-5.2, 4.6, -1.8], c: OR, i: 13, dd: 11 }, { p: [0.4, 9, 0.5], c: "#FFD8A4", i: 22, dd: 16 }, { p: [0.2, 3.4, 15.4], c: "#FFDCB4", i: 13, dd: 15 }] };
  if (ou === "haut") { const k = k01(T, e.onde, e.onde + 1.6); return { ...NUIT, hemi: ["#7C94E4", "#46528C", 0.62], soleil: { dir: [-0.5, 0.8, 0.45], c: "#A8BCFF", i: 1.0, ombre: 0.6, zone: 46 }, lampes: [0.12, 0.27, 0.41, 0.54, 0.65].map((q): Lampe => { const a = avenue(q), t0 = e.onde + 1.75 * q; return { p: [a.p[0], 4.2, a.p[1]], c: OR, i: 34 * k01(T, t0, t0 + 0.3), dd: 18 }; }).concat([{ p: [avenue(0.8).p[0] + 2, 17, avenue(0.8).p[1] + 7], c: mel(0, 1, k) > 0.5 ? "#FFD8A4" : "#C4D4FF", i: 60, dd: 22 }]) }; }
  // la rue
  const Lp: Lampe[] = [];
  const reverb = (x: number, z: number, i = 11) => Lp.push({ p: RV(x, z), c: OR, i, dd: 13 });
  if (s === "regle") { reverb(-4.6, 12); reverb(4.6, 25.6, 8); reverb(4.6, 1.2); Lp.push({ p: [-0.4, 3.6, 24.2], c: "#FFDCB0", i: 6, dd: 7 }); }
  if (s === "boum") { reverb(-3.6, 12, 14); reverb(4.6, 1.2, 15); Lp.push({ p: [2.6, 1.6, 7.6], c: "#A9C0FF", i: 10, dd: 13 }, { p: [-3, 5, -3], c: "#8CA8FF", i: 14, dd: 14 }); }
  if (s === "suit") { const n = tete("nino"); reverb(4.6, 1.2, 15); reverb(-4.6, 12, 14); Lp.push({ p: [n[0] - 0.9, n[1] + 0.8, n[2] + 1.7], c: "#FFD2A0", i: 3.6, dd: 6 }, { p: [4.2, 3, 9], c: "#A9C0FF", i: 10, dd: 12 }); }
  if (s === "maisons") { reverb(-4.6, -26.6, 16); reverb(4.6, -17, 18); Lp.push({ p: [1.6, 11.6, -16.5], c: "#C4D4FF", i: 34, dd: 20 }, { p: [-2, 8.6, -20.6], c: "#FFCF94", i: 22, dd: 14 }); }
  if (s === "rene" || s === "main") { const gp = s === "main" ? 0.32 : 1, t0 = s === "rene" ? e.mR : e.pose, k = k01(T, t0 + 0.15, t0 + 0.6); Lp.push({ p: [-FAC + 1.6, 2.3, RENE.z + 0.4], c: OR, i: 15 * k, dd: 10 }, { p: [-6.0, 7.4, RENE.z + 1.8], c: "#FFC880", i: (13 * k + 3) * gp, dd: 10 }, { p: [-2.0, 11.4, RENE.z + 3.6], c: "#C4D4FF", i: 26 * gp, dd: 17 }, { p: [-0.2, 2.9, RENE.z + 6.8], c: "#FFD2A0", i: 4.2, dd: 6 }); reverb(4.6, -17, 12); }
  if (s === "dame") { const k = k01(T, e.mD + 0.15, e.mD + 0.5); Lp.push({ p: [FAC - 1.4, 12.2, DAME.z + 0.4], c: OR, i: 15 * k + 1, dd: 9 }, { p: [2.6, 13.4, DAME.z + 4.4], c: "#C8D6FF", i: 32, dd: 16 }, { p: [4.8, 9.4, DAME.z + 2], c: "#FFCF98", i: 13, dd: 12 }); reverb(4.6, 1.2, 12); }
  if (s === "boulanger") { const k = k01(T, e.mB + 0.15, e.mB + 0.5); Lp.push({ p: [-FAC + 1.7, 2.2, BOUL.z], c: OR, i: 18 * k + 1, dd: 11 }, { p: [-1.8, 12.4, BOUL.z + 4], c: "#C8D6FF", i: 32, dd: 18 }, { p: [0.4, 2.8, BOUL.z + 7.0], c: "#FFD2A0", i: 4.5, dd: 6 }); reverb(-4.7, 12, 13); reverb(4.6, 1.2, 9); }
  if (s === "capte") { const n = tete("nino"); Lp.push({ p: [n[0] - 1.5, n[1] + 0.1, n[2] - 0.5], c: OR, i: 5.5, dd: 6 }, { p: [n[0] + 0.7, n[1] + 0.8, n[2] + 2.0], c: "#FFD6B0", i: 3.2, dd: 6 }, { p: [-FAC + 1.6, 2.2, BOUL.z], c: OR, i: 18, dd: 11 }); reverb(4.6, 1.2, 12); }
  if (s === "chez") { const n = tete("nino"); Lp.push({ p: [n[0] - 0.4, n[1] + 0.8, n[2] + 1.9], c: "#FFD2A4", i: 2.6, dd: 5.5 }, { p: [FAC - 1.6, 2.2, MAMIE.z + 0.4], c: OR, i: 9, dd: 9 }, { p: [1.0, 12.5, MAMIE.z + 6.5], c: "#C4D4FF", i: 44, dd: 20 }, { p: [5.4, 8.6, MAMIE.z + 3.4], c: "#FFCF98", i: 10, dd: 9 }); reverb(4.6, 25.6, 3); }
  if (s === "regarde") Lp.push({ p: [FAC - 1.5, 2.6, MAMIE.z + 1.4], c: "#FFBE68", i: 17, dd: 12 }, { p: [6.8, 6.6, MAMIE.z + 3.2], c: "#FFD6A0", i: 11, dd: 9 }, { p: [1.2, 10.6, MAMIE.z - 2.6], c: "#9AB8FF", i: 26, dd: 15 });
  // l'appoint grandit avec la distance du sujet : au plan « chez » le sujet est loin et Nino tout près, il lui brûlait le visage
  return { ...NUIT, ...(s === "chez" ? { appoint: ["#FFE0C4", 0.015] as [string, number] } : {}), lampes: Lp };
}
export const DEF: DefMonde<Donnees> = { lieu: (d, T) => LIEU[seg(d, T)], fixe: (ou) => fixe(ou), acteurs: gens, mobile, effets, lumiere, accroche: ["ELLE ME REGARDE"], jaune: [0], yAccroche: 0.122 };
