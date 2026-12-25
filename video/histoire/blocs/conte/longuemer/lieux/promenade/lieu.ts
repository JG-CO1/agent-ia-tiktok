/**
 * Lieu « promenade » : l'ouverture (la vague arrêtée), le chapitre 1 (la ville qui regarde la mer, la table du soir) et la fête du chapitre 5.
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { devant, poussiere, vapeur } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, fen, k01, mel, pt, type V3 } from "../../../fleurs/poses";
import { HEURE, KIOSQUE, LAMPE, PROM, ROCHER_MERE, TETES_REVERBERES, Y_PROM, eau, halo, lame, mer, ou as corps, passants, paume, suspendues, surface, troisCoups, type Lame, type LieuLM, type Mer } from "../../commun";
import { H, K, deb, ouDe, type Ou, type Seg } from "./coupe";
import { BANC_SOIR, BOUGIES, CLASSE, ESTRADE, LAMPIONS, MAISON, TABLE, fixe } from "./decor";
import { VOISINE, fouleLoin, glace, jeu, kCraie, marcheurs, platA, qui } from "./jeu";
import { ballon, casquette, chat, chien, lampions, mouette, plat, voilier } from "./objets";
import { CENTRE_8, texLueur, texMaths, texOmbreChat, texOmbres } from "./toile";

const Y = Y_PROM;
/** La grande vague de l'ouverture (et de la suite de la fête) : pied à z = 11,5, lèvre au-dessus de la promenade. */
export const VAGUE: Omit<Lame, "T"> = { x: 0, z: 11.5, l: 130, h: 14 };
const merA = (d: Donnees, T: number, s: Seg): Mer => (s[0] === "O" && s[1] === "U" && s[2] === "V" ? mer(T, { gels: [[-10, 1e6]], amp: 1.1 }) : mer(T, { amp: s.startsWith("FET") ? 0.8 : 1, cx: s === "VIL-2" ? -40 : s === "FET-4" ? -42 : 0 }));

// ------------------------------------------------------------------ Éclairages
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
/** La fête : ciel profond, lampions ; quatre lumières chaudes suivent la caméra (le garçon au milieu). */
const FETE: Eclairage = { ...HEURE.lampions, envI: 0.32, hemi: ["#8A92D8", "#8A5A4A", 0.72], appoint: ["#FFD8B0", 0.24], lampes: [la([-5, Y + 4.6, 22.4], "#FFB45A", 9, 15), la([5, Y + 4.6, 22.4], "#FF9A6A", 9, 15), la([-7, Y + 5, 28.6], "#FFC46A", 9, 15), la([7, Y + 5, 28.6], "#FFB45A", 9, 15)] };
const FANFARE: Eclairage = { ...FETE, lampes: [la([10, Y + 4.4, 22.0], "#FFC46A", 11, 15), la([18, Y + 4.4, 22.0], "#FFB45A", 11, 15), la([14, Y + 5, 24], "#FFD8A0", 7, 12), la([4, Y + 4.6, 23], "#FF9A6A", 8, 14)] };
const LAIT: Eclairage = { ...HEURE.laiteux };
const COUCHANT: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, sol: [0, 0.13, -0.99], disque: 2.4, zen: "#7A92CC", mil: "#F4C4A0" }, soleil: { ...HEURE.or.soleil, dir: [-0.12, 0.36, -0.9], i: 2.4 } };
const CLAIR: Eclairage = { ...HEURE.laiteux, ciel: { ...HEURE.laiteux.ciel, zen: "#5E9AD0", mil: "#86B8DC", hor: "#A8CCE2", nuages: 0.35 }, envI: 0.5, hemi: ["#E8F0F4", "#D8BC94", 1.05], soleil: { ...HEURE.laiteux.soleil, dir: [-0.3, 0.62, -0.72], i: 2.0 } };
const DINER: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, sol: [-0.2, 0.09, -0.97], zen: "#5A70B0", mil: "#E8A890", hor: "#FFD09A" }, envI: 0.26, hemi: ["#E8B8A8", "#7A4E3A", 0.62], soleil: { dir: [-0.3, 0.4, -0.86], c: "#FFA868", i: 1.3, ombre: 0.55 }, appoint: ["#FFD8B0", 0.16], lampes: [-8.1, -3.2, 1.6, 7].map((x) => la([x, TABLE.y + 2.7, TABLE.z - 1.0], "#FFC070", 5.4, 9)) };
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T), k = K(d), p = s.slice(0, 3);
  if (p === "OUV") {
    const c = troisCoups(T, k.derriere - 0.02), pres = s === "OUV-6" || s === "OUV-7";
    const L = s === "OUV-3" ? [la([-12, Y + 3.4, 20], "#FFB45A", 8, 14), la([-6, Y + 3.4, 20], "#FF9A6A", 8, 14), la([0, Y + 3.8, 20.4], "#FFC46A", 7, 14), la([-9, Y + 5, 27], "#FFB45A", 7, 14)] : FETE.lampes!;
    return { ...FETE, envI: 0.4, hemi: ["#9AB4E8", "#8A6A5A", 0.86], lampes: pres ? [...L.slice(0, 3), la([PROM[0] + 1.5, Y + 2.2, PROM[2] + 2.0], LAMPE, 7 * c, 7)] : L };
  }
  if (p === "FET") return s === "FET-1" ? FANFARE : s === "FET-4" ? { ...FETE, appoint: ["#D8E0FF", 0.26], lampes: [la([ROCHER_MERE[0] + 3.5, 5.4, ROCHER_MERE[2] - 1.5], "#FFB45A", 5, 9), la([ROCHER_MERE[0] - 3, 6, ROCHER_MERE[2] - 4], "#8AA6F0", 7, 11)] } : FETE;
  if (p === "RUE") return COUCHANT;
  if (p === "TAB") return DINER;
  if (p === "ECO") return CLAIR;
  if (p === "OUB") return { ...HEURE.or, hemi: ["#FFE0C8", "#B08A7A", 0.86] };
  if (p === "RET") return { ...LAIT, hemi: ["#EADFD8", "#D8BC9C", 0.95], soleil: { ...LAIT.soleil, c: "#FFE2B8" } };
  return LAIT;
}

