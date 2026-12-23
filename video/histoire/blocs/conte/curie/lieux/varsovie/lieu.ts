/**
 * Lieu « varsovie » — chapitre 1 (19,3 → 97 s) : la naissance sous la neige, les parents profs, le deuil, la porte de l'université, l'université volante,
 * le pacte des deux sœurs, les cinq années de gouvernante, le départ. Un décor par `ou` (table `OU` de coupe.ts). PUR.
 */
import type { LieuAtelier } from "../../../atelier/longue";
import { liste, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage, type Lampe } from "../../../atelier/Scene";
import { chaise, neige, poussiere, repere, vapeur } from "../../../atelier/decors";
import { texHalo } from "../../../atelier/toile";
import { texNom } from "../../toile";
import { H, K, OU, deb, finLieu, type Decor, type Seg } from "./coupe";
import { BERCEAU, BUREAU, CHAMBRE, TABLE, bebe, berceau, boiteSous, bulletin, bureau, chambre, classe, globe, tableDeuil } from "./decor-maison";
import { GARE, LAMPES_RUE, gare, rue, valise, wagon } from "./decor-dehors";
import { VOL, envol, escalier, patrouille, porteSecrete, vieVolante, volante } from "./decor-secret";
import { MANSARDE, calendrier, cinqBougies, dehors, feuilleQuiTombe, groslivre, livreFerme, mansarde, pagesVolantes, pieces, salon } from "./decor-gouv";
import { CARTE, CARTE_TENUE, VALISE, acteurs, balle, kCarte, livreY, ouvValise, sousTombes, surCarteLit, xTrain, xTraineau } from "./jeu";
import { B, C, PI, bougie, fen01, k01, lampePetrole, livreOuvert, mel, pq, sp, tr, traineau, type M4, type V3 } from "./outils";
import { PORTE, battants, facade, hall } from "./porte";
import { PARIS_XY, VARSOVIE_XY, texCarte, texEnveloppe } from "./toile";

VALISE.dessine = (L, p, ry) => { const M = tr(null, [p[0], p[1] - 0.98, p[2] - 0.02], [0, ry + 0.12, 0], 0.98); valise(L, M); B(L, [0, 0.66, 0.42], [0.5, 0.07, 0.09], "#4A2C1A", "cuir", undefined, M); for (const s of [-1, 1]) B(L, [s * 0.22, 0.6, 0.42], [0.07, 0.14, 0.09], "#4A2C1A", "cuir", undefined, M); pq(L, [0.02, 0.24, 0.446], [0.68, 0.17], texNom("Maria Skłodowska", 1), { M, rug: 0.9 }); };

/** Ouverture de la grande porte. */
const kPorte = (d: Parameters<LieuAtelier["acteurs"]>[0], T: number, s: Seg): number => {
  const k = K(d); if (s === "VAR-13") return 1; if (s === "VAR-14") return 1; if (s === "VAR-16") return 0;
  return (1 - k01(T, deb(d, "VAR-15") - 0.35, k.ferme)) * 0.92;
};
/** Figurine de papier découpé (une robe, une tête) : les deux sœurs sur la carte. */
const figurine = (L: ListeO, p: V3, c: string, poil: string, saut: number): void => { const M = tr(null, [p[0], p[1] + saut, p[2]], [-0.12, 0.35, 0.25 * Math.sin(saut * 9)]); C(L, [0, 0.02, 0], [0.2, 0.03, 0.2], "#6A4A30", "bois", undefined, M); B(L, [0, 0.13, 0], [0.2, 0.2, 0.05], c, "papier", undefined, M); B(L, [0, 0.25, 0], [0.13, 0.15, 0.05], c, "papier", undefined, M); B(L, [0, 0.38, 0], [0.13, 0.13, 0.05], "#F2D2B4", "papier", undefined, M); B(L, [0, 0.45, -0.005], [0.15, 0.06, 0.06], poil, "papier", undefined, M); sp(L, [0, 0.5, -0.01], [0.08, 0.07, 0.06], poil, "papier", undefined, M); for (const x of [-0.03, 0.03]) B(L, [x, 0.385, 0.027], [0.018, 0.022, 0.004], "#2A1C18", "mat", undefined, M); };
/** Heure dans la petite chambre : 0 = nuit, 1 = jour. */
const heure = (d: Parameters<LieuAtelier["acteurs"]>[0], T: number, s: Seg): number => (s === "VAR-34" ? 0.5 - 0.5 * Math.cos((T - deb(d, s)) * 6.2) : s === "VAR-35" || s === "VAR-36" || s === "VAR-37" ? 1 : 0);

