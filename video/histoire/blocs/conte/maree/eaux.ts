/** Quelles eaux voit-on à l'instant T ? PUR. Le vrai rendu en fait des maillages (MerVive.tsx) ; les croquis en font des boîtes. */
import { bx, tube, type ListeO } from "../atelier/dessin";
import { HMUR, H, YMER, ZMER, ZMUR, lisse, mel, ouverture, type Donnees, type V3 } from "./histoire";
import { merA, rubanA } from "./jeu";
import { YEAU } from "./lieux";
import { merEnBlocs } from "./mer";
import { mur, ocean, ruban, type Grille } from "./flots";

export type Eau = { id: string; G: Grille; ech: number; opac: number; ordre: number };
const bassin = (T: number, x0: number, x1: number, z0: number, z1: number, y: number): Grille => ({ nu: 60, nv: 100, f: (u, v) => { const x = mel(x0, x1, u), z = mel(z0, z1, v), b = Math.min(x - x0, x1 - x, z - z0) * 1.0; return { p: [x, y + 0.035 * Math.sin(x * 1.9 + T * 1.7) + 0.03 * Math.sin(z * 2.3 - T * 1.4 + x) + 0.015 * Math.sin(x * 5 + z * 4 + T * 3), z], l: [x * 1.2, z * 1.2, 0], s: 0.62 + 0.1 * Math.sin(x + z * 1.4 + T * 0.6), e: 0.72 * (1 - lisse(b / 0.22)) }; } });
const large = (T: number): Grille => ({ nu: 96, nv: 96, f: (u, v) => { const a = (u - 0.5) * 2, z = v < 0.66 ? -26 + (v / 0.66) * 52 : 26 + ((v - 0.66) / 0.34) ** 2 * 190, x = Math.sign(a) * Math.abs(a) ** 1.6 * mel(34, 130, lisse(Math.max(0, z) / 60)), l = mel(1, 2.6, lisse(z / 70)); const r = 0.5 + 0.5 * Math.sin(z * 0.42 - T * 1.1 + 0.7 * Math.sin(x * 0.17)); return { p: [x, 0.16 * l * Math.sin(z * 0.42 - T * 1.1 + 0.7 * Math.sin(x * 0.17)) + 0.07 * l * Math.sin(x * 0.55 + T * 0.9 + z * 0.2) + 0.03 * Math.sin(x * 1.7 + z * 1.4 + T * 2), z], l: [x, z * 0.8, 0], s: 0.34 + 0.2 * r, e: 0.72 * lisse((r - 0.93) / 0.07) * (0.6 + 0.4 * Math.sin(x * 0.8 + z)) }; } });

export function eauxA(d: Donnees, T: number, ou: string): Eau[] {
  const pl = H.seg(d, T);
  if (ou === "ville") {
    const o = ouverture(d, T), R: Eau[] = [], ouvert = o.haut > 0.02 && ["poussee", "derriere", "fauteuil"].includes(pl), r = rubanA(d, T);
    if (!ouvert || o.haut < 0.4) R.push({ id: "ocean", G: ocean(T, { y: YMER, z0: ZMER }), ech: 0.55, opac: 0.93, ordre: 12 }); else R.push({ id: "ocean", G: ocean(T, { y: YMER - 0.05, z0: 108 }), ech: 0.35, opac: 0.96, ordre: 12 });
    if (ouvert) for (const c of [1, -1] as const) R.push({ id: `mur${c}`, G: mur(T, c, o), ech: 0.62, opac: 0.8, ordre: 14 });
    if (r) R.push({ id: "ruban", G: ruban(T, r), ech: 1.1, opac: 0.8, ordre: 18 });
    return R;
  }
  if (ou === "plage") return [{ id: "ocean", G: ocean(T, { y: -0.2, z0: 3.3 }), ech: 0.6, opac: 0.92, ordre: 12 }];
  if (ou === "voisin") return [{ id: "bassin", G: bassin(T, -4.15, 4.15, -3.45, 11.8, YEAU), ech: 1.3, opac: 0.62, ordre: 12 }];
  if (ou === "jetee") return [{ id: "large", G: large(T), ech: 0.5, opac: 0.96, ordre: 12 }];
  return [];
}
/** Croquis : tout en boîtes. */
export function eauxEnBlocs(L: ListeO, d: Donnees, T: number, ou: string): void {
  const B = (p: [number, number, number], s: [number, number, number], c: string): void => bx(L, p, s, c, "sans", undefined, null, undefined, false);
  for (const e of eauxA(d, T, ou)) {
    if (e.id === "ocean") { const z0 = ou === "plage" ? 3.3 : e.G.f(0.5, 0).p[2], y = ou === "plage" ? -0.2 : YMER; for (let i = 0; i < 6; i++) B([0, y - 0.1, z0 + 12.5 + i * 25], [150, 0.2, 25], ["#57C4CC", "#2FA0B8", "#2A86AE", "#2874A4", "#28689C", "#285F94"][i]); }
    if (e.id === "ruban") { const r = rubanA(d, T)!; for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1]; { const m: V3 = [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2 + 0.12, (a.p[2] + b.p[2]) / 2]; bx(L, m, [a.w * 1.9, 0.26, Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) + 0.05], "#4CB8CC", "sans", [0, Math.atan2(b.p[0] - a.p[0], b.p[2] - a.p[2]), 0], null, undefined, false); } } }
    if (e.id === "bassin") for (let i = 0; i < 6; i++) B([i % 2 ? 2.075 : -2.075, YEAU - 0.03, -0.9 + Math.floor(i / 2) * 5.1], [4.15, 0.06, 5.1], "#5AB8C4");
    if (e.id === "large") for (let i = 0; i < 7; i++) B([0, -0.1, -20 + i * 30], [260, 0.2, 30], i % 2 ? "#2A7CA8" : "#2F86B2");
    if (e.id.startsWith("mur")) { const o = ouverture(d, T), c = e.id === "mur1" ? 1 : -1, h = HMUR * o.haut; for (let i = 0; i < 6; i++) B([c * (o.w + 1.2 + 14), YMER + (h * (i + 0.5)) / 6, ZMUR + 40], [28, h / 6, 80], ["#154E8A", "#1C6AA4", "#2688B4", "#34A6BE", "#5CC4CC", "#E6F6F6"][i]); }
  }
  for (const C of merA(d, T)) merEnBlocs(L, C, T);
}
void lisse;
