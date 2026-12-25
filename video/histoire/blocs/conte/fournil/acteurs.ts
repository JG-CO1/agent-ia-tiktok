/** « Au pain d'hier » (fournil-souvenirs) — les gens : Anis (qui raconte), la boulangère, Romane, et les gens DORÉS des souvenirs. Chaque geste part d'un mot. PUR. */
import { acteur, F, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, debout, mixM, type Pose } from "../fleurs/poses";
import { assisSur, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { ARDOISE, BANC_BAS, BANC_COUR, BANC_RUE, BAS, CLIENT, COMPTOIR, E, EA, EB, ER, FACADE, H, H_BANC, IMM_R, MINI, P0, PATRONNE, PI, POIGNEE, ROM, alea, borne, deplie, dit, fen, k01, lisse, mel, pt, soirDe, t, tr, trajets, type Donnees, type M4, type V3 } from "./histoire";
import { CASIER, FEN_R, SONNETTE } from "./lieux";
import { B, S, Y, ballonFoot, bouillotte, chapeauPointu, doudoune, echarpe, farine, glace, mc, pain, petit, sacPapier, tarte, tresse, velo, veste } from "./objets";

/** Acteur de ce monde. `or` = personne d'un souvenir, dessinée en lumière dorée ; `soir` = un des onze soirs, fondu 0..1 (`envers` = celui qui s'efface). */
export type ActF = ActeurM & { or?: boolean; soir?: number; envers?: boolean };
type O = Partial<ActF> & { rx?: number; parle?: boolean };
// ------------------------------------------------------------------ Styles
export const ROUGE = "#E8182C";
const ANIS: Style = { peau: "#D79C69", poil: "#1D1613", coupe: "boucles", iris: "#5A3218", tenue: "tshirt", haut: "#2E6BD6", bas: "#3E4866", pied: "#F2EEE4", c2: "#2E6BD6", semelle: "#E8182C", mhaut: "tissu", bras: false };
const PATR: Style = { peau: "#EBB994", poil: "#DAD6CE", coupe: "chignon", iris: "#4F6A52", tenue: "tablier", haut: "#B02A38", bas: "#4C4456", pied: "#3A2A24", c2: "#FBF5E9", c3: "#B02A38", bras: true, carrure: 1.2, acc: ["bandeau"] };
const ROMA: Style = { peau: "#F4CEAA", poil: "#8A5632", coupe: "meche", iris: "#3F8A4A", tenue: "pull", haut: "#2E9A5A", bas: "#5E4E86", pied: "#E0506A", c2: "#A8E0B4", mhaut: "laine", carrure: 1.1 };
const BLEU = "#2E6BD6";
type A = { rouge?: number; chap?: number; plus?: (L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: ActeurM["sq"], T: number) => void; vent?: number; ombre?: number };
/** Anis. `rouge` 0..1 = couleur de l'écharpe (0 : perdue dans la nuit), `chap` = hauteur du chapeau pointu au-dessus de la tête, `ombre` = silhouette dans le noir. */
export function anis(p: V3, ry: number, pose: Pose, face: Face, q: A = {}, o: O = {}, id = "anis"): ActF {
  const { plus, ...r } = o, k = q.ombre ?? 0, st: Style = k > 0 ? { ...ANIS, peau: mc(ANIS.peau, "#33406E", k * 0.72), haut: mc(BLEU, "#1E2A58", k), bas: mc(ANIS.bas, "#1E2750", k), pied: mc(ANIS.pied, "#4A588A", k), semelle: mc("#E8182C", "#2A3568", k) } : ANIS;
  return acteur(id, p, ry, EA, pose, st, face, { ...r, plus: (L, sq, T) => { const s = sq as never; doudoune(L, s, st.haut); echarpe(L, s, mc("#28315E", ROUGE, q.rouge ?? 1), T, q.vent); if (q.chap !== undefined) chapeauPointu(L, tr((sq as { tete: M4 }).tete, [0, 0.92 + q.chap, 0], [0, 0, 0.1 * Math.exp(-q.chap * 2)]), 1); q.plus?.(L, sq, T); plus?.(L, sq, T); } }) as ActF;
}
const patronne = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActF => { const { plus, ...r } = o; return acteur("patronne", p, ry, EB, pose, PATR, { ...face, traits: ["rides", ...(face.traits ?? [])] }, { ...r, plus: (L, sq, T) => { farine(L, sq as never); plus?.(L, sq, T); } }) as ActF; };
/** Romane. `v` = la veste est mise ; `b` = bouillotte dans le bras gauche. */
export const romane = (p: V3, ry: number, pose: Pose, face: Face, q: { v?: boolean; b?: boolean; assis?: boolean } = {}, o: O = {}): ActF => { const { plus, ...r } = o; return acteur("romane", p, ry, ER, pose, ROMA, { ...face, traits: ["taches", ...(face.traits ?? [])] }, { ...r, plus: (L, sq, T) => { tresse(L, sq as never, ROMA.poil, T); if (q.v) veste(L, sq as never, q.assis); if (q.b) bouillotte(L, tr((sq as { torse: M4 }).torse, [0.16, 0.4, 0.42], [-0.1, 0, 0.18]), 0.86); plus?.(L, sq, T); } }) as ActF; };

// ------------------------------------------------------------------ Les gens dorés
const DORES: Style[] = [
  { peau: "#F7C776", poil: "#A8641E", coupe: "couettes", tenue: "robe", haut: "#FF8FA8", bas: "#F2B45A", pied: "#E8A03A", c2: "#FFF0C8", c3: "#FFE08A" },
  { peau: "#F2BC68", poil: "#7A4414", coupe: "petard", tenue: "tshirt", haut: "#FFB347", bas: "#C8863A", pied: "#FFF0D0", c2: "#FFF0C8" },
  { peau: "#F7C776", poil: "#C8812A", coupe: "court", tenue: "chemise", haut: "#FFDC7A", bas: "#C88A40", pied: "#A86A2A", c2: "#FFF6E0" },
  { peau: "#EBB05A", poil: "#8A5218", coupe: "queue", tenue: "pull", haut: "#FF9E6A", bas: "#D8983E", pied: "#FFE8B8", c2: "#FFE8B8", c3: "#FFD25A" },
  { peau: "#F7C776", poil: "#F2E2B8", coupe: "chignon", tenue: "robe", haut: "#E8A0C0", bas: "#E8B45A", pied: "#C88A3A", c2: "#FFF0D0", c3: "#FFD25A", acc: ["lunettes"] },
  { peau: "#F2BC68", poil: "#B8772A", coupe: "tonsure", tenue: "chemise", haut: "#F2A03C", bas: "#B87A34", pied: "#8A5A24", c2: "#FFF0D0", carrure: 1.12 },
  { peau: "#EBB05A", poil: "#6E3E12", coupe: "afro", tenue: "maillot", haut: "#FFC64A", bas: "#D8983E", pied: "#FFF0D0", c2: "#FFF6E0" },
  { peau: "#F7C776", poil: "#D8922E", coupe: "carre", tenue: "hoodie", haut: "#FFAA70", bas: "#C8863A", pied: "#FFE8B8", c2: "#FFF0C8" },
];
/** Une personne de souvenir : `k` = dépliée (0 couchée dans la mie, 1 debout). Teinte du souvenir mêlée à l'or. */
function dore(i: number, id: string, p: V3, ry: number, ech: number, pose: Pose, face: Face, k: number, ton = "#FFC44A", o: O = {}): ActF[] {
  if (k < 0.04) return []; const s = DORES[i % 8], m = (c: string, q = 0.4): string => mc(c, ton, q), st: Style = { ...s, haut: m(s.haut), bas: m(s.bas), pied: m(s.pied, 0.3), peau: m(s.peau, 0.16), poil: m(s.poil, 0.2) }, q = borne(k, 0, 1.08);
  return [{ ...acteur(id, p, ry, ech * (0.15 + 0.85 * q), pose, st, { ...face, traits: [...(face.traits ?? []), ...(i === 5 ? (["moustache"] as const) : []), "joues"] }, { figurant: true, ...o, rx: -(1 - Math.min(1, q)) * 1.35 }), or: true } as ActF];
}
const deb = (p: V3, ry: number, ech: number, T: number, g = 0, o: Partial<Pose> = {}): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g));
const W = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
const saute = (T: number, g: number, f = 5.4, h = 0.16): number => h * Math.abs(Math.sin(T * f + g));
/** Les deux mains tiennent un pain devant la poitrine (repère du corps, en u) ; renvoie la pose. */
const tient = (p: V3, ry: number, pose: Pose, y: number, z: number, e = 0.24, k = 1, ech = EA): Pose => saisir(p, ry, ech, pose, { g: W(p, ry, [e, y, z]), d: W(p, ry, [-e, y, z]) }, k);
const oreille = "joues" as const;
/** UN pas, de `a` à `b` : le pied gauche part, se pose, puis le droit ; le corps suit entre les deux (rien ne glisse). `u` = 0..1. */
function enjambe(a: V3, b: V3, ry: number, ech: number, pose: Pose, u: number): { p: V3; pose: Pose } {
  const p = m3(a, b, lisse(borne((u - 0.1) / 0.8))), pied = (c: 1 | -1, k: number): V3 => { const q = m3(a, b, lisse(k)); return [q[0] + Math.cos(ry) * 0.23 * ech * c, q[1] + 0.13 * Math.sin(PI * k), q[2] - Math.sin(ry) * 0.23 * ech * c]; }, po: Pose = { ...pose, y: (pose.y ?? 0) - 0.05 * Math.sin(PI * u) }, sq = squelette(p, ry, po, ech);
  return { p, pose: { ...po, jg: jambeVers(sq, "g", pied(1, borne(u / 0.52))), jd: jambeVers(sq, "d", pied(-1, borne((u - 0.48) / 0.52))), pg: 0, pd: 0 } };
}

