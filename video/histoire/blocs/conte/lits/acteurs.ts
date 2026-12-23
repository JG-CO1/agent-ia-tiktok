/** « Règle n°24 » (lits) — QUI : Ilyes, son grand frère Nassim, le voisin et sa femme, madame Colette, les deux sœurs ; jeu, regards, bouches calées. PUR. */
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, PI, alea, borne, k01, lisse, mel, mixM, mixP, pt, sursaut, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { mainDe, suit, trajet } from "../physique/mouvement";
import { E, dit, ecart, lits, seg, type Donnees, type EtatLit } from "./histoire";
import { HC, matLit } from "./lit";
import { CROISE, SERRE, allonge, assisBord, chaussette, dos, pyjama, sur, tailleur, ventre, type OptA, type SqP, CR, FR, PRIE } from "./outils";

export const ECH = { ilyes: 0.72, nassim: 1.0, voisin: 0.98, femme: 0.92, colette: 0.9, soeur1: 0.66, soeur2: 0.6 };
const PEAU = "#E0A272", HAUT = "#3E78E4", BAS = "#3E78E4";
export const S_ILYES: Style = { peau: PEAU, poil: "#3A2216", coupe: "petard", iris: "#5A3416", tenue: "pyjama", haut: HAUT, bas: BAS, pied: "#F4EFE4", semelle: "#F4EFE4", c2: "#FFD860" };
export const S_NASSIM: Style = { peau: PEAU, poil: "#3A2216", coupe: "boucles", iris: "#5A3416", tenue: "pyjama", haut: HAUT, bas: PEAU, pied: "#F4EFE4", semelle: "#F4EFE4", c2: "#FFD860", bras: true, court: true };
const S_NASSIM_MANTEAU: Style = { ...S_NASSIM, tenue: "manteau", haut: "#8A5236", bas: "#3A4260", pied: "#4A3024", c2: "#A86A48", c3: "#1FA39A", court: false, bras: false, acc: ["echarpe"] };
const S_VOISIN: Style = { peau: "#F0C4A0", poil: "#6A5A52", coupe: "couronne", iris: "#3A6A8A", tenue: "pyjama", haut: "#4E9A8C", bas: "#4E9A8C", pied: "#F0C4A0", semelle: "#F0C4A0", c2: "#F2ECD8", carrure: 1.1 };
const S_FEMME: Style = { peau: "#9A5E3E", poil: "#241612", coupe: "afro", iris: "#4A2A16", tenue: "pyjama", haut: "#F0B040", bas: "#F0B040", pied: "#9A5E3E", semelle: "#9A5E3E", c2: "#FFF0CC", acc: ["boucles"] };
const S_COLETTE: Style = { peau: "#F4CDB4", poil: "#CFC8DA", coupe: "court", iris: "#5A7A9A", tenue: "robe", haut: "#8AC4C8", bas: "#F4CDB4", pied: "#F4CDB4", semelle: "#F4CDB4", c2: "#FFF6EA", acc: ["lunettes", "boucles"] };
const S_S1: Style = { peau: "#F2C6A4", poil: "#C86A2E", coupe: "couettes", iris: "#3A7A5A", tenue: "pyjama", haut: "#D85A7A", bas: "#D85A7A", pied: "#F4EFE4", c2: "#FFE4EC", c3: "#FFD34E" };
const S_S2: Style = { ...S_S1, coupe: "queue", haut: "#7AB04A", bas: "#7AB04A", c2: "#EFFFD8", c3: "#D85A7A" };

const MONTAGNE: Array<[V3, V3]> = [[[0, 0.95, -0.02], [1.1, 0.36, 1.06]], [[0.12, 1.1, 0.0], [0.84, 0.38, 0.86]], [[-0.24, 1.14, -0.04], [0.56, 0.4, 0.62]], [[0.2, 1.28, 0.06], [0.5, 0.3, 0.52]]];
/** La petite montagne de neige sur la tête de Nassim ; `k` = épaisseur 0..1, `g` = le sommet glisse et tombe. */
function neigeTete(L: ListeO, sq: SqP, k: number, g: number, secoue = 0): void {
  MONTAGNE.forEach(([p, s], i) => { const kk = borne(k * 4 - i); if (kk < 0.05) return; if (i >= 2 && g > 0) { const v = g * 0.85, q: V3 = [p[0] + 0.75 * v + 0.9 * v * v, p[1] - 0.06 - 0.2 * v - 4.2 * v * v * v, p[2] + 0.2 * v]; if (v < 0.95) sp(L, q, [s[0], s[1], s[2]], "#F6FAFF", "neige", [0, 0, -1.6 * v], sq.tete); return; } sp(L, [p[0] + secoue * 0.02 * i, p[1], p[2]], [s[0] * mel(0.7, 1, kk), s[1] * kk, s[2] * mel(0.7, 1, kk)], "#F6FAFF", "neige", undefined, sq.tete); });
  if (k > 0.3) { for (const s of [-1, 1]) { sp(L, [s * 0.66, 0.99, 0], [0.5, 0.2 * k + 0.05, 0.5], "#F2F7FF", "neige", undefined, sq.torse); sp(L, [s * 0.18, 0.69, 0.43], [0.26, 0.07, 0.07], "#F6FAFF", "neige", [0, 0, s * 0.15], sq.tete); } for (let i = 0; i < 7; i++) sp(L, [-0.36 + 0.12 * i, 0.77 + 0.03 * alea(i), 0.42], [0.17, 0.12, 0.1], "#F6FAFF", "neige", undefined, sq.tete); }
}
/** Givre sur les mèches et les sourcils, nez rouge. */
function givre(L: ListeO, sq: SqP, k: number): void {
  for (let i = 0; i < 12; i++) sp(L, [-0.38 + 0.19 * (i % 5), 1.12 + 0.08 * alea(i), 0.32 - 0.24 * Math.floor(i / 5)], [0.12 * k, 0.1 * k, 0.12 * k], "#EAF5FF", "neige", undefined, sq.tete);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [s * (0.1 + 0.08 * i), 0.815, 0.44], [0.05, 0.09 * k, 0.05], "#F2FAFF", "neige", [0, 0, 0.3 * (alea(i) - 0.5)], sq.tete, undefined, false);
  sp(L, [0, 0.31, 0.455], [0.15 * k, 0.14 * k, 0.08], "#F07A6A", "peau", undefined, sq.tete);
}
const habilleI = (o: { nu?: boolean; givre?: number } = {}) => (L: ListeO, sq: SqP) => { pyjama(L, sq, false, BAS, HAUT); chaussette(L, sq.piedG, "#FFF2D8", "#FF8420"); if (o.nu) chaussette(L, sq.piedD, PEAU, undefined, true); else chaussette(L, sq.piedD, "#FFF2D8", "#FF8420"); if (o.givre) givre(L, sq, o.givre); };
const habilleN = (o: { neige?: number; glisse?: number; secoue?: number; plus?: (L: ListeO, sq: SqP) => void } = {}) => (L: ListeO, sq: SqP) => { pyjama(L, sq, true, HAUT, HAUT); for (const p of [sq.piedG, sq.piedD]) chaussette(L, p, "#FFF2D8", "#1FA39A"); if (o.neige) neigeTete(L, sq, o.neige, o.glisse ?? 0, o.secoue ?? 0); o.plus?.(L, sq); };
const nus = (c: string) => (L: ListeO, sq: SqP) => { for (const p of [sq.piedG, sq.piedD]) chaussette(L, p, c, undefined, true); };
function bigoudis(L: ListeO, sq: SqP): void {
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const p: V3 = [-0.27 + 0.27 * i, [0.86, 1.04, 1.04, 0.86][r], [0.44, 0.2, -0.12, -0.4][r]]; cy(L, p, [0.22, 0.25, 0.22], (i + r) % 2 ? "#F06A9A" : "#F9A8C4", "lisse", [0, 0, PI / 2], sq.tete, undefined, false); cy(L, p, [0.235, 0.05, 0.235], "#FFE4EE", "lisse", [0, 0, PI / 2], sq.tete, undefined, false); }
  bx(L, [0, 0.95, zc], [0.16, 0.1, 0.03], "#FFF6EA", "tissu", undefined, sq.torse, undefined, false); for (let i = 0; i < 3; i++) sp(L, [0, 0.8 - 0.2 * i, zc], [0.06, 0.06, 0.04], "#FFFFFF", "lisse", undefined, sq.torse);
}
const zc = 0.27;
const v3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const reg = (T: number, a: number, f: number, g = 0) => a * Math.sin(T * f + g);
type Q = { M: M4; ry: number; e: EtatLit };
const q = (e: EtatLit): Q => ({ M: matLit(e), ry: e.ry, e });

