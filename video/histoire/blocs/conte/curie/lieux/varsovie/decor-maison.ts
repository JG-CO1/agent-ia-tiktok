/** Décors « maison » du lieu « varsovie » : la chambre du berceau (1867), le bureau des parents profs, la table du deuil, la classe, la chambre des deux sœurs. PUR. */
import { ASSISE, cadre, chaise, commode, etagere, fenetre, lit, mur, nuance, pileLivres, repere, sol, table, tapis, tasse, type Ouverture } from "../../../atelier/decors";
import { texVisage } from "../../../rires/toile";
import { texNom } from "../../toile";
import { B, C, PI, bx, cy, livreFerme, livreOuvert, pq, sp, tr, tube, versLecteur, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texBulletin, texCalendrier, texPage, texTableauClasse, texTableauParents } from "./toile";

export type Piece = { w: number; d: number; h: number; c: string; sol: string; solK?: Fam; soub?: { h: number; c: string; k: Fam }; fond?: Ouverture[]; gauche?: Ouverture[]; droite?: Ouverture[]; cadre?: string; plafond?: string | null; k?: Fam };
/** Trois murs, un sol, un plafond sans ombre. Origine au centre ; le mur du fond est en z = −d, la caméra vient de +z. */
export function piece(L: ListeO, o: Piece): void {
  const q = { c: o.c, k: o.k, soubassement: o.soub, cadre: o.cadre ?? "#5E4630" };
  sol(L, 0, 2, 2 * o.w + 1, 2 * o.d + 5, o.sol, o.solK ?? "parquet");
  mur(L, [-o.w, -o.d], [o.w, -o.d], o.h, { ...q, ouv: o.fond }); mur(L, [-o.w, o.d + 2], [-o.w, -o.d], o.h, { ...q, ouv: o.gauche }); mur(L, [o.w, -o.d], [o.w, o.d + 2], o.h, { ...q, ouv: o.droite });
  if (o.plafond !== null) B(L, [0, o.h + 0.06, 1], [2 * o.w + 0.4, 0.1, 2 * o.d + 3], o.plafond ?? "#8E7E6A", "sans");
}
/** Neige tassée au coin des vitres, côté dehors. */
export const givre = (L: ListeO, p: V3, l: number, h: number): void => { for (const s of [-1, 1]) B(L, [p[0] + s * (l / 2 - 0.2), p[1] - h / 2 + 0.12, p[2] + 0.02], [0.4, 0.16, 0.05], "#D2DDEE", "neige", [0, 0, s * 0.3]); B(L, [p[0], p[1] - h / 2 + 0.07, p[2] + 0.02], [l, 0.1, 0.05], "#D2DDEE", "neige"); };
/** Grand poêle de faïence, porte de fonte rougeoyante. */
export function poele(L: ListeO, p: V3, on = 1, c = "#D8CDB6"): void {
  bx(L, [p[0], p[1] + 0.2, p[2]], [1.5, 0.4, 1.1], nuance(c, 0.8), "carrelage", undefined, null, undefined, "poêle"); bx(L, [p[0], p[1] + 1.75, p[2]], [1.3, 2.7, 0.95], c, "carrelage", undefined, null, undefined, "poêle"); B(L, [p[0], p[1] + 3.18, p[2]], [1.56, 0.2, 1.16], nuance(c, 1.08), "carrelage"); B(L, [p[0], p[1] + 3.42, p[2]], [1.1, 0.3, 0.8], c, "carrelage");
  B(L, [p[0], p[1] + 0.82, p[2] + 0.49], [0.66, 0.62, 0.06], "#2A2624", "metal"); for (let i = 0; i < 4; i++) B(L, [p[0] - 0.18 + i * 0.12, p[1] + 0.82, p[2] + 0.525], [0.06, 0.4, 0.03], on > 0.05 ? "#FF8A3A" : "#3A3634", on > 0.05 ? "lum" : "metal", undefined, null, 1.1 * on); sp(L, [p[0] + 0.26, p[1] + 0.82, p[2] + 0.55], [0.07, 0.07, 0.07], "#C09A4A", "metal"); C(L, [p[0], p[1] + 4.2, p[2] - 0.2], [0.3, 1.4, 0.3], "#3A3634", "metal");
}

