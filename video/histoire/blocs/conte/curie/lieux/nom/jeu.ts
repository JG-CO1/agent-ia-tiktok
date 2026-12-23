/** Lieu « nom » : qui est là et que fait-il, plan par plan. Marie en robe noire, Pierre en costume brun (barbe courte), les savants de l'Académie, le prof de Stockholm. PUR. */
import { bavarde, type Donnees } from "../../../atelier/temps";
import { flechit, mainDe, mixP, plante, suit, trajet } from "../../../physique/mouvement";
import { ECH, FOULE, GENS, MARIE, barbe, cahier, femme, jupeLongue } from "../../commun";
import { H, K, deb, fin, type Seg } from "./coupe";
import { ENC_M, PLACES, TUBE } from "./decor1";
import { CADRE, CADRE_L, CHAIRE, HAUT_CHAIRE, TROTTOIR } from "./decor2";
import { B, C, EM, EP, F, PI, acteur, aPlat, assis, borne, chapeau, cligne, debout, etiquette, feuille, fen, k01, loc, m3, mel, parapluie, plume, plumeEnMain, sp, tient, tr, tube, alea, type ActeurM, type Face, type Pose, type Style, type V3 } from "./outils";
import { texBrevet, texComite, texMethode, texSuede } from "./toile";
import { texNom } from "../../toile";

const S = 0.46;
/** Robe noire, un peu plus claire que le noir pur (elle se détache des fonds sombres), col et ruban discrets. */
export const NOIRE: Style = { ...MARIE.noire, haut: "#34343F", bas: "#2E2E38", c2: "#7A7A88" };
/** Pierre dehors : manteau brun, chapeau. */
export const MANTEAU = "#7A6248";
const PIERRE_RUE: Style = { ...GENS.pierre, tenue: "manteau", haut: MANTEAU, bas: "#4A3E32", c2: "#D8C6A6", c3: "#4A3A2C", acc: ["chapeau"] };
const barbeP: NonNullable<ActeurM["plus"]> = (L, sq) => barbe(L, sq, GENS.pierre.poil);

// ------------------------------------------------------------------ L'Académie
const SV = GENS.savant;
const SAVANTS: Array<{ st: Style; b: "courte" | "longue" | "moustache" }> = [
  { st: { ...SV, poil: "#B8B2A8", coupe: "couronne", haut: "#3A3E4C", acc: ["noeud", "lunettes"], c3: "#2A2A34" }, b: "longue" }, { st: { ...SV, poil: "#E2DCD0", coupe: "court", haut: "#4E3A40", c3: "#7A2430" }, b: "longue" },
  { st: { ...SV, poil: "#6A4E36", coupe: "degrade", haut: "#38465C", acc: ["cravate"], c3: "#8A5A2A" }, b: "courte" }, { st: { ...SV, poil: "#9A9084", coupe: "chauve", haut: "#5A4636", acc: ["noeud"], c3: "#2A2A34" }, b: "longue" },
  { st: { ...SV, poil: "#3A2E24", coupe: "court", haut: "#46443E", acc: ["noeud"], c3: "#6A2A30" }, b: "moustache" }, { st: { ...SV, poil: "#B8763A", coupe: "degrade", haut: "#3E3E4A", acc: ["cravate"], c3: "#3A5A7A" }, b: "courte" },
];
/** Point de la plume du savant `i` (main), au temps T. */
export const plumeSavant = (i: number, T: number): V3 => { const [x, z, ry] = PLACES[i], u = (T * (0.5 + 0.06 * i) + i * 0.37) % 1, w = 0.3 * (u < 0.86 ? u / 0.86 : (1 - u) / 0.14); return loc([x, 0, z], ry, [-0.36 + w, 1.3 + 0.012 * Math.sin(T * 23 + i), 0.76 + 0.02 * Math.sin(T * 17 + i * 2)]); };
function academie(d: Donnees, T0: number, s: Seg): ActeurM[] {
  const k = K(d), fige = s === "ABS-2", T = fige ? k.attends - 0.02 : T0;
  return SAVANTS.map(({ st, b }, i) => {
    const [x, z, ry] = PLACES[i], p: V3 = [x, 0, z], ecrit = !(fige && (i === 1 || i === 2)), m = plumeSavant(i, T), leve = Math.sin(T * 0.9 + i * 1.7) > 0.72, bout = i > 3;
    const md: V3 = ecrit ? m : loc(p, ry, i === 1 ? [-0.62, 1.95, 0.62] : [-0.5, 1.62, 0.66]), lt = bout ? (i === 4 ? -0.62 : 0.62) : 0;
    const f: Face = fige ? (i === 1 ? F("joie", "haut", "rire") : i === 2 ? F("plisse", "plat", "sourire", [0.4, 0]) : F("bas", "plat", "ferme", [0, 0.6])) : leve ? F("normal", i % 2 ? "haut" : "plat", i % 3 ? "sourire" : "pince", [i < 2 ? 0.6 : -0.6, 0]) : F("bas", i % 2 ? "plat" : "haut", i % 3 === 1 ? "sourire" : "pince", [0, 0.7]);
    return assis(T, `savant${i}`, st, f, p, ry, S, {
      md, mg: loc(p, ry, [0.4, 1.29, 0.66]), g: i * 2.1, tete: [lt + (leve ? (i < 2 ? 0.3 : -0.3) : 0.04 * Math.sin(T + i)), leve || fige ? 0.02 : 0.24, 0.03 * Math.sin(T * 0.8 + i)], torse: 0.09,
      plus: (L, sq) => { barbe(L, sq, st.coupe === "chauve" ? "#A8A094" : st.poil, b); plume(L, ecrit ? plumeEnMain(m, ry, 1.215, 1.15) : tr(null, [md[0], md[1] - 0.12, md[2] + 0.1], [-0.3, 0, -0.5], 1.15), ["#8A3A2E", "#22242C", "#7A5A2A", "#2E4468"][i % 4]); },
    });
  });
}

