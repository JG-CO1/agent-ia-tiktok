/**
 * Lieu « munich » — l'ouverture à froid et le chapitre 1 (0 → 111,5 s) : la course derrière un rayon de lumière, le petit qui ne parle pas, la boussole,
 * le violon, l'école, l'atelier de l'oncle, les livres, le train sans lui, l'Italie. Un décor par `ou` (table `OU` de coupe.ts). PUR.
 */
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { liste, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage, type Lampe } from "../../../atelier/Scene";
import { chaise, eclats, poussiere, repere, vapeur } from "../../../atelier/decors";
import { RAYON, boussole, lampeRayon, rayon } from "../../commun";
import { H, K, OU, deb, type Decor, type Seg } from "./coupe";
import { espaceMobile, paravent, repli, saut, teteRayon } from "./decor-espace";
import { ATELIER, atelier, ardoise, bulletin, classe, gare, italie, legende, linge, machines, oiseaux, pupitres, ulm, valise, wagon, xBois, CLASSE, GARE } from "./decor-monde";
import { CABINET, CHAMBRE, COUSSIN, REPAS, VIDE, berceau, berceauBois, cabinet, chambre, couverts, coussin, lignesChamp, musique, paquet, pendule, porteVide, repas, salon, surTabouret, toupie, vide } from "./decor-maison";
import { CHAISE_PAPA, COMPAS_FIN, COMPAS_PAPA, TOUPIE, acteurs, avanceReve, boucle, chuteLegende, coupures, eclatLegende, lancers, livreVol, posePaquet, teteDe, tourBoite, vol, xTrain } from "./jeu";
import { B, C, PI, bougie, fen01, k01, lampePetrole, livreFerme, livreOuvert, mainDe, mel, mel3, nuages, pq, pt, sp, tr, type V3 } from "./outils";
import { texLivre, texPageScience } from "./toile";

const b01 = (x: number): number => Math.min(1, Math.max(0, x));
/** Part de magie (les lignes du champ) dans la chambre. */
export const champ = (d: Donnees, T: number): number => { const s = H.seg(d, T), k = K(d); return s === "MUN-25" ? k01(T, k.truc - 0.05, k.pousse + 0.25) : s === "MUN-26" ? 1 - 0.75 * k01(T, k.lacher + 0.1, k.retiens) : 0; };
/** Régime des machines : phase cumulée (elles ralentissent quand les lampes lâchent). */
const phase = (d: Donnees, T: number, s: Seg): number => { if (s !== "MUN-40") return T * 7; const [c0, , , , c4] = coupures(d), u = b01((T - c0) / (c4 + 0.4 - c0)); return 7 * (Math.min(T, c0) + (c4 + 0.4 - c0) * (u - (u * u) / 2)); };
const allume = (d: Donnees, T: number, s: Seg) => (i: number): number => { if (s !== "MUN-40") return 1; const t = coupures(d)[[0, 1, 4, 2, 3][i]], v = T > t - 0.22 && T < t ? 0.55 + 0.45 * Math.sin(T * 60) : 1; return T >= t ? 0 : v; };
/** Livre fermé avec son titre sur le dos (vers la caméra). */
const livreTitre = (L: ListeO, p: V3, ry: number, i: number): void => { const N = [["SCIENCE", "#7E2E2A"], ["ÉTOILES", "#2E4A7E"], ["LUMIÈRE", "#5E3E6E"]][i], M = tr(null, p, [0, ry, 0]); livreFerme(L, M, [0.94, 0.19, 0.66], N[1]); pq(L, [0, 0.095, 0.336], [0.9, 0.17], texLivre(N[0], N[1]), { M, rug: 0.8 }); B(L, [0, 0.095, 0.328], [0.94, 0.19, 0.014], N[1], "cuir", undefined, M); };

