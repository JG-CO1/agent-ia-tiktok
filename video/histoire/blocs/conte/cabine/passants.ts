/**
 * « Cabine » — les passants de la gare : chacun est OCCUPÉ (téléphone, journal, café, balai, montre), puis réagit au moment fort avec son petit
 * décalage. PUR : tout est fonction de T. Jamais dans les plans intimes entre les jumeaux.
 */
import { PI, borne, debout, mel, pt, tr, type Pose, type V3 } from "../fleurs/poses";
import { bx, cy, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Style } from "../atelier/persos";
import { mainDe, mixP, plante, respire, saisir } from "../physique/mouvement";
import { valise } from "./lieux";

export type Occupation = "tel" | "journal" | "cafe" | "balai" | "montre";
const GENS: Array<{ st: Style; ech: number }> = [
  { st: { peau: "#8A5A3C", poil: "#1E1A1C", coupe: "tresses", tenue: "manteau", haut: "#D89A2E", bas: "#2E3446", pied: "#4A3222", c2: "#B87A1E", c3: "#F2EAD8" }, ech: 0.98 },
  { st: { peau: "#EDC29E", poil: "#C8C2B6", coupe: "tonsure", tenue: "manteau", haut: "#5A6478", bas: "#3A3A44", pied: "#2A2426", c2: "#454E60", c3: "#8A3A3A" }, ech: 1.02 },
  { st: { peau: "#C68E66", poil: "#2A1E1A", coupe: "carre", tenue: "pull", haut: "#4C8A8A", c3: "#F2E2CC", bas: "#4A3A5A", pied: "#E8E4DA" }, ech: 0.94 },
  { st: { peau: "#F2CBA8", poil: "#D8A050", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#A85A9A", c2: "#F2E2F0", bas: "#33405A", pied: "#F2EEE6" }, ech: 0.92 },
  { st: { peau: "#5E3C2A", poil: "#16121A", coupe: "chauve", tenue: "costume", haut: "#2E3A5A", bas: "#2E3A5A", pied: "#1E1A1A", c3: "#C8303C", acc: ["cravate"] }, ech: 1.04 },
  { st: { peau: "#E8B48C", poil: "#3A2A20", coupe: "court", tenue: "pull", haut: "#7A8C3A", c3: "#F2E2CC", bas: "#3E4656", pied: "#5A3E2A" }, ech: 1.0 },
  { st: { peau: "#B87C54", poil: "#2A1C16", coupe: "long", tenue: "veste", mhaut: "tissu", haut: "#C85A3C", c2: "#F2D8C0", bas: "#2E3A4E", pied: "#EDE6DA" }, ech: 0.95 },
];
const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
/** Accélère puis dépasse un peu, puis se pose (une vraie tête qui se tourne). */
const sursaut = (u: number): number => { const k = borne(u); return k >= 1 ? 1 : 1 - (1 - k) ** 3 * (1 - 1.1 * k); };
export type Passant = { i: number; p: V3; ry: number; occ: Occupation; /** instant de sa réaction */ quand?: number; /** ce qu'il regarde alors */ vers?: V3; /** « leve » : bras au ciel et recul ; « rit » : il sourit ; « tendre » : main sur le cœur */ geste?: "leve" | "rit" | "tendre" };

export function passant(o: Passant, T: number): ActeurM {
  const { i, p, ry, occ } = o, q = GENS[i % GENS.length], e = q.ech, g = i * 1.7, A = (v: V3): V3 => loc(p, ry, v), w = Math.sin(T * 1.6 + g), b = Math.sin(T * 2.7 + g);
  const r = o.quand === undefined ? 0 : sursaut((T - o.quand) / 0.34), D = (x: Partial<Pose>): Pose => plante(p, ry, e, respire({ ...debout(T, g), y: -0.012, ...x }, T, g));
  let base: Pose;
  if (occ === "tel") base = saisir(p, ry, e, D({ torse: 0.05, tete: [-0.08 + 0.05 * w, 0.26, 0.02] }), { d: A([-0.16, 1.32 + 0.015 * b, 0.5]) });
  else if (occ === "journal") base = saisir(p, ry, e, D({ torse: 0.02, tete: [0.14 * w, 0.2, 0] }), { g: A([0.34, 1.3 + 0.012 * b, 0.54]), d: A([-0.34, 1.3 - 0.012 * b, 0.54]) });
  else if (occ === "cafe") { const k = 0.5 + 0.5 * Math.sin(T * 1.1 + g), h = k * k * (3 - 2 * k); base = saisir(p, ry, e, D({ torse: 0.02 - 0.04 * h, tete: [0.18 * w, 0.06 - 0.08 * h, 0.03] }), { d: A([mel(-0.3, -0.12, h), mel(1.18, 1.42, h), 0.52]) }); }
  else if (occ === "balai") base = saisir(p, ry, e, D({ torse: 0.16 + 0.03 * b, tete: [0.1 * b, 0.24, 0] }), { g: A([0.12 + 0.12 * b, 1.02, 0.5]), d: A([-0.1 + 0.08 * b, 1.38, 0.42]) });
  else base = saisir(p, ry, e, D({ torse: 0.05, tete: [0.22 + 0.05 * w, 0.24, 0.05] }), { g: A([0.06, 1.24 + 0.01 * b, 0.46]) });
  const v = o.vers ?? A([0, 1.6, 3]), dx = v[0] - p[0], dz = v[2] - p[2], a0 = Math.atan2(dx, dz) - ry, a = Math.max(-1.05, Math.min(1.05, Math.atan2(Math.sin(a0), Math.cos(a0)))), h = Math.max(-0.42, Math.min(0.2, -(v[1] - 1.75 * e) / Math.max(1, Math.hypot(dx, dz))));
  const reagit = (): Pose => {
    const t: Partial<Pose> = { tete: [a, h, 0.04 * w] };
    if (o.geste === "leve") return D({ ...t, torse: -0.16, bg: [-2.35 + 0.12 * b, -0.25, -0.7], bd: [-2.2 - 0.12 * b, 0.25, -0.8] });
    if (o.geste === "tendre") return saisir(p, ry, e, D({ ...t, torse: 0.03 }), { d: A([0.04, 1.26, 0.4]) });
    return { ...base, tete: t.tete as V3 };
  };
  const pose = r > 0 ? mixP(base, reagit(), r) : base, f = r > 0.45 ? (o.geste === "leve" ? F("grand", "haut", "o") : F("normal", "haut", "sourire", [0, 0], ["joues"])) : occ === "montre" ? F("bas", "inquiet", "ferme", [0.1, 0.5]) : F("bas", "doux", "doux", [0, 0.45]);
  return acteur(`passant${i}`, p, ry, e, pose, q.st, f, {
    figurant: true, etat: { recule: o.geste === "leve" },
    plus: (L: ListeO, sq) => {
      const d = pt(mainDe(sq, "d"), [0, 0, 0]), G = pt(mainDe(sq, "g"), [0, 0, 0]), non = false as const;
      if (occ === "tel") bx(L, [0, 0.07, 0.1], [0.16, 0.28, 0.03], "#1E2430", "lisse", undefined, mainDe(sq, "d"), undefined, non);
      else if (occ === "journal") { const m: V3 = [(d[0] + G[0]) / 2, (d[1] + G[1]) / 2 + 0.1, (d[2] + G[2]) / 2], M = tr(null, m, [-0.25 * (1 - r), ry, Math.atan2(G[1] - d[1], Math.max(0.2, Math.hypot(G[0] - d[0], G[2] - d[2])))]); for (const s of [-1, 1]) { bx(L, [s * 0.2, 0, 0.04], [0.4, 0.52, 0.012], "#EDE7D8", "papier", [0, s * 0.24, 0], M, undefined, non); for (let k = 0; k < 4; k++) bx(L, [s * 0.2, 0.17 - k * 0.1, 0.05], [0.3, k ? 0.022 : 0.05, 0.012], "#8A8478", "mat", [0, s * 0.24, 0], M, undefined, non); } }
      else if (occ === "cafe") { cy(L, [0, 0.1, 0.06], [0.15, 0.22, 0.15], "#F2E6D0", "papier", undefined, mainDe(sq, "d"), undefined, non); cy(L, [0, 0.215, 0.06], [0.165, 0.03, 0.165], "#7A4A2A", "lisse", undefined, mainDe(sq, "d"), undefined, non); }
      else if (occ === "balai") { const z = loc(p, ry, [0.2 + 0.24 * b * (1 - r), 0.1, 0.92]), y: V3 = r > 0.5 ? loc(p, ry, [0.5, 1.4, 0.6]) : d, l = Math.hypot(y[0] - z[0], y[1] - z[1], y[2] - z[2]), c: V3 = [(y[0] + z[0]) / 2, (y[1] + z[1]) / 2, (y[2] + z[2]) / 2]; if (r < 0.5 || o.geste !== "leve") bx(L, c, [0.05, l * 1.04, 0.05], "#B8864A", "bois", [Math.atan2(Math.hypot(y[0] - z[0], y[2] - z[2]), y[1] - z[1]), Math.atan2(y[0] - z[0], y[2] - z[2]), 0], null, undefined, non); else bx(L, loc(p, ry, [0.2, 0.05, 1.0]), [0.05, 0.05, 1.4], "#B8864A", "bois", [0, ry + 0.5, 0], null, undefined, non); bx(L, [z[0], 0.07, z[2]], [0.5, 0.13, 0.13], "#D8A84A", "herbe", [0, ry, 0], null, undefined, non); }
      else { valise(L, tr(null, loc(p, ry, [-0.95, 0, 0.1]), [0, ry, 0]), "#7A4A8A", "#F2E2CC", 0.9); bx(L, [0, 0.13, 0], [0.24, 0.07, 0.24], "#D8B04A", "metal", undefined, mainDe(sq, "g"), undefined, non); }
    },
  });
}
export const PI2 = PI / 2;
