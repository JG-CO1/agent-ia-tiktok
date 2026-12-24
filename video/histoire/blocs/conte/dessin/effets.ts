/** « Règle n°30 » (dessin) — ce qui bouge en volume : portes, corbeilles, poubelle, panneau, ruban adhésif, lueur du dessin, faisceau de la lampe, copeaux, eau de papier du pompier. Les dessins eux-mêmes sont dans feuilles.ts. PUR. */
import { eclats, pancarte, porte, rai } from "../atelier/decors";
import { bx, liste, pq, type ListeO } from "../atelier/dessin";
import { pt, tr } from "../fleurs/poses";
import { acteurs, vol } from "./acteurs";
import { feuilles, rubans, sujetsF } from "./feuilles";
import { CORB_C, CORB_N, E, EN, H, LITN, LITZ, MUR, PAN, PI, POUB, TABZ, HTZ, XPR, ZMUR, ZR, alea, borne, k01, lieuDe, lisse, mel, surChemin, trace, type Donnees, type V3 } from "./histoire";
import { HCB, N, boule, corbeille, halo, mainDe, poubelle, rep, type Sq } from "./objets";
import { NODE, proxys } from "./papiers";
import { PNX } from "./lieux";
import { texRegle } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
/** Vrai si un grain placé en `p` passerait devant un visage, ou trop près de l'objectif. */
function gene(p: V3, cam: Cam, tetes: V3[]): boolean {
  const o: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], r = Math.hypot(...o); if (r < 3.2) return true;
  return tetes.some((t) => { const v: V3 = [t[0] - cam.pos[0], t[1] - cam.pos[1], t[2] - cam.pos[2]], l = Math.hypot(...v), c = (o[0] * v[0] + o[1] * v[1] + o[2] * v[2]) / (r * l); return r < l + 0.4 && Math.acos(Math.min(1, c)) < 0.85 / l; });
}
const boucle = (x: number): number => x - Math.floor(x);
/** Grains de poussière dans la lumière, jamais devant un visage. */
function poussiere(L: ListeO, T: number, c: V3, s: V3, n: number, coul: string, lum: number, cam: Cam, tetes: V3[]): void {
  for (let i = 0; i < n; i++) {
    const u = boucle(alea(i * 3) + T * 0.012 * (0.5 + alea(i))), v = boucle(alea(i * 5) - T * 0.02 * (0.3 + alea(i * 7))), w = boucle(alea(i * 11) + T * 0.009), e = 0.01 + 0.012 * alea(i * 13), k = Math.sin(PI * u) * Math.sin(PI * v); if (k < 0.1) continue;
    const p: V3 = [c[0] + (u - 0.5) * s[0] + 0.1 * Math.sin(T * 0.7 + i), c[1] + (v - 0.5) * s[1], c[2] + (w - 0.5) * s[2]]; if (!gene(p, cam, tetes)) bx(L, p, [e, e, e], coul, "lum", [i, i * 2, 0], null, lum * k, N);
  }
}
/** Les plans où la corbeille est au bout du couloir. */
const ARMEE = new Set(["derriere", "quarante", "pompier", "vole", "maison"]);
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), p = T >= 200 ? "affiche" : H.seg(d, T);
  if (ou === "noah" || ou === "noahMur" || ou === "noahNuit") {
    const a = p === "poubelle" ? -1.5 : p === "jour" || ou === "noahNuit" ? 0 : -0.25; porte(L, [PNX - 0.76, 0.1, ZMUR], 0, a, { l: 1.5, h: 2.98, c: "#E8A04A" });
    const cb: V3 = ou === "noahMur" ? [-1.2, 0, -2.02] : CORB_N, tr0 = p === "nuit" ? k01(T, e.tremble, e.tremble + 0.12) * Math.max(0, Math.sin((T - e.tremble) * 9)) : 0, s = Math.sin(T * 52), choc = p === "poubelle" ? Math.exp(-Math.max(0, T - e.tombe) / 0.12) * (T > e.tombe ? 1 : 0) : 0;
    corbeille(L, tr(null, [cb[0] + 0.02 * s * tr0, 0.03 * tr0 + 0.03 * choc, cb[2]], [0, 0.4, 0.05 * s * tr0 + 0.07 * choc * Math.sin(T * 40)]), T >= 210 ? 0.35 : 0.12 * tr0);
    if (ou !== "noahMur") for (let i = 0; i < 4; i++) boule(L, [cb[0] + 0.17 * Math.sin(i * 1.9), 0.24 + 0.08 * (i % 2) + 0.04 * tr0 * Math.abs(s), cb[2] + 0.17 * Math.cos(i * 1.9)], 0.19, i * 7);
  }
  // la couette, bombée par les jambes
  if (p === "nuit") { bx(L, [LITN[0], 1.07, LITN[2] + 1.0], [1.66, 0.76, 1.12], "#3F7FC8", "tissu", undefined, null, undefined, N); bx(L, [LITN[0], 1.44, LITN[2] + 0.54], [1.68, 0.06, 0.24], "#FFD25A", "tissu", undefined, null, undefined, N); }
  if (p === "jours") { bx(L, [LITZ[0], 0.86, LITZ[2] + 0.88], [1.41, 0.48, 0.5], "#8E6AD8", "tissu", undefined, null, undefined, N); bx(L, [LITZ[0], 1.09, LITZ[2] + 0.7], [1.43, 0.05, 0.12], "#FFD25A", "tissu", undefined, null, undefined, N); }
  if (ou === "couloir" && ARMEE.has(p)) { const g = k01(T, e.gonfle, e.gonfle + 0.75), v = T > e.vol ? Math.exp(-(T - e.vol) / 0.3) : 1, s = Math.sin(T * 44) * g * v, y = 0.34 * g * v * (0.85 + 0.15 * Math.sin(T * 13)); corbeille(L, tr(null, [CORB_C[0] + 0.015 * s, y, CORB_C[2]], [0, 0.3, 0.06 * s]), g * (0.35 + 0.65 * v)); for (let i = 0; i < 7; i++) boule(L, [CORB_C[0] + 0.19 * Math.sin(i * 1.7), y + 0.24 + 0.17 * Math.floor(i / 3) + 0.05 * Math.abs(s), CORB_C[2] + 0.19 * Math.cos(i * 1.7)], 0.2, i * 5); }
  if (ou === "rue") {
    const m = p === "demain", k = m ? PI * lisse(borne((T - e.pan) / 0.5)) : 0, b = m && T > e.pan + 0.5 ? 0.12 * Math.exp(-(T - e.pan - 0.5) / 0.22) * Math.sin((T - e.pan - 0.5) * 15) : 0;
    if (m) { bx(L, [PAN[0], 1.6, PAN[2]], [0.14, 3.2, 0.14], "#6A6E76", "metal", undefined, null, undefined, "poteau"); const M = rep([PAN[0], 0, PAN[2]], k + b); bx(L, [0, 2.3, 0], [1.98, 2.3, 0.18], "#E8E4DA", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.3, 0.095], [1.86, 2.18], texRegle("30"), { M, rug: 0.5 }); pq(L, [0, 2.3, -0.095], [1.86, 2.18], texRegle("31", true), { r: [0, PI, 0], M, rug: 0.5 }); }
    else pancarte(L, PAN, 0.1, [1.86, 2.18], texRegle("30"), 2.3);
    const o = p === "sinon" ? k01(T, e.eclos - 0.1, e.eclos + 0.12) * (0.9 + 0.1 * Math.sin(T * 9)) : p === "pied" ? 0.85 : 0; poubelle(L, tr(null, [POUB[0], 0, POUB[2]], [0, -0.12, 0.05 * Math.sin(T * 50) * (p === "sinon" ? 1 - k01(T, e.eclos, e.eclos + 0.4) : 0)]), o);
    const a = p === "pied" ? 0.9 * k01(T, e.gratte + 0.4, e.gratte + 0.8) : 0; porte(L, [XPR - 0.76, 0.18, ZR], 0, a, { l: 1.5, h: 2.86, c: "#D8583E" }); bx(L, [XPR, 1.55, ZR - 1.4], [2.2, 3.0, 0.1], "#FFD48A", "lum", undefined, null, 1.05, N);
  }
  return L;
}

