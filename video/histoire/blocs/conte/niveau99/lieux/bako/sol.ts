/**
 * Lieu « bako » : le sol en dalles, et sa chute. PUR.
 * 36 dalles posées bord à bord au-dessus du vide, des fissures en étoile autour de l'impact. Bako tape (`tape`) : les fissures s'ouvrent, tout s'affaisse ; à `ouvre`, les branches de l'étoile partent,
 * puis le reste. Les quatre dalles sous Bako (le radeau) s'enfoncent doucement, puis lâchent (`lache`). `haut(x, z, d, T)` = dessus du sol à cet endroit (−Infinity : plus rien).
 */
import { bx, liste, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { alea, borne, lisse, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import type { Donnees } from "../../temps";
import { K } from "./coupe";
import { BORD, DALLE, DEDANS, EP, X_COIN, Z_COIN } from "./decor";

const A = 1.4, B = 1.375;
/** Le milieu de l'étoile (là où tombe le poing) ; le milieu du radeau (là où Bako a les pieds). */
export const ETOILE: V3 = [4.0, 0, 0], RADEAU: V3 = [3.0, 0, 0];
type Case = { c: V3; radeau: boolean; g: number; r: number; a: number };
const CASES: Case[] = [];
for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { if (i === 3 && (j === 0 || j === 5 || j === 7)) continue; const c: V3 = [BORD + A * (i + 0.5), 0, -5.5 + B * (j + 0.5)]; CASES.push({ c, radeau: i < 2 && (j === 3 || j === 4), g: i * 8 + j, r: Math.hypot(c[0] - ETOILE[0], c[2]), a: Math.atan2(c[2], c[0] - ETOILE[0]) }); }
for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const c: V3 = [X_COIN + A * (i + 0.5), 0, Z_COIN + B * (j + 0.5)]; CASES.push({ c, radeau: false, g: 40 + i * 2 + j, r: Math.hypot(c[0] - ETOILE[0], c[2]), a: Math.atan2(c[2], c[0] - ETOILE[0]) }); }
const caseDe = (x: number, z: number): Case | undefined => CASES.find((q) => Math.abs(x - q.c[0]) <= A / 2 + 1e-6 && Math.abs(z - q.c[2]) <= B / 2 + 1e-6);

/** L'instant où le radeau lâche. */
export const lache = (d: Donnees): number => K(d).comprenait + 0.36;
/** Le radeau : de combien il s'est enfoncé (u, négatif). */
export function yRadeau(d: Donnees, T: number): number {
  const k = K(d), l = lache(d); if (T < k.tape) return 0;
  const secoue = -0.05 * borne((T - k.tape) / 0.08), e = -0.95 * lisse((T - k.ouvre) / (l - k.ouvre)) ** 1.3;
  return T < l ? secoue + (T > k.ouvre ? e : 0) : secoue - 0.95 - 0.9 * (T - l) - 4.2 * (T - l) ** 2;
}
const DEP = (q: Case): number => 0.03 * q.r + 0.26 * Math.abs(Math.sin(q.a * 2.5 + 0.4)) + 0.06 * alea(q.g * 3) - 0.12; // les branches d'abord
/** La place d'une dalle : repère du milieu de son dessus ; null = déjà dans les nuages. */
function place(q: Case, d: Donnees, T: number): M4 | null {
  const k = K(d); if (T <= k.tape) return tr(null, q.c);
  if (q.radeau) { const y = yRadeau(d, T); if (y < -26) return null; const u = T < lache(d) ? 0 : T - lache(d), inc = -0.05 * lisse((T - k.ouvre) / 2) - 0.5 * u; return tr(tr(null, [RADEAU[0], y, RADEAU[2]], [0.12 * u, 0, inc]), [q.c[0] - RADEAU[0], 0, q.c[2] - RADEAU[2]]); }
  const s = lisse((T - k.tape - 0.03 * q.r) / 0.12), t1 = k.ouvre + DEP(q), u = T - t1, g = alea(q.g * 5), jeu = 0.05 * s * (0.4 + g);
  if (u <= 0) return tr(null, [q.c[0], -jeu, q.c[2]], [0.035 * s * (g - 0.5), 0, 0.035 * s * (alea(q.g * 9) - 0.5)]);
  const y = -jeu - 1.0 * u - 7 * u * u; if (y < -26) return null;
  return tr(null, [q.c[0] + 0.25 * u * (g - 0.3), y, q.c[2] + 0.3 * u * (alea(q.g * 7) - 0.5)], [u * (1.5 * g - 0.7), 0.3 * u * (g - 0.5), u * (1.7 * alea(q.g * 11) - 0.8)]);
}
/** Hauteur du sol sous un point : dalles, sol solide, ou rien. */
export function haut(x: number, z: number, d: Donnees, T: number): number {
  if (x <= BORD && z <= Z_COIN) return 0; if (x <= X_COIN) return 0;
  const q = caseDe(x, z); if (!q) return -Infinity; if (q.radeau) return yRadeau(d, T);
  const M = place(q, d, T); return M ? pt(M, [0, 0, 0])[1] : -Infinity;
}
/** Le sol est-il ouvert ? */
export const ouvert = (d: Donnees, T: number): boolean => T > K(d).ouvre + 0.75;

// ------------------------------------------------------------------ Les fissures : neuf branches qui partent de l'étoile, cassées en petits traits
type Trait = { p: V3; ry: number; l: number; r: number; e: number; q?: Case };
const TRAITS: Trait[] = [];
for (let i = 0; i < 9; i++) {
  let a = i * ((2 * Math.PI) / 9) + 0.25 * (alea(i * 13) - 0.5), x = ETOILE[0], z = ETOILE[2], r = 0; const n = 9 + (i % 3);
  for (let s = 0; s < n; s++) {
    const l = 0.42 + 0.3 * alea(i * 17 + s), b = a + 0.95 * (alea(i * 5 + s * 3) - 0.5), x1 = x + l * Math.cos(b), z1 = z + l * Math.sin(b), m: V3 = [(x + x1) / 2, 0, (z + z1) / 2], q = caseDe(m[0], m[2]);
    if (q || (m[0] > 0.7 && m[0] <= BORD - 0.3 && Math.abs(m[2]) < 2.6)) TRAITS.push({ p: m, ry: -b, l: l + 0.05, r, e: 1 - 0.065 * s, q });
    if (q && s > 1 && s % 3 === 0) { const f = b + (s % 2 ? 0.9 : -0.9), l2 = 0.62; const m2: V3 = [x1 + (l2 / 2) * Math.cos(f), 0, z1 + (l2 / 2) * Math.sin(f)], q2 = caseDe(m2[0], m2[2]); if (q2) TRAITS.push({ p: m2, ry: -f, l: l2, r: r + 0.4, e: 0.5, q: q2 }); }
    x = x1; z = z1; r += l; a = i * ((2 * Math.PI) / 9) + 0.5 * (b - i * ((2 * Math.PI) / 9));
  }
}
const FIXES = new Map<string, ListeO>();
/** Les dalles et leurs fissures, à l'instant T. */
export function dalles(d: Donnees, T: number): ListeO {
  const k = K(d), repos = T <= k.tape; if (repos) { const m = FIXES.get("repos"); if (m) return m; }
  const L = liste();
  for (const q of CASES) {
    const M = place(q, d, T); if (!M) continue; const c = nuance(DALLE, 0.95 + 0.09 * alea(q.g * 2 + 1)), solide = T < k.ouvre + 0.1 || q.radeau ? "sol" : false;
    bx(L, [0, -EP / 2, 0], [A + (repos ? 0 : -0.02), EP, B + (repos ? 0 : -0.02)], c, "carrelage", undefined, M, undefined, solide);
    bx(L, [0.1 * (alea(q.g) - 0.5), -EP - 0.16, 0.1 * (alea(q.g * 4) - 0.5)], [0.9 + 0.3 * alea(q.g * 6), 0.36, 0.85 + 0.3 * alea(q.g * 8)], DEDANS, "pierre", [0, alea(q.g) - 0.5, 0], M, undefined, false);
  }
  const f = lisse((T - k.tape) / 0.5);
  for (const t of TRAITS) {
    const o = borne(f * 6 - 0.55 * t.r), w = t.q ? t.e * (0.1 + 0.16 * o) : 0.05, M0 = t.q ? place(t.q, d, T) : tr(null, [0, 0, 0]); if (!M0) continue; const M = t.q ? tr(M0, [t.p[0] - t.q.c[0], 0, t.p[2] - t.q.c[2]], [0, t.ry, 0]) : tr(null, t.p, [0, t.ry, 0]);
    bx(L, [0, 0.006, 0], [t.l, 0.016, w], "#47536E", "sans", undefined, M, undefined, false);
    if (t.q || T < k.ouvre) bx(L, [0, 0.012, 0], [t.l * 0.94, 0.016, w * (0.4 + 0.25 * o)], "#DDEBFF", "lum", undefined, M, 0.62 + 0.75 * o, false);
  }
  if (repos) FIXES.set("repos", L);
  return L;
}