// ------------------------------------------------------------------ Places de la fête (P0 = Anis)
export const COUSINS: Array<{ i: number; p: V3; e: number }> = [{ i: 0, p: [-1.62, 0, 6.05], e: 0.74 }, { i: 1, p: [1.66, 0, 6.1], e: 0.78 }, { i: 3, p: [-1.28, 0, 3.75], e: 0.98 }, { i: 2, p: [1.3, 0, 3.7], e: 1.02 }];
export const PRES: Array<{ i: number; p: V3; e: number }> = [{ i: 7, p: [-0.88, 0, 4.72], e: 0.8 }, { i: 6, p: [0.9, 0, 4.7], e: 0.84 }];
const MAMIE: V3 = [1.55, 0, 5.38];
/** Le croissant de la fête : entre ses mains, à hauteur de poitrine ; à l'image 0, il vient de le croquer. */
export const croissantFete = (d: Donnees, T: number): { y: number; z: number; k: number } => { const u = k01(T, 0.0, 0.34); void d; return { y: mel(1.42, 1.24, u), z: mel(0.56, 0.62, u), k: mel(0.42, 1, k01(T, -0.05, 0.4)) }; };

function fete(d: Donnees, T: number, pl: string): ActF[] {
  const e = E(d), R: ActF[] = [], t1 = pl === "personne" ? e.replie : 1e9, D = (i: number): number => deplie(T, e.craque, t1, i), p = P0;
  const flash = pl === "souffle" && T > e.souffle && T < e.eteint + 0.34;
  // --- Anis
  let pose = deb(p, 0.05, EA, T, 0), face: Face = F("grand", "haut", "o"), chap: number | undefined, ry = 0.04, plus: A["plus"], ouv = 0;
  if (pl === "craque") { const c = croissantFete(d, T); pose = tient(p, ry, deb(p, ry, EA, T, 0, { torse: -0.05 * k01(T, 0.05, 0.3), tete: [0, mel(0.2, 0.05, k01(T, 0, 0.3)), 0] }), c.y, c.z, 0.33); face = F("grand", "haut", T < 0.16 ? "rire" : "o", [0, 0.2]); ouv = T < 0.16 ? 1 : 2; }
  if (pl === "chapeau") {
    const u = T - e.chapeau, h = u < 0 ? 5.2 * ((-u) / 0.34) : 0.1 * Math.exp(-u * 9) * Math.abs(Math.sin(u * 22)), g = k01(T, e.gauche, e.gauche + 0.28) * (1 - k01(T, e.droite, e.droite + 0.3)), dr = k01(T, e.droite, e.droite + 0.3), tasse = u > 0 ? 0.1 * Math.exp(-u * 8) : 0;
    chap = h; pose = tient(p, ry, flechit(p, ry, EA, deb(p, ry, EA, T, 0, { tete: [0.75 * (dr - g) * -1, 0.06 + tasse, 0] }), tasse), 1.12, 0.6, 0.33); face = F("grand", "inquiet", u < 0 ? "ferme" : "o", [(g - dr) * -0.0, 0]); ouv = 1;
  }
  if (pl === "souffle") { const k = k01(T, e.souffle - 0.05, e.souffle + 0.22) * (1 - k01(T, e.eteint + 0.5, e.eteint + 0.8)); chap = 0; pose = saisir(p, 0, EA, deb(p, 0, EA, T, 0, { torse: -0.16 * k, tete: [0, -0.12 * k, 0.12 * k] }), { g: [0.62, 1.5, 5.45], d: [-0.62, 1.5, 5.45] }, 0.9 * k); face = flash ? F("plisse", "inquiet", "pince") : F("grand", "haut", "o", [0, 0.2]); }
  if (pl === "bougies") { chap = 0; const k = k01(T, e.cousins + 0.06, e.cousins + 0.34); pose = deb(p, 0, EA, T, 0, { roulis: 0.05 * Math.sin(T * 6) * k, tete: [0.4 * Math.sin((T - e.c("bougies")) * 2.6), 0.1 * (1 - k), 0], bg: mixM(debout(T).bg, [-0.25, -0.1, -0.7], k), bd: mixM(debout(T).bd, [-0.25, -0.1, -0.7], k) }); face = F("grand", "inquiet", k > 0.5 ? "pince" : "o"); }
  if (pl === "tarte") { chap = 0; const g = T > e.fraise + 0.42; pose = deb(p, 0.3, EA, T, 0, { torse: 0.05, tete: [0.5, g ? 0.03 * Math.sin(T * 16) : -0.1, 0], bg: G.hanche(), bd: [-0.3, 0.1, -0.9] }); ry = 0.3; face = g ? F("joie", "haut", "sourire", [0, 0], [oreille]) : F("grand", "haut", "o", [0.4, 0]); ouv = g ? 0 : 2; }
  if (pl === "personne") {
    chap = 0; const k = k01(T, e.serre - 0.12, e.serre + 0.16) * (1 - k01(T, e.voit, e.voit + 0.3)), seul = k01(T, e.repart + 0.1, e.repart + 0.45);
    pose = deb(p, 0, EA, T, 0, { roulis: -0.1 * k, tete: [mel(0.12, -0.35 * (1 - seul), k01(T, e.voit, e.voit + 0.3)), 0.12 * seul, -0.16 * k], bg: mixM(debout(T).bg, [-0.1, 0.3, -0.3], k), bd: mixM(debout(T).bd, [-0.1, 0.06, -0.3], k) }); const m = k01(T, e.repart, e.repart + 0.35); if (m > 0) { pose = tient(p, 0, pose, 1.0, 0.62, 0.28, m); plus = (L) => { if (m > 0.3) pain(L, tr(null, [0, mel(0.5, 0.8, m), 5.68], [0.12, 0, 0]), "croissant", 0.62 * m, 0.7 * (1 - 0.8 * k01(T, e.replie + 0.3, e.replie + 0.5)), "#FFD36A"); }; }
    face = k > 0.5 ? F("grand", "inquiet", "pince", [-0.6, 0]) : seul > 0.5 ? F("normal", "triste", "triste", [0, 0.3]) : F("grand", "inquiet", "ferme", [-0.4, 0]);
  }
  R.push(anis(p, ry, pose, face, { chap, plus }, { ouv: ouv as 0 | 1 | 2, etat: { touche: ["oncle", "mamie", "table", "pres0", "pres1"], saisit: ["~x"] } }));
  // --- la famille dorée
  const tour = pl === "souffle" ? 1 : 0, tete: V3 = [0, 1.9, 5];
  COUSINS.forEach((q, n) => {
    const dos = pl === "craque" || pl === "chapeau", r0 = [2.5, -2.4, 0.5, -0.5][n], r1 = vers(q.p, P0), ry = tour ? mel(r0, r1, k01(T, e.tous - 0.02 + n * 0.03, e.tous + 0.26 + n * 0.03)) : pl === "personne" || pl === "tarte" ? [2.3, -2.3, 0.4, -0.5][n] : dos ? r0 : r1;
    const sou = tour && T > e.souffle - 0.06 && T < e.eteint + 0.42, k = tour ? fen(T, e.souffle - 0.26, e.souffle, e.eteint + 0.4, e.eteint + 0.7) : 0, y = tour ? 0 : saute(T, n * 1.3, 5.6, pl === "tarte" || pl === "personne" ? 0.07 : 0.17), P: V3 = [q.p[0], y, q.p[2]];
    let po: Pose = { ...debout(T, n), tete: regarde(P, ry, q.e, dos ? [q.p[0] * -0.4, 2.2, q.p[2] + (n < 2 ? -3 : 3)] : tete), bg: [-2.5 + 0.3 * Math.sin(T * 9 + n), 0.3, -0.3], bd: [-2.5 + 0.3 * Math.sin(T * 9 + n + 2), 0.3, -0.3] };
    if (tour) po = { ...po, bg: [0.25, 0.4, -1.1], bd: [0.25, 0.4, -1.1], torse: 0.26 * k, tete: [regarde(P, ry, q.e, tete)[0], 0.05 - 0.1 * k, 0] };
    if (pl === "personne") po = { ...po, bg: [-0.8, 0.2, -1.3], bd: [-1.0, 0.2, -1.2] };
    R.push(...dore(q.i, `cousin${n}`, P, ry, q.e, tour ? plante(P, ry, q.e, po) : po, sou ? F("plisse", "haut", "o") : F("joie", "haut", "rire"), D(n + 1), "#FFC44A", { ouv: sou ? 1 : 1 }));
  });
  if (pl === "bougies") PRES.forEach((q, n) => { const k = deplie(T, e.cousins, 1e9, n * 2), s = n ? -1 : 1, ry = 0.35 * s; let po = deb(q.p, ry, q.e, T, n, { roulis: 0.05 * Math.sin(T * 6), tete: [0.5 * s, 0, 0.1 * s] }); po = saisir(q.p, ry, q.e, po, n ? { d: [0.42, 1.62, 4.86] } : { g: [-0.42, 1.62, 4.86] }, 1); R.push(...dore(q.i, `pres${n}`, q.p, ry, q.e, po, F("joie", "haut", "rire"), k, "#FFC44A", { ouv: 1 })); });
  if (pl === "tarte") { const ry = vers(MAMIE, P0) + 0.45, po = tient(MAMIE, ry, deb(MAMIE, ry, 0.94, T, 2, { torse: 0.1, tete: [0.3, 0.05, 0] }), 1.22, 0.86, 0.4, 1, 0.94), m = deplie(T, e.c("tarte") - 0.12); R.push(...dore(4, "mamie", MAMIE, ry, 0.94, po, F("joie", "doux", "sourire"), Math.max(0.4, m), "#FFC44A", { etat: { touche: ["anis", "cousin1"] }, plus: (L) => tarte(L, tr(null, W(MAMIE, ry, [0, 1.26, 0.92]), [0.2, ry, 0]), T > e.fraise) })); }
  if (pl === "personne") {
    const j = trajets(d), en = T < e.repart, m0 = suit(en ? j.entre : j.sort, T, 1.06), pivot = en ? k01(T, e.repart - 0.32, e.repart) : 0, m = pivot > 0 ? { ...enjambe(m0.p, [-1.22, 0, 5.36], mel(PI / 2, 0.3, pivot), 1.06, m0.pose, borne((T - e.repart + 0.36) / 0.36)), ry: mel(PI / 2, 0.3, pivot) } : m0, k = fen(T, e.serre - 0.22, e.serre + 0.12, e.voit, e.voit + 0.26), v = k01(T, e.voit + 0.02, e.voit + 0.3) * (1 - k01(T, e.repart - 0.5, e.repart - 0.24)); let po = m.pose;
    if (en) { po = saisir(m.p, m.ry, 1.06, { ...po, torse: (po.torse ?? 0) + 0.16 * k, tete: [0, 0.3 * k + 0.24 * v, 0.2 * k + 0.12 * Math.sin((T - e.voit) * 9) * v * 0.5] }, { g: [0.1, 1.5, 4.72], d: [0.12, 1.32, 5.36] }, k); po = saisir(m.p, m.ry, 1.06, po, { g: [-0.44, 1.52, 4.86], d: [-0.42, 1.5, 5.3] }, v); }
    R.push(...dore(5, "oncle", m.p, m.ry, 1.06, po, T > e.repart ? F("grand", "inquiet", "pince") : T > e.voit + 0.06 ? F("grand", "haut", "o") : k > 0.4 ? F("joie", "haut", "sourire") : F("joie", "haut", "rire"), D(0), "#FFC44A", { ouv: 1, etat: { touche: ["anis", "cousin0", "cousin2"], fond: true } }));
  }
  return R;
}
/** Les trois bandes de copains : aucune ne le regarde. */
function bandes(d: Donnees, T: number, pl: string): ActF[] {
  const e = E(d), R: ActF[] = [], p = P0, rit = F("joie", "haut", "rire");
  if (pl === "pique") {
    const ton = "#C8E86A", D = (i: number) => deplie(T, e.pique, 1e9, i), sur: V3 = [0, 0, 5.1]; let a = assisSur(T, 0.34, EA, 0); a = { ...a, torse: 0.02, roulis: 0.05 * Math.sin(T * 7), tete: [-0.42, -0.1 + 0.05 * Math.sin(T * 12), 0.08] }; a = tient(sur, 0.0, a, 1.02, 0.62, 0.2);
    R.push(anis(sur, 0, a, rit, { plus: (L) => pain(L, tr(null, [0, 1.0, 5.74]), "boule", 0.42, 1, "#D8FF8A") }, { ouv: 1, posture: "assis", etat: { touche: ["rondin", "nappe"], saisit: ["rondin"] } }));
    ([[1, [-1.62, 0, 5.75], 0.78, 1.75], [0, [-1.5, 0, 4.1], 0.76, 0.9], [7, [1.5, 0, 4.1], 0.8, -0.9], [6, [1.64, 0, 5.8], 0.8, -1.75]] as Array<[number, V3, number, number]>).forEach(([i, q, ec, ry], n) => { let po = assisSur(T, 0.34, ec, n); const cible: V3 = [-q[0], 1.7, n < 2 ? 4.0 : 4.1]; po = { ...po, tete: regarde(q, ry, ec, cible, 0.9), bg: n % 2 ? [-2.0 + 0.3 * Math.sin(T * 9), 0.2, -0.6] : [-1.0, 0.1, -1.0], bd: [-1.1 + 0.2 * Math.sin(T * 8 + n), 0.1, -1.1] }; R.push(...dore(i, `ami${n}`, q, ry, ec, po, rit, D(n + 1), ton, { ouv: ((Math.floor(T * 8) + n) % 2) + 1, posture: "assis" })); });
  }
  if (pl === "neige") {
    const ton = "#CFE6FF", D = (i: number) => deplie(T, e.neige, 1e9, i), po: Pose = { ...deb(p, 0, EA, T, 0, { roulis: 0.06 * Math.sin(T * 8), tete: [0.45 * Math.sin((T - e.c("neige")) * 4.2), -0.08, 0] }), bg: [-2.6 + 0.25 * Math.sin(T * 10), 0.35, -0.3], bd: [-2.6 + 0.25 * Math.sin(T * 10 + 2), 0.35, -0.3] };
    R.push(anis(p, 0, po, rit, {}, { ouv: 1 })); BOULES(d).forEach((b, n) => { if (n > 3) return; const q = LANCEURS[n], ry = q.p[0] < 0 ? 1.4 : -1.4, u = T - b.t0, k = u < 0 ? k01(T, b.t0 - 0.36, b.t0 - 0.1) : 1 - k01(T, b.t0 + 0.3, b.t0 + 0.6), bd = u < 0 ? mixM([-0.3, 0.1, -0.8], [0.7, 0.3, -1.6], k) : mixM([-0.3, 0.1, -0.8], [-1.9, 0.05, -0.2], k); R.push(...dore(q.i, `ami${n}`, q.p, ry, q.e, deb(q.p, ry, q.e, T, n, { torse: u < 0 ? -0.12 * k : 0.22 * k, tete: [0, -0.05, 0], bd, bg: [-1.4, 0.4, -0.4] }), rit, D(n + 1), ton, { ouv: 1 })); });
  }
  if (pl === "copains") {
    const ton = "#FFA05A", D = (i: number) => deplie(T, e.copains, e.seul5, i), k = k01(T, t(d, 5, 16), t(d, 5, 16) + 0.4), s = k01(T, e.seul5 - 0.1, e.seul5 + 0.35), h0: V3 = [-1.28, 0, 5.0]; let a = assisSur(T, 0.5, EA, 0);
    a = { ...a, torse: mel(0.0, 0.14, s), tete: [mel(0.75, 0.1, s), mel(-0.06 + 0.04 * Math.sin(T * 12) * (1 - k), 0.3, s), 0], bg: mixM([-1.45, 0.75, -0.25], [-0.6, 0.1, -0.7], Math.max(k * 0.8, s)), bd: [-0.7, 0.06, -0.7] };
    R.push(anis(h0, 0.12, a, s > 0.5 ? F("bas", "triste", "triste") : k > 0.5 ? F("normal", "inquiet", "doux", [0.6, 0]) : F("joie", "haut", "rire"), {}, { ouv: k > 0.5 ? 0 : 1, posture: "assis", etat: { touche: ["muret", "ami0", "ami1"], saisit: ["muret"] } }));
    ([[3, 0.2, 0.8], [1, 1.06, 0.82], [0, 1.88, 0.78]] as Array<[number, number, number]>).forEach(([i, x, ec], n) => { const q: V3 = [x, 0, 5.0], b = Math.sin(T * 5.2) * 0.09; let po = assisSur(T, 0.5, ec, n); po = { ...po, roulis: b, tete: [[0.55, 0.45, -0.75][n], -0.06 + 0.05 * Math.sin(T * 11 + n), 0], bg: n < 2 ? [-1.5, 0.95, -0.35] : [-1.5, -0.25, -1.75], bd: n > 0 ? [-1.5, 0.95, -0.35] : [-1.5, -0.25, -1.75] }; R.push(...dore(i, `ami${n}`, q, 0, ec, po, rit, D(n + 1), ton, { ouv: ((Math.floor(T * 7) + n) % 2) + 1, posture: "assis", etat: { touche: ["anis", "ami0", "ami1", "ami2", "muret"], saisit: ["muret"] }, plus: (L, sq) => { if (n !== 1) glace(L, tr(paume(sq as never, n ? "g" : "d", [0, -0.02, 0.1]), [0, 0, 0], [1.5, 0, 0]), n ? "#FF9AB0" : "#FFF0B0"); } })); });
  }
  return R;
}
/** Bataille de neige : deux à gauche, deux à droite ; les boules passent autour d'Anis. */
export const LANCEURS: Array<{ i: number; p: V3; e: number }> = [{ i: 1, p: [-1.72, 0, 5.75], e: 0.8 }, { i: 7, p: [1.74, 0, 5.7], e: 0.78 }, { i: 6, p: [-1.5, 0, 3.9], e: 0.84 }, { i: 3, p: [1.55, 0, 3.85], e: 0.82 }];
export const BOULES = (d: Donnees): Array<{ t0: number; de: V3; a: V3 }> => { const c = E(d).c("neige"); return [0, 1, 2, 3, 4, 5].map((n) => { const q = LANCEURS[n % 4], o = LANCEURS[(n % 4) ^ 1]; return { t0: c + 0.12 + n * 0.2, de: [q.p[0] + (q.p[0] < 0 ? 0.6 : -0.6), 2.0 * q.e, q.p[2]] as V3, a: [o.p[0], 1.45, o.p[2]] as V3 }; }); };