// ------------------------------------------------------------------ Le retour dans la lettre : elle, au chaudron, au tableau, devant la ligne vide
/** Chaudron du monde de papier (sol). */
export const CHAUD: V3 = [-1.32, 0, 1.02], CH_R = 0.86;
/** Barre de fer : [bas dans le minerai, main droite, main gauche, haut]. */
export function barre(T: number): [V3, V3, V3, V3] {
  const a = T * 3.6, dx = 0.09 * Math.cos(a), dz = 0.07 * Math.sin(a), R: V3 = [-0.24 + dx, 1.42, 0.6 + dz], G: V3 = [0.24 + dx * 0.6, 1.83, 0.52 + dz * 0.6], q: V3 = [G[0] - R[0], G[1] - R[1], G[2] - R[2]];
  return [[R[0] - q[0] * 1.3, R[1] - q[1] * 1.3, R[2] - q[2] * 1.3], R, G, [G[0] + q[0] * 1.35, G[1] + q[1] * 1.35, G[2] + q[2] * 1.35]];
}
function papier(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d);
  if (s === "ABS-3") { const [bas, R, G, haut] = barre(T); return [tient(T, "marie", MARIE.labo, F("plisse", "colere", "force"), [0, 0, 0], 0.08, { femme: true, ech: EM, mg: G, md: R, torse: 0.16 + 0.05 * Math.sin(T * 3.6), roulis: 0.05 * Math.cos(T * 3.6), tete: [-0.24, 0.1, 0.03], fort: 0.5, plus: (L) => tube(L, bas, haut, 0.085, "#5A5C64", "metal") })]; }
  if (s === "ABS-4") { const e = k01(T, k.mot + 0.1, k.mot + 1.0), md: V3 = [mel(2.2, 1.95, e), mel(2.35, 2.5, e), -0.72]; return [tient(T, "marie", MARIE.labo, T > k.mot + 0.9 ? F("joie", "haut", "sourire") : F("normal", "doux", "doux", [-0.6, 0]), [2.95, 0, -0.35], -0.3, { femme: true, ech: EM, md, tete: [mel(-0.35, 0.18, k01(T, k.mot + 0.7, k.mot + 1.1)), 0, 0.03], torse: 0.03, plus: (L) => C(L, [md[0] - 0.05, md[1] + 0.03, md[2] - 0.05], [0.07, 0.26, 0.07], "#FFFFFF", "mat", [0.9, 0, 0.5]) })]; }
  const c: V3 = [0, 1.5, 0.66], o = 0.02 * Math.sin(T * 2.3);
  return [tient(T, "marie", NOIRE, F("grand", "colere", "pince", [0, 0.1]), [0, 0, 0], 0, { femme: true, ech: EM, mg: [0.56, c[1] + o, 0.6], md: [-0.56, c[1] + o, 0.6], tete: [0.05 * Math.sin((T - k.pasSonNom) * 7) * k01(T, k.pasSonNom - 0.4, k.pasSonNom), 0.03, 0.05], plus: (L) => etiquette(L, tr(null, [c[0], c[1] + o, 0.78], [-0.12, 0, 0.02]), 1.36, texNom("Marie Curie", 0, { vide: true })) })];
}

