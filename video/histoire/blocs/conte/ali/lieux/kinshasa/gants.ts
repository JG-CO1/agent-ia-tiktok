/** Lieu « kinshasa » — gants de boxe lisses (boule nette, pouce, couture, manchette) et ceinture dorée qui accroche la lumière. PUR. */
import { bx, cy, sp, type ListeO } from "../../../atelier/dessin";
import type { ActeurM, Style } from "../../../atelier/persos";
import { nuance } from "../../../atelier/decors";
import { PI, type M4, type V3 } from "../../../fleurs/poses";

/** Même volume que l'accessoire « gants » du moteur, sans sa boîte intérieure (elle perçait la boule aux coins) ni son relief de cuir. */
function gantsLisses(L: ListeO, sq: { coudeG: M4; coudeD: M4 }, c: string): void {
  const B = (p: V3, s: V3, co: string, k: M4, fam: "lisse" | "mat") => bx(L, p, s, co, fam, undefined, k, undefined, false);
  for (const [k, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) {
    sp(L, [0, -0.53, 0.03], [0.55, 0.52, 0.59], c, "lisse", undefined, k);
    sp(L, [-s * 0.215, -0.43, 0.17], [0.19, 0.33, 0.23], nuance(c, 1.1), "lisse", [0.35, 0, s * 0.12], k); // pouce
    cy(L, [0, -0.53, 0.03], [0.558, 0.016, 0.598], nuance(c, 0.6), "lisse", [0.12, 0, 0], k, undefined, false); // couture
    B([0, -0.29, 0], [0.43, 0.19, 0.44], "#E2DCCE", k, "mat"); B([0, -0.29, 0], [0.44, 0.05, 0.45], c, k, "lisse");
  }
}
const sans = new WeakMap<Style, Style>();
/** Remplace les gants du moteur par des gants lisses ; la pose et la physique des mains ne changent pas. */
export function ganter(a: ActeurM): ActeurM {
  if (!a.style.acc?.includes("gants")) return a;
  let st = sans.get(a.style);
  if (!st) sans.set(a.style, (st = { ...a.style, acc: a.style.acc.filter((x) => x !== "gants") }));
  const c = a.style.c3 ?? "#B8262E", plus = a.plus;
  return { ...a, style: st, plus: (L, sq, T) => { gantsLisses(L, sq, c); plus?.(L, sq, T); } };
}

/** Ceinture de champion : or clair et poli (pas de métal sombre qui reflète la nuit), disque clair, rayons gravés. `M` = centre, face vers +z. */
export function ceinture(L: ListeO, M: M4, e = 1): void {
  const R: V3 = [PI / 2, 0, 0];
  bx(L, [0, 0, -0.02 * e], [1.5 * e, 0.3 * e, 0.06 * e], "#8E2430", "lisse", undefined, M, undefined, false);
  cy(L, [0, 0, 0.025 * e], [0.64 * e, 0.07 * e, 0.64 * e], "#C98F22", "lisse", R, M, undefined, false);
  cy(L, [0, 0, 0.05 * e], [0.57 * e, 0.06 * e, 0.57 * e], "#F2BE3C", "lisse", R, M, undefined, false);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; bx(L, [Math.cos(a) * 0.232 * e, Math.sin(a) * 0.232 * e, 0.082 * e], [0.075 * e, 0.022 * e, 0.012 * e], "#FFE391", "lisse", [0, 0, a], M, undefined, false); }
  cy(L, [0, 0, 0.075 * e], [0.37 * e, 0.06 * e, 0.37 * e], "#C98F22", "lisse", R, M, undefined, false);
  cy(L, [0, 0, 0.085 * e], [0.33 * e, 0.06 * e, 0.33 * e], "#FFEDB8", "lisse", R, M, undefined, false);
  // un cabochon rouge au centre : ni inscription ni emblème
  cy(L, [0, 0, 0.095 * e], [0.2 * e, 0.06 * e, 0.2 * e], "#D89A2A", "lisse", R, M, undefined, false); sp(L, [0, 0, 0.12 * e], [0.14 * e, 0.14 * e, 0.07 * e], "#B4202A", "lisse", undefined, M);
  for (const s of [-1, 1]) {
    bx(L, [s * 0.48 * e, 0, 0.02 * e], [0.27 * e, 0.25 * e, 0.06 * e], "#F2BE3C", "lisse", undefined, M, undefined, false);
    bx(L, [s * 0.48 * e, 0, 0.05 * e], [0.18 * e, 0.16 * e, 0.02 * e], "#FFE391", "lisse", undefined, M, undefined, false);
  }
}
