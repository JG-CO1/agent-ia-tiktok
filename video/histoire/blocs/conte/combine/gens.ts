/** « Règle n°26 » (combine) — les personnages : apparence, accessoires, poses de base (combiné à l'oreille), habitants de la rue. PUR. */
import { nuance } from "../atelier/decors";
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, borne, debout, k01, mel, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { mainDe, mixP, plante, respire, saisir, squelette } from "../physique/mouvement";
import { COULS, ECH, JAUNE } from "./histoire";
import { aOreille, bandeau, barbe, combine, sourcils, toile, type Sq } from "./objets";

const N = false as const;
/** Combiné de chaque acteur (repère + couleur), pour que le fil parte du bon endroit. */
export type Tel = { M: M4; c: string };
export const TEL = new WeakMap<ActeurM, Tel>();
export const cligne = (f: Face, T: number, g: number): Face => (f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
export const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), y: -0.012, ...o }, T, g, fort));

// ------------------------------------------------------------------ Styles
const PEAU = "#C08A5E", POIL = "#2B1D16";
export const BILAL: Style = { peau: "#C89468", poil: "#241914", coupe: "boucles", iris: "#4A2E1C", tenue: "veste", mhaut: "tissu", haut: "#D8302A", c2: "#A82020", bas: "#33507E", pied: "#F4F0E8", semelle: "#FFC21A", c3: "#2E9A8E", acc: ["sac"] };
/** À la maison : pull rouge ; la nuit : pyjama rouge. */
const BILAL_M: Style = { ...BILAL, tenue: "pull", mhaut: "laine", haut: "#D8302A", c2: "#F4E8D0", c3: "#F4E8D0", acc: [] };
const BILAL_N: Style = { ...BILAL, tenue: "pyjama", mhaut: "tissu", haut: "#D8443C", bas: "#D8443C", c2: "#FFE6C8", pied: "#F0A03A", acc: [] };
const PAPA: Style = { peau: PEAU, poil: POIL, coupe: "court", iris: "#4A2E1C", tenue: "chemise", mhaut: "tissu", haut: "#2F6FA8", c2: "#F2EAD8", bas: "#4A4048", pied: "#5A3A24" };
const TONTON: Style = { peau: PEAU, poil: POIL, coupe: "court", iris: "#4A2E1C", tenue: "manteau", mhaut: "tissu", haut: "#2F8A4E", c2: "#1F6638", c3: "#E8B84A", bas: "#4A4048", pied: "#5A3A24", acc: ["echarpe"] };
export const BOUL: Style = { peau: "#F0C09A", poil: "#A8602E", coupe: "court", tenue: "tablier", haut: "#E8E0D0", c2: "#FFFFFF", bas: "#4A5A7A", pied: "#3A2E2A", acc: ["toque"], carrure: 1.08 };
export const POTE: Style = { peau: "#8A5A3C", poil: "#1E1816", coupe: "degrade", tenue: "manteau", mhaut: "tissu", haut: "#E08A2A", c2: "#B8661A", c3: "#3A66B8", bas: "#33405A", pied: "#3A2A22", acc: ["echarpe"] };
export const FEMME: Style = { peau: "#F0C4A0", poil: "#B8482A", coupe: "carre", tenue: "manteau", mhaut: "tissu", haut: "#E8B62E", c2: "#C08E14", bas: "#5A3E5A", pied: "#7A2E3A" };
export const MARI: Style = { peau: "#E8B48C", poil: "#3A2A20", coupe: "meche", tenue: "manteau", mhaut: "tissu", haut: "#4A62A8", c2: "#33488A", bas: "#3A3A48", pied: "#2A2426" };
export const FACTEUR: Style = { peau: "#D8A47A", poil: "#4A3020", coupe: "court", tenue: "veste", mhaut: "tissu", haut: "#2E62B8", c2: "#FFC21A", c3: "#2E4E9A", bas: "#2A3A66", pied: "#2A2426", acc: ["casquette"] };
export const MAMIE: Style = { peau: "#F2CBA8", poil: "#E4E0DA", coupe: "chignon", tenue: "robe", haut: "#A858A0", c2: "#F2E2F0", c3: "#E8413A", bas: "#A858A0", pied: "#7A3A5A" };
const INFIRMIERE: Style = { peau: "#7A4E36", poil: "#1E1614", coupe: "chignon", tenue: "blouse", haut: "#A8DCE8", c2: "#FFFFFF", c3: "#FFFFFF", bas: "#FFFFFF", pied: "#FFFFFF" };
const HAB: Style[] = [
  { peau: "#5E3C2A", poil: "#16121A", coupe: "tresses", tenue: "manteau", mhaut: "tissu", haut: "#D8527A", c2: "#A8345A", c3: "#F2EAD8", bas: "#2E3446", pied: "#4A3222" },
  { peau: "#EDC29E", poil: "#C8C2B6", coupe: "tonsure", tenue: "manteau", mhaut: "tissu", haut: "#7A5A3E", c2: "#5E4430", c3: "#3A8A7A", bas: "#3A3A44", pied: "#2A2426", acc: ["echarpe"] },
  { peau: "#C68E66", poil: "#2A1E1A", coupe: "long", tenue: "manteau", mhaut: "tissu", haut: "#3E9A9A", c2: "#2A7272", bas: "#4A3A5A", pied: "#E8E4DA" },
  { peau: "#F2CBA8", poil: "#D8A050", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#8A5AC0", c2: "#F2E2F0", bas: "#33405A", pied: "#F2EEE6" },
  { peau: "#8A5A3C", poil: "#1A1416", coupe: "chauve", tenue: "costume", haut: "#2E3A5A", bas: "#2E3A5A", pied: "#1E1A1A", c3: "#C8303C", acc: ["cravate"] },
  { peau: "#E8B48C", poil: "#6A3A1E", coupe: "meche", tenue: "pull", mhaut: "laine", haut: "#5E9A3A", c3: "#F2E2CC", bas: "#3E4656", pied: "#5A3E2A" },
  { peau: "#B87C54", poil: "#2A1C16", coupe: "carre", tenue: "manteau", mhaut: "tissu", haut: "#D86A3C", c2: "#A84A22", bas: "#2E3A4E", pied: "#EDE6DA" },
  { peau: "#F0C8A8", poil: "#3A2A22", coupe: "court", tenue: "manteau", mhaut: "tissu", haut: "#C83A3A", c2: "#8E2424", c3: "#F4F0E6", bas: "#33384E", pied: "#2A2426", acc: ["bonnet"] },
];
const HE = [0.95, 1.02, 0.94, 0.92, 1.04, 0.98, 0.95, 1.0];

// ------------------------------------------------------------------ Détails
/** Doudoune : boudins cousus. */
function doudoune(L: ListeO, sq: Sq, c: string): void {
  for (let i = 0; i < 5; i++) bx(L, [0, 0.12 + i * 0.19, 0], [1.0, 0.155, 0.6], i % 2 ? c : nuance(c, 1.08), "tissu", undefined, sq.torse, undefined, N);
  for (const b of [sq.brasG, sq.brasD]) for (let i = 0; i < 2; i++) bx(L, [0, -0.02 - i * 0.2, 0], [0.47, 0.16, 0.49], i ? c : nuance(c, 1.08), "tissu", undefined, b, undefined, N); for (const b of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.13, 0], [0.45, 0.2, 0.46], c, "tissu", undefined, b, undefined, N);
  bx(L, [0, 0.52, 0.306], [0.05, 0.92, 0.02], "#F4E8D0", "metal", undefined, sq.torse, undefined, N); bx(L, [0, 0.99, 0.03], [0.62, 0.14, 0.6], nuance(c, 0.82), "tissu", undefined, sq.torse, undefined, N);
}
/** Grosse chemise à carreaux. */
function carreaux(L: ListeO, sq: Sq): void {
  const a = "#1C4A78", b = "#F2D89A"; for (const [x, k, l] of [[-0.32, a, 0.09], [-0.13, b, 0.03], [0.13, b, 0.03], [0.32, a, 0.09]] as Array<[number, string, number]>) for (const z of [-1, 1]) bx(L, [x, 0.5, z * 0.264], [l, 0.98, 0.012], k, "tissu", undefined, sq.torse, undefined, N);
  for (const [y, k, l] of [[0.16, a, 0.09], [0.34, b, 0.03], [0.52, a, 0.09], [0.7, b, 0.03], [0.86, a, 0.08]] as Array<[number, string, number]>) bx(L, [0, y, 0], [0.953, l, 0.544], k, "tissu", undefined, sq.torse, undefined, N);
  for (const m of [sq.brasG, sq.brasD]) { bx(L, [0, -0.06, 0], [0.432, 0.08, 0.452], a, "tissu", undefined, m, undefined, N); bx(L, [0, -0.24, 0], [0.43, 0.03, 0.45], b, "tissu", undefined, m, undefined, N); } for (const m of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.1, 0], [0.412, 0.08, 0.422], a, "tissu", undefined, m, undefined, N);
}
const froncement = (f: Face): number => (f.sourcils === "colere" ? 0.3 : f.sourcils === "triste" || f.sourcils === "inquiet" ? -0.3 : f.sourcils === "haut" ? -0.08 : f.sourcils === "doux" ? -0.12 : 0.04);