// ------------------------------------------------------------------ Au comptoir
const RY_C = 0.86, RY_P = -0.84;
/** Où est le petit pain sur le marbre : elle le pose de son côté, elle le pousse vers lui. */
export function petitPain(d: Donnees, T: number): { p: V3; main: boolean } {
  const e = E(d), h = COMPTOIR.h, a: V3 = [0.62, h + 0.32, 0.72], b: V3 = [0.24, h, 0.62], c: V3 = [-0.26, h, 0.62];
  if (T < e.posePain) { const q = pt(tr(null, PATRONNE, [0, RY_P, 0]), [-0.42, mel(0.55, 1.66, k01(T, e.remonte, e.tend)), 0.72]); return { p: m3(q, a, k01(T, e.tend, e.posePain)), main: true }; }
  if (T < e.posePain + 0.3) return { p: m3(a, b, k01(T, e.posePain, e.posePain + 0.26)), main: true };
  const u = T < e.c("moche") ? 0 : k01(T, e.pousse, e.pousseFin); return { p: m3(b, c, u), main: false };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Les trois pains de la scène 3 : elle les pose un par un. */
export function painsPoses(d: Donnees, T: number): Array<{ p: V3; k: number; t0: number }> { const e = E(d), h = COMPTOIR.h; return [{ t0: e.pose1, x: -0.14 }, { t0: e.pose2, x: 0.18 }].map(({ t0, x }) => ({ t0, k: k01(T, t0, t0 + 0.34), p: m3([0.72, h + 0.62, 0.5], [x, h, 0.5], k01(T, t0, t0 + 0.34)) })); }
function comptoir(d: Donnees, T: number, pl: string): ActF[] {
  const e = E(d), R: ActF[] = [], C = CLIENT, Q = PATRONNE; let ap = deb(C, RY_C, EA, T, 0), af: Face = F("grand", "haut", "ferme", [0.3, 0]), pp = deb(Q, RY_P, EB, T, 1), pf: Face = F("normal", "plat", "ferme", [-0.2, 0.1]), po = 0, pplus: O["plus"], aplus: A["plus"], ap0: V3 = C, ary = RY_C;
  const main: V3 = [0.3, COMPTOIR.h + 0.1, 0.52];
  if (pl === "velo" || pl === "finale" || pl === "chaud") {
    po = dit(d, T, 3, 0, 11); const n = pl === "velo" ? 0 : 1, q = painsPoses(d, T)[n], pose1 = fen(T, q.t0 - 0.3, q.t0, q.t0 + 0.4, q.t0 + 0.72);
    pp = { ...pp, torse: 0.1, tete: [mel(0.18, -0.1, pose1), mel(0.02, 0.2, pose1), 0] };
    if (pl !== "chaud") { const m: V3 = [q.p[0] + 0.2, q.p[1] + 0.2, q.p[2] + 0.02]; pp = saisir(Q, RY_P, EB, pp, { d: m }, pose1); pp = saisir(Q, RY_P, EB, pp, { g: [0.78, COMPTOIR.h + 0.08, -0.42] }, 1); if (pl === "finale") { const k = k01(T, e.ouvre2 + 0.1, e.ouvre2 + 0.45); pp = { ...pp, bd: mixM(pp.bd, [-2.5, 0.3, -0.5], k * (1 - pose1)) }; } pf = F("normal", pl === "finale" ? "haut" : "doux", "doux", [-0.3, 0]); if (T < q.t0 + 0.34) pplus = (L) => pain(L, tr(null, q.p, [0, 0.4, 0]), n ? "couronne" : "boule", 0.66); }
    else { const s = fen(T, e.souffle3 - 0.05, e.souffle3 + 0.2, e.souffle3 + 0.62, e.souffle3 + 0.86), m: V3 = [0.3, 1.72, 0.86]; pp = saisir(Q, RY_P, EB, { ...pp, torse: 0.13, tete: [0.1, 0.16, 0] }, { g: [0.52, 1.7, 1.06], d: [0.22, 1.7, 0.7] }, 1); pf = s > 0.4 ? F("plisse", "haut", "o") : F("normal", "haut", "doux", [-0.4, 0]); if (s > 0.4) po = 1; pplus = (L) => pain(L, tr(null, m, [0, -0.6, 0]), "tresse", 0.86); }
    // Anis : bouche bée ; il tend la main, trop chaud, il la retire et souffle dessus
    const v: V3 = pl === "velo" ? [0.15, 1.9, 0.5] : [0.2, 1.8, 0.6]; ap = { ...ap, torse: 0.08, tete: regarde(C, RY_C, EA, v, 0.7) }; ap = saisir(C, RY_C, EA, ap, { g: [-0.56, COMPTOIR.h + 0.07, -0.2] }, 0.9);
    if (pl === "chaud") { const k = fen(T, e.touche - 0.3, e.touche, e.touche + 0.12, e.touche + 0.4), z = k01(T, e.touche + 0.2, e.touche + 0.46); ap = saisir(C, RY_C, EA, ap, { d: [-0.36, 1.72, 0.82] }, k); ap = { ...ap, torse: 0.08 + 0.16 * k }; ap = saisir(C, RY_C, EA, ap, { d: W(C, RY_C, [-0.16, 1.62, 0.62]) }, z); af = z > 0.5 ? F("plisse", "inquiet", "o") : F("grand", "haut", "o"); } else af = F("grand", "haut", "o", [0.2, 0]);
  }
  if (pl === "soirs") {
    const m = suit(trajets(d).vient, T, EA), k = k01(T, e.prend - 0.3, e.prend), r = k01(T, e.prend + 0.06, e.prend + 0.4), mo = k01(T, e.mord5 - 0.02, e.mord5 + 0.26); ap0 = m.p; ary = m.ry; ap = m.pose; const donne: V3 = [-0.06, 1.62, 0.66], ch = W(m.p, m.ry, [0, mel(1.2, 1.46, mo), 0.62]), P = T < e.prend ? donne : m3(donne, ch, r);
    if (T > e.prend - 0.5) ap = saisir(ap0, ary, EA, ap, { d: [P[0] - 0.12, P[1], P[2] + 0.1], g: r > 0.3 ? [P[0] + 0.1, P[1], P[2] - 0.1] : undefined }, k); ap = { ...ap, tete: [mel(0.1, -0.55, k), 0.02 + 0.1 * mo, 0] }; af = mo > 0.6 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire"); aplus = (L) => { if (T >= e.prend) pain(L, tr(null, P, [0, ary, 0]), "croissant", 0.62, 0.5 * mo, "#D8FF8A"); };
    pp = saisir(Q, RY_P, EB, { ...pp, torse: 0.1, tete: [0.2, 0.12, 0] }, { d: [donne[0] + 0.24, donne[1] + 0.02, donne[2]], g: [0.78, COMPTOIR.h + 0.08, -0.42] }, 1 - k01(T, e.prend + 0.05, e.prend + 0.4) * 0.8); pf = F("normal", "doux", "doux", [-0.3, 0]); pplus = (L) => { if (T < e.prend) pain(L, tr(null, donne, [0, 0.4, 0]), "croissant", 0.62); };
  }
  if (pl === "tendu" || pl === "moche" || pl === "pourtoi") {
    const b = fen(T, e.baisse, e.baisse + 0.4, e.remonte - 0.05, e.tend), pa = petitPain(d, T); po = dit(d, T, 6, 15, 19); ap = saisir(C, RY_C, EA, { ...ap, torse: 0.07, tete: regarde(C, RY_C, EA, pl === "pourtoi" ? [1.4, 2.5, 0.1] : [0.2, 1.3, 0.5], 0.8) }, { g: [-0.56, COMPTOIR.h + 0.07, -0.2] }, 0.9); af = pl === "tendu" ? F("grand", b > 0.4 ? "haut" : "inquiet", "ferme", [0.3, 0]) : F("grand", "inquiet", "ferme", [0.3, 0.1]);
    pp = flechit(Q, RY_P, EB, { ...pp, torse: 0.1 + 0.42 * b, tete: [0.12, 0.05 + 0.3 * b, 0] }, 0.34 * b); pp = saisir(Q, RY_P, EB, pp, { g: [0.78, COMPTOIR.h + 0.08, -0.42] }, 1 - b); if (pl === "tendu") { const m = pa.main ? pa.p : [0.62, COMPTOIR.h + 0.5, 0.7] as V3; pp = saisir(Q, RY_P, EB, pp, { d: [m[0] + 0.16, m[1] + 0.2, m[2]] }, T < e.remonte ? 0 : k01(T, e.remonte, e.remonte + 0.2)); if (T > e.remonte - 0.02) pplus = (L) => petit(L, tr(null, pa.p, [0, -0.3, 0]), 0.62); } else { const m = petitPain(d, T).p; pp = saisir(Q, RY_P, EB, pp, { d: [m[0] + 0.66, m[1] + 0.34, m[2] + 0.02] }, pl === "moche" ? 1 : 1 - k01(T, t(d, 6, 17), t(d, 6, 17) + 0.4) * 0.8); if (pl === "moche") pplus = (L, sq) => doigt(L, sq as never, m, 0.62); }
    pf = F("normal", "plat", "ferme", [-0.3, pl === "pourtoi" ? 0 : 0.2]);
  }
  void main; void Y;
  R.push(anis(ap0, ary, ap, af, { plus: aplus }, { etat: { touche: ["comptoir", "patronne"], saisit: ["comptoir"] } }), patronne(Q, RY_P, pp, pf, { ouv: po, parle: po > 0, plus: pplus, etat: { touche: ["comptoir", "anis"], saisit: ["comptoir", "etagere"] } })); return R;
}
/** Son index tendu, du poing jusqu'au petit pain. */
function doigt(L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: { coudeD: M4 }, m: V3, s: number): void { const a = pt(sq.coudeD, [0, -0.4, 0.03]), b: V3 = [m[0] + 0.47 * s, m[1] + 0.2, m[2]], v: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v), r: V3 = [0, -Math.atan2(v[2], v[0]), Math.asin(v[1] / l)]; B(L, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [l, 0.12, 0.12], PATR.peau, "peau", null, r); S(L, b, [0.15, 0.13, 0.13], PATR.peau, "peau"); }