// ------------------------------------------------------------------ 1. La chambre du berceau
export const BERCEAU = { rebord: 0.98, tete: [0, 1.02, -0.5] as V3, etiquette: [0, 1.03, 0.12] as V3 };
export function berceau(L: ListeO): void {
  piece(L, { w: 5, d: 3.4, h: 4.6, c: "#B7825A", sol: "#8E5E3A", soub: { h: 1.2, c: "#7A4E32", k: "bois" }, fond: [{ d: 2.9, l: 1.7, h: 2.1, y: 1.5 }] });
  fenetre(L, [-1.25, 2.55, -3.4], 0, 1.6, 2.1, { c: "#E6DCC4", dehors: "#33477E", lum: 0.8, rideau: "#A8433C" }); givre(L, [-1.25, 2.55, -3.3], 1.5, 2.1);
  // le lit des parents, la commode, le calendrier du jour, une image pieusement banale : un bateau de lignes
  lit(L, repere([-3.6, 0, -1.7]), [2.1, 3.0], "#6A4228", "#D8CDB8", "#8A4A4E"); commode(L, repere([3.55, 0, -2.75]), [1.9, 1.35, 0.8], "#6E4529");
  const cal: V3 = [1.75, 2.85, -3.22]; B(L, [cal[0], cal[1], cal[2]], [0.98, 1.28, 0.05], "#4A3020", "bois"); pq(L, [cal[0], cal[1], cal[2] + 0.035], [0.86, 1.146], texCalendrier("1867", "7", "NOVEMBRE"), { rug: 0.9 });
  poele(L, [4.15, 0, -0.4]); tapis(L, [0, 0, 0.2], [4.4, 3.0], "#8A3A34", "#D0A868");
  // broc et cuvette, linge plié, hochet
  C(L, [3.1, 1.42, -2.7], [0.7, 0.14, 0.7], "#C9D2DE", "lisse"); C(L, [3.1, 1.62, -2.7], [0.34, 0.44, 0.34], "#C9D2DE", "lisse"); for (let i = 0; i < 3; i++) B(L, [3.95, 1.4 + i * 0.09, -2.7], [0.6, 0.08, 0.5], i % 2 ? "#D9CDB9" : "#C98A7A", "tissu");
  // LE BERCEAU (tête vers −z) : caisse à barreaux, patins courbes
  const b = "#8A5A34"; bx(L, [0, 0.46, 0], [0.94, 0.08, 1.7], b, "bois", undefined, null, undefined, "berceau"); for (const s of [-1, 1]) { bx(L, [s * 0.5, BERCEAU.rebord - 0.03, 0], [0.09, 0.1, 1.76], nuance(b, 1.12), "bois", undefined, null, undefined, "berceau"); for (let i = 0; i < 7; i++) C(L, [s * 0.5, 0.72, -0.72 + i * 0.24], [0.055, 0.5, 0.055], b, "bois"); }
  for (const s of [-1, 1]) { bx(L, [0, 0.82 + (s < 0 ? 0.12 : 0), s * 0.86], [1.06, 0.66 + (s < 0 ? 0.24 : 0), 0.08], nuance(b, 1.05), "bois", undefined, null, undefined, "berceau"); sp(L, [-0.5, 1.12 + (s < 0 ? 0.18 : -0.06), s * 0.86], [0.13, 0.13, 0.13], b, "bois"); sp(L, [0.5, 1.12 + (s < 0 ? 0.18 : -0.06), s * 0.86], [0.13, 0.13, 0.13], b, "bois"); for (let i = -3; i <= 3; i++) B(L, [i * 0.18, 0.1 + 0.018 * i * i, s * 0.6], [0.2, 0.09, 0.1], nuance(b, 0.8), "bois", [0, 0, i * 0.12]); for (const x of [-0.4, 0.4]) B(L, [x, 0.3, s * 0.6], [0.09, 0.34, 0.09], b, "bois"); }
  B(L, [0, 0.66, 0], [0.88, 0.32, 1.6], "#D6CBB6", "tissu"); B(L, [0, 0.86, -0.55], [0.7, 0.16, 0.42], "#E2D8C6", "tissu", [0.15, 0, 0]);
}
/** Le bébé : une tête en bonnet, une couverture qui respire, et l'étiquette du NOM cousue dessus (`k` = part écrite). */
export function bebe(L: ListeO, T: number, k: number): void {
  const r = 0.012 * Math.sin(T * 2.0), [x, y, z] = BERCEAU.tete, M = tr(null, [x, y, z], [-0.92, 0, 0.06], 0.44);
  B(L, [0, 0, 0], [0.8, 0.8, 0.7], "#F6D8C0", "peau", undefined, M); B(L, [0, 0.12, -0.08], [0.92, 0.9, 0.7], "#D9D2E2", "laine", undefined, M); for (const s of [-1, 1]) B(L, [s * 0.42, -0.1, 0.12], [0.12, 0.6, 0.5], "#D9D2E2", "laine", undefined, M);
  B(L, [0, 0.46, 0.27], [0.94, 0.16, 0.16], "#EDE8F2", "laine", undefined, M); pq(L, [0, 0, 0.356], [0.76, 0.76], texVisage({ peau: "#F6D8C0", yeux: "ferme", sourcils: "doux", bouche: "doux", traits: ["joues"], poil: "#B98A58" }), { M, rug: 0.62 });
  B(L, [0, 0.9 + r, 0.18], [0.86, 0.22, 1.16], "#5E7CA8", "laine"); B(L, [0, 0.975 + r, 0.24], [0.7, 0.12, 0.94], "#6E8CB8", "laine", [0.02, 0, 0]); B(L, [0, 0.965 + r, -0.32], [0.88, 0.16, 0.2], "#E6DECE", "tissu");
  // l'étiquette cousue, quatre points de fil
  const E = tr(null, [0, 1.045 + r, 0.14], [-PI / 2 + 0.5, 0, -0.03]); B(L, [0, 0, -0.012], [0.74, 0.21, 0.02], "#E8DDC2", "tissu", undefined, E); pq(L, [0, 0, 0.004], [0.72, 0.18], texNom("Maria Skłodowska", k), { M: E, rug: 0.95 });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) B(L, [sx * 0.35, sy * 0.088, 0.008], [0.05, 0.012, 0.012], "#A8323A", "mat", [0, 0, sx * sy * 0.7], E);
}