// ------------------------------------------------------------------ Stockholm
function stockholm(d: Donnees, T: number): ActeurM[] {
  const k = K(d), p: V3 = [0, 0, -1.5], pose = k01(T, k.repose, k.repose + 0.5), prend = k01(T, k.prend, k.prend + 0.4), ecr = k01(T, k.ecritM - 0.35, k.ecritM), choc = k01(T, k.abuse - 0.75, k.abuse - 0.45);
  // la lettre reçue : tenue à deux mains, puis reposée à sa gauche
  const L0 = m3([0, 1.62 - 0.12 * choc, -0.86], [0.5, 1.2, -0.52], pose), M = tr(null, L0, [mel(0.62, -PI / 2 + PI, pose), 0, 0.02], 1, "YXZ"), tenue = 1 - pose;
  const g: V3 = m3([0.33, 1.52 - 0.1 * choc, -0.88], [0.72, 1.26, -0.72], pose), d0: V3 = [-0.33, 1.52 - 0.1 * choc, -0.88], pl: V3 = [ENC_M[0] + 0.02, 1.62, ENC_M[2] - 0.1];
  const u = ((T - k.ecritM) * 0.9) % 1, ec: V3 = [-0.42 + 0.42 * u, 1.29 + 0.01 * Math.sin(T * 22), -0.68], dr = tenue > 0.98 ? d0 : m3(m3(d0, pl, prend), ec, ecr);
  const relit = fen(T, k.repose + 0.5, k.repose + 0.7, k.prend - 0.15, k.prend), f: Face = T < k.abuse - 0.6 ? F("bas", "plat", "pince", [Math.sin(T * 2.2) * 0.6, 0.5]) : T < k.repose + 0.2 ? F("grand", "colere", T > k.abuse - 0.1 ? "pince" : "o", [0, 0.1]) : prend < 0.5 ? F(relit > 0.5 ? "bas" : "normal", "colere", "pince", [0.6, 0.5]) : F(ecr > 0.6 ? "bas" : "plisse", "colere", "force", [-0.3, 0.6]);
  return [assis(T, "mittag", GENS.mittag, f, p, 0, S, {
    mg: g, md: dr, torse: mel(0.02, 0.14, ecr) - 0.07 * choc * (1 - pose), tete: [mel(0, 0.3, relit) - 0.22 * ecr + 0.1 * Math.sin((T - k.abuse) * 11) * fen(T, k.abuse - 0.2, k.abuse, k.abuse + 0.5, k.abuse + 0.75), mel(0.2, -0.03, choc) + 0.2 * relit + 0.2 * ecr, 0.02],
    plus: (L, sq) => { barbe(L, sq, GENS.mittag.poil, "courte"); feuille(L, M, [0.68, 0.9], tenue < 0.4 ? null : null, "#F4EAD2"); if (tenue < 0.5) for (let i = 0; i < 7; i++) B(L, [0.5, 1.214, -0.86 + i * 0.1], [0.46 - 0.05 * (i % 3), 0.004, 0.018], "#34406A", "mat"); else for (let i = 0; i < 7; i++) B(L, [0, 0.32 - i * 0.1, 0.01], [0.46 - 0.05 * (i % 3), 0.018, 0.004], "#C2B898", "mat", undefined, M);
      plume(L, prend < 0.95 && ecr <= 0 ? tr(null, [ENC_M[0], ENC_M[1] + 0.2, ENC_M[2]], [-0.1, 0, -0.16]) : ecr > 0.3 ? plumeEnMain(dr, 0, mel(1.4, 1.2, k01(ecr, 0.3, 1))) : tr(null, [dr[0], dr[1] - 0.2, dr[2] + 0.1], [-0.2, 0, -0.2]), "#2E4468"); },
  })];
}

// ------------------------------------------------------------------ Chez les Curie, 1903
export const FEUILLE_P: V3 = [-0.72, 1.195, -0.38], FEUILLE_M: V3 = [0.66, 1.195, -0.42];
/** Centre de la lettre au comité (elle glisse vers Marie). */
export const feuilleComite = (d: Donnees, T: number): V3 => m3(FEUILLE_P, FEUILLE_M, k01(T, K(d).pousse, K(d).pousse + 0.75));
function comite(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), pp: V3 = [-0.82, 0, -1.48], pm: V3 = [1.02, 0, -1.42], un = s === "COM-1", voit = k01(T, k.regarde - 0.35, k.regarde + 0.1), pousse = k01(T, k.pousse - 0.25, k.pousse), q = feuilleComite(d, T), fini = k01(T, k.pousse + 0.7, k.pousse + 1.0), deux = k01(T, k.deux - 0.2, k.deux + 0.15);
  const u = ((T - k.ecritP) * 0.8 + 0.1) % 1, main: V3 = [FEUILLE_P[0] - 0.24 + 0.42 * u, 1.3 + 0.01 * Math.sin(T * 21), FEUILLE_P[2] - 0.06], tp: V3 = [pm[0], 2.0, pm[2]];
  const lettre = m3([pp[0] + 0.04, 1.62, -0.82], [pp[0] + 0.04, 1.44, -0.86], voit), M = tr(null, lettre, [0.55, 0, 0.03], 1, "YXZ");
  const pierre = un
    ? tient(T, "pierre", GENS.pierre, voit < 0.5 ? F(T > k.lit + 0.45 ? "grand" : "bas", "inquiet", T > k.lit + 0.45 ? "o" : "ferme", [Math.sin(T * 2) * 0.4, 0.5]) : F("normal", "inquiet", "pince", [0.7, 0.1]), pp, 0, { ech: EP, mg: [lettre[0] + 0.34, lettre[1] - 0.06, lettre[2]], md: [lettre[0] - 0.34, lettre[1] - 0.06, lettre[2]], tete: [mel(0, 0.62, voit), mel(0.26, 0.06, voit), 0], plus: (L, sq, t) => { barbeP(L, sq, t); feuille(L, M, [0.66, 0.88], null, "#D4E0EA"); for (let i = 0; i < 7; i++) B(L, [0, 0.3 - i * 0.1, 0.012], [0.46 - 0.05 * (i % 3), 0.018, 0.004], "#AEBECC", "mat", undefined, M); } })
    : tient(T, "pierre", GENS.pierre, s === "COM-2" ? F("bas", "colere", "pince", [0, 0.6]) : deux > 0.5 ? F("joie", "doux", "sourire") : F("normal", "doux", "sourire", [0.7, 0.2]), pp, 0, { ech: EP, torse: mel(0.34, 0.26, fini), y: -0.05, md: s === "COM-2" ? main : [pp[0] - 0.28, 1.27, -0.68], mg: s === "COM-2" ? [FEUILLE_P[0] + 0.3, 1.27, -0.5] : [Math.min(0.24, mel(FEUILLE_P[0] + 0.3, q[0] - 0.28, pousse)), 1.26, -0.52], tete: s === "COM-2" ? [0.02, -0.02 + 0.04 * Math.sin(T * 3), 0] : [mel(0.6, 0.12, deux), mel(-0.12, -0.2, deux), 0.04 * deux], plus: (L, sq, t) => { barbeP(L, sq, t); if (s === "COM-2") plume(L, plumeEnMain(main, 0, 1.21)); } });
  const leve = un ? 0 : k01(T, k.pousse + 0.15, k.pousse + 0.5), mm: V3 = [pm[0] - 0.3 + 0.12 * Math.sin(T * 3.1), 1.29, -0.72];
  const marie = assis(T, "marie", NOIRE, un ? F("bas", "plat", "ferme", [0, 0.7]) : deux > 0.5 ? F("joie", "doux", "sourire") : leve > 0.5 ? F(T > k.ensemble - 0.2 ? "grand" : "normal", "haut", T > k.ensemble - 0.2 ? "doux" : "ferme", [-0.7, 0]) : F("bas", "plat", "ferme", [-0.4, 0.6]), pm, 0, S, { femme: true, ech: EM, md: mel(leve, 0, 0) > 0.5 ? [0.62, 1.28, -0.7] : mm, mg: [1.32, 1.28, -0.72], tete: [mel(-0.05, -0.6, leve) + 0.52 * deux, mel(0.3, -0.12, leve) + 0.08 * deux, -0.04 * deux], torse: 0.08, plus: (L) => { if (un || leve < 0.3) plume(L, plumeEnMain(mm, 0, 1.3 - 0.06), "#22242C"); } });
  return [pierre, marie];
}

