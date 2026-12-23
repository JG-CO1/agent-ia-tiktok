/** Lieu « lumiere », décors 2 : le laboratoire (soir puis matin), la salle de Stockholm, le parvis et la nef du Panthéon, la crypte, les archives. PUR. */
import { cadre, chaise, etagere, mur, porte, radiateur, repere, sol, table, tapis } from "../../../atelier/decors";
import { cahier, tubeRadium } from "../../commun";
import { texNom } from "../../toile";
import { PI, alea, bx, cy, encrier, etiquette, k01, liste, livres, mel, nuance, plume, pq, pt, sp, tr, tube, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texCalendrier, texCarnet, texEnseigne, texLisere, texPoche, texPortrait } from "./toile";

type Bx = (p: V3, s: V3, c: string, k?: Fam, r?: V3, nom?: string | false, lum?: number) => void;
const poser = (L: ListeO, M: M4 | null = null): Bx => (p, s, c, k = "mat", r, nom = false, lum) => bx(L, p, s, c, k, r, M, lum, nom);

// ================================================================== Le laboratoire. Bureau au milieu, elle est assise derrière (face à +z), fenêtre au fond à droite
export const BUREAU: V3 = [-0.4, 1.18, 0], SIEGE_L: V3 = [-0.4, 0, -1.06], FENETRE: V3 = [2.1, 2.65, -3.4], CROCHET: V3 = [-0.84, 3.2, -3.3], CAHIER_L: V3 = [-0.5, 1.18, -0.22];
export function labo(): ListeO {
  const L = liste(), B = poser(L);
  sol(L, 0, 1.2, 13, 10, "#A07A52", "parquet"); B([0, 5.3, 1.2], [13, 0.2, 10], "#D8CDB8", "platre");
  mur(L, [-6, -3.5], [6, -3.5], 5.2, { c: "#CDBFA6", k: "platre", soubassement: { h: 1.2, c: "#9FAAA8", k: "carrelage" }, ouv: [{ d: 7.0, l: 2.2, h: 2.6, y: 1.35 }], cadre: "#EDE4D2" });
  mur(L, [-6, 6], [-6, -3.5], 5.2, { c: "#C6B89E", k: "platre", soubassement: { h: 1.2, c: "#9FAAA8", k: "carrelage" }, ouv: [{ d: 5.6, l: 1.6, h: 3.3 }], cadre: "#EDE4D2" }); porte(L, [-5.95, 0, -1.2], PI / 2, 0, { c: "#8E6A48", vitre: true });
  mur(L, [5.6, -3.5], [5.6, 6], 5.2, { c: "#C6B89E", k: "platre", soubassement: { h: 1.2, c: "#9FAAA8", k: "carrelage" } });
  for (const x of [-1, 0, 1]) B([FENETRE[0] + x * 1.05, FENETRE[1], -3.42], [0.09, 2.6, 0.1], "#F2EADA", "bois"); for (const y of [-1.28, 0.3, 1.28]) B([FENETRE[0], FENETRE[1] + y, -3.42], [2.2, 0.09, 0.1], "#F2EADA", "bois");
  B([FENETRE[0], 1.3, -3.2], [2.5, 0.1, 0.5], "#EDE4D2", "bois"); radiateur(L, repere([FENETRE[0], 0, -3.18]), 1.9, 0.9); tube(L, [FENETRE[0] - 1.6, 4.32, -3.16], [FENETRE[0] + 1.6, 4.32, -3.16], 0.07, "#B08A3E", "metal");
  // patère de bois et crochets, calendrier, portrait
  B([CROCHET[0] + 0.2, CROCHET[1] + 0.06, -3.32], [1.5, 0.2, 0.08], "#7A5232", "bois"); for (const x of [0, 0.7]) { tube(L, [CROCHET[0] + x, CROCHET[1] + 0.04, -3.28], [CROCHET[0] + x, CROCHET[1] + 0.02, -3.08], 0.06, "#C8983E", "metal"); sp(L, [CROCHET[0] + x, CROCHET[1] + 0.05, -3.06], [0.09, 0.09, 0.09], "#C8983E", "metal"); }
  B([0.36, 2.42, -3.325], [0.62, 0.78, 0.05], "#7A5232", "bois"); cadre(L, [-2.0, 2.75, -3.34], 0, [0.62, 0.78], texPortrait(), "#5A3A22");
  // paillasse de droite : électromètre de laiton, balance ; étagère de flacons à gauche
  table(L, repere([4.55, 0, -1.4], -PI / 2), [3.4, 1.25, 1.2], "#8A5E38"); const E: V3 = [4.5, 1.25, -1.8]; cy(L, [E[0], 1.32, E[2]], [0.7, 0.14, 0.7], "#5A3A22", "bois", undefined, null, undefined, false); cy(L, [E[0], 1.7, E[2]], [0.46, 0.62, 0.46], "#D0A04A", "metal", undefined, null, undefined, false); cy(L, [E[0], 2.05, E[2]], [0.54, 0.08, 0.54], "#E0B45A", "metal", undefined, null, undefined, false); tube(L, [E[0], 2.05, E[2]], [E[0], 2.6, E[2]], 0.08, "#D0A04A", "metal"); sp(L, [E[0], 2.66, E[2]], [0.16, 0.16, 0.16], "#E0B45A", "metal"); for (let i = 0; i < 3; i++) cy(L, [4.4 + 0.1 * i, 1.25 + 0.2, -0.9 + i * 0.4], [0.3, 0.4 + 0.08 * i, 0.3], "#DCE8EE", "verre", undefined, null, undefined, false);
  etagere(L, repere([-4.0, 0, -3.05]), [2.5, 4.0, 0.6], 11, "#7A5232", 4, 0.62); for (let i = 0; i < 9; i++) { const y = 0.1 + (i % 3) * 0.98 + 0.98, x = -4.9 + alea(i) * 1.8; cy(L, [x, y + 0.2, -2.78], [0.2, 0.36, 0.2], ["#C88A5A", "#8A9AC8", "#E8D8A8", "#B05A4A"][i % 4], "lisse", undefined, null, undefined, false); cy(L, [x, y + 0.42, -2.78], [0.1, 0.1, 0.1], "#8A5E36", "bois", undefined, null, undefined, false); }
  // le bureau : lampe d'opaline, livres, encrier, crayons, cahier ouvert
  table(L, repere([BUREAU[0], 0, BUREAU[2]]), [3.3, 1.18, 1.3], "#8E5E36"); chaise(L, repere(SIEGE_L, 0), 0.46, "#7E5230", "bois", "#8A6A52"); tapis(L, [-0.4, 0.004, 0.5], [5, 4.4], "#7A3E3A", "#A8705A");
  const X = 0.86, Z = -0.02; cy(L, [X, 1.22, Z], [0.42, 0.08, 0.42], "#B08A3E", "metal", undefined, null, undefined, false); cy(L, [X, 1.5, Z], [0.07, 0.56, 0.07], "#C49A48", "metal", undefined, null, undefined, false); cy(L, [X, 1.82, Z], [0.66, 0.1, 0.66], "#F0E2C0", "lisse", undefined, null, undefined, false); cy(L, [X, 1.92, Z], [0.5, 0.12, 0.5], "#F0E2C0", "lisse", undefined, null, undefined, false); cy(L, [X, 2.0, Z], [0.26, 0.08, 0.26], "#C49A48", "metal", undefined, null, undefined, false);
  livres(L, [-1.72, 1.18, 0.02], 5, 4); encrier(L, [-1.12, 1.18, -0.02]); cy(L, [0.42, 1.3, 0.3], [0.2, 0.24, 0.2], "#6A7A88", "lisse", undefined, null, undefined, false); for (let i = 0; i < 4; i++) tube(L, [0.4 + 0.03 * i, 1.24, 0.3], [0.34 + 0.06 * i, 1.68 + 0.05 * alea(i), 0.27 + 0.03 * i], 0.03, ["#C8883A", "#8A3A2E", "#3A4A6A", "#C8A86A"][i], "bois");
  return L;
}
/** Fenêtre (dehors du moment), rideaux, ampoule, cahier. `jour` : 0 = soir, 1 = matin ; `vent` : force. */
export function laboMobile(L: ListeO, T: number, jour: number, vent: number): void {
  const B = poser(L), F0 = FENETRE;
  B([F0[0], F0[1], -4.4], [4.6, 4.4, 0.05], jour ? "#FFE6BE" : "#6A6CA4", "lum", undefined, false, jour ? 0.95 : 0.75); B([F0[0], F0[1] - 1.3, -4.36], [4.6, 1.3, 0.05], jour ? "#FFD49A" : "#C88E88", "lum", undefined, false, 0.85);
  for (let i = 0; i < 5; i++) B([F0[0] - 1.9 + i * 0.95, 1.2 + 0.5 * alea(i * 3), -4.2], [0.9, 1.3 + 0.5 * alea(i), 0.1], jour ? ["#B8A4A0", "#C8B0A2"][i % 2] : ["#3A3E66", "#454670"][i % 2], "sans"); if (!jour) for (let i = 0; i < 5; i++) B([F0[0] - 1.8 + i * 0.9, 1.6 + 0.2 * alea(i), -4.13], [0.12, 0.16, 0.02], "#FFD890", "lum", undefined, false, 1.1);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = i / 4, a = vent * (0.5 + 0.5 * Math.sin(T * 1.3 + s)) * (0.25 + 0.55 * u) + 0.03 * Math.sin(T * 1.7 + i); const M = tr(null, [F0[0] + s * (1.42 - i * 0.15), 4.28, -3.12 + 0.05 * (i % 2)], [-a * 0.42, 0, s * a * 0.12]); bx(L, [0, -1.0, 0], [0.18, 2.0, 0.07], i % 2 ? "#E8DCC4" : "#F4EAD4", "tissu", undefined, M, undefined, false); const N = tr(M, [0, -2.0, 0], [-a * 0.5 - 0.1 * vent * Math.sin(T * 2.6 + i * 0.7), 0, 0]); bx(L, [0, -0.62, 0], [0.18, 1.28, 0.07], i % 2 ? "#E8DCC4" : "#F4EAD4", "tissu", undefined, N, undefined, false); }
  cy(L, [0.86, 1.74, -0.02], [0.34, 0.08, 0.34], jour ? "#D8D0BC" : "#FFE0A0", jour ? "lisse" : "lum", undefined, null, 1.5, false); cy(L, [0.86, 1.86, -0.02], [0.67, 0.11, 0.67], "#FFE6B8", jour ? "verre" : "lum", undefined, null, 0.72, false);
  if (jour) pq(L, [0.36, 2.42, -3.295], [0.5, 0.625], texCalendrier(), { rug: 0.9 }); else B([0.36, 2.42, -3.295], [0.5, 0.625, 0.01], "#EFE6D0", "papier");
}
/** Cahier ouvert à plat, pages lisibles depuis la chaise (elle regarde vers +z). */
export function cahierOuvert(L: ListeO, p: V3, g: Parameters<typeof pq>[3], gauche?: Parameters<typeof pq>[3], e = 1): void {
  const M = tr(null, p, [0, 0.04, 0], e);
  bx(L, [0, 0.018, 0], [1.16, 0.035, 0.82], "#2A2A30", "cuir", undefined, M, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.285, 0.05, 0], [0.55, 0.05, 0.77], "#F0E6CC", "papier", [0, 0, s * 0.03], M, undefined, false); const t = s < 0 ? g : gauche ?? g; pq(L, [s * 0.285, 0.079, 0], [0.55, 0.77], t, { M, r: [-PI / 2, 0, PI], rug: 0.95 }); }
}
/** Repère de la poche de poitrine de la blouse pendue. */
export const POCHE_C: V3 = [CROCHET[0] + 0.27, CROCHET[1] - 0.92, -2.8];
/** La blouse grise au crochet : elle bouge à peine. La poche luit. */
export function blousePendue(L: ListeO, T: number): void {
  const a = 0.018 * Math.sin(T * 1.25), M = tr(null, [CROCHET[0], CROCHET[1] - 0.02, -3.04], [0.012 * Math.sin(T * 0.9), 0, a]), B = poser(L, M), c = "#A9ACB2", d = "#9A9DA4";
  B([0, -0.1, 0.02], [0.34, 0.1, 0.12], "#8A8D94", "tissu"); for (const s of [-1, 1]) { B([s * 0.23, -0.2, 0.02], [0.5, 0.2, 0.26], c, "tissu", [0, 0, -s * 0.34]); B([s * 0.15, -0.22, 0.17], [0.28, 0.13, 0.07], "#D8DADE", "tissu", [0.2, 0, s * -0.4]); B([s * 0.56, -0.86, 0.02], [0.3, 1.24, 0.28], d, "tissu", [0.02, 0, s * (0.07 + a)]); B([s * 0.61, -1.5, 0.03], [0.32, 0.1, 0.3], "#C4C7CC", "tissu", [0, 0, s * 0.07]); }
  B([0, -0.84, 0.03], [0.92, 1.2, 0.34], c, "tissu"); B([0, -1.82, 0.03], [1.04, 0.86, 0.4], c, "tissu", [0.01, 0, a * 0.5]); for (const x of [-0.34, -0.12, 0.13, 0.36]) B([x, -1.86, 0.235], [0.05, 0.76, 0.02], d, "tissu"); B([0, -1.2, 0.215], [0.08, 1.96, 0.02], d, "tissu"); for (let i = 0; i < 5; i++) sp(L, pt(M, [0, -0.44 - i * 0.34, 0.235]), [0.06, 0.06, 0.03], "#D8DADE", "lisse");
  pocheLuit(L, tr(M, [0.27, -0.9, 0.215]), T, 3, 1);
}
/** Poche qui luit : trois tubes dépassent. `M` = centre de la poche, face vers +z ; `n` tubes, `e` échelle. */
export function pocheLuit(L: ListeO, M: M4, T: number, n = 3, e = 1, retard = 1): void {
  for (let i = 0; i < n; i++) { const dy = i === n - 1 ? 0.3 * (1 - retard) : 0; tubeRadium(L, tr(M, [(-0.075 + i * 0.077) * e, (0.055 + 0.018 * (i % 2) + dy) * e, -0.012 * e], [0, 0, [0.09, -0.02, -0.11][i]], 0.6 * e), T, 1); }
  bx(L, [0, -0.03 * e, 0.012 * e], [0.3 * e, 0.3 * e, 0.075 * e], "#8E9298", "tissu", undefined, M, undefined, false);
  pq(L, [0, -0.03 * e, 0.0515 * e], [0.3 * e, 0.3 * e], texPoche(n), { M, brut: 0.86 });
}
/** Lunettes rondes repliées, posées. `M` = centre entre les verres, à plat (y = haut). */
export function lunettesPosees(L: ListeO, M: M4): void {
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = (i * 2 * PI) / 12; bx(L, [s * 0.17 + Math.cos(a) * 0.12, 0.13 + Math.sin(a) * 0.12, 0], [0.066, 0.026, 0.03], "#4A4640", "metal", [0, 0, a + PI / 2], M, undefined, false); } cy(L, [s * 0.17, 0.13, 0], [0.22, 0.012, 0.22], "#E8F4FA", "verre", [PI / 2, 0, 0], M, undefined, false); bx(L, [s * 0.02, 0.05, s > 0 ? -0.05 : -0.085], [0.56, 0.022, 0.022], "#4A4640", "metal", [0, s * 0.05, 0], M, undefined, false); bx(L, [s * 0.29, 0.1, -0.03], [0.022, 0.11, 0.07], "#4A4640", "metal", undefined, M, undefined, false); }
  bx(L, [0, 0.16, 0], [0.11, 0.024, 0.026], "#4A4640", "metal", undefined, M, undefined, false);
}
export const plumePosee = (L: ListeO, p: V3, ry: number): void => plume(L, tr(null, p, [0, ry, PI / 2 - 0.03]));