// ------------------------------------------------------------------ 2. Le bureau des parents profs
export const BUREAU = { table: [1.55, 0, -1.25] as V3, h: 1.02, globe: [2.2, 1.02, -1.35] as V3, tableau: [-1.55, 2.6, -3.0] as V3, barometre: [1.15, 2.75, -3.02] as V3 };
export function bureau(L: ListeO): void {
  piece(L, { w: 5.4, d: 3.2, h: 4.8, c: "#8E4E42", sol: "#7A5030", soub: { h: 1.25, c: "#5A3622", k: "bois" }, gauche: [{ d: 3.6, l: 1.8, h: 2.3, y: 1.5 }] });
  fenetre(L, [-5.4, 2.65, 0.7], PI / 2, 1.7, 2.3, { c: "#E6DCC4", dehors: "#C9DAEC", lum: 0.85, rideau: "#C8963E" });
  // tableau noir encadré de bois, craies, éponge
  const [x, y, z] = BUREAU.tableau; bx(L, [x, y, z], [3.2, 2.05, 0.09], "#6A4226", "bois", undefined, null, undefined, "tableau"); pq(L, [x, y, z + 0.052], [2.95, 1.84], texTableauParents(), { rug: 0.95 }); B(L, [x, y - 1.05, z + 0.12], [3.0, 0.07, 0.2], "#7E5232", "bois"); for (let i = 0; i < 4; i++) B(L, [x - 0.9 + i * 0.3, y - 0.99, z + 0.13], [0.16, 0.05, 0.05], ["#F2F0E6", "#F2C96A", "#E8A09A", "#F2F0E6"][i], "mat", [0, 0.3 * i, 0]); B(L, [x + 1.1, y - 0.97, z + 0.13], [0.3, 0.1, 0.14], "#C8A25A", "tissu");
  etagere(L, repere([4.35, 0, -2.75]), [1.9, 3.9, 0.6], 7, "#5E3C24", 5); etagere(L, repere([-4.45, 0, -2.75]), [1.6, 3.4, 0.55], 31, "#5E3C24", 4);
  // table aux instruments : globe, balance, coquillage, livres
  table(L, repere([BUREAU.table[0], 0, BUREAU.table[2]]), [2.7, BUREAU.h, 0.9], "#7E5030"); pileLivres(L, [0.55, BUREAU.h, -1.4], 3, 2);
  // baromètre : boîte de bois, cadran, aiguille fine
  const Q = BUREAU.barometre; B(L, [Q[0], Q[1], Q[2]], [0.34, 1.5, 0.12], "#5A3420", "bois"); C(L, [Q[0], Q[1] + 0.32, Q[2] + 0.07], [0.66, 0.1, 0.66], "#B88E42", "metal", [PI / 2, 0, 0]); C(L, [Q[0], Q[1] + 0.32, Q[2] + 0.125], [0.54, 0.02, 0.54], "#F2EAD4", "papier", [PI / 2, 0, 0]); for (let i = 0; i < 9; i++) { const a = -2 + i * 0.5; B(L, [Q[0] + Math.sin(a) * 0.21, Q[1] + 0.32 + Math.cos(a) * 0.21, Q[2] + 0.14], [0.015, 0.06, 0.01], "#3A2A20", "mat", [0, 0, -a]); } B(L, [Q[0] + 0.05, Q[1] + 0.38, Q[2] + 0.15], [0.025, 0.24, 0.012], "#8E2A2A", "metal", [0, 0, -0.7]); C(L, [Q[0], Q[1] - 0.36, Q[2] + 0.07], [0.07, 0.6, 0.07], "#D8E2EA", "lisse");
  tapis(L, [0, 0, 0.5], [6.4, 3.0], "#5E3230", "#B98A4A"); cadre(L, [2.55, 3.35, -3.03], 0, [1.0, 0.72], texPage(1), "#5A3A22");
}
/** Le globe tourne sur son pied (`a` = angle). Taches de terre stylisées. */
export function globe(L: ListeO, p: V3, a: number, e = 1): void {
  const M = tr(null, p, [0, 0, 0], e), G = tr(M, [0, 0.62, 0], [0.38, a, 0], 1, "XYZ"); C(L, [0, 0.04, 0], [0.5, 0.08, 0.5], "#6A4226", "bois", undefined, M); C(L, [0, 0.14, 0], [0.09, 0.2, 0.09], "#B88E42", "metal", undefined, M); sp(L, [0, 0, 0], [0.78, 0.78, 0.78], "#5E8CB4", "lisse", undefined, G);
  for (const [th, ph, s] of [[0.2, 0.5, 0.3], [0.5, 0.2, 0.26], [0.35, -0.2, 0.3], [0.1, -0.55, 0.2], [2.2, 0.35, 0.32], [2.5, -0.1, 0.26], [2.0, 0.65, 0.22], [3.9, 0.3, 0.28], [4.2, 0.6, 0.34], [4.7, 0.2, 0.3], [5.3, -0.4, 0.24]] as Array<[number, number, number]>) sp(L, [Math.sin(th) * Math.cos(ph) * 0.34, Math.sin(ph) * 0.34, Math.cos(th) * Math.cos(ph) * 0.34], [s, s * 0.9, s], "#D9B26A", "papier", undefined, G);
  for (let i = 0; i < 12; i++) { const t = -PI / 2 + (i * PI) / 11; B(L, [Math.cos(t) * 0.45, 0.62 + Math.sin(t) * 0.45, 0], [0.05, 0.14, 0.05], "#B88E42", "metal", [0, 0, t], M); }
}

