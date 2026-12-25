/** « Les tentes se souviennent » (camping-ombres) — le monde : quel lieu, quelles lumières. La nuit reste bleue et lisible ; toute la chaleur vient des tentes. Aucun clignotement : chaque lumière monte ou descend en fondu. */
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import type { SpecCiel } from "../atelier/dessin";
import { acteurs, locTente, ombresDe, type Voisine } from "./acteurs";
import { effets, lampeTombee, mobile } from "./effets";
import { E, H, MINI, k01, lieuDe, mel, pt, type Donnees, type V3 } from "./histoire";
import { fixe, toilesDe } from "./lieux";

const OR = "#FFA64A", MIEL = "#FFC884", LUNE = "#9DB8FF";
const NUIT: SpecCiel = { zen: "#0E1C54", mil: "#1E3C8C", hor: "#4A74C4", sol: [0.34, 0.3, -1], solC: "#DCE8FF", halo: 0.35, disque: 0.9, nuages: 0.12, eclair: 0, nuit: 1 };
const mc = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((v, i) => Math.round(mel(v, B[i], k)).toString(16).padStart(2, "0")).join("")}`; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const pl = T >= MINI ? "mini" : H.seg(d, T), e = E(d), n = ECLAIRAGES.nuit;
  if (ou === "camp") {
    const k = pl === "effet" ? k01(T, e.deborde - 0.25, e.deborde + 1.0) : 0, L: Lampe[] = [{ p: [-0.4, 2.7, 1.7], c: OR, i: mel(13, 26, k), dd: 12 }, { p: [-2.7, 0.9, 3.2], c: MIEL, i: 5, dd: 6 }, { p: [3.4, 3.4, 5.6], c: MIEL, i: pl === "enleve" ? 9 : 11, dd: 9 }];
    if (pl === "effet") L.push({ p: [-5.6, 5.2, 4.8], c: OR, i: 95 * k, dd: 19 }, { p: [6.0, 3.6, -10.5], c: OR, i: 70 * k, dd: 22 }, { p: [-9.0, 8.0, 4.6], c: OR, i: 60 * k, dd: 17 });
    else { L.push({ p: [-4.2, 4.4, 2.2], c: "#5F86E8", i: 16, dd: 11 }); if (pl === "dresse" || pl === "ouvre") { const t = lampeTombee(d, Math.max(T, e.lache)).p; L.push({ p: [t[0], t[1] + 0.55, t[2] + 0.5], c: "#FFE6B0", i: 3.2, dd: 5 }); } if (pl === "ouvre") L.push({ p: [1.2, 1.5, -1.0], c: "#FFD08A", i: 8 * k01(T, e.ecarte, e.ecarte + 0.4), dd: 6 }); }
    return { ...n, ciel: NUIT, envI: 0.32, hemi: ["#87A4F6", "#4A4E7E", 0.86], soleil: { dir: [-0.5, 0.8, 0.72], c: LUNE, i: 1.05, ombre: 0.5, zone: pl === "loin" || pl === "effet" ? 18 : 11 }, appoint: ["#FFE0BC", 0.2], lampes: L };
  }
  if (ou === "allee") {
    const v: Voisine = pl === "rouge" ? "rouge" : pl === "verte" || pl === "triche" ? "verte" : pl === "enombres" ? "violette" : "rouge", c = { rouge: "#FF8A5A", verte: "#D8F07A", violette: "#E0A0FF", bleue: "#8AC8FF", jaune: "#FFE07A" }, P = (id: Voisine, i: number, q: V3 = [0, 2.5, 1.8], dd = 11): Lampe => ({ p: locTente(id, q).p, c: c[id], i, dd });
    const gros = pl === "rouge" || pl === "verte" || pl === "triche" || pl === "enombres", L: Lampe[] = gros ? [P(v, 15), { p: locTente(v, [v === "verte" ? -3.6 : 3.6, 3.2, 5.2]).p, c: MIEL, i: 10, dd: 8 }, { p: locTente(v, [v === "verte" ? 2.8 : -2.8, 3.6, 3.6]).p, c: "#6F92F0", i: 10, dd: 9 }] : [P("rouge", 15), P("verte", 15), P("violette", 15), P("bleue", 13), { p: [0, 6.2, 9.2], c: "#FFE2A8", i: 12, dd: 7 }, { p: pl === "rejouent" ? [1.4, 3.0, -1.6] : [0, 3.2, 3.0], c: MIEL, i: 10, dd: 8 }];
    return { ...n, ciel: { ...NUIT, sol: [0.05, 0.34, -1] }, envI: 0.32, hemi: ["#87A4F6", "#4A4E7E", 0.88], soleil: { dir: [-0.4, 0.8, 0.75], c: LUNE, i: 1.05, ombre: 0.5, zone: gros ? 11 : 20 }, appoint: ["#FFE0BC", 0.19], lampes: L };
  }
  if (ou === "tente") return { ...ECLAIRAGES.interieurNuit, ciel: { ...NUIT, disque: 0 }, envI: 0.3, hemi: ["#FFDCA8", "#A8603A", 0.78], soleil: { dir: [0.35, 0.85, 0.7], c: "#FFD49A", i: 0.95, ombre: 0.55, zone: 9 }, appoint: ["#FFE8C8", 0.18], lampes: [{ p: [0, 2.9, 3.5], c: "#FFC470", i: 15, dd: 9 }, { p: [-1.5, 2.3, 1.3], c: "#FFD49A", i: 6, dd: 6 }, { p: [1.8, 2.8, 6.4], c: MIEL, i: 8, dd: 7 }, { p: [-1.6, 2.6, -2.2], c: "#7F9CF4", i: 7, dd: 7 }] };
  if (ou === "soir") return { ...ECLAIRAGES.soir, ciel: { zen: "#4A62B8", mil: "#E89A8A", hor: "#FFD08A", sol: [0.5, 0.14, -1], solC: "#FFC878", halo: 0.5, disque: 1, nuages: 0.45, eclair: 0, nuit: 0 }, envI: 0.42, hemi: ["#FFD2B8", "#8A6A5A", 0.82], soleil: { dir: [-0.6, 0.6, 0.75], c: "#FFC48A", i: 2.0, ombre: 0.62, zone: 13 }, appoint: ["#FFE4CC", 0.18], lampes: [{ p: [3.0, 3.2, 5.2], c: "#FFC48A", i: 8, dd: 8 }] };
  if (ou === "rive") {
    // le matin est rose et bas ; à midi, tout est bleu et franc : la lumière monte sans à-coup pendant qu'ils parlent
    const m = pl === "midi" ? k01(T, e.midi + 0.1, e.midi + 2.7) : 0, tard = pl === "matin4" || pl === "midi" ? 0.35 : 0, k = Math.max(m, tard * (1 - m) + m);
    return { ...ECLAIRAGES.jour, ciel: { zen: mc("#6E9AE0", "#2E86E4", k), mil: mc("#F4C2B4", "#8AD0F8", k), hor: mc("#FFE2B0", "#E4F4FF", k), sol: [mel(-0.8, -0.1, m), mel(0.32, 1, m), -0.5], solC: "#FFF0D0", halo: 0.35, disque: 0, nuages: mel(0.55, 0.35, m), eclair: 0, nuit: 0 }, envI: 0.46, hemi: [mc("#FFDCD0", "#DCEEFF", k), mc("#C89A7A", "#C8C08A", k), mel(0.86, 0.92, k)], soleil: { dir: [mel(-0.95, 0.12, m), mel(0.55, 1.0, m), 0.72], c: mc("#FFCB9A", "#FFF2D4", k), i: mel(1.9, 2.2, k), ombre: 0.62, zone: 12 }, appoint: ["#FFF0E2", 0.16], lampes: [] };
  }
  // le ponton : l'heure bleue, la tente allumée derrière eux
  return { ...n, ciel: { ...NUIT, zen: "#20368E", mil: "#5A6AC4", hor: "#F2A884", disque: 0, halo: 0.1, sol: [0.6, 0.1, -1] }, envI: 0.36, hemi: ["#A8B4F8", "#7A5A6A", 0.9], soleil: { dir: [0.45, 0.75, 0.85], c: "#C4C8FF", i: 1.1, ombre: 0.5, zone: 11 }, appoint: ["#FFE4C8", 0.2], lampes: [{ p: [0, 2.6, -1.6], c: OR, i: 15, dd: 11 }, { p: [-2.7, 2.6, 5.4], c: MIEL, i: 9, dd: 7 }, { p: [2.7, 2.5, 5.4], c: MIEL, i: 9, dd: 7 }, { p: [-1.6, 0.9, 3.0], c: MIEL, i: 2.5, dd: 4 }, { p: [1.62, 0.9, 3.0], c: MIEL, i: 2.5, dd: 4 }] };
}
/** Les ombres qui jouent un rôle comptent comme des personnages pour le cadrage : tête, bassin, pieds. */
const VEDETTES = ["bon", "non1", "salut", "non2", "pere", "ombre", "dehors", "plus", "rouge"];
function sujets(d: Donnees, T: number): Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }> {
  if (T >= MINI) return []; const pl = H.seg(d, T), ou = lieuDe(d, T); if (!VEDETTES.includes(pl)) return [];
  const o = ombresDe(d, T)[0], t = toilesDe(ou).find((q) => q.id === o?.toile); if (!o || !t) return [];
  const e = o.a.ech ?? 1, B = (m: { elements: number[] }, y: number, h: V3): { c: V3; h: V3 } => { const p = pt(m as never, [0, y, 0]); return { c: pt(t.M, [p[0], p[1], 0.04]), h: [h[0] * e, h[1] * e, 0.03] }; };
  return [{ id: o.a.id, boites: [B(o.a.sq.tete, 0.4, [0.42, 0.42, 0]), B(o.a.sq.bassin, 0, [0.3, 0.2, 0]), B(o.a.sq.torse, 0.5, [0.3, 0.5, 0]), B(o.a.sq.genouG, -0.2, [0.2, 0.15, 0])] }];
}
/** Miniature : reconnue à son champ, dont la décimale est « ,07 » (aucun autre plan n'en a). */
export const miniature = (cam: { fov?: number }): boolean => Math.abs(((cam.fov ?? 0) % 1) - 0.07) < 1e-6;
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, sujets,
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return effets(d, T, cam, ou); },
  accroche: ["ELLE EST", "VIDE"], jaune: [1], yAccroche: 0.125,
};