// ================================================================== Stockholm, décembre 1935 : grande salle bleu et or. Scène à z < -4,4 (y = 0,9)
export const SCENE = { y: 0.9, z: -5.7 }, RANG0 = -1.2, VIDE: V3 = [1.35, 0, RANG0];
export const PLACES: V3[] = []; for (let r = 0; r < 2; r++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if (s < 0 || i) PLACES.push([s * (1.35 + i * 1.88), 0, RANG0 + r * 1.85]);
export function stockholm(): ListeO {
  const L = liste(), B = poser(L), y = SCENE.y;
  sol(L, 0, 2, 26, 26, "#B08A5C", "parquet"); B([0, 0.012, 1.6], [1.7, 0.02, 12], "#8A2E38", "laine"); for (const s of [-1, 1]) B([s * 0.78, 0.016, 1.6], [0.06, 0.02, 12], "#D8A848", "laine");
  B([0, y / 2, -8.3], [17, y, 7.8], "#6E4630", "bois", undefined, "scene"); B([0, y + 0.01, -8.2], [16.4, 0.02, 7.4], "#2E4A7E", "laine"); for (let i = 0; i < 3; i++) B([0, (y * (3 - i)) / 8, -4.2 + i * 0.4], [4.6, (y * (3 - i)) / 4, 0.4], "#7E5438", "bois", undefined, "marche");
  // murs, pilastres bleus à chapiteaux dorés, hautes fenêtres sur la nuit d'hiver
  mur(L, [-12, -12.2], [12, -12.2], 10, { c: "#E0D2B4", k: "platre", soubassement: { h: 1.6, c: "#8E6240", k: "bois" } }); for (const s of [-1, 1]) mur(L, s < 0 ? [-12, 12] : [12, -12.2], s < 0 ? [-12, -12.2] : [12, 12], 10, { c: "#DCCDAE", k: "platre", soubassement: { h: 1.6, c: "#8E6240", k: "bois" } });
  B([0, 10.1, 0], [25, 0.3, 26], "#EADFC6", "platre"); for (let i = 0; i < 6; i++) B([0, 9.8, -10 + i * 4], [24, 0.4, 0.5], "#C8A050", "bois");
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -10 + i * 4.4; B([s * 11.6, 5, z], [0.6, 9.8, 0.9], "#3E5E9A", "lisse"); B([s * 11.5, 9.0, z], [0.8, 0.5, 1.2], "#E0B45A", "metal"); B([s * 11.78, 5.2, z + 2.2], [0.1, 5.2, 1.9], "#5A72B0", "lum", undefined, false, 0.7); for (const q of [-0.5, 0.5]) B([s * 11.7, 5.2, z + 2.2 + q], [0.1, 5.2, 0.08], "#F2E8D2", "bois"); for (let k = 0; k < 4; k++) B([s * 11.7, 3.4 + k * 1.3, z + 2.2], [0.1, 0.08, 1.9], "#F2E8D2", "bois"); }
  // fond de scène : tentures bleu nuit, frange d'or, colonnes ; plantes, guirlande de fleurs
  for (let i = 0; i < 34; i++) B([-8.4 + i * 0.51, 5.2, -11.86 + 0.09 * (i % 2)], [0.52, 8.4, 0.2], i % 2 ? "#2A4680" : "#345292", "tissu"); B([0, 8.8, -11.6], [18, 0.9, 0.3], "#345292", "tissu"); B([0, 8.3, -11.56], [18, 0.14, 0.3], "#E0B45A", "tissu"); for (const s of [-1, 1]) for (const x of [5.6, 8.8]) { cy(L, [s * x, y + 4.2, -11.0], [0.9, 8.4, 0.9], "#F0E6D0", "pierre", undefined, null, undefined, "colonne"); cy(L, [s * x, y + 0.2, -11.0], [1.2, 0.4, 1.2], "#E0B45A", "metal", undefined, null, undefined, false); cy(L, [s * x, y + 8.2, -11.0], [1.2, 0.4, 1.2], "#E0B45A", "metal", undefined, null, undefined, false); }
  for (let i = 0; i < 54; i++) { const x = -8.2 + i * 0.31; if (Math.abs(x) < 2.4) continue; sp(L, [x, y + 0.06 + 0.1 * alea(i), -4.5 + 0.1 * alea(i * 3)], [0.34, 0.32, 0.34], ["#F4E8D0", "#E8B0B0", "#5E8A56", "#F0D070"][i % 4], "tissu"); }
  // lustres de cristal
  for (const z of [-7, 0.5]) for (const x of [-4.2, 4.2]) { tube(L, [x, 10, z], [x, 7.9, z], 0.06, "#C8A050", "metal"); for (const [r, h] of [[1.5, 7.2], [0.9, 7.7]]) for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; sp(L, [x + Math.cos(a) * r, h + 0.22, z + Math.sin(a) * r], [0.13, 0.26, 0.13], "#FFE8BC", "lum", undefined, null, 1.7); cy(L, [x + Math.cos(a) * r, h, z + Math.sin(a) * r], [0.12, 0.2, 0.12], "#E0B45A", "metal", undefined, null, undefined, false); B([x + Math.cos(a) * r, h - 0.08, z + Math.sin(a) * r], [0.1, 0.07, (r * PI) / 6 + 0.05], "#E0B45A", "metal", [0, -a, 0]); } sp(L, [x, 6.9, z], [0.5, 0.6, 0.5], "#E8F2FA", "verre"); }
  // chaises
  for (const p of [...PLACES, VIDE]) chaise(L, repere(p, PI), 0.46, "#C89A4A", "bois", "#8A2A34"); for (let i = 0; i < 6; i++) chaise(L, repere([-5 + i * 2, y, -9.5], 0), 0.46, "#C89A4A", "bois", "#8A2A34");
  return L;
}
/** Petit pupitre devant Irène, avec l'étiquette de son nom. */
export const PUPITRE: V3 = [0.92, SCENE.y, SCENE.z + 0.86];
export function pupitre(L: ListeO, k: number): void {
  const [x, y, z] = PUPITRE; bx(L, [x, y + 0.5, z], [0.7, 1.0, 0.3], "#7E5438", "bois", undefined, null, undefined, "pupitre"); bx(L, [x, y + 1.02, z], [1.5, 0.08, 0.44], "#8E6240", "bois", undefined, null, undefined, "pupitre"); bx(L, [x, y + 0.5, z + 0.16], [0.5, 0.7, 0.03], "#6A4430", "bois", undefined, null, undefined, false);
  etiquette(L, tr(null, [x, y + 1.24, z + 0.12], [-0.16, 0, 0]), 1.42, texNom("Irène Joliot-Curie", k));
}

