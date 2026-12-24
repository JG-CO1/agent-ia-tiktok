/** Humour-batterie — LA BATTERIE qui flotte au-dessus de chaque tête (coque blanche arrondie, borne, jauge lumineuse, pourcentage en gros) ; elle se tourne toujours vers nous. PUR. */
import { PI, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, type ListeO } from "./outils";
import { texFeuille, texHalo, texMaj, texPct } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
export const VERT = "#36C94E", ORANGE = "#FF9A2A", ROUGE = "#FF2434";
export const couleurPct = (n: number): string => (n >= 50 ? VERT : n >= 20 ? ORANGE : ROUGE);
/** Repère tourné vers la caméra, penché de `pen`. */
export const versCam = (p: V3, cam: Cam, pen = 0, k = 1): M4 => tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), pen], k);
type O = { /** jauge 0..1 (sinon pct) */ j?: number; pen?: number; /** taille */ k?: number; /** intensité de la lumière */ lum?: number; txt?: string; c?: string; feuille?: boolean; /** pleine à ras bord */ deborde?: number };
/** `p` = centre de la batterie (monde). Largeur 1,46 u × k, hauteur 0,74 u × k. */
export function batterie(L: ListeO, p: V3, cam: Cam, n: number, T: number, o: O = {}): void {
  const M = versCam(p, cam, o.pen ?? 0, o.k ?? 1), c = o.c ?? couleurPct(n), j = borne(o.j ?? n / 100, 0, 1), blanc = "#EDF1F7";
  const B = (q: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "lisse", l?: number) => bx(L, q, s, k, f, undefined, M, l, false);
  B([0, 0, 0], [1.14, 0.76, 0.36], blanc); B([0, 0, 0], [1.36, 0.54, 0.36], blanc);
  for (const x of [-1, 1]) for (const y of [-1, 1]) cy(L, [x * 0.57, y * 0.27, 0], [0.22, 0.36, 0.22], blanc, "lisse", [PI / 2, 0, 0], M, undefined, false);
  B([0.735, 0, 0], [0.13, 0.3, 0.24], "#B8C2D0", "metal");
  B([0, 0, 0.02], [1.16, 0.56, 0.35], "#121A26", "mat");
  if (j > 0.004) B([-0.54 + 0.54 * j, 0, 0.03], [1.08 * j, 0.48, 0.35], c, "lum", o.lum ?? 0.95);
  for (let i = 1; i < 4; i++) B([-0.54 + i * 0.27, 0, 0.035], [0.022, 0.5, 0.35], "#121A26", "mat");
  if (o.txt !== "") pq(L, [0, -0.005, 0.235], [1.12, 0.56], texPct(o.txt ?? `${n} %`), { M, alpha: true, brut: 0.96 });
  if (o.feuille) pq(L, [-0.72, 0.42, 0.24], [0.46, 0.46], texFeuille(), { M, alpha: true, brut: 0.95 });
  const d = o.deborde ?? 0;
  if (d > 0.01) {
    // la lumière déborde par le haut, coule sur les côtés, et des bulles d'or montent
    pq(L, [0, 0.05, -0.3], [3.0, 2.3], texHalo(), { M, alpha: true, additif: true, opac: Math.round(10 * 0.4 * d) / 10, brut: 0.8 });
    B([0, 0.4, 0.02], [1.02, 0.12, 0.34], "#8CFF8A", "lum", 1.1);
    for (let i = 0; i < 5; i++) { const x = -0.44 + i * 0.22, h = 0.1 + 0.13 * Math.abs(Math.sin(T * 2.2 + i * 1.7)); B([x, 0.4 - h / 2, 0.19], [0.15, h + 0.05, 0.06], "#8CFF8A", "lum", 1.1); }
    for (let i = 0; i < 9; i++) { const u = (T * 0.9 + i / 9) % 1, e = 0.13 * Math.sin(PI * u); sp(L, [-0.5 + 0.125 * i + 0.06 * Math.sin(T * 4 + i), 0.45 + 0.8 * u, 0.05], [e, e, e], i % 2 ? "#FFE27A" : "#A8FF9A", "lum", undefined, M, 1.2); }
  }
}
/** La barre de Papi : « MISE À JOUR » + pourcentage, jauge fine, et la roue qui tourne. */
export function miseAJour(L: ListeO, p: V3, cam: Cam, T: number, o: { bas: string; haut?: string; j: number; c?: string; roue?: number; k?: number }): void {
  const M = versCam(p, cam, 0, o.k ?? 1), c = o.c ?? "#3A8CFF";
  const B = (q: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "lisse", l?: number) => bx(L, q, s, k, f, undefined, M, l, false);
  B([0, 0, 0], [2.16, 0.86, 0.34], "#EDF1F7"); B([0, 0, 0], [1.98, 1.02, 0.34], "#EDF1F7"); for (const x of [-1, 1]) for (const y of [-1, 1]) cy(L, [x * 0.98, y * 0.42, 0], [0.2, 0.34, 0.2], "#EDF1F7", "lisse", [PI / 2, 0, 0], M, undefined, false);
  B([0, 0, 0.02], [1.98, 0.84, 0.33], "#121A26", "mat");
  B([0, -0.33, 0.03], [1.84, 0.12, 0.33], "#2A3648", "mat"); if (o.j > 0.005) B([-0.92 + 0.92 * o.j, -0.33, 0.045], [1.84 * o.j, 0.12, 0.33], c, "lum", 1.05);
  pq(L, [0, 0.08, 0.225], [1.86, 0.76], texMaj(o.haut ?? "MISE À JOUR", o.bas, o.c ? "#8CFF8A" : "#FFE03A"), { M, alpha: true, brut: 0.96 });
  const r = o.roue ?? 0; if (r > 0.02) for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, q = (((T * 1.1 - i / 8) % 1) + 1) % 1, e = mel(0.17, 0.08, q) * r; sp(L, [0.36 * Math.sin(a), 0.98 + 0.36 * Math.cos(a), 0.02], [e, e, e], q < 0.5 ? "#8CC0FF" : "#3A6AB0", "lum", undefined, M, mel(1.2, 0.6, q)); }
}
/** Point au-dessus d'une tête (matrice de la tête), à `h` u du sommet du crâne : la batterie suit la tête avec un léger flottement. */
export const surTete = (tete: M4, T: number, g = 0, h = 0.62, ech = 1): V3 => { const q = pt(tete, [0, 0.45, 0]); return [q[0], q[1] + (0.45 + h) * ech + 0.035 * Math.sin(T * 2.1 + g), q[2]]; };
