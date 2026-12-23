/** Lieu « voyage » : aides de jeu (debout, assis, marche, mains posées), gants lisses, personnages secondaires, petits objets. PUR. */
import { nuance } from "../../../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { PI, alea, debout, k01, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, plante, regarde, saisir, squelette, suit, type Trajet } from "../../../physique/mouvement";
import { ALI, LUI } from "../../commun";
import { texEcharpe } from "./toile";

export { F };
export type { ActeurM, Face, Style };
export const E1 = 0.97;
/** Point du repère d'un corps (pieds, lacet) vers le monde. */
export const loc = (p: V3, ry: number, v: V3, e = 1): V3 => [p[0] + (Math.cos(ry) * v[0] + Math.sin(ry) * v[2]) * e, p[1] + v[1] * e, p[2] + (-Math.sin(ry) * v[0] + Math.cos(ry) * v[2]) * e];
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const m3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const teteDe = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]);

export type Opt = { g?: number; regard?: V3; bg?: Mb; bd?: Mb; torse?: number; roulis?: number; y?: number; tete?: [number, number, number]; ouv?: number; ecart?: number; /** mains posées sur des points du monde */ mains?: { g?: V3; d?: V3 }; kM?: number } & Partial<ActeurM>;
function finir(base: Pose, p: V3, ry: number, ech: number, T: number, o: Opt): Pose {
  const { g = 0, regard, bg, bd, torse, roulis, tete } = o, s = Math.sin(T * 1.7 + g);
  let q: Pose = { ...base, torse: (torse ?? base.torse ?? 0.02) + 0.012 * s, roulis: roulis ?? 0, tete: tete ?? (regard ? regarde(p, ry, ech, regard) : [0.04 * Math.sin(T * 0.7 + g), 0.01, 0]), bg: bg ?? base.bg, bd: bd ?? base.bd };
  if (o.mains) q = saisir(p, ry, ech, q, o.mains, o.kM ?? 1);
  return q;
}
const reste = (o: Opt): Partial<ActeurM> => { const { g, regard, bg, bd, torse, roulis, y, tete, ecart, mains, kM, ...r } = o; void [g, regard, bg, bd, torse, roulis, y, tete, ecart, mains, kM]; return r; };
/** Debout, pieds plantés, qui respire et regarde quelque chose. */
export function tient(id: string, p: V3, ry: number, ech: number, style: Style, face: Face, T: number, o: Opt = {}): ActeurM {
  const b = plante(p, ry, ech, { ...debout(T, o.g ?? 0), y: (o.y ?? 0) - 0.015, torse: o.torse ?? 0.02, roulis: o.roulis ?? 0 }, o.ecart);
  return acteur(id, p, ry, ech, finir(b, p, ry, ech, T, o), style, face, { ouv: o.ouv ?? 0, ...reste(o) });
}
/** Assis sur une assise à `h`. */
export function assis(id: string, p: V3, ry: number, ech: number, h: number, style: Style, face: Face, T: number, o: Opt = {}): ActeurM {
  const b = assisSur(T, h, ech, o.g ?? 0), bas: V3 = [p[0], p[1] - 0.62, p[2]];
  return acteur(id, p, ry, ech, finir(b, p, ry, ech, T, { ...o, tete: o.tete ?? (o.regard ? regarde(bas, ry, ech, o.regard) : undefined) }), style, face, { posture: "assis", ouv: o.ouv ?? 0, ...reste(o) });
}
/** Marche (ou court) sur un trajet, pieds posés. */
export function marche(id: string, j: Trajet, T: number, ech: number, style: Style, face: Face, o: Opt & { haut?: Partial<Pose>; amp?: number } = {}): ActeurM {
  const { haut, amp, ...r } = o, m = suit(j, T, ech, undefined, { haut, amp, g: o.g, regard: o.regard });
  let pose = m.pose; if (o.tete) pose = { ...pose, tete: o.tete };
  if (o.mains) pose = saisir(m.p, m.ry, ech, pose, o.mains, o.kM ?? 1);
  return acteur(id, m.p, m.ry, ech, pose, style, face, { ouv: o.ouv ?? 0, ...reste(r) });
}
/** Mains qui applaudissent devant la poitrine. */
export function bravo(p: V3, ry: number, ech: number, T: number, g = 0, h = 1.5): { g: V3; d: V3 } {
  const u = 0.2 + 0.2 * Math.abs(Math.sin(T * 9.5 + g * 1.7));
  return { g: loc(p, ry, [u, h, 0.72], ech), d: loc(p, ry, [-u, h, 0.72], ech) };
}
export const crie = (T: number, g: number): 0 | 1 | 2 => ([2, 1, 2, 2, 1, 2] as const)[Math.floor(T * 6 + g * 2.3) % 6];