// ------------------------------------------------------------------ Ce qui bouge
/** Les trois chiens et le chat, au bord du sable. */
export const CHIENS: V3[] = [[-11.6, 0.6, 12.0], [-13.3, 0.6, 12.05], [-15.0, 0.6, 11.95]], CHAT: V3 = [-16.6, 0.6, 12.0];
function betes(L: ListeO, d: Donnees, T: number): void {
  const k = K(d), a = deb(d, "VIL-5"), oeil = fen(T, a + 0.12, a + 0.3, a + 0.78, a + 0.88), tete = fen(T, a + 0.5, a + 0.72, a + 1.15, a + 1.4);
  const R = [{ c: "#C89A62", c2: "#A87842", e: 1.05 }, { c: "#E8E2D6", c2: "#3A3436", e: 1.15 }, { c: "#7A5A42", c2: "#5A4030", e: 0.95 }];
  R.forEach((q, i) => chien(L, [CHIENS[i][0], 0.05 * CHIENS[i][2], CHIENS[i][2]], PI + 0.04 * (i - 1), T, { ...q, g: i * 2, oreilles: i === 1 ? "pointe" : "tombe", dort: true, dresse: i === 2 ? tete : 0, tourne: 1.2 }));
  chat(L, [CHAT[0], 0.05 * CHAT[2], CHAT[2]], 0.25, T, oeil); void k;
}
const VENT_MOUETTES: Array<[number, number, number, number]> = [[-14, 11, 6, 0], [6, 13, 2, 2.1], [22, 10, 9, 4.2], [-30, 14, -4, 1.2], [38, 12, 4, 3.3]];
const mouettes = (L: ListeO, T: number, n = 5, dy = 0): void => VENT_MOUETTES.slice(0, n).forEach(([x, y, z, g]) => mouette(L, [x + 7 * Math.sin(T * 0.35 + g), y + dy + 0.8 * Math.sin(T * 0.8 + g), z + 5 * Math.cos(T * 0.35 + g)], T * 0.35 + g + PI / 2, T, 0.9, g));

