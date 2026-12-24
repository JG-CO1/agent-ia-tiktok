/** « Règle floue » — QUI est flou, où, et combien : des cylindres posés sur les corps, jamais sur les meubles. Tout le reste de l'image reste net. PUR. */
import type { ZoneFloue } from "../../cinema";
import { k01, mel, type V3 } from "../fleurs/poses";
import { acteurs, tFen, tVoisin } from "./acteurs";
import { E, H, flouMere, type Donnees } from "./histoire";
import { BAIES, BALCON } from "./lieux";

/** Un corps debout : jambes (étroit, sous le plateau de la table), buste, tête et bras (large). `sol` : on ne prend pas le sol. */
function corps(p: V3, force: number, r = 0.95, haut = 3.7): ZoneFloue[] { return force < 0.02 ? [] : [{ x: p[0], z: p[2], r: 0.62, y0: p[1] + 0.03, y1: p[1] + 1.23, force }, { x: p[0], z: p[2], r, y0: p[1] + 1.23, y1: p[1] + haut, force }]; }
export function flous(d: Donnees, T: number): ZoneFloue[] {
  const p = H.seg(d, T), e = E(d), Z: ZoneFloue[] = [];
  if (p === "s2p2") return corps([0, 0, 0.2], 0.72 * k01(T, e.efface, e.efface + 0.45), 1.0);
  if (p === "s2p3") return [{ x: 0.04, z: 0.15, r: 1.04, y0: 0.03, y1: 3.2, force: 0.66 }];
  if (p === "s10p3") { BAIES.forEach(([x, y], i) => { const f = 0.7 * (1 - k01(T, tFen(d, i) + 0.02, tFen(d, i) + 0.4)); if (f > 0.02) Z.push({ x, z: -1.05, r: 0.92, y0: y - 0.05, y1: y + 2.0, force: f }); }); const t0 = tVoisin(d), f = 0.7 * (1 - k01(T, t0 + 0.02, t0 + 0.4)); if (T >= t0 && f > 0.02) Z.push({ x: BALCON[0], z: BALCON[2], r: 0.98, y0: 0.32, y1: 3.4, force: f }); return Z; }
  const m = acteurs(d, T).find((a) => a.id === "mere"), f = flouMere(d, T); if (!m || f < 0.02) return Z;
  // « à travers ses mains » : son visage et son buste se défont ; la tasse, la fenêtre et ses mains de verre (à 0,66 devant elle) restent nettes
  if (p === "s8p2") { const z = (av: number, r: number, y0: number, y1: number): ZoneFloue => ({ x: m.p[0] + Math.sin(m.ry) * (av - r), z: m.p[2] + Math.cos(m.ry) * (av - r), r, y0, y1, force: f }); return [z(0.4, 0.9, 0.03, 2.14), z(0.68, 1.05, 2.14, 3.7)]; }
  if (p === "s8p1") return [...corps(m.p, f, 0.9)];
  // sur la chaise, il est tout près d'elle : zone resserrée côté téléphone
  if (p.startsWith("s9") || p === "s10p1") { const q: V3 = [mel(m.p[0], m.p[0] + 0.12, 1), 0, m.p[2] - 0.08]; return corps(q, f, 1.0); }
  return corps(m.p, f, p === "s1p1" ? 0.98 : p === "s1p2" ? 1.18 : 0.98);
}
