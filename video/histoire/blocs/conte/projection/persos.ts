/**
 * « Dans ce cinéma, l'écran garde un spectateur » (projection) — les personnages, en boîtes et plaques (cf. objets.tsx), visage en texture expressive (toile.ts).
 * Le narrateur (~20 ans) : manteau gris-bleu, ÉCHARPE MOUTARDE, cheveux bruns en bataille. Lui enfant (7 ans) : même écharpe, duffle-coat rouille.
 * Le PÈRE : veste BLEU VIF (reconnaissable de loin, même sur les affiches), chemise blanche, moustache, cheveux bruns qui grisonnent avec l'âge.
 * Le projectionniste : gilet brun, chemise claire, lunettes, couronne de cheveux blancs. La dame au parapluie (manteau prune, chapeau), l'ado (sweat orange,
 * casquette), les cow-boys du western, la guichetière, des spectateurs aux couleurs sourdes. Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Fam, type Liste } from "./objets";
import { squelette, tr, type M4, type V3 } from "./poses";
import { meler, texBillet, texVisage } from "./toile";

export const C = {
  manteau: "#5D6F88",
  manteauF: "#4A5A72",
  moutarde: "#D9A21B",
  moutardeF: "#B9850F",
  brun: "#3A2416",
  peau: "#EBC29E",
  peauE: "#F2CDA8",
  bleu: "#2F64D6",
  bleuF: "#244EA8",
  gris: "#C2BDB4",
  pantalon: "#2C2F36",
  chauss: "#241C18",
  chemise: "#F0EBE0",
  gilet: "#5E3A22",
  prune: "#6A3566",
  orange: "#D8682C",
  duffle: "#A84E2E",
};
/** Teintes des figurants (manteaux sourds, cheveux variés). */
const SPECT = [
  { haut: "#4C5A4A", bas: "#2E2E34", cheveux: "#2A1C14", chapeau: false },
  { haut: "#7A5A3C", bas: "#3A3430", cheveux: "#8A6A4A", chapeau: true },
  { haut: "#3A4660", bas: "#2A2A30", cheveux: "#151215", chapeau: false },
  { haut: "#6E3A3A", bas: "#30282A", cheveux: "#5A3A22", chapeau: false },
  { haut: "#5A5A62", bas: "#24242A", cheveux: "#B8B2A8", chapeau: true },
  { haut: "#8A7A5A", bas: "#3A342E", cheveux: "#3A2618", chapeau: false },
  { haut: "#3E5A5E", bas: "#2A2E30", cheveux: "#6A4A30", chapeau: false },
  { haut: "#6A4A62", bas: "#2E2A30", cheveux: "#1E1812", chapeau: false },
  { haut: "#4A4036", bas: "#2A2622", cheveux: "#9A7A52", chapeau: true },
];
const PEAUX = ["#EBC29E", "#C99A74", "#F2D0B0", "#A8764E", "#E0B48E", "#8A5A3A"];
const COW = [
  { chemise: "#B89A6A", gilet: "#5A3A22", chapeau: "#6A4A2A" },
  { chemise: "#8A7A6A", gilet: "#3A2A1E", chapeau: "#3A2A1E" },
  { chemise: "#C8B48A", gilet: "#7A4A2A", chapeau: "#8A6A42" },
];