// ------------------------------------------------------------------ Le nom en or
export const PLACE_OR: V3 = [0, 0, 0.7];
function or(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), un = s === "NOB-1", trois = s === "NOB-3", o = trois ? k01(T, k.medaille - 0.6, k.medaille) : 0;
  const f = un ? F(T > k.nom0 + 0.7 ? "grand" : "bas", "haut", T > k.nom0 + 0.9 ? "o" : "ferme", [0, 0.6]) : s === "NOB-2" ? (T > k.premiere + 0.15 ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : F("grand", "haut", "doux", [0, 0.3], ["joues"])) : F("joie", "doux", "sourire", [0, 0], ["joues"]);
  return [tient(T, "marie", NOIRE, f, PLACE_OR, 0, { femme: true, ech: EM, tete: [0.03 * Math.sin(T), un ? 0.22 : mel(0.12, -0.06, k01(T, k.vague, k.premiere)), 0], bg: [-0.12 - 0.5 * o, 0.08 + 0.55 * o, -0.25], bd: [-0.12 - 0.5 * o, 0.08 + 0.55 * o, -0.25], fort: 0.2 })];
}

// ------------------------------------------------------------------ Le brevet
const FO = (i: number): Style => ({ ...SV, peau: FOULE.peau[i % 4], poil: FOULE.poil[(i * 5 + 1) % 6], haut: ["#4A5268", "#6A5244", "#3E4A5E", "#7A4A44", "#54604A", "#5E5468", "#6A5A48"][i % 7], coupe: i % 3 ? "court" : "degrade", acc: i % 2 ? ["chapeau"] : ["noeud"], c3: ["#2A2A32", "#5A2A30", "#3A3028"][i % 3], c2: "#D8D0C0" });
const PF: V3[] = [[-2.75, 0, 1.95], [-0.92, 0, 1.78], [0.92, 0, 1.78], [2.75, 0, 1.95], [-1.98, 0, 3.55], [0.0, 0, 3.45], [1.98, 0, 3.55]];
export const PILE: V3 = [-1.18, 1.18, 0.05], ROCHE: V3 = [0.42, 1.18, 0.2];
function brevet(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), A: ActeurM[] = [];
  if (s === "BRE-1") {
    PF.forEach((p, i) => { const loin = i > 3, r = loin ? 1 : k01(T, a - 0.3 + 0.12 * i, a + 0.35 + 0.12 * i), e = [1.0, 1.05, 0.98, 1.04, 1.12, 1.14, 1.1][i], ry = PI + Math.atan2(p[0], p[2] - TUBE[2]) * 0.55, tr0 = 0.05 * Math.sin(T * 6 + i * 2), m = (c: number): V3 => (loin ? [p[0] * 0.97 - c * 0.6, 2.95 + 0.12 * Math.sin(T * 5 + i + c), 2.86] : [p[0] * 0.52 - c * 0.3, 1.72 + 0.14 * (i % 2) + tr0, 1.02 + 0.03 * c]);
      const f = [F("grand", "haut", "o"), F("joie", "haut", "rire"), F("grand", "inquiet", "rire"), F("plisse", "haut", "sourire")][i % 4];
      A.push(tient(T, `curieux${i}`, FO(i), f, p, ry, { ech: e, g: i * 3, regard: [TUBE[0], 1.9, TUBE[2]], torse: 0.1 + 0.1 * r, mg: loin || i !== 3 ? m(1) : undefined, md: loin || i !== 0 ? m(-1) : undefined, kg: r, kd: r * (i % 2 ? 1 : 0.9), ouv: i % 4 === 3 ? 0 : bavarde(T, a, a + 9, i), plus: (L, sq) => { if (i % 3 !== 2) barbe(L, sq, FO(i).poil, i % 2 ? "moustache" : "courte"); } })); });
    return A;
  }
  const pp: V3 = [-0.96, 0, -1.46], pm: V3 = [0.96, 0, -1.46], non = fen(T, k.non - 0.42, k.non - 0.3, k.non + 0.42, k.non + 0.6), sec = Math.sin((T - k.non) * 13) * 0.3 * non, don = s === "BRE-3" ? k01(T, k.methode - 0.1, k.methode + 0.3) : 0;
  if (s === "BRE-2" || s === "BRE-3") {
    const arg = s === "BRE-2" ? k01(T, k.billets, k.argent) : 0, br = fen(T, k.brevet - 0.5, k.brevet - 0.1, k.billets, k.billets + 0.4), choix = s === "BRE-3";
    A.push(tient(T, "pierre", GENS.pierre, choix ? (don > 0.4 ? F("joie", "doux", "sourire", [0.6, 0]) : F("ferme", "plat", "pince")) : arg > 0.4 ? F("grand", "haut", "o", [-0.5, 0.7]) : F("normal", "inquiet", "pince", [0.6, 0.6]), pp, 0, { ech: EP, mg: [-0.5, 1.27, -0.72], md: choix ? [-1.36, 1.3, -0.72] : [-1.44, 1.27, -0.76], tete: choix ? [sec + 0.4 * don, 0.02 - 0.04 * don, 0] : [mel(0.34, -0.34, arg), 0.24, 0], torse: 0.1, plus: barbeP }));
    A.push(tient(T, "marie", NOIRE, choix ? (don > 0.4 ? F("joie", "doux", "sourire", [-0.6, 0]) : F("ferme", "plat", "pince")) : br > 0.5 ? F("bas", "plat", "pince", [0.5, 0.6]) : F("normal", "inquiet", "ferme", [-0.6, 0.6]), pm, 0, { femme: true, ech: EM, md: [0.52, 1.26, -0.72], mg: choix ? [1.32, 1.27, -0.72] : [1.42, 1.27, -0.74], tete: choix ? [-sec - 0.36 * don, 0.02, 0] : [mel(-0.36, 0.3, br), 0.22, 0], torse: 0.08 }));
    return A;
  }
  if (s === "BRE-4") {
    const u = k01(T, a - 0.2, a + 0.5), t = 0.05 * Math.sin(T * 2.2);
    for (const [id, st, p, e, x] of [["pierre", GENS.pierre, pp, EP, -1], ["marie", NOIRE, pm, EM, 1]] as Array<[string, Style, V3, number, number]>) A.push(tient(T, id, st, F("joie", "haut", "sourire"), p, 0, { femme: x > 0, ech: e, mg: [p[0] + 0.52, mel(1.4, 1.62, u) + t, -0.68], md: [p[0] - 0.52, mel(1.4, 1.62, u) - t, -0.68], tete: [0.08 * Math.sin(T * 1.6 + x), -0.34, 0], torse: 0.1, plus: (L, sq, tt) => { if (x < 0) barbeP(L, sq, tt); for (const q of [-1, 1]) feuille(L, tr(null, [p[0] + q * 0.6, mel(1.4, 1.62, u) + (q > 0 ? t : -t) + 0.03, -0.38], [-1.18, q * 0.12, 0], 1, "YXZ"), [0.62, 0.85], texMethode(q > 0 ? 1 : 0)); } }));
    return A;
  }
  // BRE-5 : la bourse retournée au-dessus de la table
  const v = k01(T, k.peine - 0.5, k.peine - 0.05), sec2 = 0.05 * Math.sin(T * 26) * fen(T, k.peine, k.peine + 0.1, k.payer + 0.1, k.payer + 0.3), br: V3 = [-0.6, mel(1.55, 1.92, v) + sec2, -0.62], sou = k01(T, k.payer + 0.15, k.payer + 0.45);
  A.push(tient(T, "pierre", GENS.pierre, sou > 0.5 ? F("normal", "haut", "sourire", [0.7, 0]) : F("bas", "inquiet", "o", [0.2, 0.6]), pp, 0, { ech: EP, mg: br, md: [-1.32, 1.27, -0.74], tete: [mel(0.12, 0.46, sou), mel(0.2, 0.0, sou), 0.05 * sou], torse: 0.1, plus: (L, sq, t) => { barbeP(L, sq, t); const M = tr(null, [br[0] + 0.02, br[1] - 0.1, br[2] + 0.2], [0, 0, mel(0, PI, v)]); sp(L, [0, -0.08, 0], [0.3, 0.32, 0.22], "#8A5A34", "cuir", undefined, M); C(L, [0, 0.09, 0], [0.13, 0.07, 0.13], "#D8B45A", "cuir", undefined, M); C(L, [0, 0.16, 0], [0.22, 0.08, 0.16], "#7A4E2C", "cuir", undefined, M); } }));
  A.push(tient(T, "marie", NOIRE, sou > 0.5 ? F("joie", "doux", "sourire", [-0.6, 0]) : F("bas", "inquiet", "pince", [-0.4, 0.6]), pm, 0, { femme: true, ech: EM, md: [0.58, 1.27, -0.68], mg: [1.34, 1.27, -0.7], tete: [mel(-0.24, -0.44, sou), mel(0.22, 0.02, sou), -0.04 * sou], torse: 0.12 }));
  return A;
}