export type OFrere = Partial<ActeurM> & { rx?: number; /** « oreille » : collé par le bandeau ; « main » : tenu à la main ; repère : ailleurs ; null : raccroché */ tel?: "oreille" | "main" | M4 | null; barbe?: number; creux?: boolean; plante?: number; toile?: boolean; jeune?: boolean; bain?: boolean; g?: number; sansManteau?: boolean };
/** Papa (combiné à l'oreille GAUCHE) ou tonton (oreille DROITE : le miroir de son frère). */
export function frere(id: "papa" | "tonton", p: V3, ry: number, pose0: Pose, face0: Face, T: number, o: OFrere = {}): ActeurM {
  const { tel = "oreille", barbe: bl = id === "papa" ? 1 : 0.62, creux, plante: pl = id === "papa" ? 1 : 0, toile: tw = id === "papa", jeune, bain, g = id === "papa" ? 0.2 : 0.6, sansManteau, plus, rx, ...r } = o, cote: 1 | -1 = id === "papa" ? 1 : -1, ech = ECH[id], face = cligne(face0, T, g);
  const st: Style = id === "papa" ? (bain ? { ...PAPA, tenue: "boxe", haut: "#2F9A8E", bas: "#2F9A8E", c2: "#FFE27A", pied: PEAU, semelle: PEAU } : PAPA) : sansManteau ? { ...TONTON, tenue: "pull", mhaut: "laine", c2: "#F2EAD8", c3: "#F2EAD8", acc: [] } : TONTON;
  let pose = pose0, M: M4 | null = null; const tete = (q: Pose) => squelette(p, ry, q, ech, rx ?? 0).tete;
  if (tel === "oreille") M = aOreille(tete(pose), cote); else if (tel === "main") { M = aOreille(tete(pose), cote); const c = pt(M, [0, -0.02, -0.22]); pose = saisir(p, ry, ech, pose, cote > 0 ? { g: c } : { d: c }, 1, rx ?? 0); } else if (tel) M = tel;
  const a = acteur(id, p, ry, ech, pose, st, face, { ...r, rx, plus: (L, sq, t) => {
    const c = jeune ? POIL : "#33241C"; if (bl > 0) barbe(L, sq.tete, c, bl, creux); sourcils(L, sq.tete, POIL, froncement(face), face.sourcils === "haut" ? 0.65 : 0.6); if (id === "papa" && !bain) carreaux(L, sq);
    if (!jeune) for (const s of [-1, 1]) bx(L, [s * 0.446, 0.6, -0.02], [0.03, 0.2, 0.3], "#8E8278", "mat", undefined, sq.tete, undefined, N); // tempes grises
    if (M) { combine(L, M, JAUNE, pl, t); if (tel === "oreille") bandeau(L, sq.tete, cote); if (tw && tel === "oreille") toile(L, pt(M, [0, -0.4, 0.02]), pt(sq.torse, [cote * 0.8, 0.98, 0.22]), pt(sq.torse, [cote * 0.46, 1.01, 0.26]), t); }
    plus?.(L, sq, t);
  } });
  if (M) TEL.set(a, { M, c: JAUNE }); return a;
}
export type OBilal = Partial<ActeurM> & { rx?: number; ou?: "rue" | "maison" | "nuit"; tel?: M4; c?: string; g?: number };
export function bilal(p: V3, ry: number, pose: Pose, face: Face, T: number, o: OBilal = {}): ActeurM {
  const { ou = "rue", tel, c = JAUNE, plus, g = 0.75, ...r } = o, st = ou === "rue" ? BILAL : ou === "maison" ? BILAL_M : BILAL_N;
  const a = acteur("bilal", p, ry, ECH.bilal, pose, st, cligne(face, T, g), { ...r, plus: (L, sq, t) => { if (ou === "rue") doudoune(L, sq, BILAL.haut); if (ou === "nuit") for (let i = 0; i < 6; i++) sp(L, [-0.3 + 0.3 * (i % 3), 0.28 + 0.34 * Math.floor(i / 3), 0.272], [0.1, 0.1, 0.02], "#FFC21A", "mat", undefined, sq.torse); if (tel) combine(L, tel, c); plus?.(L, sq, t); } });
  if (tel) TEL.set(a, { M: tel, c }); return a;
}
/** Quelqu'un d'autre, avec ou sans combiné tenu à l'oreille (`cote`). */
export function autre(id: string, st: Style, ech: number, p: V3, ry: number, pose0: Pose, face: Face, T: number, o: Partial<ActeurM> & { tel?: { c: string; cote?: 1 | -1; M?: M4; k?: number }; g?: number } = {}): ActeurM {
  const { tel, plus, g = 0.4, ...r } = o; let pose = pose0, M: M4 | undefined; if (tel) { M = tel.M; if (!M) { const c = tel.cote ?? -1; M = aOreille(squelette(p, ry, pose, ech).tete, c); const q = pt(M, [0, -0.02, -0.2]); pose = saisir(p, ry, ech, pose, c > 0 ? { g: q } : { d: q }); } }
  const a = acteur(id, p, ry, ech, pose, st, cligne(face, T, g), { ...r, plus: (L, sq, t) => { if (M) combine(L, M, tel!.c); plus?.(L, sq, t); } }); if (M) TEL.set(a, { M, c: tel!.c }); return a;
}
export const infirmiere = (p: V3, ry: number, T: number): ActeurM => autre("infirmiere", INFIRMIERE, 0.96, p, ry, deb(p, ry, 0.96, T, 1.1, { tete: [0.35, 0.05, 0.08], bg: [-0.75, -0.3, -1.55], bd: [-0.75, -0.3, -1.6] }), F("joie", "doux", "sourire", [0, 0], ["joues"]), T, { figurant: true });
/** Le nouveau-né dans les bras : lange jaune, petit bonnet rouge ; il agite une main. */
export function bebe(L: ListeO, M: M4, T: number): void {
  // la tête est du côté des x négatifs (sur le bras gauche de papa) : on retourne les positions, jamais le repère (un repère en miroir se dessine tout noir)
  const B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "laine", r?: V3) => bx(L, [-p[0], p[1], p[2]], s, c, k, r && [r[0], -r[1], -r[2]], M, undefined, N); sp(L, [0.1, 0, 0], [0.92, 0.42, 0.44], "#F8E2A0", "laine", undefined, M); B([0.02, 0.02, 0.04], [0.5, 0.36, 0.38], "#F8E2A0"); B([-0.1, 0.03, 0.2], [0.08, 0.3, 0.09], "#F0C860", "laine", [0, 0, 0.5]);
  B([0.4, 0.07, 0.03], [0.3, 0.3, 0.3], "#C89468", "peau"); B([0.545, 0.1, 0.0], [0.09, 0.34, 0.34], "#D8302A"); sp(L, [-0.64, 0.12, 0], [0.13, 0.13, 0.13], "#FFFFFF", "laine", undefined, M);
  for (const s of [-1, 1]) B([0.42, 0.075 + s * 0.07, 0.186], [0.02, 0.07, 0.01], "#2A1A14", "mat"); sp(L, [-0.32, 0.075, 0.19], [0.045 + 0.02 * Math.sin(T * 6), 0.09, 0.02], "#8A2E2A", "mat", undefined, M); B([0.2, 0.26 + 0.03 * Math.sin(T * 7), 0.18], [0.09, 0.2, 0.09], "#C89468", "peau", [0.3, 0, 0.35 * Math.sin(T * 7)]);
}