// ------------------------------------------------------------------ Gants lisses (même volume que ceux du moteur, sans boîte qui perce la boule)
const sans = new WeakMap<Style, Style>();
export function ganter(a: ActeurM): ActeurM {
  if (!a.style.acc?.includes("gants")) return a;
  let st = sans.get(a.style);
  if (!st) sans.set(a.style, (st = { ...a.style, acc: a.style.acc.filter((x) => x !== "gants") }));
  const c = a.style.c3 ?? "#B8262E", plus = a.plus;
  return { ...a, style: st, plus: (L, sq, T) => {
    for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) {
      sp(L, [0, -0.53, 0.03], [0.55, 0.52, 0.59], c, "lisse", undefined, k); sp(L, [-s * 0.215, -0.43, 0.17], [0.19, 0.33, 0.23], nuance(c, 1.1), "lisse", [0.35, 0, s * 0.12], k);
      cy(L, [0, -0.53, 0.03], [0.558, 0.016, 0.598], nuance(c, 0.62), "lisse", [0.12, 0, 0], k, undefined, false); bx(L, [0, -0.29, 0], [0.43, 0.19, 0.44], "#E2DCCE", "mat", undefined, k, undefined, false); bx(L, [0, -0.29, 0], [0.44, 0.05, 0.45], c, "lisse", undefined, k, undefined, false);
    }
    plus?.(L, sq, T);
  } };
}

