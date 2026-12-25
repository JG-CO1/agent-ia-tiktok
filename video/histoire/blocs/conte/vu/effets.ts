/** « Règle n°32 » (regle-vu) — ce qui bouge : les « vus » et leurs lampions, volets, panneau qui tourne, ceintures du bus, rue qui défile, pluie, neige, brouillon du père. PUR. */
import type { ListeO } from "../atelier/Scene";
import { alea, tr } from "../fleurs/poses";
import { bx, cy, fondre, gouttes, liste, neige, nuance, pluie, poussiere, pq, impacts, rai, vapeur } from "./outils";
import { teteDe } from "./acteurs";
import { E, H, H_BANC, PI, borne, clarte, f, fen, k01, lisse, mel, t, type Donnees, type V3 } from "./histoire";
import { CART, SIEGES, X_SIEGE, vus } from "./vus";
import { FEN, H_PAPA, PAN33 } from "./lieux";
import { NUIT2, S, barquette, cartable, gamelle, oeil } from "./objets";
import { texBouton, texBulle, texRegle, texRegle33 } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
/** Une miniature se reconnaît à son champ en « ,07 » (T est toujours arrondi à l'image entière). */
export const miniature = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
const N = undefined;

/** Ouverture des volets : 0 = fermés, 1 = grands ouverts. */
export const volets = (d: Donnees, T: number): number => { const e = E(d); if (T < e.ouvre - 0.01) return 0; const a = 1 - (1 - borne((T - e.ouvre) / 0.36)) ** 2; return H.seg(d, T) === "claque" ? a * (1 - lisse(borne((T - e.claque) / 0.24))) : a; };
const mv = liste();
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  if (ou === "fenetre") {
    const L = liste(), k = volets(d, T), w = FEN.l / 2, a = mel(0.02, 2.75, k);
    for (const s of [-1, 1]) {
      const M = tr(null, [s * w, 0, 0.22], [0, s * a, 0]), x = -s * w * 0.5;
      bx(L, [x, FEN.h / 2, 0], [w - 0.02, FEN.h - 0.04, 0.07], "#2F8F8A", "bois", N, M, N, "volet"); for (let i = 0; i < 13; i++) bx(L, [x, 0.24 + i * 0.215, 0.045], [w - 0.24, 0.13, 0.04], i % 2 ? "#37A49E" : "#3DB0AA", "bois", [0.35, 0, 0], M, N, false); for (const y of [0.1, 1.5, 2.93]) bx(L, [x, y, 0.05], [w - 0.06, 0.12, 0.05], "#277A76", "bois", N, M, N, false);
    }
    return L;
  }
  if (ou === "soir" && H.seg(d, T) === "demain") {
    const L = liste(), e = E(d), a = 0.12 + PI * lisse(borne((T - e.tournePan) / 0.55)) + (T > e.tournePan + 0.55 ? 0.13 * Math.exp(-(T - e.tournePan - 0.55) / 0.22) * Math.sin((T - e.tournePan - 0.55) * 14) : 0), M = tr(null, [PAN33[0], 0, PAN33[2]], [0, a, 0]);
    cy(L, [PAN33[0], 1.9, PAN33[2]], [0.13, 3.8, 0.13], "#6A6E76", "metal", N, null, N, "poteau"); bx(L, [0, 2.55, 0], [1.72, 2.2, 0.12], "#E8E4DA", "tole", N, M, N, false);
    pq(L, [0, 2.55, 0.066], [1.62, 2.1], texRegle(), { M, rug: 0.5 }); pq(L, [0, 2.55, -0.066], [1.62, 2.1], texRegle33(), { M, r: [0, PI, 0], rug: 0.5 });
    return L;
  }
  return mv;
}

