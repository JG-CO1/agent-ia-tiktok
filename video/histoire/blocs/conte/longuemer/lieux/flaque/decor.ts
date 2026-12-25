/**
 * Lieu « flaque » : les décors FIXES, un par coin de plage, gardés en mémoire. La mer est vers −z, la ville vers +z. PUR.
 * Le sable est une peau mince, percée à l'endroit de la grande flaque : dessous, il y a le ciel à l'envers et le double de chacun (`objets.ts`), si bien que ce qu'on voit
 * dans l'eau est un VRAI reflet (les genoux cachent la lueur, le nuage passe derrière), pas une image collée.
 */
import { RepeatWrapping } from "three";
import { bx, cy, fondre, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";

import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { Y_PROM, dune, ville } from "../../commun";
import { barque } from "../ponton/barque";
import { COQUES } from "../ponton/decor";
import type { Ou } from "./coupe";
import { FLAQUES, YF, Y_EAU, Z_T0, Z_T1, contour, largeurA, petites, solF } from "./formes";
import { taillePlaque, texCielBas, texEclat, texPeau, texRive, texSable } from "./toile";

/** Le sable du soir, encore mouillé. */
export const SABLE_M = "#B9A078";
const EP = 0.06;
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };

/** Bande de sable solide de z0 à z1 (hauteurs de `solF`), de x0 à x1 ; `peint` : la couvre d'un carreau de rides. */
function bande(L: ListeO, x0: number, x1: number, z0: number, z1: number, c: string, peint = true): void {
  const y0 = solF(0, z0 + 1e-4), y1 = solF(0, z1 - 1e-4), a = Math.atan2(y1 - y0, z1 - z0), l = Math.hypot(z1 - z0, y1 - y0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, y = (y0 + y1) / 2;
  bx(L, [x, y - (EP / 2) * Math.cos(a), z + (EP / 2) * Math.sin(a)], [x1 - x0 + 0.04, EP, l + 0.05], c, "platre", [-a, 0, 0], null, undefined, "sable");
  if (!peint) return;
  const t = texSable(c).clone(); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set((x1 - x0) / 6, l / 6); t.offset.set(((x0 / 6) % 1 + 1) % 1, 0); t.needsUpdate = true;
  pq(L, [x, y + 0.012, z], [x1 - x0, l], t, { r: [-PI / 2 - a, 0, 0], rug: 0.86 });
}
/** Tout le sable, et la grande flaque percée dedans. */
function sable(L: ListeO, ou: Ou): void {
  const f = FLAQUES[ou], P = contour(f), X0 = f.c[0] - 78, X1 = f.c[0] + 78, x0 = f.c[0] - f.rx * 1.3, x1 = f.c[0] + f.rx * 1.3, z0 = f.c[1] - f.rz * 1.24, z1 = f.c[1] + f.rz * 1.24, S = SABLE_M;
  bande(L, X0, X1, -46, -8.4, "#5E5648"); bande(L, X0, X1, -8.4, -5.4, "#8A7658"); bande(L, X0, X1, -5.4, -2.6, "#9C8662"); bande(L, X0, X1, -2.6, Z_T0, "#AB946E");
  bande(L, X0, X1, Z_T0, z0, S); bande(L, X0, x0, z0, z1, S); bande(L, x1, X1, z0, z1, S); bande(L, X0, X1, z1, Z_T1, S);
  bande(L, X0, X1, Z_T1, 12, "#C6AE84"); bande(L, X0, X1, 12, 21.4, "#D2BB90");
  const n = Math.ceil((z1 - z0) / 0.075), dz = (z1 - z0) / n; // la lèvre de la flaque, rang par rang
  for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * dz, q = largeurA(P, z); for (const [a, b] of q ? [[x0, q[0]], [q[1], x1]] : [[x0, x1]]) if (b - a > 0.02) bx(L, [(a + b) / 2, YF - EP / 2, z], [b - a, EP, dz + 0.01], S, "sans", undefined, null, undefined, "sable"); }
  const B = contour(f, 1, 96); // un bourrelet de sable mouillé suit le vrai contour : il cache les marches des rangs
  B.forEach((a, i) => { const b = B[(i + 1) % B.length], dx = b[0] - a[0], dz2 = b[1] - a[1]; bx(L, [(a[0] + b[0]) / 2, YF - 0.016, (a[1] + b[1]) / 2], [Math.hypot(dx, dz2) + 0.04, 0.056, 0.115], "#7A6850", "platre", [0, -Math.atan2(dz2, dx), 0], null, undefined, false); });
  const [l, p] = taillePlaque(f); pq(L, [f.c[0], YF + 0.018, f.c[1]], [l, p], texRive(f, S), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.62 });
  pq(L, [f.c[0], Y_EAU, f.c[1]], [l, p], texPeau(f), { r: [-PI / 2, 0, 0], alpha: true, brut: 1 });
}
/** Couleurs du ciel dans l'eau, soir après soir : [zénith, milieu, horizon]. */
export const CIELS: Record<Ou, [string, string, string]> = { s1: ["#2C4C94", "#5C82C4", "#D2BECE"], s2: ["#34468E", "#7A7CC0", "#EAB6A8"], s3: ["#22427E", "#4C7EB0", "#B8CCD4"], lou: ["#2E4C92", "#6680C2", "#DCBCC4"], miroir: ["#2E4C92", "#6680C2", "#DCBCC4"], compte: ["#203A7C", "#46689E", "#A4A8CC"] };