// ------------------------------------------------------------------ 3. La table du deuil
export const TABLE = { h: 1.12, mere: [-1.6, 0, -1.2] as V3, maria: [0, 0, -1.2] as V3, soeur: [1.6, 0, -1.2] as V3, assise: 0.46 };
export function tableDeuil(L: ListeO): void {
  piece(L, { w: 5.4, d: 3.3, h: 4.7, c: "#7E8AA0", sol: "#6A5240", soub: { h: 1.25, c: "#4E4A54", k: "bois" }, fond: [{ d: 1.1, l: 2.0, h: 2.6, y: 1.35 }] });
  fenetre(L, [-3.3, 2.65, -3.3], 0, 1.9, 2.6, { c: "#D8D4CC", dehors: "#B4C6DE", lum: 0.85, rideau: "#5E6A8A" }); givre(L, [-3.3, 2.65, -3.2], 1.8, 2.6);
  table(L, repere([0, 0, 0]), [4.5, TABLE.h, 1.5], "#6E4A30"); const n = "#C4BDB4";
  B(L, [0, TABLE.h + 0.012, 0], [4.6, 0.03, 1.6], n, "tissu"); B(L, [0, TABLE.h - 0.24, 0.79], [4.6, 0.5, 0.03], n, "tissu"); for (const s of [-1, 1]) B(L, [s * 2.29, TABLE.h - 0.24, 0], [0.03, 0.5, 1.6], n, "tissu"); for (let i = -7; i <= 7; i++) B(L, [i * 0.31, TABLE.h - 0.46, 0.812], [0.2, 0.06, 0.012], "#9A8E9C", "tissu"); B(L, [0, TABLE.h + 0.03, 0], [4.5, 0.012, 0.42], "#A8A0AC", "tissu");
  for (const p of [TABLE.mere, TABLE.maria, TABLE.soeur]) chaise(L, repere(p, 0), TABLE.assise, "#7A4E30");
  // le couvert mis pour trois : assiette creuse, cuillère, verre
  for (const p of [TABLE.mere, TABLE.maria, TABLE.soeur]) { const x = p[0], y = TABLE.h + 0.03; C(L, [x, y + 0.015, -0.42], [0.62, 0.03, 0.62], "#CBD2DC", "lisse"); C(L, [x, y + 0.045, -0.42], [0.42, 0.05, 0.42], "#B8C2D0", "lisse"); B(L, [x + 0.42, y + 0.012, -0.42], [0.05, 0.02, 0.36], "#A8ACB4", "metal"); sp(L, [x + 0.42, y + 0.02, -0.62], [0.1, 0.03, 0.14], "#A8ACB4", "metal"); }
  // la chaise de la mère : son châle posé sur le dossier, ses lunettes, sa tasse
  const m = TABLE.mere, ch = "#8A5A62"; B(L, [m[0], 1.5, m[2] - 0.47], [0.96, 0.1, 0.2], ch, "laine"); B(L, [m[0], 1.12, m[2] - 0.37], [0.92, 0.78, 0.05], ch, "laine", [-0.05, 0, 0.02]); B(L, [m[0], 1.05, m[2] - 0.57], [0.92, 0.9, 0.05], nuance(ch, 0.9), "laine"); for (let i = 0; i < 9; i++) B(L, [m[0] - 0.4 + i * 0.1, 0.68, m[2] - 0.35], [0.025, 0.16, 0.025], nuance(ch, 1.2), "laine"); B(L, [m[0] + 0.32, 1.3, m[2] - 0.33], [0.24, 0.9, 0.05], nuance(ch, 1.1), "laine", [-0.04, 0, -0.1]);
  tasse(L, [m[0] - 0.5, TABLE.h + 0.03, -0.3], "#C2B4B8", "#6A4A34"); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; B(L, [m[0] + 0.56 + s * 0.085 + Math.cos(a) * 0.06, TABLE.h + 0.05, -0.12 + Math.sin(a) * 0.06], [0.05, 0.016, 0.016], "#C09A4A", "metal", [0, -a + PI / 2, 0]); }
  // celle de la grande sœur : un ruban bleu noué au dossier, un autre posé sur l'assiette
  const s = TABLE.soeur, ru = "#4E78B8"; for (const q of [-1, 1]) { B(L, [s[0] + q * 0.14, 1.52, s[2] - 0.38], [0.26, 0.17, 0.06], ru, "tissu", [0, 0, q * 0.35]); B(L, [s[0] + q * 0.09, 1.24, s[2] - 0.37], [0.09, 0.48, 0.035], nuance(ru, 0.9), "tissu", [0, 0, q * 0.13]); B(L, [s[0] + q * 0.13, TABLE.h + 0.12, -0.42], [0.24, 0.1, 0.15], ru, "tissu", [0, q * 0.3, q * 0.2]); B(L, [s[0] + q * 0.15, TABLE.h + 0.09, -0.24], [0.07, 0.03, 0.34], nuance(ru, 0.9), "tissu", [0, q * 0.4, 0]); } sp(L, [s[0], 1.52, s[2] - 0.36], [0.12, 0.13, 0.1], nuance(ru, 1.15), "tissu"); sp(L, [s[0], TABLE.h + 0.14, -0.42], [0.1, 0.11, 0.1], nuance(ru, 1.15), "tissu");
  // horloge de parquet arrêtée, buffet
  const hx = 2.2; bx(L, [hx, 1.7, -2.95], [0.86, 3.4, 0.5], "#4E3322", "bois", undefined, null, undefined, "horloge"); C(L, [hx, 2.95, -2.68], [0.66, 0.05, 0.66], "#D8CFBA", "papier", [PI / 2, 0, 0]); B(L, [hx, 3.05, -2.64], [0.03, 0.24, 0.02], "#2A2018", "mat"); B(L, [hx + 0.07, 2.95, -2.64], [0.18, 0.03, 0.02], "#2A2018", "mat"); B(L, [hx, 1.5, -2.69], [0.5, 1.7, 0.03], "#2E2420", "lisse"); tube(L, [hx, 2.3, -2.66], [hx, 1.2, -2.66], 0.03, "#B88E42", "metal"); C(L, [hx, 1.1, -2.65], [0.26, 0.04, 0.26], "#C09A4A", "metal", [PI / 2, 0, 0]); B(L, [hx, 3.5, -2.93], [1.02, 0.2, 0.62], "#5E3E2A", "bois");
  commode(L, repere([4.2, 0, -2.7]), [1.8, 1.5, 0.8], "#5E4030"); for (let i = 0; i < 3; i++) C(L, [3.7 + i * 0.5, 1.62, -2.75], [0.42, 0.06, 0.42], "#B4BECC", "lisse", [PI / 2 - 0.25, 0, 0]);
}