// ------------------------------------------------------------------ 1904, Ève
export const BERCEAU: V3 = [0.1, 0, 0.35];
const IRENE: Style = { peau: "#F2D0B0", iris: "#6E7E6A", poil: "#8A6238", coupe: "tresses", tenue: "chemise", haut: "#7E4A5E", bas: "#7E4A5E", pied: "#3A2A22", c2: "#F4ECDC", c3: "#E8C890" }, BEBE: Style = { peau: "#F6D8C0", iris: "#5A7486", poil: "#8A5E38", coupe: "meche", tenue: "pyjama", haut: "#F2EADC", bas: "#F2EADC", pied: "#F2EADC", c2: "#E8C8A8" };
export const balance = (T: number) => 0.05 * Math.sin(T * 2.0);
function eve(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), b = balance(T), [x, , z] = BERCEAU, ri = k01(T, k.eve - 0.15, k.eve + 0.15), pi: V3 = [x - 1.32, 0, z + 0.3], ei = 0.62;
  const M = tr(null, [x, 0, z], [0, 0, b]), pb = tr(M, [0.02, 0.62, 0.12], [0, 0, 0]).elements, bebe = acteur("eve", [pb[12], pb[13], pb[14]], 0, 0.36, { ...debout(T), bg: [-2.2 + 0.5 * Math.sin(T * 5), 0.35, -0.9], bd: [-2.0 + 0.5 * Math.sin(T * 4.3 + 1), 0.35, -0.9], jg: [-0.2], jd: [-0.2], tete: [0.12 * Math.sin(T * 1.3), 0.34, b] }, BEBE, ri > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F(cligne(T, 2) ? "ferme" : "grand", "haut", "o", [-0.3, 0], ["joues"]), { rx: -0.92, etat: { fond: true, enLair: true, touche: ["irene", "marie"] } });
  return [
    bebe,
    tient(T, "irene", IRENE, s === "EVE-2" && T > k.eve - 0.2 ? F("joie", "haut", "rire", [0.7, 0.3], ["joues"]) : F("grand", "haut", "sourire", [0.7, 0.5], ["joues"]), pi, 0.72, { femme: true, ech: ei, torse: 0.22, md: loc(pi, 0.72, [-0.2, 1.02, 0.5]), mg: [x - 0.72, 1.06 + b * 0.6, z + 0.28], tete: [-0.12, 0.12, 0.08], touche: ["eve"] }),
    tient(T, "marie", NOIRE, cligne(T, 5) ? F("ferme", "doux", "sourire") : F("bas", "doux", "sourire", [-0.2, 0.6]), [x + 0.86, 0, z - 1.42], -0.18, { femme: true, ech: EM, torse: 0.2, md: [x + 0.42, 1.12, z - 0.72], mg: [x + 1.12, 1.14, z - 0.78], tete: [-0.16, 0.26, 0] }),
    tient(T, "pierre", GENS.pierre, F("joie", "doux", "sourire", [0.3, 0.3]), [x - 0.86, 0, z - 1.6], 0.16, { ech: EP, tete: [0.12, 0.28, -0.04], torse: 0.1, mg: [x - 0.42, 1.14, z - 0.84], bd: [-0.25, 0.1, -0.35], plus: barbeP }),
  ];
}

