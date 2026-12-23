/** Décors des années de gouvernante : le salon de la maison bourgeoise (jour d'hiver) et la petite chambre sous le toit où elle étudie seule. PUR. */
import { ASSISE, cadre, canape, chaise, commode, etagere, fenetre, lit, nuance, pileLivres, repere, table, tapis } from "../../../atelier/decors";
import { B, C, PI, alea, bougie, bx, cy, k01, livreFerme, livreOuvert, mel, pq, sp, tr, tube, type ListeO, type V3 } from "./outils";
import { givre, piece, poele } from "./decor-maison";
import { texCalendrier, texDos, texPage } from "./toile";

// ------------------------------------------------------------------ Le salon
export const SALON = { h: 1.1, table: [0, 0, -0.6] as V3, siege: 0.46 };
export function salon(L: ListeO): void {
  piece(L, { w: 6.6, d: 4.6, h: 5.0, c: "#D0A86A", sol: "#8A6242", soub: { h: 1.3, c: "#8E7A66", k: "bois" }, fond: [{ d: 1.6, l: 2.0, h: 2.8, y: 1.3 }, { d: 9.6, l: 2.0, h: 2.8, y: 1.3 }], plafond: "#B8A68A" });
  for (const x of [-4.0, 4.0]) { fenetre(L, [x, 2.7, -4.6], 0, 1.9, 2.8, { c: "#EADFC8", dehors: "#C6D6EA", lum: 0.85, rideau: "#9A3E48" }); givre(L, [x, 2.7, -4.5], 1.8, 2.8); }
  table(L, repere(SALON.table), [3.4, SALON.h, 1.5], "#7A4E30"); for (const x of [-1.5, 0, 1.5]) chaise(L, repere([x, 0, -1.85], 0), SALON.siege, "#84562F"); B(L, [0, SALON.h + 0.01, -0.6], [3.2, 0.015, 0.7], "#A84A44", "laine");
  // cahiers, plumier, encrier sur la table
  for (const x of [-1.32, 1.32]) { const M = tr(null, [x, SALON.h + 0.04, -0.95], [-PI / 2, 0, PI]); livreOuvert(L, M, 0.62, "#3E4E7E", 0.06); } C(L, [0.52, SALON.h + 0.08, -0.5], [0.18, 0.16, 0.18], "#22242C", "lisse"); tube(L, [0.52, SALON.h + 0.12, -0.5], [0.66, SALON.h + 0.6, -0.56], 0.03, "#E8E0D0", "papier"); C(L, [-0.5, SALON.h + 0.02, -0.42], [0.4, 0.03, 0.4], "#C9D2DE", "lisse"); for (let i = 0; i < 3; i++) sp(L, [-0.56 + i * 0.1, SALON.h + 0.12, -0.42 + 0.06 * (i % 2)], [0.17, 0.17, 0.17], ["#B8342E", "#D8923A", "#B8342E"][i], "lisse");
  poele(L, [-5.7, 0, -1.6], 1, "#C9BFAE"); canape(L, tr(null, [5.75, 0, -0.8], [0, -PI / 2, 0]), 3.2, "#7E3E48", ASSISE(), ["#D8A84A", "#5E7AA0"]); etagere(L, repere([0, 0, -4.2]), [2.6, 4.0, 0.6], 3, "#6E4629", 5); commode(L, repere([-2.3, 0, -4.15]), [1.3, 1.5, 0.7], "#6E4629"); tapis(L, [0, 0, 0.3], [8.0, 5.6], "#8E3A3A", "#D8B06A"); cadre(L, [6.42, 3.3, -0.8], -PI / 2, [1.5, 1.0], texPage(2), "#8A6A3A");
  // jouets : cheval de bois, cubes, toupie
  const M = repere([4.1, 0, 1.6], -0.7); for (const s of [-1, 1]) { B(L, [s * 0.24, 0.08, 0], [0.09, 0.1, 1.5], "#A8483E", "bois", undefined, M); for (const z of [-0.36, 0.36]) B(L, [s * 0.2, 0.42, z], [0.11, 0.6, 0.12], "#B8824E", "bois", undefined, M); } B(L, [0, 0.84, 0], [0.44, 0.42, 1.0], "#C08A54", "bois", undefined, M); B(L, [0, 1.24, 0.52], [0.26, 0.66, 0.34], "#C08A54", "bois", [0.4, 0, 0], M); B(L, [0, 1.5, 0.76], [0.24, 0.26, 0.5], "#C08A54", "bois", undefined, M); B(L, [0, 1.3, 0.34], [0.1, 0.62, 0.1], "#5A3222", "laine", [0.4, 0, 0], M); B(L, [0, 1.08, -0.05], [0.48, 0.07, 0.44], "#A8483E", "cuir", undefined, M);
  [["#B8483E", 0], ["#4E78B0", 0.42], ["#D8A23A", 0.2]].forEach(([c, x], i) => B(L, [-3.9 + Number(x), i === 2 ? 0.56 : 0.18, 1.3], [0.36, 0.36, 0.36], String(c), "bois", [0, 0.3 * i, 0]));
}