const LEVE = (k: number, T: number): Pose["bg"] => mixM([-0.9, 0.35, -0.9], [-2.55, 0.42, -0.35 + 0.2 * Math.sin(T * 9)], k);
/** À plat ventre, agrippé à la tête du lit : jambes soulevées par la vitesse. */
function agrippe(T: number, l: Q, face: Face, o: { tete?: V3; ouv?: number; vent?: number; givre?: number } = {}, nu = false): ActeurM {
  const v = o.vent ?? 1, lev = 0.52, w = Math.sin(T * 13), p = ventre(lev, o.tete ?? [0, 0, 0.05 * Math.sin(T * 9)], { jg: [0.34 * v + 0.2 * v * w, 0.12, 0.5 + 0.35 * v * Math.sin(T * 13 + 1)], jd: [0.34 * v - 0.2 * v * w, 0.12, 0.5 - 0.35 * v * Math.sin(T * 13 + 1)] });
  return sur("ilyes", l.M, l.ry, { p: [0, HC + 0.2 + 0.03 * v * Math.sin(T * 11), -0.3], rx: PI / 2 }, ECH.ilyes, p, S_ILYES, face, { posture: "couche", ouv: o.ouv, mains: { g: [0.45, 1.47, 1.5], d: [-0.45, 1.47, 1.5] }, plus: habilleI({ nu, givre: o.givre }) });
}
const S = (id: string, l: Q, p: V3, ryMonde: number, ech: number, pose: Pose, st: Style, f: Face, o: OptA = {}): ActeurM => sur(id, l.M, l.ry, { p, ry: ryMonde - l.ry }, ech, pose, st, f, o);