// ------------------------------------------------------------------ Habitants
export type Hab = { i: number; p: V3; ry: number; /** instant où son fil saute */ quand?: number; /** ce qu'il regarde alors */ vers?: V3; geste?: "leve" | "rit" | "serre" };
/** Habitant au téléphone : il bavarde, hoche la tête ; au moment fort, le combiné descend, il se tourne vers l'autre et le reconnaît. */
export function habitant(h: Hab, T: number): ActeurM {
  const { i, p, ry } = h, e = HE[i % 8], g = i * 1.7, w = Math.sin(T * 1.6 + g), b = Math.sin(T * 2.9 + g), cote: 1 | -1 = i % 2 ? 1 : -1, r = h.quand === undefined ? 0 : k01(T, h.quand, h.quand + 0.4);
  const libre = cote > 0 ? "bd" : "bg", base = deb(p, ry, e, T, g, { torse: 0.02, tete: [0.12 * w, 0.03 + 0.05 * b, 0.05 * w], [libre]: [-0.75 + 0.25 * b, 0.12, -1.1 + 0.2 * w] }); let pose = base, M: M4;
  const T0 = squelette(p, ry, pose, e), M0 = aOreille(T0.tete, cote);
  if (r > 0) {
    const v = h.vers ?? [p[0], 1.8, p[2] + 3], a0 = Math.atan2(v[0] - p[0], v[2] - p[2]) - ry, a = borne(Math.atan2(Math.sin(a0), Math.cos(a0)), -1, 1), t: V3 = [a, borne(-(v[1] - 2.2 * e) * 0.12, -0.5, 0.3), 0.05 * w], y = 0.1 * Math.abs(Math.sin(T * 6 + g));
    const q = deb(p, ry, e, T, g, h.geste === "leve" ? { tete: t, torse: -0.1, bg: [-2.6 + y, 0.3, -0.4], bd: [-2.6 - y, 0.3, -0.4] } : h.geste === "serre" ? { tete: t, torse: 0.05, bg: [-1.35 + y, 0.45, -0.35], bd: [-1.35 - y, 0.45, -0.35] } : { tete: t, torse: 0, bg: [-0.4, 0.2, -0.6], bd: [-0.4, 0.2, -0.6] }); pose = mixP(base, q, r);
  }
  M = r < 0.02 ? M0 : tr(mainDe(squelette(p, ry, pose, e), cote > 0 ? "g" : "d"), [0, 0, 0.12], [1.4, 0, 0]);
  if (r < 0.02) { const c = pt(M0, [0, -0.02, -0.2]); pose = saisir(p, ry, e, pose, cote > 0 ? { g: c } : { d: c }); }
  const f = r > 0.4 ? F(h.geste === "leve" ? "grand" : "joie", "haut", h.geste === "leve" ? "o" : "rire", [0, 0], ["joues"]) : F(i % 3 === 1 ? "bas" : "normal", i % 2 ? "doux" : "plat", (Math.floor(T * 2.3 + g) % 3) ? "doux" : "o", [0.3 * w, 0]);
  return autre(`hab${i}`, HAB[i % 8], e, p, ry, pose, f, T, { figurant: true, g: i * 0.13, tel: { c: COULS[i % 8], M }, etat: { recule: r > 0 } });
}
/** Combiné qui passe de l'oreille à un point donné : mélange de repères, la main suit. */
export const mainSur = (M: M4): V3 => pt(M, [0, -0.02, -0.22]);
export { F, PI, mel, cy };