/** Petits papiers plats qui filent de `a` vers `b` (l'eau du pompier, dessinée au crayon bleu). */
function jet(L: ListeO, T: number, t0: number, a: V3, b: V3): void { for (let i = 0; i < 34; i++) { const u0 = T - t0 - i * 0.022; if (u0 < 0) continue; const u = (u0 % 0.75) / 0.42; if (u > 1.7) continue; const k = Math.min(u, 1), w = Math.max(0, u - 1), x = mel(a[0], b[0], k) + w * (0.7 * (alea(i) - 0.5)), y = mel(a[1], b[1], k) + 0.5 * k * (1 - k) + 0.09 * (alea(i * 3) - 0.5) * k - 1.7 * w * w + 0.1 * w, z = mel(a[2], b[2], k) + w * 0.6 * alea(i * 7); if (y < 0.02) continue; const s = 0.09 + 0.06 * alea(i * 5); bx(L, [x, y, z], [s, s * 1.35, 0.012], ["#2F74DA", "#6FB6EE", "#FFFDF6", "#4A9AE8"][i % 4], "papier", [0, 0.5 * Math.sin(i), -0.9 + i], null, undefined, N); } }
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), p = T >= 200 ? "affiche" : H.seg(d, T), F = feuilles(d, T);
  if (NODE) proxys(L, F, rubans(d, T));
  const tetes: V3[] = [...acteurs(d, T).map((a) => pt((a.sq as Sq).tete, [0, 0.4, 0])), ...sujetsF(d, T).map((x) => x.boites[0].c)];
  if (ou === "couloir") {
    poussiere(L, T, [0, 2, -1], [3.8, 3.4, 8], 34, "#FFE8B8", 0.9, cam, tetes);
    // la feuille éclaire : une lueur derrière le premier dessin
    const f = F.find((x) => x.id === "premier"); if (f) { const c: V3 = [f.p[0], 1.15, f.p[2]], dx = c[0] - cam.pos[0], dz = c[2] - cam.pos[2], n = Math.hypot(dx, dz) || 1; if (n > 2.6) halo(L, [c[0] + (dx / n) * 0.45, c[1], c[2] + (dz / n) * 0.45], cam.pos, 4.0, p === "couloir" || p === "bout" || p === "attend" ? 0.62 : 0.26); }
    // la lampe de poche
    if (p === "mur" || p === "bout") { const a = acteurs(d, T).find((x) => x.id === "noah"); if (a) { const M = mainDe(a.sq as Sq, "d"), q = pt(M, [0, -0.5, 0.06]), r = pt(M, [0, -3.4, 0.06]); rai(L, q, r, 0.8, cam.pos, 0.2); } }
    if (p === "scritch") { const s = surChemin(trace(d, T)); for (let i = 0; i < 14; i++) { const g = Math.floor(T * 14) - i, w = (T * 14 - g) / 14, r = surChemin(trace(d, T - w)); if (alea(g) < 0.35) continue; const y = r.p[1] - 0.2 * w - 2.6 * w * w; bx(L, [r.p[0] + r.n[0] * (0.05 + 0.4 * w * alea(g * 3)), y, r.p[2] + r.n[2] * 0.06 + 0.3 * w * (alea(g * 5) - 0.3)], [0.028, 0.028, 0.02], "#E23A2E", "mat", [g, g * 2, 0], null, undefined, N); } void s; }
    if (ARMEE.has(p)) eclats(L, T, e.vol, [CORB_C[0], HCB + 0.4, CORB_C[2]], { n: 60, v: 4.6, c: ["#FFFDF6", "#F6F0E0", "#FFC812"], k: "papier", e: 0.1, sol: 0, dir: [0, 0.8, 0.5], temps: 0.7 });
    if (p === "pompier") { const n = acteurs(d, T)[0], b = pt((n.sq as Sq).torse, [0, 0.35, 0.3]); jet(L, T, e.eau - 0.12, [0.52, 1.18, 1.72], b); }
    if (p === "vole") { const g = vol(d, T); for (let i = 1; i < 16; i++) { const q = vol(d, T - i * 0.03), s = 0.06 * (1 - i / 17); bx(L, [q[0] + 0.3 * (alea(i) - 0.5), q[1] + 0.8 + 0.5 * (alea(i * 3) - 0.5), q[2] - 0.2], [s, s, s], "#FFFDF6", "papier", [i, T, 0], null, undefined, N); } void g; }
  }
  if (p === "casse" || p === "mal") { const c: V3 = [TABZ[0] + 0.03, HTZ + 0.05, TABZ[2] + 0.12]; if (p === "casse") eclats(L, T, e.craque, c, { n: 20, v: 1.15, c: ["#E23A2E", "#F06A5A", "#EBC48E"], k: "mat", e: 0.045, sol: HTZ, dir: [0.3, 0.8, 0.3] }); }
  if (p === "sinon") eclats(L, T, e.eclos, [POUB[0], 1.45, POUB[2]], { n: 26, v: 2.4, c: ["#FFFDF6", "#FFC812", "#F0E6CE"], k: "papier", e: 0.1, sol: 0, dir: [-0.2, 0.9, 0.3] });
  if (ou === "noah" || ou === "noahMur") poussiere(L, T, [0.6, 2.2, 0.6], [5, 3.6, 4], 30, "#FFF2D0", 1, cam, tetes);
  if (ou === "zoe") poussiere(L, T, [0, 2, 0.8], [4.6, 3, 4], 24, "#FFF2D0", 1, cam, tetes);
  if (p === "jours") halo(L, [0.9, 0.36, -2.0], cam.pos, 2.2, 0.5);
  if (ou === "noahMur") { // un petit bout de ruban de couleur en haut de chaque feuille posée
    const pose = new Map(F.filter((f) => f.id.startsWith("mur")).map((f) => [f.id, f])); MUR.forEach((m, n) => { const f = pose.get(`mur${n}`); if (!f || Math.hypot(f.p[0] - m.p[0], f.p[1] - m.p[1], f.p[2] - m.p[2]) > 0.004) return; const h = (f.carte?.[1] ?? 0.6) / 2; bx(L, [m.p[0] - Math.sin(m.r) * h, m.p[1] + Math.cos(m.r) * h - 0.01, m.p[2] + 0.03], [0.17, 0.065, 0.012], ["#F58A5A", "#4CC3B4", "#8AB4E8", "#F0A0BC"][n % 4], "papier", [0, 0, m.r + 0.5 * (alea(n) - 0.5)], null, undefined, N); });
  }
  if (p === "bras") { const k = k01(T, e.serre, e.clos + 0.2); halo(L, [0.2, 1.3, -0.4], cam.pos, 4.4, 0.42 * k); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.9 + 0.4 * alea(i), y = ((alea(i * 3) + T * 0.16) % 1) * 2.4, s = 0.035 + 0.025 * alea(i * 5); const g: V3 = [0.2 + Math.sin(a) * r, y, Math.cos(a) * r * 0.6]; if (!gene(g, cam, tetes)) bx(L, g, [s, s, s], "#FFE6A0", "lum", [a, T, 0], null, 1.1 * k, N); } }
  return L;
}
export { EN, lieuDe };