// ================================================================== Le Panthéon de l'extérieur, en contre-plongée (pas d'inscription au fronton)
export function parvis(): ListeO {
  const L = liste(), B = poser(L), P1 = "#D8CBB2", P2 = "#C4B69C", P3 = "#A89A84";
  B([0, -0.15, 14], [90, 0.3, 40], "#A8A098", "pave", undefined, "sol"); for (let i = 0; i < 9; i++) B([0, 0.12 + i * 0.24, 2.6 - i * 0.5], [24 - i * 0.2, 0.26, 5.6 - i * 0.02], i % 2 ? P1 : P2, "pierre", undefined, "marche");
  const y = 2.3; for (let i = 0; i < 6; i++) { const x = -8.5 + i * 3.4; B([x, y + 0.3, -1.6], [2.1, 0.6, 2.1], P1, "pierre", undefined, "socle"); cy(L, [x, y + 0.75, -1.6], [1.9, 0.4, 1.9], P1, "pierre", undefined, null, undefined, false); cy(L, [x, y + 7.2, -1.6], [1.55, 12.8, 1.55], P1, "pierre", undefined, null, undefined, "colonne"); for (let k = 0; k < 11; k++) { const a = -1.5 + k * 0.3; B([x + Math.sin(a) * 0.78, y + 7.2, -1.6 + Math.cos(a) * 0.78], [0.09, 12.4, 0.05], P3, "pierre", [0, a, 0]); } for (let k = 0; k < 3; k++) cy(L, [x, y + 13.3 + k * 0.42, -1.6], [1.7 + k * 0.24, 0.4, 1.7 + k * 0.24], k % 2 ? P2 : P1, "pierre", undefined, null, undefined, false); for (const s of [-1, 1]) sp(L, [x + s * 0.86, y + 14.0, -0.9], [0.44, 0.44, 0.44], P1, "pierre"); }
  B([0, y + 15.2, -1.8], [21.6, 1.1, 3.4], P1, "pierre"); B([0, y + 16.0, -1.7], [22.4, 0.5, 4.0], P2, "pierre"); for (let i = 0; i < 26; i++) B([-10.6 + i * 0.85, y + 15.72, 0.1], [0.4, 0.24, 0.3], P1, "pierre"); for (let i = 0; i < 9; i++) B([0, y + 16.5 + i * 0.42, -1.9], [20.6 - i * 2.3, 0.42, 2.8], i % 2 ? P2 : P1, "pierre"); for (const s of [-1, 1]) B([s * 5.5, y + 18.5, -1.7], [12.2, 0.5, 3.9], P2, "pierre", [0, 0, -s * 0.355]);
  B([0, y + 7.4, -6.4], [26, 15, 3], P3, "pierre", undefined, "mur"); B([0, y + 4.4, -4.8], [3.6, 8.6, 0.3], "#4A3A30", "bois"); B([0, y + 4.4, -4.6], [0.1, 8.6, 0.2], "#C8A050", "metal"); for (const x of [-1, 1]) for (let k = 0; k < 4; k++) B([x * 0.9, y + 1.5 + k * 2, -4.6], [1.3, 1.5, 0.1], "#5E4A3C", "bois"); for (const s of [-1, 1]) B([s * 19, y + 6.4, -9], [14, 13, 6], P2, "pierre"); for (const s of [-1, 1]) B([s * 19, y + 13.2, -8.8], [14.6, 0.8, 6.6], P1, "pierre");
  // la coupole
  cy(L, [0, 24, -20], [15, 9, 15], P2, "pierre", undefined, null, undefined, false); for (let i = 0; i < 20; i++) { const a = (i * PI) / 10; cy(L, [Math.cos(a) * 8.6, 26.5, -20 + Math.sin(a) * 8.6], [0.9, 8.4, 0.9], P1, "pierre", undefined, null, undefined, false); } cy(L, [0, 31.2, -20], [19.4, 1.0, 19.4], P1, "pierre", undefined, null, undefined, false); cy(L, [0, 33, -20], [14.6, 3, 14.6], P2, "pierre", undefined, null, undefined, false); sp(L, [0, 34.2, -20], [14.8, 16.4, 14.8], "#9AA6A8", "tole"); for (let i = 0; i < 16; i++) { const a = (i * PI) / 8; for (let k = 0; k < 6; k++) { const b = 0.1 + k * 0.24; B([Math.cos(a) * 7.4 * Math.cos(b), 34.2 + 8.2 * Math.sin(b), -20 + Math.sin(a) * 7.4 * Math.cos(b)], [0.3, 1.9, 0.3], "#84929A", "tole", [Math.sin(a) * -b, 0, Math.cos(a) * b]); } } cy(L, [0, 43.4, -20], [2.6, 3.4, 2.6], P1, "pierre", undefined, null, undefined, false); sp(L, [0, 45.4, -20], [2.6, 2.4, 2.6], "#9AA6A8", "tole"); tube(L, [0, 46, -20], [0, 49, -20], 0.2, "#D8B44A", "metal");
  for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) { const x = s * (13.6 + i * 6), z = 7 + i * 2; cy(L, [x, 2.4, z], [0.2, 4.8, 0.2], "#2E3440", "metal", undefined, null, undefined, false); sp(L, [x, 5.0, z], [0.6, 0.7, 0.6], "#F6EED8", "lisse"); } }
  return L;
}