/** La ville qui défile derrière les vitres du bus. */
function defile(L: ListeO, T: number): void {
  const C = ["#F6A57A", "#8FD0C4", "#FFD67A", "#F2A0B4", "#9CC4F2", "#F6E3B4"], v = 5.2;
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const l = 5.4, z = ((((i * l + T * v) % (9 * l)) + 9 * l) % (9 * l)) - 34, k = (i * (s > 0 ? 1 : 5)) % 6, h = 6 + 2 * alea(i + (s > 0 ? 0 : 20)); bx(L, [s * 9.5, h / 2 - 1, z], [4, h, 4.6], C[k], "platre", N, null, N, false); for (const y of [1.6, 4.0]) for (const w of [-1.2, 1.2]) bx(L, [s * 7.46, y, z + w], [0.06, 1.2, 0.9], "#4A6A8A", "lisse", N, null, N, false); S(L, [s * 5.6, 2.4, z + 2.5], [1.6, 1.9, 1.6], "#6AB04E", "herbe"); bx(L, [s * 5.6, 0.6, z + 2.5], [0.24, 2.4, 0.24], "#6A4A32", "bois", N, null, N, false); }
  bx(L, [0, -1.2, -10], [40, 0.1, 60], "#8A9098", "beton", N, null, N, false);
}

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), pl = H.seg(d, T), u = T - e.c(pl);
  const V = vus(d, T, { tete: (id, x) => teteDe(d, id, x), cam: cam.pos });
  for (const v of V) if (Math.hypot(v.p[0] - cam.pos[0], v.p[1] - cam.pos[1], v.p[2] - cam.pos[2]) > 1.15 * v.e) oeil(L, v, cam.pos);
  switch (ou) {
    case "cuisine": {
      poussiere(L, T, { c: [-0.6, 2.4, -1.0], s: [4, 3, 1.1] }, 26);
      if (pl === "cartable") { cartable(L, tr(null, [CART[0], CART[1], CART[2]], [0, -0.12, 0]), borne((T - e.cart + 0.12) / 0.2)); break; }
      // le lait goutte de la cuillère figée, tout au long de la scène
      const h: V3 = [0.09, 1.3, 0.76]; for (let i = 0; i < 9; i++) { const t0 = 0.0 + i * 0.42, w = T - t0; if (w < 0 || w > 0.3) continue; const y = h[1] - 0.03 - 7 * w * w; if (y > 1.24 - 0.2) S(L, [h[0], Math.max(1.04, y), h[2]], [0.055, 0.08, 0.055], "#FFFFFF", "lisse"); }
      for (let i = 0; i < 9; i++) { const t0 = 0.17 + i * 0.42, w = (T - t0) / 0.22; if (w > 0 && w < 1) for (let k = 0; k < 6; k++) S(L, [h[0] + 0.13 * w * Math.sin(k * 1.05), 1.06 + 0.16 * w * (1 - w) * 2, h[2] + 0.13 * w * Math.cos(k * 1.05)], [0.035, 0.035, 0.035], "#FFFFFF", "lisse"); }
      // « plop » : trois petits traits d'apparition autour de l'œil
      const k = T / 0.34; if (k < 1 && V[0]) for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, r = mel(0.45, 0.8, k); bx(L, [V[0].p[0] + Math.cos(a) * r, V[0].p[1] + Math.sin(a) * r, V[0].p[2]], [0.05, 0.16 * (1 - k), 0.05], "#FFFDF4", "lum", [0, 0, a - PI / 2], null, 1.1, false); }
      break;
    }
    case "ville": {
      if (pl === "reponds" || pl === "reste") { // la réponse s'envole : une petite bulle verte de papier
        const w = T - e.envoie; if (w > 0 && w < 1.6) { const k = lisse(borne(w / 0.2)), y = 1.75 + 1.9 * lisse(borne(w / 1.4)), x = -0.62 - 0.35 * Math.sin(w * 2.2), M = tr(null, [x, y, 1.02], [0, 0.1, 0.12 * Math.sin(w * 6)], 0.9 * k); bx(L, [0, 0, 0], [0.5, 0.32, 0.12], "#58B96A", "papier", N, M, N, false); bx(L, [-0.14, -0.19, 0], [0.14, 0.14, 0.11], "#58B96A", "papier", [0, 0, 0.785], M, N, false); for (let i = 0; i < 2; i++) bx(L, [-0.03 * i, 0.05 - 0.1 * i, 0.065], [0.34 - 0.08 * i, 0.035, 0.012], "#FFFFFF", "mat", N, M, N, false); }
        const q = T - e.plop; if (q > 0 && q < 0.4) { const m = teteDe(d, "monsieur", T)!; for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 0.25 + 1.1 * q; S(L, [m[0] - 0.42 + Math.cos(a) * r, 1.4 + Math.sin(a) * r * 0.7, 0.85], [0.07 * (1 - q / 0.4), 0.07 * (1 - q / 0.4), 0.07], "#FFFDF4", "mat"); } }
      }
      if (pl === "nait") { const q = T - e.sort; if (q > 0 && q < 0.4) for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 0.25 + 1.3 * q; S(L, [6.7 + Math.cos(a) * r, 1.8 + Math.sin(a) * r, 0.7], [0.08 * (1 - q / 0.4), 0.08 * (1 - q / 0.4), 0.08], "#FFFDF4", "mat"); } }
      if (pl === "cligne") { const w = T - e.souffle, h = teteDe(d, "samir", T)!; if (w > 0.05 && w < 0.75) for (let i = 0; i < 7; i++) { const k = borne((w - 0.05 - i * 0.05) / 0.4); if (k > 0 && k < 1) S(L, [h[0] + 0.5 + 0.75 * k, h[1] - 0.12 + 0.1 * Math.sin(i * 2) * k, h[2] + 0.3 + 0.12 * k], [0.16 * (0.4 + k) * (1 - k), 0.13 * (0.4 + k) * (1 - k), 0.13], "#FFFFFF", "neige"); } }
      if (pl === "vedette") { // ils se bousculent comme des photographes : deux éclairs doux par seconde, au plus
        for (let i = 0; i < 6; i++) { const t0 = e.col + 0.12 + i * 0.55, w = (T - t0) / 0.3; if (w > 0 && w < 1) { const v = V[(i * 5 + 1) % V.length]; if (v) S(L, [v.p[0] + 0.1, v.p[1] + 0.55, v.p[2]], [0.34 * Math.sin(PI * w), 0.34 * Math.sin(PI * w), 0.34], "#FFF4D0", "lum", null, 1.2); } }
      }
      // des pigeons sur le câble, une feuille de journal
      for (let i = 0; i < 5; i++) { const x = -7 + i * 4.3, y = 5.9; S(L, [x, y, 1.9], [0.3, 0.22, 0.2], "#8A94A8", "mat"); S(L, [x + 0.14, y + 0.14 + 0.03 * Math.abs(Math.sin(T * 3 + i)), 1.9], [0.14, 0.14, 0.14], "#5E6A86", "mat"); }
      break;
    }
    case "bain": { vapeur(L, [0.9, 2.2, -0.6], T, cam.pos, { n: 4, h: 1.6, r: 0.8, force: 0.22 }); gouttes(L, T, e.c("douche") - 0.3, [1.5, 2.9, -1.2], { n: 10, v: 1, c: "#BFE6F8", e: 0.06, duree: 1.4 }); break; }
    case "bus": { defile(L, T); let i = 0; for (const z of SIEGES) for (const s of [-1, 1]) { const v = V[i++]; if (!v) continue; const M = tr(null, v.p, [0, v.ry, 0], v.e, "YXZ"); cy(L, [0, -0.205, 0], [0.605, 0.075, 0.605], "#2A2E3C", "tissu", N, M, N, false); bx(L, [0.02, -0.205, 0.3], [0.15, 0.11, 0.05], "#F0402E", "lisse", N, M, N, false); bx(L, [s * X_SIEGE - s * 0.44, v.p[1] - 0.16, z - 0.12], [0.05, 0.05, 0.4], "#2A2E3C", "tissu", N, null, N, false); } rai(L, [2.1, 3.0, -0.6], [-0.6, 0.2, 0.8], 0.8, cam.pos, 0.1); break; }
    case "chantier": case "pupille": {
      if (pl === "deux") { pluie(L, T, { c: [0, 3, -1.4], s: [6, 7, 2.6] }, 150, "#D8E8FF"); pluie(L, T, { c: [0, 1.6, 0.72], s: [1.9, 2.6, 0.7] }, 26, "#D8E8FF"); impacts(L, T, { c: [0, 0.03, 0.2], s: [2.2, 1, 1.1] }, 14); for (let i = 0; i < 8; i++) { const w = (T * 2.1 + i * 0.37) % 1; S(L, [-0.5 + 0.14 * i, 2.52 - 0.0 - 0.9 * w * w, 0.62], [0.03, 0.06, 0.03], "#D8E8FF", "lisse"); } }
      if (pl === "quarante") { neige(L, T, { c: [0, 3, -1.4], s: [6, 7, 2.6] }, 120, 1.0); neige(L, T, { c: [0, 1.6, 0.72], s: [1.9, 2.6, 0.7] }, 20, 1.0); for (let i = 0; i < 5; i++) S(L, [-2.4 + i * 1.2, 0.03, -1.0 - 0.3 * (i % 2)], [1.8, 0.24, 1.5], "#F4F8FF", "neige"); }
      if (pl === "un" || pl === "ilDit") poussiere(L, T, { c: [0, 2, -1.3], s: [4, 3.4, 1.4] }, 24);
      if (pl === "ilDit") {
        gamelle(L, tr(null, [-0.72, H_PAPA, 0.12]), true);
        // le brouillon : « JE T'… », effacé lettre à lettre, puis « T'AS MANGÉ ? »
        const a = e.c("ilDit"), b = t(d, 10, 15), m = b - a, x = "JE T'…", y = "T'AS MANGÉ ?", n1 = Math.round(x.length * borne((T - a) / (0.3 * m))), n2 = Math.round(x.length * (1 - borne((T - a - 0.52 * m) / (0.26 * m)))), n3 = Math.round(y.length * borne((T - a - 0.82 * m) / Math.max(0.2, f(d, 10, 16) - a - 0.82 * m))), txt = n3 > 0 ? y.slice(0, n3) : x.slice(0, Math.min(n1, n2)), k = lisse(borne(u / 0.2));
        pq(L, [0.42, 3.42 + 0.02 * Math.sin(T * 2), 0.35], [2.35 * k, 1.1 * k], texBulle(txt, Math.floor((T - a) * 2) % 2 === 0), { alpha: true, brut: 0.95 });
      }
      break;
    }
    case "soir": {
      const s = teteDe(d, "samir", T);
      if (pl === "abonne") { // le bouton, tenu à bout de pattes par deux petits yeux qui flottent
        const k = lisse(borne((u + 0.12) / 0.28)), p = borne((T - e.pousse) / 0.12) * (1 - borne((T - e.pousse - 0.18) / 0.2)), y = 2.0 + 0.04 * Math.sin(T * 3), x = 0.86, z = 1.75;
        bx(L, [x, y, z - 0.06 * p], [1.62 * k, 0.5 * k, 0.16], "#B8261E", "lisse", N, null, N, false); pq(L, [x, y, z + 0.085 - 0.06 * p], [1.6 * k, 0.47 * k], texBouton(), { alpha: true, brut: 0.9 });
        [-1, 1].forEach((q, i) => { const v: V3 = [x + q * 0.62, y - 0.62 + 0.02 * Math.sin(T * 5 + i), z - 0.12]; oeil(L, { i: 130 + i, p: v, ry: -q * 0.2 + 0, rx: -0.28, e: 0.6, ferme: 0, pose: 1, iris: ["#3F7FB8", "#5A7A3A"][i], lettres: undefined }); for (const w of [-1, 1]) cy(L, [v[0] + w * 0.16, y - 0.34, z - 0.02], [0.05, 0.26, 0.05], NUIT2, "tissu", N, null, N, false); });
      }
      if (pl === "question") { barquette(L, [0.1, H_BANC, 0.2]); gamelle(L, tr(null, [1.36, H_BANC, 0.04]), false); }
      if (pl === "aussi" || pl === "question") void 0;
      void s; void NUIT2; void nuance; void fen; void k01; void clarte; void fondre;
      break;
    }
    case "calendrier": poussiere(L, T, { c: [0, 5, 1], s: [6, 8, 2] }, 24); break;
  }
  return L;
}