// ------------------------------------------------------------------ 4. La classe
export const CLASSE = { h: 0.98, assise: 0.36, places: [[0, 0.1], [-2.5, 0.1], [2.5, 0.1], [-1.25, -1.9], [1.25, -1.9], [-3.7, -1.9], [3.7, -1.9]] as Array<[number, number]> };
export function classe(L: ListeO): void {
  piece(L, { w: 6.2, d: 4.4, h: 4.8, c: "#C49A62", sol: "#7E5C3E", soub: { h: 1.3, c: "#6A5648", k: "bois" }, gauche: [{ d: 1.6, l: 1.9, h: 2.5, y: 1.4 }, { d: 5.0, l: 1.9, h: 2.5, y: 1.4 }] });
  for (const z of [3.85, 0.45]) fenetre(L, [-6.2, 2.65, z], PI / 2, 1.8, 2.5, { c: "#E6DCC4", dehors: "#CFDDEE", lum: 0.85 });
  // au fond : tableau noir de leçon, patères et manteaux, poêle, carte roulée
  bx(L, [-1.2, 2.75, -4.2], [3.9, 2.0, 0.09], "#6A4226", "bois", undefined, null, undefined, "tableau"); pq(L, [-1.2, 2.75, -4.148], [3.7, 1.85], texTableauClasse(), { rug: 0.95 }); poele(L, [4.9, 0, -3.5], 1, "#B9A68C"); B(L, [2.6, 2.75, -4.18], [1.9, 0.12, 0.08], "#5A3A24", "bois");
  ["#5E3A3A", "#3E4E6A", "#6A5A3A", "#4E3E5A"].forEach((c, i) => { sp(L, [1.9 + i * 0.47, 2.72, -4.08], [0.1, 0.1, 0.12], "#C09A4A", "metal"); B(L, [1.9 + i * 0.47, 2.05, -4.05], [0.4, 1.25, 0.18], c, "laine", [0, 0, 0.03 * (i - 1)]); });
  // pupitres et bancs
  for (const [x, z] of CLASSE.places) { table(L, repere([x, 0, z + 0.72]), [1.7, CLASSE.h, 0.72], "#8A5E38", "bois", "pupitre"); C(L, [x + 0.68, CLASSE.h + 0.05, z + 0.86], [0.14, 0.12, 0.14], "#2A2A34", "lisse"); bx(L, [x, CLASSE.assise - 0.05, z], [1.6, 0.1, 0.56], "#7A5232", "bois", undefined, null, undefined, "banc"); for (const s of [-1, 1]) bx(L, [x + s * 0.68, (CLASSE.assise - 0.1) / 2, z], [0.1, CLASSE.assise - 0.1, 0.5], "#6A4629", "bois", undefined, null, undefined, "pied de banc"); }
  for (const [x, z] of CLASSE.places.slice(1)) { const M = tr(null, [x - 0.1, CLASSE.h + 0.035, z + 0.66], [-PI / 2, 0, 0]); livreOuvert(L, M, 0.72, "#5E3A3A", 0.08); }
  livreFerme(L, repere([-0.55, CLASSE.h, 0.86], 0.25), [0.46, 0.12, 0.6], "#3E5A7E");
}
/** Le bulletin tenu devant nous par le maître, dont on ne voit que la manche. */
export function bulletin(L: ListeO, p: V3, ry: number): void {
  const M = tr(null, p, [-0.12, ry, -0.05]); B(L, [0, 0, -0.012], [0.8, 1.0, 0.015], "#EDE3CB", "papier", undefined, M); pq(L, [0, 0, 0.002], [0.79, 0.985], texBulletin(), { M, rug: 0.95 });
  B(L, [-0.36, -0.36, -0.05], [0.24, 0.2, 0.12], "#EBC09A", "peau", [0, 0, -0.5], M); B(L, [-0.3, -0.3, 0.035], [0.14, 0.09, 0.05], "#EBC09A", "peau", [0, 0, -0.4], M); B(L, [-0.58, -0.66, -0.06], [0.3, 0.6, 0.3], "#3A3F4E", "tissu", [0, 0, -0.62], M); B(L, [-0.45, -0.49, -0.055], [0.33, 0.12, 0.33], "#E6E0D4", "tissu", [0, 0, -0.62], M);
}