export const LIEU: LieuAtelier = {
  id: "varsovie",
  ou: (d, T) => OU[H.seg(d, T)],
  acteurs,
  fixe: (ou) => {
    const L = liste(), F: Record<Decor, (L: ListeO) => void> = {
      rue: (q) => rue(q, false), "rue-nuit": (q) => rue(q, true), berceau, bureau, table: tableDeuil, classe, universite: (q) => { facade(q, { neige: true, rue: "#AEBBD2" }); hall(q); }, escalier, volante, chambre, gare, salon, mansarde,
    };
    F[ou as Decor]?.(L); return L;
  },
  mobile: (d, T, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d), a = deb(d, s);
    switch (ou as Decor) {
      case "rue": traineau(L, tr(null, [xTraineau(d, T), 0, -1.0], [0, PI / 2, 0]), T * 9); break;
      case "berceau": bebe(L, T, s === "VAR-02" ? 0 : s === "VAR-03" ? k01(T, k.nom - 0.1, k.nomFin) * 0.999 : 1); if (s === "VAR-02") chaise(L, repere([-1.46, 0, -0.16], 0.98), 0.46, "#7A4E30"); break;
      case "bureau": globe(L, BUREAU.globe, s === "VAR-06" ? 0.4 + 3.4 * Math.max(0, T - k.tout + 0.05) ** 0.8 : 0.4 + 0.7 * (T - a)); livreOuvert(L, tr(null, [1.25, BUREAU.h + 0.04, -1.02], [-PI / 2, 0, 0.15]), 0.6, "#3E4E7E", 0.06); break;
      case "table": bougie(L, [1.02, TABLE.h + 0.03, -0.08], 0.5, s === "VAR-07" || s === "VAR-08" ? 1 : s === "VAR-09" ? 1 - k01(T, k.typhus - 0.1, k.typhus + 0.08) : 0, T, 2, { r: 0.15 }); break;
      case "universite": battants(L, kPorte(d, T, s)); break;
      case "escalier": porteSecrete(L, k01(T, k.ouvre, k.ouvre + 0.3)); break;
      case "volante": { vieVolante(L, T, s === "VAR-19" ? 0.25 + 0.75 * k01(T, a, k.volante - 0.1) : 1, s === "VAR-19" ? k01(T, k.volante, k.volante + 0.8) * 0.5 : s === "VAR-21" ? 1 : 0.5, (i) => (s === "VAR-20" ? 1 - k01(T, k.souffle + 0.02 + 0.045 * i, k.souffle + 0.12 + 0.045 * i) : s === "VAR-21" ? k01(T, k.rallume - 0.08 + 0.05 * i, k.rallume + 0.08 + 0.05 * i) : 1)); break; }
      case "chambre": {
        if (s === "VAR-23") { const M = tr(null, CARTE_TENUE.p, [CARTE_TENUE.inc, 0, 0.015 * Math.sin((T - a) * 2.2)], CARTE_TENUE.e); B(L, [0, 0, -0.01], [CARTE.l + 0.05, CARTE.h * 0.98 + 0.05, 0.014], "#8A6E42", "papier", undefined, M); pq(L, [0, 0, 0.002], [CARTE.l, CARTE.h * 0.98], texCarte(kCarte(d, T)), { M, rug: 0.95 }); }
        if (s === "VAR-28") { const [x, y, z] = CARTE.c; B(L, [x, y - 0.008, z], [CARTE.l + 0.04, 0.012, CARTE.h + 0.04], "#8A6E42", "papier"); pq(L, [x, y, z], [CARTE.l, CARTE.h], texCarte(1), { r: [-PI / 2, 0, 0], rug: 0.95 }); }
        if (s === "VAR-24") boiteSous(L, CHAMBRE.boite, 0.08);
        if (s === "VAR-28") { const V = surCarteLit(...VARSOVIE_XY), P = surCarteLit(...PARIS_XY), u1 = k01(T, k.echange - 0.42, k.echange + 0.04), u2 = k01(T, k.echange - 0.08, k.echange + 0.44); figurine(L, [mel(P[0], V[0] + 0.02, u1), P[1], mel(P[2], V[2] - 0.16, u1) - 0.14 * Math.sin(PI * u1)], "#4E7256", "#6E4A2C", 0.3 * Math.sin(PI * u1)); figurine(L, [mel(V[0], P[0] + 0.02, u2), V[1], mel(V[2] + 0.02, P[2] + 0.02, u2) + 0.12 * Math.sin(PI * u2)], "#56708A", "#A67C46", 0.42 * Math.sin(PI * u2)); }
        lampePetrole(L, [3.1, 1.1, -2.05], 1, T, 1.05); break;
      }
      case "gare": { const X = xTrain(d, T, s); for (const i of [-1, 0, 1]) wagon(L, repere([X + i * 12.1, 0, GARE.bord - 0.17]), i ? "#5A2A2E" : "#6E2E30", s === "VAR-26"); break; }
      case "salon": if (s === "VAR-31" && T < k.livres && T > k.livres - 0.6) { const q = balle(d, T); sp(L, q, [0.36, 0.36, 0.36], "#C8483E", "cuir", [T * 9, 0, T * 7]); } break;
      case "mansarde": {
        dehors(L, heure(d, T, s), T, s !== "VAR-35"); const y = MANSARDE.h; if (s === "VAR-27" || s === "VAR-32" || s === "VAR-33") chaise(L, repere([s === "VAR-27" ? 0 : 0.12, 0, -1.02]), MANSARDE.assise, "#6E482E");
        if (s === "VAR-27") { pieces(L, 0.52, y, 0.0, Math.min(9, 2 + Math.floor(sousTombes(d, T)))); pieces(L, 0.78, y, -0.1, 3); const M: M4 = tr(null, [-0.3, y + 0.17, 0.2], [-0.5, 0.12, 0.03]); B(L, [0, 0, -0.03], [0.78, 0.48, 0.05], "#E2D2AC", "papier", undefined, M); pq(L, [0, 0, 0.0], [0.77, 0.475], texEnveloppe("Bronia"), { M, rug: 0.95 }); bougie(L, [1.05, y, 0.12], 0.36, 1, T, 1, { r: 0.15 }); }
        if (s === "VAR-32" || s === "VAR-33") { const n = [k.physique, k.chimie, k.maths], N = [["PHYSIQUE", "#7E2E2A"], ["CHIMIE", "#2E4A7E"], ["MATHS", "#5E3E6E"]]; n.forEach((t0, i) => { if (T > t0 - 0.2) groslivre(L, -1.0 + 0.03 * (i - 1), livreY(T, t0, i), 0.02, N[i][0], N[i][1], 0.05 * (i % 2 ? -1 : 1)); }); livreOuvert(L, tr(null, [0.12, y + 0.03, -0.02], [-PI / 2, 0, PI]), 0.74, "#7A2E2A", 0.07); bougie(L, [0.98, y, 0.18], s === "VAR-32" ? 0.42 : 0.3, 1, T, 4, { r: 0.16 }); }
        if (s === "VAR-34") cinqBougies(L, k01b((T - a) / Math.max(0.3, deb(d, "VAR-35") - a - 0.12)), T);
        calendrier(L, s === "VAR-34" ? Math.max(1, 14 - Math.floor((T - a) * 9)) : s === "VAR-35" || s === "VAR-36" || s === "VAR-37" ? 0 : 14, T, s === "VAR-36" || s === "VAR-37" || s === "VAR-35", 0); if (s === "VAR-35") feuilleQuiTombe(L, T - a);
        if (s === "VAR-37") { const M = tr(null, [0, y, -0.02]); valise(L, M, ouvValise(d, T)); B(L, [0, 0.33, 0.46], [0.46, 0.08, 0.09], "#4A2C1A", "cuir", undefined, M); const E = tr(M, [0.02, 0.17, 0.5], [-0.12, 0.04, 0.05 * Math.sin(T * 5)]); B(L, [0, 0, -0.012], [0.8, 0.22, 0.016], "#C8A878", "cuir", undefined, E); pq(L, [0, 0, 0], [0.76, 0.19], texNom("Maria Skłodowska", 1), { M: E, rug: 0.9 }); }
        if (s === "VAR-36") { livreFerme(L, repere([-0.9, y, 0.05], 0.3), [0.62, 0.16, 0.86], "#7E2E2A"); livreFerme(L, repere([-0.88, y + 0.16, 0.05], 0.1), [0.58, 0.14, 0.8], "#2E4A7E"); }
        break;
      }
      default:
    }
    return L;
  },
  effets: (d, T, cam, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d), a = deb(d, s), c = cam.pos;
    switch (ou as Decor) {
      case "rue": neige(L, T, { c: [-2, 5, -2], s: [30, 13, 12] }, 260, 1.0); for (const [x, y, z] of [[-1.6, 11.6, -10], [5.4, 12, -10], [12.4, 12, -10], [-8.6, 12, -10]]) vapeur(L, [x, y, z], T, c, { n: 5, h: 3.2, r: 1.5, force: 0.3, vite: 0.22 }); break;
      case "rue-nuit": neige(L, T, { c: [c[0] - 7, 3.4, -2], s: [16, 8, 7] }, 150, 1.1); break;
      case "berceau": case "chambre": poussiere(L, T, { c: [1.6, 2.6, -1.6], s: [5, 2.6, 2] }, 18, "#FFDCA8", 0.8); break;
      case "bureau": poussiere(L, T, { c: [-2.2, 2.6, -1], s: [5, 3, 3] }, 30, "#FFF0D0", 0.9); break;
      case "table": poussiere(L, T, { c: [-2.4, 2.6, -1.9], s: [3, 2.6, 1.4] }, 22, "#DCE8FA", 0.7); if (s === "VAR-09" && T > k.typhus) { const t = T - k.typhus; for (let i = 0; i < 7; i++) { const u = t * 0.55 - i * 0.045; if (u <= 0 || u > 1) continue; L.p.push({ m: tr(null, [1.02 + 0.09 * Math.sin(u * 7 + T), TABLE.h + 0.62 + u * 1.3, -0.08], [0, Math.atan2(c[0] - 1.02, c[2] + 0.08), 0], [0.11 + 0.2 * u, 0.3 + 0.3 * u, 1]), tex: texHalo(), alpha: true, opac: Math.round(0.34 * Math.sin(PI * u) * 20) / 20, brut: 0.75 }); } } break;
      case "classe": poussiere(L, T, { c: [-3, 2.6, 0], s: [5, 3, 5] }, 26, "#FFF0D0", 0.8); bulletin(L, [mel(-1.62, -0.64, k01(T, k.forte - 0.45, k.forte - 0.12)), 1.92, 1.5], 0.5); break;
      case "universite": if (s !== "VAR-15") neige(L, T, { c: [0, 5.5, 7.5], s: [20, 12, 7] }, 120, 0.9); break;
      case "volante": {
        const e = s === "VAR-19" ? T - k.volante : s === "VAR-21" ? T - a + 0.42 : 0; envol(L, e, s === "VAR-19" ? 9 : 58, T); if (s === "VAR-20") patrouille(L, k01b((T - k.souffle + 0.02) / 1.15), T); break;
      }
      case "gare": {
        const f = s === "VAR-26" ? 0.34 : 0.46 * (1 - 0.6 * k01(T, a + 0.35, a + 0.95)); for (let i = 0; i < 5; i++) vapeur(L, [-7 + i * 3.6, -0.5, -1.7], T + i * 0.7, c, { n: 5, h: s === "VAR-38" ? 1.5 : 2.6, r: 1.5, force: f, vite: 0.3 }); if (s === "VAR-38") for (const x of [-3.6, 3.2]) vapeur(L, [x, -0.2, 1.2], T + x, c, { n: 4, h: 0.9, r: 0.8, force: 0.36 * (1 - 0.7 * k01(T, a + 0.3, a + 1.0)), vite: 0.35 }); neige(L, T, { c: [0, 3, -7], s: [30, 8, 5] }, 70, 0.9); break;
      }
      case "salon": poussiere(L, T, { c: [3.2, 2.6, -2], s: [6, 3, 3] }, 26, "#FFF0D0", 0.8); break;
      case "mansarde": if (s === "VAR-34") pagesVolantes(L, T - a, 13); break;
      default:
    }
    return L;
  },
  lumiere: (d, T, ou): Eclairage => {
    const s = H.seg(d, T), k = K(d), a = deb(d, s), v = 1 + 0.05 * Math.sin(T * 8.3) + 0.03 * Math.sin(T * 13.1), chaud = (p: V3, i: number, dd = 9, c = "#FFB868"): Lampe => ({ p, c, i: i * v, dd });
    const nuit = ECLAIRAGES.interieurNuit, jour = ECLAIRAGES.interieur, SOIR = { ...nuit, envI: 0.4, hemi: ["#C8A890", "#5E4440", 0.72] as [string, string, number], soleil: { dir: [-0.3, 0.9, 0.7] as V3, c: "#E8C8A8", i: 0.62, ombre: 0.55, zone: 9 } };
    switch (ou as Decor) {
      case "rue": return { ...ECLAIRAGES.soir, ciel: { ...ECLAIRAGES.soir.ciel, zen: "#2E3A78", mil: "#7A6EA8", hor: "#E8A888", halo: 0.3, disque: 0, nuages: 0.5, nuit: 0.3 }, envI: 0.42, hemi: ["#A8B4E0", "#6A6A8E", 0.62], soleil: { dir: [-0.5, 0.5, 0.6], c: "#F2B8A0", i: 1.0, ombre: 0.55, zone: 22 }, appoint: ["#E8D8E8", 0.1], lampes: LAMPES_RUE.slice(0, 3).map((p) => chaud([p[0], 4.4, p[2] + 0.5], 15, 11)).concat([chaud([-3.5, 5.5, -5.1], 7, 6)]) };
      case "rue-nuit": { const x = -6.9 + 3 * (T - a); return { ...ECLAIRAGES.nuit, envI: 0.4, hemi: ["#7A90D8", "#3E4470", 0.72], soleil: { dir: [0.5, 0.8, 0.45], c: "#A8BCFF", i: 0.85, ombre: 0.55, zone: 12 }, appoint: ["#D8DCFF", 0.42], lampes: [...LAMPES_RUE.slice(0, 3).map((p) => chaud([p[0], 4.4, p[2]], 17, 12)), chaud([x + 2.2, 2.6, -3.0], 2.2, 5, "#FFD2A0")] }; }
      case "berceau": return { ...SOIR, appoint: ["#FFE0C4", s === "VAR-03" ? 0.42 : 0.5], lampes: [chaud([1.9, 2.9, 0.9], 5.5, 9), chaud([4.1, 1.0, 0.7], 5, 7, "#FF9A50"), chaud([-2.4, 3.2, -1.4], 3.4, 8), { p: [-1.2, 3, -2.7], c: "#8AA0F0", i: 3, dd: 6 }] };
      case "bureau": return { ...jour, envI: 0.42, hemi: ["#FFEAD0", "#9A7A62", 0.82], soleil: { dir: [-0.85, 0.75, 0.55], c: "#FFE2B4", i: 1.6, ombre: 0.62, zone: 10 }, appoint: ["#FFF0E0", s === "VAR-06" ? 0.34 : 0.4], lampes: [chaud([2.4, 3.4, 0.6], 4, 9, "#FFD8A8")] };
      case "table": { const n = s === "VAR-07" || s === "VAR-08" ? 1 : s === "VAR-09" ? 1 - k01(T, k.typhus - 0.1, k.typhus + 0.1) : 0, r = s === "VAR-11" ? k01(T, k.accroche - 0.5, k.accroche + 0.2) : 0; return { ...ECLAIRAGES.gris, envI: 0.4, hemi: ["#C2CEE4", "#6A6470", 0.74], soleil: { dir: [-0.6, 0.75, 0.42], c: "#DCE8FA", i: 1.05 + 0.5 * r, ombre: 0.55, zone: 9 }, appoint: ["#F0ECF4", s === "VAR-10" ? 0.46 : 0.4 + 0.12 * r], lampes: [{ p: [-3.2, 3.0, -2.2], c: "#CFE0FA", i: 5 + 3 * r, dd: 8 }, chaud([1.05, 2.0, 0.25], 3.2 * n, 6)] }; }
      case "classe": return { ...jour, envI: 0.42, hemi: ["#FFF0D8", "#A08A6E", 0.85], soleil: { dir: [-0.8, 0.8, 0.6], c: "#FFE6BE", i: 1.5, ombre: 0.6, zone: 10 }, appoint: ["#FFF0E0", 0.38] };
      case "universite": { const q = s === "VAR-15" ? k01(T, a, k.ferme) : 0; return { ...ECLAIRAGES.gris, ciel: { ...ECLAIRAGES.gris.ciel, zen: "#5E6E90", mil: "#8E9CB8", hor: "#C2CCDC" }, envI: s === "VAR-15" ? 0.3 : 0.46, hemi: ["#C2CEE6", "#7E7A86", s === "VAR-15" ? 0.62 - 0.2 * q : 0.9], soleil: { dir: [-0.45, 0.8, 0.7], c: "#F4EADC", i: 1.15, ombre: 0.5, zone: 16 }, appoint: ["#F2EEF4", s === "VAR-13" ? 0.12 : s === "VAR-15" ? 0.2 : s === "VAR-16" ? 0.2 : 0.42], lampes: s === "VAR-13" || s === "VAR-14" ? [chaud([0, 6, -4], 34, 16), chaud([0, 5, -9], 30, 16)] : s === "VAR-15" ? [{ p: [0.2, 4.6, 3.2], c: "#DCE8FF", i: 22, dd: 12 }, { p: [-0.6, 3.0, -0.6], c: "#F2EEFF", i: 3.2, dd: 6 }] : [] }; }
      case "escalier": { const o = k01(T, k.ouvre, k.ouvre + 0.3); return { ...SOIR, hemi: ["#9AA0D8", "#4A4260", 0.7], appoint: ["#FFE2D0", 0.42], lampes: [chaud([-0.3, 3.0, -1.1], 6, 9), chaud([1.6, 2.6, -1.35], 6 * o, 6, "#FFC27A"), { p: [-5.6, 2.2, 0.4], c: "#8AA2F4", i: 8, dd: 8 }] }; }
      case "volante": {
        const f = s === "VAR-20" ? 1 - k01(T, k.souffle + 0.05, k.souffle + 0.32) : s === "VAR-21" ? k01(T, k.rallume - 0.1, k.rallume + 0.2) : 1, g = s === "VAR-21" ? k01(T, a + 0.1, a + 0.9) : 0, lan = s === "VAR-20" ? fen01((T - k.souffle + 0.02) / 1.15) : 0;
        return { ...SOIR, hemi: [f > 0.5 ? "#D8A888" : "#8E9CE0", "#5A3A38", 0.4 + 0.34 * f], soleil: { dir: [-0.4, 0.9, 0.6], c: f > 0.5 ? "#FFD0A0" : "#A8B8FF", i: 0.45 + 0.35 * f, ombre: 0.5, zone: 9 }, appoint: [f > 0.5 ? "#FFE2C4" : "#C8D2FF", s === "VAR-20" ? 0.5 - 0.12 * f : 0.3 + 0.18 * f], lampes: [chaud([0.95, 2.1, -0.1], (s === "VAR-20" ? 3 : 9) * f, 10), chaud([-1.3, 2.5, -2.5], 5.5 * f, 8), chaud([3.3, 2.9, -0.4], 8 * f, 8), chaud([-4.2, 2.6, -1.4], 5 * f, 7), chaud([-0.1, 1.75, 0.35], (s === "VAR-20" ? 0.45 : 1.7) * f, 5), f < 0.6 || lan > 0 ? { p: [-2.4 + 1.6 * lan, 3.2, -2.9], c: "#FFD9A0", i: 6 * lan + 1.5, dd: 8 } : chaud([-0.4, 4.4, -1.4], 8 * g, 9, "#FFDCA0")] };
      }
      case "chambre": return { ...SOIR, hemi: ["#B8A8D8", "#5A4450", 0.72], appoint: ["#FFE4CC", s === "VAR-22" || s === "VAR-24" ? 0.5 : 0.4], lampes: [chaud([2.6, 2.4, -1.0], 7.5, 10), chaud([0, 3.3, 1.6], 4.4, 9, "#FFCF98"), { p: [-0.4, 3.2, -2.2], c: "#93A8F6", i: 3.6, dd: 6 }, chaud([-2.6, 2.6, 0.8], 3, 7)] };
      case "gare": { const j = s === "VAR-38" ? 1 : 0; return { ...(j ? ECLAIRAGES.soir : ECLAIRAGES.gris), ciel: { ...ECLAIRAGES.gris.ciel, zen: j ? "#5A6EA8" : "#6E82A8", mil: j ? "#C8A0B0" : "#A4B2CC", hor: j ? "#FFD0A0" : "#D4DCE8", nuages: 0.5 }, envI: 0.44, hemi: ["#D0D4EA", "#8A7E82", 0.84], soleil: { dir: [0.5, 0.62, 0.75], c: j ? "#FFD2A0" : "#FFEAD2", i: j ? 1.5 : 1.25, ombre: 0.5, zone: 11 }, appoint: ["#FFEEDC", 0.42 + 0.1 * j], lampes: [chaud([-1.4, 3.7, -3.2], 5, 7), chaud([2.0, 3.7, -3.3], 5, 7), chaud([4.4, 3.9, -3.2], 4, 6)] }; }
      case "salon": return { ...jour, envI: 0.44, hemi: ["#FFF0D8", "#A88E6E", 0.86], soleil: { dir: [0.45, 0.85, 0.62], c: "#FFEACB", i: 1.35, ombre: 0.55, zone: 12 }, appoint: ["#FFF2E4", 0.36], lampes: [chaud([-5.2, 1.2, -0.4], 5, 7, "#FF9A50")] };
      default: { // la petite chambre
        const h = heure(d, T, s), pos: V3 = s === "VAR-27" ? [1.0, 1.95, 0.55] : [0.95, 1.95, 0.55]; const N: Eclairage = { ...SOIR, hemi: ["#A8A4D0", "#4E3E44", s === "VAR-33" ? 0.5 : 0.66], appoint: ["#FFE2C8", s === "VAR-33" ? 0.16 : 0.4], lampes: [chaud(pos, 5.5, 8), chaud([0.1, 2.9, 1.0], s === "VAR-33" ? 1.6 : 3.4, 8, "#FFCB90"), { p: [-0.6, 3.0, -2.1], c: "#8EA4F6", i: 3.6, dd: 6 }] };
        if (s === "VAR-34") return { ...N, hemi: [h > 0.5 ? "#D0C8D8" : "#A8A4D0", "#54464A", 0.6 + 0.2 * h], soleil: { ...SOIR.soleil, c: "#F2E2CC", i: 0.5 + 0.7 * h }, appoint: ["#FFE2C8", 0.32], lampes: [chaud([MANSARDE.fenetre[0] - 1.0 + 0.5 * Math.min(4, (T - a) * 3.2), 2.9, -1.7], 2.2, 6), { p: [-0.6, 3.2, -2.0], c: h > 0.5 ? "#E8F0FF" : "#8EA4F6", i: 3 + 3 * h, dd: 7 }] };
        if (h < 0.5) return N;
        return { ...jour, envI: 0.44, hemi: ["#FFEEDC", "#8E7A6E", 0.82], soleil: { dir: [-0.35, 0.75, 0.7], c: "#FFE2BC", i: 1.35, ombre: 0.55, zone: 9 }, appoint: ["#FFF0E2", 0.4], lampes: [{ p: [-0.5, 3.0, -1.9], c: "#FFF0DC", i: 6, dd: 8 }] };
      }
    }
  },
};
const k01b = (x: number): number => Math.min(1, Math.max(0, x));
export { BERCEAU, VOL, finLieu, PORTE };
