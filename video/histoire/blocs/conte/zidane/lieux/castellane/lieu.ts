/** Lieu « castellane » : ouverture (17,2 → 23,8 s) et chapitre 1. Décors : `nuit` et `cite` (La Castellane), `chambre` (le berceau), `hall`, `mur` (les ombres), `stage`, `piece`, `quai`. PUR. */
import { bx, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, memoLieu, type Eclairage } from "../../../atelier/Scene";
import { cadre, eclats, impacts, pluie, poussiere, rai, vapeur } from "../../../atelier/decors";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { texHalo } from "../../../atelier/toile";
import { ballon } from "./foot";
import { H, K, PRISES, deb, ouDe, prise } from "./coupe";
import { cageot, cite, goeland, lune, murOmbres, vieCite } from "./decor-cite";
import { LAINE, VITRE, chambre, hall, piece, quai } from "./decor-int";
import { sillon, stage } from "./decor-stage";
import { ATELIER, FRATRIE, PODIUM, REPOS_LUNE, SCHEMA, TABOURET, craieEn, glisseQuai, traceEn, TABLEAU, balle6, boule, chute, coupsPieds, jeu, six, zJ } from "./jeu";
import { PI, alea, borne, cy, dist, k01, linge, mel, nuance, tr, tube, type V3 } from "./outils";
import { texCarnet, texMontagne, texSchema, texTableau } from "./toile";

const fixe = memoLieu((ou) => {
  const L = liste();
  if (ou === "nuit" || ou === "cite") cite(L, ou === "nuit"); else if (ou === "chambre") chambre(L); else if (ou === "hall") hall(L); else if (ou === "mur") murOmbres(L); else if (ou === "stage") stage(L); else if (ou === "piece") piece(L); else quai(L);
  return L;
});
/** Objets solides propres à un plan : établi, tableau, podium de cagettes. */
function mobile(d: Donnees, T: number): ListeO {
  const L = liste(), s = H.seg(d, T);
  if (s === "BEB-04") FRATRIE.forEach((f, i) => { const h = TABOURET[i]; if (h) bx(L, [f.x, h / 2, f.z], [0.9, h, 0.8], "#8A5A34", "bois", [0, f.ry, 0], null, undefined, "marchepied"); });
  if (s === "CDC-01") bx(L, [0, 0.23, ATELIER[2]], [0.9, 0.44, 0.62], "#8A6A3E", "bois", undefined, null, undefined, "établi");
  if (s === "CDC-02") { const [x, y, z] = TABLEAU; bx(L, [x, y, z - 0.06], [3.7, 2.4, 0.14], "#8A5A34", "bois", undefined, null, undefined, "tableau"); for (const k of [-1, 1]) { bx(L, [x + k * 1.6, y * 0.5 - 0.1, z - 0.08], [0.16, y + 0.1, 0.16], "#7A4E2C", "bois", undefined, null, undefined, "pied de tableau"); bx(L, [x + k * 1.6, 0.08, z + 0.02], [0.18, 0.16, 1.0], "#7A4E2C", "bois", undefined, null, undefined, "pied de tableau"); } bx(L, [x, y - 1.18, z + 0.08], [3.4, 0.07, 0.2], "#A8743E", "bois", undefined, null, undefined, false); }
  if (s === "CDC-03" || s === "CDC-04") { const [x, , z] = PODIUM; cageot(L, tr(null, [x, 0, z]), "#D8B47A", "podium"); cageot(L, tr(null, [x, 0.46, z]), "#CFA766", "podium"); cageot(L, tr(null, [x - 1.2, 0, z], [0, 0.03, 0]), "#C89E5E", "podium"); cageot(L, tr(null, [x + 1.2, 0, z], [0, -0.03, 0]), "#D8B47A", "podium"); }
  return L;
}

