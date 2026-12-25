/** « Règle n°34 » (regle-attendre) — les gens : Malo (qui raconte), Lucie, le monsieur sous l'horloge, l'homme seul, leur père au balcon, la ville du soir. Chaque geste part d'un mot ; le bronze alourdit tout, sauf les yeux. PUR. */
import { acteur, F, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { debout, mixM, tr, type Pose } from "../fleurs/poses";
import { assisSur, mixP, plante, regarde, respire, saisir, suit } from "../physique/mouvement";
import { BANC, BV, E, EL, EM, EV, H, HB, HORL, J_LUCIE, J_LUCIE2, J_PASSE, J_PASSE2, J_VILLE, MINI, PAN, PERE, PI, SEUL, VILLE, XL, XLV, XM0, XM1, XV, XVP, ZA, alea, borne, bronze, fen, k01, lisse, mel, parle, part, surBV, t, type Donnees, type Temps, type V3 } from "./histoire";
import { bouquet, bronzer, coule, doigts, enBronze, gateau, gobelet, gousset, journal, lampe, lanterne, pliee, signesLucie, thermos } from "./objets";
import { CHAISES } from "./lieux";

// ------------------------------------------------------------------ Styles
const PEAU_M = "#F4C9A0";
const MALO: Style = { peau: PEAU_M, poil: "#F2C24E", coupe: "petard", iris: "#3F7FB8", tenue: "veste", haut: "#97263E", bas: "#3E5078", pied: "#F4F0E6", c2: "#FFE9C4", semelle: "#C8283C", mhaut: "tissu" };
const LUCIE: Style = { peau: "#F6D0AA", poil: "#F6CC62", coupe: "couettes", iris: "#3F7FB8", tenue: "pyjama", haut: "#5C7FE0", bas: "#5C7FE0", pied: "#FFC926", c2: "#FFFFFF", c3: "#F0506A", semelle: "#D8901A" };
const MONSIEUR: Style = { peau: "#EDBE96", poil: "#EDEAE4", coupe: "couronne", iris: "#4A6A8A", tenue: "costume", haut: "#6A7A4A", bas: "#5A4A3E", pied: "#4A2E20", c2: "#C8A24A", c3: "#6A4A32", acc: ["chapeau", "noeud"] };
const HOMME: Style = { peau: "#E8B48C", poil: "#5A3A24", coupe: "meche", iris: "#3E8A5A", tenue: "veste", haut: "#2F8F7E", bas: "#4A4A5E", pied: "#6A3E22", c2: "#FFF3D8", mhaut: "tissu" };
const PAPA: Style = { peau: "#F0C49A", poil: "#D8A640", coupe: "court", iris: "#3F7FB8", tenue: "pull", haut: "#7FA08A", bas: "#4A4A5E", pied: "#5A3A2A", c2: "#FFE9C4" };
type O = Partial<ActeurM> & { rx?: number; plieD?: number; plieG?: number; lev?: number[]; sansFeuilles?: boolean };
const kDoigt = (b: Temps, T: number, c: "D" | "G"): number[] => (c === "D" ? b.dD : b.dG).map((a, i) => k01(T, a, a + 0.09) * (1 - k01(T, (c === "D" ? b.fD : b.fG)[i], (c === "D" ? b.fD : b.fG)[i] + 0.05)));
function malo(d: Donnees, T: number, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { plus, plieD = 0.25, plieG = 0.25, lev, sansFeuilles, ...r } = o, b = bronze(d, T);
  return acteur("malo", p, ry, EM, pose, MALO, { ...face, traits: [...(face.traits ?? []), "taches"] }, { ...r, plus: (L, sq, Q) => { doigts(L, sq, "d", kDoigt(b, T, "D"), plieD, PEAU_M, lev); doigts(L, sq, "g", kDoigt(b, T, "G"), plieG, PEAU_M); bronzer(L, sq, b, T, { feuilles: !sansFeuilles }); plus?.(L, sq, Q); } });
}
const lucie = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { plus, plieD: _a, plieG: _b, lev: _c, sansFeuilles: _d, ...r } = o; return acteur("lucie", p, ry, EL, pose, LUCIE, { ...face, traits: [...(face.traits ?? []), "joues"] }, { ...r, plus: (L, sq, T) => { signesLucie(L, sq); plus?.(L, sq, T); } }); };
/** Le monsieur : de bronze (`br`) ou de chair. `lu` = lueur au cœur. */
const monsieur = (p: V3, ry: number, pose: Pose, face: Face, br: boolean, o: O = {}): ActeurM => {
  const { plus, plieD: _a, plieG: _b, lev: _c, sansFeuilles: _d, ...r } = o, st: Style = br ? { ...MONSIEUR, peau: "#AC7E48", poil: "#725430", iris: "#3A2412" } : MONSIEUR;
  const a: ActeurM = acteur("monsieur", p, ry, EV, pose, st, { ...face, traits: ["moustache"] }, { ...r }); a.plus = (L, sq, T) => { if (br) enBronze(L, { ...a, plus: undefined }, T); plus?.(L, sq, T); }; return a;
};
const deb = (p: V3, ry: number, ech: number, T: number, g = 0, o: Partial<Pose> = {}): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g));
const LV = (d: Donnees, T: number, q: "malo" | "lucie") => { const v = parle(d, T, q); return { ouv: v, parle: v > 0 }; };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Le coin de la rue, vu du banc (hors champ, vers la droite de l'image). */
const COIN: V3 = [6.5, 1.5, 7.5];
const ASSIS = { posture: "assis" as const, etat: { touche: ["banc", "dossier", "lucie", "malo", "monsieur"], saisit: ["banc", "dossier"] } };

// ------------------------------------------------------------------ Sur LE banc
type Pm = { tete?: [number, number, number]; torse?: number; roulis?: number; g?: V3; d?: V3; kg?: number; kd?: number; x?: number; leve?: number };
/** Mains au repos sur les cuisses (x relatif au corps). */
const GEN = (x: number, c: 1 | -1, e: number): V3 => [x + c * 0.36 * e, HB + (e < 0.7 ? 0.34 : 0.27) * e + 0.08, ZA + 0.5 * e];
function poseMalo(d: Donnees, T: number, q: Pm = {}): { p: V3; pose: Pose } {
  const x = q.x ?? XM0, p: V3 = [x, 0, ZA], raide = part(d, T, "torse"), b = assisSur(T, HB, EM, 0);
  let pose: Pose = { ...b, torse: mel(b.torse ?? 0, 0.04, raide) + (q.torse ?? 0), roulis: q.roulis ?? 0, tete: q.tete ?? [0, 0, 0] };
  if (q.leve) { const k = q.leve; pose = { ...pose, jd: [pose.jd[0] - 0.62 * k, pose.jd[1], (pose.jd[2] ?? 0) - 0.5 * k], pd: 0.12 * k }; }
  pose = saisir(p, 0, EM, pose, { g: GEN(x, 1, EM), d: GEN(x, -1, EM) });
  if (q.g) pose = saisir(p, 0, EM, pose, { g: q.g }, q.kg ?? 1); if (q.d) pose = saisir(p, 0, EM, pose, { d: q.d }, q.kd ?? 1);
  return { p, pose };
}
/** Lucie assise : ses jambes se balancent toujours. */
function poseLucie(T: number, q: Pm & { bal?: number; ry?: number; pl?: V3 } = {}): { p: V3; ry: number; pose: Pose } {
  const x = q.x ?? XL, p: V3 = q.pl ?? [x, 0, ZA], ry = q.ry ?? 0, b = assisSur(T, HB, EL, 1), s = (q.bal ?? 1) * 0.42 * Math.sin(T * 4.6), s2 = (q.bal ?? 1) * 0.42 * Math.sin(T * 4.6 + PI);
  let pose: Pose = { ...b, torse: (b.torse ?? 0) + (q.torse ?? 0), roulis: q.roulis ?? 0, tete: q.tete ?? [0, 0, 0], jg: [b.jg[0], 0.04, (b.jg[2] ?? 0) - 0.12 - s], jd: [b.jd[0], 0.04, (b.jd[2] ?? 0) - 0.12 - s2] };
  const w = (v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
  pose = saisir(p, ry, EL, pose, { g: q.g ?? w([0.2, HB + 0.32, 0.36]), d: q.d ?? w([-0.2, HB + 0.32, 0.36]) }, 1);
  return { p, ry, pose };
}
/** De debout à assis, en sautant sur le banc : `k` 0..1. */
function saute(T: number, k: number, de: V3, ry0: number, a: { p: V3; ry: number; pose: Pose }): { p: V3; ry: number; pose: Pose } {
  const q = lisse(k), p: V3 = [mel(de[0], a.p[0], q), 0.16 * Math.sin(PI * borne(k)), mel(de[2], a.p[2], q)];
  return { p, ry: mel(ry0, a.ry, q), pose: mixP({ ...debout(T, 1), bg: [-0.5, 0.5, -0.8], bd: [-0.5, 0.5, -0.8], pg: 0, pd: 0 }, a.pose, q) };
}
/** Le monsieur assis sous l'horloge : montre à gousset au creux de la main ; `tour` = ses yeux. */
function vieux(T: number, br: boolean, face: Face, o: { x?: number; pen?: number; tete?: [number, number, number]; s?: number; vif?: number; roulis?: number } = {}): ActeurM {
  const p = surBV(o.x ?? XV, -0.1), ry = BV.ry, b = assisSur(br ? 0 : T, HB, EV, 2), w = (x: number, y: number, z: number): V3 => { const q = surBV((o.x ?? XV) + x, z - 0.1); return [q[0], y, q[2]]; };
  const pose = saisir(p, ry, EV, { ...b, torse: 0.05 + (o.pen ?? 0), roulis: o.roulis ?? 0, tete: o.tete ?? [0.05, 0.1, 0] }, { d: w(-0.24, 1.12, 0.62), g: w(0.42, 0.82, 0.52) });
  return monsieur(p, ry, pose, face, br, { posture: "assis", etat: { touche: ["banc", "dossier", "lucie"], saisit: ["banc"] }, plus: (L, sq) => gousset(L, tr(paume(sq as never, "d", [0.0, -0.06, 0.16]), [0, 0, 0], [-0.75, 0, 0], 1.15), o.s ?? 0.9, o.vif ?? 0) });
}

// ------------------------------------------------------------------ La ville : passants, voisins, leur père
const HAB: Style[] = [
  { peau: "#8A5A3C", poil: "#1E1614", coupe: "chignon", tenue: "manteau", haut: "#C83A6A", bas: "#4A3A5A", pied: "#5A2A4A", c2: "#F8C8DC", c3: "#5A2A5A", mhaut: "laine" },
  { peau: "#E8B48C", poil: "#6A4A30", coupe: "court", tenue: "chemise", haut: "#F0803A", bas: "#3A4A6A", pied: "#4A2E20", c2: "#FFE0C0", c3: "#8E2238" },
  { peau: "#F2C49C", poil: "#C8452F", coupe: "carre", tenue: "pull", haut: "#54B8A4", bas: "#3E4A6A", pied: "#FFFFFF", c2: "#CFF0E8" },
  { peau: "#6E4630", poil: "#1A1210", coupe: "afro", tenue: "hoodie", haut: "#F7C531", bas: "#2E3A4A", pied: "#F2EEE6", c2: "#FFF3C8" },
  { peau: "#E0A880", poil: "#B8B4AC", coupe: "chignon", tenue: "pull", haut: "#8A5AC8", bas: "#5A4A5A", pied: "#4A2A3A", c2: "#E8D8F8", acc: ["lunettes"] },
  { peau: "#C98F63", poil: "#17151C", coupe: "degrade", tenue: "tshirt", haut: "#4F8AD8", bas: "#5A4A3A", pied: "#FF9A4A", c2: "#CFE8FF", bras: true },
];
const FIG = { figurant: true } as const;
const deux = (d: Donnees, T: number, j: "a" | "b"): ActeurM[] => [0, 1].map((k) => { const J = (j === "a" ? J_PASSE : J_PASSE2)(d), m = suit(J, T, 1, undefined, { amp: 0.8 }), s = j === "a" ? 1 : -1; return acteur(`pa${j}${k}`, [m.p[0] - (k ? 1.4 * s : 0), 0, m.p[2] + (k ? -0.1 : 0.1)], m.ry, 0.96, m.pose, HAB[(j === "a" ? 0 : 2) + k], F("normal", "doux", "sourire"), { ...FIG, etat: { fond: true, glisse: true } }); });
/** Leur père, au balcon d'en face : il les regarde, une main sur la rambarde ; à la fête, il lève sa tasse. */
function papa(d: Donnees, T: number): ActeurM {
  const fete = H.seg(d, T) === "question" || H.seg(d, T) === "soir", s = Math.sin(T * 5), b = deb(PERE, 0.2, 1, T, 5, { torse: 0.12, tete: [0.05, 0.3, 0.05] });
  return acteur("pere", PERE, 0.2, 1, saisir(PERE, 0.2, 1, b, fete ? { g: [PERE[0] + 0.75 + 0.1 * s, PERE[1] + 2.3, PERE[2] + 0.4], d: [PERE[0] - 0.4, PERE[1] + 1.12, PERE[2] + 0.44] } : { g: [PERE[0] + 0.5, PERE[1] + 1.12, PERE[2] + 0.44], d: [PERE[0] - 0.4, PERE[1] + 1.12, PERE[2] + 0.44] }), PAPA, F("normal", "doux", fete ? "rire" : "doux"), { ...FIG, etat: { fond: true, saisit: ["balcon"], touche: ["balcon", "maison"] } });
}
/** La ville qui descend, chacun avec sa chaise, son thermos ou sa lanterne. */
const descend = (d: Donnees, T: number, ids = VILLE.map((_, i) => i)): ActeurM[] => ids.map((k) => { const m = suit(J_VILLE(k)(d), T, 0.97, undefined, { amp: 0.75 }), arr = !m.enMarche && T > J_VILLE(k)(d).t1; return acteur(`v${k}`, m.p, m.ry, 0.94 + 0.03 * (k % 3), arr ? deb(m.p, m.ry, 0.97, T, k) : m.pose, HAB[k % 6], F(k % 2 ? "joie" : "normal", "haut", k % 2 ? "rire" : "sourire"), { ...FIG, etat: { fond: true, glisse: true }, plus: (L, sq) => { const D = paume(sq as never, "d"), G = paume(sq as never, "g"); if (k % 3 === 0) pliee(L, D, ["#E0506A", "#2F8F7E"][k % 2]); else if (k % 3 === 1) thermos(L, tr(D, [0, -0.12, 0.06])); else { const e = D.elements; lanterne(L, tr(null, [e[12], e[13] - 0.1, e[14]])); } if (k % 2) gobelet(L, tr(G, [0, -0.02, 0.12])); } }); });
/** Quelqu'un d'assis sur la chaise pliante `i`. */
function assisSurChaise(T: number, i: number, st: Style, face: Face, cible: V3, o: { ech?: number; g?: V3; d?: V3; plus?: ActeurM["plus"]; k?: number } = {}): ActeurM {
  const c = CHAISES[i], e = o.ech ?? 0.97, p: V3 = [c.p[0] - Math.sin(c.ry) * 0.06, 0, c.p[2] - Math.cos(c.ry) * 0.06], w = (v: V3): V3 => [p[0] + v[0] * Math.cos(c.ry) + v[2] * Math.sin(c.ry), v[1], p[2] - v[0] * Math.sin(c.ry) + v[2] * Math.cos(c.ry)];
  const pose = saisir(p, c.ry, e, { ...assisSur(T, HB, e, i), tete: regarde(p, c.ry, e, cible, o.k ?? 0.9) }, { g: w(o.g ?? [0.28, 0.82, 0.5]), d: w(o.d ?? [-0.28, 0.82, 0.5]) });
  return acteur(`ch${i}`, p, c.ry, e, pose, st, face, { ...FIG, posture: "assis", etat: { fond: true, touche: ["chaise pliante", "dossier"], saisit: ["chaise pliante"] }, plus: o.plus });
}
const veillee = (T: number, ids: number[]): ActeurM[] => ids.map((i) => {
  const s = 0.5 - 0.5 * Math.cos(T * 1.9 + i);
  if (i === 0) return assisSurChaise(T, 0, HAB[4], F("bas", "haut", "rire"), [6.5, 1.8, 0.9], { ech: 0.92, k: 0.45, g: [0.42, 1.12, 0.66], d: [-0.42, 1.12, 0.66], plus: (L, sq) => { const a = paume(sq as never, "g").elements, b = paume(sq as never, "d").elements; journal(L, tr(null, [(a[12] + b[12]) / 2, (a[13] + b[13]) / 2 + 0.18, (a[14] + b[14]) / 2], [-0.45, CHAISES[0].ry, 0], 0.92, "YXZ")); } });
  if (i === 1) return assisSurChaise(T, 1, HAB[1], F("joie", "haut", "sourire"), [6.5, 2.4, 0.9], { g: [0.3, 0.95 + 0.25 * s, 0.62], d: [-0.3, 0.9, 0.6], plus: (L, sq) => { gobelet(L, tr(paume(sq as never, "g"), [0, -0.02, 0.12])); thermos(L, tr(paume(sq as never, "d"), [0, 0.02, 0.14])); } });
  if (i === 2) return assisSurChaise(T, 2, HAB[3], F("normal", "haut", "sourire"), [9.0, 2.4, -1.8], { ech: 0.9 });
  if (i === 3) return assisSurChaise(T, 3, HAB[5], F("joie", "haut", "rire"), [7, 2.3, -4.7], { g: [0.3, 1.0 + 0.2 * s, 0.6], plus: (L, sq) => gobelet(L, tr(paume(sq as never, "g"), [0, -0.02, 0.12])) });
  if (i === 4) return assisSurChaise(T, 4, HAB[0], F("normal", "doux", "rire"), [7, 2.3, -4.7], {});
  return assisSurChaise(T, i, HAB[(i + 2) % 6], F("joie", "haut", "rire"), [0, 1.4, 0.8], { ech: 0.92 });
});

// ------------------------------------------------------------------ Le jeu
/** Regard de Malo de bronze : seuls les yeux vont vers `x` (−1 = Lucie, +1 = le coin). */
const yx = (T: number, pts: Array<[number, number, number]>): [number, number] => { let r: [number, number] = [pts[0][1], pts[0][2]]; for (const [a, x, y] of pts) { const k = k01(T, a, a + 0.16); r = [mel(r[0], x, k), mel(r[1], y, k)]; } return r; };
const gate = (d: Donnees, T: number, moitie: -1 | 0 | 1): O["plus"] => (L, sq) => gateau(L, tr(paume(sq as never, moitie > 0 ? "d" : "g", [0, 0.0, 0.18]), [0, 0, 0], [1.1, 0, 0]), moitie, moitie === 0);

function pose200(d: Donnees, T: number): ActeurM[] {
  if (T < 201.5) { const m = poseMalo(d, T, { tete: [0.06, -0.02, -0.05], g: [0.6, 1.46, 1.14], d: [-0.6, 1.46, 1.14] }); return [malo(d, T, m.p, 0, m.pose, F("grand", "inquiet", "pince", [0.6, -0.2]), { ...ASSIS, sansFeuilles: true })]; }
  const l = poseLucie(0.2, { pl: surBV(-0.46, -0.04), ry: BV.ry + 0.12, tete: [0.42, -0.2, -0.1], torse: -0.02 });
  return [vieux(0, true, F("grand", "haut", "doux", [-1, 0.2]), { x: 0.72, tete: [-0.12, 0.08, 0.06], s: 0.4, vif: 1 }), lucie(l.p, l.ry, l.pose, F("grand", "haut", "rire", [0.6, -0.2]), { ...ASSIS, ouv: 1 })];
}
/** Lucie arrive, saute sur le banc, et pousse. */
function arrive(d: Donnees, T: number, x1: number, o: Parameters<typeof poseLucie>[1] = {}): { p: V3; ry: number; pose: Pose } {
  const e = E(d), a = poseLucie(T, { x: x1, ...o }); if (T >= e.saute + 0.36) return a;
  const m = suit(J_LUCIE(d), T, EL, undefined, { amp: 1.1 }); if (T < e.saute) return { p: m.p, ry: m.ry, pose: { ...m.pose, tete: [0.15, -0.1, 0] } };
  return saute(T, (T - e.saute) / 0.36, m.p, m.ry, a);
}
function calcul(d: Donnees, T: number): ActeurM[] {
  if (T >= MINI) return pose200(d, T);
  const pl = H.seg(d, T), e = E(d), nuit = T > e.c("nuit") && T < e.c("soir");
  const V = (vif = 0): ActeurM => vieux(T, true, F("normal", "doux", "doux", [0.2, 0.2]), { vif });
  switch (pl) {
    // ---- 0. EN BRONZE
    case "signe": case "cloche": {
      const lourd = k01(T, e.yeux, e.q("signe", 1)), w = 0.13 * Math.sin(T * 13) * (1 - 0.8 * lourd), voit = k01(T, e.yeux, e.yeux + 0.25), f = k01(T, e.frappe - 0.28, e.frappe - 0.02), reb = T > e.frappe ? 0.16 * Math.exp(-(T - e.frappe) * 5) * Math.abs(Math.sin((T - e.frappe) * 13)) : 0, tr1 = T > e.frappe ? 0.03 * Math.exp(-(T - e.frappe) * 4) * Math.sin(T * 55) : 0;
      const haut: V3 = [-0.86 + w, 1.86 - 0.05 * lourd, 1.1], bas: V3 = [-1.0, HB + 0.2 + reb, 0.98], arm = T > e.c("cloche") ? Math.sin(PI * k01(T, e.c("cloche") - 0.02, e.frappe - 0.02)) * 0.12 : 0;
      const m = poseMalo(d, T, { d: [mel(haut[0], bas[0], f), mel(haut[1] + arm, bas[1], f), mel(haut[2], bas[2], f)], torse: 0.14 * f - 0.05 * lourd * (1 - f), roulis: 0.1 * f + tr1, tete: [mel(mel(0.34, -0.5, voit), -0.42, f), mel(mel(-0.04, -0.14, voit), 0.26, f), 0.06 * lourd] });
      return [malo(d, T, m.p, 0, m.pose, pl === "cloche" && T > e.frappe ? F("grand", "haut", "force", [-0.4, 0.4]) : voit > 0.4 ? F("grand", "haut", "o", [-0.6, -0.2]) : F("normal", "haut", "rire", [0.6, 0]), { ...ASSIS, plieD: 0.05, ouv: pl === "cloche" ? 0 : voit > 0.4 ? 1 : undefined }), V(), ...deux(d, T, "b").slice(0, 0)];
    }
    case "doigts": {
      const k = k01(T, e.c("doigts"), e.c("doigts") + 0.35), re = k01(T, t(d, 0, 7), t(d, 0, 7) + 0.3), s = Math.sin(T * 17) * 0.02 * (1 - re), m = poseMalo(d, T, { d: [mel(-0.95, -0.66, k) + s, mel(0.95, 1.5, k), 1.24], torse: 0.05, tete: [mel(-0.4, 0.0, re), mel(0.02, -0.02, re), -0.05] });
      return [malo(d, T, m.p, 0, m.pose, re > 0.5 ? F("grand", "inquiet", "triste") : F("grand", "haut", "o", [-0.6, 0.2]), { ...ASSIS, ...LV(d, T, "malo"), plieD: 0.05, lev: [0, 0.3 * Math.sin(T * 20), 0, 0, 0] }), V()];
    }
    // ---- 1. LA RÈGLE
    case "panneau": case "interdit": {
      const p: V3 = [PAN[0] + 1.62, 0, PAN[2] + 0.28], a = k01(T, t(d, 1, 1), t(d, 1, 3)), toc = (x: number) => fen(T, x - 0.16, x, x + 0.03, x + 0.2), tk = pl === "interdit" ? Math.max(toc(e.toque), toc(e.toque2)) : 0, b = deb(p, -0.18, EM, T, 0, { tete: [mel(0.12, pl === "interdit" ? 0.05 : -0.15, a), 0, 0.05 * Math.sin(T * 1.7)], bg: [0.1, 0.1, -0.35] });
      const cible: V3 = [mel(PAN[0] + 1.16, PAN[0] + 0.92, tk), 1.62, PAN[2] + mel(0.42, 0.2, tk)];
      return [malo(d, T, p, -0.18, saisir(p, -0.18, EM, b, { d: cible }, Math.max(a, pl === "interdit" ? 1 : 0)), F("normal", "haut", "doux"), { ...LV(d, T, "malo"), plieD: tk > 0.05 ? 0.9 : 0.2, etat: { saisit: ["panneau"], touche: ["panneau"] } }), ...(pl === "panneau" ? deux(d, T, "b") : [])];
    }
    case "statue": case "vrai": {
      const k = borne((T - e.homme0) / (e.homme1 - e.homme0)), re = k01(T, e.homme0 + 0.25, e.homme0 + 0.55), fige = pl === "vrai", b = deb(SEUL, 0.1, 1, fige ? 0 : T * (1 - k), 0, { tete: fige ? [-0.05, -0.05, 0] : [mel(0.1, 0.05, re), mel(0.32, 0.3, re) * (1 - k01(T, e.homme0 + 1.0, e.homme1)), 0] });
      const pose = saisir(SEUL, 0.1, 1, b, { g: [SEUL[0] + 0.3, 1.5, SEUL[2] + 0.66], d: [SEUL[0] - 0.5, 1.25, SEUL[2] + 0.55] });
      const vers = yx(T, [[e.c("vrai"), 0, 0], [e.pige1 + 0.02, 0.2, -1], [e.pige1 + 0.5, 0, 0]]);
      const bt: Temps = { monte: { mainD: [e.homme0 + 0.6, e.homme0 + 0.9], mainG: [e.homme0 + 0.6, e.homme0 + 0.9], avantD: [e.homme0 + 0.75, e.homme0 + 1.1], avantG: [e.homme0 + 0.75, e.homme0 + 1.1], hautD: [e.homme0 + 0.9, e.homme0 + 1.3], hautG: [e.homme0 + 0.9, e.homme0 + 1.3], pied: [e.homme0, e.homme0 + 0.2], tibia: [e.homme0 + 0.12, e.homme0 + 0.45], cuisse: [e.homme0 + 0.35, e.homme0 + 0.75], torse: [e.homme0 + 0.6, e.homme1 - 0.15], menton: [e.homme1 - 0.25, e.homme1] }, tombe: bronze(d, 0).tombe, dD: [], dG: [], fD: [], fG: [] };
      const st: Style = fige ? { ...HOMME, peau: "#BA884A", poil: "#86602E", iris: "#3A2412" } : HOMME;
      const a: ActeurM = acteur("homme", SEUL, 0.1, 1, pose, st, fige ? F("grand", "haut", "pince", vers) : re > 0.5 ? F("grand", "haut", "o", [0, 0.4]) : F("bas", "haut", "doux"), { etat: { fond: true } });
      a.plus = (L, sq, Q) => { if (fige) enBronze(L, { ...a, plus: undefined }, Q); else bronzer(L, sq, bt, T); bouquet(L, tr(paume(sq as never, "d", [0.02, 0.05, 0.14]), [0, 0, 0], [1.35, 0, -0.1]), 7, 1.3); };
      return [a];
    }
    // ---- 2. ILS SONT DOUZE
    case "place": return [V(), ...deux(d, T, "a")];
    case "dame": return [];
    case "gardien": return [];
    case "monsieur": return [V(0.2)];
    // ---- 3. THÉO
    case "moi": {
      const B0 = balle(d, T).p, m = poseMalo(d, T, { g: [borne(B0[0] + 0.12, 0.26, 0.5), 0.92, 1.18], d: [borne(B0[0] - 0.12, -0.5, -0.26), 0.92, 1.18], tete: [0.5 * B0[0], 0.02, -0.18 * B0[0]] });
      return [malo(d, T, m.p, 0, m.pose, F("normal", "haut", "rire", [0, 0]), { ...ASSIS, ...LV(d, T, "malo"), plieD: 0.5, plieG: 0.5 }), V()];
    }
    case "ami": {
      const k = k01(T, e.tend - 0.1, e.tend + 0.25), q = balle(d, T).p, m = poseMalo(d, T, { g: [q[0] + 0.27, q[1] - 0.06, q[2] - 0.12], d: [q[0] - 0.27, q[1] - 0.06, q[2] - 0.12], torse: 0.08 * k, tete: [0, 0.0, 0.1 * k] });
      return [malo(d, T, m.p, 0, m.pose, F("joie", "haut", "rire"), { ...ASSIS, ...LV(d, T, "malo"), plieD: 0.6, plieG: 0.6 }), V()];
    }
    case "quatre": { const q = balle(d, T).p, r = k01(T, t(d, 3, 7), t(d, 3, 7) + 0.35), R = regarde([0, 0, ZA], 0, EM, COIN, 0.8), m = poseMalo(d, T, { g: [q[0] + 0.25, q[1] + 0.05, q[2]], d: [q[0] - 0.25, q[1] + 0.05, q[2]], tete: [mel(0, R[0], r), -0.03, 0] }); return [malo(d, T, m.p, 0, m.pose, F("normal", "haut", "sourire", [0.6 * r, 0]), { ...ASSIS, plieD: 0.6, plieG: 0.6 }), V()]; }
    case "promis": case "cinq": case "nuit": return [];
    // ---- 4 à 7. LE BRONZE MONTE
    case "pigeon": { const m = poseMalo(d, T, { tete: [0.06 + 0.16 * (1 - k01(T, e.pigPose - 0.1, e.pigPose + 0.1)), 0.05 * fen(T, e.pigPose, e.pigPose + 0.08, e.pigPose + 0.12, e.pigPose + 0.4), 0] }); return [malo(d, T, m.p, 0, m.pose, F(T > e.pigPose - 0.1 ? "grand" : "normal", T > e.pigPose ? "haut" : "inquiet", T > e.pigPose ? "pince" : "doux", yx(T, [[e.c(pl) - 1, 0.6, 0], [e.pigPose - 0.05, 0, -1], [e.tour1 + 0.2, 0.4, -0.8], [e.cale, 0, -0.6]])), ASSIS), V()]; }
    case "six": { const m = poseMalo(d, T, { tete: [0.5, 0, 0] }); return [malo(d, T, m.p, 0, m.pose, F("normal", "inquiet", "doux", [0.6, 0]), ASSIS), V()]; }
    case "pieds": { const k = 1 - k01(T, t(d, 5, 5) - 0.1, t(d, 5, 5) + 0.1), g = 0.16 * k * Math.max(0, Math.sin((T - e.c(pl)) * 9)), r = k01(T, e.c(pl) + 0.1, e.c(pl) + 0.4), m = poseMalo(d, T, { tete: [0, 0.3 * r, 0], torse: 0.06 * r, leve: g }); return [malo(d, T, m.p, 0, m.pose, F(T > t(d, 5, 5) ? "grand" : "bas", "inquiet", T > t(d, 5, 5) ? "o" : "doux", [0, T > t(d, 5, 5) ? 0.8 : 0]), ASSIS), V()]; }
    case "partir": case "mais": {
      const tir = T > e.leve && T < e.tient ? 0.03 * Math.sin(T * 40) : 0, l = fen(T, e.leve, e.tient, e.repose, e.repose + 0.22), vo = pl === "mais" ? k01(T, t(d, 6, 4), t(d, 6, 4) + 0.35) : 0, R = regarde([0, 0, ZA], 0, EM, COIN, 0.72), re = pl === "mais" ? k01(T, e.repose + 0.25, e.repose + 0.55) : 0;
      const m = poseMalo(d, T, { leve: 0.75 * l + tir, torse: -0.14 * l + 0.04, tete: [mel(R[0] * vo, 0.02, re), mel(0.24 * (1 - vo) * (pl === "partir" ? 1 : 0.2), 0.12, re), 0], g: [0.66, HB + 0.1, 0.95], d: [-0.66, HB + 0.1, 0.95], kg: k01(T, e.leve - 0.3, e.leve), kd: k01(T, e.leve - 0.3, e.leve) });
      return [malo(d, T, m.p, 0, m.pose, pl === "partir" ? F("normal", "colere", l > 0.1 && l < 0.95 ? "force" : "pince", [0, 0.6]) : F("normal", "triste", re > 0.4 ? "doux" : "triste", [0.6 * (vo - re), 0.1], [], 1), ASSIS), V()];
    }
    case "menton": { const m = poseMalo(d, T, { tete: [0.12, 0, 0] }), y = yx(T, [[e.c(pl), 0.8, 0], [t(d, 7, 7), 0, 0.6], [t(d, 7, 9), 0.6, 0], [e.pas0 + 0.3, -1, 0]]); return [malo(d, T, m.p, 0, m.pose, F(T > t(d, 7, 8) ? "grand" : "normal", "triste", "pince", y), ASSIS), V(), papa(d, T)]; }
    // ---- 8. POUSSE-TOI
    case "bottes": case "petite": case "pyjama": case "onattend": case "assise": case "quandmeme": case "doigt": return banquette(d, T, pl);
    // ---- 11. LE MONSIEUR SOUS L'HORLOGE
    case "regarde": {
      const k = k01(T, e.voit, e.voit + 0.4), k2 = k01(T, e.voit + 0.35, e.voit + 0.75), cib: V3 = [HORL[0], 1.9, BV.p[2]], l = poseLucie(T, { torse: 0.05, tete: regardeK([XL, 0, ZA], EL, cib, 0.55 * k), g: [XL + 0.2, 0.86, 1.12] }), m = poseMalo(d, T, { x: XM1, tete: regardeK([XM1, 0, ZA], EM, cib, 0.5 * k2), d: [XM1 - 0.12, 0.95, 1.14] });
      return [lucie(l.p, l.ry, l.pose, F(k > 0.5 ? "grand" : "normal", "haut", k > 0.5 ? "o" : "sourire", [0.6 * k, 0]), { ...ASSIS, plus: gate(d, T, -1) }), malo(d, T, m.p, 0, m.pose, F("normal", "haut", "sourire", [0.6 * k2, 0]), { ...ASSIS, plieD: 0.6, plus: gate(d, T, 1) }), V()];
    }
    case "quarante": case "effet": {
      const av = T < e.monte, x0 = XLV, x1 = -0.6, ps = k01(T, e.colleV - 0.02, e.colleV + 0.16), xl = mel(x0, x1, ps), xv = mel(XV, XVP, ps), tic = k01(T, e.tic, e.tic + 0.1), o1 = k01(T, e.oeil, e.oeil + 0.3);
      const v = vieux(T, true, o1 > 0.02 ? F("grand", "haut", o1 > 0.6 && T > e.repart ? "sourire" : "doux", [mel(0.2, -1, o1), mel(0.2, 0.2, o1)]) : F("normal", "doux", "doux", [0.2, 0.2]), { x: xv, roulis: -0.07 * fen(T, e.colleV, e.colleV + 0.1, e.colleV + 0.16, e.colleV + 0.5), s: 0.9 + 0.105 * Math.max(0, Math.floor((T - e.tic) / 0.5) + 1) * (T > e.tic ? 1 : 0), vif: tic, tete: [mel(0.05, -0.12, o1), 0.1, 0] });
      const am = k01(T, e.jaillit, e.jaillit + 0.3), mm = poseMalo(d, T, { x: XM1, tete: regardeK([XM1, 0, ZA], EM, [HORL[0], 2.2, BV.p[2]], 1), d: [XM1 - 0.12, 0.95, 1.14] }), ma = malo(d, T, mm.p, 0, mm.pose, F("grand", "haut", am > 0.5 ? "rire" : "sourire", [0.4, -0.2 * am]), { ...ASSIS, plieD: 0.6, plus: gate(d, T, 1) });
      if (T < J_LUCIE2(d).t0) return [v, ma];
      const lv = k01(T, e.assis + 0.3, e.assis + 0.6), L0 = poseLucie(T, { pl: surBV(xl, -0.08), ry: BV.ry, bal: k01(T, e.colleV + 0.3, e.colleV + 0.6), roulis: -0.22 * fen(T, e.colleV - 0.16, e.colleV + 0.04, e.colleV + 0.12, e.colleV + 0.4), tete: [mel(0.3, 0.62, lv) * (1 - 0.6 * k01(T, e.jaillit + 0.1, e.jaillit + 0.5)), mel(0, -0.3, lv), -0.05] });
      let q = L0; if (av) { const m = suit(J_LUCIE2(d), T, EL, undefined, { amp: 1.1 }); q = { p: m.p, ry: m.ry, pose: m.pose }; } else if (T < e.monte + 0.36) { const m = suit(J_LUCIE2(d), e.monte, EL); q = saute(T, (T - e.monte) / 0.36, m.p, m.ry, L0); }
      return [v, ma, lucie(q.p, q.ry, q.pose, T > e.oeil + 0.1 ? F("grand", "haut", "rire", [0.6, -0.2]) : F("normal", "haut", "sourire", [0.6, -0.2]), { ...ASSIS, posture: av ? undefined : "assis", etat: { ...ASSIS.etat, enLair: !av && T < e.monte + 0.36 }, ...LV(d, T, "lucie") })];
    }
    // ---- 12. TOUTE LA VILLE
    case "soir": return [...trio(d, T, false), ...descend(d, T), papa(d, T), ...veillee(T, [0, 1])];
    case "assoit": return veillee(T, [0, 1]);
    case "trois": return veillee(T, [0, 1, 2, 3, 4]);
    // ---- 13. ET TOI ?
    case "abonne": {
      const ap = k01(T, e.bouton - 0.2, e.bouton) * (1 - k01(T, e.bouton + 0.3, e.bouton + 0.6)), xm = 1.38, xl = -1.3, m = poseMalo(d, T, { x: xm, tete: [mel(-0.12, -0.5, ap), 0.02, 0.05], d: [mel(0.98, 0.74, ap), 1.1, mel(0.72, 0.52, ap)], torse: -0.02 }), l = poseLucie(T, { x: xl, tete: [0.32, 0, 0.12], g: [xl + 0.5, 1.02, 0.78] });
      return [malo(d, T, m.p, 0, m.pose, F("normal", "haut", "sourire"), { ...ASSIS, ...LV(d, T, "malo") }), lucie(l.p, l.ry, l.pose, F("joie", "haut", "rire"), ASSIS), ...descend(d, T, [4, 5])];
    }
    case "demain": {
      const p: V3 = [PAN[0] + 1.62, 0, PAN[2] + 0.35], q: V3 = [PAN[0] - 1.35, 0, PAN[2] + 0.45], s = k01(T, e.tournePan - 0.1, e.tournePan + 0.15), b = deb(p, -0.2, EM, T, 0, { tete: [0.1, 0, 0.06], bg: [0.1, 0.15, -0.4] }), lb = deb(q, 0.3, EL, T, 1, { tete: [mel(0.3, 0.1, s), -0.12, -0.1] });
      return [malo(d, T, p, -0.2, saisir(p, -0.2, EM, b, { d: [PAN[0] + 1.02, 1.55, PAN[2] + 0.5] }, s), F("normal", "haut", "sourire"), { ...LV(d, T, "malo"), etat: { saisit: ["panneau"] } }), lucie(q, 0.3, saisir(q, 0.3, EL, lb, { g: [q[0] + 0.35, 1.5, q[2] + 0.35] }, k01(T, e.tournePan + 0.3, e.tournePan + 0.6)), F("grand", "haut", "o"), {})];
    }
    case "question": return [...trio(d, T, true), papa(d, T), ...veillee(T, [5, 6])];
  }
  return [];
}
const regardeK = (p: V3, ech: number, c: V3, k: number): [number, number, number] => { const r = regarde(p, 0, ech, c, k, 1.1); return [r[0], r[1], 0]; };
/** Le monsieur (de chair, chapeau à la main), Lucie, Malo, sur le même banc. */
function trio(d: Donnees, T: number, face: boolean): ActeurM[] {
  const xv = -1.42, xl = 0.06, xm = 1.36, p: V3 = [xv, 0, ZA + 0.02], rit = Math.sin(T * 2.2), b = assisSur(T, HB, EV, 2), pose = saisir(p, 0.06, EV, { ...b, tete: [face ? 0.12 : 0.3, 0.02 + 0.03 * rit, 0.03] }, { d: [xv - 0.26, 0.94, ZA + 0.66], g: [xv + 0.26, 0.94, ZA + 0.66] });
  const v = monsieur(p, 0.06, pose, F("normal", "haut", "sourire"), false, { ...ASSIS, plus: (L, sq) => chapeau(L, sq) }); v.style = { ...MONSIEUR, acc: ["noeud"] };
  const l = poseLucie(T, { x: xl, tete: [0.04, -0.03 + 0.03 * Math.sin(T * 3), 0.1] }), m = poseMalo(d, T, { x: xm, tete: [-0.08, 0, 0] });
  return [v, lucie(l.p, l.ry, l.pose, F("joie", "haut", "rire"), ASSIS), malo(d, T, m.p, 0, m.pose, F("normal", "haut", "sourire"), { ...ASSIS, ...(face ? LV(d, T, "malo") : {}) })];
}
function chapeau(L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: Parameters<NonNullable<ActeurM["plus"]>>[1]): void {
  const a = paume(sq as never, "g").elements, b = paume(sq as never, "d").elements, M = tr(null, [(a[12] + b[12]) / 2, (a[13] + b[13]) / 2 + 0.06, (a[14] + b[14]) / 2 + 0.06], [0.3, 0.05, 0]);
  L.b.push({ m: tr(M, [0, 0, 0], undefined, [0.86, 0.06, 0.8]), c: "#6A4A32", k: "tissu", nom: false }, { m: tr(M, [0, 0.17, 0], undefined, [0.56, 0.32, 0.54]), c: "#6A4A32", k: "tissu", nom: false }, { m: tr(M, [0, 0.07, 0], undefined, [0.58, 0.09, 0.56]), c: "#C8A24A", k: "tissu", nom: false });
}
/** Toutes les scènes du banc, la nuit : elle s'installe, ils parlent, elle partage, le bronze s'écaille. */
function banquette(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), ps = k01(T, e.pousse - 0.02, e.pousse + 0.2), xm = mel(XM0, XM1, ps), chute = part(d, T, "torse"), lib = 1 - chute, R = 0.085 * fen(T, e.pousse, e.pousse + 0.12, e.pousse + 0.2, e.pousse + 0.6);
  const tM = t(d, 9, 4), tV = t(d, 9, 5), tN = t(d, 9, 9), tD = t(d, 9, 10), sourit = pl === "doigt" ? k01(T, e.fele + 0.75, e.fele + 1.05) : 0;
  const yeux = yx(T, [[e.c("bottes") - 2, -0.6, 0.2], [e.pousse, -1, 0], [e.c("petite") + 0.1, -0.8, 0], [e.c("pyjama") + 0.1, -0.6, 0.4], [e.c("onattend"), 0.2, 0], [t(d, 9, 2), -0.8, 0], [tM - 0.05, 0.6, 0], [tV + 0.1, -0.8, 0], [t(d, 9, 8) - 0.3, 0.6, 0], [t(d, 9, 8), 0.2, 0.6], [tN - 0.05, -0.2, 0.2], [tD, -0.8, 0], [e.donne - 0.2, -0.6, 0.6], [e.bouge - 0.1, -0.4, 0.8], [e.fele + 0.8, 0, 0]]);
  // la main droite de Malo : posée sur sa cuisse, paume offerte ; libre, elle se referme et se lève
  const li = pl === "doigt" ? k01(T, e.fele + 0.95, e.fele + 1.35) : 0, md: V3 = m3(GEN(xm, -1, EM), [xm - 0.2, 1.12, 1.24], li);
  const m = poseMalo(d, T, { x: xm, roulis: -R, tete: [0.12 * (1 - sourit) - 0.1 * sourit, 0.12 * li * (1 - sourit), 0], d: md });
  const bou = pl === "doigt" ? fen(T, e.bouge, e.bouge + 0.14, e.bouge + 0.22, e.bouge + 0.4) + 0.7 * fen(T, e.bouge + 0.36, e.bouge + 0.5, e.bouge + 0.56, e.bouge + 0.72) : 0;
  const tenu = T >= e.lache, fm = pl === "onattend" ? F("normal", "triste", T > tD + 0.2 ? "doux" : "pince", yeux) : sourit > 0.5 ? F("joie", "haut", "rire", [0, 0]) : pl === "doigt" && T > e.bouge ? F("grand", "haut", "o", yeux) : F("grand", pl === "bottes" ? "haut" : "inquiet", pl === "bottes" || pl === "petite" ? "pince" : "doux", yeux);
  const mal = malo(d, T, m.p, 0, m.pose, fm, { ...ASSIS, ...LV(d, T, "malo"), lev: [0, 0, 0, 0, bou], plieD: 0.3 + 0.4 * li, plus: (L, sq) => { if (tenu) gateau(L, tr(paume(sq as never, "d", [0, 0.02, 0.17]), [0, 0, 0], [1.1, 0, 0]), 1, false); } });
  // Lucie
  const xl = pl === "bottes" ? mel(XL - 0.36, XL, ps) : pl === "assise" || pl === "quandmeme" || pl === "doigt" ? mel(XL - 0.12, XL + 0.02, k01(T, e.colle, e.colle + 0.35)) : pl === "onattend" ? mel(XL, XL - 0.12, k01(T, tD + 0.25, tD + 0.55)) : XL;
  const G0: V3 = [xl + 0.22, HB + 0.42, 1.12], D0: V3 = [xl - 0.3, HB + 0.42, 1.1];
  if (pl === "bottes") {
    const q = arrive(d, T, xl, { roulis: -0.24 * fen(T, e.pousse - 0.14, e.pousse + 0.04, e.pousse + 0.14, e.pousse + 0.5), tete: [0.35, 0, 0], g: G0, d: D0, bal: 0.2 }), v = T < e.saute;
    return [mal, lucie(q.p, q.ry, q.pose, F("normal", "colere", "pince"), { ...(v ? {} : ASSIS), etat: { ...ASSIS.etat, enLair: T >= e.saute && T < e.saute + 0.36 }, ...LV(d, T, "lucie"), plus: objetsLucie(1, true) }), ...(T < e.pousse ? [] : [])];
  }
  if (pl === "petite" || pl === "pyjama") {
    const s = k01(T, e.c("petite") + 0.15, e.c("petite") + 0.5), cad = pl === "pyjama" ? 0.1 * Math.sin(T * 4.6) : 0, q = poseLucie(T, { x: xl, tete: [mel(0.5, 0.1, s) + 0.2 * (pl === "pyjama" ? 1 : 0) * Math.sin(T * 1.7), -0.04, 0.08 + cad], g: G0, d: pl === "petite" ? [xl - 0.42, mel(0.9, 1.42, s), 1.05] : [xl - 0.34, 1.02, 1.1] });
    return [mal, lucie(q.p, q.ry, q.pose, pl === "petite" ? F("normal", "haut", "sourire") : F("joie", "haut", "rire"), { ...ASSIS, plus: objetsLucie(1, true) }), papa(d, T)];
  }
  if (pl === "onattend") {
    const aM = k01(T, t(d, 9, 2) + 0.1, t(d, 9, 2) + 0.4) * (1 - k01(T, tM + 0.35, tM + 0.7)), aC = k01(T, tM + 0.4, tM + 0.8) * (1 - k01(T, tV + 0.1, tV + 0.4)), aM2 = k01(T, tV + 0.1, tV + 0.4) * (1 - k01(T, tN + 0.3, tN + 0.6)), pe = k01(T, tN + 0.35, tN + 0.65) * (1 - k01(T, tD - 0.05, tD + 0.15)), oui = Math.sin(borne((T - tD) / 0.45) * PI) * 0.22, cale = k01(T, tD + 0.25, tD + 0.55), c0 = regarde([xl, 0, ZA], 0, EL, COIN, 0.55);
    const hop = 0.05 * Math.sin(PI * borne((T - tD - 0.25) / 0.3)), q = poseLucie(T, { x: xl, torse: -0.04 * cale, tete: [0.62 * (aM + aM2) + c0[0] * aC - 0.12 * pe, -0.12 * (aM + aM2) + c0[1] * aC - 0.2 * pe + oui, 0.12 * pe + 0.05 * aM2], g: [xl + 0.22, HB + 0.42 - 0.1 * cale, 1.12], d: D0 });
    const f = pe > 0.4 ? F("haut", "plat", "pince", [-0.4, -0.6]) : T > tD ? F("normal", "doux", "sourire", [0, 0]) : F("normal", "haut", "doux", [0.4 * (aM + aM2 + aC), 0]);
    return [mal, lucie([q.p[0], hop, q.p[2]], q.ry, q.pose, f, { ...ASSIS, etat: { ...ASSIS.etat, enLair: hop > 0.004 }, ...LV(d, T, "lucie"), plus: objetsLucie(0.7, true) })];
  }
  // 10. elle se serre, casse le gâteau en deux, lui en donne la moitié
  const se = pl === "assise" ? k01(T, e.colle, e.colle + 0.35) : 1, ca = k01(T, e.casse, e.casse + 0.16), ti = pl === "assise" ? 0.012 * Math.sin(T * 38) * fen(T, e.casse - 0.4, e.casse - 0.25, e.casse, e.casse + 0.05) : 0, do_ = pl === "assise" ? 0 : k01(T, e.donne - 0.25, e.lache - 0.05), rt = pl === "assise" ? 0 : k01(T, e.lache + 0.1, e.lache + 0.5);
  const cg: V3 = [xl + mel(0.1, 0.19, ca) + ti, 1.0, 1.24], cd: V3 = [xl - mel(0.1, 0.19, ca) - ti, 1.0, 1.24], mg = m3(m3(cg, [md[0] - 0.1, GEN(xm, -1, EM)[1] + 0.2, GEN(xm, -1, EM)[2] + 0.14], do_), [xl + 0.24, HB + 0.44, 1.1], rt);
  const q = poseLucie(T, { x: xl, bal: pl === "quandmeme" ? 0.6 : 0.8, torse: 0.03 + 0.1 * do_ * (1 - rt), roulis: -0.1 * do_ * (1 - rt), tete: [mel(0.1, 0.5, do_) * (1 - 0.1 * rt), mel(0.22, 0.05, Math.max(do_, 1 - se)), 0], g: mg, d: pl === "assise" || pl === "quandmeme" ? cd : m3(cd, [xl - 0.1, 1.18, 1.16], 0.5 + 0.5 * Math.sin(T * 3)) });
  const f = pl === "doigt" ? (T > e.fele ? F("grand", "haut", "rire", [0.6, 0.1]) : F("normal", "haut", "sourire", [0.6, 0.3])) : pl === "quandmeme" ? F("normal", "haut", "sourire", [0.6, 0.2]) : F("bas", "haut", ca > 0.5 ? "sourire" : "pince");
  return [mal, lucie(q.p, q.ry, q.pose, f, { ...ASSIS, plus: (L, sq) => { const a = paume(sq as never, "g", [0, 0, 0.16]), b = paume(sq as never, "d", [0, 0, 0.16]); if (ca < 0.02) { const x = a.elements, y = b.elements; gateau(L, tr(null, [(x[12] + y[12]) / 2, (x[13] + y[13]) / 2 - 0.02, (x[14] + y[14]) / 2 + 0.03]), 0); } else { if (!tenu) gateau(L, tr(a, [0, 0, 0], [1.1, 0, 0]), 1, false); gateau(L, tr(b, [0, 0, 0], [1.1, 0, 0]), -1, false); } } }), papa(d, T)];
}
/** Lampe de poche dans la main droite, gâteau dans sa serviette dans la main gauche. */
const objetsLucie = (on: number, g: boolean): O["plus"] => (L, sq) => { lampe(L, tr(paume(sq as never, "d", [0, -0.02, 0.12]), [0, 0, 0], [1.2, 0, 0]), on); if (g) gateau(L, tr(paume(sq as never, "g", [0, 0.02, 0.18]), [0, 0, 0], [1.1, 0, 0]), 0); };

// ------------------------------------------------------------------ Le ballon : toujours quelque part (dans ses mains, sur le banc, puis contre son pied)
export function balle(d: Donnees, T: number): { p: V3; r: V3 } {
  if (T >= MINI) return T < 201.5 ? { p: [0.98, HB + 0.29, 0.9], r: [0, -0.3, 0] } : { p: [0, -50, 0], r: [0, 0, 0] };
  const e = E(d), pl = H.seg(d, T), sol: V3 = [0.62, 0.29, 1.52], assise: V3 = [1.02, HB + 0.29, 0.86];
  if (pl === "moi") { const per = 0.52, u = (T - e.c("moi")) / per + 0.3, n = Math.floor(u), k = u - n, s = n % 2 ? 1 : -1; return { p: [s * mel(-0.3, 0.3, k), 0.99 + 0.5 * k * (1 - k), 1.26], r: [-0.2, 0.2, -s * (k + (n % 2 ? 0 : 0)) * 3.1] }; }
  if (pl === "ami") { const k = k01(T, e.tend - 0.1, e.tend + 0.25); return { p: [0.02, mel(1.0, 1.02, k), mel(1.24, 1.42, k)], r: [-0.12, 0.35 * Math.sin((T - e.tend) * 3.2) * (1 - k01(T, e.tend + 0.3, e.tend + 0.7)), 0] }; }
  if (pl === "quatre") return { p: [0, 0.98, 1.16], r: [-0.3, 0.1, 0] };
  if (T < e.c("moi")) return { p: sol, r: [-0.4, 0.3, 0] };
  if (T < e.balle) return { p: assise, r: [-0.3, 0.3, 0] };
  // il roule du banc, rebondit, et s'arrête contre son pied
  const u = T - e.balle, a = lisse(borne(u / 0.3)), ch = borne((u - 0.22) / 0.26), rl = 1 - (1 - borne((u - 0.48) / 0.9)) ** 2;
  if (u < 0.22) return { p: [assise[0] + 0.0, assise[1], assise[2] + 0.5 * a], r: [2 * a, 0.3, 0] };
  const P: V3 = [assise[0] + 0.25 * ch, mel(assise[1], 0.29, ch * ch), 1.3 + 0.55 * ch]; if (u < 0.48) return { p: P, r: [2 + 3 * ch, 0.3, 0] };
  const w = u - 0.48, rb = 0.2 * Math.exp(-3 * w) * Math.abs(Math.sin(w * 9)); return { p: [mel(1.27, sol[0] + (T > e.pousse ? 0.52 * k01(T, e.pousse, e.pousse + 0.2) : 0), rl), 0.29 + rb * (1 - rl), mel(1.85, sol[2], rl)], r: [5 + 2 * rl, 0.3 + 1.2 * rl, 0] };
}

// ------------------------------------------------------------------ Mémoire (la scène, le contrôle physique et les plans demandent les mêmes instants)
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const k = Math.round(T * 1200); let r = m.get(k);
  if (!r) { if (m.size > 400) m.clear(); m.set(k, (r = calcul(d, T))); } return r;
}
export const unDe = (d: Donnees, id: string, T: number): ActeurM | undefined => acteurs(d, T).find((a) => a.id === id);
export const teteDe = (d: Donnees, id: string, T: number): V3 | null => { const a = unDe(d, id, T); if (!a) return null; const e = (a.sq as { tete: { elements: number[] } }).tete.elements; return [e[12] + 0.4 * e[4], e[13] + 0.4 * e[5], e[14] + 0.4 * e[6]]; };
void mixM; void lisse; void alea; void coule;
