/** « Les tentes se souviennent » (camping-ombres) — les six décors fixes : camp (la nuit, le soir), allée, dedans, rive (la table du matin), quai (le ponton). PUR. */
import { VOISINES, type OmbrePosee, type Voisine } from "./acteurs";
import { PI, PORTE, QUAI, T_MARC, H_TAB, TF, TM, TP, TW, TABLE, alea, tr, type Lieu, type M4, type V3 } from "./histoire";
import { boitesPin, bol, caillou, champignon, chaussure, fleur, glaciere, guirlande, herisson, lanterne, lattes, pin, pomme, sacADos, sacVide, tabouret, tablePliante, tente, type Pin } from "./objets";
import { bx, cable, cy, liste, nuance, pancarte, pq, repere, sol, sp, touffes, tube, type ListeO } from "./outils";
import { texJour, texPlanche, texReflet } from "./toile";
import { memoLieu } from "../atelier/Scene";

/** Une toile éclairée : sa place, ses couleurs ; `miroir` = on la voit de l'intérieur. */
export type Toile = { id: OmbrePosee["toile"]; M: M4; clair: string; fonce: string; miroir?: boolean; /** hauteur et abscisse de la lampe derrière la toile */ lampe: [number, number]; /** taille du canevas */ px: number };
export const ORANGE = { c: "#EE7A22", clair: "#FFD48C", fonce: "#EE7420" };
export const M_RIVE = tr(null, [0.55, 0, -5.4]), M_QUAI = tr(null, [0, 0, -3.4]);
export function toilesDe(ou: Lieu): Toile[] {
  const A = (M: M4, o: Partial<Toile> = {}): Toile => ({ id: "A", M, clair: ORANGE.clair, fonce: ORANGE.fonce, lampe: [-0.5, 2.0], px: 1280, ...o });
  if (ou === "camp") return [A(tr(null, [0, 0, 0]))]; if (ou === "tente") return [A(tr(null, [0, 0, 0.02]), { miroir: true })]; if (ou === "quai") return [A(M_QUAI, { lampe: [0, 2.0] })];
  if (ou === "allee") return (Object.keys(VOISINES) as Voisine[]).map((id) => { const v = VOISINES[id]; return { id, M: tr(null, v.p, [0, v.ry, 0], v.ech), clair: v.clair, fonce: v.fonce, lampe: [0, 2.0] as [number, number], px: id === "bleue" || id === "jaune" ? 640 : 1024 }; });
  return [];
}
// ------------------------------------------------------------------ Les pins (ceux de gauche et de droite portent l'effet : leurs contours servent de cache)
export const PINS_CAMP: Pin[] = [{ p: [-5.05, 0, -1.9], h: 10, g: 1.2 }, { p: [-7.7, 0, -0.7], h: 12.6, g: 2.1 }, { p: [-6.6, 0, -4.4], h: 13.6, g: 3.3 }, { p: [-10.2, 0, -2.4], h: 13.8, g: 4.7 }, { p: [11.4, 0, -2.2], h: 12, g: 5.2 }, { p: [13.6, 0, -5.4], h: 13, g: 6.1 }];
const HERBE = "#4E9A5E", TERRE = "#6E8A56";
/** Sol d'herbe semé de tout ce qu'on trouve sous les pins : jamais une bande vide. */
function semis(L: ListeO, x: number, z: number, l: number, p: number, n: number, g: number, evite: (x: number, z: number) => boolean = () => false): void {
  for (let i = 0; i < n; i++) {
    const X = x + (alea(g + i * 3.1) - 0.5) * l, Z = z + (alea(g + i * 7.7) - 0.5) * p, k = i % 9; if (evite(X, Z)) continue;
    if (k < 3) touffes(L, X, Z, 0.7, 0.5, 3, 0, k ? "#6ABF66" : "#8ACB5E", 0, g + i); else if (k < 5) pomme(L, X, Z, g + i); else if (k === 5) caillou(L, X, Z, 0.26 + 0.3 * alea(i + g), g + i); else if (k === 6) fleur(L, X, Z, g + i, ["#FFFFFF", "#FFC2E0", "#FFE27A"][i % 3]); else if (k === 7) bx(L, [X, 0.02, Z], [1.1 * (0.5 + alea(i)), 0.03, 0.8 * (0.5 + alea(i + 3))], "#9A7A4A", "herbe", [0, i, 0], null, undefined, false); else champignon(L, X, Z, 0.8 + 0.6 * alea(i));
  }
}
/** Le lac : grande plaque sombre, reflets, rive d'en face, collines. `s` = +1 derrière (−z), −1 devant. */
function lac(L: ListeO, z0: number, nuit: boolean): void {
  bx(L, [0, -0.45, z0 - 30], [140, 0.3, 60], nuit ? "#2A62A8" : "#4AA8D8", "lisse", undefined, null, undefined, false);
  for (let i = 0; i < 16; i++) caillou(L, -13 + i * 1.75 + 0.6 * alea(i), z0 + 0.25 * Math.sin(i * 2), 0.6 + 0.6 * alea(i * 3), i, -0.34);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) tube(L, [3.4 + i * 0.95 + 0.2 * k, -0.4, z0 - 0.5 - 0.4 * alea(i + k)], [3.5 + i * 0.95 + 0.24 * k, 0.5 + 0.7 * alea(i * 3 + k), z0 - 0.5 - 0.4 * alea(i + k)], 0.05, "#7AA84A", "mat");
  const c = nuit ? "#1E3E72" : "#6FA0B8"; for (const [x, y, z, a, b] of [[-26, -5, -62, 46, 26], [12, -7, -66, 56, 30], [40, -5, -60, 40, 24]] as number[][]) sp(L, [x, y, z0 + z + 8], [a, b, 12], c, "mat");
  for (let i = 0; i < 26; i++) { const h = 4.5 + 3.5 * alea(i * 5), x = -34 + i * 2.7; for (let k = 0; k < 3; k++) bx(L, [x, -0.4 + h * (0.24 + 0.27 * k), z0 - 46], [h * (0.4 - 0.12 * k), h * 0.3, 1.2], nuance(nuit ? "#24508A" : "#5A9A88", 0.86 + 0.2 * alea(i)), "mat", undefined, null, undefined, false); }
}
function camp(soir: boolean): ListeO {
  const L = liste(), I = tr(null, [0, 0, 0]);
  sol(L, 0, 11.2, 60, 38, HERBE, "herbe"); bx(L, [0, -0.02, 2.6], [7.4, 0.05, 6.2], "#8A7A4A", "herbe", undefined, null, undefined, false);
  lac(L, -7.8, !soir); for (const q of PINS_CAMP) pin(L, q);
  tente(L, I, { ...ORANGE, jour: soir ? texJour(ORANGE.c) : undefined }); if (soir) lattes(L, I, ORANGE.c, 0, null);
  else {
    // l'intérieur, par la porte ouverte : la lampe, deux sacs de couchage, personne
    bx(L, [0, 0.03, -2.4], [5.5, 0.06, 4.6], "#3A78A8", "tissu", undefined, null, undefined, false); for (let i = 0; i < 14; i++) { const y = (i + 0.5) * (TF / 14), l = y < TM ? TW : (TW * (TF - y)) / (TF - TM); bx(L, [0, y, -3.9], [l * 2 - 0.1, TF / 14 + 0.01, 0.04], "#F29A48", "lum", undefined, null, 0.92 - 0.02 * i, false); }
    sacVide(L, repere([1.35, 0.05, -1.35], 0.12, 0.86)); sacVide(L, repere([1.2, 0.05, -2.75], -0.1, 0.86), "#2E8AC8", "#FFE08A"); lanterne(L, [1.75, 2.55, -2.2], 1, 1.1, 4.1); sacADos(L, repere([2.35, 0.05, -3.3], -0.4, 0.8));
  }
  bx(L, [7.4, 3.5, -5.6], [0.2, 7.0, 0.2], "#8A5A34", "bois", undefined, null, undefined, "mât"); sp(L, [7.4, 7.08, -5.6], [0.32, 0.32, 0.32], "#FFD24A", "lisse"); bx(L, [7.95, 6.55, -5.6], [0.95, 0.56, 0.04], "#E8584A", "tissu", [0, 0.2, 0], null, undefined, false);
  guirlande(L, [-5.05, 6.6, -1.9], [7.4, 6.75, -5.6], 0.6, 15, soir ? 0 : 1);
  pancarte(L, [-5.75, 0, 3.2], 0.42, [2.5, 1.45], texPlanche("ici", ["ICI, LES TENTES", "SE SOUVIENNENT"], 640, 372), 2.1);
  // ce qui traîne devant la tente
  if (!soir) { lanterne(L, [-2.75, 0, 2.5], 1, 1.25); chaussure(L, repere([2.62, 0, 0.95], 0.5, 0.92)); chaussure(L, repere([3.12, 0, 1.12], 0.2, 0.92)); herisson(L, [-2.1, 0, 4.7], 2.7, 0); glaciere(L, repere([-3.95, 0, 2.0], 0.5)); }
  else { glaciere(L, repere([-3.9, 0, 1.6], 0.5)); sacADos(L, repere([0.15, 0, 1.2], 0.1)); sacADos(L, repere([3.2, 0, 1.4], -0.5, 0.95), "#3A78B0"); for (let i = 0; i < 4; i++) L.b.push({ m: tr(null, [0.6 + 0.24 * i, 0.05, 4.1 + 0.1 * i], [0, 0.5 + 0.3 * i, 0], [0.07, 0.07, 0.5]), c: "#C8CCD4", k: "metal", nom: false }); }
  tabouret(L, [-3.6, 0, 3.5], 0.7, 0.42, "#E8584A"); tabouret(L, [-4.7, 0, 3.0], 0.2, 0.42, "#3AA0D8");
  semis(L, 0, 5.4, 11, 6.6, 70, 11, (x, z) => (x > 0.3 && x < 3.2 && z > 1.8 && z < 4.6) || (x < -1.5 && z < 4.9 && z > 1.6) || z < 1.7); semis(L, 0, 11.5, 12, 6, 54, 31); semis(L, -6.5, 1.5, 6, 5, 26, 51); semis(L, 6.8, 2.5, 5, 6, 30, 71);
  return L;
}
function allee(): ListeO {
  const L = liste(); sol(L, 0, -8, 60, 62, HERBE, "herbe"); bx(L, [0, -0.02, -8], [2.9, 0.06, 60], "#D8B888", "beton", undefined, null, undefined, false);
  for (let i = 0; i < 30; i++) for (const s of [-1, 1]) caillou(L, s * (1.5 + 0.12 * alea(i)), 16 - i * 1.9 + 0.3 * alea(i + s), 0.26 + 0.14 * alea(i * 3), i * 2 + s);
  for (const id of Object.keys(VOISINES) as Voisine[]) { const v = VOISINES[id], M = tr(null, v.p, [0, v.ry, 0], v.ech); tente(L, M, { c: v.c, clair: v.clair, fonce: v.fonce, cordes: false }); lattes(L, M, v.fonce, 0.9, null); }
  // devant chaque tente : ce que ses habitants ont laissé
  const D = (id: Voisine, x: number, z: number, ry = 0): M4 => tr(tr(null, VOISINES[id].p, [0, VOISINES[id].ry, 0]), [x, 0, z], [0, ry, 0]), pp = (M: M4): V3 => [M.elements[12], 0, M.elements[14]];
  glaciere(L, D("rouge", -1.8, 1.3, 0.3)); lanterne(L, pp(D("rouge", -0.4, 1.7)), 1, 1.1); chaussure(L, D("rouge", 0.9, 1.0, 0.3)); chaussure(L, D("rouge", 1.4, 1.1, 0.1)); tabouret(L, pp(D("rouge", -2.7, 2.2)), 0.4, 0.42, "#FFD24A");
  chaussure(L, D("verte", 0.0, 1.05, 0.5), "#4A5A78"); lanterne(L, pp(D("verte", 0.6, 1.7)), 1, 1.1); tabouret(L, pp(D("verte", 1.6, 2.6)), 0.4, 0.42, "#E8584A"); chaussure(L, D("verte", -0.4, 1.0, 0.2), "#4A5A78");
  lanterne(L, pp(D("violette", -1.0, 1.6)), 1, 1.1); glaciere(L, D("violette", -2.2, 1.5, 0.2)); for (let i = 0; i < 3; i++) { const q = D("violette", 0.3 + 0.4 * i, 1.3 + 0.2 * (i % 2)); fleur(L, q.elements[12], q.elements[14], i, "#FFC2E0"); }
  // l'arche : le nom du camping
  for (const s of [-1, 1]) { bx(L, [s * 3.1, 2.75, 6.4], [0.42, 5.5, 0.42], "#8A5A34", "bois", undefined, null, undefined, "arche"); bx(L, [s * 3.1, 5.62, 6.4], [0.62, 0.2, 0.62], "#6E4426", "bois", undefined, null, undefined, false); }
  bx(L, [0, 4.72, 6.4], [6.0, 1.7, 0.2], "#8A5A34", "bois", undefined, null, undefined, "arche"); bx(L, [0, 5.62, 6.4], [6.9, 0.2, 0.7], "#6E4426", "bois", undefined, null, undefined, false); pq(L, [0, 4.72, 6.52], [5.7, 1.42], texPlanche("nom", ["CAMPING DES PINS", "QUI SE TAISENT"], 1140, 284), { rug: 0.5 });
  for (const x of [-2.2, 0, 2.2]) { bx(L, [x, 5.5, 6.95], [0.1, 0.1, 0.7], "#2A3240", "metal", undefined, null, undefined, false); cy(L, [x, 5.4, 7.25], [0.34, 0.18, 0.34], "#2A3240", "metal", undefined, null, undefined, false); sp(L, [x, 5.3, 7.25], [0.2, 0.16, 0.2], "#FFE2A0", "lum", undefined, null, 1.3); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const h = 10 + 3.5 * alea(i * 3 + s); pin(L, { p: [s * (9.2 + 2.6 * alea(i + 5 * s)), 0, 6 - i * 4.6], h, g: i + s * 3 }); }
  pancarte(L, [2.02, 0, 8.3], -0.2, [1.8, 1.04], texPlanche("ici", ["ICI, LES TENTES", "SE SOUVIENNENT"], 640, 372), 1.7);
  { const M = repere([-0.35, 0, 11.6], 0.5); bx(L, [0, 0.5, 0], [1.15, 0.12, 0.8], "#E8584A", "lisse", undefined, M, undefined, "chariot"); for (const x of [-0.45, 0.45]) for (const z of [-0.42, 0.42]) L.c.push({ m: tr(M, [x, 0.22, z], [PI / 2, 0, 0], [0.42, 0.1, 0.42]), c: "#2A3240", k: "mat", nom: false }); for (const z of [-0.38, 0.38]) bx(L, [0, 0.7, z], [1.15, 0.3, 0.05], "#D8463A", "lisse", undefined, M, undefined, false); L.c.push({ m: tr(M, [0, 0.86, -0.1], [0, 0, PI / 2], [0.56, 0.95, 0.56]), c: "#3AA0D8", k: "tissu", nom: false }, { m: tr(M, [0, 0.86, -0.1], [0, 0, PI / 2], [0.59, 0.12, 0.59]), c: "#FFD24A", k: "tissu", nom: false }); lanterne(L, [M.elements[12] + 0.5, 0.56, M.elements[14] + 0.12], 1, 0.9); }
  sp(L, [0.95, 0.36, 9.2], [0.72, 0.72, 0.72], "#FFD24A", "lisse"); sp(L, [0.95, 0.37, 9.21], [0.735, 0.2, 0.735], "#E8584A", "lisse"); herisson(L, [0.6, 0, 13.0], 2.2, 0); sp(L, [-0.95, 0.3, -1.2], [0.6, 0.6, 0.6], "#FF8AB0", "lisse");
  for (const [x, z] of [[-1.95, 3.6], [1.95, 0.4], [-1.95, -5.2], [1.95, -11.6], [-1.95, -18.4], [1.95, -24]]) { cy(L, [x, 0.34, z], [0.16, 0.68, 0.16], "#2A3240", "metal", undefined, null, undefined, "borne"); cy(L, [x, 0.74, z], [0.24, 0.16, 0.24], "#FFE2A0", "lum", undefined, null, 1.2, false); cy(L, [x, 0.85, z], [0.32, 0.07, 0.32], "#2A3240", "metal", undefined, null, undefined, false); }
  lac(L, -39.6, true); semis(L, -3.4, 5, 3.4, 9, 30, 101, (x) => x > -2); semis(L, 3.6, 3.5, 3.6, 11, 36, 121, (x) => x < 2); semis(L, 0, 11.5, 9, 7, 60, 141, (x) => Math.abs(x) < 1.7); semis(L, 3.2, -14, 3, 8, 20, 161, (x) => x < 2); semis(L, -3.0, -7, 2.6, 5, 16, 181, (x) => x > -1.9);
  return L;
}
/** Dedans : un long tunnel de toile, fermé de partout ; la toile de la porte est au fond (z = 0), la caméra vient de +z. */
function dedans(): ListeO {
  const L = liste(), P = 13, c = "#E8782A", PANl = Math.hypot(TW, TF - TM), A = Math.atan2(TF - TM, TW);
  bx(L, [0, -0.1, P / 2], [TW * 2 + 0.3, 0.2, P + 0.2], "#3A7AAE", "tissu", undefined, null, undefined, "sol"); for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) bx(L, [-TW + TW * (0.25 + 0.5 * k), 0.006, 0.6 + i * 1.05], [TW / 2, 0.014, 0.05], "#2E659A", "tissu", undefined, null, undefined, false);
  for (const s of [-1, 1]) {
    bx(L, [s * (TW + 0.03), TM / 2, P / 2], [0.08, TM, P], nuance(c, 0.96), "tissu", undefined, null, undefined, "~toile"); bx(L, [(s * (TW + 0.02)) / 2, (TM + TF) / 2 + 0.03, P / 2], [PANl + 0.14, 0.08, P], c, "tissu", [0, 0, -s * A], null, undefined, false);
    for (let i = 0; i < 6; i++) { bx(L, [(s * TW) / 2, (TM + TF) / 2 - 0.03, 0.25 + i * 2.3], [PANl, 0.05, 0.12], "#FFD9A0", "tissu", [0, 0, -s * A], null, undefined, false); bx(L, [s * (TW - 0.03), TM / 2, 0.25 + i * 2.3], [0.05, TM, 0.12], "#FFD9A0", "tissu", undefined, null, undefined, false); }
    for (const z of [0.12]) cy(L, [s * (TW - 0.08), TM / 2, z], [0.12, TM, 0.12], "#E8D2A0", "bois", undefined, null, undefined, "mât");
  }
  cy(L, [0, TF - 0.12, P / 2], [0.12, P, 0.12], "#E8D2A0", "bois", [PI / 2, 0, 0], null, undefined, false);
  // dehors, par la porte : l'herbe, les pins, la nuit bleue
  bx(L, [0, -0.13, -6], [22, 0.2, 11.8], HERBE, "herbe", undefined, null, undefined, "herbe"); bx(L, [0, 5, -11.5], [30, 14, 0.2], "#1E3A7A", "lum", undefined, null, 0.62, false); for (let i = 0; i < 7; i++) pin(L, { p: [-6.8 + i * 1.9, 0, -8.6 - 1.4 * alea(i)], h: 7.5 + 2 * alea(i * 3), g: i * 1.7 }); touffes(L, -1.3, -2.2, 3, 2.4, 14, 0, "#6ABF66", 0, 5);
  // la vie dedans : SON sac de couchage, vide ; celui de Marc, roulé ; la lampe, les livres, les chaussettes
  sacVide(L, repere([-0.1, 0, 2.45], 0.06)); lanterne(L, [-0.95, 3.3, 2.6], 1, 1.35, 4.2);
  { const M = repere([2.15, 0, 4.0], 1.35); L.c.push({ m: tr(M, [0, 0.33, 0], [0, 0, PI / 2], [0.66, 1.35, 0.66]), c: "#2E8AC8", k: "tissu", nom: "sac roulé" }); for (const x of [-0.36, 0.36]) L.c.push({ m: tr(M, [x, 0.33, 0], [0, 0, PI / 2], [0.69, 0.1, 0.69]), c: "#FFE08A", k: "tissu", nom: false }); }
  sacADos(L, repere([-2.3, 0, 1.4], 0.6, 0.95)); for (let i = 0; i < 4; i++) bx(L, [2.25 + 0.05 * (i % 2), 0.06 + 0.12 * i, 1.35], [0.66, 0.11, 0.48], ["#E8584A", "#FFD24A", "#4AB08A", "#8A6AD8"][i], "papier", [0, 0.2 * i, 0], null, undefined, i ? false : "livres");
  // la caisse et LA chaussure de Marc
  bx(L, [0.78, 0.2, 5.0], [0.86, 0.4, 0.62], "#C89858", "bois", [0, 0.1, 0], null, undefined, "caisse"); for (const y of [0.13, 0.27]) bx(L, [0.78, y, 5.32], [0.84, 0.03, 0.02], "#8A5A34", "bois", [0, 0.1, 0], null, undefined, false); chaussure(L, repere([0.76, 0.4, 5.02], -1.15, 0.86));
  // corde à linge, le long du mur : trois chaussettes
  { const Q = cable(L, [-TW + 0.16, 1.86, 1.9], [-TW + 0.16, 1.9, 5.4], 0.14, 0.03, "#F6EBD0", 7); ([[1, "#FFD24A"], [3, "#4AB08A"], [5, "#FFF6E4"]] as Array<[number, string]>).forEach(([i, k]) => { const q = Q[i]; bx(L, [q[0], q[1] - 0.24, q[2]], [0.07, 0.44, 0.2], k, "laine", undefined, null, undefined, false); bx(L, [q[0], q[1] - 0.44, q[2] + 0.08], [0.08, 0.14, 0.32], k, "laine", undefined, null, undefined, false); }); }
  for (let i = 0; i < 5; i++) bx(L, [-1.9 + 0.42 * i, 0.03, 6.1 + 0.3 * alea(i)], [0.34, 0.03, 0.46], ["#FFF6E4", "#FFE08A"][i % 2], "papier", [0, i, 0], null, undefined, false); bx(L, [-1.95, 0.1, 5.1], [0.36, 0.2, 0.36], "#E8584A", "lisse", undefined, null, undefined, "gourde"); cy(L, [2.1, 0.22, 5.6], [0.3, 0.44, 0.3], "#4AB08A", "lisse", undefined, null, undefined, "gourde"); cy(L, [2.1, 0.48, 5.6], [0.18, 0.1, 0.18], "#2A3240", "lisse", undefined, null, undefined, false);
  return L;
}
const PINS_RIVE: Pin[] = [{ p: [-6.3, 0, -6.5], h: 11, g: 1.1 }, { p: [-3.9, 0, -11.8], h: 12.5, g: 2.4 }, { p: [6.9, 0, -7.0], h: 12, g: 3.6 }, { p: [4.6, 0, -12.4], h: 12, g: 4.4 }, { p: [0.4, 0, -13.4], h: 13.5, g: 5.8 }, { p: [-9.6, 0, -9], h: 13, g: 6.6 }, { p: [10.4, 0, -10], h: 13, g: 7.2 }, { p: [-6.9, 0, -14.5], h: 14, g: 8 }, { p: [7.9, 0, -15], h: 14, g: 9 }];
/** La rive, vue du lac : l'herbe, la tente, les pins derrière ; l'eau devant. */
function rive(quai: boolean): ListeO {
  const L = liste(), z0 = 2.75; sol(L, 0, z0 - 22, 70, 44, quai ? HERBE : "#7AC05E", "herbe"); bx(L, [0, -0.35, z0 + 0.03], [70, 0.42, 0.16], quai ? "#5A4A3A" : "#B8925E", "pierre", undefined, null, undefined, false); bx(L, [0, -0.6, z0 + 28], [140, 0.3, 56], quai ? "#2A62A8" : "#56B8DE", "lisse", undefined, null, undefined, false);
  for (const q of PINS_RIVE) pin(L, q); for (let i = 0; i < 12; i++) { const h = 13 + 4 * alea(i); pin(L, { p: [-22 + i * 4, 0, -21 - 3 * alea(i * 2)], h, g: i * 2 + 1 }); }
  const M = quai ? M_QUAI : M_RIVE; tente(L, M, { ...ORANGE, jour: quai ? undefined : texJour(ORANGE.c) }); if (!quai) lattes(L, M, ORANGE.c, 0, null);
  for (let i = 0; i < 22; i++) caillou(L, -7.6 + i * 0.72 + 0.3 * alea(i), z0 - 0.05 + 0.28 * alea(i * 3), 0.34 + 0.42 * alea(i * 5), i, -0.22);
  if (quai) {
    // le ponton : planches, pilotis, la barque
    for (let i = 0; i < 8; i++) bx(L, [0, QUAI.y - 0.06, 0.62 + i * 0.4], [QUAI.l, 0.12, 0.37], nuance("#B88450", 0.88 + 0.22 * alea(i)), "bois", undefined, null, undefined, "ponton"); for (const x of [-1, 1]) for (const z of [1.6, 3.35]) cy(L, [x * (QUAI.l / 2 - 0.1), -0.3, z], [0.2, 0.95, 0.2], "#7A5232", "bois", undefined, null, undefined, false);
    bx(L, [0, QUAI.y - 0.14, QUAI.z + 0.04], [QUAI.l, 0.14, 0.08], "#8A5A34", "bois", undefined, null, undefined, "ponton"); lanterne(L, [-1.6, QUAI.y, 3.0], 1, 1.05); lanterne(L, [1.62, QUAI.y, 3.0], 1, 1.05);
    chaussure(L, repere([-1.45, QUAI.y, 1.7], 0.3, 0.9)); chaussure(L, repere([-1.0, QUAI.y, 1.62], 0.1, 0.9)); guirlande(L, [-6.3, 6.6, -6.5], [6.9, 6.8, -7.0], 0.5, 15, 1);
  } else {
    tablePliante(L, TABLE.p, TABLE.s); tabouret(L, T_MARC, 0.72, H_TAB, "#3AA0D8"); glaciere(L, repere([3.3, 0, -1.3], -0.5)); sacADos(L, repere([-3.0, 0, -1.9], 0.4));
    bol(L, [-0.42, TABLE.s[1], 0.1], "#3AA0D8"); cy(L, [0.38, TABLE.s[1] + 0.2, 0.08], [0.24, 0.4, 0.24], "#FFFFFF", "lisse", undefined, null, undefined, "~lait"); cy(L, [0.38, TABLE.s[1] + 0.43, 0.08], [0.14, 0.07, 0.14], "#3AA0D8", "lisse", undefined, null, undefined, false); bx(L, [0.02, TABLE.s[1] + 0.06, 0.02], [0.5, 0.05, 0.3], "#C89858", "bois", [0, 0.2, 0], null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [-0.12 + 0.13 * i, TABLE.s[1] + 0.16, 0.02], [0.05, 0.2, 0.24], "#E8B06A", "mat", [0, 0.2, 0.15], null, undefined, false);
    guirlande(L, [-6.3, 6.6, -6.5], [6.9, 6.8, -7.0], 0.5, 15, 0);
  }
  semis(L, 0, 1.6, 9.5, 2.2, 40, 201, (x, z) => (quai && Math.abs(x) < 2.1) || (!quai && x > -2.2 && x < 2.4 && z > -0.4)); semis(L, -4.6, -1.6, 4, 4, 26, 221); semis(L, 4.6, -1.6, 4, 4, 26, 241); if (quai) semis(L, 0, -1.6, 6, 2.6, 26, 261, (_x, z) => z > 0.2);
  for (const [x, n] of [[-3.6, 7], [3.7, 8]]) for (let i = 0; i < n; i++) { const X = x + (alea(i * 3 + n) - 0.5) * 1.6, Z = z0 + 0.45 + 0.6 * alea(i * 7); tube(L, [X, -0.6, Z], [X + 0.08, 0.5 + 0.8 * alea(i), Z], 0.055, "#6AA84A", "mat"); if (i % 2) cy(L, [X + 0.08, 0.55 + 0.8 * alea(i), Z], [0.12, 0.36, 0.12], "#8A5A34", "laine", undefined, null, undefined, false); }
  for (let i = 0; i < 7; i++) { const X = [-1.75, 1.7, -1.2, 1.25, -2.1, 2.1, 0.35][i], Z = z0 + [1.3, 1.5, 2.5, 2.7, 3.2, 3.4, 3.3][i]; cy(L, [X, -0.435, Z], [0.66 + 0.3 * alea(i), 0.03, 0.62], "#5AB06A", "mat", [0, i, 0], null, undefined, false); if (i % 3 === 0) for (let k = 0; k < 6; k++) bx(L, [X + 0.12 * Math.cos(k * 1.05), -0.34, Z + 0.12 * Math.sin(k * 1.05)], [0.07, 0.17, 0.16], k % 2 ? "#FFD2E8" : "#FFFFFF", "mat", [0.5 * Math.sin(k * 1.05), 0, -0.5 * Math.cos(k * 1.05)], null, undefined, false); }
  return L;
}
export const fixe = memoLieu((ou) => (ou === "allee" ? allee() : ou === "tente" ? dedans() : ou === "rive" ? rive(false) : ou === "quai" ? rive(true) : camp(ou === "soir")));
export { boitesPin, texReflet, PORTE, TP };