// ================================================================== La nef : colonnes immenses, coupole percée de soleil, deux cercueils sous un voile
export const CERC_M: V3 = [1.05, 0, -6.6], CERC_P: V3 = [-2.0, 0, -9.2];
function cercueil(L: ListeO, p: V3, nom: string): void {
  const M = repere(p), B = poser(L, M);
  B([0, 0.16, 0], [2.3, 0.32, 3.9], "#8E8474", "pierre", undefined, "catafalque"); B([0, 0.5, 0], [1.9, 0.4, 3.5], "#A89C88", "pierre", undefined, "catafalque"); B([0, 0.73, 0], [2.0, 0.07, 3.6], "#C8A050", "metal");
  B([0, 1.2, 0], [1.24, 0.86, 2.9], "#EFE6D2", "tissu", undefined, "cercueil"); B([0, 1.66, 0], [1.1, 0.1, 2.76], "#F6EEDC", "tissu"); for (const s of [-1, 1]) for (let i = 0; i < 10; i++) B([s * 0.64, 1.14, -1.35 + i * 0.3], [0.07, 0.86, 0.16], i % 2 ? "#E2D7C0" : "#F6EEDC", "tissu", [0, 0, s * 0.05]); for (let i = 0; i < 5; i++) B([-0.5 + i * 0.25, 1.14, 1.47], [0.14, 0.86, 0.06], i % 2 ? "#F6EEDC" : "#E2D7C0", "tissu", [-0.05, 0, 0]);
  B([0, 1.72, 0], [0.34, 0.03, 2.8], "#D8B45A", "tissu"); etiquette(L, tr(M, [0, 0.98, 1.6], [-0.1, 0, 0]), 1.5, texNom(nom)); B([0, 0.78, 1.57], [1.56, 0.06, 0.16], "#C8A050", "metal");
  for (let i = 0; i < 16; i++) { const a = (i * PI) / 8; sp(L, pt(M, [Math.cos(a) * 0.36, 1.78, 0.5 + Math.sin(a) * 0.36]), [0.2, 0.16, 0.2], ["#F0D8D8", "#D87A84", "#6E9060", "#F4E4B0"][i % 4], "tissu"); }
}
export function nef(): ListeO {
  const L = liste(), B = poser(L), P1 = "#E0D4BC", P2 = "#CCBFA6", P3 = "#B4A68E";
  sol(L, 0, -9, 24, 44, "#CFC4AE", "carrelage"); for (let i = 0; i < 12; i++) { B([0, 0.008, 9 - i * 3.2], [3.4, 0.014, 1.5], i % 2 ? "#8E5A4E" : "#5A6478", "carrelage"); for (const s of [-1, 1]) B([s * 2.9, 0.008, 9 - i * 3.2], [1.2, 0.014, 1.2], i % 2 ? "#5A6478" : "#8E5A4E", "carrelage"); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 8 - i * 4.2; if (i === 3 || i === 4) { if (i === 4) continue; } B([s * 5.4, 0.35, z], [1.8, 0.7, 1.8], P2, "pierre", undefined, "socle"); cy(L, [s * 5.4, 0.86, z], [1.6, 0.34, 1.6], P1, "pierre", undefined, null, undefined, false); cy(L, [s * 5.4, 6.4, z], [1.26, 11, 1.26], P1, "pierre", undefined, null, undefined, "colonne"); for (let k = 0; k < 12; k++) { const a = (k * PI) / 6; B([s * 5.4 + Math.sin(a) * 0.63, 6.4, z + Math.cos(a) * 0.63], [0.08, 10.6, 0.05], P3, "pierre", [0, a, 0]); } for (let k = 0; k < 3; k++) cy(L, [s * 5.4, 11.9 + k * 0.36, z], [1.4 + k * 0.24, 0.36, 1.4 + k * 0.24], k === 1 ? "#D8B45A" : P1, k === 1 ? "metal" : "pierre", undefined, null, undefined, false); for (const q of [-1, 1]) sp(L, [s * 5.4 - s * 0.62, 12.3, z + q * 0.62], [0.4, 0.4, 0.4], "#D8B45A", "metal"); }
  for (const s of [-1, 1]) { B([s * 5.4, 13.3, -9], [1.9, 0.9, 40], P1, "pierre"); B([s * 5.2, 13.9, -9], [2.3, 0.36, 40], P2, "pierre"); for (let i = 0; i < 46; i++) B([s * 4.4, 13.55, 10 - i * 0.86], [0.2, 0.24, 0.4], P2, "pierre"); mur(L, s < 0 ? [-10, 13] : [10, -30], s < 0 ? [-10, -30] : [10, 13], 13.4, { c: P2, k: "pierre", corniche: null }); for (let i = 0; i < 8; i++) { B([s * 9.8, 6.2, 5.6 - i * 4.2], [0.12, 6.2, 1.7], "#FFE9C0", "lum", undefined, false, 0.55); for (const q of [-0.4, 0.4]) B([s * 9.7, 6.2, 5.6 - i * 4.2 + q], [0.1, 6.2, 0.07], P3, "pierre"); } }
  // voûte en berceau, ouverte sous la coupole (z ≈ -8,8)
  for (let i = 0; i < 13; i++) { const z = 10 - i * 3.4; if (z < -3 && z > -15) continue; for (let k = 0; k < 11; k++) { const a = (PI * (k + 0.5)) / 11; B([Math.cos(a) * 5.2, 14 + Math.sin(a) * 4.2, z], [1.62, 0.5, 3.3], k % 2 ? P1 : P2, "pierre", [0, 0, a + PI / 2]); } }
  B([0, 9, -30.4], [24, 20, 0.6], P2, "pierre", undefined, "mur"); B([0, 8, -30], [4.6, 11, 0.2], "#FFE9C0", "lum", undefined, false, 0.7); for (const x of [-1.2, 0, 1.2]) B([x, 8, -29.8], [0.16, 11, 0.16], P3, "pierre"); for (let k = 0; k < 6; k++) B([0, 3.4 + k * 1.8, -29.8], [4.6, 0.12, 0.16], P3, "pierre");
  const D: V3 = [0, 14.4, -8.8]; for (let i = 0; i < 24; i++) { const a = (i * PI) / 12, X = Math.cos(a), Z = Math.sin(a); B([D[0] + X * 6.6, D[1] + 0.8, D[2] + Z * 6.6], [1.9, 1.5, 0.5], P1, "pierre", [0, PI / 2 - a, 0]); if (i % 2) B([D[0] + X * 6.6, D[1] + 4.0, D[2] + Z * 6.6], [1.3, 4.4, 0.1], "#FFF0CC", "lum", [0, PI / 2 - a, 0], false, 1.0); else cy(L, [D[0] + X * 6.5, D[1] + 4.0, D[2] + Z * 6.5], [0.8, 5, 0.8], P1, "pierre", undefined, null, undefined, false); B([D[0] + X * 6.6, D[1] + 6.8, D[2] + Z * 6.6], [1.9, 0.9, 0.7], i % 2 ? "#D8B45A" : P1, i % 2 ? "metal" : "pierre", [0, PI / 2 - a, 0]); for (let k = 0; k < 6; k++) { const b = 0.12 + k * 0.22, r = 6.5 * Math.cos(b); B([D[0] + X * r, D[1] + 7.2 + 6.2 * Math.sin(b), D[2] + Z * r], [(2 * PI * r) / 24 + 0.06, 1.5, 0.36], (i + k) % 2 ? P1 : "#C8D0D0", "platre", [-b * 0.95, PI / 2 - a, 0], false); } } cy(L, [D[0], D[1] + 13.3, D[2]], [2.6, 0.3, 2.6], "#FFF4D8", "lum", undefined, null, 1.5, false);
  cercueil(L, CERC_M, "Marie Curie"); cercueil(L, CERC_P, "Pierre Curie");
  for (const [x, z] of [[-0.62, -4.2], [2.75, -4.2], [-3.7, -6.8], [-0.4, -11.4]]) { cy(L, [x, 0.06, z], [0.5, 0.12, 0.5], "#C8A050", "metal", undefined, null, undefined, false); cy(L, [x, 0.9, z], [0.1, 1.7, 0.1], "#C8A050", "metal", undefined, null, undefined, "chandelier"); cy(L, [x, 1.76, z], [0.36, 0.06, 0.36], "#C8A050", "metal", undefined, null, undefined, false); cy(L, [x, 2.05, z], [0.15, 0.56, 0.15], "#F6EEDC", "lisse", undefined, null, undefined, false); }
  return L;
}
export const CIERGES: V3[] = [[-0.62, 2.42, -4.2], [2.75, 2.42, -4.2], [-3.7, 2.42, -6.8], [-0.4, 2.42, -11.4]];