// ------------------------------------------------------------------ Le petit pain, seul
/** Le petit pain entre ses mains (scène 7) : sa place, son ouverture. */
export function painMordu(d: Donnees, T: number): { p: V3; k: number } { const e = E(d), u = k01(T, e.mord + 0.14, e.mord + 0.44); return { p: [P0[0] - 0.62, mel(1.5, 1.16, u), P0[2] + 0.66], k: k01(T, e.mord, e.mord + 0.4) }; }
export const P7: V3 = [-0.62, 0, 5.0];
function septieme(d: Donnees, T: number, pl: string): ActF[] {
  const e = E(d), p = P7, m = painMordu(d, T); let ry = 0.1, face: Face, pose = deb(p, ry, EA, T, 0), ouv = 0;
  const M = (y: number, z: number, k = 1): void => { pose = tient(p, ry, pose, y, z, 0.26, k); };
  if (pl === "mordu") { pose = { ...pose, tete: [0, 0.12 * (1 - m.k), 0] }; M(m.p[1] + 0.06, 0.64); face = T < e.mord + 0.16 ? F("ferme", "haut", "rire") : F("grand", "haut", "pince", [0, 0.4]); ouv = T < e.mord + 0.16 ? 1 : 0; }
  else if (pl === "pasfete") { const a = k01(T, e.attend, e.attend + 0.3) * (1 - k01(T, e.oeil, e.oeil + 0.3)), g = fen(T, e.oeil + 0.1, e.oeil + 0.36, e.oeil + 0.62, e.oeil + 0.92), r = k01(T, e.oeil + 0.72, e.oeil + 1.02); pose = flechit(p, ry, EA, { ...pose, torse: 0.1 * a, tete: [0.7 * r - 0.62 * g, 0.14 * a, 0] }, 0.09 * a); M(1.2, 0.62); face = a > 0.4 ? F("ferme", "inquiet", "pince") : F("grand", "inquiet", "ferme", [0, 0]); }
  else if (pl === "fenetre") { ry = mel(0.1, 0.75, k01(T, e.vitre + 0.05, e.vitre + 0.5)); pose = deb(p, ry, EA, T, 0, { tete: [mel(0, 0.4, k01(T, e.vitre, e.vitre + 0.4)), -0.06, 0] }); M(1.14, 0.62); face = F("grand", "haut", "o", [0.3, 0]); ouv = 1; }
  else { const k = k01(T, e.touche9, e.touche9 + 0.4); ry = 0.06; pose = deb(p, ry, EA, T, 0, { tete: [0.0, 0.05 * k, 0] }); pose = saisir(p, ry, EA, pose, { g: W(p, ry, [0.2, 0.96, 0.64]) }, 1); pose = saisir(p, ry, EA, pose, { d: W(p, ry, [-0.06, 1.42, 0.46]) }, k); face = F("grand", "haut", "ferme", [0, 0], [], T > e.moi + 0.7 ? 1 : 0); }
  const L0 = pl === "moi" ? W(p, ry, [0.22, 0.98, 0.7]) : W(p, ry, [0, pl === "mordu" ? m.p[1] : pl === "pasfete" ? 1.14 : 1.08, 0.66]);
  return [anis(p, ry, pose, face, { plus: (L) => petit(L, tr(null, L0, [pl === "moi" ? 0.1 : 0.12, ry, 0]), pl === "moi" ? 0.5 : 0.6, m.k) }, { ouv, etat: { touche: ["vitre7"] } })];
}