// ------------------------------------------------------------------ 5. La chambre des deux sœurs
export const CHAMBRE = { lit: 0.42, assise: 0.55, carte: [0, 0.625, -0.78] as V3, boite: [0, 0.6, -0.5] as V3 };
export function chambre(L: ListeO): void {
  piece(L, { w: 4.8, d: 2.9, h: 4.5, c: "#6E6A9A", sol: "#7A5638", soub: { h: 1.15, c: "#4E3E4E", k: "bois" }, fond: [{ d: 3.6, l: 2.0, h: 2.2, y: 1.65 }] });
  fenetre(L, [-0.2, 2.75, -2.9], 0, 1.9, 2.2, { c: "#D8CDB8", dehors: "#2E4480", lum: 0.85, rideau: "#A85A4E" }); givre(L, [-0.2, 2.75, -2.8], 1.8, 2.2); C(L, [0.35, 3.25, -2.965], [0.5, 0.02, 0.5], "#F2EFD8", "lum", [PI / 2, 0, 0], null, 1.0);
  const M: M4 = tr(null, [0, 0, -0.92], [0, PI / 2, 0]); lit(L, M, [1.9, 4.6], "#6A4228", "#CFC6B6", "#7A4A58", CHAMBRE.lit); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) B(L, [-0.95 + i * 0.6, CHAMBRE.lit + 0.148, -1.55 + j * 0.62], [0.5, 0.02, 0.5], [["#C88A5A", "#5E7AA0", "#D8B56A"], ["#8E4A52", "#D8B56A", "#5E7AA0"]][i % 2][j], "tissu");
  // table de nuit, commode aux livres, robe pendue, malle
  table(L, repere([3.1, 0, -2.05]), [1.0, 1.1, 0.8], "#6E4830"); commode(L, repere([-3.7, 0, -2.3]), [1.5, 1.45, 0.75], "#6A462C"); pileLivres(L, [-3.9, 1.45, -2.3], 5, 1); pileLivres(L, [-3.35, 1.45, -2.25], 3, 3);
  B(L, [4.62, 2.9, -1.3], [0.1, 0.1, 1.5], "#4E3424", "bois"); B(L, [4.5, 2.05, -1.5], [0.18, 1.5, 0.6], "#4E7256", "laine"); B(L, [4.5, 2.05, -0.8], [0.18, 1.5, 0.6], "#56708A", "laine"); tapis(L, [0, 0, 1.1], [4.6, 1.9], "#7A3E4A", "#C8A060");
  cadre(L, [2.75, 3.05, -2.72], 0, [0.8, 0.62], texPage(2), "#5A3A22");
}
/** La petite boîte à sous, ouverte : cinq pauvres pièces. */
export function boiteSous(L: ListeO, p: V3, ry = 0): void {
  const M = tr(null, p, [0, ry, 0]), c = "#8A5A34"; B(L, [0, 0.02, 0], [0.62, 0.04, 0.44], c, "bois", undefined, M); for (const s of [-1, 1]) { B(L, [s * 0.3, 0.12, 0], [0.04, 0.22, 0.44], c, "bois", undefined, M); B(L, [0, 0.12, s * 0.21], [0.62, 0.22, 0.04], nuance(c, 1.1), "bois", undefined, M); }
  const N = tr(M, [0, 0.23, -0.22], [-1.9, 0, 0]); B(L, [0, 0.0, 0.22], [0.64, 0.05, 0.46], nuance(c, 1.05), "bois", undefined, N); B(L, [0, 0.13, 0.235], [0.1, 0.1, 0.02], "#C09A4A", "metal", undefined, M);
  ([[-0.14, 0.05, 0.03, 0.1], [0.06, 0.05, -0.06, 0.3], [0.17, 0.05, 0.08, 0.2], [0.1, 0.075, -0.02, -0.3], [-0.1, 0.05, -0.1, 0]] as Array<[number, number, number, number]>).forEach(([x, y, z, r], i) => C(L, [x, y, z], [0.13, 0.022, 0.13], i % 2 ? "#D8A84A" : "#B8743E", "metal", [r * 0.4, 0, r * 0.3], M));
}
export { ASSISE, livreFerme, versLecteur };