// ================================================================== La crypte : une niche, une petite porte de plomb
export const NICHE = { l: 2.2, h: 2.5 };
export function crypte(): ListeO {
  const L = liste(), B = poser(L), P1 = "#C2B498", P2 = "#AEA086", l = NICHE.l, h = NICHE.h;
  B([0, -0.15, 3], [14, 0.3, 13], "#A3967E", "pave", undefined, "sol"); for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) B([-5 + i * 2, 0.002, -2.4 + k * 1.6], [1.9, 0.012, 1.5], nuance("#B0A288", 0.9 + 0.2 * alea(i * 7 + k)), "pierre");
  for (const s of [-1, 1]) B([s * (l / 2 + 2.6), 2.6, -0.4], [5.2, 5.2, 0.8], P1, "pierre", undefined, "mur"); B([0, h + 1.35, -0.4], [l, 2.7, 0.8], P1, "pierre", undefined, "mur"); for (const s of [-1, 1]) { B([s * (l / 2 + 0.2), h / 2, 0.06], [0.42, h, 0.24], "#D2C5AA", "pierre", undefined, "montant"); B([s * 6.2, 2.6, 4], [0.6, 5.2, 9.5], P2, "pierre", undefined, "mur"); }
  for (let i = 0; i < 7; i++) { const a = (PI * (i + 0.5)) / 7; B([Math.cos(a) * (l / 2 + 0.25), h + 0.05 + Math.sin(a) * 0.9, 0.1], [0.66, 0.46, 0.3], i % 2 ? "#D2C5AA" : "#C4B79C", "pierre", [0, 0, a + PI / 2]); } B([0, h + 0.32, -0.02], [l - 0.1, 0.62, 0.2], P2, "pierre");
  for (let i = 0; i < 9; i++) { const a = (PI * (i + 0.5)) / 9; for (const z of [1.4, 5.2]) B([Math.cos(a) * 6.0, 4.6 + Math.sin(a) * 2.4, z], [2.2, 0.5, 1.0], P2, "pierre", [0, 0, a + PI / 2]); } B([0, 7.2, 4], [13, 0.3, 10], "#8E8270", "pierre");
  // dedans : deux cercueils, plomb gris, dans la pénombre verte
  B([0, 1.3, -3.6], [l + 0.6, 2.8, 0.2], "#5E6468", "tole"); for (const s of [-1, 1]) B([s * (l / 2 + 0.1), 1.3, -2.2], [0.2, 2.8, 2.8], "#666C70", "tole"); B([0, 0.03, -2.2], [l, 0.06, 2.8], "#5A6064", "tole"); B([0, h + 0.1, -2.2], [l, 0.2, 2.8], "#5A6064", "tole");
  for (const [y, z] of [[0.42, -1.9], [1.32, -2.0]]) { B([0, y, z], [1.5, 0.56, 1.9], "#8A7A5E", "bois"); B([0, y + 0.31, z], [1.6, 0.08, 2.0], "#A08E6E", "bois"); B([0, y - 0.36, z], [l - 0.1, 0.09, 2.2], "#6E7478", "tole"); for (const s of [-1, 1]) B([s * 0.4, y, z + 0.97], [0.26, 0.06, 0.05], "#C8A050", "metal"); }
  // plaques gravées, lampes murales
  for (const [s, n] of [[-1, "PIERRE CURIE"], [1, "MARIE CURIE"]] as Array<[number, string]>) { B([s * 2.62, 1.78, 0.03], [1.94, 0.58, 0.08], "#D8CCB2", "pierre"); pq(L, [s * 2.62, 1.78, 0.076], [1.84, 0.46], texEnseigne({ l: [n], s: "pierre" }), { rug: 0.9 }); }
  for (const s of [-1, 1]) { cy(L, [s * 2.62, 3.1, 0.2], [0.34, 0.4, 0.34], "#FFE0A8", "lum", undefined, null, 1.2, false); cy(L, [s * 2.62, 2.86, 0.2], [0.4, 0.08, 0.4], "#8A6A3A", "metal", undefined, null, undefined, false); B([s * 2.62, 2.9, 0.06], [0.2, 0.5, 0.1], "#8A6A3A", "metal"); }
  return L;
}
/** La porte de plomb : charnière à gauche, s'ouvre vers nous. `k` 1 = ouverte, 0 = fermée. */
export function portePlomb(L: ListeO, k: number): void {
  const M = tr(null, [-NICHE.l / 2 + 0.02, 0, 0.06], [0, -1.75 * k, 0]), l = NICHE.l - 0.04, h = NICHE.h - 0.02, B = poser(L, M);
  B([l / 2, h / 2 + 0.05, 0], [l, h - 0.06, 0.24], "#7E868C", "tole", undefined, "porte de plomb"); for (const y of [0.3, h / 2, h - 0.28]) B([l / 2, y, 0.14], [l - 0.16, 0.2, 0.06], "#6A7278", "tole"); for (const x of [0.14, l - 0.14]) B([x, h / 2, 0.14], [0.2, h - 0.2, 0.06], "#6A7278", "tole");
  for (const y of [0.3, h / 2, h - 0.28]) for (let i = 0; i < 6; i++) sp(L, pt(M, [0.24 + i * 0.33, y, 0.18]), [0.1, 0.1, 0.07], "#9AA2A8", "metal"); cy(L, [l - 0.42, h / 2 + 0.42, 0.2], [0.4, 0.08, 0.4], "#5A6268", "metal", [PI / 2, 0, 0], M, undefined, false); bx(L, [l - 0.42, h / 2 + 0.42, 0.27], [0.5, 0.07, 0.07], "#B0B8BE", "metal", [0, 0, 0.8 * k], M, undefined, false);
}
/** Le liseré vert qui passe sous la porte et s'allonge sur les dalles. */
export function lisere(L: ListeO, T: number, k: number): void {
  if (k < 0.02) return; const v = 0.94 + 0.06 * Math.sin(T * 2.3), l = NICHE.l - 0.12;
  bx(L, [0, 0.022, 0.12], [l * mel(0.2, 1, k), 0.036, 0.1], "#9AFFD8", "lum", undefined, null, 1.5 * v * k, false);
  const p = mel(0.3, 2.1, k); pq(L, [0, 0.021, 0.2 + p / 2], [l * 1.24, p], texLisere(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, brut: 0.9, opac: Math.round(k * v * 16) / 20 });
}