// ------------------------------------------------------------------ Le garçon du banc
export function surBanc(T: number, b: V3, x: number, ech: number, g = 0): { p: V3; pose: Pose } { const p: V3 = [b[0] + x, b[1], b[2] - 0.04]; return { p, pose: assisSur(T, H_BANC, ech, g) }; }
function garcon(T: number, b: V3, x: number, leve: number, o: { ombre: number; rouge: number; id?: string; mache?: boolean }): ActF {
  const q = surBanc(T, b, x, EA), c = 0.03 * Math.sin(T * 5.4) * (o.mache ? 1 : 0); let po: Pose = { ...q.pose, torse: mel(0.3, 0.06, leve), tete: [0, mel(0.62 + c, -0.2, leve), 0] }; po = saisir(q.p, 0, EA, po, { g: W(q.p, 0, [0.17, mel(1.0, 0.76, leve), 0.64]), d: W(q.p, 0, [-0.17, mel(1.0, 0.76, leve), 0.64]) }, 1);
  return anis(q.p, 0, po, leve > 0.5 ? F("grand", "inquiet", "ferme", [0, -0.3]) : F("bas", "triste", "ferme"), { ombre: o.ombre, rouge: o.rouge, plus: (L) => pain(L, tr(null, W(q.p, 0, [0, mel(0.94, 0.68, leve), 0.7])), "boule", 0.34) }, { posture: "assis", etat: { touche: ["banc", "dossier"], saisit: ["banc", "dossier"] } }, o.id ?? "anis");
}
// ------------------------------------------------------------------ Romane à sa vitre, onze soirs
/** Ce qu'elle fait à chaque soir : `v` veste, `m` main sur la poignée, `pen` tête basse, `b` bouillotte ; jamais deux soirs pareils. */
const SOIR: Array<{ v: boolean; m: number; pen: number; b?: boolean; x?: number; r?: number; f: Face }> = [
  { v: true, m: 1, pen: 0, f: F("normal", "haut", "doux") }, { v: true, m: 0, pen: 0.36, f: F("bas", "triste", "ferme") }, { v: true, m: 1, pen: 0.05, f: F("grand", "inquiet", "ferme") }, { v: false, m: 0, pen: 0.16, b: true, x: 0.08, f: F("normal", "triste", "ferme") },
  { v: true, m: 1, pen: -0.06, f: F("grand", "haut", "o") }, { v: true, m: 0, pen: 0.42, r: 0.2, f: F("ferme", "triste", "pince") }, { v: true, m: 1, pen: 0.12, x: -0.05, f: F("normal", "inquiet", "pince") }, { v: false, m: 0, pen: 0.3, b: true, x: 0.1, f: F("bas", "triste", "ferme") },
  { v: true, m: 1, pen: 0.0, f: F("grand", "inquiet", "o") }, { v: true, m: 0, pen: 0.4, x: 0.06, r: 0.15, f: F("ferme", "triste", "triste") }, { v: true, m: 1, pen: -0.04, f: F("grand", "haut", "doux") },
];
const RY_R = -0.86;
function poseSoir(T: number, n: number): { p: V3; ry: number; pose: Pose; face: Face; q: { v?: boolean; b?: boolean } } {
  const s = SOIR[n], p: V3 = [ROM[0] + (s.x ?? 0), 0, ROM[2]], ry = RY_R + (s.r ?? 0); let pose = deb(p, ry, ER, T, n, { torse: 0.05 + 0.3 * Math.max(0, s.pen) * 0.3, tete: [-0.3 * (1 - Math.max(0, s.pen)), s.pen, 0] });
  if (s.m) pose = saisir(p, ry, ER, { ...pose, bg: [-0.5, 0.05, -1.2] }, { d: [POIGNEE[0] + 0.02, POIGNEE[1] - 0.04, POIGNEE[2] + 0.12] }, 1); if (s.b) pose = { ...pose, bg: [-0.72, -0.3, -1.75], bd: [-0.8, -0.35, -1.6] };
  return { p, ry, pose, face: s.f, q: { v: s.v, b: s.b } };
}
/** Le soir d'avant, qui s'efface pendant que le suivant arrive (dessiné par Decor.tsx seulement : c'est la même Romane, elle ne compte pas deux fois). */
export function hier(d: Donnees, T: number): ActF[] { if (T >= MINI || H.seg(d, T) !== "effet") return []; const { n, k } = soirDe(d, T); if (n < 2 || k > 0.999) return []; const Z = poseSoir(Math.floor(T * 30) / 30, n - 1); return [{ ...romane(Z.p, Z.ry, Z.pose, Z.face, Z.q, { figurant: true }), id: "romane-hier", soir: k, envers: true }]; }
function chambre(d: Donnees, T: number, pl: string): ActF[] {
  const e = E(d), R: ActF[] = [], { n, k } = soirDe(d, T), po = T > e.finNuits ? 0 : dit(d, T, 10, 0, 5), T0 = Math.floor(T * 30) / 30;
  if (pl === "demain") {
    const v = k01(T, e.veste, e.veste + 0.5), m = k01(T, e.main - 0.1, e.main + 0.32), p = ROM, ry = RY_R + 0.16 * (1 - m); let pose = deb(p, ry, ER, T, 0, { torse: 0.05, tete: [mel(0.1, -0.06, m), -0.05 + 0.06 * (po > 0 ? Math.sin(T * 9) : 0), 0] }); pose = { ...pose, bg: mixM([-1.0, 0.5, -1.9], [-0.5, 0.05, -1.2], v), bd: mixM([-1.0, 0.5, -1.9], debout(T).bd, v) }; pose = saisir(p, ry, ER, pose, { d: [POIGNEE[0] + 0.02, POIGNEE[1] - 0.04, POIGNEE[2] + 0.12] }, m);
    R.push(romane(p, ry, pose, F("normal", po ? "haut" : "doux", "doux", [-0.3, 0]), { v: true }, { ouv: po, parle: po > 0, etat: { touche: ["mur", "cadre", "appui", "vitre"], saisit: ["mur", "cadre"] } }));
  } else if (pl === "effet") {
    const A = poseSoir(T0, n), etat = { touche: ["mur", "cadre", "appui", "vitre", "romane"], saisit: ["mur", "cadre"] };
    if (n === 1) { const u = k01(T, e.lache, e.lache + 0.34), z = poseSoir(T0, 0), w = poseSoir(T0, 1); R.push(romane(w.p, mel(z.ry, w.ry, u), mixP(z.pose, w.pose, u), u > 0.5 ? w.face : z.face, { v: true }, { ouv: po, parle: po > 0, etat })); }
    else { R.push({ ...romane(A.p, A.ry, A.pose, A.face, A.q, { etat, ouv: po, parle: po > 0 }), soir: k }); }
  }
  const b = garcon(T, BANC_BAS, 0, pl === "cour" ? 0 : 0.0, { ombre: 0.3, rouge: pl === "cour" ? 0.1 : 1, id: pl === "cour" ? "anis" : "anis", mache: true }); R.push({ ...b, etat: { ...b.etat, fond: true } }); return R;
}