/** Bras et jambes (cf. squelette) ; `fin` = échelle de section ; `col` = teinte appliquée (souvenir). */
function membres(L: Liste, sq: ReturnType<typeof squelette>, haut: string, bas: string, chauss: string, peau: string, fin = 1): void {
  const l = 0.46 * fin;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [l, 0.475, l], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [l * 0.98, 0.335, l * 0.98], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.04], [0.47 * fin, 0.14, 0.56], chauss, "lisse", undefined, g);
  }
  const a = 0.44 * fin;
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [a, 0.5, a], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [a * 0.98, 0.34, a * 0.98], haut, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.4 * fin, 0.15, 0.4 * fin], peau, "mat", undefined, c);
  }
}
/** Cheveux en bataille (narrateur, enfant). */
function cheveuxBataille(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.03], [0.88, 0.14, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.43], [0.88, 0.56, 0.09], c, "mat", undefined, H);
  bx(L, [0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [-0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [0.12, 0.8, 0.41], [0.5, 0.16, 0.07], c, "mat", [0, 0, 0.18], H);
  bx(L, [-0.22, 0.79, 0.4], [0.34, 0.14, 0.07], c, "mat", [0, 0, -0.25], H);
  bx(L, [0.1, 0.95, 0.05], [0.34, 0.2, 0.4], c, "mat", [0.25, 0.3, 0.3], H);
  bx(L, [-0.18, 0.94, -0.18], [0.3, 0.18, 0.34], c, "mat", [-0.3, 0.2, -0.35], H);
}
/** Coupe courte et nette (le père), raie sur le côté. */
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.12, 0.83, 0.38], [0.62, 0.1, 0.1], c, "mat", [0, 0, 0.08], H);
}
/** Écharpe moutarde : tour du cou + pan qui tombe sur la poitrine. */
function echarpe(L: Liste, T: M4, col: (c: string) => string): void {
  bx(L, [0, 1.0, 0], [0.82, 0.18, 0.56], col(C.moutarde), "mat", undefined, T);
  bx(L, [0, 1.08, 0.02], [0.7, 0.1, 0.5], col(C.moutardeF), "mat", undefined, T);
  bx(L, [0.2, 0.72, 0.27], [0.2, 0.55, 0.06], col(C.moutarde), "mat", [0, 0, 0.06], T);
  bx(L, [0.2, 0.43, 0.28], [0.2, 0.06, 0.07], col(C.moutardeF), "mat", [0, 0, 0.06], T);
}
/** Pans de manteau sur les cuisses (manteau long). */
function pansManteau(L: Liste, sq: ReturnType<typeof squelette>, c: string): void {
  for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.2, 0], [0.5, 0.42, 0.5], c, "mat", undefined, j);
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, temps = 0): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  // souvenir / pellicule : tout se dore… sauf la veste BLEUE du père, le signe qu'on doit reconnaître partout
  const col = a.souvenir ? (c: string) => (c === C.bleu || c === C.bleuF ? meler(c, "#D8B070", 0.05) : meler(c, "#D8B070", 0.28)) : (c: string) => c;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, peau: col(o.peau) }), { M: H });
  const corps = (haut: string, bas: string, chauss: string, peau: string, buste = haut) => {
    membres(L, sq, col(haut), col(bas), col(chauss), col(peau));
    bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], col(buste), "mat", undefined, T);
    bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], col(bas), "mat", undefined, sq.bassin);
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], col(peau), "mat", undefined, H);
  };
  switch (a.role) {
    case "narrateur":
    case "enfant": {
      const enfant = a.role === "enfant";
      const peau = enfant ? C.peauE : C.peau;
      const manteau = enfant ? C.duffle : C.manteau;
      corps(manteau, enfant ? "#3A3A44" : C.pantalon, C.chauss, peau);
      pansManteau(L, sq, col(manteau));
      bx(L, [0, -0.25, 0], [0.95, 0.4, 0.48], col(manteau), "mat", undefined, sq.bassin);
      // revers, boutons (duffle : brandebourgs)
      bx(L, [0, 0.5, 0.236], [0.05, 0.9, 0.02], col(enfant ? "#5A2A18" : C.manteauF), "mat", undefined, T);
      if (enfant) for (const y of [0.3, 0.55]) bx(L, [0.12, y, 0.245], [0.18, 0.05, 0.03], col("#E8D8B0"), "mat", undefined, T);
      else for (const y of [0.25, 0.5]) bx(L, [-0.1, y, 0.245], [0.07, 0.07, 0.03], col("#1E2430"), "lisse", undefined, T);
      echarpe(L, T, col);
      cheveuxBataille(L, H, col(C.brun));
      visage({ peau, face: a.face, ouv: a.ouv, enfant, sourcil: C.brun });
      break;
    }
    case "pere": {
      const age = a.age ?? 0;
      const cheveux = meler(C.brun, C.gris, age);
      corps(C.bleu, "#4A4A52", C.chauss, C.peau);
      bx(L, [0, -0.2, 0], [0.95, 0.34, 0.48], col(C.bleu), "mat", undefined, sq.bassin);
      // col de chemise blanche, revers de la veste, poche
      bx(L, [0, 0.93, 0.2], [0.42, 0.16, 0.08], col(C.chemise), "mat", undefined, T);
      bx(L, [0.13, 0.62, 0.236], [0.14, 0.62, 0.02], col(C.bleuF), "mat", [0, 0, -0.12], T);
      bx(L, [-0.13, 0.62, 0.236], [0.14, 0.62, 0.02], col(C.bleuF), "mat", [0, 0, 0.12], T);
      bx(L, [0.28, 0.66, 0.24], [0.2, 0.05, 0.02], col(C.bleuF), "mat", undefined, T);
      cheveuxCourts(L, H, col(cheveux));
      visage({ peau: C.peau, face: a.face, ouv: a.ouv, moustache: col(meler("#3A2416", "#A8A49C", age)), rides: age * 0.9, sourcil: meler(C.brun, "#9A968E", age) });
      break;
    }
    case "projo": {
      corps(C.chemise, "#3A3430", C.chauss, "#E6BC98", C.chemise);
      bx(L, [0, 0.42, 0], [0.96, 0.84, 0.5], col(C.gilet), "mat", undefined, T);
      bx(L, [0, 0.42, 0.252], [0.12, 0.84, 0.02], col(C.chemise), "mat", undefined, T);
      for (const y of [0.2, 0.4, 0.6]) bx(L, [0.1, y, 0.26], [0.05, 0.05, 0.02], col("#C9A24A"), "metal", undefined, T);
      // couronne de cheveux blancs (crâne dégarni)
      bx(L, [0, 0.55, -0.43], [0.86, 0.42, 0.08], col("#EEEAE2"), "mat", undefined, H);
      bx(L, [0.43, 0.56, -0.1], [0.07, 0.3, 0.62], col("#EEEAE2"), "mat", undefined, H);
      bx(L, [-0.43, 0.56, -0.1], [0.07, 0.3, 0.62], col("#EEEAE2"), "mat", undefined, H);
      visage({ peau: "#E6BC98", face: a.face, ouv: a.ouv, lunettes: true, rides: 1, sourcil: "#D8D4CC" });
      break;
    }
    case "dame": {
      corps(C.prune, "#3A2A36", "#2A1A22", "#E8C2A2");
      bx(L, [0, -0.32, 0], [0.98, 0.6, 0.52], col(C.prune), "mat", undefined, sq.bassin);
      bx(L, [0, 0.96, 0.05], [0.7, 0.12, 0.5], col("#E8D0C8"), "mat", undefined, T);
      // chignon gris-brun et chapeau à bord
      bx(L, [0, 0.55, -0.42], [0.86, 0.5, 0.1], col("#7A6250"), "mat", undefined, H);
      bx(L, [0, 0.86, 0], [1.2, 0.06, 1.2], col("#2E1A2E"), "mat", undefined, H);
      bx(L, [0, 1.02, -0.02], [0.78, 0.3, 0.78], col("#2E1A2E"), "mat", undefined, H);
      bx(L, [0, 0.92, 0], [0.8, 0.07, 0.8], col("#8A2A3A"), "mat", undefined, H);
      visage({ peau: "#E8C2A2", face: a.face, ouv: a.ouv, cils: true, rides: 0.5, sourcil: "#5A4030" });
      break;
    }
    case "ado": {
      corps(C.orange, "#2E3A56", "#E8E4DA", "#C99A74");
      bx(L, [0, 0.98, -0.2], [0.78, 0.24, 0.34], col("#B8521E"), "mat", [0.25, 0, 0], T);
      bx(L, [0, 0.24, 0.236], [0.56, 0.24, 0.03], col("#B8521E"), "mat", undefined, T);
      bx(L, [0, 0.86, -0.02], [0.9, 0.16, 0.9], col("#1E6A6E"), "mat", undefined, H);
      bx(L, [0, 0.82, 0.55], [0.7, 0.05, 0.36], col("#1E6A6E"), "mat", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.86, 0.36, 0.08], col("#1A1210"), "mat", undefined, H);
      visage({ peau: "#C99A74", face: a.face, ouv: a.ouv, sourcil: "#1A1210" });
      break;
    }
    case "cowboy": {
      const c = COW[(a.v ?? 0) % COW.length];
      corps(c.chemise, "#4A3A2E", "#3A2414", "#D8A880");
      bx(L, [0, 0.5, 0], [0.96, 0.9, 0.5], c.gilet, "mat", undefined, T);
      bx(L, [0, 0.95, 0.2], [0.5, 0.16, 0.1], "#8A2A22", "mat", undefined, T);
      bx(L, [0, -0.06, 0.25], [0.3, 0.14, 0.04], "#B8A070", "metal", undefined, sq.bassin);
      bx(L, [0, 0.86, 0], [1.4, 0.06, 1.4], c.chapeau, "mat", undefined, H);
      bx(L, [0, 1.04, 0], [0.76, 0.34, 0.76], c.chapeau, "mat", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.86, 0.3, 0.08], "#3A2416", "mat", undefined, H);
      visage({ peau: "#D8A880", face: a.face, ouv: a.ouv, moustache: "#3A2416", rides: 0.4 });
      break;
    }
    case "guichet": {
      corps("#7A1E2A", "#3A1A20", "#2A1A1A", "#E8C0A0");
      bx(L, [0, 0.93, 0.2], [0.42, 0.14, 0.08], col("#F0E6D8"), "mat", undefined, T);
      bx(L, [0, 0.62, -0.2], [0.86, 0.6, 0.5], col("#4A2A1A"), "mat", undefined, H);
      bx(L, [0, 0.86, -0.04], [0.88, 0.14, 0.86], col("#4A2A1A"), "mat", undefined, H);
      bx(L, [0, 0.82, -0.5], [0.4, 0.4, 0.3], col("#4A2A1A"), "mat", undefined, H);
      visage({ peau: "#E8C0A0", face: a.face, ouv: a.ouv, cils: true, sourcil: "#4A2A1A" });
      break;
    }
    default: {
      const s = SPECT[(a.v ?? 0) % SPECT.length];
      const peau = PEAUX[(a.v ?? 0) % PEAUX.length];
      corps(s.haut, s.bas, C.chauss, peau);
      bx(L, [0, -0.2, 0], [0.95, 0.34, 0.48], col(s.haut), "mat", undefined, sq.bassin);
      bx(L, [0, 0.98, 0.02], [0.78, 0.14, 0.5], col(meler(s.haut, "#000000", 0.25)), "mat", undefined, T);
      cheveuxCourts(L, H, col(s.cheveux));
      if (s.chapeau) {
        bx(L, [0, 0.88, 0], [1.08, 0.06, 1.08], col("#2A2422"), "mat", undefined, H);
        bx(L, [0, 1.02, 0], [0.76, 0.26, 0.76], col("#2A2422"), "mat", undefined, H);
      }
      visage({ peau, face: a.face, ouv: a.ouv, sourcil: s.cheveux, rides: (a.v ?? 0) === 4 ? 0.8 : 0 });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  switch (a.tient) {
    case "parapluie": {
      // parapluie OUVERT, tenu haut (main droite levée)
      const M = tr(sq.coudeD, [0, -0.5, 0], [0, 0, 0]);
      bx(L, [0, 0.55, 0], [0.06, 1.3, 0.06], "#2A1A14", "lisse", undefined, M);
      const Mc = tr(M, [0, 1.25, 0]);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        bx(L, [Math.sin(ang) * 0.55, -0.12, Math.cos(ang) * 0.55], [0.62, 0.05, 0.7], i % 2 ? "#8A1E2A" : "#6E1622", "mat", [0.32, ang, 0], Mc);
      }
      cy(L, [0, 0.02, 0], [0.5, 0.12, 0.5], "#8A1E2A", "mat", undefined, Mc);
      break;
    }
    case "ombrelle": {
      // parapluie FERMÉ, posé contre la jambe
      const M = tr(sq.coudeG, [0, -0.45, 0.1], [0.2, 0, 0]);
      bx(L, [0, -0.5, 0], [0.12, 1.1, 0.12], "#6E1622", "mat", undefined, M);
      bx(L, [0, 0.1, 0], [0.05, 0.2, 0.05], "#2A1A14", "lisse", undefined, M);
      break;
    }
    case "billet": {
      const M = tr(sq.coudeD, [0, -0.52, 0.12], [-0.9, 0, 0]);
      pq(L, [0, 0, 0], [0.5, 0.25], texBillet(), { M, rug: 0.9 });
      break;
    }
    default:
      break;
  }
}

/** Seau de pop-corn (rayé rouge et blanc) au repère M. */
export function seauPopcorn(L: Liste, M: M4, plein = 1, k: Fam = "mat"): void {
  for (let i = 0; i < 4; i++) bx(L, [-0.135 + i * 0.09, 0, 0], [0.09, 0.42, 0.34], i % 2 ? "#F4EEE2" : "#C8282E", k, undefined, M);
  if (plein > 0.05) for (let i = 0; i < 7; i++) bx(L, [-0.12 + (i % 4) * 0.08, 0.23, -0.08 + Math.floor(i / 4) * 0.14], [0.09, 0.09, 0.09], "#F6E2A8", "mat", [i, i * 2, 0], M);
}
export type { V3 };
