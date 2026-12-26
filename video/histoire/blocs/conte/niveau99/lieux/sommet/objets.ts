/** Lieu « sommet » : ce qui bouge sans être quelqu'un (la porte, le rideau, le mobile, les billes, la lumière, l'ombre des deux frères, le mot « LOU »). PUR, fonctions de T. */
import { poussiere } from "../../../atelier/decors";
import { bx, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { bille, billes, chiffre, cielOublies, eclat, lueur, m3, nuagesBas, onde, ou, DORE, type Cam3, type Donnees } from "../../commun";
import { texLueur } from "../../toile";
import { H, K, deb, des, teinte, type Seg } from "./coupe";
import { BERCEAU, DESSIN, LE, L_DESSIN, OUBLIE, PORTE, T_LE, Z_MUR } from "./decor";
import { P99, Q, Q_SOIR, R99, RNINO, billeDoree, jeu, ouverture } from "./jeu";
import { RATIO_OMBRE, texLou, texLouMur, texOmbre } from "./toile";
import { gris } from "../../persos";

/** Poussière qui se lève : des boules pâles qui s'ouvrent et fondent. */
function bouffee(L: ListeO, p: V3, u: number, o: { n?: number; r?: number; duree?: number; g?: number; e?: number } = {}): void {
  const k = u / (o.duree ?? 1.1); if (k <= 0 || k >= 1) return; const n = o.n ?? 12, R = o.r ?? 1.1, x = 1 - (1 - k) ** 2.6;
  for (let i = 0; i < n; i++) { const g = (o.g ?? 0) + i, a = alea(g * 3) * 2 * PI, q = R * (0.35 + 0.65 * alea(g * 7)) * x, e = (o.e ?? 0.26) * (0.5 + 0.7 * alea(g * 5)) * lisse(k * 7) * (1 - k ** 2.2); if (e > 0.012) sp(L, [p[0] + q * Math.cos(a), p[1] + 0.1 + 0.3 * alea(g * 11) * x * R, p[2] + q * Math.sin(a)], [e, e * 0.8, e], i % 3 ? "#DEE2EA" : "#CBD2DE", "neige", undefined, null, undefined); }
}
/** Tout ce qui bouge et qui compte pour la physique : la porte (charnière au fond, elle s'ouvre vers la chambre), le rideau, le mobile de papier. */
export function mobile(d: Donnees, T: number, ouLieu: string): ListeO {
  const L = liste();
  if (ouLieu === "soir") { // le mobile du berceau : quatre étoiles de papier qui tournent
    const y = 3.1, a0 = T * 0.35; tube(L, [0.1, 5.2, 0], [0.1, y, 0], 0.03, "#F4EFE0"); for (const s of [0, 1]) { const a = a0 + s * (PI / 2); tube(L, [0.1 - 0.75 * Math.cos(a), y, 0.75 * Math.sin(a)], [0.1 + 0.75 * Math.cos(a), y, -0.75 * Math.sin(a)], 0.04, "#E6D6BE", "bois"); }
    for (let i = 0; i < 4; i++) { const a = a0 + i * (PI / 2), p: V3 = [0.1 + 0.75 * Math.cos(a), y - 0.5 - 0.08 * i + 0.03 * Math.sin(T * 1.7 + i), -0.75 * Math.sin(a)]; tube(L, [p[0], y, p[2]], p, 0.02, "#F4EFE0"); const M = tr(null, p, [0, a0 * 2 + i, 0]), c = ["#8FB6E2", "#9CCDB4", "#C9BBE8", "#F4F8FF"][i]; bx(L, [0, 0, 0], [0.26, 0.26, 0.05], c, "mat", [0, 0, 0], M, undefined, false); bx(L, [0, 0, 0], [0.26, 0.26, 0.05], c, "mat", [0, 0, PI / 4], M, undefined, false); }
    return L;
  }
  const v = 0.86 * (1 - teinte(d, T) / 4), g = (c: string) => gris(c, v), P = PORTE, o = ouverture(d, T), M = tr(null, [P.x + 0.1, 0, P.z0 + 0.12], [0, -PI / 2 - 1.45 * o, 0]); // battant le long de +z, il tourne vers la chambre (−x)
  bx(L, [(P.l - 0.24) / 2, P.h / 2, 0], [P.l - 0.28, P.h - 0.06, 0.2], g("#7FA0CC"), "bois", undefined, M, undefined, "porte"); for (const s of [-1, 1]) for (const [y, h] of [[1.65, 2.3], [4.5, 2.5]] as const) for (const x of [0.95, 2.6]) bx(L, [x, y, s * 0.12], [1.25, h, 0.05], g("#93B1D8"), "bois", undefined, M, undefined, false);
  for (const s of [-1, 1]) sp(L, [P.l - 0.62, 2.55, s * 0.24], [0.3, 0.3, 0.3], "#C9D3E4", "metal", undefined, M, undefined); for (const y of [0.9, 5.2]) bx(L, [0.05, y, 0], [0.16, 0.6, 0.28], "#8A97AE", "metal", undefined, M, undefined, false);
  // des traces de petites mains, à hauteur d'enfant, sur le bois
  for (const [x, y, r] of [[1.6, 1.25, 0.2], [2.0, 1.45, -0.15], [2.9, 0.95, 0.1]] as const) for (const s of [-1, 1]) { bx(L, [x, y, s * 0.155], [0.17, 0.17, 0.012], g("#C6D8F0"), "sans", [0, 0, r], M, undefined, false); for (let i = 0; i < 4; i++) bx(L, [x - 0.075 + 0.05 * i, y + 0.15, s * 0.155], [0.032, 0.13, 0.012], g("#C6D8F0"), "sans", [0, 0, r - 0.12 * (i - 1.5)], M, undefined, false); }
  // le rideau déchiré, au bord de la brèche : l'air du dehors le soulève
  for (let i = 0; i < 7; i++) { const x = 5.1 + 0.26 * i, w = 0.12 * Math.sin(T * 1.5 - i * 0.7) + 0.1, h = 5.0 - 0.3 * i * (i % 2 ? 1 : 0.6); for (let j = 0; j < 3; j++) bx(L, [x + 0.1 * j * w * 6, 8.0 - h * (j + 0.5) / 3, Z_MUR + 0.45 + (j + 0.5) * w * 0.8], [0.27, h / 3 + 0.05, 0.07], i % 2 ? g("#B9CDEB") : g("#CBDAF1"), "tissu", [-w * 0.8, 0, 0], null, undefined, false); } tube(L, [4.8, 8.05, Z_MUR + 0.45], [7.2, 8.0, Z_MUR + 0.45], 0.09, g("#A88A70"), "bois");
  // le grand mobile d'enfant, pendu à la poutre : lunes, étoiles, avions de papier
  const C: V3 = [-5.4, 8.2, -4.4], a0 = 0.18 * T; tube(L, [C[0], 9.4, C[2]], C, 0.04, "#E9EEF7"); for (const s of [0, 1]) { const a = a0 + (s * PI) / 2; tube(L, [C[0] - 1.6 * Math.cos(a), C[1], C[2] + 1.6 * Math.sin(a)], [C[0] + 1.6 * Math.cos(a), C[1], C[2] - 1.6 * Math.sin(a)], 0.06, g("#B79A7A"), "bois"); }
  for (let i = 0; i < 4; i++) { const a = a0 + (i * PI) / 2, p: V3 = [C[0] + 1.6 * Math.cos(a), C[1] - 0.95 - 0.35 * (i % 2) + 0.05 * Math.sin(T + i), C[2] - 1.6 * Math.sin(a)]; tube(L, [p[0], C[1], p[2]], p, 0.025, "#E9EEF7"); const Mm = tr(null, p, [0, a0 * 2 + i * 2, 0]), c = g(["#8FB6E2", "#9CCDB4", "#C9BBE8", "#F2F6FF"][i]); if (i % 2) { bx(L, [0, 0, 0], [0.5, 0.5, 0.07], c, "mat", undefined, Mm, undefined, false); bx(L, [0, 0, 0], [0.5, 0.5, 0.07], c, "mat", [0, 0, PI / 4], Mm, undefined, false); } else { bx(L, [0, 0, 0], [0.7, 0.06, 0.16], c, "mat", undefined, Mm, undefined, false); for (const q of [-1, 1]) bx(L, [-0.08, 0.06, q * 0.2], [0.5, 0.04, 0.34], c, "mat", [q * 0.35, 0, 0], Mm, undefined, false); } }
  return L;
}
/** Un arc de `a` à `b`, `h` au-dessus. */
const arc = (a: V3, b: V3, u: number, h: number): V3 => { const p = m3(a, b, u); p[1] += h * 4 * u * (1 - u); return p; };

/** Ce qui se voit sans peser. */
/** La mer de nuages au pied de la tour, les souvenirs dans le ciel, la poussière (sans personne). */
export function fond(L: ListeO, d: Donnees, T: number): void { void d; nuagesBas(L, T, { y: -6, trou: 23, rayon: 190, n: 150, centre: [0, 0, 0], c: "#DCE4F6" }); cielOublies(L, T, { n: 150, rayon: 120, bas: 22, haut: 80, k: 0.8 }); poussiere(L, T, { c: [0, 3.6, -1], s: [22, 7, 12] }, 80, "#F4F6FF", 0.95); }
export function vie(L: ListeO, d: Donnees, T: number, cam: Cam3, ouLieu: string): void {
  const k = K(d), s = H.seg(d, T) as Seg, j = jeu(d, T);
  if (ouLieu === "soir") { poussiere(L, T, { c: [0, 2.4, 1], s: [7, 4, 5] }, 30, "#FFF0DC", 0.8); if (j.soir) { eclat(L, Q_SOIR, T, k.contre + 0.05, { cam, doree: true, n: 12, force: 0.5, duree: 1.4 }); lueur(L, Q_SOIR, cam.pos, 0.9, 0.55 * k01(T, k.contre, k.contre + 0.5), DORE); } void BERCEAU; return; }
  const aube = s.startsWith("AUB");
  nuagesBas(L, T, { y: -6, trou: 23, rayon: 190, n: 150, centre: [0, 0, 0], c: aube ? "#FBE6E4" : s.startsWith("LOU") || s === "LIT-1" ? "#EADFF0" : "#DCE4F6" });
  if (!aube) cielOublies(L, T, { n: 150, rayon: 120, bas: 22, haut: 80, k: 0.8 });
  poussiere(L, T, { c: [0, 3.6, -1], s: [22, 7, 12] }, 80, "#F4F6FF", 0.95); if (s === "POR-1") poussiere(L, T, { c: [18, 3, 0], s: [7, 5, 5] }, 34, "#F4F6FF", 0.95);
  const N = j.nino, G = j.grand;
  // --- la porte : ses trois dernières billes, dans sa main
  if (s === "POR-1" && N) { const a = k01(T, k.trois - 0.6, k.trois - 0.05) * (1 - k01(T, k.pourquoi, k.pourquoi + 0.4)), h = ou(N, "mainG"); if (a > 0.05) for (let i = 0; i < 3; i++) { const q = i * 2.1 + T * 0.8; bille(L, [h[0] + 0.15 * Math.cos(q), h[1] + 0.32 + 0.16 * a + 0.05 * Math.sin(T * 2 + i), h[2] + 0.1 + 0.15 * Math.sin(q)], { T, cam, taille: 0.19 * a, k: a, halo: 0.45, dedans: (["mer", "ami", "chien"] as const)[i] }); } }
  if (s === "POR-1") onde(L, [15.4, 0.05, -0.5], 0, T, k.pousse, { r: 2, sol: true });
  if (s === "POR-5") { bouffee(L, [-5.4, 0, -2.2], T - k.leve - 0.75, { n: 16, r: 2, e: 0.34 }); for (let i = 0; i < 4; i++) bouffee(L, [-5.0 + i * 1.0, 0, -2.0 + 0.35 * i], T - k.approche - 0.35 - 0.33 * i, { n: 9, r: 1.0, g: 40 + i * 12, duree: 0.8 }); }
  if (s === "REP-2") { eclat(L, Q, T, k.ne + 0.1, { cam, doree: true, n: 14, force: 0.75, duree: 1.0 }); onde(L, Q, 0, T, k.ne + 0.1, { r: 1.7, duree: 0.7, n: 2, k: 0.6 }); }
  // --- la bille dorée : d'abord une lumière qui filtre entre les doigts, puis la bille
  const o = billeDoree(d, T);
  if (G || aube) {
    const dansPoing = !des(s, "BIL-1") ? 1 : s === "BIL-1" ? 1 - k01(T, k.main - 0.3, k.main + 0.15) : 0;
    if (dansPoing > 0.02 && G) { const p = ou(G, "poingG"); lueur(L, p, cam.pos, 0.85 + 0.1 * Math.sin(PI * T), 0.75 * dansPoing, DORE); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4 * Math.sin(T * 0.9 + i); bx(L, [p[0] + 0.36 * Math.cos(a), p[1] + 0.36 * Math.sin(a), p[2] + 0.1], [0.03, 0.26 + 0.08 * Math.sin(T * 2 + i), 0.03], "#FFE27A", "lum", [0, 0, a - PI / 2], null, 1.0 * dansPoing, false); } }
    if (dansPoing < 0.98) { const gros = s === "BIL-6" ? 1.1 : 1; bille(L, o, { T, cam, doree: true, k: 1, taille: 0.46 * (1 - 0.6 * dansPoing) * gros * (s === "LIT-1" || aube ? 0.95 : 1), halo: s === "BIL-6" ? 0.5 : 0.75 }); }
    if (s === "BIL-1") eclat(L, o, T, k.main - 0.05, { cam, doree: true, n: 18, force: 1.1, duree: 1.2 });
    if (s === "BIL-2" || s === "BIL-3" || aube) for (let i = 0; i < 10; i++) { const u = (alea(i * 3) + T * (0.16 + 0.08 * alea(i))) % 1, a = i * 2.4 + T * 0.5, r = 0.32 + 0.35 * u; sp(L, [o[0] + r * Math.cos(a), o[1] + 0.1 + 0.9 * u, o[2] + r * Math.sin(a)], [0.05 * Math.sin(PI * u) + 0.012, 0.05 * Math.sin(PI * u) + 0.012, 0.05 * Math.sin(PI * u) + 0.012], "#FFE27A", "lum", undefined, null, 1); }
  }
  // --- l'ombre de deux frères, sur le mur, dans la lumière de la bille
  const om = s === "BIL-7" ? k01(T, k.dernier + 0.5, k.dernier + 1.4) : 0;
  if (om > 0.03) { const h = 5.5 * (0.94 + 0.06 * om); pq(L, [-6.3, 3.7, Z_MUR + 0.5], [17, 12], texLueur("#FFE3A0"), { alpha: true, additif: true, brut: Math.round(20 * 0.25 * om) / 20 }); pq(L, [-6.3, h / 2 + 0.25, Z_MUR + 0.56], [h / RATIO_OMBRE, h], texOmbre(), { alpha: true, opac: Math.round(20 * 0.72 * om) / 20 }); }
  // --- il arme son coup : le sol tremble, la poussière monte
  if (s === "FRA-1" || s === "FRA-2") { const a = k01(T, k.javais + 0.2, k.javais + 1.6), F = N ? ou(N, "poingG") : Q; lueur(L, F, cam.pos, 0.7 + 1.0 * a + 0.12 * Math.sin(T * 23), 0.85 * a * (1 - 0.88 * k01(T, k.fini, k.fini + 0.55)), "#BFDCFF"); for (let i = 0; i < 26; i++) { const u = (alea(i * 3) + (T - k.javais) * (0.35 + 0.3 * alea(i))) % 1, q = 0.7 + 1.9 * alea(i * 5), b = i * 2.4; if (T > k.javais + 0.3) bx(L, [0.9 + q * Math.cos(b), 0.05 + 1.9 * u * a, q * Math.sin(b) - 0.2], [0.07, 0.05, 0.06], i % 2 ? "#D9E4F6" : "#A9B5CB", i % 2 ? "lum" : "pierre", [u * 5, i, u * 3], null, i % 2 ? 0.9 * Math.sin(PI * u) : undefined, false); } onde(L, [0.4, 1.5, 0.45], PI / 2, T, k.fini, { r: 1.7, duree: 0.6, k: 0.7 }); }
  // --- il donne une de ses billes
  if (s === "DON-1" || s === "DON-2") {
    const h = N ? ou(N, "mainG") : Q, a = k01(T, k.jouvre + 0.05, k.mamain + 0.1), recu: V3 = G ? ou(G, "mainG") : Q, u = lisse((T - k.donne - 0.1) / (k.monte - k.donne - 0.1)), A: V3 = [h[0], h[1] + 0.34, h[2] + 0.12], B: V3 = [recu[0] + 0.1, recu[1] + 0.32, recu[2] + 0.12]; const m = 1 - k01(T, k.monte - 0.02, k.monte + 0.35);
    if (a > 0.04 && m > 0.03) bille(L, arc(A, B, u, 0.45), { T, cam, taille: 0.34 * a * (0.35 + 0.65 * m), k: a, dedans: "mer" }); if (u > 0.05 && u < 1) billes(L, [1, 2, 3, 4, 5].map((i) => ({ p: arc(A, B, borne(u - 0.05 * i), 0.45), t: 0.12 - 0.018 * i, k: 0.8 })), T, cam); eclat(L, B, T, k.monte, { cam, n: 16, force: 0.9 });
  }
  // --- toute la rue donne : les billes traversent la chambre comme des lucioles
  for (const q of j.gens) {
    if (q.don === Infinity || T < q.don - 0.35 || T > q.don + 1.6 || !s.startsWith("TOU")) continue; const c: V3 = [P99[0] + 0.25, mel(2.3, 1.4, k01(T, k.n60, k.zero)), P99[2] + 0.35], u = lisse((T - q.don - 0.1) / 1.35), a = k01(T, q.don - 0.3, q.don + 0.05), A: V3 = [q.main[0], q.main[1] + 0.32, q.main[2]], p = arc(A, c, u, 1.1); if (u < 1) bille(L, p, { T, cam, taille: 0.34 * a, k: a }); eclat(L, c, T, q.don + 1.42, { cam, n: 8, force: 0.75, duree: 0.7 });
  }
  if (s === "TOU-5" || s === "TOU-6" || s === "TOU-7") { // et tous ceux qu'on ne voit pas : un essaim lent, qui vient de la porte et de la brèche
    const t0 = k.chacun + 0.6, P: Array<{ p: V3; t: number; k: number }> = []; for (let i = 0; i < 84; i++) { const a0 = t0 + (k.zero - 1.1 - t0) * alea(i * 7), u = (T - a0) / (1.9 + 0.8 * alea(i)); if (u <= 0 || u >= 1) continue; const br = i % 3 === 0, A: V3 = br ? [9.4 + 2 * alea(i), 1.5 + 3 * alea(i * 3), Z_MUR] : [13.2, 1.2 + 3.6 * alea(i * 3), -1.9 + 2.8 * alea(i * 5)], C: V3 = [P99[0] + 0.25, mel(2.4, 1.3, k01(T, k.n60, k.zero)), P99[2] + 0.35], q = 1.5 * (1 - u) * u * 4, f = i * 1.7 + T * 0.9, e = m3(A, C, lisse(u)); P.push({ p: [e[0] + 0.7 * q * Math.sin(f), e[1] + q * (0.7 + 0.8 * alea(i * 9)), e[2] + 0.8 * q * Math.cos(f * 0.8) - 0.5 * q], t: 0.17 * Math.min(1, 8 * u, 6 * (1 - u)), k: 1 }); } billes(L, P, T, cam);
    for (const t of [k.n90, k.n60, k.n30, k.n10]) { const c: V3 = [P99[0], 0.05, P99[2]]; onde(L, c, 0, T, t + 0.1, { r: 7, duree: 1.0, sol: true, n: 2, k: 0.7 }); eclat(L, [P99[0], 1.7, P99[2] + 0.2], T, t + 0.06, { cam, n: 14, force: 1.2 }); }
  }
  // --- le mot revient, à la craie, sur le mur ; et au crayon, sous le petit bonhomme
  const w = T >= k.lou ? k01(T, k.lou + 0.1, k.lou + 1.4) : 0; if (w > 0.02) { const op = Math.round(20 * w) / 20; pq(L, [LE[0], LE[1], OUBLIE[2] + 0.04], T_LE, texLouMur(), { alpha: true, opac: op, rug: 0.95 }); pq(L, [DESSIN[0] + ((640 - 480) / 960) * L_DESSIN, DESSIN[1] - ((652 - 360) / 960) * L_DESSIN, DESSIN[2] + 0.05], [0.62, 0.31], texLou(), { alpha: true, opac: op, rug: 0.95 }); if (T < k.lou + 2.5) for (let i = 0; i < 18; i++) { const u = (T - k.lou - 0.1 - 0.05 * i) / 1.2; if (u > 0 && u < 1) sp(L, [OUBLIE[0] - 0.9 + 0.12 * i, OUBLIE[1] - 0.9 - 1.6 * u * u, OUBLIE[2] + 0.15], [0.05 * (1 - u) + 0.01, 0.05 * (1 - u) + 0.01, 0.05], "#FFFFFF", "lum", undefined, null, 0.8); } }
  // --- les chiffres
  if (s === "BIL-6") return; // très gros plan de la bille : pas de chiffre coupé au bord
  if (N) chiffre(L, N, 97, T, cam, { roule: RNINO(d) });
  if (G) chiffre(L, G, 99, T, cam, { roule: R99(d) });
  for (const q of j.gens) if (q.a.id !== "h5" || s.startsWith("TOU")) chiffre(L, q.a, q.n, T, cam, { roule: q.roule, k: q.a.id.startsWith("h") ? 0.8 : 1 });
  void pt;
}
