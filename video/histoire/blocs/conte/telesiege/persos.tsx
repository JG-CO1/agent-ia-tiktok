/**
 * « La voix du télésiège n°9 » (telesiege) — les personnages, en boîtes et plaques (lots instanciés), visage en texture expressive (monde
 * « projection »). Apparence FIXE d'un plan à l'autre :
 * - LÉO (13 ans) : DOUDOUNE BLEU ÉLECTRIQUE matelassée, BONNET ROUGE à pompon, CACHE-COU GRIS, GANTS NOIRS, pantalon de ski noir,
 *   chaussures grises, SKIS JAUNES ;
 * - LÉO PETIT (7 ans, souvenir) : même bonnet rouge à pompon, doudoune bleu clair, moufles noires ;
 * - PAPA (~45 ans) : BLOUSON ORANGE de conducteur du 9 à BANDES RÉFLÉCHISSANTES, BONNET GRIS, BARBE brune ; aujourd'hui LUNETTES NOIRES
 *   et CANNE BLANCHE (S7–S9) ; dans le souvenir, sans lunettes ni canne ;
 * - les 2 MONITEURS : combinaison ROUGE à croix blanche (aucun logo), bonnet noir, masque de ski relevé ;
 * - la SKIEUSE de S1 (veste turquoise, casque blanc), les passagers et les skieurs (couleurs variées).
 * Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Fam, type Liste } from "./objets";
import { PI, pt, squelette, tr, type M4 } from "./poses";
import { texVisage } from "./toile";

export const C = {
  bleu: "#1F6BFF",
  bleuF: "#1650C8",
  bleuClair: "#4A92F0",
  rouge: "#D8262A",
  rougeF: "#A8181C",
  gris: "#8A8E94",
  noir: "#18181C",
  pantalon: "#1E1E26",
  chaussure: "#5A5E66",
  peauL: "#EEC4A0",
  orange: "#F0741C",
  orangeF: "#C85A10",
  reflet: "#DDE2E8",
  bonnetP: "#767A82",
  barbe: "#5A3A24",
  peauP: "#E2B08A",
  pantalonP: "#3A3E48",
  combi: "#C81E24",
  combiF: "#981418",
  jaune: "#F6C81A",
};
const PAL = [
  { haut: "#1AA8B0", bas: "#E8E8EE", casque: "#F2F2F4", peau: "#F0C8A8", ch: "#5A3A26" },
  { haut: "#7A3AA8", bas: "#2A2A34", casque: "#E8E8EE", peau: "#E8B890", ch: "#2A1E18" },
  { haut: "#E8A020", bas: "#3A3A44", casque: "#2A2A30", peau: "#C8946C", ch: "#1A1410" },
  { haut: "#2E8A4A", bas: "#2A2E3A", casque: "#D83A2A", peau: "#F2CCAA", ch: "#8A5A2A" },
  { haut: "#E85A8A", bas: "#F0F0F2", casque: "#F2F2F4", peau: "#EBC2A0", ch: "#C89A50" },
  { haut: "#3A5AC8", bas: "#1E1E26", casque: "#F0D020", peau: "#B98058", ch: "#1A1410" },
  { haut: "#F0D020", bas: "#3A3E8A", casque: "#3A3E8A", peau: "#F0C8A8", ch: "#8A5A2A" },
];

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, mains: string, o: { cuisse?: string; avant?: string; k?: Fam; large?: number; jambes?: number } = {}): void {
  const k = o.k ?? "mat";
  const w = o.large ?? 1;
  const wj = o.jambes ?? w;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.47 * wj, 0.475, 0.47 * wj], o.cuisse ?? bas, k, undefined, j);
    bx(L, [0, -0.1675, 0], [0.46 * wj, 0.335, 0.46 * wj], bas, k, undefined, g);
    bx(L, [0, -0.39, 0.06], [0.5, 0.2, 0.64], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.46 * w, 0.5, 0.46 * w], haut, k, undefined, b);
    bx(L, [0, -0.17, 0], [0.45 * w, 0.34, 0.45 * w], o.avant ?? haut, k, undefined, c);
    bx(L, [0, -0.435, 0], [0.4, 0.16, 0.4], mains, "mat", undefined, c);
  }
}
function tronc(L: Liste, sq: Sq, haut: string, bas: string, peau: string, o: { large?: number; k?: Fam } = {}) {
  const l = o.large ?? 0.96;
  bx(L, [0, 0.5, 0], [l, 1.0, 0.5], haut, o.k ?? "mat", undefined, sq.torse);
  bx(L, [0, -0.02, 0], [Math.max(l, 0.9) + 0.01, 0.12, 0.51], bas, "mat", undefined, sq.bassin);
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, sq.tete);
}
function bonnet(L: Liste, H: M4, c: string, f: string, pompon = false): void {
  bx(L, [0, 0.9, -0.02], [0.9, 0.22, 0.9], c, "mat", undefined, H);
  bx(L, [0, 1.06, -0.02], [0.72, 0.14, 0.72], c, "mat", undefined, H);
  bx(L, [0, 0.74, -0.02], [0.94, 0.16, 0.94], f, "mat", undefined, H);
  for (let i = -3; i <= 3; i++) bx(L, [i * 0.12, 0.9, 0.455], [0.035, 0.2, 0.02], f, "mat", undefined, H);
  if (pompon) bx(L, [0, 1.22, -0.02], [0.28, 0.24, 0.28], f === C.rougeF ? "#F2F2F2" : f, "mat", [0, 0.6, 0], H);
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
}
/** Matelassage d'une doudoune : bandes horizontales plus sombres. */
function matelasse(L: Liste, sq: Sq, f: string, l = 0.98): void {
  for (const y of [0.22, 0.46, 0.7]) bx(L, [0, y, 0], [l + 0.02, 0.05, 0.52], f, "mat", undefined, sq.torse);
  for (const b of [sq.brasG, sq.brasD]) bx(L, [0, -0.2, 0], [0.48, 0.05, 0.48], f, "mat", undefined, b);
}
/** Les skis (sous les chaussures) et les bâtons. */
function skis(L: Liste, sq: Sq, c: string): void {
  for (const g of [sq.genouG, sq.genouD]) {
    bx(L, [0, -0.5, 0.3], [0.18, 0.05, 2.2], c, "lisse", undefined, g);
    bx(L, [0, -0.47, 1.36], [0.18, 0.05, 0.2], c, "lisse", [-0.5, 0, 0], g);
    bx(L, [0, -0.47, 0.06], [0.2, 0.06, 0.4], "#2A2A30", "metal", undefined, g);
  }
}