export function gens(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = seg(d, T), B = lits(d, T), u = T - e.c[s];
  switch (s) {
    case "envol": { const cri = (T > 0.05 && T < 0.75) || T > 1.5; return [agrippe(T, q(B.ilyes!), F("grand", "colere", cri ? "o" : "triste", [reg(T, 0.12, 5), 0.05], ["joues", "sueur"], 1), { ouv: cri ? (T * 11) % 2 < 1.2 ? 2 : 1 : 0, tete: [0.12 * Math.sin(T * 5), -0.05, 0.08 * Math.sin(T * 9)] }, T > 0.42)]; }
    case "vertige": return [agrippe(T, q(B.ilyes!), F("grand", "inquiet", "o", [0, 0.2], ["joues", "sueur"], 1), { ouv: (T * 9) % 2 < 1.3 ? 2 : 1, tete: [0.25 * Math.sin(T * 4.2), -0.42, 0.1 * Math.sin(T * 8)] }, true)];
    case "panneau": { const b = Math.exp(-(((T - e.frole) / 0.28) ** 2)); return [agrippe(T, q(B.ilyes!), F(b > 0.4 ? "ferme" : "grand", b > 0.4 ? "inquiet" : "colere", b > 0.3 ? "force" : "triste", [0, 0], ["joues", "sueur"]), { tete: [0.15 * Math.sin(T * 3), 0.5 * b, 0.06 * Math.sin(T * 9)] }, true)]; }
    case "fache": {
      const p = k01(T, e.tremble + 0.05, e.tremble + 0.3), so = u < 0.75 ? Math.sin(borne(u / 0.75) * PI) : 0, l = q(B.ilyes!);
      return [sur("ilyes", l.M, l.ry, { p: [0, HC + 0.21, -0.66], ry: PI, rx: -PI / 2 }, ECH.ilyes, dos(T, { torse: 0.26 + 0.05 * so, tete: [0.3 * (1 - p) * (u > 0.3 ? 1 : u / 0.3) + p * reg(T, 0.25, 11), 0.42 - 0.12 * so, 0], ...CROISE }), S_ILYES, p > 0.5 ? F("grand", "inquiet", "o", [reg(T, 0.6, 9), 0], ["joues"]) : F("bas", "colere", "triste", [0.55, 0], ["joues"]), { posture: "couche", av: CR(), plus: habilleI() })];
    }
    case "decolle": {
      const l = q(B.ilyes!), k = k01(T, e.leve - 0.12, e.leve + 0.16), a = k01(T, e.deploie, e.deploie + 0.3), po = mixP(allonge(T, HC, ECH.ilyes, { torse: -0.35, ...CROISE }), allonge(T, HC, ECH.ilyes, { torse: 0.1 + 0.05 * Math.sin(T * 9), tete: [reg(T, 0.45, 4.2), 0.12 * a, reg(T, 0.08, 8)] }), k);
      return [sur("ilyes", l.M, l.ry, { p: [0, 0, 0.5], ry: PI }, ECH.ilyes, po, S_ILYES, F("grand", a > 0.5 ? "inquiet" : "colere", a > 0.3 ? "o" : "force", [reg(T, 0.35, 4.2), 0.2 * a], ["joues", "sueur"]), { ouv: a > 0.4 ? ((T * 8) % 2 < 1.2 ? 2 : 1) : 0, mains: { g: [-0.66, 1.06, 0.2], d: [0.66, 1.06, 0.2] }, kMains: k, av: CR(1 - k), plus: habilleI() })];
    }
    case "pleinciel": {
      const l = q(B.ilyes!), v = k01(T, e.c.pleinciel + 0.25, e.c.pleinciel + 0.8);
      return [sur("ilyes", l.M, l.ry, { p: [0, 0, 0.98] }, ECH.ilyes, { y: HC / ECH.ilyes - 0.36, torse: 0.3, tete: [mel(0, 0.75, v) - 0.9 * k01(T, e.c.pleinciel + 1.1, e.c.pleinciel + 1.6), -0.3 - 0.12 * v, 0], jg: [0.05, 0.08, 1.62], jd: [0.05, 0.08, 1.62], bg: [-1, 0.1, -0.4], bd: [-1, 0.1, -0.4] }, S_ILYES, F("grand", v > 0.5 ? "haut" : "inquiet", v > 0.4 ? "o" : "triste", [0.3 * Math.sin(T * 2), 0.25], ["joues"]), { mains: { g: [0.45, 1.47, 1.5], d: [-0.45, 1.47, 1.5] }, plus: habilleI() })];
    }
    case "plane": {
      const l = q(B.soeurs!), jette = k01(T, e.c.plane + 0.55, e.c.plane + 0.8) * (1 - k01(T, e.c.plane + 1.25, e.c.plane + 1.45)), M2 = tr(l.M, [0, 2.05, 0]);
      const f = (r: number): Face => (jette > 0.4 ? F("normal", "colere", "ferme", [r * 0.7, -0.2 * r], ["joues"]) : F("plisse", "colere", "triste", [-r * 0.4, 0], ["joues"]));
      return [sur("soeur1", M2, l.ry, { p: [0.05, 0, -0.35], ry: PI - 0.55 }, ECH.soeur1, tailleur(T, HC, ECH.soeur1, { torse: 0.12 * jette, tete: [mel(-0.45, 0.35, jette), mel(-0.12, 0.5, jette), 0], ...CROISE }), S_S1, f(1), { av: CR() }), sur("soeur2", l.M, l.ry, { p: [-0.05, 0, -0.35], ry: PI + 0.55 }, ECH.soeur2, tailleur(T, HC, ECH.soeur2, { tete: [mel(0.45, -0.3, jette), mel(-0.12, -0.5, jette), 0], ...CROISE }, 2), S_S2, f(-1), { av: CR() }),
        agrippe(T, q(B.ilyes!), F("grand", "haut", "ferme", [0.2, -0.5], ["joues"]), { vent: 0.6, tete: [0.1, 0.1, 0] }, true)];
    }
    case "voisin": case "pardon": {
      const l = q(B.voisin!), r = s === "pardon" ? k01(T, e.pardon - 0.35, e.pardon + 0.12) : 0, coup = s === "voisin" ? k01(T, e.c.voisin + 0.55, e.c.voisin + 0.8) * (1 - k01(T, e.c.voisin + 1.05, e.c.voisin + 1.2)) : 0, fond = s === "pardon" ? k01(T, e.cherie - 0.1, e.cherie + 0.35) : 0;
      const pV = mixP(tailleur(T, HC, ECH.voisin, { tete: [mel(-0.1, 0.55, coup), 0.05, 0], ...CROISE }), tailleur(T, HC, ECH.voisin, { torse: 0.14, tete: [0.05, 0.1 + 0.06 * Math.sin(T * 7), 0.1], bg: [-0.8, -0.02, -1.5], bd: [-0.8, -0.02, -1.5] }), r);
      const pF = tailleur(T, HC, ECH.femme, { torse: 0.02 - 0.04 * fond, tete: [mel(0.1, -0.95, Math.max(0.55 * r, fond)), mel(-0.14, 0.04, fond), 0.14 * fond], ...(fond > 0.02 ? { bg: mixM(CROISE.bg, [-0.55, 0.05, -0.9], fond), bd: mixM(CROISE.bd, [-0.55, 0.05, -0.9], fond) } : CROISE) }, 1.4);
      return [S("voisin", l, [0.62, 0, -0.15], mel(-0.62, 0.5, r), ECH.voisin, pV, S_VOISIN, r > 0.5 ? F("grand", "triste", "doux", [0.45, 0.1], ["moustache", "joues"]) : F(coup > 0.4 ? "normal" : "plisse", "colere", "ferme", [mel(-0.3, 0.8, coup), 0], ["moustache"]), { ouv: dit(d, T, 2, 11, 16), av: { g: v3(CR().g!, PRIE().g!, r), d: v3(CR().d!, PRIE().d!, r) }, plus: nus("#F0C4A0"), etat: { touche: ["femme"] } }),
        S("femme", l, [-0.66, 0, -0.1], 0.68, ECH.femme, pF, S_FEMME, fond > 0.6 ? F("joie", "doux", "sourire", [0, 0], ["joues", "cils"]) : F(r > 0.6 ? "normal" : "ferme", r > 0.6 ? "haut" : "colere", r > 0.6 ? "pince" : "ferme", [r > 0.6 ? -0.7 : 0, 0], ["cils"]), { av: CR(1 - fond), plus: (L, sq) => { nus("#9A5E3E")(L, sq); ravioli(L, tr(sq.tete, [0.1, 1.2, 0.24], [0.6, 0.3, 0.2]), 0.3); }, etat: { touche: ["voisin"] } })];
    }
    case "hop": {
      const l = q(B.voisin!), ap = k01(T, e.touche + 0.25, e.touche + 0.5), se = T > e.touche ? 0.12 * sursaut(T, e.touche, 16, 0.2) : 0;
      const p = (g: number, x: number): Pose => tailleur(T, HC, x, { torse: 0.1 + se, tete: [g * mel(0.15, 0.3, ap), -0.05 - se, g * 0.1], bg: g > 0 ? [-0.55, 0.02, -1.0] : LEVE(ap, T), bd: g > 0 ? LEVE(ap, T + 1) : [-0.55, 0.02, -1.0] }, g);
      return [S("voisin", l, [0.76, 0, -0.08], 0.34, ECH.voisin, p(1, ECH.voisin), S_VOISIN, ap > 0.5 ? F("joie", "haut", "rire", [0, 0], ["moustache", "joues"]) : F("grand", "inquiet", "o", [0, 0], ["moustache"]), { ouv: ap > 0.5 ? 0 : 2, plus: nus("#F0C4A0"), etat: { touche: ["femme"] } }),
        S("femme", l, [-0.74, 0, 0.26], -0.4, ECH.femme, p(-1, ECH.femme), S_FEMME, ap > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues", "cils"]) : F("grand", "haut", "o", [0, 0], ["cils"]), { ouv: ap > 0.5 ? 0 : 1, plus: nus("#9A5E3E"), etat: { touche: ["voisin"] } }), ...passants(T, e.tombe, e.touche)];
    }
    case "colette": case "pas": return [colette(d, T, q(B.colette!), s)];
    case "frere": {
      const li = q(B.ilyes!), ln = q(B.nassim!), h = Math.abs(Math.sin(T * 8)) * 0.06, pousse = k01(T, e.c.frere + 0.35, e.c.frere + 0.6) * (1 - k01(T, e.c.frere + 0.85, e.c.frere + 1.1));
      const P = (lev: number, r: number, t: V3) => ventre(lev, t, { roulis: r, jg: [0.02, 0.05, 0.9 + 0.5 * Math.sin(T * 4)], jd: [0.02, 0.05, 0.9 - 0.5 * Math.sin(T * 4)] });
      return [sur("ilyes", li.M, li.ry, { p: [-0.14 - 0.06 * pousse, HC + 0.2, 0.36], ry: PI, rx: PI / 2 }, ECH.ilyes, P(0.62, 0, [0.35, -0.02 + h, -0.06 - 0.12 * pousse]), S_ILYES, F("joie", "haut", "rire", [0, 0], ["joues"]), { posture: "couche", etat: { touche: ["nassim"] }, mains: { g: [-0.5, HC + 0.12, -1.28], d: [0.2, HC + 0.12, -1.28] }, plus: habilleI() }),
        sur("nassim", ln.M, ln.ry, { p: [0.14 + 0.08 * pousse, HC + 0.27, 0.72], ry: PI, rx: PI / 2 }, ECH.nassim, P(0.42, 0, [-0.32 - 0.2 * pousse, 0.02 + h * 0.8, 0.08 + 0.12 * pousse]), S_NASSIM, F("joie", "doux", "rire", [0, 0], ["joues", "barbe"]), { posture: "couche", etat: { touche: ["ilyes"] }, mains: { g: [-0.28, HC + 0.13, -1.3], d: [0.56, HC + 0.13, -1.3] }, plus: habilleN() })];
    }
    case "parti": {
      const m = marche(d, T), re = k01(T, e.c.parti + 1.75, e.c.parti + 2.2), pose: Pose = { ...m.pose, torse: (m.pose.torse ?? 0) + 0.06, tete: [mel(-0.1, -0.5, re), mel(0.3, 0.02, re), 0], bd: [0.55, 0.12, -0.25] };
      const main = k01(T, e.c.parti + 0.9, e.c.parti + 1.3), pI: V3 = [-1.15, 3.26, -6.92];
      return [acteur("nassim", m.p, m.ry, ECH.nassim, pose, S_NASSIM_MANTEAU, F(re > 0.5 ? "normal" : "bas", "triste", "triste", [re > 0.5 ? -0.8 : 0, 0], ["barbe", "cernes"], 0)),
        acteur("ilyes", pI, 0.12, ECH.ilyes, { bg: [-0.2, 0.08, -0.3], bd: mixM([-0.2, 0.08, -0.3], [-1.7, 0.12, -0.9], main), jg: [0], jd: [0], pg: 0, pd: 0, tete: [0.1, 0.18, 0], y: 0 }, S_ILYES, F("grand", main > 0.5 ? "triste" : "colere", "triste", [0.3, -0.2], ["joues"], main > 0.5 ? 1 : 0), { plus: habilleI() })];
    }
    case "semaines": {
      const l = q(B.ilyes!), v = k01(T, e.sonne, e.sonne + 0.2) * (1 - k01(T, e.sonne + 0.75, e.sonne + 1.0));
      return [S("ilyes", l, [0.12, 0, 0.62], 0.02, ECH.ilyes, tailleur(T, HC, ECH.ilyes, { torse: -0.06, tete: [mel(-0.42, 0.34, v), mel(-0.1, 0.12, v), 0], ...CROISE }), S_ILYES, v > 0.4 ? F("normal", "triste", "triste", [0.8, -0.15], ["joues"], 1) : F("plisse", "colere", "pince", [-0.5, 0.1], ["joues"], T > e.sonne ? 1 : 0), { av: CR(), plus: habilleI({ nu: true }) })];
    }
    case "monte": return [agrippe(T, q(B.ilyes!), F("grand", "inquiet", T > e.c.monte + 1.5 ? "o" : "force", [0.1, -0.1], ["joues", "sueur"]), { ouv: T > e.c.monte + 1.5 ? 1 : 0, vent: 0.9, tete: [0.2 * Math.sin(T * 2.1), 0.1, 0.05 * Math.sin(T * 7)] }, true)];
    case "nuages": { const a = k01(T, e.perce + 0.35, e.perce + 0.7); return [agrippe(T, q(B.ilyes!), a > 0.5 ? F("grand", "haut", "o", [0, 0.4], ["joues"]) : F("ferme", "inquiet", "force", [0, 0], ["joues"]), { vent: 1 - 0.6 * a, tete: [0, -0.1, 0], givre: 0.4 }, true)]; }
    case "caille": { const l = q(B.ilyes!), g = 0.012 * Math.sin(T * 61); return [S("ilyes", l, [g, 0, 0.1], 0.0, ECH.ilyes, tailleur(T, HC, ECH.ilyes, { torse: 0.16, tete: [-0.06 + 0.02 * Math.sin(T * 57), 0.02, 0.02 * Math.sin(T * 63)], ...SERRE }), S_ILYES, F("plisse", "inquiet", "force", [0, 0], ["joues"]), { av: FR(), plus: habilleI({ nu: true, givre: 1 }) })]; }
    case "moi": {
      const l = q(B.ilyes!), v = T > e.cran - 0.1 ? 0.18 * Math.sin(borne((T - e.cran) / 0.4) * PI) : 0, rg = k01(T, e.c.moi + 0.15, e.c.moi + 0.4) * (1 - k01(T, e.c.moi + 0.7, e.c.moi + 0.95)), nez = k01(T, e.cran - 0.55, e.cran - 0.2);
      return [S("ilyes", l, [0, 0.14 * v, 0], 0.05, ECH.ilyes, tailleur(T, HC, ECH.ilyes, { torse: -0.05 - 0.05 * nez, tete: [mel(0.05, 0.6, rg) - 0.25 * nez, mel(0, -0.22, nez) + v, 0.06 * nez], ...CROISE }), S_ILYES, T > e.cran + 0.02 ? F("grand", "inquiet", "o", [0, -0.6], ["joues"]) : nez > 0.4 ? F("ferme", "colere", "triste", [0, 0], ["joues"]) : F("normal", "colere", "triste", [rg * 0.8, 0], ["joues"]), { ouv: dit(d, T, 5, 16, 21), av: CR(), plus: habilleI({ nu: true, givre: 0.7 }) })];
    }
    case "autre": {
      const l = q(B.ilyes!), w = k01(T, e.voit - 0.32, e.voit + 0.28), h = k01(T, e.voit - 0.45, e.voit - 0.1);
      return [S("ilyes", l, [0, 0, -0.25], mel(-0.18, -0.5, w), ECH.ilyes, tailleur(T, HC, ECH.ilyes, { torse: 0.06 - 0.1 * w, tete: [mel(0.12, -0.5, Math.max(h * 0.8, w)), mel(0.16, -0.14, w), 0], ...(w > 0.4 ? { bg: mixM(CROISE.bg, [-0.4, 0.12, -0.6], k01(T, e.voit + 0.1, e.voit + 0.5)), bd: mixM(CROISE.bd, [-0.4, 0.12, -0.6], k01(T, e.voit + 0.1, e.voit + 0.5)) } : CROISE) }), S_ILYES, h > 0.4 ? F("grand", "haut", "o", [-0.8, 0.2], ["joues"]) : F("bas", "triste", "triste", [0, 0], ["joues"]), { av: CR(1 - k01(T, e.voit + 0.1, e.voit + 0.5)), plus: habilleI({ nu: true, givre: 0.7 }) }), loin(T, q(B.nassim!))];
    }
    case "lui": case "cheveux": case "temps": case "attendait": return [seul(d, T, q(B.nassim!), s)];
    case "revoir": case "chiale": case "colle": return duo(d, T, q(B.ilyes!), q(B.nassim!), s);
    case "ouvre": {
      const li = q(B.ilyes!), ln = q(B.nassim!), m = k01(T, e.c.ouvre + 0.1, e.c.ouvre + 0.6), z = -0.55, K = (x: number, o: Partial<Pose>): Pose => ({ y: HC / x - 0.36, torse: 0.1, jg: [0.05, 0.07, 1.62], jd: [0.05, 0.07, 1.62], bg: [-0.3, 0.1, -0.4], bd: [-0.3, 0.1, -0.4], ...o });
      return [S("ilyes", li, [-0.3, 0, z], 0.12, ECH.ilyes, K(ECH.ilyes, { tete: [mel(0.3, -0.3, m), mel(-0.35, 0.25, m), 0], bg: mixM([-0.3, 0.1, -0.4], [-2.7, 0.16, -0.3], m), bd: mixM([-0.3, 0.1, -0.4], [-2.4, 0.6, -0.3], m) }), S_ILYES, F("grand", "haut", "rire", [0, -0.3], ["joues"], 1), { plus: habilleI({ nu: true }), etat: { touche: ["nassim"] } }),
        S("nassim", ln, [0.16, 0, z + 0.05], -0.12, ECH.nassim, K(ECH.nassim, { tete: [mel(-0.35, 0.25, m), mel(-0.1, 0.3, m), 0], bd: [0.2, 0.75, -0.4] }), S_NASSIM, F("grand", "haut", "rire", [0, -0.3], ["joues", "barbe"], 1), { plus: habilleN({ neige: 0.18 }), etat: { touche: ["ilyes"] } })];
    }
    case "doucement": case "pose": return dorment(T, q(B.ilyes!), q(B.nassim!));
    case "abonne": case "question": return matin(d, T, q(B.ilyes!), q(B.nassim!), s, B.colette ? q(B.colette) : undefined);
  }
  return [];
}
/** Les gens de la rue : ils lèvent la tête, reculent, puis lèvent les bras, chacun avec un petit retard. */
const PASSANTS: Array<[V3, number, number, Style]> = [
  [[21.0, 0, -9.6], 0.42, 0.98, { peau: "#8A5A3C", poil: "#1E1612", coupe: "court", tenue: "manteau", haut: "#C8573E", bas: "#2E3450", pied: "#3A2A22", c2: "#E88A5E", c3: "#F0C040", acc: ["bonnet"] }],
  [[21.25, 0, -13.4], 0.32, 0.94, { peau: "#F0C8A4", poil: "#D8B060", coupe: "long", tenue: "manteau", haut: "#5A7AC8", bas: "#4A3A5A", pied: "#4A2E22", c2: "#8AA8E8", c3: "#F0E8D8", acc: ["echarpe"] }],
  [[26.1, 0, -15.6], -0.2, 0.7, { peau: "#D89A6A", poil: "#4A2A1A", coupe: "tresses", tenue: "manteau", haut: "#E8B03A", bas: "#5A3A6A", pied: "#6A3A2A", c2: "#FFD878", c3: "#E8506A" }],
  [[26.85, 0, -10.4], -0.38, 1.0, { peau: "#D89A6A", poil: "#3A2218", coupe: "degrade", tenue: "manteau", haut: "#3E7A5A", bas: "#2E3450", pied: "#3A2A22", c2: "#6AA880", c3: "#C8402E", acc: ["echarpe"] }],
  [[26.8, 0, -13.3], -0.36, 0.92, { peau: "#F4D0B8", poil: "#B8B4C4", coupe: "chignon", tenue: "manteau", haut: "#8A4A8A", bas: "#4A3A5A", pied: "#4A2E22", c2: "#B87AB8", c3: "#E8D070", acc: ["lunettes"] }],
];
function passants(T: number, tombe: number, touche: number): ActeurM[] {
  return PASSANTS.map(([p, ry, ech, st], i) => {
    const r = 0.09 * ((i * 2) % 5), v = k01(T, tombe - 0.15 + r, tombe + 0.15 + r) * (1 - k01(T, touche - 0.3, touche)), c = k01(T, touche + 0.04 + r, touche + 0.16 + r) * (1 - k01(T, touche + 0.34 + r, touche + 0.6 + r)), b = k01(T, touche + 0.36 + r, touche + 0.66 + r);
    const bras = (g: number): Pose["bg"] => mixM(mixM([-0.06, 0.08, -0.12], [-1.1, 0.35, -1.3], c), [-2.7 + 0.18 * Math.sin(T * 9 + i + g), 0.35, -0.25], b), o: Pose = { y: -0.03 * c, torse: -0.14 * c, tete: [0.05 * Math.sin(T * 0.9 + i), -0.62 * v + 0.05, 0], jg: [0], jd: [0], pg: 0, pd: 0, bg: bras(0), bd: bras(1.4) };
    return acteur(`passant${i}`, p, ry, ech, o, st, b > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F(v + c > 0.4 ? "grand" : "normal", "haut", v + c > 0.4 ? "o" : "ferme"), { figurant: true });
  });
}
/** Un ravioli : coussin de pâte dentelé, un peu de sauce. */
export function ravioli(L: ListeO, M: M4, e: number): void { bx(L, [0, 0, 0], [e, 0.06 * (e / 0.3), e], "#F6DC9A", "lisse", undefined, M, undefined, false); sp(L, [0, 0.03 * (e / 0.3), 0], [e * 0.66, e * 0.3, e * 0.66], "#F2D084", "lisse", undefined, M); sp(L, [e * 0.12, e * 0.17, -e * 0.05], [e * 0.4, e * 0.08, e * 0.34], "#C8341E", "lisse", undefined, M); }
const TRAJ = new WeakMap<Donnees, ReturnType<typeof trajet>>();
/** Nassim s'en va, vers nous, en tirant son lit démonté. */
export function marche(d: Donnees, T: number): ReturnType<typeof suit> { let j = TRAJ.get(d); if (!j) TRAJ.set(d, (j = trajet([[1.7, -3.4], [1.35, -0.6], [0.75, 2.2]], E(d).c.parti - 0.9, 1.62))); return suit(j, T, ECH.nassim, () => 0, { amp: 0.7 }); }

/** Madame Colette : menton haut, tasse à la main. */
function colette(d: Donnees, T: number, l: Q, s: "colette" | "pas"): ActeurM {
  const e = E(d), b = s === "colette" ? k01(T, e.gorgee, e.gorgee + 0.35) * (1 - k01(T, e.gorgee + 1.0, e.gorgee + 1.35)) : 0, nez = s === "pas" ? k01(T, e.pas - 0.12, e.pas + 0.05) : 0.4 * (1 - b), v = T > e.pas ? 0.1 * sursaut(T, e.pas, 15, 0.2) : 0;
  return S("colette", l, [0.05, 0.4 * Math.max(0, v), 0.62], PI + l.ry + 0.06, ECH.colette, allonge(T, HC, ECH.colette, { torse: -0.05, tete: [s === "pas" ? 0.12 - 0.3 * nez : 0.1, -0.05 - 0.22 * nez + 0.12 * b - v, 0.03] }), S_COLETTE, s === "pas" ? F(nez > 0.5 ? "ferme" : "plisse", nez > 0.5 ? "haut" : "colere", "pince", [0, 0], ["rides", "joues", "lunettes"]) : F(b > 0.5 ? "bas" : "plisse", "haut", b > 0.4 ? "o" : "pince", [0.2, 0], ["rides", "joues", "lunettes"]), { ouv: s === "pas" ? dit(d, T, 3, 10, 11) : 0, mains: { d: mvv([0.36, 1.78, -0.02], [0.13, 2.14, -0.02], b), g: [-0.3, 1.66, -0.02] }, plus: (L, sq) => { bigoudis(L, sq); nus("#F4CDB4")(L, sq); tasse(L, sq, T, l.M); } });
}
const mvv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Tasse à fleurs dans la main droite, soucoupe dans la gauche (restent d'aplomb avec le lit). */
function tasse(L: ListeO, sq: SqP, T: number, M: M4): void {
  const inv = M.clone().invert(), a = pt(inv, pt(mainDe(sq, "d"), [0, 0, 0])), b = pt(inv, pt(mainDe(sq, "g"), [0, 0, 0])), C = tr(M, [a[0] - 0.16, a[1] + 0.1, a[2] - 0.12]);
  cy(L, [0, 0, 0], [0.32, 0.26, 0.32], "#FFFDF6", "lisse", undefined, C, undefined, false); cy(L, [0, 0.07, 0], [0.33, 0.05, 0.33], "#E8769A", "lisse", undefined, C, undefined, false); cy(L, [0, 0.12, 0], [0.27, 0.04, 0.27], "#8A4A1E", "lisse", undefined, C, undefined, false); cy(L, [0.19, 0, 0], [0.16, 0.05, 0.16], "#FFFDF6", "lisse", [PI / 2, 0, 0], C, undefined, false);
  const S2 = tr(M, [b[0] + 0.12, b[1] + 0.12, b[2] - 0.14]); cy(L, [0, 0, 0], [0.5, 0.05, 0.5], "#FFFDF6", "lisse", undefined, S2, undefined, false); cy(L, [0, 0.02, 0], [0.36, 0.04, 0.36], "#E8769A", "lisse", undefined, S2, undefined, false); void T;
}
export const tasseA = (sq: SqP): V3 => pt(mainDe(sq, "d"), [0, 0, 0]);
/** Tout petit, devant la lune. */
const loin = (T: number, l: Q): ActeurM => S("nassim", l, [0, 0, -0.4], 0.1, ECH.nassim, assisBord(T, HC, ECH.nassim, { torse: 0.16, tete: [0, 0.2, 0] }), S_NASSIM, F("normal", "triste", "ferme"), { figurant: true, plus: habilleN({ neige: 1 }) });
const BORD: V3 = [-0.4, 0, -1.2];
/** Nassim, assis au bout de son lit, seul devant la lune. */
function seul(d: Donnees, T: number, l: Q, s: "lui" | "cheveux" | "temps" | "attendait"): ActeurM {
  const e = E(d), P = (o: Partial<Pose>) => assisBord(T, HC, ECH.nassim, o, 1);
  if (s === "attendait") {
    const n = T < e.nuit2 ? 0 : T < e.nuit3 ? 1 : 2, u = T - [e.c.attendait, e.nuit2, e.nuit3][n], es = k01(u, 0.12, 0.4) * (1 - k01(u, 0.62, 0.9));
    return S("nassim", l, BORD, 0.05, ECH.nassim, P([{ torse: 0.08, tete: [mel(-0.1, -0.6, es), mel(0.2, -0.05, es), 0], bg: [-0.5, 0.06, -0.8], bd: [-0.5, 0.06, -0.8] }, { torse: 0.16, tete: [mel(0.1, 0.62, es), mel(0.28, 0, es), 0], ...SERRE }, { torse: 0.12, tete: [0, mel(0.36, -0.02, k01(u, 0.1, 0.5)), 0], ...SERRE }][n] as Partial<Pose>), S_NASSIM, n === 2 ? F("normal", "triste", "doux", [0, 0], ["barbe", "cernes"], 1) : F(es > 0.4 ? "normal" : "bas", es > 0.4 ? "haut" : "triste", "ferme", [n ? 0.6 * es : -0.6 * es, 0], ["barbe", "cernes"]), { av: FR(n ? 1 : 0), plus: habilleN({ neige: [0.12, 0.5, 0.95][n] }) });
  }
  if (s === "lui") { const k = k01(T, e.lui - 0.5, e.lui - 0.1); return S("nassim", l, BORD, 0.04, ECH.nassim, P({ torse: mel(0.22, 0.03, k), tete: [0.04, mel(0.5, -0.04, k), 0], bg: [-0.42, 0.1, -0.7], bd: [-0.42, 0.1, -0.7] }), S_NASSIM, k > 0.5 ? F("normal", "triste", "doux", [0, 0], ["barbe", "cernes"]) : F("bas", "triste", "ferme", [0, 0], ["barbe", "cernes"]), { plus: habilleN({ neige: 1 }) }); }
  if (s === "cheveux") { const v = borne((T - e.glisse) / 0.75), tb = 0.02 * Math.sin(T * 37); return S("nassim", l, BORD, 0.05, ECH.nassim, P({ torse: 0.05, tete: [0.05 + 0.03 * Math.sin(T * 2), -0.05 + tb * 0.4, 0.05 + 0.1 * k01(T, e.glisse - 0.15, e.glisse + 0.1) * (1 - k01(T, e.glisse + 0.4, e.glisse + 0.7))], ...SERRE }), S_NASSIM, F(T > e.glisse + 0.1 && T < e.glisse + 0.4 ? "haut" : "normal", "triste", "doux", [0, 0], ["joues", "barbe", "cernes"], 1), { av: FR(), plus: habilleN({ neige: 1, glisse: v, secoue: Math.sin(T * 41) }) }); }
  const m = k01(T, e.traits - 0.35, e.traits + 0.1);
  return S("nassim", l, BORD, mel(0.0, -0.12, m), ECH.nassim, P({ torse: 0.05 + 0.14 * m, tete: [mel(0.02, -0.4, m), mel(-0.04, 0.34, m), 0.05 * (1 - m)], bg: [-0.5, 0.06, -0.8], bd: [-0.5, 0.06, -0.8] }), S_NASSIM, F(m > 0.5 ? "bas" : "normal", m > 0.5 ? "triste" : "haut", "doux", [m > 0.5 ? -0.4 : 0, m > 0.5 ? -0.3 : 0], ["joues", "barbe", "cernes"], 1), { ouv: dit(d, T, 8, 0, 11), mains: { d: [0.1, 1.08, -1.6] }, kMains: k01(T, e.c.temps - 1, e.c.temps - 0.5), plus: habilleN({ neige: 0.5 }) });
}
/** Les deux frères, chacun au bord de son lit. */
function duo(d: Donnees, T: number, li: Q, ln: Q, s: "revoir" | "chiale" | "colle"): ActeurM[] {
  const e = E(d), ch = s === "chiale" ? 1 : s === "colle" ? 1 - k01(T, e.c.colle + 0.1, e.c.colle + 0.6) : 0, x = 0.86 + ecart(d, T), ou = s === "revoir" ? dit(d, T, 10, 0, 4) : s === "chiale" ? dit(d, T, 10, 5, 10) : 0;
  const hI = { torse: mel(0.08, 0.13, ch), tete: [mel(0.1, 0.0, ch), mel(0.02, 0.0, ch), -0.06 * ch] as V3 }, hN = { torse: mel(0.12, 0.13, ch), tete: [mel(-0.08, 0.05, ch), mel(0.3, 0.12, ch), 0.05 * ch] as V3 };
  const p1 = tailleur(T, HC, ECH.ilyes, { ...hI, bg: [-0.5, 0.08, -0.9], bd: [-0.5, 0.08, -0.9] }), p2 = tailleur(T, HC, ECH.nassim, { ...hN, bg: [-0.6, 0.05, -0.95], bd: [-0.6, 0.05, -0.95] }, 1.7), ryI = mel(0.7, 0.72, ch), ryN = -mel(0.62, 0.62, ch);
  const nk = s === "revoir" ? 0.7 : 0.45, fN = s === "revoir" ? F("bas", "triste", "triste", [-0.3, -0.2], ["barbe", "cernes"], 1) : F(T > e.larme ? "ferme" : "normal", "triste", "doux", [-0.4, 0], ["barbe", "joues"], 2);
  const fI = s === "revoir" ? F("grand", "triste", "triste", [0.5, 0.1], ["joues"], 1) : F("grand", "triste", s === "chiale" && T > e.gele - 0.2 ? "doux" : "triste", [0.5, 0.15], ["joues"], 2);
  const pI: V3 = [-0.42, 0, -0.2], pN: V3 = [0.42, 0, -0.2];
  if (s !== "colle") return [S("ilyes", li, pI, ryI, ECH.ilyes, p1, S_ILYES, fI, { plus: habilleI({ nu: true, givre: 0.5 }), etat: { touche: ["nassim"] } }), S("nassim", ln, pN, ryN, ECH.nassim, p2, S_NASSIM, fN, { ouv: ou, plus: habilleN({ neige: nk }), etat: { touche: ["ilyes"] } })];
  // il se lève à genoux, tend les bras, passe le pont de couettes, tombe dans les bras de son frère
  const g = k01(T, e.saute - 0.45, e.saute - 0.08), v = borne((T - e.saute) / 0.42), a = k01(T, e.saute + 0.3, e.saute + 0.55), M0 = li.M, x0 = -x + 0.42, x1 = x - 0.42 - 0.94;
  const pas: V3 = [mel(x0 + 0.1 * g, x1, lisse(v) * 0.6 + v * 0.4), 4.2 + 0.62 * Math.sin(PI * v) * (v < 1 ? 1 : 0) + 0.05 * Math.sin(T * 3.4), mel(0.2, 0.22, v)], ry = mel(mel(ryI, 0.95, v), 0.42, a);
  const haut: Pose = { y: HC / ECH.ilyes - 0.36 + 0.0, torse: mel(0.02, 0.04, a), roulis: -0.1 * a, tete: [mel(0, -0.2, a), mel(0, -0.04, a), mel(0, -0.2, a)], jg: mixM([0.05, 0.07, 1.62], [-0.55, 0.05, 1.3], v < 1 ? Math.sin(PI * v) : 0), jd: mixM([0.05, 0.07, 1.62], [0.5, 0.05, 1.2], v < 1 ? Math.sin(PI * v) : 0), bg: mixM([-1.5, 0.1, -0.25], [-0.6, 0.12, -0.9], a), bd: mixM([-1.5, 0.1, -0.25], [-0.75, -0.02, -1.2], a) };
  void M0;
  const I = acteur("ilyes", pas, ry, ECH.ilyes, mixP(p1, haut, g), S_ILYES, v > 0 && v < 1 ? F("grand", "inquiet", "o", [0.3, 0], ["joues"], 1) : a > 0.4 ? F("ferme", "doux", "sourire", [0, 0], ["joues"], 2) : fI, { posture: "assis", etat: { enLair: true, touche: ["nassim"], saisit: ["montant", "longeron", "panneau-lit"] }, plus: habilleI({ nu: true, givre: 0.3 * (1 - a) }) });
  const o = k01(T, e.saute - 0.2, e.saute + 0.1), pn = mixP(p2, tailleur(T, HC, ECH.nassim, { torse: 0.04, roulis: 0.08 * a, tete: [mel(0, 0.16, a), mel(-0.02, 0.06, a), mel(0, 0.2, a)], bg: mixM([-1.3, 0.35, -0.3], [-0.75, 0.0, -1.3], a), bd: mixM([-1.3, 0.35, -0.3], [0.25, 0.95, -0.5], a) }, 1.7), o);
  return [I, S("nassim", ln, [mel(0.36, 0.2, a), 0, -0.2], mel(mel(ryN, -0.85, o), -0.3, a), ECH.nassim, pn, S_NASSIM, a > 0.4 ? F("ferme", "doux", "sourire", [0, 0], ["joues", "barbe"], 2) : o > 0.4 ? F("grand", "haut", "o", [-0.3, 0], ["joues", "barbe"], 1) : F("normal", "triste", "doux", [-0.4, 0], ["joues", "barbe"], 1), { plus: habilleN({ neige: 0.45 * (1 - k01(T, e.choc, e.choc + 0.3)) }), etat: { touche: ["ilyes"] } })];
}
/** Ils dorment déjà, sous les deux couettes réunies. */
function dorment(T: number, li: Q, ln: Q): ActeurM[] {
  const D = (id: "ilyes" | "nassim", l: Q, st: Style, z: number, x: number, t: V3, f: Face, plus: OptA["plus"]): ActeurM => sur(id, l.M, l.ry, { p: [x, HC + 0.18, z], ry: PI, rx: -PI / 2 }, ECH[id], dos(T, { torse: 0.12, tete: t, bg: [0.0, -0.08, -0.05], bd: [0.0, -0.08, -0.05] }, x * 3), st, f, { posture: "couche", plus });
  return [D("ilyes", li, S_ILYES, -0.58, -0.2, [-0.45, 0.22, -0.2], F("ferme", "doux", "doux", [0, 0], ["joues"]), habilleI()), D("nassim", ln, S_NASSIM, -1.2, 0.1, [0.42, 0.2, 0.16], F("ferme", "doux", "doux", [0, 0], ["joues", "barbe"]), habilleN())];
}
/** Le matin, assis au bout des lits recollés, ils nous regardent. */
function matin(d: Donnees, T: number, li: Q, ln: Q, s: "abonne" | "question", lc?: Q): ActeurM[] {
  const e = E(d), qn = s === "question", c = k01(T, e.abonne + 0.1, e.abonne + 0.4) * (1 - k01(T, e.abonne + 1.7, e.abonne + 2.1)), r = k01(T, e.demain, e.demain + 0.4), n = qn ? k01(T, e.paix - 0.1, e.paix + 0.4) : 0, cl = (T * 0.31) % 1 > 0.955 && T < e.paix;
  const pI = assisBord(T, HC, ECH.ilyes, { torse: 0.03, tete: [qn ? mel(0.05, 0.0, n) : mel(0.02, 0.3, r * (1 - k01(T, e.demain + 1.2, e.demain + 1.6))), -0.06, qn ? mel(0.0, 0.16, n) : 0.03], bd: mixM([-0.5, 0.06, -0.8], [-2.65, 0.35, -0.35 + 0.35 * Math.sin(T * 9)], c), bg: [-0.5, 0.02, -0.8] }), pN = assisBord(T, HC, ECH.nassim, { torse: 0.04, tete: [qn ? -0.02 : mel(0.0, -0.3, r * (1 - k01(T, e.demain + 1.2, e.demain + 1.6))), 0.02, qn ? -0.08 : -0.03], bd: [0.32, 0.98, -0.4], bg: [-0.62, 0.02, -1.35] }, 1.3);
  const A = [S("ilyes", li, [-0.2, 0, -1.22], 0.1, ECH.ilyes, pI, S_ILYES, F(cl ? "ferme" : "normal", "doux", qn ? "doux" : "sourire", [0, 0], ["joues"]), { plus: habilleI(), etat: { touche: ["nassim"] } }), S("nassim", ln, [0.02, 0, -1.2], -0.1, ECH.nassim, pN, S_NASSIM, F(cl ? "ferme" : "normal", "doux", qn ? "doux" : "sourire", [0, 0], ["joues", "barbe"]), { av: { g: [-0.08, 0.42, 0.85], r: 0.12 }, plus: habilleN({ plus: (L, sq) => bol(L, sq) }), etat: { touche: ["ilyes"] } })];
  if (lc) { const w = k01(T, e.dormir + 0.1, e.dormir + 0.5); A.push(S("colette", lc, [0.05, 0, 0.35], 0.1, ECH.colette, allonge(T, HC, ECH.colette, { torse: 0.05 + 0.1 * w, tete: [0.1, mel(-0.12, 0.2, w), 0], bg: [-0.6, 0.0, -1.2], bd: [-0.6, 0.0, -1.2] }), S_COLETTE, F("normal", w > 0.5 ? "triste" : "haut", w > 0.5 ? "doux" : "pince", [0, 0], ["rides", "lunettes"]), { ouv: w > 0.6 && T < e.dormir + 0.9 ? 1 : 0, plus: (L, sq) => { bigoudis(L, sq); }, figurant: false })); }
  return A;
}
/** Grand bol de chocolat fumant, tenu contre lui. */
function bol(L: ListeO, sq: SqP): void { const h = mainDe(sq, "g"), p = pt(h, [0, 0, 0]), M = tr(null, [p[0] - 0.02, p[1] + 0.13, p[2] + 0.16]); cy(L, [0, 0, 0], [0.48, 0.24, 0.48], "#F4EFE4", "lisse", undefined, M, undefined, false); cy(L, [0, 0.03, 0], [0.49, 0.06, 0.49], "#3E7C8C", "lisse", undefined, M, undefined, false); cy(L, [0, 0.115, 0], [0.42, 0.03, 0.42], "#6A3A1E", "lisse", undefined, M, undefined, false); }
export { G };
/** Squelette d'un acteur à l'instant T (caméras, lampes, effets). */
const memoS = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] { let m = memoS.get(d); if (!m) memoS.set(d, (m = new Map())); const k = Math.round(T * 3000); let r = m.get(k); if (!r) { if (m.size > 400) m.clear(); m.set(k, (r = gens(d, T))); } return r; }
export const sqDe = (d: Donnees, T: number, id: string): SqP | undefined => acteurs(d, T).find((a) => a.id === id)?.sq as SqP | undefined;
export const teteDe = (d: Donnees, T: number, id: string, p: V3 = [0, 0.4, 0]): V3 => { const q0 = sqDe(d, T, id); return q0 ? pt(q0.tete, p) : [0, 2, 0]; };
export { lisse };
