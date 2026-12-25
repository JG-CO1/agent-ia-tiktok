/** Lieu « promenade » : GALERIE provisoire du socle (remplacée par le vrai lieu). */
import { fondre, liste, tube, type ListeO } from "../../../atelier/dessin";
import { plante } from "../../../physique/mouvement";
import { debout, pt, type V3 } from "../../../fleurs/poses";
import * as X from "../../commun";
let F0: ListeO | null = null, F1: ListeO | null = null;
const noms: X.Nom[] = ["petit", "garcon", "mere", "pere", "pere7", "glacier", "perle", "lou", "facteur"];
const Y = X.Y_PROM;
export const LIEU: X.LieuLM = {
  id: "promenade",
  ou: (_d, T) => (T < 19 ? "gens" : T < 90 ? "ville" : "fete"),
  acteurs: (_d, T) => T < 19 ? noms.map((n, i) => { const p: V3 = [-14 + i * 1.75, Y, 25]; return X.perso(n, p, T < 8 ? 0 : 3.14, plante(p, T < 8 ? 0 : 3.14, X.ECH[n], debout(T, i)), [X.FACE.sourit, X.FACE.doux, X.FACE.triste, X.FACE.rit, X.FACE.calme, X.FACE.sourit, X.FACE.secret, X.FACE.crie, X.FACE.etonne][i], { plus: (L, sq, t) => { if (n === "pere7") X.echarpeCou(L, sq, t); if (n === "garcon") X.lampePoche(L, X.paume(sq, "d"), X.troisCoups(t, 0.4)); if (n === "pere") X.lampeTempete(L, X.paume(sq, "d"), 1); if (n === "lou" || n === "facteur") X.retroviseur(L, sq); } }); }) : [],
  fixe: (ou) => {
    if (ou === "gens") { if (!F0) { F0 = liste(); X.plage(F0); fondre(F0, X.ville("sansface", (p) => p[2] < 29)); } return F0; }
    if (!F1) { F1 = liste(); X.plage(F1); fondre(F1, X.ville()); X.maisonDos(F1, [-20, 2.4, 60], { l: 7, h: 6.6, p: 7, c: "#F2C6BA", toit: "#B4583A", volets: "#3E6E9A" }); }
    return F1;
  },
  effets: (_d, T, cam, ou) => {
    const L = liste();
    if (ou === "gens") { X.suspendues(L, { tm: 0, fige: 1 }, { c: [-8, 6, 18], s: [30, 10, 8] }, { n: 90 }); X.echarpePliee(L, [-15.5, Y, 24], 0.3); X.tasse3(L, [-15.6, Y, 25], 0, T, cam.pos); X.tasse3(L, [-15.0, Y, 25.6], 1, T, cam.pos); X.oeil(L, [-16, 4.4, 24], 0.9); X.oeil(L, [-17, 4.4, 24], 0.6); }
    else X.passants(L, Array.from({ length: 60 }, (_, i) => ({ p: [-20 + (i % 15) * 1.6, Y, 23 + Math.floor(i / 15) * 1.6] as V3, ry: Math.PI, i, phase: undefined, bras: (["bas", "tete", "lampion", "salut"] as const)[i % 4] })), T, { visage: true });
    return L;
  },
  lumiere: (_d, T, ou) => (ou === "gens" ? X.HEURE.laiteux : ou === "ville" ? X.HEURE.or : X.HEURE.lampions),
  eaux: (_d, T, ou) => { const m = X.mer(T, { gels: [[-10, 1e6]], cx: -8 }); return ou === "gens" ? [X.eau("mer", X.surface(m)), X.eau("lame", X.lame({ x: -8, z: 9, l: 90, h: 13, T: m.tm }), { ech: 0.5, opac: 0.9, ordre: 14 })] : [X.eau("mer", X.surface(X.mer(T)))]; },
  champs: () => ({ sable: true }),
};
void tube; void pt;