/** Le personnage, dans la liste `L`. `visages` : faux pour les silhouettes lointaines. */
export function figure(L: Liste, a: Act, visages = true): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const visage = (o: Parameters<typeof texVisage>[0]) => {
    if (visages) pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, ouv: Math.round((a.ouv ?? 0) * 10) / 10 }), { M: H });
  };
  const lunettesNoires = () => {
    for (const s of [-1, 1]) bx(L, [s * 0.145, 0.415, 0.43], [0.25, 0.19, 0.05], "#0A0A0C", "lisse", undefined, H);
    bx(L, [0, 0.43, 0.43], [0.08, 0.04, 0.04], "#0A0A0C", "metal", undefined, H);
    for (const s of [-1, 1]) bx(L, [s * 0.41, 0.44, 0.2], [0.04, 0.04, 0.46], "#0A0A0C", "metal", undefined, H);
  };
  switch (a.role) {
    case "leo":
    case "petit": {
      const p = a.role === "petit";
      const haut = p ? C.bleuClair : C.bleu;
      membres(L, sq, haut, C.pantalon, C.chaussure, C.noir, { large: 1.06, jambes: 1.04 });
      tronc(L, sq, haut, C.pantalon, C.peauL, { large: 1.02, k: "mat" });
      matelasse(L, sq, p ? "#3478D0" : C.bleuF, 1.02);
      // fermeture éclair, col montant, cache-cou gris
      bx(L, [0, 0.5, 0.26], [0.06, 0.96, 0.02], "#C8CCD4", "metal", undefined, T);
      if (!p) bx(L, [0, 0.98, 0.02], [0.66, 0.2, 0.58], C.gris, "mat", undefined, T);
      else bx(L, [0, 0.98, 0.02], [0.66, 0.18, 0.56], haut, "mat", undefined, T);
      // cheveux châtains qui dépassent du bonnet
      bx(L, [0, 0.62, -0.42], [0.84, 0.3, 0.08], "#6A4026", "mat", undefined, H);
      bx(L, [0, 0.72, 0.4], [0.7, 0.08, 0.06], "#6A4026", "mat", undefined, H);
      bonnet(L, H, C.rouge, C.rougeF, true);
      visage({ peau: C.peauL, face: a.face, enfant: true, sourcil: "#4A2A18", levres: "#C86A6A" });
      break;
    }
    case "papa": {
      membres(L, sq, C.orange, C.pantalonP, "#2A2A2E", "#3A2A20", { large: 1.04 });
      tronc(L, sq, C.orange, C.pantalonP, C.peauP, { large: 1.02 });
      // bandes réfléchissantes (poitrine, bas du blouson, bras)
      for (const y of [0.3, 0.62]) bx(L, [0, y, 0], [1.04, 0.08, 0.53], C.reflet, "lisse", undefined, T);
      for (const b of [sq.brasG, sq.brasD]) bx(L, [0, -0.3, 0], [0.48, 0.07, 0.48], C.reflet, "lisse", undefined, b);
      bx(L, [0, 0.5, 0.262], [0.06, 0.98, 0.02], C.orangeF, "mat", undefined, T);
      bx(L, [0, 0.96, 0.02], [0.72, 0.18, 0.58], C.orangeF, "mat", undefined, T);
      // barbe
      bx(L, [0, 0.12, 0.24], [0.8, 0.32, 0.36], C.barbe, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.38, 0.3, 0.12], [0.08, 0.36, 0.44], C.barbe, "mat", undefined, H);
      bx(L, [0, 0.62, -0.42], [0.84, 0.3, 0.08], C.barbe, "mat", undefined, H);
      bonnet(L, H, C.bonnetP, "#5E626A", false);
      visage({ peau: C.peauP, face: a.face, sourcil: "#4A3020", moustache: C.barbe, rides: 0.35 });
      if (a.lunettes) lunettesNoires();
      break;
    }
    case "moniteur": {
      const peau = a.v ? "#B98058" : "#E8B890";
      membres(L, sq, C.combi, C.combi, "#2A2A2E", C.noir, { large: 1.02 });
      tronc(L, sq, C.combi, C.combi, peau, { large: 1.0 });
      // croix blanche (poitrine et dos)
      for (const z of [0.262, -0.262]) {
        bx(L, [0, 0.55, z], [0.14, 0.42, 0.02], "#F4F4F4", "mat", undefined, T);
        bx(L, [0, 0.55, z], [0.42, 0.14, 0.02], "#F4F4F4", "mat", undefined, T);
      }
      bx(L, [0, -0.02, 0], [1.02, 0.1, 0.53], C.combiF, "mat", undefined, sq.bassin);
      cheveuxCourts(L, H, a.v ? "#1A1410" : "#6A4A2A");
      bonnet(L, H, "#222226", "#111114", false);
      // masque de ski relevé sur le bonnet
      bx(L, [0, 0.98, 0.36], [0.78, 0.18, 0.12], "#F08A1A", "lisse", undefined, H);
      visage({ peau, face: a.face, sourcil: a.v ? "#1A1410" : "#4A3020", rides: 0.25 });
      break;
    }
    case "skieuse":
    case "passager":
    case "skieur": {
      const s = a.role === "skieuse" ? PAL[0] : PAL[(a.v ?? 0) % PAL.length];
      membres(L, sq, s.haut, s.bas, "#3A3E46", "#202024", { large: 1.04 });
      tronc(L, sq, s.haut, s.bas, s.peau, { large: 1.0 });
      matelasse(L, sq, "rgba(0,0,0,0)" === s.haut ? s.haut : s.haut, 1.0);
      // casque, cheveux, masque
      bx(L, [0, 0.62, -0.44], [0.8, 0.42, 0.1], s.ch, "mat", undefined, H);
      bx(L, [0, 0.9, -0.03], [0.94, 0.3, 0.94], s.casque, "lisse", undefined, H);
      bx(L, [0, 1.06, -0.03], [0.74, 0.12, 0.74], s.casque, "lisse", undefined, H);
      bx(L, [0, 0.92, 0.44], [0.78, 0.17, 0.1], a.role === "skieuse" ? "#8A4AD8" : "#E89A30", "lisse", undefined, H);
      if (a.role === "skieuse") bx(L, [0, 0.2, -0.6], [0.3, 0.6, 0.22], s.ch, "mat", [0.2, 0, 0], H);
      if (a.role !== "skieur" || visages) visage({ peau: s.peau, face: a.face, cils: a.role === "skieuse" || (a.v ?? 0) % 2 === 1, sourcil: s.ch, rides: 0.15 });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  const main = (c: M4): [number, number, number] => pt(c, [0, -0.5, 0]);
  for (const o of a.tient ?? []) {
    if (o === "skis") skis(L, sq, a.role === "leo" ? C.jaune : a.role === "skieuse" ? "#F2F2F4" : ["#D83A2A", "#2A2A30", "#3A8AD8", "#F2F2F4"][(a.v ?? 0) % 4]);
    if (o === "batons")
      for (const c of [sq.coudeG, sq.coudeD]) {
        const h = main(c);
        const b: [number, number, number] = [h[0], a.p[1] + 0.1, h[2] + 0.25];
        cy(L, [(h[0] + b[0]) / 2, (h[1] + b[1]) / 2, (h[2] + b[2]) / 2], [0.06, Math.hypot(h[1] - b[1], h[2] - b[2]), 0.06], "#9AA0A8", "metal", [Math.atan2(b[2] - h[2], h[1] - b[1]), 0, 0]);
      }
    if (o === "canne") {
      // en travers des genoux (assis sur le siège) : blanche, bout rouge
      const M = tr(sq.bassin, [0, 0.22, 0.55], [0, 0, PI / 2]);
      cy(L, [0, 0, 0], [0.07, 1.7, 0.07], "#F4F4F2", "lisse", undefined, M);
      cy(L, [0, -0.78, 0], [0.075, 0.18, 0.075], "#D8161C", "lisse", undefined, M);
      cy(L, [0, 0.84, 0], [0.09, 0.06, 0.09], "#2A2A2E", "lisse", undefined, M);
    }
    if (o === "autocollant") bx(L, [0, -0.52, 0.12], [0.32, 0.02, 0.18], "#F4F4F4", "mat", [0.3, 0, 0], sq.coudeD);
  }
}