// ------------------------------------------------------------------ Les deux sur le banc
function aDeux(d: Donnees, T: number, b: V3, pl: string): ActF[] {
  const e = E(d), R: ActF[] = [], xa = -0.62, xr = 0.62, A = surBanc(T, b, xa, EA, 0), Q = surBanc(T, b, xr, ER, 1), fin = pl === "question" || pl === "ardoise", ra = 0.42, rr = -0.42;
  const cr = k01(T, e.croque - 0.24, e.croque) * (1 - k01(T, e.croque + 0.3, e.croque + 0.56)), rire = fin ? 0.4 : k01(T, e.rient, e.rient + 0.25) * (1 - 0.7 * k01(T, e.lueur + 0.2, e.lueur + 0.6)), reg = k01(T, e.lueur + 0.05, e.lueur + 0.4) * (fin ? 0 : 1);
  const y = mel(1.0, 1.3, cr), pain1 = (x: number): V3 => [b[0] + x * 0.62, b[1] + mel(y, 1.08, reg), b[2] + 0.7], u = Math.sin(T * 13) * 0.05 * rire, face = fin ? 1 : 0, tour = fin ? 0.12 : 0;
  const po = (q: { p: V3; pose: Pose }, ech: number, s: 1 | -1, ry: number): Pose => { const m = pain1(s === 1 ? xa : xr), o: Pose = { ...q.pose, torse: 0.05 - 0.06 * rire + Math.abs(u), roulis: 0.05 * rire * s, tete: [fin ? 0.1 * s * (1 - 0.0) : mel(mel(0.35, -0.1, cr), 0.18, reg) * s, mel(0.02 + 0.12 * cr, 0.3, reg) - 0.1 * rire * (1 - face) + u, 0] }; return saisir(q.p, ry, ech, o, { g: [m[0] + 0.17, m[1] + 0.02, m[2] - 0.02], d: [m[0] - 0.17, m[1] + 0.02, m[2] - 0.02] }, 1); };
  const mou = cr > 0.5 ? F("plisse", "haut", "rire") : !fin && T > e.croque + 0.3 && T < e.rient ? F("plat" as never, "inquiet", "langue") : rire > 0.35 && !fin ? F("joie", "haut", "rire") : fin ? F("joie", "doux", "sourire") : F("normal", "haut", "doux", [0, reg > 0.5 ? 0.4 : 0]), sain = (f: Face): Face => ((f.yeux as string) === "plat" ? { ...f, yeux: "plisse" } : f);
  const coul = "#FFD98A", k = k01(T, e.lueur, e.lueur + 0.7) * (fin ? 0 : 1) + (fin ? 0.75 : 0), P = (x: number) => (L: Parameters<NonNullable<ActeurM["plus"]>>[0]): void => { const m = pain1(x); pain(L, tr(null, [m[0], m[1] - 0.17, m[2]], [0.15, 0, 0]), "croissant", 0.56, 0.62 * k, coul, 0.85); };
  const etat = { touche: ["banc", "dossier", "anis", "romane"], saisit: ["banc", "dossier"] }; R.push(anis(A.p, ra * (1 - tour), po(A, EA, 1, ra * (1 - tour)), sain(mou), { plus: P(xa) }, { ouv: 1, posture: "assis", etat }), romane(Q.p, rr * (1 - tour), po(Q, ER, -1, rr * (1 - tour)), sain(mou), { v: true, assis: true }, { ouv: 1, posture: "assis", etat, plus: P(xr) })); return R;
}