// ------------------------------------------------------------------ Ce qui ne pèse rien : ballon, linge, lumière, poussière, confettis
/** La phrase écrite par le ballon : un trait d'or le long de sa trajectoire, jusqu'à l'avancement `k`. */
function phrase(L: ListeO, d: Donnees, T: number, k: number, cam: { pos: V3 }): void {
  const m = six(d), a = m.t[0] - 0.6, b = m.tf + 0.35, n = 96; let p = balle6(d, a);
  for (let i = 1; i <= n; i++) { if (i / n > k) break; const q = balle6(d, a + ((b - a) * i) / n), A: V3 = [p[0], 0.1 + 0.35 * (p[1] - 0.3), p[2]], B: V3 = [q[0], 0.1 + 0.35 * (q[1] - 0.3), q[2]]; tube(L, A, B, 0.23, "#FFD766", "lum", 2.1); sp(L, B, [0.23, 0.23, 0.23], "#FFD766", "lum", undefined, null, 2.1); p = q; }
  if (k > 0) { const e = 2.6 + 0.4 * Math.sin(T * 20); L.p.push({ m: tr(null, [p[0], 0.5, p[2]], [-PI / 2 + 0.3, 0, 0], [e, e, 1]), tex: texHalo(), alpha: true, additif: true, opac: 0.8, brut: 1.4 }); }
  void cam;
  for (let i = 0; i < 46; i++) { const u = (alea(i * 3) + T * 0.5) % 1, w = alea(i * 7) * k, q = balle6(d, a + (b - a) * w); sp(L, [q[0] + 0.9 * (alea(i) - 0.5), 0.3 + 1.5 * u, q[2] + 0.9 * (alea(i * 5) - 0.5)], [0.07 * (1 - u), 0.07 * (1 - u), 0.07 * (1 - u)], "#FFE9A0", "lum", undefined, null, 2); }
}
/** Poussière dans la lumière, sans aucun grain collé à l'objectif. */
function grains(L: ListeO, T: number, cam: V3, z: Parameters<typeof poussiere>[2], n: number, c: string, lum: number): void {
  const G = liste(); poussiere(G, T, z, n, c, lum); for (const g of G.b) { const e = g.m.elements; if (dist([e[12], e[13], e[14]], cam) > 2.4) L.b.push(g); }
}
const HERBE = ["#5E9A3E", "#6CA84E", "#6A4A2A", "#4E7E34"];
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), j = jeu(d, T), k = K(d), u = T - deb(d, s);
  if (j.b) { if (ou === "stage") ballon(L, j.b, j.rot, j.e ?? 1); else boule(L, j.b, j.rot ?? [0, 0, 0], j.e); }
  j.plus?.(L);
  if (ou === "cite" || ou === "nuit") vieCite(L, T, ou === "nuit");
  if (s === "LUN-01") { const A = chute(d, k.apex); lune(L, [A[0] + 3.4, A[1] - 7.4, A[2] + 15], [A[0] + 0.5, A[1] + 0.6, A[2]], 9, 84); }
  if (s === "LUN-02") { lune(L, [0.9, 0.5, 8.6], REPOS_LUNE, 8, 74); for (const t0 of [k.chute, k.chute + 0.945]) if (T > t0) { const p = chute(d, t0 + 0.001); eclats(L, T, t0, [p[0], 0.06, p[2]], { n: 22, v: 1.6, c: ["#C8BCA4", "#9A917F"], k: "beton", e: 0.07, dir: [0, 0.9, 0] }); } grains(L, T, cam.pos, { c: [-1, 1.4, 3], s: [7, 2.6, 5] }, 40, "#FFD8A0", 1.0); }
  if (s === "BEB-01") { // draps au premier plan : la caméra passe au-dessus et découvre la mer
    linge(L, T, [-9, 7.0, 10.8], [9.6, 7.2, 10.0], [{ l: 2.3, h: 2.0, c: "#FBF8F0" }, { l: 1.1, h: 1.4, c: "#D86A5A", chemise: true }, { l: 2.3, h: 1.9, c: "#F2D27A" }, { l: 0.9, h: 1.2, c: "#FBF8F0", chemise: true }, { l: 2.2, h: 2.0, c: "#8CC0D8" }, { l: 1.0, h: 1.3, c: "#F4F0E6" }, { l: 1.1, h: 1.4, c: "#7FA07A", chemise: true }], 1.25, 2);
    for (let i = 0; i < 3; i++) goeland(L, [2 + i * 2.6 + u * 2.4, 11.4 + i * 0.9 + 0.3 * Math.sin(T * 2 + i), -4 - i * 3 - u * 1.4], 1.9, T, i, 1.3);
  }
  if (s === "BEB-03") { const c: V3 = [-2.05, 1.88, 2.5], ry = Math.atan2(cam.pos[0] - c[0], cam.pos[2] - c[2]) - 0.12; cadre(L, c, ry, [1.0, 0.68], texMontagne(), "#6A3E22"); bx(L, [c[0] - 0.12 * Math.sin(ry), 1.6, c[2] - 0.16 * Math.cos(ry)], [0.08, 0.5, 0.3], "#6A3E22", "bois", [0.35, ry, 0], null, undefined, false); }
  if (ou === "chambre") { grains(L, T, cam.pos, { c: [1.4, 2.2, 0], s: [6, 2.8, 5] }, 60, "#FFF0C8", 1.1); rai(L, [4.8, 3.4, -0.6], [0.4, 0.8, 0.4], 0.9, cam.pos, 0.2); for (const [x, z] of [[0, 0]]) void x, void z; if (s === "BEB-04") coupsPieds(L, d, T); void LAINE; }
  if (s === "GES-03") craieAuSol(L, d, T);
  if (s === "GES-04") {
    const { i } = prise(d, T), n = PRISES[i]; if (n === "pluie") { pluie(L, T, { c: [0, 4, -0.6], s: [17, 9, 9] }, 260); impacts(L, T, { c: [0, 0.02, 2], s: [11, 0, 7] }, 60); } if (n === "nuit") { const v = cam.pos; vapeur(L, [0.4, 1.7, 2.2], T, v, { n: 3, h: 0.5, r: 0.2, force: 0.2 }); }
    if (n !== "pluie") eclats(L, T, prise(d, T).t0 + 0.08, [-0.1, 0.05, 2.3], { n: 14, v: 1.4, c: ["#D8CCB4", "#B8AC94"], k: "beton", e: 0.08, g: i * 40 });
  }
  if (s === "GES-07") eclats(L, T, k.folie + 0.18, [2.3, 0.05, 0.6], { n: 30, v: 1.6, c: ["#D8CCB4", "#B8AC94"], k: "beton", e: 0.07, dir: [0, 0.6, 0] });
  if (s === "CDC-02") pq(L, [TABLEAU[0], TABLEAU[1], TABLEAU[2] + 0.02], [3.4, 2.1], texTableau(borne(u / 1.05)), { rug: 0.95 });
  if (s === "CDC-01" && T > k.brille - 0.05) etincelle(L, [0.13, ATELIER[1] + 0.62, ATELIER[2] + 0.2], cam.pos, T - k.brille);
  if (s === "CDC-03" || s === "CDC-04") { // papiers découpés lancés en l'air
    const C = ["#F2C83A", "#F4F0E6", "#D84A3A", "#4E8EC0", "#6AA858"], t0 = s === "CDC-03" ? k.leveC : k.leveC; for (const x of [-3, 3]) eclats(L, T, t0 + (x > 0 ? 0.08 : 0), [PODIUM[0] + x, 2.4, PODIUM[2]], { n: 70, v: 4.2, dir: [-x * 0.2, 1.5, 0.3], c: C, k: "papier", e: 0.17, g: x * 50 + 200, temps: 0.62 });
    if (s === "CDC-04") for (let i = 0; i < 26; i++) { const f = (alea(i * 3) + T * 0.13) % 1; bx(L, [PODIUM[0] - 2.4 + 4.8 * alea(i * 5) + 0.3 * Math.sin(T + i), 4.6 - 3.4 * f, PODIUM[2] - 1.8 + 2.4 * alea(i * 7)], [0.13, 0.02, 0.09], C[i % 5], "papier", [T * 2 + i, i, T * 1.4], null, undefined, false); }
    if (s === "CDC-04" && T > k.compter - 0.1) etincelle(L, [PODIUM[0] + 0.5, 2.2, PODIUM[2] + 0.9], cam.pos, T - k.compter);
  }
  if (ou === "mur") grains(L, T, cam.pos, { c: [0, 2.6, 0], s: [12, 4, 5] }, 60, "#FFD8A0", 1.2);
  if (s === "STA-03" || s === "STA-04" || s === "DRI-04") pq(L, [0, -90, 0], [0.1, 0.1], texCarnet());
  if (s === "STA-01") eclats(L, T, deb(d, s) + 0.42, [4.9, 0.05, -3.4], { n: 14, v: 1.3, c: HERBE, k: "herbe", e: 0.09 });
  if (s === "STA-05" && T > k.costaud) eclats(L, T, k.costaud + 0.12, [3.3, 0.05, -0.4], { n: 26, v: 2.2, c: HERBE, k: "herbe", e: 0.12 });
  if (s.startsWith("DRI") && s !== "DRI-01") {
    const m = six(d); // terre et herbe arrachées à chaque dribble
    m.t.forEach((t0, i) => { if (T > t0 - 0.35) sillon(L, [[-0.7, -0.62][0] * (i === 0 ? 1 : 0) + (i ? [0, 0.7, -0.9, -1.15, 1.3, -0.7][i] : 0), 0, m.z[i] + (i === 0 ? 1.4 : 0.1)], i === 0 ? PI : i === 4 ? 2.2 : 0.4 * i, i === 0 ? 2.9 : 0.8, k01(T, t0 - 0.3, t0 + 0.4)); eclats(L, T, t0 + [-0.12, 0.3, 0.5, 0.42, 0.06, 0.3][i], [i === 0 ? -0.62 : [0, 1, -1, -1.1, 1.2, -0.7][i], 0.08, m.z[i] + (i === 0 ? 0.6 : 0)], { n: 34, v: 2.7, dir: [0, 0.8, i === 0 ? -0.6 : 0], c: HERBE, k: "herbe", e: 0.13, g: i * 60 }); });
    if (s === "DRI-05") phrase(L, d, T, k01(T, deb(d, s) - 0.35, k.phrase + 0.75), cam);
    if (s === "DRI-03") traine(L, d, T);
  }
  if (ou === "piece") { grains(L, T, cam.pos, { c: [-1.4, 2.2, 0], s: [6, 3, 5] }, 60, "#FFE8B8", 1.2); rai(L, [-4.8, 3.6, -0.2], [0.2, 1.0, -0.4], 0.9, cam.pos, 0.25); if (T > k.coupeSac - 0.3 && T < k.coupeSac + 0.6) etincelle(L, [0.66, 1.6, -0.5], cam.pos, T - k.coupeSac); }
  if (ou === "quai") { const g = glisseQuai(d, T); for (let i = 0; i < 5; i++) { const x = -0.62 + i * 1.5 + (i % 2) * 0.24 + g * 1.4; if (Math.abs(x) < VITRE.l / 2 - 0.42 && Math.abs(x - 0.12) > 0.66) bx(L, [x, VITRE.y, 0.005], [i % 2 ? 0.07 : 0.17, VITRE.h - 0.16, 0.012], "#FFFFFF", "verre", [0, 0, -0.32], null, undefined, false); } vapeur(L, [-4.4 + 3 * u * 0.3, 0.2, 1.4], T, cam.pos, { n: 6, h: 2.4, r: 1.6, force: 0.22 }); }
  return L;
}
/** Courte traînée claire derrière le ballon pendant les six dribbles. */
function traine(L: ListeO, d: Donnees, T: number): void { let p = balle6(d, T); for (let i = 1; i < 14; i++) { const q = balle6(d, T - i * 0.022), e = 0.17 * (1 - i / 14); tube(L, p, q, e, "#FFE08A", "lum", 1.5 * (1 - i / 16)); p = q; } }
/** Éclat de lumière à quatre branches qui s'ouvre et s'éteint. */
function etincelle(L: ListeO, p: V3, cam: V3, u: number): void {
  const k = Math.sin(PI * borne((u + 0.06) / 0.62)); if (k < 0.02) return; const M = tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0.2 + u * 0.5]);
  for (const [w, h] of [[0.7, 0.045], [0.045, 0.7], [0.16, 0.16]] as const) L.p.push({ m: tr(M, [0, 0, 0.12], undefined, [w * k * 1.1, h * k * 1.1, 1]), tex: texHalo(), alpha: true, additif: true, opac: 0.75, brut: 1.3 });
}
/** La craie trace la fuite du ballon sur le béton ; la boucle est déjà dessinée. */
function craieAuSol(L: ListeO, d: Donnees, T: number): void {
  const u = traceEn(d, T), q = craieEn(d, T), S = SCHEMA;
  pq(L, [S.p[0], 0.022, S.p[2]], [S.l, S.h], texSchema(Math.round(u * 20)), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.95 });
  cy(L, [0, 0.13, 0], [0.085, 0.3, 0.085], "#FFF6E0", "mat", undefined, tr(null, q, [-0.3, 0, 0.1]), undefined, false);
  for (let i = 0; i < 12; i++) { const f = (alea(i * 3) + T * 2) % 1; bx(L, [q[0] + 0.3 * (alea(i) - 0.5), 0.03 + 0.12 * f, q[2] + 0.3 * (alea(i * 5) - 0.5)], [0.025, 0.02, 0.025], "#FFF6E0", "mat", undefined, null, undefined, false); }
}

