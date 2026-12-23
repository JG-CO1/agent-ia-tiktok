/**
 * « Le chat à la cravate » (cravate) — les témoins : passants du réveillon et pensionnaires des Tilleuls. Chacun est occupé (vitrine, cadeau, canne, partie
 * d'échecs), puis réagit au moment fort avec son petit retard. Aucun dans la chambre avant la fin : Albert est seul, puis il ne l'est plus. PUR.
 */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, pq, tube, type ListeO } from "../atelier/dessin";
import type { Donnees } from "../atelier/temps";
import { debout, mixM, pt, tr, type Pose, type V3 } from "../fleurs/poses";
import { mainDe, mixP, parcouru, plante, regarde, respire, saisir } from "../physique/mouvement";
import { CHAT_ACCUEIL, CHAT_COULOIR, CHAT_RUE, CHAT_TRAVERSE, DEUX_CHAT, E, EC, H, PI, TBL, TROTTOIR, YP, k01, mel } from "./histoire";
import { marcheChat } from "./chat";
import { texSigne } from "./toile";

type Geste = "bras" | "salut" | "bouche" | "applaudit";
type Porte = "cadeau" | "canne" | /** petit tableau du score, brandi quand le roi tombe */ "ardoise";
type Temoin = { id: string; p: V3; ry: number; s: Style; ech: number; geste: Geste; /** retard de la réaction */ dec: number; tient?: Porte };
const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];