// ------------------------------------------------------------------ Qui est qui
const C1 = "#F0C8A4", C2 = "#E8B48C", C3 = "#D8A070", B1 = "#8E5E40", B2 = "#7A5038", B3 = "#A9714A", B4 = "#6A4630";
const costume = (peau: string, poil: string, coupe: Style["coupe"], haut: string, c3: string, acc: Style["acc"] = ["cravate"], o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue: "costume", haut, bas: nuance(haut, 0.86), pied: "#1E1A18", c2: "#EDE6D6", c3, acc, ...o });
export const QUI = {
  /** à la maison, 1960 */ maison: { ...ALI.jeune, tenue: "chemise", haut: "#E9C46A", bas: "#3E5A7A", c2: "#FFF3D8" } as Style,
  /** à l'aéroport : blazer bleu nuit, sans médaille */ depart: { ...ALI.medaille, acc: [], haut: "#2E4C92", bas: "#CFC4AC" } as Style,
  /** à Rome : le même blazer */ rome: { ...ALI.medaille, acc: [], haut: "#2E4C92", bas: "#E0D6C0" } as Style,
  /** conférences d'avant-combat : veste claire, nœud papillon */ presse: { ...ALI.jeune, tenue: "costume", haut: "#8FA9CF", bas: "#5E7399", pied: "#1E1A18", c2: "#FFFFFF", c3: "#C8262E", acc: ["noeud"] } as Style,
  /** le même, gants rouges : il raconte en images */ piqueur: { ...ALI.jeune, tenue: "costume", haut: "#8FA9CF", bas: "#5E7399", pied: "#1E1A18", c2: "#FFFFFF", c3: "#D0222C", acc: ["gants"] } as Style,
  /** 26 février 1964 : costume sombre, cravate */ sobre: { ...ALI.costume, haut: "#3A4056", bas: "#33384A", c3: "#7A2A34", carrure: 1 } as Style,
  mere: { peau: B3, poil: "#1A1210", iris: "#3A2416", coupe: "chignon", tenue: "robe", haut: "#6A8AB0", bas: "#6A8AB0", pied: "#4A3020", c2: "#F4EEDF", c3: "#C8505A" } as Style,
  /** l'entraîneur : c'est le policier de la petite salle */ coach: { peau: "#EBC09C", poil: "#6A5440", iris: "#4A6A8A", coupe: "degrade", tenue: "chemise", haut: "#4A6EA2", bas: "#22304E", pied: "#1A1A20", c2: "#3A5A8A", bras: true, carrure: 1.1 } as Style,
  hotesse: { peau: C2, poil: "#7A4A2A", coupe: "chignon", tenue: "robe", haut: "#D0663E", bas: "#D0663E", pied: "#3A2622", c2: "#F6E8CC", c3: "#D0663E", acc: ["beret"] } as Style,
  vendeur: { peau: C3, poil: "#8E8478", coupe: "degrade", tenue: "chemise", haut: "#8A8A5A", bas: "#5A5236", pied: "#2A2018", c2: "#B8B070", carrure: 1.12 } as Style,
  piste1: { peau: C1, poil: "#5A4030", coupe: "court", tenue: "salopette", haut: "#E8E0CC", bas: "#4A6A9A", pied: "#2A2622", c2: "#E8E0CC", c3: "#E0A02E", acc: ["casquette"] } as Style,
  piste2: { peau: B1, poil: "#1A1412", coupe: "court", tenue: "salopette", haut: "#D8CDB4", bas: "#5A6A4A", pied: "#2A2622", c2: "#D8CDB4", c3: "#C8502E", acc: ["casquette"] } as Style,
};
/** Passagers de 1960 : cinq personnes ordinaires. */
export const PASSAGERS: Style[] = [
  costume(C1, "#5A4636", "degrade", "#6A7488", "#8E3A3A"), { peau: C2, poil: "#B8703A", coupe: "carre", tenue: "robe", haut: "#6A9A8A", bas: "#6A9A8A", pied: "#3A2622", c2: "#F4EEDF", acc: ["boucles"] },
  costume(B1, "#1A1412", "court", "#7A6A52", "#3A5A8A", ["cravate", "lunettes"]), { peau: B3, poil: "#1E1614", coupe: "chignon", tenue: "manteau", haut: "#B8506A", bas: "#5A3A4A", pied: "#2A1E1E", c2: "#F0E0C8", c3: "#F0E0C8" },
  costume(C3, "#8E8A84", "couronne", "#4E5A72", "#B8903A"), { peau: C1, poil: "#D8B070", coupe: "queue", tenue: "pull", haut: "#E8C06A", bas: "#5A6A8A", pied: "#3A2A22", c2: "#FFF6E0", c3: undefined },
  costume(C2, "#2A2220", "court", "#56707A", "#7A3A5A"), costume(B2, "#17110F", "court", "#8A5A4A", "#E0B04A"), { peau: C2, poil: "#8A5E34", coupe: "chignon", tenue: "robe", haut: "#8A7AB0", bas: "#8A7AB0", pied: "#3A2622", c2: "#F4EEDF" },
];
/** Athlètes du village : survêtements unis de toutes les couleurs, aucun pays. */
export const ATHLETES: Style[] = ([
  [C1, "#D8B070", "queue", "#D8503E", "#F6F0E0"], [B4, "#120E0C", "afro", "#3E9A6A", "#F2D04A"], [C3, "#1E1614", "court", "#3E6AB0", "#F6F0E0"], [C2, "#8A4A2A", "boucles", "#F0A83A", "#7A2A2A"], [B2, "#17110F", "court", "#8A5AA8", "#F6E6C0"], ["#F2D0A8", "#17171C", "carre", "#E8E2D2", "#C83A32"],
  [B1, "#1A1412", "tresses", "#2EA0A8", "#F6F0E0"], [C1, "#5A4030", "degrade", "#5A7A3A", "#F2E6C0"], [C3, "#2A1E18", "couettes", "#E07A9A", "#F6F0E0"], [B3, "#1E1614", "degrade", "#C85A2E", "#F2E6C0"], ["#EFC49A", "#17171C", "court", "#4A5AA0", "#F2B84A"], [C2, "#C88A4A", "long", "#7AB0D8", "#F6F0E0"],
] as Array<[string, string, Style["coupe"], string, string]>).map(([peau, poil, coupe, haut, c2]) => ({ peau, poil, coupe, tenue: "hoodie", haut, bas: nuance(haut, 0.82), pied: "#F0ECE2", c2, c3: c2 }) as Style);
/** Journalistes des années soixante. */
export const PRESSE: Style[] = [
  costume(C1, "#6A5440", "degrade", "#8A6A48", "#3E5A7A", ["cravate", "chapeau"], { c3: "#6A4A30" }), costume(C2, "#2A2220", "court", "#5E6A7E", "#A83A3A", ["cravate", "lunettes"]), costume(B1, "#17110F", "court", "#6E7A5A", "#D8A03A"),
  { peau: C2, poil: "#A8502E", coupe: "carre", tenue: "veste", haut: "#3E8A84", bas: "#2E4A52", pied: "#2A1E1E", c2: "#F4EEDF", jupe: "#2E4A52", acc: ["boucles"] } as Style, costume(C3, "#B8B2A8", "couronne", "#7A5A6A", "#E0B04A", ["noeud"]), costume(B3, "#1A1412", "degrade", "#A87A4A", "#2E4A6A", ["cravate", "chapeau"], { c3: "#4A3626" }), costume(C1, "#C89A5A", "meche", "#4E5E8A", "#C8502E"),
];
export { LUI };