// ------------------------------------------------------------------ Lumière
const E = ECLAIRAGES, avec = (b: Eclairage, o: Partial<Eclairage>): Eclairage => ({ ...b, ...o });
const SUD = avec(E.jour, { hemi: ["#CFE4FF", "#D8C4A0", 0.85], soleil: { dir: [0.5, 0.8, 0.55], c: "#FFEFCB", i: 2.9, ombre: 0.75 } });
const DORE = avec(E.soir, { ciel: { ...E.soir.ciel, zen: "#5E8AC8", mil: "#F0C08A", hor: "#FFE0A0" }, hemi: ["#F4D8C0", "#A8805A", 0.8], soleil: { dir: [-0.5, 0.42, 0.62], c: "#FFC07A", i: 2.8, ombre: 0.72 }, appoint: ["#FFE8D0", 0.16] });
const NUIT = avec(E.nuit, { hemi: ["#5E74C0", "#3A3450", 0.62], soleil: { dir: [0.35, 0.7, 0.55], c: "#A8BCFF", i: 1.15, ombre: 0.62 }, appoint: ["#C8D4FF", 0.12], lampes: [{ p: [12.4, 5.1, -6.6], c: "#FFC070", i: 46, dd: 24 }, { p: [-12.4, 5.1, 9.6], c: "#FFC070", i: 46, dd: 24 }, { p: [-2.1, 2.7, -11.6], c: "#FFD890", i: 14, dd: 12 }, { p: [2.4, 5.2, 5.2], c: "#FFC480", i: 30, dd: 16 }] });
const PRISE_L: Record<(typeof PRISES)[number], Eclairage> = {
  matin: avec(E.jour, { ciel: { ...E.jour.ciel, zen: "#6AA8E0", mil: "#C8E0F0", hor: "#FFE8C8" }, hemi: ["#DCE8FF", "#C8B89A", 0.8], soleil: { dir: [0.8, 0.42, 0.45], c: "#FFE2B0", i: 2.6, ombre: 0.7 } }),
  midi: avec(SUD, { soleil: { dir: [0.12, 1, 0.22], c: "#FFF8E8", i: 3.1, ombre: 0.8 } }), pluie: avec(E.gris, { hemi: ["#A8BCD0", "#6E7680", 0.95] }), soir: avec(E.soir, { soleil: { dir: [-0.7, 0.35, 0.5], c: "#FF9A5A", i: 2.6, ombre: 0.72 } }), nuit: NUIT,
  aube: avec(E.soir, { ciel: { ...E.soir.ciel, zen: "#6A78B8", mil: "#E8A8B8", hor: "#FFD8C0" }, hemi: ["#D8C0E0", "#8A7080", 0.8], soleil: { dir: [0.75, 0.3, 0.45], c: "#FFB0A0", i: 2.1, ombre: 0.65 } }), gris: E.gris, dore: DORE,
};
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = H.seg(d, T);
  if (s === "GES-04") return PRISE_L[PRISES[prise(d, T).i]];
  if (ou === "nuit") return NUIT;
  if (ou === "chambre") return avec(E.interieur, { hemi: ["#FFF0D8", "#B8906A", 0.72], soleil: { dir: [0.8, 0.62, 0.28], c: "#FFE2AE", i: 1.9, ombre: 0.66 }, appoint: ["#FFF0E0", s === "BEB-04" ? 0.3 : 0.14], lampes: [{ p: [3.6, 3.4, 0.4], c: "#FFE8C0", i: 7, dd: 11 }, { p: [-3.4, 3.6, 2.4], c: "#FFD8A8", i: 5, dd: 10 }] });
  if (ou === "hall") return avec(E.interieur, { hemi: ["#FFF4E0", "#A89A80", 0.8], soleil: { dir: [-0.35, 0.6, 0.8], c: "#FFEBC4", i: 2.0, ombre: 0.66 }, lampes: [{ p: [0.6, 3.9, 1.4], c: "#FFF0D0", i: 9, dd: 12 }] });
  if (ou === "mur") return avec(DORE, { soleil: { dir: [-0.25, 0.75, 0.75], c: "#FFBE74", i: 2.5, ombre: 0.4 }, hemi: ["#F8D8B0", "#B88A5A", 0.78] });
  if (ou === "stage") return avec(E.jour, { hemi: ["#D4E8FF", "#A8B47A", 0.85], soleil: { dir: s === "DRI-05" ? [-0.55, 0.62, 0.4] : s.startsWith("STA-03") || s === "STA-04" || s === "DRI-04" ? [0.7, 0.72, 0.4] : [0.62, 0.72, 0.62], c: "#FFF0CE", i: s === "DRI-05" ? 1.9 : 2.7, ombre: 0.72, zone: s === "DRI-05" ? 34 : undefined } });
  if (ou === "piece") return avec(E.interieur, { hemi: ["#F4F0F0", "#A88A6A", 0.7], soleil: { dir: [-0.75, 0.62, 0.42], c: "#FFDCA4", i: 2.0, ombre: 0.66 }, lampes: [{ p: [-3.6, 3.4, 0.6], c: "#FFE0B0", i: 7, dd: 11 }, { p: [3.2, 3.4, -3.6], c: "#FFE8C8", i: 3, dd: 6 }] });
  if (ou === "quai") return avec(E.jour, { hemi: ["#D8E4F4", "#B8A88C", 0.9], soleil: { dir: [0.45, 0.62, 0.8], c: "#FFEAC4", i: 2.2, ombre: 0.62 }, lampes: [{ p: [0.6, 4.0, -0.7], c: "#FFE4B8", i: 4, dd: 6 }, { p: [-0.9, 3.4, -0.5], c: "#FFE4B8", i: 2, dd: 5 }] });
  if (s.startsWith("CDC-03") || s === "CDC-04") return DORE;
  if (s === "GES-01") return avec(SUD, { soleil: { dir: [0.55, 0.75, -0.6], c: "#FFEFCB", i: 2.7, ombre: 0.72 } });
  return SUD;
}
void mel; void nuance; void zJ;
export const LIEU: LieuAtelier = { id: "castellane", ou: ouDe, acteurs: (d, T) => jeu(d, T).A, fixe: (ou) => fixe(ou), mobile: (d, T) => mobile(d, T), effets, lumiere };