// ------------------------------------------------------------------ 19 avril 1906
const solRue = (x: number) => (Math.abs(x) > TROTTOIR ? 0.1 : 0);
/** Passants : [côté, z de départ, sens, vitesse, femme]. */
const PASSANTS: Array<[number, number, number, number, boolean]> = [[-6.1, -14, 1, 1.9, true], [6.1, -19, 1, 2.1, false], [-6.1, -18, -1, 2.0, false], [6.1, -21.5, -1, 1.8, true], [-6.1, -1.5, 1, 1.7, false], [6.2, 1.7, 1, 1.5, true]];
const tenirPara: Partial<Pose> = { bd: [-0.62, 0.1, -1.5] };
const avecPara = (c: string, plus?: ActeurM["plus"], pen = 0): ActeurM["plus"] => (L, sq, T) => { plus?.(L, sq, T); const e = mainDe(sq, "d").elements; parapluie(L, tr(null, [e[12], e[13], e[14]], [0.05 + pen, 0.4, 0.05 * Math.sin(T * 2)]), c, 1); };
export const PAS_PIERRE = (d: Donnees) => trajet([[-5.35, -6.2], [-4.3, -5.2], [1.9, 1.0]], deb(d, "RUE-2") - 1.3, 2.05);
function rue(d: Donnees, T: number, s: Seg): ActeurM[] {
  if (s === "RUE-4") return [];
  const k = K(d), a0 = deb(d, "RUE-1"), A: ActeurM[] = [];
  if (s === "RUE-3") {
    // de près : la semelle part d'un coup sur le pavé mouillé (cadre sous le genou)
    const g = k01(T, k.glisse - 0.04, k.glisse + 0.3), av = k01(T, deb(d, s) - 0.35, k.glisse - 0.06), p: V3 = [0, 0, mel(-0.34, 0, av)], ry = 0, b = debout(T);
    const q: Pose = { ...b, y: -0.06 - 0.2 * g, torse: 0.04 - 0.3 * g, jg: [mel(-0.42, -1.0, g), 0.02, mel(0.18, 0.12, g)], jd: [mel(0.36, 0.16, g), 0.02, mel(0.3, 0.75, g)], pg: mel(-0.18, -0.55, g), pd: mel(0.35, 0.5, g), bg: [-0.4 - 1.4 * g, 0.4, -0.3], bd: [-0.4 - 1.2 * g, 0.5, -0.3] };
    A.push(acteur("pierre", p, ry, EP, q, PIERRE_RUE, F("grand", "inquiet", "o"), { plus: barbeP, etat: { glisse: true, enLair: true } }));
    return A;
  }
  if (s === "RUE-1" || s === "RUE-2") {
    const j = PAS_PIERRE(d), m = suit(j, T, EP, solRue, { haut: tenirPara });
    A.push(acteur("pierre", m.p, m.ry, EP, { ...m.pose, tete: [0.08 * Math.sin(T * 0.8), 0.16, 0] }, PIERRE_RUE, cligne(T, 1) ? F("ferme", "plat", "ferme") : F("normal", "inquiet", "ferme", [0.2, 0.5]), { plus: avecPara("#23252F", barbeP) }));
  }
  PASSANTS.forEach(([x, z, v, u, fem], i) => {
    if (s === "RUE-2" && (i === 0 || i === 4)) return;
    const l = s === "RUE-5", ech = fem ? 0.96 : 1.02, st: Style = { ...(fem ? GENS.maman : SV), peau: FOULE.peau[i % 4], poil: FOULE.poil[i % 6], haut: ["#6A4A5E", "#4A4E5E", "#5E4E40", "#4E5E7A", "#54484A", "#7A4E44"][i], bas: ["#5A3E50", "#3A3A44", "#4A3E34", "#42506A", "#3A3638", "#6A443C"][i], c2: "#D8D0C0", c3: "#2A2A32", tenue: "manteau", acc: fem ? [] : ["chapeau"] };
    if (l) { if (i > 3) return; const zz = -13.5 - i * 2.6, p: V3 = [x, 0.1, zz], b = plante(p, 0, ech, { ...debout(T, i), ...tenirPara }); A.push(acteur(`passant${i}`, p, 0, ech, b, st, F("grand", "inquiet", "o"), { figurant: true, plus: avecPara(["#5A2E3A", "#2A2C36", "#33405A", "#6A4A34"][i], fem ? (L, sq, t) => jupeLongue(L, sq, t, st.bas) : undefined) })); return; }
    const m = suit(trajet([[x, z], [x, z + v * 16]], a0 - 1.5, u), T, ech, solRue, { haut: tenirPara });
    A.push(acteur(`passant${i}`, m.p, m.ry, ech, m.pose, st, F("normal", "plat", "ferme"), { figurant: true, plus: avecPara(["#5A2E3A", "#2A2C36", "#33405A", "#6A4A34", "#2A2C36", "#4A2E52"][i], fem ? (L, sq, t) => jupeLongue(L, sq, t, st.bas) : undefined) }));
  });
  void k;
  return A;
}