// ------------------------------------------------------------------ Objets
/** Valise de cuir, poignée en haut. `M` = centre de la poignée, face vers +z. */
export function valise(L: ListeO, M: M4, s: V3 = [1.15, 0.78, 0.34], c = "#A8683A"): void {
  bx(L, [0, -s[1] / 2 - 0.1, 0], s, c, "cuir", undefined, M, undefined, false); for (const x of [-1, 1]) { bx(L, [x * s[0] * 0.3, -s[1] / 2 - 0.1, 0], [0.1, s[1] + 0.02, s[2] + 0.03], nuance(c, 0.62), "cuir", undefined, M, undefined, false); bx(L, [x * s[0] * 0.3, -0.26, s[2] / 2 + 0.02], [0.13, 0.1, 0.03], "#E0B85A", "metal", undefined, M, undefined, false); }
  bx(L, [0, -s[1] / 2 - 0.1, 0], [s[0] + 0.01, 0.03, s[2] + 0.02], nuance(c, 0.5), "mat", undefined, M, undefined, false);
  bx(L, [0, 0, 0], [0.36, 0.06, 0.09], nuance(c, 0.55), "cuir", undefined, M, undefined, false); for (const x of [-1, 1]) bx(L, [x * 0.17, -0.06, 0], [0.05, 0.12, 0.08], nuance(c, 0.55), "cuir", undefined, M, undefined, false);
}
/** Le parachute : gros sac de toile kaki, rabats, sangles, poignée rouge. `M` = centre du sac, dos (plaqué au corps) vers +z. */
export function parachute(L: ListeO, M: M4, e = 1, tex?: Parameters<typeof pq>[3]): void {
  const V = "#7C8450", B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "tissu", r?: V3) => bx(L, [p[0] * e, p[1] * e, p[2] * e], [s[0] * e, s[1] * e, s[2] * e], c, k, r, M, undefined, false);
  B([0, 0, 0], [1.24, 1.12, 0.46], V); B([0, 0.06, -0.24], [1.06, 0.86, 0.12], nuance(V, 1.12)); B([0, 0.52, -0.05], [1.1, 0.24, 0.5], nuance(V, 0.9), "tissu", [0.14, 0, 0]); B([0, -0.58, 0], [1.04, 0.16, 0.42], nuance(V, 0.78));
  for (const x of [-1, 1]) { B([x * 0.38, 0.02, -0.27], [0.1, 1.16, 0.1], "#C9B27A", "tissu"); B([x * 0.38, -0.22, -0.325], [0.15, 0.13, 0.03], "#D8D4C4", "metal"); B([x * 0.635, 0.05, 0], [0.05, 0.6, 0.3], nuance(V, 0.72)); }
  B([0, -0.14, -0.31], [1.0, 0.1, 0.05], "#C9B27A", "tissu"); if (tex) pq(L, [0, 0.2 * e, -0.306 * e], [0.72 * e, 0.24 * e], tex, { M, r: [0, PI, 0] });
  // la poignée rouge, sur le côté
  B([0.72, 0.1, 0.04], [0.09, 0.26, 0.2], "#D0222C", "lisse"); B([0.68, 0.1, 0.04], [0.05, 0.14, 0.1], "#8A8E96", "metal");
}
/** Harnais du parachute porté, avec le sac dans le dos : à donner en `plus`. */
export const porteParachute = (tex?: Parameters<typeof pq>[3]): NonNullable<ActeurM["plus"]> => (L, sq) => {
  const T0 = sq.torse; parachute(L, tr(T0, [0, 0.56, -0.5]), 1, tex);
  for (const s of [-1, 1]) { bx(L, [s * 0.3, 0.5, 0.275], [0.13, 0.98, 0.05], "#C9B27A", "tissu", undefined, T0, undefined, false); bx(L, [s * 0.3, 1.01, -0.02], [0.13, 0.05, 0.62], "#C9B27A", "tissu", undefined, T0, undefined, false); bx(L, [s * 0.3, 0.66, 0.31], [0.19, 0.15, 0.04], "#D8D4C4", "metal", undefined, T0, undefined, false); }
  bx(L, [0, 0.5, 0.285], [0.6, 0.12, 0.05], "#C9B27A", "tissu", undefined, T0, undefined, false); cy(L, [0, 0.5, 0.33], [0.24, 0.06, 0.24], "#D8D4C4", "metal", [PI / 2, 0, 0], T0, undefined, false); sp(L, [0, 0.5, 0.36], [0.1, 0.1, 0.06], "#D0222C", "lisse", undefined, T0);
  bx(L, [0, 0.08, 0.275], [0.98, 0.13, 0.05], "#C9B27A", "tissu", undefined, T0, undefined, false);
};
/** Écharpe de maire en travers de la poitrine. */
export const echarpe: NonNullable<ActeurM["plus"]> = (L, sq) => {
  const T0 = sq.torse; pq(L, [0.02, 0.52, 0.315], [1.24, 0.23], texEcharpe(), { M: T0, r: [0, 0, -0.62], rug: 0.8 }); bx(L, [0.02, 0.52, 0.295], [1.24, 0.23, 0.03], "#F0B82E", "tissu", [0, 0, -0.62], T0, undefined, false); bx(L, [-0.44, 0.86, 0], [0.24, 0.24, 0.58], "#F0B82E", "tissu", [0, 0, -0.3], T0, undefined, false);
  sp(L, [0.5, 0.16, 0.32], [0.24, 0.24, 0.1], "#2E6A9A", "lisse", undefined, T0); for (const s of [-1, 1]) bx(L, [0.5 + s * 0.06, -0.04, 0.32], [0.1, 0.32, 0.03], "#2E6A9A", "tissu", [0, 0, s * 0.18], T0, undefined, false);
};
/** Épinglettes : formes simples de couleur (rond, étoile, losange, barre). */
export function epingle(L: ListeO, M: M4, i: number, e = 1): void {
  const C = ["#E23A3A", "#F2C23C", "#3E8AD0", "#4AA868", "#F07A2E", "#F4F0E4", "#9A5AC0", "#2EB0B0"], c = C[i % 8], d = C[(i + 3) % 8], R: V3 = [PI / 2, 0, 0], z = 0.03 * e;
  cy(L, [0, 0, 0], [0.19 * e, 0.035 * e, 0.19 * e], "#F2C450", "metal", R, M, undefined, false);
  if (i % 4 === 0) { cy(L, [0, 0, z * 0.6], [0.16 * e, 0.03 * e, 0.16 * e], c, "lisse", R, M, undefined, false); sp(L, [0, 0, z], [0.07 * e, 0.07 * e, 0.03 * e], d, "lisse", undefined, M); }
  else if (i % 4 === 1) for (let k = 0; k < 3; k++) bx(L, [0, 0, z], [0.17 * e, 0.05 * e, 0.025 * e], c, "lisse", [0, 0, (k * PI) / 3], M, undefined, false);
  else if (i % 4 === 2) { bx(L, [0, 0, z], [0.14 * e, 0.14 * e, 0.025 * e], c, "lisse", [0, 0, PI / 4], M, undefined, false); bx(L, [0, 0, z * 1.5], [0.06 * e, 0.06 * e, 0.02 * e], d, "lisse", [0, 0, PI / 4], M, undefined, false); }
  else { cy(L, [0, 0, z * 0.6], [0.16 * e, 0.03 * e, 0.16 * e], c, "lisse", R, M, undefined, false); bx(L, [0, 0, z * 1.1], [0.15 * e, 0.045 * e, 0.02 * e], d, "lisse", undefined, M, undefined, false); }
}
/** Micro tenu à bout de bras par quelqu'un hors champ : manche de costume, main, micro. `q` = tête du micro, `o` = d'où vient le bras. */
export function microTendu(L: ListeO, q: V3, o: V3, manche: string, peau: string, bonnette: string): void {
  const l = Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) || 1, u: V3 = [(o[0] - q[0]) / l, (o[1] - q[1]) / l, (o[2] - q[2]) / l], P = (k: number): V3 => [q[0] + u[0] * k, q[1] + u[1] * k, q[2] + u[2] * k];
  sp(L, q, [0.2, 0.24, 0.2], bonnette, "laine"); tube(L, P(0.08), P(0.2), 0.17, "#C8CCD4", "metal"); tube(L, P(0.18), P(0.5), 0.09, "#3A3C44", "metal"); sp(L, P(0.42), [0.27, 0.27, 0.27], peau, "peau"); tube(L, P(0.5), P(0.62), 0.27, "#EDE6D6", "tissu"); tube(L, P(0.6), P(1.9), 0.34, manche, "tissu");
}
export const hasard = alea;
void k01; void squelette;