// ------------------------------------------------------------------ Ce que la mer a laissé
const COQUILLES = ["#F2D8C8", "#F6EEDC", "#E8B49A", "#D8C4DC", "#F4E4B8"];
/** Coquillage en éventail. */
export function coquille(L: ListeO, p: V3, e: number, i: number, r = 0): void { const M = tr(null, p, [0.25, r, 0.1]); for (let k = -2; k <= 2; k++) bx(L, [k * 0.045 * e, 0.03 * e, -0.01 * k * k * e], [0.05 * e, 0.05 * e, (0.26 - 0.022 * k * k) * e], COQUILLES[(i + (k & 1)) % 5], "lisse", [0, k * 0.2, 0], M, undefined, false); }
const algue = (L: ListeO, p: V3, i: number): void => { for (let k = 0; k < 5; k++) bx(L, [p[0] + 0.12 * k - 0.24, p[1] + 0.015 + 0.01 * k, p[2] + 0.08 * Math.sin(k * 2 + i)], [0.34, 0.03, 0.06], k % 2 ? "#3E5E3A" : "#54703E", "herbe", [0, 0.5 * Math.sin(k * 1.7 + i), 0.05], null, undefined, false); };
const etoile = (L: ListeO, p: V3, e: number, r: number, c = "#E8703A"): void => { for (let k = 0; k < 5; k++) { const a = r + (k * 2 * PI) / 5; bx(L, [p[0] + 0.13 * e * Math.sin(a), p[1] + 0.03 * e, p[2] + 0.13 * e * Math.cos(a)], [0.1 * e, 0.06 * e, 0.25 * e], c, "tissu", [0, a, 0], null, undefined, false); } sp(L, [p[0], p[1] + 0.045 * e, p[2]], [0.17 * e, 0.1 * e, 0.17 * e], c, "tissu"); };
/** Seau et pelle oubliés. */
function seau(L: ListeO, p: V3, c: string): void { cy(L, [p[0], p[1] + 0.2, p[2]], [0.42, 0.4, 0.42], c, "lisse", [0.05, 0, 0.08], null, undefined, "seau"); cy(L, [p[0] - 0.015, p[1] + 0.4, p[2]], [0.47, 0.05, 0.47], "#F4F0E4", "lisse", [0.05, 0, 0.08], null, undefined, false); tube(L, [p[0] + 0.62, p[1] + 0.02, p[2] + 0.1], [p[0] + 0.5, p[1] + 0.62, p[2] + 0.04], 0.06, "#C8925A", "bois"); bx(L, [p[0] + 0.63, p[1] + 0.03, p[2] + 0.1], [0.2, 0.2, 0.04], "#D8343A", "lisse", [0, 0, 0.2], null, undefined, false); }
/** Château de sable à moitié repris par la mer. */
function chateau(L: ListeO, p: V3): void { const c = "#A98F66"; bx(L, [p[0], p[1] + 0.12, p[2]], [1.3, 0.26, 1.1], c, "platre", undefined, null, undefined, "chateau"); for (const [x, z, h] of [[-0.45, -0.35, 0.62], [0.45, -0.35, 0.5], [0.42, 0.34, 0.66], [-0.44, 0.34, 0.4], [0, 0, 0.86]]) { cy(L, [p[0] + x, p[1] + h / 2, p[2] + z], [0.34, h, 0.34], c, "platre", undefined, null, undefined, false); if (h > 0.45) cy(L, [p[0] + x, p[1] + h + 0.05, p[2] + z], [0.4, 0.1, 0.4], "#B89E72", "platre", undefined, null, undefined, false); } tube(L, [p[0], p[1] + 0.86, p[2]], [p[0], p[1] + 1.3, p[2]], 0.03, "#E8E0CC", "bois"); bx(L, [p[0] + 0.12, p[1] + 1.22, p[2]], [0.24, 0.15, 0.02], "#E0506A", "papier", undefined, null, undefined, false); }