function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), p = s.slice(0, 3), k = K(d), M = merA(d, T, s);
  if (p === "OUV") {
    lampions(L, T, 1); passants(L, fouleLoin(true), T, { visage: s === "OUV-3" || s === "OUV-8" });
    // les gouttes arrêtées en l'air : une couronne autour du garçon, que la caméra traverse
    const Z: Array<[V3, V3, number, number]> = s === "OUV-3" ? [[[-8, 5.6, 20.4], [22, 6, 3.4], 70, 0.13]] : s === "OUV-10" || s === "OUV-8" ? [[[0, 8, 21], [50, 10, 8], 190, 0.3]] : [[[0, 6.4, 28], [15, 6.6, 9], 78, 0.16], [[0, 9, 21.5], [40, 8, 5], 120, 0.28]];
    Z.forEach(([c, t, n, e], i) => suspendues(L, M, { c, s: t }, { n, e, g: i * 500 + 7, cam: cam.pos, sol: Y }));
    if (s === "OUV-6" || s === "OUV-7") { const a = qui(jeu(d, T), "garcon"), c = troisCoups(T, k.derriere - 0.02), j = corps(a, "joueG"); if (c > 0.03) { const q: V3 = [cam.pos[0] - j[0], cam.pos[1] - j[1], cam.pos[2] - j[2]]; pq(L, [j[0] + 0.02, j[1], j[2] + 0.03], [0.62, 0.62], texLueur(), { r: [-Math.atan2(q[1], Math.hypot(q[0], q[2])), Math.atan2(q[0], q[2]), 0], alpha: true, brut: 1, opac: Math.round(16 * c) / 20 }); } }
    return L;
  }
  if (p === "FET") {
    lampions(L, T, 1); if (s !== "FET-4") passants(L, fouleLoin(false), T, { visage: s === "FET-2" || s === "FET-5" });
    else for (let i = 0; i < 46; i++) { const q: V3 = [-30 + i * 1.7, Y + 2.0 + 0.3 * alea(i), 23 + 4 * alea(i * 3)]; sp(L, q, [0.42, 0.42, 0.42], ["#FFB45A", "#FF8A6A", "#FFD06A", "#8AD0D8"][i % 4], "lum", undefined, null, 1.5); }
    if (s === "FET-6") poussiere(L, T, { c: [PROM[0], Y + 2.4, PROM[2]], s: [5, 2.8, 4] }, 14, "#FFD8A0");
    return L;
  }
  if (p === "VIL") {
    if (s === "VIL-4" || s === "VIL-5") betes(L, d, T);
    if (s === "VIL-1") passants(L, PROMENEURS, T); else mouettes(L, T, 3);
    if (s === "VIL-1") mouettes(L, T, 5, 4);
    if (s !== "VIL-1") { voilier(L, [-23.5 + 0.12 * T % 3, 0.1, -34], T); voilier(L, [-6, 0.1, -58], T, "#C2452F"); }
    if (s === "VIL-4" || s === "VIL-5") ballon(L, [-10.2, 0.05 * 14.2, 14.2]);
    return L;
  }
  if (s === "MAI-1") {
    // l'arrosoir et son filet d'eau ; l'ombre du chat sur le mur nu
    const a = qui(jeu(d, T), "voisine"), h = pt(paume(a.sq as Parameters<typeof paume>[0], "d"), [0, 0, 0.05]); void VOISINE;
    cy(L, [h[0], h[1] - 0.24, h[2]], [0.3, 0.34, 0.3], "#3E8AA0", "metal"); bx(L, [h[0], h[1] - 0.16, h[2] + 0.3], [0.07, 0.07, 0.4], "#3E8AA0", "metal", [-0.5, 0, 0], null, undefined, false); for (let i = 0; i < 12; i++) { const u = (T * 1.9 + i / 12) % 1; sp(L, [h[0] + 0.08 * (alea(i) - 0.5), h[1] - 0.06 - 1.5 * u * u, h[2] + 0.5 + 0.34 * u], [0.035, 0.07, 0.035], "#CFEFF4", "lisse"); }
    pq(L, [MAISON.x + 0.9, Y + 1.32, MAISON.z0 + MAISON.p + 0.03], [2.5, 2.5], texOmbreChat(T * 5), { alpha: true, opac: 0.85 });
    mouettes(L, T, 2, 3); return L;
  }
  if (p === "GLA") { const q = glace(d, T); void q; mouettes(L, T, 3, -1); for (let i = 0; i < 3; i++) { const u = (T * 0.5 + i / 3) % 1; sp(L, [KIOSQUE[0] - 0.6 + i * 0.5, Y + 1.15 + 0.5 * u, KIOSQUE[2] - 1.25], [0.16 + 0.2 * u, 0.12, 0.16 + 0.2 * u], "#F4F8FA", "sans"); } return L; }
  if (p === "ECO") {
    const l = CLASSE.l, h = l * (640 / 1500), [x, y, z] = CLASSE.calcul; pq(L, [x, y, z], [l, h], texMaths(kCraie(d, T)), { alpha: true, brut: 1 });
    if (s === "ECO-3") { const u = (T - deb(d, "ECO-3")) / Math.max(0.3, k.vagues + 0.35 - deb(d, "ECO-3")), cx = x + (CENTRE_8[0] - 0.5) * l, cy8 = y + (0.5 - CENTRE_8[1]) * h; const zz = z - 2.6, f = (cam.pos[2] - zz) / (cam.pos[2] - z), px = cam.pos[0] + (cx - cam.pos[0]) * f, py = cam.pos[1] + (cy8 + 0.3 - cam.pos[1]) * f; mouette(L, [px + mel(-4.2, 4.2, u), py + 0.25 * Math.sin(u * 5) - 0.1, zz + 0.5 * Math.sin(u * 3)], PI / 2, T, 0.62); }
    else mouettes(L, T, 3, -2);
    poussiere(L, T, { c: [0, CLASSE.y + 2.6, 15], s: [14, 4, 8] }, 26, "#FFF2D8"); return L;
  }
  if (p === "RUE") { passants(L, marcheurs(d, T), T, { visage: s === "RUE-3" }); mouettes(L, T, 3, 6); return L; }
  if (s === "OUB-1") { casquette(L, [BANC_SOIR[0] + 0.72, Y + 0.46, BANC_SOIR[2] - 0.08], PI + 0.25); mouettes(L, T, 2); return L; }
  if (p === "TAB") {
    const q = platA(d, T).p; plat(L, q); if (borne(q[1]) >= 0) vapeur(L, [q[0], q[1] + 0.4, q[2]], T, cam.pos, { n: 5, h: 0.9, r: 0.3, force: 0.4 });
    for (const x of BOUGIES) { const f = 1 + 0.12 * Math.sin(T * 11 + x * 3) + 0.08 * Math.sin(T * 17 + x), b: V3 = [x, TABLE.y + TABLE.h + 0.55, TABLE.z - 0.35]; sp(L, b, [0.07, 0.17 * f, 0.07], "#FFD88A", "lum", undefined, null, 2.4); halo(L, b, cam.pos, 0.55 * f, 0.28); }
    // les ombres des douze, sur le mur que personne ne regarde
    pq(L, [0.25 * Math.sin(T * 0.7), TABLE.y + 1.75, 19.37], [TABLE.l + 0.6, 3.5], texOmbres(TABLE.n), { r: [0, PI, 0], alpha: true, opac: 0.62 + 0.05 * Math.sin(T * 9) });
    return L;
  }
  if (p === "RET") mouettes(L, T, 3);
  return L;
}
/** De petits promeneurs, vus de très haut, face à la mer. */
const PROMENEURS = Array.from({ length: 70 }, (_, i) => { const x = -52 + 104 * alea(i * 3 + 1), z = 23.4 + 4.6 * alea(i * 7); return { p: [Math.abs(x - KIOSQUE[0]) < 2.6 ? x + 5 : x, Y, z] as V3, ry: PI, i }; });

export const LIEU: LieuLM = {
  id: "promenade",
  ou: (d, T) => ouDe(H.seg(d, T)),
  acteurs: jeu,
  fixe,
  effets,
  lumiere: (d, T) => eclairage(d, T),
  eaux: (d, T, ou) => { const s = H.seg(d, T), M = merA(d, T, s), E = [eau("mer", surface(M))]; if ((ou as Ou).startsWith("fige")) E.push(eau("lame", lame({ ...VAGUE, T: M.tm }), { ech: 0.5, opac: 0.92, ordre: 14 })); return E; },
  champs: (ou) => ({ sable: ou !== "ecole" && ou !== "table" }),
};
void devant; void ESTRADE; void LAMPIONS; void TETES_REVERBERES; void k01;