// ------------------------------------------------------------------ Vestiaire
const RUE_S: Style[] = [
  { peau: "#C88A60", poil: "#1E1614", coupe: "long", tenue: "manteau", haut: "#B84A6A", bas: "#2E2A3A", pied: "#3A2A24", c2: "#8E2E4E", c3: "#F2E6D0", acc: ["echarpe"] },
  { peau: "#F0C8A4", poil: "#8A5A2A", coupe: "court", tenue: "manteau", haut: "#2E7A6A", bas: "#33364A", pied: "#2A2A30", c2: "#1E5A4C", c3: "#E8A03A", acc: ["bonnet"] },
  { peau: "#8E5E40", poil: "#1E1614", coupe: "tresses", tenue: "veste", haut: "#E8803A", bas: "#4A5A8A", pied: "#F2EEE6", c2: "#FFD27A", mhaut: "tissu" },
  { peau: "#E2B08A", poil: "#D8D2C8", coupe: "court", tenue: "manteau", haut: "#4A5A9A", bas: "#2E3246", pied: "#2A2420", c2: "#33407A", c3: "#8A3A3A", acc: ["beret", "lunettes"] },
];
const AGES_S: Style[] = [
  { peau: "#EDBE96", poil: "#E6E2DC", coupe: "chignon", tenue: "robe", haut: "#C8568A", bas: "#C8568A", pied: "#8A5A6A", c2: "#F2D8E4", c3: "#F2D8E4", jupe: "#C8568A", acc: ["lunettes"] },
  { peau: "#6E4630", poil: "#E2DED6", coupe: "couronne", tenue: "pull", haut: "#3E78B8", bas: "#5A544C", pied: "#4A3A30", c2: "#F2EAD8", mhaut: "laine" },
  { peau: "#F2CDB0", poil: "#F4F2EE", coupe: "boucles", tenue: "pull", haut: "#E8A83A", bas: "#6A5A7A", pied: "#7A4A5A", c2: "#FFF2D8", mhaut: "laine", acc: ["boucles"] },
  { peau: "#D8A47C", poil: "#CFCAC2", coupe: "court", tenue: "chemise", haut: "#4E9A72", bas: "#4A4A54", pied: "#3A2E28", c2: "#EAF2E2", c3: "#8A3A3A", acc: ["beret"] },
];
const paquetTenu = (L: ListeO, sq: ActeurM["sq"], c: string): void => { const M = sq.torse.clone().multiply(tr(null, [0, 0.42, 0.62])); bx(L, [0, 0, 0], [0.5, 0.42, 0.42], c, "papier", undefined, M, undefined, false); bx(L, [0, 0, 0], [0.1, 0.44, 0.44], "#FFE2A0", "tissu", undefined, M, undefined, false); bx(L, [0, 0, 0], [0.52, 0.44, 0.1], "#FFE2A0", "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.09, 0.27, 0], [0.17, 0.11, 0.08], "#FFE2A0", "tissu", [0, 0, s * 0.5], M, undefined, false); };

/** Un témoin : occupé, puis il tourne la tête vers `cible` (dès `vu`), et réagit à `fort`. */
function temoin(q: Temoin, T: number, cible: V3, vu: number, fort: number, i: number, haut = 0): ActeurM {
  const { p, ry, ech } = q, a = k01(T, vu + q.dec, vu + q.dec + 0.38), b = k01(T, fort + q.dec, fort + q.dec + 0.34), fin = T - fort - q.dec, g = i * 1.7;
  const r = regarde(p, ry, ech, cible, 1, 1.05), busy: [number, number, number] = [0.18 * Math.sin(T * 0.9 + g), 0.1 + 0.05 * Math.sin(T * 1.4 + g), 0];
  const tete: [number, number, number] = [mel(busy[0], r[0], a), mel(busy[1], r[1] - 0.04 * b, a) + 0.05 * Math.sin(T * 5 + g) * b, 0.07 * Math.sin(T * 1.3 + g) + 0.05 * b];
  const tient2 = q.tient === "cadeau", base = plante(p, ry, ech, respire({ ...debout(T, g), torse: 0.05 + 0.03 * Math.sin(T * 1.1 + g) - 0.09 * b, tete, ...(tient2 ? { bg: [-0.62, 0.02, -0.95], bd: [-0.62, 0.02, -0.95] } : q.tient === "canne" ? { bd: [-0.42, 0.12, -0.42], bg: [-0.1, 0.1, -0.35] } : { bg: [-0.2, 0.1, -0.5], bd: [-0.25, 0.1, -0.6] }) } as Pose, T, g, b * 0.5));
  const onde = Math.sin(fin * 11 + g), main = q.tient === "canne" ? "g" : "d";
  let pose: Pose = base;
  if (q.geste === "bras") pose = mixP(base, { ...base, bg: [-2.7 + 0.12 * onde, 0.34, -0.3], ...(q.tient === "canne" ? {} : { bd: [-2.7 - 0.12 * onde, 0.34, -0.3] as Pose["bd"] }) }, b);
  else if (q.geste === "salut") pose = { ...base, [main === "g" ? "bg" : "bd"]: mixM(main === "g" ? base.bg : base.bd, [-2.35, 0.3 + 0.2 * onde, -0.6], b) };
  else if (q.geste === "bouche" && !tient2) pose = saisir(p, ry, ech, base, { [main]: loc(p, ry, [(main === "g" ? 1 : -1) * 0.12, 1.6 * ech, 0.56 * ech]) }, b);
  else if (q.geste === "applaudit") { const e = 0.09 + 0.09 * Math.abs(Math.sin(fin * 10 + g)); pose = saisir(p, ry, ech, base, { g: loc(p, ry, [e, 1.42 * ech, 0.62 * ech]), d: loc(p, ry, [-e, 1.42 * ech, 0.62 * ech]) }, b); }
  if (q.tient === "ardoise") { const h = mel(0.98, mel(1.9, 2.0, haut), b), z = mel(0.44, 0.3, b); pose = saisir(p, ry, ech, { ...base, torse: 0.02 }, { g: loc(p, ry, [0.3, h + 0.02 * Math.sin(T * 6), z]), d: loc(p, ry, [-0.3, h - 0.02 * Math.sin(T * 6), z]) }); }
  const joie = q.geste !== "bouche", f: Face = b > 0.4 ? F(joie ? "joie" : "grand", "haut", joie ? "rire" : "o", [0, 0]) : F(a > 0.5 ? "grand" : "normal", a > 0.5 ? "haut" : "doux", a > 0.5 ? "doux" : "sourire", [0, a > 0.5 ? 0.1 : 0.2]);
  const cl = f.yeux !== "joie" && (T * 0.29 + g) % 1 < 0.035;
  return acteur(q.id, p, ry, ech, pose, q.s, cl ? { ...f, yeux: "ferme" } : f, { figurant: true, ouv: b > 0.4 ? 1 : 0, plus: (L, sq) => {
    if (tient2) paquetTenu(L, sq, i % 2 ? "#D8483E" : "#3E78B8");
    if (q.tient === "ardoise") { const a = pt(mainDe(sq, "g"), [0, 0, 0]), c = pt(mainDe(sq, "d"), [0, 0, 0]), M = tr(null, [(a[0] + c[0]) / 2 + 0.1 * Math.sin(ry), (a[1] + c[1]) / 2 + 0.17, (a[2] + c[2]) / 2 + 0.1 * Math.cos(ry)], [-0.06, ry, Math.atan2(a[1] - c[1], 0.7)], 1, "YXZ"); bx(L, [0, 0, -0.025], [0.74, 0.54, 0.05], "#8A5430", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.012], [0.66, 0.46], texSigne(["PATATE 9", "JADE 0"], "#24443A", "#FFFFFF", 0.66 / 0.46, true), { M }); }
    if (q.tient === "canne") { const m = pt(mainDe(sq, "d"), [0, -0.05, 0.06]); tube(L, [m[0], m[1] + 0.05, m[2]], [m[0], p[1] + 0.02, m[2]], 0.06, "#8A5430", "bois"); bx(L, [m[0], m[1] + 0.06, m[2]], [0.09, 0.08, 0.26], "#6A3E22", "bois", [0, ry, 0], null, undefined, false); }
  } });
}

// ------------------------------------------------------------------ Places
const R = TROTTOIR;
/** Réveillon : ils flânent devant les vitrines ; le chat vient de passer. */
const VITRINES: Temoin[] = [
  { id: "vitrine0", p: [-14.2, R, 6.75], ry: 0.6, s: RUE_S[0], ech: 0.98, geste: "bouche", dec: 0.0 }, { id: "vitrine1", p: [-15.9, R, 6.9], ry: 0.2, s: RUE_S[1], ech: 1, geste: "bras", dec: 0.14, tient: "cadeau" },
  { id: "vitrine2", p: [-13.9, R, 4.0], ry: 0.7, s: RUE_S[3], ech: 1.0, geste: "salut", dec: 0.08, tient: "canne" }, { id: "vitrine3", p: [-16.6, R, 4.2], ry: 0.9, s: RUE_S[2], ech: 0.8, geste: "bras", dec: 0.2 },
];
/** Au feu : ils flânent, puis le voient appuyer. */
const AU_FEU: Temoin[] = [{ id: "feu0", p: [0.98, R, 7.6], ry: PI + 0.7, s: RUE_S[0], ech: 0.98, geste: "bouche", dec: 0.02 }];
/** Rattroupés derrière lui, sur le bord du trottoir, pendant qu'il traverse. */
const BORD: Temoin[] = [
  { id: "bord0", p: [-0.3, R, 6.35], ry: PI - 0.1, s: RUE_S[1], ech: 1, geste: "bras", dec: 0.0, tient: "cadeau" }, { id: "bord1", p: [0.8, R, 6.0], ry: PI, s: RUE_S[2], ech: 0.84, geste: "bras", dec: 0.12 },
  { id: "bord2", p: [1.95, R, 6.45], ry: PI + 0.15, s: RUE_S[3], ech: 1.02, geste: "salut", dec: 0.2, tient: "canne" },
];
const ACCUEIL_G: Temoin[] = [{ id: "pens0", p: [-1.5, 0, -1.95], ry: 0.3, s: AGES_S[1], ech: 0.94, geste: "salut", dec: 0.1, tient: "canne" }];
const COULOIR_G: Temoin[] = [
  { id: "pens1", p: [-7.0, 0, 4.46], ry: 0.95, s: AGES_S[0], ech: 0.92, geste: "salut", dec: 0.0 }, { id: "pens3", p: [-10.7, 0, 5.75], ry: 1.5, s: AGES_S[3], ech: 0.96, geste: "salut", dec: 0.2, tient: "canne" },
];
/** Autour de la table, à la fin : plus personne n'est seul. */
const TABLE_G: Temoin[] = [
  { id: "pens4", p: [-0.98, 0, -2.86], ry: 0.3, s: AGES_S[1], ech: 0.98, geste: "bras", dec: 0.1 }, { id: "pens5", p: [0.64, 0, -2.76], ry: -0.18, s: AGES_S[2], ech: 0.74, geste: "bras", dec: 0.02, tient: "ardoise" },
  { id: "pens6", p: [1.74, 0, -2.32], ry: -0.7, s: AGES_S[0], ech: 0.8, geste: "bras", dec: 0.18 },
];
const SALUENT: Temoin[] = [
  { id: "salut0", p: [-11.2, R, 4.7], ry: 1.4, s: RUE_S[0], ech: 0.98, geste: "salut", dec: 0.05 }, { id: "salut1", p: [-12.8, R, 5.6], ry: 1.5, s: RUE_S[1], ech: 1.02, geste: "bras", dec: 0.25 }, { id: "salut2", p: [-13.0, R, 4.45], ry: 1.4, s: RUE_S[2], ech: 0.8, geste: "bras", dec: 0.15 },
];
/** Instant où un trajet dépasse l'abscisse `x`. */
const passe = (j: Parameters<typeof parcouru>[0], x: number): number => { for (let T = j.t0; T < j.t1; T += 1 / 30) if (marcheChat(j, T, EC).p[0] >= x) return T; return j.t1; };
const memo = new WeakMap<Donnees, Map<string, number>>();
const passeM = (d: Donnees, k: string, j: Parameters<typeof parcouru>[0], x: number): number => { let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const c = `${k}|${x}`; let v = m.get(c); if (v === undefined) m.set(c, (v = passe(j, x))); return v; };
const tete = (j: Parameters<typeof parcouru>[0], T: number, h = 1.0): V3 => { const p = marcheChat(j, T, EC).p; return [p[0], p[1] + h, p[2]]; };

export function gens(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d);
  switch (pl) {
    case "reveillon": { const j = CHAT_RUE(d), c = tete(j, T); return VITRINES.map((q, i) => { const x = passeM(d, "rue", j, q.p[0] - 0.9); return temoin(q, T, c, x - 0.35, x + 0.12, i); }); }
    case "bouton": return AU_FEU.map((q, i) => temoin(q, T, [1.42, 1.2, 4.66], e.leve, e.appuie + 0.1, i));
    case "tranquille": return BORD.map((q, i) => temoin(q, T, tete(CHAT_TRAVERSE(d), T), e.appuie - 0.4, e.c("tranquille") + 0.12, i));
    case "accueil": return ACCUEIL_G.map((q, i) => temoin(q, T, tete(CHAT_ACCUEIL(d), T), e.c("accueil") + 0.1, e.salue + 0.15, i));
    case "couloir": { const j = CHAT_COULOIR(d); return COULOIR_G.map((q, i) => { const x = e.c("couloir") + 0.05; return temoin(q, T, tete(j, T), x - 0.6, x + 0.1, i); }); }
    case "deux": { const c = tete(DEUX_CHAT(d), T); return SALUENT.map((q, i) => temoin(q, T, c, e.c("deux") - 0.4, e.c("deux") + 0.25, i)); }
    case "perds": return TABLE_G.map((q, i) => temoin(q.tient ? q : { ...q, geste: "bouche" }, T, [TBL.x, YP, TBL.z], e.c("perds") - 1, q.tient ? e.c("perds") + 0.12 : e.tombe + 0.12, i));
    case "laisse": return TABLE_G.map((q, i) => temoin(q, T, [TBL.x, YP + 0.2, TBL.z], e.c("laisse") - 1, q.tient === "ardoise" ? e.c("laisse") - 1 : e.bras + 0.06, i, k01(T, e.bras, e.bras + 0.3)));
    case "question": return TABLE_G.map((q, i) => temoin(q, T, [TBL.x, YP + 0.2, TBL.z], e.c("question") - 1, 1e9, i));
    default: return [];
  }
}
