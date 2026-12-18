/**
 * « Dans cette piscine, le couloir 6 » (piscine) — les personnages, en boîtes et plaques (lots instanciés du monde « projection »), visage en
 * texture expressive. Apparence FIXE d'un plan à l'autre :
 * - INÈS (12 ans) : MAILLOT une pièce JAUNE SOLEIL, BONNET DE BAIN BLANC, lunettes de natation (verres bleus) sur le front ; avant de plonger :
 *   SWEAT VIOLET à capuche, legging gris, baskets blanches, cheveux BRUNS en QUEUE DE CHEVAL ;
 * - PAPI JO (~78 ans) : grand, maigre, cheveux et MOUSTACHE BLANCS, VIEUX BONNET DE BAIN ROUGE (bande plus sombre), PEIGNOIR BLEU MARINE
 *   (ceinture claire), sac de sport vert ; à l'eau : slip de bain bleu marine. Jeune (souvenir) : mêmes traits, cheveux et moustache bruns,
 *   le MÊME bonnet rouge (neuf), chemise blanche ;
 * - LA MAÎTRE-NAGEUSE (~45 ans) : POLO ROUGE « MAÎTRE-NAGEUR », short bleu marine, sifflet au cordon jaune, cheveux COURTS GRIS, torche ;
 * - son collègue (polo rouge, short), les nageurs (bonnets bleus, verts, noirs, orange : jamais rouge ni blanc), les ouvriers (combinaisons
 *   orange), le gardien (gris-bleu), les voisins. Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Fam, type Liste } from "./objets";
import { PI, alea, squelette, tr, type M4 } from "./poses";
import { RATIO_POLO, texPolo, texVisage } from "./toile";

export const C = {
  jaune: "#FFC21A",
  jauneF: "#E8A400",
  blanc: "#F6F6F2",
  violet: "#6A3AA8",
  violetF: "#4E2A84",
  gris: "#5A5E68",
  peauI: "#E6B48E",
  brun: "#4A2E1C",
  rouge: "#C62626",
  rougeF: "#8E1A1C",
  marine: "#1C2A4A",
  marineF: "#141E36",
  peauP: "#E8C2A0",
  blancP: "#F2F2EE",
  vert: "#2E5A3E",
  polo: "#C81E24",
  peauM: "#D9A784",
  grisM: "#A8A8A6",
  peauN: "#8A5A3A",
  orange: "#E8731E",
};
const BONNETS = ["#2A5AC8", "#2E8A4A", "#1A1A20", "#E8731E", "#2AA8C8", "#7A3AA8"];
const MAILLOTS = ["#1E3A7A", "#2A8A5A", "#1A1A20", "#C84A8A", "#3A6AC8", "#E87A2A", "#5A3A8A", "#2A2A3A"];
const PEAUX = ["#F0C8A6", "#C99A74", "#8A5A3A", "#E8BC94", "#A8764E", "#F2D0B0"];
const FIG = [
  { haut: "#3A6A8A", bas: "#C8B890", cheveux: "#5A3A22", peau: "#E8C0A0", jupe: false },
  { haut: "#C84A5A", bas: "#2E3442", cheveux: "#2A1C14", peau: "#C99A74", jupe: true },
  { haut: "#E8C84A", bas: "#3A4A5A", cheveux: "#B8B2A8", peau: "#F2D0B0", jupe: false },
  { haut: "#4A8A5A", bas: "#2A2A30", cheveux: "#8A5A2A", peau: "#A8764E", jupe: true },
  { haut: "#8A5AA8", bas: "#4A4A52", cheveux: "#151215", peau: "#F2D0B0", jupe: false },
  { haut: "#D8803A", bas: "#2E3A52", cheveux: "#6A4A30", peau: "#8A5A3A", jupe: true },
  { haut: "#5A8AC8", bas: "#5A5048", cheveux: "#3A2618", peau: "#E0B48E", jupe: false },
];

type Sq = ReturnType<typeof squelette>;
/** Bras et jambes ; `avant` = couleur des avant-bras (manches courtes : la peau), `tibia` = bas des jambes (short : la peau). */
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { cuisse?: string; avant?: string; tibia?: string; k?: Fam } = {}): void {
  const k = o.k ?? "mat";
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], o.cuisse ?? bas, k, undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.tibia ?? bas, k, undefined, g);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], chauss, k === "mat" ? "lisse" : k, undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, k, undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, k, undefined, c);
    bx(L, [0, -0.435, 0], [0.4, 0.15, 0.4], peau, k, undefined, c);
  }
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.1, 0.83, 0.38], [0.64, 0.12, 0.1], c, "mat", [0, 0, 0.06], H);
}
/** Bonnet de bain (calotte qui couvre le haut de la tête et les oreilles). */
function bonnet(L: Liste, H: M4, c: string, bande?: string): void {
  bx(L, [0, 0.86, -0.02], [0.9, 0.16, 0.9], c, "lisse", undefined, H);
  bx(L, [0, 0.66, -0.44], [0.9, 0.5, 0.1], c, "lisse", undefined, H);
  bx(L, [0.45, 0.68, -0.1], [0.08, 0.42, 0.66], c, "lisse", undefined, H);
  bx(L, [-0.45, 0.68, -0.1], [0.08, 0.42, 0.66], c, "lisse", undefined, H);
  bx(L, [0, 0.8, 0.41], [0.88, 0.14, 0.1], c, "lisse", undefined, H);
  if (bande) bx(L, [0, 0.95, -0.02], [0.2, 0.04, 0.92], bande, "lisse", undefined, H);
}
/** Lunettes de natation relevées sur le front (sangle sombre, deux verres bleus). */
function lunettes(L: Liste, H: M4, surYeux = false): void {
  const y = surYeux ? 0.5 : 0.78;
  const z = surYeux ? 0.425 : 0.47;
  bx(L, [0, y, -0.02], [0.94, 0.06, 0.94], "#1A2A3A", "lisse", undefined, H);
  for (const s of [-1, 1]) {
    bx(L, [s * 0.17, y, z], [0.24, 0.15, 0.06], "#1A2A3A", "lisse", undefined, H);
    bx(L, [s * 0.17, y, z + 0.035], [0.19, 0.11, 0.02], "#4AA8E8", "metal", undefined, H);
  }
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, ouv: Math.round((a.ouv ?? 0) * 10) / 10 }), { M: H });
  const tronc = (haut: string, bas: string, peau: string, o: { large?: number } = {}) => {
    const l = o.large ?? 0.92;
    bx(L, [0, 0.5, 0], [l, 1.0, 0.46], haut, "mat", undefined, T);
    bx(L, [0, -0.02, 0], [Math.max(l, 0.9) + 0.01, 0.12, 0.47], bas, "mat", undefined, sq.bassin);
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  };
  switch (a.role) {
    case "ines": {
      if (a.tenue === "sweat") {
        membres(L, sq, C.violet, C.gris, C.blanc, C.peauI);
        tronc(C.violet, C.gris, C.peauI);
        // poche kangourou, cordons, capuche sur les épaules
        bx(L, [0, 0.22, 0.236], [0.6, 0.28, 0.02], C.violetF, "mat", undefined, T);
        for (const s of [-1, 1]) bx(L, [s * 0.1, 0.78, 0.24], [0.04, 0.24, 0.02], C.blanc, "mat", undefined, T);
        bx(L, [0, 0.98, -0.14], [0.76, 0.18, 0.42], C.violetF, "mat", undefined, T);
        // cheveux bruns, queue de cheval
        cheveuxCourts(L, H, C.brun);
        bx(L, [0, 0.62, -0.56], [0.26, 0.24, 0.24], C.brun, "mat", undefined, H);
        bx(L, [0, 0.36, -0.62], [0.2, 0.46, 0.18], C.brun, "mat", [0.25, 0, 0], H);
        bx(L, [0, 0.62, -0.47], [0.28, 0.08, 0.08], C.jaune, "mat", undefined, H);
      } else {
        // maillot une pièce jaune : bras et jambes nus
        membres(L, sq, C.peauI, C.peauI, C.peauI, C.peauI, { cuisse: C.peauI });
        tronc(C.jaune, C.jaune, C.peauI, { large: 0.86 });
        bx(L, [0, 0.62, 0.236], [0.5, 0.5, 0.02], C.jaune, "mat", undefined, T);
        for (const s of [-1, 1]) bx(L, [s * 0.22, 0.96, 0], [0.12, 0.1, 0.48], C.jaune, "mat", undefined, T);
        bx(L, [0, 0.98, 0.0], [0.3, 0.06, 0.47], C.peauI, "mat", undefined, T);
        bx(L, [0, 0.4, 0.238], [0.06, 0.5, 0.02], C.jauneF, "mat", undefined, T);
        // bonnet blanc, lunettes sur le front
        bonnet(L, H, C.blanc);
        lunettes(L, H, false);
      }
      visage({ peau: C.peauI, face: a.face, cils: true, enfant: true, sourcil: "#3A2414", levres: "#C87A7A" });
      break;
    }
    case "papi":
    case "papiJeune": {
      const jeune = a.role === "papiJeune";
      const cheveux = jeune ? "#3A2618" : C.blancP;
      if (a.tenue === "nage") {
        // à l'eau : slip de bain bleu marine, maigre
        membres(L, sq, C.peauP, C.peauP, C.peauP, C.peauP, { cuisse: C.peauP });
        tronc(C.peauP, C.marine, C.peauP, { large: 0.82 });
        bx(L, [0, -0.08, 0], [0.92, 0.24, 0.48], C.marine, "mat", undefined, sq.bassin);
        // côtes à peine marquées
        for (const y of [0.52, 0.64]) bx(L, [0, y, 0.232], [0.5, 0.02, 0.01], "#D8B090", "mat", undefined, T);
      } else if (jeune) {
        membres(L, sq, "#F2F0E8", "#2A3A5A", "#3A2A1E", C.peauP);
        tronc("#F2F0E8", "#2A3A5A", C.peauP, { large: 0.86 });
        bx(L, [0, 0.9, 0.236], [0.3, 0.16, 0.02], "#E0DCD0", "mat", undefined, T);
        for (const y of [0.2, 0.45, 0.7]) bx(L, [0, y, 0.24], [0.05, 0.05, 0.02], "#C8C4B8", "lisse", undefined, T);
      } else {
        // peignoir bleu marine jusqu'aux genoux, ceinture claire, col en V
        membres(L, sq, C.marine, C.peauP, "#2A2A30", C.peauP, { cuisse: C.marine });
        tronc(C.marine, C.marine, C.peauP, { large: 0.84 });
        for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.25, 0], [0.5, 0.52, 0.5], C.marine, "mat", undefined, j);
        bx(L, [0, -0.2, 0], [0.98, 0.4, 0.5], C.marine, "mat", undefined, sq.bassin);
        bx(L, [0, 0.05, 0], [0.88, 0.1, 0.5], "#C8C8D8", "mat", undefined, T);
        bx(L, [0, 0.82, 0.236], [0.2, 0.36, 0.02], C.peauP, "mat", undefined, T);
        for (const s of [-1, 1]) bx(L, [s * 0.14, 0.78, 0.245], [0.1, 0.46, 0.02], C.marineF, "mat", [0, 0, s * 0.3], T);
      }
      // le vieux bonnet rouge (identique dans chaque plan ; neuf dans le souvenir), cheveux blancs qui dépassent sur les tempes
      bonnet(L, H, C.rouge, jeune ? "#E83A3A" : C.rougeF);
      for (const s of [-1, 1]) bx(L, [s * 0.47, 0.42, -0.05], [0.04, 0.18, 0.3], cheveux, "mat", undefined, H);
      visage({ peau: C.peauP, face: a.face, sourcil: jeune ? "#3A2618" : "#ECECE8", moustache: jeune ? "#3A2618" : "#F4F4F0", rides: jeune ? 0 : 0.85 });
      break;
    }
    case "maitre":
    case "mn2": {
      const m = a.role === "maitre";
      const peau = m ? C.peauM : C.peauN;
      membres(L, sq, C.polo, C.marine, "#F2F2EE", peau, { avant: peau, tibia: peau, cuisse: C.marine });
      tronc(C.polo, C.marine, peau);
      // col du polo, inscription « MAÎTRE-NAGEUR » sur la poitrine et dans le dos
      bx(L, [0, 0.96, 0.08], [0.5, 0.08, 0.36], "#E8E8E4", "mat", undefined, T);
      pq(L, [0, 0.56, 0.236], [0.78, 0.78 / RATIO_POLO], texPolo(), { M: T, rug: 0.8 });
      pq(L, [0, 0.6, -0.236], [0.84, 0.84 / RATIO_POLO], texPolo(), { M: T, r: [0, PI, 0], rug: 0.8 });
      // sifflet : cordon jaune, sifflet chromé
      for (const s of [-1, 1]) bx(L, [s * 0.13, 0.8, 0.245], [0.03, 0.34, 0.02], "#F2C230", "mat", [0, 0, s * 0.35], T);
      bx(L, [0, 0.64, 0.26], [0.1, 0.07, 0.07], "#C8CCD2", "metal", undefined, T);
      if (m) cheveuxCourts(L, H, C.grisM);
      else cheveuxCourts(L, H, "#1A1410");
      visage({ peau, face: a.face, cils: m, sourcil: m ? "#7A7A78" : "#1A1410", rides: m ? 0.35 : 0, levres: m ? "#B07070" : undefined });
      break;
    }
    case "nageur": {
      const v = a.v ?? 0;
      const peau = PEAUX[v % PEAUX.length];
      const fille = v % 2 === 1;
      const mail = MAILLOTS[v % MAILLOTS.length];
      membres(L, sq, peau, peau, peau, peau, { cuisse: peau });
      tronc(fille ? mail : peau, mail, peau, { large: fille ? 0.86 : 0.9 });
      bx(L, [0, -0.06, 0], [0.92, 0.2, 0.48], mail, "mat", undefined, sq.bassin);
      bonnet(L, H, BONNETS[v % BONNETS.length]);
      if (v % 3 === 0) lunettes(L, H, true);
      visage({ peau, face: a.face, cils: fille, sourcil: "#2A1C14" });
      for (const o of a.tient ?? []) if (o === "serviette") bx(L, [0.28, 0.75, 0], [0.3, 0.12, 0.6], "#F2E8C8", "mat", [0, 0, 0.3], T);
      break;
    }
    case "ouvrier": {
      const v = a.v ?? 0;
      membres(L, sq, C.orange, C.orange, "#3A2A1E", v ? "#C99A74" : "#E8C0A0");
      tronc(C.orange, C.orange, v ? "#C99A74" : "#E8C0A0");
      bx(L, [0, 0.62, 0.24], [0.4, 0.3, 0.02], "#C85A14", "mat", undefined, T);
      for (const s of [-1, 1]) bx(L, [s * 0.22, 0.82, 0.24], [0.08, 0.4, 0.02], "#C85A14", "mat", undefined, T);
      // casquette
      bx(L, [0, 0.9, -0.02], [0.9, 0.2, 0.9], v ? "#2A4A7A" : "#F2F2EE", "mat", undefined, H);
      bx(L, [0, 0.82, 0.56], [0.76, 0.05, 0.36], v ? "#1E3A62" : "#D8D8D4", "lisse", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.86, 0.36, 0.08], "#2A1C14", "mat", undefined, H);
      visage({ peau: v ? "#C99A74" : "#E8C0A0", face: a.face, sourcil: "#2A1C14", moustache: v ? undefined : "#3A2A1E" });
      break;
    }
    case "gardien": {
      membres(L, sq, "#4A5A72", "#2A2E38", "#121216", "#E8C0A0");
      tronc("#4A5A72", "#2A2E38", "#E8C0A0");
      bx(L, [0, 0.5, 0.238], [0.05, 0.98, 0.02], "#3A4A60", "mat", undefined, T);
      bx(L, [0.27, 0.72, 0.25], [0.14, 0.16, 0.02], "#C8CCD2", "metal", undefined, T);
      bx(L, [0, 0.9, -0.02], [0.9, 0.2, 0.9], "#232C3C", "mat", undefined, H);
      bx(L, [0, 0.82, 0.56], [0.76, 0.05, 0.36], "#161C28", "lisse", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.86, 0.36, 0.08], "#8A8A88", "mat", undefined, H);
      visage({ peau: "#E8C0A0", face: a.face, sourcil: "#6A6A68", moustache: "#8A8A88", rides: 0.5 });
      break;
    }
    case "voisin":
    default: {
      const s = FIG[((a.v ?? 0) + (a.role === "voisin" ? 2 : 0)) % FIG.length];
      membres(L, sq, s.haut, s.bas, "#2A2A2E", s.peau);
      tronc(s.haut, s.bas, s.peau);
      if (s.jupe) bx(L, [0, -0.3, 0], [0.98, 0.56, 0.52], s.bas, "mat", undefined, sq.bassin);
      if (a.role === "voisin") bx(L, [0, 0.98, 0.02], [0.8, 0.16, 0.52], "#E8D8B0", "mat", undefined, T);
      cheveuxCourts(L, H, s.cheveux);
      if (s.jupe) bx(L, [0, 0.78, -0.62], [0.42, 0.36, 0.32], s.cheveux, "mat", undefined, H);
      visage({ peau: s.peau, face: a.face, sourcil: s.cheveux, cils: s.jupe, rides: a.role === "voisin" ? 0.5 : 0 });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  for (const o of a.tient ?? []) {
    if (o === "torche") {
      const M = tr(sq.coudeG, [0, -0.6, 0.04], [0.15, 0, 0]);
      cy(L, [0, 0, 0], [0.13, 0.5, 0.13], "#1E1E22", "lisse", undefined, M);
      cy(L, [0, -0.28, 0], [0.18, 0.1, 0.18], "#3A3A40", "metal", undefined, M);
      cy(L, [0, -0.335, 0], [0.14, 0.02, 0.14], a.allumee ? "#FFF6E0" : "#6A6A70", a.allumee ? "lum" : "lisse", undefined, M, a.allumee ? 3 : undefined);
    }
    if (o === "sac") {
      // sac de sport vert, porté à l'épaule gauche (pend à la hanche)
      const M = tr(T, [0.62, 0.1, -0.05]);
      bx(L, [0, 0, 0], [0.36, 0.5, 0.9], C.vert, "mat", undefined, M);
      bx(L, [0.19, 0.02, 0], [0.02, 0.08, 0.7], "#E8E4DA", "mat", undefined, M);
      bx(L, [-0.02, 0.55, 0.0], [0.06, 0.7, 0.06], "#1E3A28", "mat", [0, 0, -0.35], M);
    }
    if (o === "bebe") {
      // bébé emmailloté (couverture crème), tête contre le bras gauche
      const M = tr(T, [0.05, 0.32, 0.5], [0, 0.0, 0.22]);
      bx(L, [0, 0, 0], [0.62, 0.36, 0.38], "#F4EAD2", "mat", undefined, M);
      bx(L, [0.38, 0.02, 0.02], [0.24, 0.26, 0.26], "#F2CEB0", "mat", undefined, M);
      bx(L, [0.38, 0.12, 0.02], [0.28, 0.08, 0.3], "#F4EAD2", "mat", undefined, M);
    }
    if (o === "carreau") {
      const M = tr(sq.coudeD, [0, -0.55, 0.08]);
      bx(L, [0, 0, 0], [0.3, 0.04, 0.3], "#101216", "lisse", undefined, M);
    }
    if (o === "cles") {
      const M = tr(sq.coudeG, [0, -0.52, 0.05]);
      bx(L, [0, 0, 0], [0.06, 0.12, 0.06], "#C8CCD2", "metal", undefined, M);
      bx(L, [0.05, -0.08, 0], [0.04, 0.12, 0.02], "#C8B040", "metal", [0, 0, 0.4], M);
    }
  }
  void alea;
}