// ------------------------------------------------------------------ Seule
export const COIN: V3 = [1.12, 0, -2.92];
function seule(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s);
  if (s === "SEU-1") { const u = k01(T, a - 0.2, a + 0.9); return [tient(T, "marie", NOIRE, u > 0.55 ? F("ferme", "triste", "triste", [0, 0], ["cernes"]) : F("bas", "triste", "ferme", [0.6, 0.3], ["cernes"]), COIN, 0.5, { femme: true, ech: EM, mg: [1.8, mel(1.5, 1.62, u), -3.28], md: [1.62, mel(1.36, 1.44, u), -2.42], tete: [mel(0.24, 0.12, u), mel(0.16, 0.34, u), -0.16 * u], torse: 0.06 + 0.03 * u, fort: 0.3 })]; }
  const p: V3 = [0.92, 0, -1.42];
  if (s === "SEU-2") return [assis(T, "marie", NOIRE, F("bas", "triste", "ferme", [-0.7, 0.4], ["cernes"]), p, 0, S, { femme: true, ech: EM, md: [0.5, 1.27, -0.7], mg: [1.3, 1.27, -0.72], tete: [-0.52, 0.2, -0.04], torse: 0.1 })];
  const u = k01(T, k.fait - 0.75, k.fait - 0.2);
  return [assis(T, "marie", NOIRE, u > 0.5 ? F("normal", "doux", "ferme", [0, 0], ["cernes"]) : F("bas", "triste", "ferme", [0, 0.6], ["cernes"]), p, 0, S, { femme: true, ech: EM, md: [0.6, 1.27, -0.7], mg: [1.24, 1.27, -0.7], tete: [mel(-0.16, 0, u), mel(0.3, -0.02, u), 0], torse: mel(0.13, 0.03, u) })];
}