export const LIEU: LieuAtelier = {
  id: "munich",
  ou: (d, T) => OU[H.seg(d, T)],
  acteurs,
  fixe: (ou) => {
    const L = liste(), F: Record<Decor, (L: ListeO) => void> = {
      espace: () => undefined, salon, ulm, berceau: (q) => { berceau(q); chaise(q, repere([2.15, 0, 0.1], -0.85), 0.5, "#7A4E30"); }, cabinet, chambre: (q) => { chambre(q); chaise(q, repere(CHAISE_PAPA[0], CHAISE_PAPA[1]), 0.52, "#7A4E30"); }, musique, classe, atelier,
      repas, gare, vide: (q) => { vide(q); chaise(q, repere([VIDE.table[0], 0, VIDE.table[2] - 0.8]), 0.5, "#6A4A34"); }, italie,
    };
    F[ou as Decor]?.(L); return L;
  },
  mobile: (d, T, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d), a = deb(d, s);
    switch (ou as Decor) {
      case "espace": espaceMobile(L, d, T, s); break;
      case "salon": {
        pendule(L, [1.05, 2.95, -2.95], T); lampePetrole(L, [2.55, 1.21, -2.75], 1, T, 1.0);
        if (s === "MUN-08") paravent(L, T, k01(T, repli(d) - 0.12, repli(d) + 0.42));
        if (s === "MUN-08" || s === "MUN-09" || s === "MUN-10") coussin(L, [0, 0, 0.6]); else if (s === "MUN-14") coussin(L, [0, 0, 0.75]); else { coussin(L, [-0.85, 0, 0.8]); toupie(L, TOUPIE, T, 0.95); }
        break;
      }
      case "ulm": nuages(L, T, 26, -70, 7, 130, 2); oiseaux(L, T, [1, 13, -9], 9); break;
      case "berceau": berceauBois(L, 0.045 * Math.sin(T * 2.4)); bougie(L, [-3.3, 1.28, -2.3], 0.34, 1, T, 1, { r: 0.14 }); break;
      case "cabinet": pendule(L, [1.05, 2.95, -2.8], T, 10.4); break;
      case "chambre": {
        lampePetrole(L, [0.85, 1.16, -2.75], 1 - 0.9 * champ(d, T), T, 1.0); const e = CHAMBRE.boussole, N = CHAMBRE.nord;
        if (s === "MUN-19") { const p = posePaquet(d, T); paquet(L, p, 0.3, 0.95); }
        else if (s === "MUN-20") { const u = k01(T, a + 0.12, a + 0.62), tremble = 0.5 * Math.exp(-Math.max(0, T - a - 0.4) / 0.7) * Math.sin(T * 13); boussole(L, tr(null, [COMPAS_PAPA[0], COMPAS_PAPA[1], COMPAS_PAPA[2]], [0.16, 0.05 * Math.sin(T * 2), 0]), N + tremble, e, u); }
        else if (s === "MUN-26" || s === "MUN-25" || s === "MUN-24" || s === "MUN-21" || s === "MUN-22" || s === "MUN-23") {
          const r = tourBoite(d, T), D = (t0: number, A: number, tau: number, f: number) => (T < t0 ? 0 : A * Math.exp(-(T - t0) / tau) * Math.sin((T - t0) * f)), tr0 = s === "MUN-21" ? D(k.bouge - 0.18, 1.35, 0.75, 6.4) : s === "MUN-22" ? 0.75 * Math.sin((T - a) * 5.2) * Math.exp(-(T - a) / 1.6) : s === "MUN-23" ? D(k.tournes, -0.75, 0.45, 8.5) : 0.05 * Math.sin(T * 3.1);
          boussole(L, tr(null, surTabouret(), [0, r, 0]), N + r + tr0, e, 1);
        } else { // MUN-27 : tendue vers nous
          const u = k01(T, a, k.retiens + 0.45), p = mel3([0, 0.95, 1.52], [0, 1.02, 1.7], u); boussole(L, tr(null, p, [0.95, 0, 0]), 0.35 + 0.9 * Math.exp(-(T - a) / 0.6) * Math.cos((T - a) * 7), e, 1);
        }
        break;
      }
      case "musique": pendule(L, [-2.75, 2.95, -2.95], T, 6.2); bougie(L, [-3.9, 1.28, -2.6], 0.36, 1, T, 2, { r: 0.15 }); bougie(L, [-3.35, 1.28, -2.65], 0.28, 1, T, 5, { r: 0.13 }); break;
      case "classe": {
        const plein = s === "MUN-30" || s === "MUN-33" || s === "MUN-34"; if (plein) pupitres(L);
        if (s === "MUN-31" || s === "MUN-32") { const q = chuteLegende(d, T); if (!q.morte) legende(L, q.pen, q.y, q.bascule); if (s === "MUN-32") bulletin(L, k01(T, k.fort - 0.2, k.fort + 0.35), k01(T, k.maths2 - 0.1, k.maths2 + 0.35)); } else legende(L, 0, 0, 0);
        ardoise(L, s === "MUN-32" ? 22.5 + Math.round(6 * k01(T, k.fort + 0.02, k.maths2 - 0.15)) / 4 : s === "MUN-31" ? 22.5 : 16);
        if (s === "MUN-34") { const u = 0.35 * Math.sin((T - a) * 4) * Math.exp(-(T - a) / 1.2); boussole(L, tr(null, [0.08, CLASSE.h + 0.1, 1.6], [0.12, 0.3, 0]), 0.6 + u, 0.62, 1); }
        break;
      }
      case "atelier": machines(L, phase(d, T, s), allume(d, T, s), T); if (s === "MUN-36") lancers(d).forEach(([t0, t1], i) => { const p = vol(d, T, i); if (!p || T < t0) return; const h = T > t1 ? teteMain(d, T, i) : p, w = (Math.min(T, t1) - t0) * 11; xBois(L, tr(null, [h[0], h[1], h[2]], [0, 0.3, 0.2 + w]), 0.85, i ? "#D8604A" : "#E0A84A"); }); break;
      case "repas": {
        const seul = s === "MUN-39"; for (const x of seul ? [0.35] : s === "MUN-38" ? [-1.35, 0.35] : [-1.35, 0.2, 1.75]) chaise(L, repere([x, 0, REPAS.z - 1.02]), REPAS.assise, "#7A4E30");
        if (s === "MUN-37") couverts(L, [[-1.35, 0, REPAS.z - 0.12], [0.2, 0, REPAS.z - 0.12], [1.75, 0, REPAS.z - 0.12]], [0.95, REPAS.h, REPAS.z + 0.1]); if (s === "MUN-38") { couverts(L, [[-1.35, 0, REPAS.z - 0.05]], [1.35, REPAS.h, REPAS.z]); [0, 1, 2].forEach((i) => { const t0 = [k.ramene, k.livres, k.science][i] - 0.36; if (T >= t0) livreTitre(L, livreVol(d, T, i), 0.1 * (i % 2 ? -1 : 1), i); }); }
        if (seul) { const M = tr(null, [0.35, REPAS.h + 0.1, REPAS.z + 0.02], [-PI / 2 + 0.32, 0, 0]); livreOuvert(L, M, 1.05, "#5E3E6E", 0.16); for (const g of [-1, 1]) pq(L, [g * 0.246, 0, 0.034], [0.45, 0.62], texPageScience(g > 0 ? 1 : 0), { M: tr(M, [0, 0, 0], [0, -g * 0.16, 0]), rug: 0.95 }); [0, 1].forEach((i) => livreTitre(L, [1.35, REPAS.h + 0.02 + 0.2 * i, REPAS.z + 0.05], 0.12 * (i ? -1 : 1), i)); bougie(L, [-0.75, REPAS.h + 0.02, REPAS.z - 0.05], 0.44, 1, T, 3, { r: 0.16 }); }
        pendule(L, [2.75, 2.95, -2.95], T, 7.1); break;
      }
      case "gare": { const X = xTrain(d, T, s); for (const i of [-1, 0, 1]) wagon(L, repere([X + i * 12.1, 0, GARE.bord - 0.17]), i ? "#3A4E6E" : "#2E5A4A"); nuages(L, T, 19, -58, 6, 110, 4); if (s === "MUN-42") { const u = k01(T, a + 0.9, a + 1.4); if (u > 0.01) valise(L, tr(null, [1.18, 0, -0.2], [0, 0.2, 0], [0.6, 0.75, 0.42])); } break; }
      case "vide": {
        porteVide(L, s === "MUN-44" ? 1 : 0.12); if (s === "MUN-43") { livreFerme(L, tr(null, [VIDE.table[0] + 0.52, VIDE.h, VIDE.table[2] + 0.05], [0, 0.3, 0]), [0.6, 0.15, 0.8], "#2E4A7E"); bougie(L, [VIDE.table[0] - 0.66, VIDE.h, VIDE.table[2] - 0.05], 0.3, 1, T, 6, { r: 0.13 }); valise(L, tr(null, [1.15, 0, -1.3], [0, -0.25, 0], [0.72, 0.8, 0.6])); }
        else { B(L, [0, 2.3, 4.2], [9.4, 4.7, 0.12], "#8E8878", "platre"); B(L, [0, 0.55, 4.12], [9.4, 1.1, 0.1], "#6A5648", "bois"); livreFerme(L, tr(null, [VIDE.table[0] + 0.52, VIDE.h, VIDE.table[2] + 0.05], [0, 0.3, 0]), [0.6, 0.15, 0.8], "#2E4A7E"); } break;
      }
      case "italie": nuages(L, T, 17, -62, 6, 120, 7); linge(L, T, [-9.2, 4.3, -1.6], [-5.6, 4.2, -0.4]); linge(L, T + 2, [5.4, 4.2, -0.6], [9.6, 4.4, -1.8]); if (s === "MUN-46") boussole(L, tr(null, COMPAS_FIN, [0.62, 0, 0]), 0.5 + 0.5 * Math.sin((T - a) * 3.1) * Math.exp(-(T - a) / 2.2) + 0.1 * Math.sin(T * 2.2), 0.62, 1); break;
      default:
    }
    return L;
  },
  effets: (d, T, cam, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d), a = deb(d, s), c = cam.pos;
    switch (ou as Decor) {
      case "salon": poussiere(L, T, { c: [-2.6, 2.6, 0.6], s: [5, 3, 3] }, 34, "#FFF0D0", 0.9);
        if (s === "MUN-14") for (const [i, x, y, z] of [[0, -1.6, 0.95, 0.35], [1, 1.6, 0.92, 0.4], [2, -0.82, 0.98, -0.85], [3, 0.86, 0.9, -0.8]] as const) for (let j = 0; j < 5; j++) { const u = ((T - a) * 1.5 + j / 5 + i * 0.13) % 1, g = i * 7 + j, e = 0.13 * fen01(u) + 0.01, dir = Math.sign(x) * (0.25 + 0.5 * ((g * 37) % 10) / 10); B(L, [x + dir * u * 0.9, y + 1.15 * u, z + 0.25 + 0.5 * u], [e, e, e], ["#F2C040", "#E8604A", "#4E9AD8", "#5EB86A"][(i + j) % 4], "lisse", [T * 5 + g, T * 4, g]); }
        break;
      case "ulm": for (const [x, y, z] of [[-10.1, 11.4, -10.4], [1.2, 11.8, -10.4], [7.0, 12.4, -11], [-21.5, 12, -10.4]]) vapeur(L, [x, y, z], T, c, { n: 5, h: 3.4, r: 1.5, force: 0.3, vite: 0.22 }); break;
      case "berceau": case "cabinet": poussiere(L, T, { c: [-1.6, 2.6, -1], s: [5, 3, 3] }, 24, "#FFF0D8", 0.8); break;
      case "chambre": { const q = champ(d, T); if (q < 0.5) poussiere(L, T, { c: [1.6, 2.6, -1.4], s: [4, 3, 3] }, 20, "#FFDCA8", 0.8); const A = acteurs(d, T).find((x) => x.id === "albert"); if (q > 0.01 && A) { const h = teteDe(A); lignesChamp(L, T, q, [h[0], h[1] + 0.05, h[2]]); const S = surTabouret(); for (let i = 0; i < 14; i++) { const u = (T * 0.6 + i / 14) % 1, w = i * 2.4; sp(L, [S[0] + Math.cos(w) * 0.5 * u, S[1] + 0.12 + 0.6 * u, S[2] + Math.sin(w) * 0.5 * u], [0.05 * (1 - u), 0.05 * (1 - u), 0.05 * (1 - u)], RAYON, "lum", undefined, null, 1.5 * q); } } break; }
      case "musique": poussiere(L, T, { c: [0, 2.6, -1], s: [7, 3, 3] }, 20, "#FFDCA8", 0.8);
        if (s === "MUN-29") { const q = k01(T, a + 0.1, k.mozart), n: V3[] = Array.from({ length: 9 }, (_, i) => { const u = i / 8, w = u * 5.4 - 0.7 + 0.25 * Math.sin(T * 1.4), r = 0.42 + 1.1 * u; return [0.1 + Math.sin(w) * r, 1.05 + 1.9 * u + 0.08 * Math.sin(T * 3 + i), 0.62 + Math.cos(w) * r * 0.62 - 0.55 * u] as V3; }); rayon(L, T, n[0], n[8], q, { ep: 0.035, n: 44, courbe: n.slice(1, 8) }); }
        if (s === "MUN-28") for (let i = 0; i < 7; i++) { const u = ((T - a) * 1.7 + i / 7) % 1; if (T < k.violon - 0.4) break; const e = 0.34 * fen01(u), w = i * 1.9; B(L, [0.35 + 0.95 * u * Math.cos(w), 1.35 + 0.75 * u, 0.9 + 0.5 * u * Math.sin(w)], [e * 0.16, e, 0.03], i % 2 ? "#E8604A" : "#F2B040", "lisse", [0, 0, 0.7 * (i % 2 ? 1 : -1) + 0.6 * Math.sin(T * 14 + i)]); }
        break;
      case "classe": poussiere(L, T, { c: [-3.4, 2.8, 0.4], s: [5, 3, 6] }, 30, "#FFF0D0", 0.8); if (s === "MUN-32") eclats(L, T, eclatLegende(d), [CLASSE.legende[0], 0.7, CLASSE.legende[2] + 0.35], { n: 26, v: 3.0, dir: [0.1, 0.9, 0.7], c: ["#B8893A", "#6A4A26", "#EADCB8", "#C62828"], k: "bois", e: 0.2, sol: 0, g: 11 }); break;
      case "atelier": poussiere(L, T, { c: [0, 2.8, 0], s: [9, 3, 4] }, 30, "#FFE0B0", 0.8); if (s !== "MUN-40") for (const p of [ATELIER.a, ATELIER.b]) for (let i = 0; i < 6; i++) { const u = (T * 2.6 + i / 6) % 1, w = i * 2.3; sp(L, [p[0] + 0.2 * Math.cos(w) * u, 1.15 + 0.3 * u - 0.6 * u * u + 0.1 * Math.sin(w), p[2] + 0.86 + 0.5 * u], [0.05 * (1 - u), 0.05 * (1 - u), 0.05 * (1 - u)], "#BFE2FF", "lum", undefined, null, 1.6); } break;
      case "repas": {
        if (s === "MUN-37") for (const [x, y, z, f] of [[0.95, REPAS.h + 0.45, REPAS.z + 0.1, 0.34], [-1.35, REPAS.h + 0.1, REPAS.z - 0.12, 0.2], [0.2, REPAS.h + 0.1, REPAS.z - 0.12, 0.2], [1.75, REPAS.h + 0.1, REPAS.z - 0.12, 0.2]]) vapeur(L, [x, y, z], T + x, c, { n: 5, h: f > 0.3 ? 1.5 : 0.8, r: f > 0.3 ? 0.55 : 0.3, force: f, vite: 0.35 });
        if (s === "MUN-38") vapeur(L, [1.35, REPAS.h + 0.45, REPAS.z], T, c, { n: 5, h: 1.4, r: 0.5, force: 0.3, vite: 0.35 });
        if (s === "MUN-39") { const u = avanceReve(d, T), P = Array.from({ length: 15 }, (_, i) => boucle(d, T, i / 14)); if (u > 0.02) rayon(L, T, P[0], P[14], u, { ep: 0.042, n: 60, courbe: P.slice(1, 14) }); poussiere(L, T, { c: [0.3, 2.4, -0.4], s: [4, 2.6, 2] }, 26, "#FFE9A8", 1.0); } break;
      }
      case "gare": { const f = s === "MUN-41" ? 0.4 : 0.42 * (1 - 0.75 * k01(T, a + 0.8, a + 2.6)); for (let i = 0; i < 5; i++) vapeur(L, [-7 + i * 3.6, -0.5, -1.6], T + i * 0.7, c, { n: 5, h: 2.4, r: 1.3, force: f, vite: 0.3 }); break; }
      case "vide": poussiere(L, T, { c: [-1.8, 2.5, -1], s: [4, 3, 3] }, 26, "#E8EEF8", 0.8); break;
      case "italie": poussiere(L, T, { c: [0, 2.6, 1], s: [9, 3.4, 5] }, 30, "#FFF2C8", 0.9); break;
      default:
    }
    return L;
  },
  lumiere: (d, T, ou): Eclairage => {
    const s = H.seg(d, T), k = K(d), a = deb(d, s), v = 1 + 0.05 * Math.sin(T * 8.3) + 0.03 * Math.sin(T * 13.1), chaud = (p: V3, i: number, dd = 9, c = "#FFB868"): Lampe => ({ p, c, i: i * v, dd });
    const nuit = ECLAIRAGES.interieurNuit, jour = ECLAIRAGES.interieur, SOIR: Eclairage = { ...nuit, envI: 0.4, hemi: ["#C8A890", "#5E4440", 0.74], soleil: { dir: [-0.3, 0.9, 0.7], c: "#E8C8A8", i: 0.66, ombre: 0.55, zone: 9 }, appoint: ["#FFE2C8", 0.44] };
    const JOUR: Eclairage = { ...jour, envI: 0.44, hemi: ["#FFF0D8", "#A08A6E", 0.86], soleil: { dir: [-0.62, 0.8, 0.62], c: "#FFE8C4", i: 1.5, ombre: 0.58, zone: 10 }, appoint: ["#FFF2E4", 0.38] };
    switch (ou as Decor) {
      case "espace": { const h = teteRayon(d, T); return { ...ECLAIRAGES.nuit, ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#03061A", mil: "#070F34", hor: "#10205A", nuages: 0, nuit: 1, halo: 0, disque: 0 }, envI: 0.42, hemi: ["#8FA8F0", "#3A5AA8", 0.72], soleil: { dir: [0.55, 0.62, 0.66], c: "#E4ECFF", i: 1.5, ombre: 0.45, zone: 12 }, appoint: ["#FFE8C8", 0.42], lampes: [{ ...lampeRayon([h[0] + 0.55, h[1] + 0.1, h[2] + 0.45]), i: 3.4 }, { ...lampeRayon([-0.6, -0.55 + saut(d, T) * 0.4, 0.7]), i: 1.8, dd: 7 }] }; }
      case "salon": {
        const m = s === "MUN-08" ? k01(T, repli(d) - 0.15, repli(d) + 0.3) : 1; if (m < 0.999) return { ...JOUR, envI: mel(0.36, 0.44, m), hemi: [m > 0.5 ? "#FFF0D8" : "#9AB0F0", m > 0.5 ? "#A08A6E" : "#4A5A98", mel(0.6, 0.86, m)], soleil: { ...JOUR.soleil, c: m > 0.5 ? "#FFE8C4" : "#C8D8FF", i: mel(0.9, 1.5, m) }, lampes: [chaud([2.6, 2.2, -2.0], 4 * m, 8)] };
        return { ...JOUR, lampes: [chaud([2.5, 2.3, -2.0], 4, 8), chaud([4.2, 1.0, -1.5], 4, 6, "#FF9A50")] };
      }
      case "ulm": return { ...ECLAIRAGES.jour, ciel: { ...ECLAIRAGES.jour.ciel, zen: "#4E8ED0", mil: "#A0C8E8", hor: "#F4E2C4", nuages: 0.35 }, envI: 0.46, hemi: ["#D8E4F8", "#B8A48A", 0.86], soleil: { dir: [-0.55, 0.62, 0.6], c: "#FFE4B8", i: 2.0, ombre: 0.62, zone: 30 }, appoint: ["#FFF0DC", 0.1] };
      case "berceau": return { ...SOIR, hemi: ["#F0D0B0", "#7A5A4C", 0.82], soleil: { dir: [0.5, 0.75, 0.6], c: "#FFDDB0", i: 1.15, ombre: 0.55, zone: 9 }, lampes: [chaud([-3.0, 2.3, -1.7], 5, 8), chaud([1.9, 3.2, 1.6], 3.6, 9, "#FFCF98"), { p: [2.2, 2.9, -2.4], c: "#FFE0B0", i: 5, dd: 7 }] };
      case "cabinet": return { ...JOUR, hemi: ["#F2F4F0", "#94A09A", 0.92], soleil: { dir: [-0.6, 0.85, 0.6], c: "#FFF2DC", i: 1.45, ombre: 0.55, zone: 10 }, lampes: [{ p: [-2.9, 3.0, -1.9], c: "#E4F0FF", i: 6, dd: 8 }] };
      case "chambre": { const q = champ(d, T), N = 1 - q, S = surTabouret(); return { ...SOIR, envI: mel(0.4, 0.22, q), hemi: [q > 0.4 ? "#5E78C8" : "#E0B898", q > 0.4 ? "#2A3460" : "#5E4A50", mel(0.76, 0.42, q)], soleil: { dir: [0.45, 0.8, 0.6], c: q > 0.4 ? "#8EA4F0" : "#FFD0A0", i: mel(0.95, 0.34, q), ombre: 0.55, zone: 9 }, appoint: [q > 0.4 ? "#FFE6B0" : "#FFE4CC", s === "MUN-20" || s === "MUN-22" || s === "MUN-23" ? 0.34 : mel(0.46, 0.34, q)], lampes: [chaud([0.85, 2.3, -2.1], 6 * N, 9), chaud([2.0, 3.2, 1.2], 4.4 * N, 9, "#FFCF98"), { p: [2.5, 2.7, -2.4], c: q > 0.3 ? "#FFE9A8" : "#FFC890", i: 4 + 9 * q, dd: 9 }, { p: [S[0] + 0.15, S[1] + 0.85, S[2] + 0.55], c: "#FFE4A0", i: 2.4 * q, dd: 7 }, { p: [-2.4, 2.4, 0.9], c: "#FFE4A0", i: 4.5 * q, dd: 8 }] }; }
      case "musique": { const q = s === "MUN-29" ? k01(T, a + 0.1, k.mozart) : 0; return { ...SOIR, appoint: ["#FFE2C8", 0.44], lampes: [chaud([-3.4, 2.3, -1.7], 6, 9), chaud([1.6, 3.3, 1.8], 5, 9, "#FFCF98"), chaud([4.2, 1.0, -1.5], 4, 6, "#FF9A50"), { ...lampeRayon([0.7, 2.6, 0.4]), i: 4 * q, dd: 8 }] }; }
      case "classe": return { ...JOUR, hemi: ["#F4F0DC", "#8E8A70", 0.88], soleil: { dir: [-0.75, 0.78, 0.6], c: "#FFECC8", i: 1.5, ombre: 0.58, zone: 11 }, lampes: [{ p: [-4.8, 3.0, 1.6], c: "#E4F0FF", i: 7, dd: 9 }] };
      case "atelier": { const o = allume(d, T, s), n = ATELIER.ampoules.map((p, i) => ({ p: [p[0], p[1] - 0.45, p[2] + 0.35] as V3, k: o(i) })), m = n.reduce((x, y) => x + y.k, 0) / 5; return { ...SOIR, envI: mel(0.26, 0.4, m), hemi: [m > 0.35 ? "#E8B890" : "#7E92D0", m > 0.35 ? "#5E4A44" : "#363E60", mel(0.5, 0.76, m)], soleil: { dir: [-0.4, 0.85, 0.65], c: m > 0.35 ? "#FFD8A8" : "#A8BCFF", i: mel(0.5, 0.8, m), ombre: 0.55, zone: 10 }, appoint: [m > 0.35 ? "#FFE4C8" : "#CCD8FF", mel(0.36, 0.42, m)], lampes: n.map((q, i) => chaud(q.p, (i % 2 ? 4.6 : 6) * q.k, 9, "#FFC27A")) }; }
      case "repas": { const q = s === "MUN-39"; const u = q ? avanceReve(d, T) : 0, h = boucle(d, T, u); return q ? { ...SOIR, hemi: ["#9A9AD8", "#4A3E50", 0.56], soleil: { dir: [-0.3, 0.9, 0.7], c: "#C8C8F0", i: 0.5, ombre: 0.55, zone: 9 }, appoint: ["#FFE2C8", 0.34], lampes: [chaud([-0.75, 2.2, 0.2], 4, 7), chaud([2.2, 2.8, 0.8], 2.6, 8), { ...lampeRayon([h[0], h[1] + 0.2, h[2] + 0.7]), i: 3.4 * Math.min(1, u * 4), dd: 8 }] } : { ...SOIR, hemi: ["#F0C8A0", "#6A5048", 0.8], lampes: [chaud([0.3, 3.7, 0.9], 9, 10, "#FFC888"), chaud([-2.8, 2.8, 0.6], 4, 8), chaud([4.2, 1.0, -1.5], 4, 6, "#FF9A50")] }; }
      case "gare": return { ...ECLAIRAGES.soir, ciel: { ...ECLAIRAGES.soir.ciel, zen: "#5A6EA8", mil: "#C89AAA", hor: "#FFCB9A", nuages: 0.45 }, envI: 0.44, hemi: ["#D8CCE0", "#8A7478", 0.84], soleil: { dir: [-0.5, 0.55, 0.72], c: "#FFD0A0", i: 1.6, ombre: 0.55, zone: 16 }, appoint: ["#FFEAD8", s === "MUN-42" ? 0.3 : 0.4], lampes: [chaud([-4.3, 4.0, 3.9], 8, 9), chaud([1.6, 3.6, -3.0], 4, 6)] };
      case "vide": return { ...ECLAIRAGES.gris, envI: 0.42, hemi: ["#C8D2E6", "#6E6870", 0.8], soleil: { dir: [-0.55, 0.75, 0.55], c: "#DCE8FA", i: 1.15, ombre: 0.55, zone: 9 }, appoint: ["#F2ECEC", 0.42], lampes: s === "MUN-44" ? [chaud([2.4, 3.2, -4.6], 7, 8), { p: [-2.4, 2.8, -1.4], c: "#CFE0FA", i: 7, dd: 9 }] : [chaud([VIDE.table[0] - 0.6, 2.0, -0.2], 2.6, 6), { p: [-2.6, 2.8, -1.9], c: "#CFE0FA", i: 6, dd: 8 }] };
      default: return { ...ECLAIRAGES.jour, ciel: { ...ECLAIRAGES.jour.ciel, zen: "#2E86D8", mil: "#8ACCF0", hor: "#FFF0CC", nuages: 0.25 }, envI: 0.5, hemi: ["#E8F0FF", "#D8B088", 0.92], soleil: { dir: [-0.5, 0.8, 0.62], c: "#FFEBC0", i: 2.1, ombre: 0.62, zone: 14 }, appoint: ["#FFF4E4", 0.3] };
    }
  },
};
/** Main qui vient d'attraper la lettre i. */
function teteMain(d: Donnees, T: number, i: number): V3 { const A = acteurs(d, T).find((q) => q.id === "albert"); if (!A) return [0, 0, 0]; const p = pt(mainDe(A.sq, i ? "g" : "d"), [0, 0, 0]); return [p[0], p[1] + 0.16, p[2] + 0.06]; }
void C; void CABINET; void COUSSIN;
