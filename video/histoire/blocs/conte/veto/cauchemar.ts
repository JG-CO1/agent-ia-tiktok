/**
 * LE CAUCHEMAR — un énorme tas de cubes violets à bouille RONDE : gros yeux ronds, joues roses, bouche en « o ». Il coule de l'armoire, grandit, se penche sur le
 * lit ; l'onde de l'aboiement le disperse : chaque cube file par la fenêtre et devient une étoile. Aucun hasard, aucun clignotement : tout est fonction de T. PUR.
 */
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, sp, type ListeO } from "../atelier/dessin";

const TEINTES = ["#7A4AD8", "#6A3CC4", "#8E5CEC", "#5C34AE", "#9A6CF2", "#7446CE"];
type Bloc = { p: V3; e: number; c: string; /** 0 corps, 1 tête, 2 bras gauche, 3 bras droit */ m: number };
/** Surface d'un ellipsoïde par spirale de Fibonacci : cubes serrés, tailles un peu inégales. */
function boule(R: V3, n: number, e: number, m: number, g: number, garde: (p: V3) => boolean = () => true): Bloc[] {
  const S: Bloc[] = [];
  for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, q = 0.93 + 0.1 * alea(g + i * 3), p: V3 = [Math.cos(a) * r * R[0] * q, y * R[1] * q, Math.sin(a) * r * R[2] * q]; if (garde(p)) S.push({ p, e: e * (0.8 + 0.5 * alea(g + i * 7)), c: TEINTES[Math.floor(alea(g + i * 11) * TEINTES.length)], m }); }
  return S;
}
/** Pas de cube devant le visage : la bouille est une vraie boule, lisse. */
const FACE = (p: V3): boolean => p[2] < 0.5 || Math.hypot(p[0] / 0.98, (p[1] + 0.02) / 0.9) > 0.92;
/** Tête de rayon 1 (repère du milieu de la tête), corps en goutte dessous, deux bras potelés. */
const GRAND: Bloc[] = [...boule([1.12, 1.04, 1.04], 330, 0.3, 1, 5, FACE), ...boule([1.3, 1.5, 1.05], 330, 0.34, 0, 900), ...boule([0.34, 0.62, 0.34], 60, 0.25, 2, 1700), ...boule([0.34, 0.62, 0.34], 60, 0.25, 3, 1900)];
const PETIT: Bloc[] = [...boule([1.12, 1.04, 1.04], 90, 0.55, 1, 5, FACE), ...boule([1.0, 0.9, 0.9], 60, 0.56, 0, 900), ...boule([0.3, 0.5, 0.3], 9, 0.42, 2, 1700), ...boule([0.3, 0.5, 0.3], 9, 0.42, 3, 1900)];
export type Monstre = { /** pieds */ p: V3; ry: number; /** taille : 1 = tête de 1,1 u de rayon */ e: number; /** il se penche vers l'avant 0..1 */ pen: number; T: number; /** 0 tapi dans l'armoire → 1 dehors */ sort?: number; regard?: [number, number]; surpris?: number; petit?: boolean; bras?: number; saut?: number };
/** Repères : corps et tête. */
export function reperes(m: Monstre): { corps: M4; tete: M4; brasG: M4; brasD: M4 } {
  const w = Math.sin(m.T * 2.1) * 0.03, R = tr(null, [m.p[0], m.p[1] + (m.saut ?? 0), m.p[2]], [0, m.ry, 0], m.e), corps = tr(R, [0, 1.35, 0], [0.34 * m.pen + w, 0, 0.5 * w]);
  const tete = tr(corps, [0, 1.95 - 0.16 * m.pen, 0.25 + 0.8 * m.pen], [0.26 * m.pen - w, 0.6 * w, w * 1.4]);
  const b = (s: number) => tr(corps, [s * 1.32, 0.5, 0.35], [-0.5 - 0.95 * (m.bras ?? m.pen) + 0.09 * Math.sin(m.T * 2.6 + s), 0, s * 0.5]);
  return { corps, tete, brasG: b(1), brasD: b(-1) };
}
export const teteMonstre = (m: Monstre): V3 => pt(reperes(m).tete, [0, 0, 0]);
/** Le visage : tout rond, plus étonné que méchant. */
function visage(L: ListeO, H: M4, m: Monstre): void {
  sp(L, [0, 0, 0.1], [2.16, 2.02, 2.1], "#8458E6", "tissu", undefined, H);
  const [rx, ry] = m.regard ?? [0, 0], su = m.surpris ?? 0, k = 1 + 0.16 * su;
  for (const s of [-1, 1]) {
    sp(L, [s * 0.42, 0.16, 1.0], [0.66 * k, 0.76 * k, 0.34], "#FFF6D8", "lum", undefined, H, 1.02); sp(L, [s * 0.42 + 0.11 * rx, 0.16 - 0.12 * ry, 1.12], [0.34, 0.42, 0.18], "#2A1450", "lisse", undefined, H); sp(L, [s * 0.42 + 0.11 * rx + 0.06, 0.25 - 0.12 * ry, 1.2], [0.12, 0.13, 0.05], "#FFFFFF", "lum", undefined, H, 1.2);
    sp(L, [s * 0.74, -0.22, 0.92], [0.36, 0.24, 0.22], "#F08ACB", "tissu", [0, s * 0.6, 0], H); // joues
    bx(L, [s * 0.44, 0.66 + 0.08 * su, 0.98], [0.42, 0.1, 0.14], "#4A2894", "mat", [-0.2, 0, s * (-0.2 - 0.25 * su)], H, undefined, false);
  }
  sp(L, [0, -0.38, 1.1], [mel(0.42, 0.34, su), mel(0.2, 0.44, su), 0.18], "#2A1450", "mat", undefined, H); sp(L, [0, -0.36 - mel(0.03, 0.1, su), 1.18], [0.22, 0.09, 0.06], "#F08ACB", "mat", undefined, H);
}
/** Entier : `sort` fait couler les cubes hors de l'armoire (source) jusqu'à leur place. */
export function monstre(L: ListeO, m: Monstre, source?: V3): void {
  const R = reperes(m), M = [R.corps, R.tete, R.brasG, R.brasD], S = m.petit ? PETIT : GRAND, so = m.sort ?? 1;
  S.forEach((b, i) => {
    const w = 0.035 * Math.sin(m.T * 2.4 + i * 1.7), q = pt(M[b.m], [b.p[0] * (1 + w), b.p[1] * (1 + w), b.p[2] * (1 + w)]);
    if (so >= 0.999 || !source) { bx(L, q, [b.e * m.e, b.e * m.e, b.e * m.e], b.c, "tissu", [0.2 * Math.sin(m.T + i), i, 0.2 * Math.cos(m.T * 1.1 + i)], null, undefined, false); return; }
    const u = lisse(borne((so * 1.5 - 0.5 * alea(i * 13)) / 1)); if (u < 0.02) return;
    const o: V3 = [source[0] + (alea(i * 3) - 0.5) * 1.2, source[1] + (alea(i * 5) - 0.3) * 2.6, source[2]], e = b.e * m.e * mel(0.35, 1, u), g = 0.5 * Math.sin(PI * u);
    bx(L, [mel(o[0], q[0], u), mel(o[1], q[1], u) + g * (alea(i) - 0.3), mel(o[2], q[2], u) + g], [e, e, e], b.c, "tissu", [i + 3 * (1 - u), i, 2 * (1 - u)], null, undefined, false);
  });
  if (so > 0.55) visage(L, tr(R.tete, [0, 0, 0], undefined, lisse((so - 0.55) / 0.35)), m);
}
/** Étoile d'arrivée d'un cube : loin dehors, étalée sur le ciel de la fenêtre. */
const etoileDe = (i: number, fen: V3): V3 => [fen[0] + (alea(i * 17) - 0.5) * 15, fen[1] + 0.2 + alea(i * 19) * 9.5 - 1.6, -17 - 5 * alea(i * 23)];
/**
 * L'éclatement : `u` = secondes depuis l'onde. Le cube est soufflé vers l'extérieur, plane un instant, puis file en ruban par la fenêtre et s'allume en étoile.
 * `lent` étire le vol pour que la dernière étoile soit posée à la fin du plan.
 */