export function acteurs(d: Donnees, T: number): ActF[] {
  if (T >= MINI) return mini(d, T); const e = E(d), pl = H.seg(d, T), R: ActF[] = [];
  switch (pl) {
    case "craque": case "chapeau": case "souffle": case "bougies": case "tarte": case "personne": return fete(d, T, pl);
    case "pique": case "neige": case "copains": return bandes(d, T, pl);
    case "velo": case "finale": case "chaud": case "soirs": case "tendu": case "moche": case "pourtoi": return comptoir(d, T, pl);
    case "mordu": case "pasfete": case "fenetre": case "moi": return septieme(d, T, pl);
    case "rue": case "vitrine": case "garde": {
      const j = trajets(d).rue, m = suit(j, T, EA, () => 0, { regard: [-0.6, 2.4, 0] }); if (pl === "rue") R.push(anis(m.p, m.ry, m.pose, F("grand", "haut", "ferme"), { vent: 0.12 }));
      else if (pl === "vitrine") { const p: V3 = [0.62, 0, 5.2], ry = 2.45; R.push(anis(p, ry, deb(p, ry, EA, T, 0, { tete: [mel(0.5, 0.15, H.k(d, T)), mel(0.0, -0.42, k01(T, e.c("vitrine") + 0.1, e.c("vitrine") + 0.6)), 0] }), F("grand", "haut", "o"), {}, { ouv: 1 })); }
      else { const p: V3 = [1.12, 0, 2.5], ry = -2.3; let po = deb(p, ry, EA, T, 0, { tete: [0.1, 0, 0], torse: 0.08 }); po = saisir(p, ry, EA, po, { d: [0.72, 1.36, 1.92], g: [0.42, 1.36, 2.2] }, 0.5); R.push(anis(p, ry, po, F("grand", "haut", "o"), {}, { figurant: true })); }
      // dedans : la boulangère, et pour « garde » la dame qui mord ; un enfant doré tourne autour d'elle
      const by = 0.15, b: V3 = [pl === "garde" ? 0.95 : -0.9, by, pl === "garde" ? -3.15 : -2.9]; R.push({ ...patronne(b, pl === "garde" ? -0.5 : 0.1, { ...deb(b, 0, EB, T, 1, { bg: [-0.9 + 0.2 * Math.sin(T * 3), 0.1, -1.1], bd: [-0.9 - 0.2 * Math.sin(T * 3), 0.1, -1.1] }), tete: [0.2 * Math.sin(T * 1.3), 0.12, 0] }, F("normal", "doux", "doux")), figurant: true });
      if (pl === "garde") R.push(...dame(d, T)); return R;
    }
    case "zero": {
      const c = CASIER, p: V3 = [-0.12, 0, 3.5], ry = 1.0, k = H.k(d, T), r = k01(T, t(d, 4, 4), t(d, 4, 4) + 0.6), z = k01(T, t(d, 4, 8) - 0.3, t(d, 4, 8) + 0.4); void c; let po = deb(p, ry, EA, T, 0, { torse: mel(0.03, 0.12, z), tete: [mel(0.05, mel(0.1, -0.55, r), 1), mel(0.05, 0.28, z), 0] }); po = { ...po, bg: [-0.5, 0.0, -0.95], bd: [-0.5, 0.0, -0.95] }; void k;
      R.push(anis(p, ry, po, z > 0.5 ? F("bas", "triste", "triste") : F("normal", "triste", "ferme", [r > 0.5 ? -0.3 : 0, 0]), { rouge: 1, plus: (L, sq) => { const s = sq as { torse: M4 }; B(L, [0, 0.5, -0.56], [0.72, 0.82, 0.34], "#F2A83A", "tissu", s.torse); B(L, [0, 0.34, -0.75], [0.5, 0.36, 0.1], "#D88A22", "tissu", s.torse); for (const q of [-1, 1]) B(L, [q * 0.34, 0.6, 0.39], [0.1, 0.8, 0.05], "#D88A22", "tissu", s.torse); } }));
      const RX = -2.5; for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + T * 0.42, q: V3 = [RX + Math.sin(a) * 1.75, saute(T, i * 0.8, 6.0, 0.08), -5.4 + Math.cos(a) * 1.75], st = RONDE[i], g = a + PI, w = (s: 1 | -1): V3 => { const b = a + (s * PI) / 8; return [RX + Math.sin(b) * 1.7, 1.22, -5.4 + Math.cos(b) * 1.7]; }; let po2: Pose = { ...debout(T, i), jg: [0.35 * Math.sin(T * 6 + i), 0.05, 0.3], jd: [-0.35 * Math.sin(T * 6 + i), 0.05, 0.3], tete: [0.25 * Math.sin(T * 2 + i), -0.05, 0] }; po2 = saisir(q, g, 0.8, po2, { g: w(-1), d: w(1) }, 1); R.push(acteur(`eleve${i}`, q, g, 0.8, po2, st, F("joie", "haut", "rire"), { figurant: true, ouv: 1 }) as ActF); } return R;
    }
    case "seul": return [garcon(T, BANC_COUR, 0, 0, { ombre: 0.62, rouge: 0, mache: true })];
    case "garcon": { const k = k01(T, e.leve, e.leve + 0.7); return [garcon(T, BANC_COUR, 0, k, { ombre: 0.62 * (1 - k01(T, e.rouge, e.rouge + 0.6)), rouge: k01(T, e.rouge, e.rouge + 0.5) })]; }
    case "cour": case "demain": case "effet": return chambre(d, T, pl);
    case "deux": { const k = k01(T, e.allume, e.allume + 0.35), M = tr(null, IMM_R.p, [0, IMM_R.ry, 0]), p = pt(M, [FEN_R[0], FEN_R[1] - 1.72, 0.32]), a = garcon(T, BANC_COUR, 0, k, { ombre: 0.25 * (1 - k), rouge: 1 }); R.push(a, { ...romane(p, IMM_R.ry, { ...debout(T, 1), tete: [-0.2, 0.32, 0], bg: [-0.6, 0.05, -1.2], bd: [-2.6 * k, 0.1, -0.4] }, F("grand", "haut", "sourire"), { v: true }, { etat: { touche: ["balcon"], saisit: ["balcon"] } }), figurant: true }); return R; }
    case "court": { const j = trajets(d).court, m = suit(j, T, EA, () => 0, { amp: 0.6 }); let po: Pose = { ...m.pose, tete: [-0.42, -0.05, 0] }; const s = W(m.p, m.ry, [0, 1.12, 0.78]); po = saisir(m.p, m.ry, EA, po, { g: [s[0] - 0.05, s[1], s[2] - 0.26], d: [s[0] - 0.12, s[1] - 0.12, s[2] + 0.28] }, 1); return [anis(m.p, m.ry, po, F("grand", "haut", "rire"), { vent: -0.55, plus: (L) => sacPapier(L, tr(null, [s[0], s[1] - 0.34, s[2]], [0, m.ry, 0.1 * Math.sin(T * 12)]), 1.0) }, { ouv: 1 })]; }
    case "sonne": case "dutemps": return palier(d, T, pl);
    case "gout": case "remplis": return aDeux(d, T, BANC_COUR, pl);
    default: {
      R.push(...aDeux(d, T, BANC_RUE, pl)); const p: V3 = [ARDOISE[0] - 0.12, 0, ARDOISE[2] + 1.02], ry = PI - 0.5, k = k01(T, e.ecrit - 0.3, e.ecrit), v = k01(T, e.ecritFin, e.ecritFin + 0.35), u = borne((T - e.ecrit) / (e.ecritFin - e.ecrit)); void p; void ry;
      if (pl === "question") { const b: V3 = [1.0, 0.15, -2.9]; R.push({ ...patronne(b, -0.25, deb(b, -0.25, EB, T, 1, { tete: [0, 0.14, 0] }), F("normal", "doux", "sourire")), figurant: true }); return R; }
      const q: V3 = [3.1, 0, 2.75], r = -1.25, c = pt(tr(null, ARDOISE, [0, -0.28, 0]), [-0.36 + 0.78 * u, 1.18 + 0.05 * Math.sin(T * 15) * (1 - v), 0.34]); let po = deb(q, r, EB, T, 1, { torse: 0.1, tete: [mel(0.1, 0.75, v), mel(0.2, 0.05, v), 0] }); po = saisir(q, r, EB, po, { d: c }, k * (1 - 0.6 * v));
      R.push(patronne(q, r, po, F(v > 0.5 ? "joie" : "normal", "doux", v > 0.4 ? "sourire" : "doux", [0.2, 0]), { etat: { touche: ["ardoise"], saisit: ["ardoise"] }, plus: (L, sq) => { const m = paume(sq as never, "d", [0, -0.06, 0.05]); B(L, [0, 0, 0.06], [0.06, 0.06, 0.24], "#FF9FB0", "mat", m); } })); return R;
    }
  }
}
const RONDE: Style[] = [["#E8B48C", "#6A4A30", "court", "hoodie", "#F0803A"], ["#8A5A3C", "#1E1614", "afro", "pull", "#54B8A4"], ["#F2C49C", "#C8452F", "carre", "robe", "#F2C24A"], ["#F6D0AA", "#E8C060", "couettes", "tshirt", "#E8506A"], ["#C98F63", "#17151C", "degrade", "veste", "#4FA85A"], ["#F2C49C", "#4A3020", "queue", "pull", "#A86AC8"], ["#6E4630", "#1A1210", "chignon", "hoodie", "#4F9AE8"], ["#F0C49A", "#D8A640", "petard", "chemise", "#E8604A"]].map(([peau, poil, coupe, tenue, haut]) => ({ peau, poil, coupe, tenue, haut, bas: "#46506E", pied: "#F2EEE6", c2: mc(haut, "#FFFFFF", 0.5), mhaut: "tissu" }) as Style);
/** La dame à travers la vitrine : elle mord, son premier vélo sort et tourne autour d'elle. */
export const DAME: V3 = [-1.0, 0.15, -1.75];
export const cycle = (d: Donnees, T: number): { p: V3; ry: number; k: number } => { const e = E(d), u = T - e.dame - 0.25, a = -0.4 + 2.15 * Math.max(0, u), k = deplie(T, e.dame + 0.2); return { p: [DAME[0] + Math.sin(a) * 1.12, 1.32 + 0.1 * Math.sin(a), DAME[2] + 0.12 + Math.cos(a) * 0.92], ry: a + PI / 2, k }; };
function dame(d: Donnees, T: number): ActF[] {
  const e = E(d), p = DAME, m = k01(T, e.dame - 0.1, e.dame + 0.12) * (1 - k01(T, e.dame + 0.3, e.dame + 0.6)), c = cycle(d, T), st: Style = { peau: "#EDBE96", poil: "#B8B4B0", coupe: "chignon", tenue: "manteau", haut: "#8A3FA0", bas: "#4A4056", pied: "#5A2A4A", c2: "#E8C8F0", c3: "#F2C24A", mhaut: "laine", acc: ["lunettes"] }; let po = deb(p, 0.1, 0.98, T, 2, { tete: [mel(0, 0.7 * Math.sin((T - e.dame) * 2.1 + 0.4), k01(T, e.dame + 0.6, e.dame + 1)), 0.05 + 0.14 * m, 0] }); const y = mel(1.5, 1.86, m), M: V3 = [p[0] + 0.05, p[1] + y, p[2] + 0.62]; po = saisir(p, 0.1, 0.98, po, { g: [M[0] + 0.2, M[1], M[2]], d: [M[0] - 0.2, M[1], M[2]] }, 1);
  const R: ActF[] = [{ ...(acteur("dame", p, 0.1, 0.98, po, st, m > 0.5 ? F("ferme", "haut", "rire") : T > e.dame + 0.3 ? F("joie", "haut", "rire") : F("normal", "doux", "doux"), { figurant: true, ouv: 1, plus: (L) => pain(L, tr(null, [M[0], M[1] - 0.16, M[2] + 0.04]), "boule", 0.5, k01(T, e.dame, e.dame + 0.4), "#8AD0FF") }) as ActF) }];
  if (c.k > 0.04) { const q: V3 = [c.p[0], c.p[1] + 0.2, c.p[2]], g = T * 9; const po2: Pose = { y: -0.1, torse: 0.3, tete: [0, -0.2, 0], bg: [-1.35, 0.1, -0.3], bd: [-1.35, 0.1, -0.3], jg: [-1.1 + 0.4 * Math.sin(g), 0.05, 1.1 - 0.3 * Math.sin(g)], jd: [-1.1 - 0.4 * Math.sin(g), 0.05, 1.1 + 0.3 * Math.sin(g)] }; R.push(...dore(1, "cycliste", q, c.ry, 0.42, po2, F("joie", "haut", "rire"), c.k, "#8AD0FF", { ouv: 1, posture: "assis" })); }
  return R;
}
export const veloDame = (L: Parameters<typeof velo>[0], d: Donnees, T: number): void => { const c = cycle(d, T); if (c.k > 0.04) velo(L, tr(null, c.p, [0, c.ry, 0]), 0.54 * Math.min(1, c.k), T * 7, "#38A8F2"); };
// ------------------------------------------------------------------ Le palier : il recule d'un pas, il sonne ; la porte s'ouvre d'un coup
export const angPorte = (d: Donnees, T: number): number => { const e = E(d), u = T - e.ouvre; return u < 0 ? 0 : 1.62 * (1 - (1 - Math.min(1, u / 0.26)) ** 3) + 0.06 * Math.exp(-u * 6) * Math.sin(u * 22) * k01(u, 0.26, 0.3); };
function palier(d: Donnees, T: number, pl: string): ActF[] {
  const e = E(d), M = tr(null, FACADE.p, [0, FACADE.ry, 0]), S0 = pt(M, [SONNETTE[0] + 0.13, SONNETTE[1] + 0.27, SONNETTE[2] + 0.05]), rec = k01(T, e.recule, e.recule + 0.45), av = k01(T, e.sonne - 0.56, e.sonne - 0.1), so = fen(T, e.sonne - 0.3, e.sonne, e.sonne + 0.2, e.sonne + 0.5), R: ActF[] = [];
  // il longe la façade (la sonnette est à sa gauche) : on voit son visage de trois quarts
  const a = pt(M, [-2.12, 0, 0.98]), b = pt(M, [-2.6, 0, 1.08]), c = pt(M, [-2.02, 0, 0.92]), z = pt(M, [-1.94, 0, 1.18]), tourne = pl === "dutemps" ? k01(T, e.ouvre + 0.02, e.ouvre + 0.4) : 0, lin = (t0: number, t1: number): number => borne((T - t0) / (t1 - t0)), ry = FACADE.ry + PI / 2 + mel(-0.05, 0.42, tourne), u = T - e.ouvre, sur = pl === "dutemps" && u > 0 ? Math.exp(-u * 5) : 0;
  const base: Pose = respire({ ...debout(T, 0), torse: pl === "sonne" ? 0.03 : -0.16 * sur, tete: pl === "sonne" ? [0.25 * so, -0.24 * rec * (1 - av), 0] : [0.1, -0.05, 0] }, T, 0), pas = pl === "dutemps" ? enjambe(c, z, ry, EA, base, lin(e.ouvre + 0.02, e.ouvre + 0.46)) : T < e.recule + 0.5 ? enjambe(a, b, ry, EA, base, lin(e.recule, e.recule + 0.48)) : enjambe(b, c, ry, EA, base, lin(e.sonne - 0.56, e.sonne - 0.1)), p = pas.p; let po = pas.pose;
  const s = W(p, ry, [-0.3, 1.0, 0.56]); po = saisir(p, ry, EA, po, { d: [s[0], s[1] + 0.12, s[2]] }, 1); if (pl === "sonne") po = saisir(p, ry, EA, po, { g: S0 }, so);
  R.push(anis(p, ry, po, pl === "sonne" ? F("grand", rec > 0.3 && av < 0.5 ? "inquiet" : "haut", rec > 0.3 && av < 0.5 ? "pince" : "ferme", [so * 0.4, 0]) : u > 0.05 ? F("grand", "haut", u > 0.9 ? "sourire" : "o") : F("grand", "inquiet", "ferme"), { plus: (L) => sacPapier(L, tr(null, [s[0], s[1] - 0.24, s[2]], [0, ry, 0]), 0.82) }, { ouv: 1, etat: { touche: ["facade", "cadre"], saisit: ["facade"] } }));
  if (pl === "dutemps") { const r = FACADE.ry - 0.12, po2 = dit(d, T, 12, 0, 4), w = enjambe(pt(M, [0.05, 0.12, -0.85]), pt(M, [0.05, 0.12, -0.05]), r, ER, respire({ ...debout(T, 1), torse: 0.06 }, T, 1), borne((u - 0.04) / 0.5)), q = w.p; let pr: Pose = { ...w.pose, torse: 0.06, tete: [-0.25, 0.03 + 0.05 * (po2 ? Math.sin(T * 10) : 0), 0.08] }; pr = { ...pr, bg: [-0.75, -0.25, -1.8], bd: mixM([-0.9, 0.3, -0.9], G.hanche(), k01(u, 0.4, 0.75)) }; R.push(romane(q, r, pr, F("normal", "haut", "sourire", [-0.3, 0]), { v: true, b: true }, { ouv: po2, parle: po2 > 0, etat: { touche: ["porte", "cadre", "sol2"], fond: u < 0.3 } })); }
  return R;
}
// ------------------------------------------------------------------ Miniatures
function mini(d: Donnees, T: number): ActF[] {
  const q = Math.round(T), p = P0, R: ActF[] = [];
  if (q === 201) { let po = deb(p, 0, EA, 0.2, 0, { torse: -0.04, tete: [0, 0.03, 0.05] }); po = tient(p, 0, po, 1.24, 0.72, 0.42); R.push(anis(p, 0, po, F("grand", "haut", "o"), { chap: 0 }, { ouv: 2 })); ([[0, [-1.5, 0, 3.4], 0.98], [2, [1.5, 0, 3.3], 1.0]] as Array<[number, V3, number]>).forEach(([i, a, ec], n) => R.push(...dore(i, `m${n}`, a, vers(a, [0, 0, 8]), ec, { ...debout(0.3, n), bg: [-2.7, 0.4, -0.3], bd: [-2.7, 0.4, -0.3] }, F("joie", "haut", "rire"), 1, "#FFC44A", { ouv: 2 }))); }
  void d; void alea; void BAS; void lisse; void ballonFoot; return R;
}
/** Où est la tête de quelqu'un (monde). */
export function teteDe(d: Donnees, T: number, id: string): V3 | undefined { const a = acteurs(d, T).find((q) => q.id === id); return a && pt((a.sq as { tete: M4 }).tete, [0, 0.4, 0]); }