// ------------------------------------------------------------------ La petite chambre sous le toit
export const MANSARDE = { h: 1.08, bureau: [0, 0, 0] as V3, assise: 0.46, /** devant le parement du mur (z = −2,65), sinon les dernières feuilles s'y noient */ calendrier: [2.15, 2.75, -2.59] as V3, rebord: 1.62, fenetre: [-0.55, 2.75, -2.8] as V3 };
export function mansarde(L: ListeO): void {
  piece(L, { w: 4.2, d: 2.8, h: 4.6, c: "#8A7A7E", sol: "#6E4E38", soub: { h: 1.0, c: "#54423E", k: "bois" }, fond: [{ d: 2.45, l: 2.4, h: 2.2, y: MANSARDE.rebord }], plafond: "#5E4E48" });
  // pan de toit à gauche, poutres
  bx(L, [-3.35, 3.75, 0.6], [3.0, 0.16, 8], "#75665F", "bois", [0, 0, 0.82], null, undefined, "pan de toit"); for (const z of [-2.0, 0.2, 2.4]) B(L, [-3.2, 3.62, z], [2.9, 0.22, 0.24], "#4E3628", "bois", [0, 0, 0.82]); for (const z of [-2.0, 0.6]) B(L, [0.8, 4.45, z], [6.4, 0.26, 0.26], "#4E3628", "bois");
  bx(L, [MANSARDE.fenetre[0], MANSARDE.rebord + 0.02, -2.5], [2.7, 0.09, 0.62], "#7E5A3E", "bois", undefined, null, undefined, "rebord"); const n = MANSARDE.fenetre; for (const x of [-1.15, 0, 1.15]) B(L, [n[0] + x, n[1], -2.76], [0.1, 2.2, 0.12], "#D8CCB4", "bois"); for (const y of [-1.05, 0.2, 1.05]) B(L, [n[0], n[1] + y, -2.76], [2.4, 0.1, 0.12], "#D8CCB4", "bois");
  // bureau face à nous, chaise, petit lit, étagère de livres, malle, manteau
  table(L, repere(MANSARDE.bureau), [2.7, MANSARDE.h, 1.0], "#7A5232"); lit(L, repere([3.25, 0, -1.2]), [1.6, 3.0], "#5E3E2A", "#BDB4A6", "#5E6A8E", 0.5); etagere(L, repere([-2.75, 0, -2.5]), [1.4, 2.4, 0.5], 23, "#5E3E2A", 3); commode(L, tr(null, [-3.75, 0, 1.0], [0, PI / 2, 0]), [1.4, 1.1, 0.6], "#5E3E2A"); tapis(L, [0, 0, 0.9], [3.6, 1.7], "#5E4660", "#B89A6A");
  B(L, [3.4, 3.1, -2.6], [1.0, 0.1, 0.08], "#4E3424", "bois"); B(L, [3.4, 2.3, -2.5], [0.7, 1.5, 0.22], "#7A5638", "laine"); C(L, [1.15, MANSARDE.h + 0.08, -0.28], [0.18, 0.16, 0.18], "#22242C", "lisse"); tube(L, [1.15, MANSARDE.h + 0.12, -0.28], [1.3, MANSARDE.h + 0.62, -0.34], 0.03, "#D8D0C0", "papier");
}
/** Le dehors, derrière la fenêtre : la couleur suit l'heure (0 = nuit, 1 = jour). */
export function dehors(L: ListeO, j: number, T: number, neige = true): void {
  const [x, y] = MANSARDE.fenetre, q = Math.round(j * 10) / 10, m = (a: number, b: number) => Math.round(mel(a, b, q)).toString(16).padStart(2, "0"), c = `#${m(0x2a, 0xbe)}${m(0x40, 0xd2)}${m(0x86, 0xe8)}`;
  bx(L, [x, y, -3.6], [4.4, 3.4, 0.1], c, "lum", undefined, null, 0.85, false); for (let i = 0; i < 4; i++) B(L, [x - 1.9 + i * 1.2, y - 1.05 + 0.18 * (i % 2), -3.5], [1.2, 0.7, 0.1], q > 0.5 ? "#93A6C6" : "#1E2E62", "sans", [0, 0, 0.1 * (i % 2 ? 1 : -1)]);
  if (q < 0.4) sp(L, [x + 0.75, y + 0.62, -3.5], [0.4, 0.4, 0.05], "#F2EFD8", "lum", undefined, null, 1.0); if (neige) for (let i = 0; i < 26; i++) { const u = (T * (0.28 + 0.2 * alea(i)) + alea(i * 3)) % 1; B(L, [x - 1.2 + 2.4 * alea(i * 5) + 0.12 * Math.sin(T + i), y + 1.1 - 2.2 * u, -3.2], [0.04, 0.04, 0.02], "#E6EEFA", "lum", undefined, null, 0.8); }
}
/** Les cinq bougies du rebord : la première brûle et fond, puis la suivante… `u` 0..1 = les cinq ans. */
export function cinqBougies(L: ListeO, u: number, T: number): V3 {
  let f: V3 = [0, 0, 0]; for (let i = 0; i < 5; i++) { const k = Math.min(1, Math.max(0, u * 5 - i)), h = mel(0.78, 0.09, k), on = k > 0 && k < 0.98 ? k01(k, 0, 0.12) : 0, p: V3 = [MANSARDE.fenetre[0] - 1.0 + i * 0.5, MANSARDE.rebord + 0.065, -2.42], q = bougie(L, p, h, on, T, i * 2, { r: 0.19 }); if (on > 0.3) f = q; for (let n = 0; n < 5; n++) if (k > 0.2 + n * 0.14) C(L, [p[0] + Math.sin(n * 1.9) * 0.15, p[1] + 0.05, p[2] + Math.cos(n * 1.9) * 0.15], [0.14 * k, 0.05, 0.12 * k], "#F0E2BE", "lisse"); }
  return f;
}
/** Le calendrier du mur : la feuille du dessus s'arrache et s'envole (`k` 0..1). `dessous` = texture de la feuille découverte. */
export function calendrier(L: ListeO, pages: number, T: number, an: boolean, k: number): void {
  const [x, y, z] = MANSARDE.calendrier; B(L, [x, y, z], [0.98, 1.32, 0.06], "#5A3A26", "bois"); B(L, [x, y - 0.02, z + 0.04], [0.86, 1.14, 0.03 + 0.006 * pages], "#EFE6CE", "papier"); const zp = z + 0.062 + 0.004 * pages;
  pq(L, [x, y - 0.02, zp], [0.84, 1.12], an ? texCalendrier("", "1891") : texCalendrier(["JANVIER", "MARS", "JUIN", "AOÛT", "OCTOBRE"][pages % 5], String(3 + ((pages * 7) % 26))), { rug: 0.9 });
  if (k > 0 && k < 1) { const u = k * k, M = tr(null, [x - 0.5 * u - 0.9 * k * u, y + 0.56 + 0.3 * Math.sin(PI * k) - 0.7 * u * k, zp + 0.05 + 1.2 * k], [-0.3 - 1.5 * k, -0.5 * k, 0.9 * u]); pq(L, [0, -0.56, 0], [0.84, 1.12], texCalendrier(["JUIN", "AOÛT", "OCTOBRE", "JANVIER", "MARS"][pages % 5], String(4 + ((pages * 11) % 25))), { M, rug: 0.9 }); B(L, [0, -0.56, -0.008], [0.84, 1.12, 0.006], "#EFE6CE", "papier", undefined, M); }
}
/** La dernière feuille, déjà arrachée, glisse le long du mur sous le calendrier : « 1891 » se lit dès la première image. `t` = secondes depuis le début du plan. */
export function feuilleQuiTombe(L: ListeO, t: number): void {
  if (t < 0 || t > 1.4) return; const [x, y, z] = MANSARDE.calendrier, M = tr(null, [x - 0.12 - 0.5 * t + 0.1 * Math.sin(t * 7), y - 1.02 - 0.5 * t - 1.5 * t * t, z + 0.22 + 0.4 * t], [-0.35 - 0.9 * t, 0.3 * Math.sin(t * 5), 0.22 + 0.8 * t]);
  pq(L, [0, 0, 0.006], [0.84, 1.12], texCalendrier("OCTOBRE", "23"), { M, rug: 0.9 }); B(L, [0, 0, -0.002], [0.84, 1.12, 0.006], "#EFE6CE", "papier", undefined, M);
}
/** Feuilles arrachées qui tourbillonnent (les années passent). */
export function pagesVolantes(L: ListeO, t: number, n: number): void {
  for (let i = 0; i < n; i++) { const s = t - i * 0.085; if (s < 0) continue; const a = alea(i * 3), M = tr(null, [mel(2.0, -3.4, Math.min(1.2, s * (0.75 + 0.3 * a))), 3.0 + 0.75 * a + 0.35 * Math.sin(s * 3 + i) - 0.35 * s, -2.05 + 0.55 * alea(i * 7)], [0.5 * Math.sin(s * 5 + i), s * 1.4 + i, 0.5 * Math.cos(s * 4 + i)]); pq(L, [0, 0, 0.006], [0.44, 0.58], texCalendrier(["MAI", "JUILLET", "OCTOBRE"][i % 3], String(1 + ((i * 7) % 28))), { M, rug: 0.9 }); pq(L, [0, 0, -0.006], [0.44, 0.58], texCalendrier(["MAI", "JUILLET", "OCTOBRE"][i % 3], String(1 + ((i * 7) % 28))), { M, r: [0, PI, 0], rug: 0.9 }); }
}
/** Gros livre posé dos vers nous. `y` = hauteur du dessous ; `ry` petit désordre. */
export function groslivre(L: ListeO, x: number, y: number, z: number, titre: string, c: string, ry = 0): void {
  const M = tr(null, [x, y, z], [0, ry, 0]); B(L, [0, 0.13, -0.02], [1.0, 0.21, 0.66], "#EFE4C8", "papier", undefined, M); for (const q of [0.018, 0.245]) B(L, [0, q, 0], [1.06, 0.036, 0.72], c, "cuir", undefined, M); B(L, [0, 0.13, 0.35], [1.06, 0.262, 0.05], nuance(c, 0.95), "cuir", undefined, M); pq(L, [0, 0.13, 0.378], [1.02, 0.25], texDos(titre, c), { M, rug: 0.6 });
}
/** Pile de pièces et enveloppe. */
export function pieces(L: ListeO, x: number, y: number, z: number, n: number): void { for (let i = 0; i < n; i++) C(L, [x + 0.012 * Math.sin(i * 3), y + 0.016 + i * 0.03, z], [0.17, 0.026, 0.17], i % 3 ? "#D2A044" : "#B8743E", "metal"); }
export { cy, livreFerme, bougie, pileLivres };