export function eclate(L: ListeO, m: Monstre, u: number, fen: V3, source: V3, lent = 1): void {
  const R = reperes(m), M = [R.corps, R.tete, R.brasG, R.brasD];
  GRAND.forEach((b, i) => {
    const q = pt(M[b.m], b.p), d: V3 = [q[0] - source[0], q[1] - source[1] + 0.4, q[2] - source[2]], l = Math.hypot(...d) || 1, a = alea(i * 29), v = 0.8 + 1.1 * alea(i * 31);
    const t0 = 0.05 * l * 0.35, t1 = (0.2 + 0.36 * a) * lent, t2 = t1 + (0.34 + 0.16 * alea(i * 37)) * lent, t3 = t2 + (0.35 + 0.3 * alea(i * 41)) * lent;
    const k = borne((u - t0) / 0.3), s = 1 - (1 - k) ** 3, B: V3 = [q[0] + (d[0] / l) * v * s + 0.2 * (alea(i) - 0.5) * s, q[1] + (d[1] / l) * v * 0.8 * s, q[2] + (d[2] / l) * v * 0.7 * s];
    const F: V3 = [fen[0] + (alea(i * 43) - 0.5) * 0.95, fen[1] + (alea(i * 47) - 0.5) * 1.05, fen[2]], X = etoileDe(i, fen);
    let p: V3 = B, e = b.e * m.e * mel(1, 0.62, s), c = b.c, lum: number | undefined;
    if (u > t1) { const g = lisse(borne((u - t1) / (t2 - t1))), h = 0.7 * Math.sin(PI * g); p = [mel(B[0], F[0], g), mel(B[1], F[1], g) + h * 0.5, mel(B[2], F[2], g) + h * 0.35]; e = b.e * m.e * mel(0.62, 0.32, g); if (g > 0.5) { c = "#C8A8FF"; } }
    if (u > t2) { const g = 1 - (1 - borne((u - t2) / (t3 - t2))) ** 2; p = [mel(F[0], X[0], g), mel(F[1], X[1], g), mel(F[2], X[2], g)]; e = mel(b.e * m.e * 0.32, 0.1 + 0.11 * alea(i * 53), g); c = g > 0.35 ? "#FFF2C0" : "#E8D4FF"; lum = mel(0.8, 1.5, g); }
    const vr = (1 - borne((u - t2) / 0.3)) * 6 * u;
    bx(L, p, [e, e, e], c, lum === undefined ? "tissu" : "lum", [i + vr, i * 1.7, i + vr * 0.6], null, lum, false);
  });
}
/** Le ciel après : les étoiles posées, qui respirent à peine. */
export function etoiles(L: ListeO, T: number, fen: V3, n = GRAND.length): void {
  for (let i = 0; i < n; i++) { const p = etoileDe(i, fen), e = 0.1 + 0.11 * alea(i * 53); bx(L, p, [e, e, e], "#FFF2C0", "lum", [i, i * 1.7, i], null, 1.4 + 0.12 * Math.sin(T * 1.3 + i), false); }
}