/** Cailloux, coquillages, algues : nombreux au loin, soigneusement écartés des pieds. `L` déjà rempli de sable. */
function laisse(L: ListeO, ou: Ou): void {
  const f = FLAQUES[ou], P = contour(f, 1.05), pris = (x: number, z: number) => { const q = largeurA(P, z); return (q !== null && x > q[0] && x < q[1]) || (Math.abs(x - f.c[0]) < 2.5 && z > f.c[1] + f.rz * 0.8 && z < f.c[1] + f.rz + 3.2); };
  for (let i = 0; i < 230; i++) { const u = alea(i * 3 + f.g), x = f.c[0] + (alea(i * 7 + f.g) - 0.5) * (i % 3 ? 15 : 60), z = -6 + 15.5 * alea(i * 11 + f.g); if (pris(x, z)) continue; const e = 0.05 + 0.13 * u * u; sp(L, [x, solF(x, z) + 0.2 * e, z], [e * 1.5, e, e * 1.25], ["#8E8890", "#5E6070", "#B8AFA4", "#74707C", "#D8D0C0"][i % 5], "lisse", [0, u * 6, 0]); }
  for (let i = 0; i < 34; i++) { const x = f.c[0] + (alea(i * 17 + f.g) - 0.5) * 17, z = -4 + 11 * alea(i * 19 + f.g); if (pris(x, z)) continue; if (i % 4 === 3) algue(L, [x, solF(x, z), z], i); else if (i === 10 || i === 21) etoile(L, [x, solF(x, z), z], 1.1, i); else coquille(L, [x, solF(x, z) + 0.01, z], 0.8 + 0.5 * alea(i), i, i); }
  // au bord même de la flaque : trois galets à moitié dans l'eau (moitié du dessous = leur reflet), une coquille, une étoile
  const B = contour(f, 0.97, 40); for (const [i, e] of [[3, 0.34], [5, 0.2], [17, 0.26], [27, 0.4], [28, 0.24], [35, 0.18]] as const) { const [x, z] = B[i]; sp(L, [x, Y_EAU, z], [e * 1.5, e * 0.9, e * 1.2], ["#5A5E70", "#6E6C78", "#4C5064"][i % 3], "lisse", [0, i, 0]); }
  const [ex, ez] = contour(f, 1.16, 40)[31]; etoile(L, [ex, YF + 0.01, ez], 1, 0.4); const [cx2, cz2] = contour(f, 1.14, 40)[15]; coquille(L, [cx2, YF + 0.015, cz2], 1.3, 2, 0.7);
}
/** Les autres flaques : des morceaux de ciel jusqu'au bout de la plage. */
function eclats(L: ListeO, ou: Ou): void { const [, mil, hor] = CIELS[ou]; for (const q of petites(ou)) { const a = q.c[1] < Z_T0 ? Math.atan(0.062) : 0; pq(L, [q.c[0], solF(0, q.c[1]) + 0.03, q.c[1]], [q.rx * 2.6, q.rz * 2.7], texEclat(q, hor, mil), { r: [-PI / 2 - a, 0, 0], alpha: true, brut: 0.8 }); } }
/** Une barque échouée, penchée sur le sable, son amarre et son pieu. */
function echouee(L: ListeO, x: number, z: number, r: number, i: number): void { barque(L, tr(null, [x, solF(x, z) + 0.42, z], [-0.04, r, 0.13], 1.0, "YXZ"), { ...COQUES[i] }); cy(L, [x + 3.4, solF(x, z + 2) + 0.5, z + 2.2], [0.16, 1.1, 0.16], "#6E5642", "bois", [0.06, 0, 0.08], null, undefined, "pieu"); tube(L, [x + 3.35, solF(x, z + 2) + 0.9, z + 2.2], [x + 1.3, solF(x, z) + 0.75, z + 1.2], 0.05, "#C8B48A", "laine"); }

/** Le bout de dune qu'on devine au fond de la rue : rien au-dessus de z = 58 (ni la cabane, ni ses planches). */
function boutDeDune(L: ListeO): void { const D = dune(), ok = (m: { elements: ArrayLike<number> }) => m.elements[14] < 56; for (const k of ["b", "c", "s"] as const) for (const x of D[k]) if (ok(x.m)) L[k].push(x); }

export function fixe(ou: string): ListeO {
  const v = ou as Ou;
  return garder(v, (L) => {
    const f = FLAQUES[v], [zen, mil, hor] = CIELS[v]; sable(L, v); laisse(L, v); eclats(L, v); fondre(L, ville()); if (v === "miroir") boutDeDune(L);
    pq(L, [f.c[0], -30, f.c[1]], [300, 300], texCielBas(zen, mil, hor), { r: [-PI / 2, 0, 0], brut: 0.92 });
    bx(L, [f.c[0], Y_PROM - 0.05, 37], [160, 0.1, 15.2], "#CDBFA6", "pave", undefined, null, undefined, false);
    if (v === "s1") { seau(L, [f.c[0] + 4.3, YF, 5.6], "#2E8A8C"); echouee(L, 1.5, 5.2, 0.7, 2); }
    if (v === "s2") { chateau(L, [f.c[0] - 3.9, YF, 5.4]); echouee(L, 27, 6.4, -0.4, 3); }
    if (v === "s3") { echouee(L, -19.6, 6.2, 0.35, 0); seau(L, [f.c[0] + 4.6, YF, 2.2], "#E0506A"); }
    if (v === "lou" || v === "miroir") { chateau(L, [f.c[0] + 5.2, YF, 5.8]); echouee(L, -10.5, 5.6, 0.5, 4); }
    if (v === "compte") { echouee(L, -29.0, 6.8, 0.45, 2); seau(L, [f.c[0] + 4.7, YF, 5.9], "#3E6E9A"); }
  });
}
