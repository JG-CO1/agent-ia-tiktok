/** Lieu « stade98 » (ESSAI des outils, à remplacer). PUR. */
import { liste } from "../../../atelier/dessin";
import { ECLAIRAGES } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import { tr, type V3 } from "../../../fleurs/poses";
import * as Z from "../../commun";
import { debout } from "../../../fleurs/poses";

// 8 essais d'une seconde environ : [0 frappe, 1 tete, 2 volee, 3 jongle talon, 4 plongeon, 5 conduite, 6 coupe, 7 roulette]
export const essai = (T: number): number => Math.floor(T / 2) % 8;
export const LIEU: LieuAtelier = {
  id: "stade98",
  acteurs: (_d, T) => {
    const u = T % 2, e = essai(T), O: V3 = [0, 0, 20];
    if (e === 0) return [Z.joueur("zz", O, 0, Z.frappe(u, 1, O, 0, "g", 1, 1.02), Z.EQ.bleus, { n: 10, style: Z.ZZ.bleus, face: Z.F("plisse", "colere", "pince") })];
    if (e === 1) { const s = Z.saut(u, 1, O, 0, 1.5, 1.02); return [Z.joueur("zz", s.p, 0, s.pose, Z.EQ.bleus, { n: 10, style: Z.ZZ.bleus }), Z.joueur("b1", [1.7, 0, 19.4], 0.2, debout(T), Z.EQ.bresil, { n: 3, g: 2 })]; }
    if (e === 2) { const s = Z.volee(u, 1, O, 0, 1.02); return [Z.joueur("zz", O, s.ry, s.pose, Z.EQ.madrid, { n: 5, style: Z.ZZ.madrid })]; }
    if (e === 3) { const s = Z.jongle(u, O, 2.2, "talon", 0.62, 0.9, 1.02); return [Z.joueur("zz", O, 2.2, s.pose, Z.EQ.bordeaux, { n: 7, style: Z.ZZ.bordeaux })]; }
    if (e === 4) { const s = Z.plongeon(u, 0.6, [0, 0, 39.2], Math.PI, 1, 4, 1, 1.02); return [Z.joueur("gk", s.p, s.ry, s.pose, Z.EQ.gardienVert, { n: 1, g: 3, rx: s.rx, posture: s.posture } as never)]; }
    if (e === 5) { const p: V3 = [0, 0, 16 + 3.6 * u], s = Z.conduite(u, p, 0, 3.6, 3.6 * u, 0.68); return [Z.joueur("zz", p, 0, s.pose, Z.EQ.jaune, { style: Z.ZZ.enfant, ech: 0.68 })]; }
    if (e === 6) { const c: V3 = [0, 3.35, 20.2]; return [Z.joueur("zz", O, Math.PI, Z.tientCoupe(O, Math.PI, 1.02, debout(T), [c[0], c[1] + 0.5, c[2] - 0.4]), Z.EQ.bleus, { n: 10, style: Z.ZZ.bleus, face: Z.F("joie", "haut", "rire") })]; }
    const r = Z.roulette(u, 0.7); return [Z.joueur("zz", O, r.ry, r.pose, Z.EQ.bordeaux, { n: 7, style: Z.ZZ.bordeaux })];
  },
  fixe: () => { const L = liste(); Z.pelouse(L); return L; },
  mobile: (_d, T) => {
    const L = liste(), u = T % 2, e = essai(T), O: V3 = [0, 0, 20];
    if (e === 0) { const a = Z.pointFrappe(O, 0, "g", 1.02), v = Z.vol(u, 1, 1.45, a, [2, 2.6, 41.4], 0.7); Z.ballon(L, v.p, v.rot); Z.but(L, T, 40, 1, { t: Math.floor(T / 2) * 2 + 1.45, x: 2, y: 2.6 }); }
    else Z.but(L, T, 40, 1);
    if (e === 1) { const s = Z.saut(u, 1, O, 0, 1.5, 1.02), a = Z.vol(u, 0.2, 1, [9, 1, 30], s.front, 3); Z.ballon(L, u < 1 ? a.p : Z.vol(u, 1, 1.5, s.front, [-2, 1, 40], 0.3).p, a.rot); }
    if (e === 2) { const s = Z.volee(u, 1, O, 0, 1.02); Z.ballon(L, u < 1 ? Z.vol(u, 0, 1, [6, 9, 14], s.ballonA, 2).p : Z.vol(u, 1, 1.5, s.ballonA, [2, 3.4, 40], 0.5).p); }
    if (e === 3) Z.ballon(L, Z.jongle(u, O, 2.2, "talon", 0.62, 0.9, 1.02).b);
    if (e === 5) { const s = Z.conduite(u, [0, 0, 16 + 3.6 * u], 0, 3.6, 3.6 * u, 0.68); Z.ballon(L, s.b, s.rot); }
    if (e === 6) { Z.coupe(L, tr(null, [0, 3.35, 19.8]), "or", 1.1); Z.coupe(L, tr(null, [2, 0, 19.6]), "carton", 1.4); Z.ballonOr(L, tr(null, [-2, 0, 19.6]), 1.3); Z.seau(L, [-3.4, 0, 19.6], T, 1); }
    if (e === 7) { const r = Z.roulette(u, 0.7); Z.ballon(L, [r.db[0], Z.R, 20 + r.db[1]], Z.roule(r.db[1])); }
    return L;
  },
  effets: (_d, T) => { const L = liste(); Z.tribunes(L, T, { cotes: ["fond", "droite", "gauche"] }); return L; },
  lumiere: () => ECLAIRAGES.jour,
};
