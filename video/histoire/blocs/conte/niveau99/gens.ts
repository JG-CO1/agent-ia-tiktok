/**
 * « Niveau 99 » : la ville. PUR.
 *  habitant(id, i, p, ry, pose | null, face, { n, tour }) : douze habitants (vrais personnages figurants), chacun son tour de force (`TOURS[i]`) ; `pose` null = la pose de son tour ; `n` = niveau (défaut `NIVEAUX[i]`).
 *  passants(L, [{ p, ry, i, n, … }], T) : silhouettes légères instanciées, par dizaines, à mettre dans `effets` (pas au premier plan, la physique ne les contrôle pas).
 */
import { bx, cy, sp, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { G, PI, alea, debout, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { rehausse } from "./objets";
import { acteur, gris, vide, type ActeurM, type Face, type SqP, type Style } from "./persos";

const H = (peau: string, poil: string, coupe: Style["coupe"], tenue: Style["tenue"], haut: string, bas: string, o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue, haut, bas, pied: "#4A4640", c3: "#5A86C0", ...o });
/** Douze habitants : ni rouge, ni or. */
export const HABITS: Style[] = [
  H("#EBC29E", "#3A2416", "court", "chemise", "#7FB6E4", "#4A5A7A", { carrure: 1.12 }), H("#C98E66", "#2A1812", "tresses", "robe", "#4FB8A6", "#4FB8A6", { c2: "#DDF4EC", c3: "#DDF4EC" }),
  H("#F0CDB0", "#8A5A34", "queue", "tshirt", "#8A7ADA", "#3E5A8E", { c3: "#DAD4F6" }), H("#8A5A3E", "#1A1210", "afro", "pull", "#5FAE6A", "#5A5F6E", { c2: "#D8F0DA", c3: "#D8F0DA" }),
  H("#E2B48C", "#6A4A30", "degrade", "blouse", "#7FA9C6", "#4E6F90", { c2: "#C8D8E8" }), H("#D9A880", "#5A3420", "boucles", "veste", "#3E8FA0", "#5A5244", { c2: "#EDE8DA" }),
  H("#6E4630", "#14100E", "court", "tablier", "#C6DAC8", "#4A5868", { c2: "#F4F2EC" }), H("#EBC29E", "#A8683A", "carre", "hoodie", "#6E9FE0", "#48506A", { c2: "#E6EEFA" }),
  H("#E6C4AA", "#EDEBEA", "couronne", "costume", "#8D8A7C", "#77746A", { acc: ["lunettes"], c2: "#E8E4D8" }), H("#E2B48C", "#3A2A20", "long", "robe", "#C98AC0", "#C98AC0", { c2: "#F6E2F2" }),
  H("#C98E66", "#2A1812", "meche", "maillot", "#3FA0C8", "#EDEDE6", { court: true, c2: "#E6F4FA" }), H("#F0CDB0", "#C08A4A", "couettes", "pyjama", "#A6DCEC", "#A6DCEC", { c2: "#FFFFFF", c3: "#7CC0D8" }),
];
/** Leur niveau par défaut. */
export const NIVEAUX = [23, 31, 17, 35, 27, 14, 52, 38, 33, 46, 29, 9] as const;
/** Leur tour de force, tranquillement, en cherchant quelque chose. */
export const TOURS = ["un frigo sous le bras", "une fontaine portée comme un sac", "un vélo tenu du bout du doigt", "un banc entier sur l'épaule", "une pile de six caisses", "un réverbère en guise de canne", "un piano sur la tête", "un arbre et ses racines", "une statue sous le bras", "une cabine de bain sur le dos", "un pneu de tracteur lancé d'une main", "un rocher en ballon"] as const;
const HAUT = (r = 0): [number, number, number] => [-2.95 + r, -0.04, -0.12];
/** Les bras de chaque tour. */
export function poseTour(i: number, T: number): Pose {
  const b = debout(T, i), s = 0.05 * Math.sin(T * 1.6 + i), j = ((i % 12) + 12) % 12;
  const B: Partial<Pose>[] = [{ bd: [-0.25, 0.62, -0.9] }, { bd: [-0.1, 0.2, -0.05], roulis: -0.05 }, { bd: G.pointe(-0.25 + s) }, { bd: [-2.2, 0.35, -1.9], roulis: 0.04 }, { bd: [-0.62, 0.42, -0.95] }, { bd: [-0.75, 0.25, -0.6] }, { bg: HAUT(), bd: HAUT() }, { bg: G.leve(s) }, { bg: [-0.35, 0.6, -1.2] }, { bg: [-2.1, 0.3, -1.8], bd: [-2.1, 0.3, -1.8], torse: 0.12 }, { bd: G.leve(0.25 + 3 * s) }, { bg: HAUT(s), bd: HAUT(s) }];
  return { ...b, tete: [0.5 * Math.sin(T * 0.6 + i * 1.9), 0.05 + 0.08 * Math.sin(T * 0.9 + i), 0], ...B[j] };
}
function objetTour(L: ListeO, sq: SqP, T: number, i: number): void {
  const E = sq.racine.elements, e = Math.hypot(E[0], E[1], E[2]), ry = Math.atan2(E[8], E[10]), droit = (M: M4): M4 => tr(null, pt(M, [0, -0.52, 0.06]), [0, ry, 0], e), D = droit(sq.coudeD), GA = droit(sq.coudeG), To = sq.torse; // les objets tenus restent d'aplomb
  const B = (p: V3, s: V3, c: string, k: Fam, M: M4, r?: V3) => bx(L, p, s, c, k, r, M, undefined, false), Y = (p: V3, s: V3, c: string, k: Fam, M: M4, r?: V3) => cy(L, p, s, c, k, r, M, undefined, false);
  switch (((i % 12) + 12) % 12) {
    case 0: B([-1.12, 0.35, 0.05], [0.82, 1.7, 0.8], "#EEF2F4", "lisse", To, [0.12, 0, 0.12]); B([-1.12, 0.62, 0.46], [0.74, 0.04, 0.04], "#A8B2BC", "metal", To, [0.12, 0, 0.12]); B([-0.86, 0.9, 0.48], [0.05, 0.3, 0.06], "#8A96A2", "metal", To, [0.12, 0, 0.12]); return;
    case 1: Y([-0.2, -0.75, 0], [1.3, 0.3, 1.3], "#C9D0D2", "pierre", D); Y([-0.2, -0.35, 0], [0.34, 0.8, 0.34], "#B9C2C6", "pierre", D); Y([-0.2, 0.02, 0], [0.8, 0.14, 0.8], "#C9D0D2", "pierre", D); Y([-0.2, -0.58, 0], [1.12, 0.05, 1.12], "#8ED0F0", "lisse", D); for (let k = 0; k < 5; k++) sp(L, [-0.2 + 0.3 * Math.sin(k * 1.3 + T * 2), 0.18 + 0.12 * Math.sin(T * 5 + k), 0.3 * Math.cos(k * 1.3 + T * 2)], [0.08, 0.08, 0.08], "#BFE6FA", "lisse", undefined, D); return;
    case 2: for (const z of [-0.55, 0.55]) { Y([0, 0.5, z], [0.78, 0.07, 0.78], "#3A4048", "mat", D, [0, 0, PI / 2]); Y([0, 0.5, z], [0.6, 0.075, 0.6], "#DDE6EE", "metal", D, [0, 0, PI / 2]); } B([0, 0.72, 0], [0.07, 0.08, 0.8], "#3FA0C8", "lisse", D); B([0, 0.6, 0.1], [0.07, 0.08, 0.7], "#3FA0C8", "lisse", D, [0.6, 0, 0]); B([0, 1.05, 0.5], [0.5, 0.06, 0.06], "#3A4048", "metal", D); B([0, 0.98, -0.3], [0.2, 0.07, 0.3], "#4A3A2E", "cuir", D); return;
    case 3: { const M = tr(To, [-0.62, 1.12, 0.1], [0, PI / 2, 0]); for (const z of [-0.16, 0.0, 0.16]) B([0, 0.08, z], [2.6, 0.07, 0.13], "#9A7650", "bois", M); for (const y of [0.4, 0.58]) B([0, y, -0.28], [2.6, 0.13, 0.06], "#9A7650", "bois", M); for (const x of [-1, 1]) { B([x, 0.24, -0.24], [0.08, 0.8, 0.08], "#4A545E", "metal", M); B([x, -0.12, 0.12], [0.08, 0.4, 0.08], "#4A545E", "metal", M); } return; }
    case 4: for (let k = 0; k < 6; k++) { const M = tr(To, [-1.08 + 0.05 * Math.sin(k * 2.1 + T * 0.9), 0.42 + k * 0.52, 0.42], [0, 0.12 * Math.sin(k * 1.7), 0.02 * Math.sin(T * 1.7 + k)]); B([0, 0, 0], [0.86, 0.5, 0.6], k % 2 ? "#B08A5E" : "#C29C6E", "bois", M); B([0, 0.06, 0.305], [0.5, 0.07, 0.02], "#7A5C3C", "bois", M); } return;
    case 5: Y([0, 1.2, 0], [0.13, 5.0, 0.13], "#4A5866", "metal", D); Y([0, -1.2, 0], [0.36, 0.2, 0.36], "#4A5866", "metal", D); B([0, 3.72, 0], [0.5, 0.5, 0.5], "#DCE8F0", "verre", D); B([0, 4.02, 0], [0.62, 0.1, 0.62], "#4A5866", "metal", D); sp(L, [0, 3.7, 0], [0.24, 0.24, 0.24], "#FFF0D0", "lum", undefined, D, 1.1); return;
    case 6: { const M = tr(sq.tete, [0, 1.02, 0]); B([0, 0.55, 0], [2.3, 0.95, 0.95], "#2E3440", "lisse", M); B([0, 0.4, 0.62], [2.2, 0.16, 0.4], "#2E3440", "lisse", M); B([0, 0.5, 0.63], [2.0, 0.05, 0.3], "#F6F4EC", "lisse", M); for (let k = 0; k < 10; k++) B([-0.88 + k * 0.196, 0.54, 0.56], [0.07, 0.05, 0.16], "#1E222A", "lisse", M); return; }
    case 7: { Y([0, 1.1, 0], [0.3, 2.6, 0.3], "#7A5A3E", "bois", GA); for (let k = 0; k < 9; k++) sp(L, [0.75 * Math.sin(k * 2.4), 2.6 + 0.5 * alea(k), 0.75 * Math.cos(k * 2.4)], [1.1, 0.95, 1.1], k % 2 ? "#5E9E54" : "#6FB062", "herbe", undefined, GA); for (let k = 0; k < 5; k++) B([0.16 * Math.sin(k * 1.26), -0.35, 0.16 * Math.cos(k * 1.26)], [0.07, 0.5, 0.07], "#5E4630", "bois", GA, [0.5 * Math.cos(k * 1.26), 0, -0.5 * Math.sin(k * 1.26)]); return; }
    case 8: { const M = tr(To, [1.05, 0.35, 0.05], [0.1, 0, -0.5]), c = "#C4CCD0"; B([0, 0, 0], [0.5, 0.85, 0.36], c, "pierre", M); B([0, 0.68, 0], [0.4, 0.42, 0.4], c, "pierre", M); B([0, -0.72, 0], [0.42, 0.62, 0.34], c, "pierre", M); B([0, -1.1, 0], [0.72, 0.2, 0.62], nuance(c, 0.9), "pierre", M); B([0.32, 0.5, 0], [0.16, 0.7, 0.18], c, "pierre", M, [0, 0, -0.3]); return; }
    case 9: { const M = tr(To, [0, 0.55, -0.92]); for (let k = 0; k < 6; k++) B([-0.6 + k * 0.24, 0.35, 0], [0.235, 2.1, 1.15], k % 2 ? "#F4F2EA" : "#7FB6E4", "bois", M); for (const s of [-1, 1]) B([s * 0.4, 1.52, 0], [0.98, 0.09, 1.35], "#5A7A9A", "bois", M, [0, 0, -s * 0.5]); return; }
    case 10: { const h = 1.1 + 0.9 * Math.abs(Math.sin(T * 1.7 + i)), M = tr(D, [-0.55, 0, 0]); for (const [d, z, c] of [[1.7, 0.6, "#3A3F46"], [0.8, 0.63, "#C8D0D8"]] as Array<[number, number, string]>) Y([0, h, 0], [d, z, d], c, "mat", M, [PI / 2, 0, T * 1.3]); return; }
    case 11: { const p = pt(sq.tete, [0, 0, 0]), M = tr(null, [p[0], pt(D, [0, 0, 0])[1] + 0.62, p[2]], [0.2, T * 0.4, 0]); B([0, 0, 0], [1.4, 1.1, 1.2], "#A9B2B8", "pierre", M); B([0.2, 0.3, 0.1], [0.9, 0.9, 0.9], "#B7BFC4", "pierre", M, [0.4, 0.5, 0.2]); return; }
  }
}
/** Un habitant avec son tour. `tour: false` = les mains vides. `eteint` : comme `perso`. */
export function habitant(id: string, i: number, p: V3, ry: number, pose: Pose | null, face: Face, o: Partial<ActeurM> & { rx?: number; ech?: number; n?: number; eteint?: number; tour?: boolean; T?: number } = {}): ActeurM {
  const { ech, n, eteint = 0, tour = true, T = 0, plus, ...reste } = o, j = ((i % 12) + 12) % 12, B = HABITS[j], k = Math.max(vide(n ?? NIVEAUX[j]), eteint), g = (c?: string) => (c ? gris(c, k) : undefined);
  const st: Style = { ...B, peau: gris(B.peau, 0.75 * k), poil: gris(B.poil, k), haut: gris(B.haut, k), bas: gris(B.bas, k), c2: g(B.c2), c3: g(B.c3), jupe: g(B.jupe) };
  const A = acteur(id, p, ry, ech ?? (j === 11 ? 0.66 : 0.95 + 0.1 * alea(j * 5 + 2)), pose ?? poseTour(j, T), st, face, { figurant: true, ...reste, plus: tour || plus ? (L, sq, t) => { if (tour) objetTour(L, sq, t, j); plus?.(L, sq, t); } : undefined });
  return tour ? rehausse(A, [0, 0, 0, 0, 0, 0, 1.15, 0, 0, 0, 0, 1.85][j] * A.ech!) : A;
}
/** Silhouette légère. `phase` = pas (rad) s'il marche ; `bras` : bas, leve, poing (tendu devant), baisse (tête baissée). */
export type Passant = { p: V3; ry: number; i: number; n?: number; ech?: number; phase?: number; bras?: "bas" | "leve" | "poing" | "baisse"; g?: number };
export function passants(L: ListeO, gens: Passant[], T: number, o: { visage?: boolean } = {}): void {
  gens.forEach((q, m) => {
    const st = HABITS[((q.i % 12) + 12) % 12], k = vide(q.n ?? NIVEAUX[((q.i % 12) + 12) % 12]), c = (x: string, w = 1) => gris(x, w * k), e = q.ech ?? 0.95, g = q.g ?? m * 1.7, ph = q.phase, a = ph === undefined ? 0 : 0.5, sw = ph === undefined ? 0 : Math.sin(ph), br = q.bras ?? "bas";
    const M = tr(null, [q.p[0], q.p[1] + (ph === undefined ? 0 : 0.04 * Math.abs(Math.cos(ph)) * e), q.p[2]], [0, q.ry, Math.sin(T * 0.9 + g) * 0.02], e, "YXZ");
    const B = (p: V3, s: V3, col: string, f: Fam = "tissu", r?: V3, N: M4 = M) => bx(L, p, s, col, f, r, N, undefined, false), robe = st.tenue === "robe", bas = robe ? c(st.peau, 0.75) : c(st.bas);
    for (const s of [-1, 1]) { const J = tr(M, [s * 0.23, 0.95, 0], [s * sw * a, 0, 0]); B([0, -0.42, 0], [0.4, 0.86, 0.42], bas, robe ? "peau" : "tissu", undefined, J); B([0, -0.88, 0.06], [0.44, 0.14, 0.62], c(st.pied), "cuir", undefined, J); }
    if (robe) B([0, 0.76, 0], [1.08, 0.62, 0.68], c(st.haut));
    B([0, 1.44, 0], [0.94, 1.02, 0.52], c(st.haut));
    for (const s of [-1, 1]) {
      const act = s < 0 && (br === "leve" || br === "poing"), E = tr(M, [s * 0.68, 1.84, 0], [act ? (br === "leve" ? -2.8 : -1.45) : -s * sw * a * 0.8, 0, s * 0.07]);
      B([0, -0.24, 0], [0.38, 0.6, 0.4], c(st.haut), "tissu", undefined, E); B([0, -0.64, 0], [0.31, 0.34, 0.33], c(st.peau, 0.75), "peau", undefined, E);
    }
    const Te = tr(M, [0, 1.99, 0], [br === "baisse" ? 0.55 : 0.04 * Math.sin(T * 0.7 + g), 0.14 * Math.sin(T * 0.5 + g), 0]);
    B([0, 0.4, 0], [0.8, 0.8, 0.8], c(st.peau, 0.75), "peau", undefined, Te); B([0, 0.82, -0.03], [0.9, 0.22, 0.9], c(st.poil), "mat", undefined, Te); B([0, 0.5, -0.4], [0.88, st.coupe === "long" || st.coupe === "carre" ? 0.9 : 0.55, 0.14], c(st.poil), "mat", undefined, Te);
    if (o.visage !== false) { for (const s of [-1, 1]) B([s * 0.18, 0.46, 0.405], [0.1, 0.15, 0.02], "#2A2226", "mat", undefined, Te); B([0, 0.2, 0.405], [0.2, 0.045, 0.02], "#7A4E42", "mat", undefined, Te); }
  });
}