// ------------------------------------------------------------------ L'amphi
export const DEVANT_PORTE: V3 = [3.95, 0, 1.12];
/** Décalage de l'étiquette « Marie Curie » (0 = en place). */
export const glisseNom = (d: Donnees, T: number): number => 1.32 * (1 - k01(T, K(d).poste + 0.75, K(d).sorbonne + 0.05));
export const MARCHE = (d: Donnees) => trajet([[-8.0, -2.3], [-0.2, -2.22]], K(d).entre - 0.75, 2.5, { ryFin: 0.2 });
export const CAHIER: V3 = [0, HAUT_CHAIRE, CHAIRE[2] - 0.12];
function sorbonne(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), face = (u: number): Face => (u > 0.5 ? F("normal", "doux", "ferme", [0, 0]) : F("bas", "triste", "ferme", [0, 0.6]));
  if (s === "AMP-1") {
    const g = glisseNom(d, T), pr = k01(T, k.poste + 0.2, k.poste + 0.7), md: V3 = [CADRE[0] + CADRE_L / 2 + 0.05 + Math.min(g, 0.34), CADRE[1] - 0.04, 0.5], A = [tient(T, "marie", NOIRE, g < 0.05 ? F("normal", "doux", "doux", [-0.5, 0]) : F("normal", "triste", "ferme", [-0.7, 0]), DEVANT_PORTE, -0.62, { femme: true, ech: EM, md, kd: pr, tete: [mel(-0.3, -0.12, k01(T, k.sorbonne, k.sorbonne + 0.4)), 0.02, 0], mg: loc(DEVANT_PORTE, -0.62, [0.42, 1.32, 0.5]), plus: (L) => cahier(L, tr(null, loc(DEVANT_PORTE, -0.62, [0.22, 1.36, 0.6]), [PI / 2 - 0.2, -0.62, 0.1], 0.8, "YXZ"), 0, 0.9, "#3A3440") })];
    // deux étudiants au fond du couloir
    [[-5.4, 1.9, 0.9], [-7.0, 2.6, 1.3]].forEach(([x, z, r], i) => A.push(tient(T, `etudiant${i}`, { ...SV, poil: ["#3A2E24", "#B8763A"][i], haut: ["#4E5A70", "#6A5244"][i], coupe: "degrade", acc: ["cravate"] }, F("normal", "haut", "ferme", [0.5, 0]), [x, 0, z], r, { figurant: true, tete: [0, 0, 0] })));
    return A;
  }
  if (s === "AMP-2") { const m = suit(MARCHE(d), T, EM, () => 0, { amp: 0.5, haut: { bg: [-0.5, 0.05, -1.35] } }); return [femme("marie", m.p, m.ry, EM, { ...m.pose, tete: [0.1, 0.04, 0] }, NOIRE, F("normal", "doux", "ferme", [0.2, 0]), { plus: (L, sq) => { const e = mainDe(sq, "g").elements; cahier(L, tr(null, [e[12] + 0.06, e[13] - 0.16, e[14] - 0.34], [0, m.ry - PI / 2, PI / 2 - 0.1]), 0, 0.86, "#3A3440"); } })]; }
  const p: V3 = [0, 0, -2.12];
  if (s === "AMP-3") { const u = k01(T, k.cahier - 0.45, k.cahier), q = m3([0, 1.86, -1.38], CAHIER, u), l = k01(T, k.cahier + 0.25, k.cahier + 0.6); return [tient(T, "marie", NOIRE, F("bas", "triste", "ferme", [0, 0.7]), p, 0, { femme: true, ech: EM, torse: mel(0.12, 0.22, u), y: -0.03 * u, mg: [q[0] + 0.52 - 0.1 * l, q[1] + 0.09 + 0.02 * l, q[2] - 0.1], md: [q[0] - 0.52 + 0.24 * l, q[1] + 0.09 + 0.03 * l, q[2] - 0.1 + 0.1 * l], tete: [0, 0.2, 0], plus: (L) => cahier(L, tr(null, [q[0] - 0.42, q[1], q[2]]), 0, 1.24, "#3A3440") })]; }
  const u = k01(T, k.leve - 0.05, k.leve + 0.42), parle = T > k.parle - 0.05 ? bavarde(T, k.parle - 0.05, fin(d, "AMP-5"), 2) : 0;
  const geste = k01(T, k.prof - 0.4, k.prof + 0.1);
  const b = tient(T, "marie", NOIRE, u < 0.45 ? face(0) : F(cligne(T, 3) && s === "AMP-5" ? "ferme" : "normal", "doux", "doux", [0, 0]), p, 0, { femme: true, ech: EM, torse: mel(0.14, 0.02, u), md: m3([-0.44, 1.41, -1.3], [-0.72, 1.75, -1.42], geste), mg: [0.46, 1.41, -1.3], tete: [0.06 * Math.sin(T * 1.4) * u, mel(0.36, -0.06, u), 0], ouv: parle, plus: (L) => cahier(L, tr(null, [0, HAUT_CHAIRE, CAHIER[2]]), 1, 1.0, "#3A3440") });
  return [b];
}

/** Tous les acteurs du lieu à l'instant T. */
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = H.seg(d, T), g = s.slice(0, 3);
  if (s === "LET-1" || s === "LET-2" || s === "ABS-2") return academie(d, T, s);
  if (g === "ABS" && s !== "ABS-1") return papier(d, T, s);
  if (g === "SUE") return stockholm(d, T);
  if (g === "COM") return comite(d, T, s);
  if (g === "NOB") return or(d, T, s);
  if (g === "BRE") return brevet(d, T, s);
  if (g === "EVE") return eve(d, T, s);
  if (g === "RUE") return rue(d, T, s);
  if (g === "SEU") return seule(d, T, s);
  if (g === "AMP") return sorbonne(d, T, s);
  return [];
}
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];
export { ECH, alea, aPlat, borne, chapeau, flechit, mixP, texBrevet, texComite, texSuede };