// ================================================================== Les archives : une boîte de plomb, des gants, un compteur
export const BOITE: V3 = [-0.62, 1.18, 0.08], COMPTEUR: V3 = [1.12, 1.18, 0.22];
export function archives(): ListeO {
  const L = liste(), B = poser(L);
  sol(L, 0, 1, 12, 10, "#8A8E94", "beton"); mur(L, [-6, -3.9], [6, -3.9], 5, { c: "#B8BCC2", k: "platre" }); for (const s of [-1, 1]) mur(L, s < 0 ? [-5.6, 5] : [5.6, -3.9], s < 0 ? [-5.6, -3.9] : [5.6, 5], 5, { c: "#AEB4BC", k: "platre" }); B([0, 5.1, 0.6], [12, 0.2, 10], "#C8CCD0", "platre");
  for (const X of [-3.9, -1.3, 1.3, 3.9]) { for (const s of [-1, 1]) B([X + s * 1.2, 2.1, -3.4], [0.08, 4.2, 0.7], "#5E6870", "tole", undefined, "rayonnage"); for (let r = 0; r < 5; r++) { const y = 0.2 + r * 0.92; B([X, y, -3.4], [2.4, 0.07, 0.7], "#6E7880", "tole", undefined, "rayonnage"); for (let i = 0; i < 5; i++) { if (alea(X * 7 + r * 5 + i) > 0.9) continue; const h = 0.56 + 0.18 * alea(i + r * 3); B([X - 0.94 + i * 0.47, y + 0.04 + h / 2, -3.36], [0.42, h, 0.56], ["#9AA6B0", "#B0A48E", "#8A96A2", "#C2B69E"][(i + r + Math.round(X)) & 3], "papier"); B([X - 0.94 + i * 0.47, y + 0.24, -3.07], [0.2, 0.12, 0.01], "#F0EADA", "papier"); } } }
  table(L, repere([0, 0, 0]), [3.7, 1.18, 1.5], "#D8DCE0", "lisse"); B([0, 1.185, 0], [3.4, 0.012, 1.3], "#5A6E78", "mat");
  for (const x of [-2.2, 2.2]) { B([x, 4.5, 0.2], [1.8, 0.12, 0.5], "#E8ECF0", "tole"); B([x, 4.42, 0.2], [1.6, 0.05, 0.36], "#FFF6E0", "lum", undefined, false, 1.3); }
  // la boîte de plomb (vide au milieu), le compteur (cadran nu)
  const [x, y, z] = BOITE, c = "#747C84"; for (const s of [-1, 1]) { B([x + s * 0.66, y + 0.27, z], [0.13, 0.54, 1.06], c, "tole", undefined, "boite"); B([x, y + 0.27, z + s * 0.47], [1.2, 0.54, 0.13], c, "tole", undefined, "boite"); for (const q of [-0.4, 0.4]) sp(L, [x + q, y + 0.3, z + s * 0.545], [0.07, 0.07, 0.04], "#A2AAB2", "metal"); } B([x, y + 0.05, z], [1.2, 0.1, 0.86], "#59616A", "tole");
  B([-1.78, 1.24, 0.3], [0.5, 0.12, 0.66], "#9AB4C8", "papier"); B([1.72, 1.23, -0.3], [0.2, 0.1, 0.5], "#F0EADA", "papier");
  return L;
}
/** Couvercle, cahier dans la boîte, aiguille du compteur. `k` 0..1 = couvercle levé ; `aig` 0..1. */
export const couvercleM = (k: number): M4 => tr(null, [BOITE[0], BOITE[1] + 0.61 + 0.62 * k, BOITE[2] - 0.34 * k], [-1.12 * k, 0, 0]);
/** Le compteur : caisse, cadran nu, aiguille (0..1), voyant. `M` = repère du pied. */
function compteurObjet(L: ListeO, M: M4, T: number, aig: number): void {
  const B = poser(L, M);
  B([0, 0.3, 0], [0.86, 0.6, 0.5], "#C8863A", "tole", undefined, "compteur"); B([0, 0.62, 0], [0.7, 0.05, 0.12], "#2A2E34", "mat"); B([0, 0.36, 0.255], [0.66, 0.38, 0.03], "#F4EEDC", "papier"); for (let i = 0; i < 9; i++) { const a = 1.0 - i * 0.25; B([Math.sin(-a) * 0.27, 0.23 + Math.cos(a) * 0.24, 0.275], [0.016, i % 2 ? 0.04 : 0.07, 0.006], i > 5 ? "#C83A34" : "#2A2E34", "mat", [0, 0, a]); } for (const s of [-1, 1]) cy(L, [s * 0.26, 0.1, 0.27], [0.12, 0.06, 0.12], "#2A2E34", "lisse", [PI / 2, 0, 0], M, undefined, false);
  const a = 1.0 - 1.95 * aig; bx(L, [Math.sin(-a) * 0.12, 0.23 + Math.cos(a) * 0.12, 0.283], [0.022, 0.29, 0.01], "#C8262A", "mat", [0, 0, a], M, undefined, false); cy(L, [0, 0.23, 0.285], [0.06, 0.02, 0.06], "#2A2E34", "lisse", [PI / 2, 0, 0], M, undefined, false);
  sp(L, [-0.3, 0.66, 0], [0.09, 0.09, 0.09], aig > 0.5 && (T * 9) % 1 < 0.5 ? "#FFB04A" : "#8A4A2A", aig > 0.5 ? "lum" : "lisse", undefined, M, 1.4);
}
/** Compteur couché sur sa cale, cadran vers nous (plan des pages ouvertes). */
export const COMPTEUR_C: V3 = [0.68, 1.36, 0.24];
export function archivesMobile(L: ListeO, T: number, k: number, aig: number, pose: boolean, ouvert: boolean): void {
  if (!pose) { const M = couvercleM(k); bx(L, [0, 0, 0], [1.46, 0.14, 1.08], "#7E868E", "tole", undefined, M, undefined, false); bx(L, [0, -0.09, 0], [1.16, 0.06, 0.78], "#666E76", "tole", undefined, M, undefined, false); bx(L, [0, 0.075, 0], [1.2, 0.02, 0.8], "#8A929A", "tole", undefined, M, undefined, false); }
  const [x, y, z] = BOITE;
  if (!ouvert) { cahier(L, tr(null, [x - 0.38, y + 0.11, z], [0, 0, 0], 0.86), 0, 1, "#2A2A30"); etiquette(L, tr(null, [x - 0.09, y + 0.235, z - 0.08], [-PI / 2, 0, 0]), 0.5, texNom("Marie Curie")); compteurObjet(L, tr(null, COMPTEUR), T, aig); }
  else { cahierOuvert(L, [x, y + 0.1, z + 0.02], texCarnet(1), texCarnet(0), 0.98); bx(L, [COMPTEUR_C[0], 1.25, COMPTEUR_C[2] + 0.12], [0.7, 0.13, 0.36], "#2A2E34", "mat", undefined, null, undefined, false); compteurObjet(L, tr(null, COMPTEUR_C, [-0.72, -0.16, 0]), T, aig); }
}
export { k01 };
