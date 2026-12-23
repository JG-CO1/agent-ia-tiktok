/** « Sapin » — qui est là et ce qu'ils font, plan par plan : Kenza plantée dans son pot, la famille, le chat, les cadeaux, les gens-sapins de la rue. PUR. */
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { F, acteur, paume, type ActeurM, type Coupe, type Face, type Style } from "../atelier/persos";
import { ASSISE } from "../atelier/decors";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { CHAT4, E, ECH_K, ENFOUI, FACE_K, FAM8, FAM9, FAUTEUIL, H, H_GUERIDON, K, K11, KENZA2, MAMIE1, MAMIE2, MAMIE3, PAPA1, PAPA2, PAPA6, RY11, SAPINS, TATA2, TONTON1, TONTON2, TONTON6, TONTON7, TONTON7B, V11, YANIS1, YANIS2, YANIS5, YANIS6, cap, dit, type Donnees, type Plan } from "./histoire";
import { KENZA, KENZA_CIVIL, MAMIE, PAPA, TATA, TONTON, VOISIN, YANIS, arbre } from "./styles";
import { ROUGE, arrosoir, boule, boules, chapeau, chat, etoileTete, herisse, queueDevant, sapin, scie, ticket, tinsel, type Lum, type SqP, type VieChat } from "./objets";

type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const ECH = { mamie: 0.82, yanis: 0.72, tonton: 1.02, papa: 1.0, tata: 0.95 };
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
/** pas de clignement sur l'image 0, le « c'est moi », la question finale ni les images de miniature */
const visage = (T: number, g: number, f: Face, fixe = false): Face => (!fixe && cligne(T, g) && f.yeux !== "joie" && f.yeux !== "ferme" ? { ...f, yeux: "ferme" } : f);
export const teteDe = (p: V3, ech = 1): V3 => [p[0], p[1] + 2.35 * ech, p[2]];
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** chemin [temps, point] lissé par morceaux */
export function chemin(P: Array<[number, V3]>, T: number): V3 { let i = 0; while (i < P.length - 2 && T > P[i + 1][0]) i++; return m3(P[i][1], P[i + 1][1], k01(T, P[i][0], P[i + 1][0])); }

// ------------------------------------------------------------------ Kenza en sapin
const chenille = (T: number, v = 5): Lum => (g) => 0.3 + 0.75 * Math.max(0, Math.sin(T * v + (g * PI) / 2));
type KOpt = { lum?: Lum | null; agite?: number; boules?: boolean; pele?: number; pend?: boolean; etoile?: false | { pen?: number; haut?: number }; nez?: number; joues?: number; herisse?: number; chat?: { v: Partial<VieChat>; dx?: number; ry?: number } | null; queue?: number; oreille?: boolean; g?: number };
export function kenza(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, k: KOpt = {}, ouv = 0, o: Partial<ActeurM> = {}, fixe = false): ActeurM {
  return acteur("kenza", p, ry, ECH_K, pose, KENZA, visage(c.T, 1.3, { ...face, traits: ["cils", ...(face.traits ?? [])] }, fixe), {
    ouv, ...o, etat: { enLair: true, saisit: ["pot"], ...(o.etat ?? {}) },
    plus: (L, sq, T) => {
      sapin(L, sq, T, { boules: k.boules === false ? null : boules(sq, T, k.agite ?? 0), lum: k.lum === undefined ? chenille(T) : k.lum, pele: k.pele, pend: k.pend, g: k.g });
      if (k.etoile !== false) etoileTete(L, sq, { ...(k.etoile ?? {}), lum: 1.0 + 0.25 * Math.sin(T * 5) });
      if (k.nez) sp(L, [0, 0.31, 0.465 + 0.012 * Math.sin(T * 38) * k.nez], [0.17 + 0.03 * k.nez, 0.17, 0.15], k.nez > 0.4 ? "#F0503E" : "#E08468", "peau", [0, 0, 0.35 * k.nez * Math.sin(T * 27)], sq.tete);
      if (k.joues) for (const s of [-1, 1]) sp(L, [s * (0.3 + 0.07 * k.joues), 0.19, 0.27], [0.36 * k.joues + 0.05, 0.36 * k.joues, 0.4 * k.joues], "#D89A72", "peau", undefined, sq.tete);
      if (k.herisse) herisse(L, sq, T, k.herisse);
      if (k.oreille) { const a = pt(sq.tete, [0.53, 0.26, 0.05]), w = 0.03 * Math.sin(T * 2.4); tube(L, a, [a[0] + w, a[1] - 0.12, a[2]], 0.014, "#F2D27A"); boule(L, [a[0] + w, a[1] - 0.25, a[2]], 0.13, ROUGE); }
      if (k.chat) chat(L, tr(sq.tete, [k.chat.dx ?? 0, 0.93, -0.02], [0, k.chat.ry ?? 0, 0], 0.76), k.chat.v);
      if (k.queue !== undefined) { const s = Math.sin(T * 6.2), q: V3[] = [[0.36, 1.05, -0.12], [0.62, 1.0, 0.12], [0.68, 0.72, 0.42], [0.5, 0.45, 0.62], [0.25 + 0.05 * s, 0.31, 0.62], [mel(0.12, -0.08, 0.5 + 0.5 * s), 0.3 + 0.045 * Math.cos(T * 6.2), 0.57]]; queueDevant(L, q.map((x) => pt(sq.tete, [mel(0.75, x[0], k.queue!), mel(1.0, x[1], k.queue!), x[2]])), 0.105); }
      o.plus?.(L, sq, T);
    },
  });
}
const gens = (id: "mamie" | "yanis" | "tonton" | "papa" | "tata", p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}, T = 0): ActeurM => {
  const S = { mamie: MAMIE, yanis: YANIS, tonton: TONTON, papa: PAPA, tata: TATA }[id], tr0 = { mamie: ["rides", "joues"], yanis: ["taches"], tonton: ["moustache", "joues"], papa: ["barbe"], tata: ["cils", "joues"] }[id] as NonNullable<Face["traits"]>;
  return acteur(id, p, ry, ECH[id], pose, S, visage(T, id.length * 2.3 + id.charCodeAt(1), { ...face, traits: [...tr0, ...(face.traits ?? [])] }), o);
};
const pos = (id: keyof typeof ECH, p: V3, ry: number, pose: Pose, o: { plie?: number } = {}): Pose => (o.plie ? flechit(p, ry, ECH[id], pose, o.plie) : plante(p, ry, ECH[id], pose));

// ------------------------------------------------------------------ Scènes 1 et 2
function s1(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pa = dit(d, T, 0, 0, 9), moi = p === "s1p2" ? k01(T, e.c("s1p2") - 0.05, e.c("s1p2") + 0.2) : 0;
  let po = arbre(T); po.tete = [0.05 * Math.sin(T * 0.9), 0.04 - 0.05 * moi, -0.05 - 0.07 * moi];
  po = { ...po, bd: mixM(po.bd, [-0.95, -0.12, -1.75], moi) };
  const A = [kenza(c, K, 0, po, F("plisse", moi > 0.5 ? "haut" : "plat", pa ? "doux" : "pince"), {}, pa, {}, T < 2.4 || p === "s1p2")];
  const h = (f: number, g: number) => Math.sin(T * f + g), v = p === "s1p2" ? 0.6 : 1;
  A.push(gens("mamie", MAMIE1, 0.38, pos("mamie", MAMIE1, 0.38, { ...debout(T, 2), bg: G.clap(0.5 + 0.5 * h(9, 0)), bd: G.clap(0.5 + 0.5 * h(9, 0)), tete: [0.1, -0.12, 0.14 * h(2.2, 0)] }), F("joie", "doux", "sourire"), {}, T));
  A.push(gens("yanis", YANIS1, -0.35, pos("yanis", YANIS1, -0.35, { ...debout(T, 1), bg: G.victoire(0.22 * h(11, 0)), bd: G.victoire(0.22 * h(11, 2)), tete: [-0.1, -0.1, 0.1 * h(5, 0)] }, { plie: 0.07 + 0.06 * h(9, 0) }), F("grand", "haut", "rire"), { ouv: 2 }, T));
  A.push(gens("papa", PAPA1, 0.45, pos("papa", PAPA1, 0.45, { ...debout(T, 3), bg: [-2.75 + 0.15 * h(8 * v, 0), 0.35, -0.3], bd: [-2.75 + 0.15 * h(8 * v, 1), 0.35, -0.3], tete: [0, -0.15, 0.1 * h(4, 1)] }), F("joie", "haut", "rire"), { ouv: h(7, 0) > 0 ? 2 : 1 }, T));
  A.push(gens("tonton", TONTON1, -0.45, pos("tonton", TONTON1, -0.45, { ...debout(T, 5), bd: G.clap(0.5 + 0.5 * h(10, 1)), bg: G.clap(0.5 + 0.5 * h(10, 1)), tete: [0, -0.14, 0.12 * h(3, 2)] }), F("grand", "haut", "sourire"), {}, T));
  return A;
}
/** chapeau du tirage : posé sur le guéridon, secoué au début. */
export function chapeauM(d: Donnees, T: number): M4 {
  const e = E(d), a = e.c("s2p1"), s = fen(T, a + 0.05, a + 0.3, a + 1.75, a + 2.05);
  return tr(null, [0.05 * s * Math.sin(T * 23), H_GUERIDON + 0.02 + 0.15 * s + 0.03 * s * Math.sin(T * 31), -0.58], [0.1 * s * Math.sin(T * 19) + 0.12, 0, 0.16 * s * Math.sin(T * 23)], 0.86);
}
function s2(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, M = chapeauM(d, T), pm = dit(d, T, 1, 16, 21), A: ActeurM[] = [];
  const fou = p === "s2p3" ? k01(T, e.revele, e.revele + 0.16) : 0, cib: V3 = p === "s2p3" ? [0.4, 1.9, -0.7] : [0, 1.5, -0.55];
  // mamie : elle secoue, sourit aux anges, puis pioche
  let po = respire(debout(T, 4), T, 4); po.torse = 0.12;
  po.tete = p === "s2p1" ? regarde(MAMIE2, 0, ECH.mamie, [0.6 * Math.sin(T * 1.8), 2.1, 3], 1) : [0.12 * Math.sin(T * 1.1), 0.04, 0.17];
  const plonge = p === "s2p3" ? fen(T, e.pioche - 0.1, e.pioche + 0.22, e.sort, e.sort + 0.25) : 0, leve = p === "s2p3" ? k01(T, e.sort, e.revele + 0.04) : 0;
  const md: V3 = m3(m3(pt(M, [-0.56, 0.5, -0.1]), [0.04 + 0.05 * Math.sin(T * 17), 1.44, -0.58], plonge), [-0.5, 2.32, -1.0], leve);
  po = saisir(MAMIE2, 0, ECH.mamie, plante(MAMIE2, 0, ECH.mamie, { ...po, torse: 0.12 + 0.1 * plonge - 0.12 * leve }), { g: pt(M, [0.56, 0.5, -0.1]), d: md }, 1);
  const yeux: Face["yeux"] = p === "s2p1" ? "normal" : p === "s2p2" ? (T > e.triche + 0.35 ? "joie" : "haut") : leve > 0.6 ? "joie" : "normal";
  A.push(gens("mamie", MAMIE2, 0, po, F(yeux, p === "s2p2" ? "haut" : "doux", p === "s2p2" ? (T > e.triche + 0.35 ? "sourire" : "pince") : "sourire", p === "s2p2" ? [0.8, -0.6] : [0, 0]), { ouv: pm, plus: (L, sq) => { if (plonge < 0.5 && leve > 0.02) { const h = pt(sq.coudeD, [0, -0.5, 0]); ticket(L, tr(null, [h[0], h[1] + 0.17, h[2] + 0.12], [-0.12, 0.05, 0.06 * Math.sin(T * 9) * leve]), 0.64, 0); } } }, T));
  // Kenza : elle y croit encore… puis elle se vide
  const degonfle = p === "s2p3" ? k01(T, e.revele + 0.12, e.revele + 0.5) : 0, prie = p === "s2p3" ? 1 - degonfle : k01(T, e.c("s2p1") + 1.4, e.c("s2p1") + 1.8);
  const rk = cap(KENZA2, [1.4, 0, 1.4]);
  let pk = respire(debout(T), T); pk = { ...pk, bg: mixM(pk.bg, [-1.3, -0.5, -1.5], prie), bd: mixM(pk.bd, [-1.3, -0.5, -1.5], prie), torse: 0.05 + 0.2 * degonfle, tete: degonfle > 0.3 ? [mel(0.3, -0.35, k01(T, e.revele + 0.5, e.revele + 0.85)), mel(0, 0.22, degonfle), 0.1 * degonfle] : regarde(KENZA2, rk, ECH_K, cib, 1) };
  A.push(acteur("kenza", KENZA2, rk, ECH_K, plante(KENZA2, rk, ECH_K, pk), KENZA_CIVIL, visage(T, 1.3, degonfle > 0.4 ? F("plisse", "plat", "triste", [0.4, 0], ["cils"]) : F("grand", "inquiet", prie > 0.5 ? "pince" : "doux", [0, 0], ["cils"]))));
  // les autres : silence de tribunal, puis explosion de joie
  const h = (f: number, g: number) => Math.sin(T * f + g);
  const autre = (id: "yanis" | "papa" | "tata" | "tonton", q: V3, g: number): void => {
    const ry = cap(q, [q[0] * 0.25, 0, 0.6]), j = fou * k01(T, e.revele + 0.04 * g, e.revele + 0.04 * g + 0.2), b = respire(debout(T, g), T, g);
    const calme: Pose = { ...b, bg: g % 2 ? G.croise() : b.bg, bd: g % 2 ? G.croise() : [-0.9, -0.2, -1.9], torse: 0.1, tete: regarde(q, ry, ECH[id], cib, 1) }, joie: Pose = { ...b, bg: [-2.85 + 0.25 * h(12, g), 0.02, -0.2], bd: [-2.85 + 0.25 * h(12, g + 1), 0.02, -0.2], tete: [0, -0.15, 0.14 * h(8, g)] };
    A.push(gens(id, q, ry, pos(id, q, ry, mixP(calme, joie, j), { plie: 0.005 + 0.12 * j * (0.5 + 0.5 * h(12, g)) }), j > 0.4 ? F("joie", "haut", "rire") : F("grand", g % 2 ? "plat" : "haut", g % 2 ? "ferme" : "pince"), { ouv: j > 0.4 ? 2 : 0 }, T));
  };
  autre("yanis", YANIS2, 2); autre("papa", PAPA2, 3); autre("tata", TATA2, 4); autre("tonton", TONTON2, 5);
  return A;
}

// ------------------------------------------------------------------ Scène 3 : « tu clignotes »
const FICHE: V3 = [0.8, 2.15, 1.15];
function s3(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pm = dit(d, T, 2, 0, 9), pk = dit(d, T, 2, 10, 14), a = e.c("s3p1");
  const zap = T >= e.zap ? 1 : 0, choc = zap * (1 - k01(T, e.zap + 0.62, e.zap + 0.8)), apres = p === "s3p4" ? 1 : 0;
  // mamie passe Kenza en revue, les mains dans le dos, puis s'arrête de trois quarts
  const j = trajet([[-1.7, 1.9], [MAMIE3[0], MAMIE3[2]]], a - 0.6, 2.2, { ryFin: -0.95 }), m = suit(j, T, ECH.mamie, undefined, { haut: { bg: [0.75, -0.1, -0.7], bd: [0.75, -0.1, -0.7] } });
  const chut = p === "s3p1" ? k01(T, e.parles - 0.12, e.parles + 0.08) : 0, tient = p === "s3p1" ? 0 : 1, br = p === "s3p3" ? k01(T, e.zap - 0.22, e.zap - 0.01) : apres;
  let po: Pose = { ...m.pose, tete: regarde(m.p, m.ry, ECH.mamie, p === "s3p2" ? [0.3, 2.35, 3.2] : FACE_K, m.enMarche ? 0.9 : 1) };
  po.bd = mixM(po.bd, [-1.75, -0.3, -1.95], chut);
  // la fiche dans la main droite, la multiprise dans la gauche
  const fg: V3 = m3(p === "s3p2" ? [1.42, 1.42, 1.38] : [1.42, 1.72, 1.35], [1.25, 1.85, 1.32], br), fd: V3 = m3(p === "s3p2" ? [1.0, 1.72 + 0.03 * Math.sin(T * 5), 1.42] : [0.86, 1.98, 1.3], [1.12, 1.93, 1.34], br);
  if (tient) po = saisir(m.p, m.ry, ECH.mamie, po, { g: fg, d: fd }, 1);
  const fm = p === "s3p2" ? F("plisse", "haut", "sourire", [-0.4, -0.2]) : p === "s3p1" ? F(chut > 0.5 ? "plisse" : "normal", "colere", chut > 0.5 ? "o" : "ferme") : zap ? F("joie", "doux", "sourire") : F("normal", "haut", "sourire");
  const A = [gens("mamie", m.p, m.ry, po, fm, { ouv: pm, plus: (L, sq) => {
    if (chut > 0.5) bx(L, [0, 0.12, 0.02], [0.09, 0.26, 0.1], MAMIE.peau, "peau", undefined, tr(null, pt(sq.coudeD, [0, -0.5, 0])), undefined, false);
    if (tient) { const g = pt(sq.coudeG, [0, -0.55, 0.04]), q = pt(sq.coudeD, [0, -0.55, 0.04]); prise(L, [g[0], g[1] + 0.12, g[2] + 0.08], zap > 0); fiche(L, [q[0], q[1] + 0.12, q[2] + 0.08]); cordon(L, [q[0], q[1] + 0.12, q[2] + 0.08]); }
  } }, T)];
  // Kenza
  let k0 = arbre(T, 1); const v = choc * 0.05;
  k0.tete = p === "s3p3" && !zap ? [0.05, -0.05, 0.16] : p === "s3p4" ? [0, 0.02, -0.08] : regarde(K, 0, ECH_K, teteDe(m.p, ECH.mamie), 0.8);
  if (choc) k0 = { ...k0, bg: [-0.2 + v * Math.sin(T * 91), 1.75 + v * Math.sin(T * 77), -0.1], bd: [-0.2 - v * Math.sin(T * 83), 1.75 + v * Math.sin(T * 71), -0.1], torse: v * Math.sin(T * 99), tete: [v * 2 * Math.sin(T * 87), -0.12, v * 2 * Math.sin(T * 79)] };
  const bat = clignote(d, T), fk = choc ? F("grand", "haut", "force") : apres ? F(bat ? "grand" : "ferme", T > t2(d, 14) - 0.05 ? "plat" : "haut", pk ? "doux" : "pince") : p === "s3p3" ? F("grand", "colere", pk ? "rire" : "o") : F(chut > 0.4 ? "bas" : "grand", chut > 0.4 ? "plat" : "inquiet", "pince", [borne((m.p[0] - 0) * 0.6, -1, 1), 0.3]);
  A.push(kenza(c, K, 0, k0, fk, { lum: apres ? (() => bat) : zap ? (g) => (choc ? 1.35 : 0.9 + 0.2 * Math.sin(T * 9 + g)) : () => 0, agite: choc, herisse: zap ? mel(1, 0.72, apres) : 0 }, pk, {}, true));
  // papa accroche une guirlande au fond, tata le guide
  A.push(gens("papa", [2.35, 0, -3.0], PI - 0.5, pos("papa", [2.35, 0, -3.0], PI - 0.5, { ...debout(T, 7), bg: [-2.6 + 0.1 * Math.sin(T * 3), 0.2, -0.3], bd: [-2.6 - 0.1 * Math.sin(T * 3), 0.2, -0.3], tete: [zap * -1.0, -0.3, 0] }), F("grand", "haut", "o"), { figurant: true }, T));
  return A;
}
const t2 = (d: Donnees, k: number) => d.mw[2]?.[k]?.[0] ?? 0;
/** « Ah. OK. » : yeux et guirlande battent ensemble. */
export const clignote = (d: Donnees, T: number): number => { const u = T - E(d).c("s3p4"); return u < 0.22 ? 1 : Math.floor((u - 0.22) / 0.24) % 2 ? 1 : 0; };
function prise(L: ListeO, p: V3, on: boolean): void { const M = tr(null, p, [0.1, 0.2, 0]); bx(L, [0, 0, 0], [0.5, 0.2, 0.15], "#FFFFFF", "lisse", undefined, M, undefined, false); for (let i = -1; i <= 1; i++) { cy(L, [i * 0.15, 0, 0.078], [0.12, 0.012, 0.12], "#C8CCD4", "lisse", [PI / 2, 0, 0], M, undefined, false); for (const s of [-1, 1]) sp(L, [i * 0.15 + s * 0.025, 0, 0.086], [0.022, 0.022, 0.01], "#1A1A20", "lisse", undefined, M); } sp(L, [0.215, 0.06, 0.08], [0.05, 0.05, 0.03], on ? "#FF3A2E" : "#6A2A2A", on ? "lum" : "lisse", undefined, M, on ? 2 : undefined); }
function fiche(L: ListeO, p: V3): void { const M = tr(null, p, [0, 0.5, 0.2]); cy(L, [0, 0, 0], [0.19, 0.17, 0.19], "#0E5A30", "lisse", [0, 0, PI / 2], M, undefined, false); for (const s of [-1, 1]) cy(L, [0.14, s * 0.045, 0], [0.032, 0.15, 0.032], "#F2D27A", "metal", [0, 0, PI / 2], M, undefined, false); }
function cordon(L: ListeO, a: V3): void { const b: V3 = [0.62, 1.15, 0.0]; let q = a; for (let i = 1; i <= 12; i++) { const u = i / 12, r: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) - 0.95 * 4 * u * (1 - u) * 0.55, mel(a[2], b[2], u)]; tube(L, q, r, 0.04, "#0E5A30"); q = r; } }

// ------------------------------------------------------------------ Scène 4 : le chat
export function chat4(d: Donnees, T: number): { M: M4; v: Partial<VieChat> } | null {
  const e = E(d), p = H.seg(d, T);
  if (p === "s4p1") {
    const s = e.saut, u = T - e.c("s4p1");
    if (T < s) { const pr = k01(T, s - 0.7, s - 0.5), w = pr * Math.sin(T * 26); return { M: tr(null, [CHAT4[0] + 0.03 * w, 0, CHAT4[2]], [0.16 * pr, PI + 0.32 + 0.1 * w, 0], 0.86, "YXZ"), v: { pose: "debout", tete: [0.1 * Math.sin(u * 2), -0.25, 0.12 * Math.sin(u * 1.4)], q: T * (5 + 8 * pr), oeil: 0.05 } }; }
    const P: Array<[number, V3]> = [[s, CHAT4], [s + 0.3, [0.5, 0.95, 0.42]], [s + 0.42, [0.48, 0.97, 0.4]], [s + 0.62, [0.42, 1.5, 0.42]], [s + 0.72, [0.4, 1.52, 0.42]], [s + 0.92, [0.3, 2.0, 0.22]], [s + 1.04, [0.3, 2.02, 0.22]], [s + 1.25, [0.28, 2.45, 0.1]]];
    const q = chemin(P, T), saute = fen(T, s, s + 0.14, s + 0.16, s + 0.3), g = k01(T, s + 0.34, s + 0.5);
    return { M: tr(null, [q[0], q[1] + 0.35 * saute, q[2]], [-1.25 * g - 0.4 * saute, PI + 0.2, 0], 0.8, "YXZ"), v: { pose: saute > 0.3 ? "vol" : "debout", pas: T * 26 * g, tete: [0, -0.2 * g, 0], q: T * 9, oeil: 0 } };
  }
  if (p === "s4p2" && T < e.tete) { const k = k01(T, e.c("s4p2") - 0.1, e.tete); return { M: tr(null, [mel(0.62, 0.3, k), mel(2.35, 3.05, k) + 0.2 * Math.sin(PI * k), mel(0.1, -0.6, k)], [-1.1 * (1 - k), PI + 0.4 + 2.2 * k, 0], 0.76, "YXZ"), v: { pose: "debout", pas: T * 24, tete: [0, -0.2, 0], q: T * 9, oeil: 0 } }; }
  return null;
}
function s4(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pa = dit(d, T, 3, 8, 14), dos = p === "s4p2", sur = dos && T >= e.tete, gr = dos ? fen(T, e.griffe - 0.05, e.griffe + 0.08, e.griffe + 0.7, e.griffe + 0.9) : 0;
  const m = chat4(d, T), po = arbre(T, 2), h = Math.sin(T * 24);
  if (!dos) { const q = m ? pt(m.M, [0, 0.4, 0.3]) : CHAT4, peur = k01(T, e.saut, e.saut + 0.15); po.tete = regarde(K, 0, ECH_K, q, 1); po.bg = [-0.14, 0.98 + 0.45 * peur, -0.34]; po.bd = [-0.14, 0.98 + 0.45 * peur, -0.34]; po.torse = -0.1 * peur + 0.02 * peur * h; }
  else { const ha = k01(T, e.c("s4p2"), e.c("s4p2") + 0.2); po.tete = [0.12 * Math.sin(T * 5) * (1 - gr) + 0.05 * h * gr, -0.2 + 0.2 * gr, 0.1 * Math.sin(T * 4)]; po.torse = 0.02 * h * gr; const w: Mb = [-2.35 + 0.12 * Math.sin(T * 13), 0.65, -0.7]; po.bg = mixM(po.bg, w, ha * (1 - gr)); po.bd = mixM(po.bd, [w[0] + 0.1, 0.65, -0.7], ha * (1 - gr)); po.bg = mixM(po.bg, [-0.2, 1.5, -0.2], gr); po.bd = mixM(po.bd, [-0.2, 1.5, -0.2], gr); }
  const av = T < e.saut, pousse = sur ? k01(T, e.tete, e.pousse) : 0, tombe = dos && T > e.pousse;
  const f = dos ? (gr > 0.4 ? F("ferme", "colere", pa ? "rire" : "force", [0, 0], ["sueur"]) : F("haut", "colere", pa ? "rire" : "force")) : av ? F("bas", "inquiet", "pince", [0.3, 0.6]) : F("grand", "haut", "o", [0.2, 0.7]);
  const A = [kenza(c, K, 0, po, f, { agite: dos ? 0.5 + 0.4 * gr : av ? 0 : 0.7, etoile: tombe ? false : { pen: -0.85 * pousse }, chat: sur ? { dx: 0.24 * (1 - k01(T, e.pousse, e.pousse + 0.2)), ry: mel(-0.5, 0.05, k01(T, e.pousse + 0.1, e.pousse + 0.4)), v: { tete: [T < e.pousse ? -0.4 : 0.1 * Math.sin(T * 1.5), -0.05, 0.1], oeil: T < e.pousse ? 0.1 : 0.55, q: T * 3, patte: T < e.pousse ? pousse : gr * (0.5 + 0.5 * Math.sin(T * 17)), bouche: fen(T, e.pousse + 0.35, e.pousse + 0.42, e.pousse + 0.6, e.pousse + 0.7) } } : null }, pa)];
  if (p === "s4p1") { // tonton ronfle dans le fauteuil violet : personne ne surveille
    const h0 = ASSISE(1.03), q: V3 = [FAUTEUIL[0] + Math.sin(0.4) * 0.06, 0, FAUTEUIL[2] + Math.cos(0.4) * 0.06], r = Math.sin(T * 2.4);
    A.push(gens("tonton", q, 0.4, { ...assisSur(T, h0, ECH.tonton, 1, { bg: [-0.6, 0.1, -1.1], bd: [-0.6, 0.1, -1.1] }), tete: [0.1, -0.25 + 0.05 * r, 0.3] }, F("ferme", "doux", r > 0 ? "o" : "ferme"), { posture: "assis", figurant: true, etat: { saisit: ["accoudoir"] } }, T));
  } else A.push(gens("tata", [-1.9, 0, -3.0], 0.5, pos("tata", [-1.9, 0, -3.0], 0.5, { ...debout(T, 6), bg: G.hanche(), bd: G.bouche(), tete: [0.1, -0.2, 0.1 * Math.sin(T * 6)] }), F("joie", "haut", "rire"), { figurant: true, ouv: Math.sin(T * 8) > 0 ? 1 : 2 }, T));
  return A;
}

// ------------------------------------------------------------------ Scène 5 : l'arrosoir
/** repère de l'arrosoir : le bout du bec vient à la bouche, puis s'incline. */
function arrosoirM(d: Donnees, T: number, bouche: V3): M4 {
  const e = E(d), ry = cap(YANIS5, [bouche[0], 0, bouche[2]]), k = k01(T, e.c("s5p1") + 1.5, e.verse), v = fen(T, e.verse - 0.1, e.verse + 0.2, e.jet - 0.35, e.jet - 0.05), t = mel(-0.1, 0.62, v) + 0.03 * Math.sin(T * 9) * v;
  const loin: V3 = [bouche[0] + 0.52, bouche[1] - 0.26, bouche[2] + 0.34], tip = m3(loin, [bouche[0] + 0.06, bouche[1] + 0.12, bouche[2] + 0.06], k), R = tr(null, [0, 0, 0], [t, ry, 0], 0.72, "YXZ"), b = pt(R, [0, 0.36, 1.03]);
  return tr(null, [tip[0] - b[0], tip[1] - b[1], tip[2] - b[2]], [t, ry, 0], 0.72, "YXZ");
}
function s5(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pq = dit(d, T, 4, 3, 4), py = dit(d, T, 4, 0, 2) || dit(d, T, 4, 5, 8), plein = k01(T, e.verse + 0.1, e.jet - 0.1) * (1 - k01(T, e.jet + 0.02, e.jet + 0.5)), jet = fen(T, e.jet - 0.02, e.jet + 0.03, e.jet + 0.45, e.jet + 0.6), avale = k01(T, e.verse - 0.35, e.verse - 0.15) * (1 - k01(T, e.jet - 0.4, e.jet - 0.25));
  const ryY = cap(YANIS5, K) + 0.5, po = arbre(T, 3); po.bg = [0.35, 0.72, -0.15];
  po.tete = [0.42 - 0.2 * plein, -0.16 * avale + 0.05 * plein, mel(0.1, 0, avale)]; if (p === "s5p1") po.tete = regarde(K, 0, ECH_K, teteDe(YANIS5, ECH.yanis), 0.8);
  const fk = jet > 0.3 ? F("plisse", "colere", "o", [0.2, 0]) : plein > 0.45 ? F("grand", "plat", "pince", [-0.2, 0]) : avale > 0.4 ? F("grand", "inquiet", "rire") : F(pq ? "plisse" : "normal", pq ? "haut" : "plat", pq ? "doux" : "pince");
  const ke = kenza(c, K, 0, po, fk, { joues: Math.max(0.001, plein), etoile: { pen: 0.1 } }, avale > 0.4 && plein < 0.45 ? 2 : pq, {}, true), bo = pt(ke.sq.tete, [0, 0.2, 0.44]);
  const M = arrosoirM(d, T, p === "s5p1" && T < e.verse - 0.6 ? pt(squelette(K, 0, { ...arbre(0, 3), tete: [0.4, 0, 0] }, ECH_K).tete, [0, 0.2, 0.44]) : bo);
  let py0: Pose = { ...debout(T, 8), torse: 0.12, tete: regarde(YANIS5, ryY, ECH.yanis, bo, 0.45) };
  py0 = saisir(YANIS5, ryY, ECH.yanis, plante(YANIS5, ryY, ECH.yanis, py0), { d: pt(M, [-0.18, 0.2, -0.36]), g: pt(M, [0.28, -0.16, -0.1]) }, 1);
  const A = [ke, gens("yanis", YANIS5, ryY, py0, jet > 0.2 ? F("ferme", "haut", "force") : F("normal", "doux", "sourire", [-0.2, 0]), { ouv: py, plus: (L) => { arrosoir(L, M); } }, T)];
  A.push(gens("mamie", [-2.6, 0, -2.6], 0.6, pos("mamie", [-2.6, 0, -2.6], 0.6, { ...debout(T, 6), bg: G.croise(), bd: [-1.7, -0.3, -1.9], tete: [0.1, -0.1, 0.06] }), F("joie", "doux", "sourire"), { figurant: true, plus: (L, sq) => { const q = paume(sq, "d"); cy(L, [0, 0.02, 0.1], [0.2, 0.18, 0.2], "#FFFFFF", "lisse", undefined, tr(null, pt(q, [0, 0, 0])), undefined, false); } }, T));
  return A;
}

// ------------------------------------------------------------------ Scène 6 : les cadeaux
export type Cad = { p: V3; s: V3; ry: number; c: string; r: string; nom: string; t0: number };
const COUL = [["#E8306A", "#FFE04A"], ["#1E9AD8", "#FFFFFF"], ["#F2B21E", "#D8283C"], ["#7A3AB8", "#FFC8E0"], ["#D8283C", "#FFFFFF"], ["#12A88A", "#FFE04A"], ["#F26A1E", "#FFFFFF"], ["#3A5AD8", "#FFE04A"]];
const NOMS = ["YANIS", "MAMIE", "TONTON", "PAPA", "TATA", "LE CHAT", "YANIS", "MAMIE", "LE FACTEUR", "TONTON", "PAPA", "LE VOISIN", "YANIS", "TATA", "MAMIE", "LE CHAT"];
const PLACES: Array<[number, number, number, number, number, number]> = [ // x, y, z, largeur, hauteur, profondeur
  [-1.02, 0, 0.86, 0.9, 0.62, 0.6], [-0.05, 0, 0.98, 0.86, 0.5, 0.6], [0.92, 0, 0.84, 0.88, 0.66, 0.6], [-1.72, 0, 0.42, 0.62, 0.92, 0.6], [1.62, 0, 0.34, 0.6, 0.8, 0.6], [-0.62, 0.62, 0.72, 0.8, 0.42, 0.5], [0.42, 0.5, 0.86, 0.78, 0.44, 0.5], [1.18, 0.66, 0.68, 0.7, 0.46, 0.5],
  [-1.52, 0, -0.5, 0.7, 0.7, 0.7], [1.55, 0, -0.55, 0.7, 0.62, 0.7], [-1.3, 0.66, 0.36, 0.66, 0.4, 0.5], [-0.06, 0.96, 0.62, 0.66, 0.34, 0.46], [-1.98, 0, 1.2, 0.72, 0.42, 0.6], [1.62, 0.8, 0.3, 0.52, 0.4, 0.5], [-0.72, 0, 1.62, 0.7, 0.36, 0.5], [0.62, 0, 1.66, 0.76, 0.4, 0.5],
];
export const cadeaux = (d: Donnees): Cad[] => { const e = E(d), a = e.c("s6p1"); return PLACES.map(([x, y, z, l, h, q], i) => ({ p: [x, y, z], s: [l, h, q], ry: 0.32 * (alea(i * 7) - 0.5) - x * 0.14, c: COUL[i % 8][0], r: COUL[i % 8][1], nom: NOMS[i], t0: a + 0.12 + i * 0.135 })); };
/** cadeau lancé au chat */
export const CHAT6: V3 = [0.72, 0, 2.72];
export function cadeauChat(d: Donnees, T: number): V3 | null {
  const e = E(d), a: V3 = [YANIS6[0] - 0.42, 1.35, YANIS6[2] + 0.42], b: V3 = [CHAT6[0] + 0.02, 0, CHAT6[2] + 0.52];
  if (H.seg(d, T) !== "s6p3" && H.seg(d, T) !== "s6p4") return null;
  if (T < e.lancer) return a;
  const k = borne((T - e.lancer) / 0.42); return [mel(a[0], b[0], k), mel(a[1], b[1], k) + 1.6 * k * (1 - k), mel(a[2], b[2], k)];
}
function s6(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], a = e.c("s6p1"), pk = dit(d, T, 5, 15, 20) || dit(d, T, 5, 29, 30), py = dit(d, T, 5, 21, 28), h = (f: number, g = 0) => Math.sin(T * f + g);
  const po = arbre(T, 4); let f: Face, k: KOpt = {};
  if (p === "s6p1") { po.tete = [0.4 * h(3.2), 0.32, 0.05 * h(5)]; f = F("grand", "haut", "sourire", [0.6 * h(3.2), 0.6]); po.bg = [-0.3, 1.1 + 0.06 * h(9), -0.4]; po.bd = [-0.3, 1.1 + 0.06 * h(9, 1), -0.4]; }
  else if (p === "s6p2") { const m = k01(T, e.c("s6p2") + 1.5, e.c("s6p2") + 2.1); po.tete = [mel(0.55 * h(4.2), -0.12, m), mel(0.34, 0.1, m), 0.16 * m]; po.bg = mixM(po.bg, [-0.95, -0.45, -1.7], m); po.bd = mixM(po.bd, [-0.95, -0.45, -1.7], m); f = m > 0.5 ? F("grand", "inquiet", pk ? "doux" : "sourire", [0, 0], ["joues"]) : F("grand", "haut", "o", [0.8 * h(4.2), 0.7]); }
  else if (p === "s6p3") { const r = k01(T, e.lancer, e.lancer + 0.4); po.tete = r > 0.4 ? regarde(K, 0, ECH_K, [CHAT6[0], 0.8, CHAT6[2]], r) : regarde(K, 0, ECH_K, teteDe(YANIS6, ECH.yanis), 1); f = r > 0.4 ? F("bas", "triste", "triste", [0.3, 0.6]) : F("grand", "inquiet", "o", [0.4, 0.2]); }
  else { const r = k01(T, e.meurt + 0.1, e.meurt + 0.4); po.tete = [mel(0.1, -0.04, r), 0.1, -0.1 - 0.06 * r]; po.bg = [-0.05, 0.62, -0.2]; po.bd = [-0.05, 0.62, -0.2]; f = F(r > 0.5 ? "plisse" : "normal", "triste", pk ? "doux" : "triste", [0, 0], ["cernes"], 1); const mort = T > e.meurt; k = { lum: (g) => (mort ? (g === 1 ? 0.55 * Math.max(0, h(31)) * (1 - k01(T, e.meurt + 0.25, e.meurt + 0.6)) : 0.1) : 0.35 + 0.3 * h(3, g)), etoile: { pen: 0.35 * r + 0.05 } }; }
  A.push(kenza(c, K, 0, po, f, k, pk, {}, p === "s6p4"));
  if (p === "s6p1" || p === "s6p2") {
    // papa et tonton font la chaîne : une pile dans les bras, ils la lâchent
    const depot = (id: "papa" | "tonton", q: V3, g: number) => { const ry = cap(q, [0, 0, 0.6]), u = ((T - a + g) % 0.8) / 0.8, b = Math.sin(PI * u); return gens(id, q, ry, pos(id, q, ry, { ...debout(T, g), bg: [-1.0 - 0.35 * b, 0.1, -0.7 + 0.3 * b], bd: [-1.0 - 0.35 * b, 0.1, -0.7 + 0.3 * b], torse: 0.1 + 0.12 * b, tete: regarde(q, ry, ECH[id], [0, 0.6, 0.8], 0.8) }), F("joie", "doux", "sourire"), { figurant: true }, T); };
    A.push(depot("papa", PAPA6, 0), depot("tonton", TONTON6, 0.4));
  }
  if (p === "s6p3") {
    const ry = -0.75, z = fen(T, e.c("s6p3") + 0.05, e.c("s6p3") + 0.25, e.lancer - 0.45, e.lancer - 0.3), l = fen(T, e.lancer - 0.28, e.lancer - 0.02, e.lancer + 0.02, e.lancer + 0.5), z2 = k01(T, e.lancer + 0.5, e.lancer + 0.75);
    let q: Pose = { ...debout(T, 2), bg: mixM([-0.75, 0.1, -1.3], G.quoi(-0.2), Math.max(z, z2)), bd: mixM([-0.75, 0.1, -1.3], G.quoi(-0.2), Math.max(z, z2)), tete: [mel(-0.6, 0.2, l), -0.12 * z, 0.16 * Math.max(z, z2)] };
    q = mixP(q, { ...q, bg: [-1.5, 0.2, -0.3], bd: [-1.5, 0.2, -0.3], torse: 0.2 }, l);
    A.push(gens("yanis", YANIS6, ry, pos("yanis", YANIS6, ry, q), F(z > 0.4 ? "plisse" : "normal", "haut", py ? "sourire" : "pince", [-0.6, -0.2]), { ouv: py }, T));
  }
  return A;
}

// ------------------------------------------------------------------ Scène 7 : tonton et la scie
function s7(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pt0 = dit(d, T, 6, 0, 10), pk = dit(d, T, 6, 11, 17), h = (f: number, g = 0) => Math.sin(T * f + g), A: ActeurM[] = [];
  if (p === "s7p1") {
    const ry = cap(TONTON7, K), vise = 1 - k01(T, e.scie - 0.5, e.scie - 0.2), so = k01(T, e.scie - 0.12, e.scie + 0.16), pen = 0.2 * Math.sin((T - e.c("s7p1")) * 2.6) * vise;
    let q: Pose = { ...debout(T, 5), torse: -0.1 * vise, roulis: pen * 0.5, tete: [pen * 0.4, 0.05, pen], bg: G.hanche() };
    q.bd = mixM(mixM(G.hanche(), [-1.5, 0.12, -0.12], k01(T, e.c("s7p1") - 0.1, e.c("s7p1") + 0.25) * vise), [-0.95, 0.14, -1.15], so);
    A.push(gens("tonton", TONTON7, ry, pos("tonton", TONTON7, ry, q), F(so > 0.5 ? "joie" : "normal", so > 0.5 ? "haut" : "plat", pt0 ? "sourire" : so > 0.5 ? "sourire" : "pince", [0, 0]), { ouv: pt0, plus: (L, sq) => {
      if (vise > 0.5) { bx(L, [-0.154, 0.43, 0.409], [0.24, 0.27, 0.02], TONTON.peau, "peau", undefined, sq.tete, undefined, false); bx(L, [-0.154, 0.4, 0.422], [0.2, 0.03, 0.012], "#2A1E22", "mat", [0, 0, 0.1], sq.tete, undefined, false); bx(L, [0.02, -0.6, 0.02], [0.11, 0.24, 0.12], TONTON.peau, "peau", undefined, sq.coudeD, undefined, false); }
      if (so > 0.02) { const q0 = pt(sq.coudeD, [0, -0.52, 0.02]); scie(L, tr(null, q0, [0, ry + PI, 0.5 - 0.6 * so], 0.95), 1.45, fen(T, e.scie + 0.22, e.scie + 0.34, e.scie + 0.4, e.scie + 0.62)); }
    } }, T));
    const b = arbre(T, 5), peur = k01(T, e.scie + 0.1, e.scie + 0.3); b.tete = [0.1, 0.02, -0.14 * vise]; b.bg = [-0.14, 0.8 + 0.12 * peur, -0.34]; b.bd = [-0.14, 0.98 + 0.3 * peur, -0.34];
    A.push(kenza(c, K, 0, b, F("grand", "inquiet", "pince"), { agite: 0.6 * peur }, 0));
    A.push(gens("yanis", [2.6, 0, 5.2], cap([2.6, 0, 5.2], K), pos("yanis", [2.6, 0, 5.2], cap([2.6, 0, 5.2], K), { ...debout(T, 2), bg: G.croise(), bd: G.bouche(), tete: [0, -0.1, 0.12] }), F("joie", "haut", "sourire"), { figurant: true }, T));
    return A;
  }
  // elle bondit : les deux pieds sur le rebord du pot
  const k = k01(T, e.bondit, e.bondit + 0.26), air = Math.sin(PI * borne((T - e.bondit) / 0.3)), trem = k * 0.025 * h(43), q0: V3 = [0, mel(ENFOUI, 0.93, k) + 0.55 * air, mel(K[2], -0.3, k)];
  let po = arbre(T, 6);
  po = { ...po, y: -0.12 * k, torse: 0.1 * k + trem, bg: mixM(po.bg, [-0.35, 2.4 + 0.1 * h(29), -0.4], k), bd: mixM(po.bd, [-0.35, 1.85 + 0.1 * h(31), -0.5], k), tete: mixT([0, 0, 0], regarde(K, 0, ECH_K, [2.0, 2.2, 1.7], 0.75), Math.max(0.5, k)) };
  const cible = (s: number): V3 => m3([K[0] + s * 0.22, ENFOUI, K[2]], [s * 0.5, 0.93 + 0.5 * air, 0.06], k), sq = squelette(q0, 0, po, ECH_K);
  po = { ...po, jg: jambeVers(sq, "g", cible(1)), jd: jambeVers(sq, "d", cible(-1)) };
  A.push(kenza(c, q0, 0, po, k > 0.3 ? F("grand", "colere", pk ? "rire" : "force", [0.5, 0.4], ["sueur"]) : F("grand", "haut", "o", [0.4, 0.6]), { agite: 1, etoile: { pen: 0.22 * h(17) * k } }, pk, {}, true));
  const ry = cap(TONTON7B, [0, 0, -0.2]) + 0.8, sc = 0.12 * Math.sin((T - e.c("s7p2")) * 17) * (1 - k01(T, e.bondit - 0.05, e.bondit + 0.05)), main: V3 = [TONTON7B[0] - 0.72 + sc, 1.14, TONTON7B[2] + 0.4], fige = k01(T, e.bondit, e.bondit + 0.12); main[0] += 0.42 * fige;
  let q: Pose = flechit(TONTON7B, ry, ECH.tonton, { ...debout(T, 5), torse: 0.42 - 0.12 * fige, bg: [-0.5, 0.35, -1.0] }, 0.2); q.tete = regarde(TONTON7B, ry, ECH.tonton, m3([0, 1.0, -0.4], [0, 2.9, -0.4], fige), 0.5);
  q = saisir(TONTON7B, ry, ECH.tonton, q, { d: main }, 1);
  A.push(gens("tonton", TONTON7B, ry, q, fige > 0.5 ? F("grand", "haut", "o") : F("plisse", "plat", "langue"), { plus: (L, s) => { const m = pt(s.coudeD, [0, -0.52, 0.02]); scie(L, tr(null, m, [0.0, 0.25, PI / 2 + 0.04], 0.95), 1.45, 0); } }, T));
  A.push(gens("mamie", [-2.35, 0, -2.3], 0.7, pos("mamie", [-2.35, 0, -2.3], 0.7, { ...debout(T, 6), bg: G.croise(), bd: G.croise(), tete: [0.1, 0, -0.08] }), F("plisse", "haut", "pince"), { figurant: true }, T));
  return A;
}
const mixT = (a: [number, number, number], b: [number, number, number?], k: number): [number, number, number] => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2] ?? 0, k)];

// ------------------------------------------------------------------ Scènes 8 et 9 : le nez, l'éternuement, l'après
const CHAT8: Partial<VieChat> = { etoile: true, queueBas: true, oeil: 0.55 };
const FAM = ["mamie", "yanis", "papa", "tata", "tonton"] as const;
function s8(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pa = dit(d, T, 7, 0, 21), h = (f: number, g = 0) => Math.sin(T * f + g), boum = T >= e.boum, apres = T >= e.finBoum;
  const g8 = p === "s8p3" ? k01(T, e.c("s8p3") + 0.35, e.c("s8p3") + 1.3) : p === "s8p4" || p === "s8p5" ? 1 : 0, ins = p === "s8p5" ? k01(T, e.inspire + 0.05, e.silence) : p === "s8p4" ? 0.15 : 0, u = T - e.boum;
  let po = arbre(T, 7), f: Face; const k: KOpt = { nez: 0.001 + g8, etoile: false, chat: { v: { ...CHAT8, tete: [0.12 * h(0.9), 0, 0.06], q: T * 2 } }, queue: p === "s8p1" || p === "s8p2" ? 0.35 + 0.25 * h(1.3) : 1 };
  if (p === "s8p2") { po.bg = [-0.14, 0.5, -0.34]; po.tete = [0.1 * h(1.1), -0.05, 0.08]; f = F("joie", "doux", "sourire"); }
  else if (p === "s8p3") { po.tete = [0.03 * h(7) * g8, -0.05 * g8, 0.05 * h(5) * g8]; f = F(g8 < 0.35 ? "normal" : h(9) > 0.2 ? "plisse" : "grand", g8 < 0.3 ? "doux" : h(8) > 0 ? "inquiet" : "colere", pa ? "doux" : g8 > 0.4 ? "force" : "sourire", [0, 0.9]); }
  else if (p === "s8p5" && !boum) {
    const tr0 = ins * 0.018 * h(47) * k01(T, e.silence - 0.6, e.silence);
    po = { ...po, torse: -0.34 * ins + tr0, tete: [tr0 * 2, -0.42 * ins, tr0 * 2], bg: mixM(po.bg, [-0.5, 1.75, -0.7], ins), bd: mixM(po.bd, [-0.5, 1.75, -0.7], ins) };
    f = T > e.silence ? F("ferme", "haut", "o") : F(ins > 0.25 ? "ferme" : "grand", "inquiet", pa ? "doux" : "o"); k.agite = 0.25 * ins; k.chat!.v = { ...CHAT8, oeil: 0, tete: [0, 0.35 * ins, 0], q: T * 5 }; k.lum = (g) => 0.5 + 0.9 * ins + 0.1 * h(20, g);
  } else if (p === "s8p5") {
    const a = Math.exp(-Math.max(0, u - 0.1) / 0.35) * k01(u, 0, 0.05); po = { ...po, torse: 0.6 * a, tete: [0, 0.4 * a, 0.03], bg: mixM(po.bg, [0.75, 0.9, -0.2], a), bd: mixM(po.bd, [0.75, 0.9, -0.2], a) };
    f = apres ? F("grand", "plat", "ferme") : F("ferme", "colere", "rire"); Object.assign(k, { boules: false, pele: 0.58, pend: true, lum: () => 0, chat: null, queue: undefined, nez: apres ? 0.3 : 1 });
  } else f = F("grand", "inquiet", pa ? "rire" : "force", [0, 0.3], ["sueur"]);
  A.push(kenza(c, K, 0, po, f, k, boum && !apres ? 2 : p === "s8p5" && !boum && ins > 0.2 ? 2 : pa, {}, p === "s8p3" || p === "s8p5"));
  // du début de l'inspiration à la coupe sur la famille, l'objectif est à LEUR place : ils sont hors champ
  if (p !== "s8p5" || T >= e.coupeFamille) A.push(...famille(c));
  return A;
}
/** La famille devant le sapin : émerveillée, inquiète, bombardée, puis décorée. */
function famille(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, h = (f: number, g = 0) => Math.sin(T * f + g), apres = T >= e.finBoum, pm = dit(d, T, 8, 0, 6);
  if (p === "s8p5" && T >= e.buche && !apres) return []; // plan de la bûche : ils se rangent hors champ
  return FAM.map((id, i) => {
    const q = (apres && p !== "s9p2" ? FAM9 : FAM8)[id], ry = cap(q, K), b = respire(debout(T, i), T, i), al = p === "s8p4" ? k01(T, e.c("s8p4") + 0.1 + 0.12 * i, e.c("s8p4") + 0.35 + 0.12 * i) : p === "s8p5" ? 1 : 0, vu = p === "s8p5" && T > e.coupeFamille - 0.3 ? k01(T, e.coupeFamille - 0.05, e.coupeFamille + 0.14) : 0;
    const beau: Pose = { ...b, tete: regarde(q, ry, ECH[id], [0, 3.1, -0.4], 1), ...[{ bg: [-1.15, -0.5, -1.5] as Mb, bd: [-1.15, -0.5, -1.5] as Mb }, { bg: [-2.5, 0.3, -0.4] as Mb, bd: G.pointe(-0.2) }, { bg: G.croise(), bd: G.croise() }, { bg: G.bouche(), bd: [-1.1, -0.45, -1.6] as Mb }, { bg: G.hanche(), bd: [-2.0 + 0.1 * h(3), 0.2, -0.9] as Mb }][i] };
    const inquiet: Pose = { ...beau, torse: -0.12, bg: [-1.5, 0.12, -1.0 + 0.1 * h(7, i)], bd: [-1.5, 0.12, -1.0 - 0.1 * h(7, i)] }, abri: Pose = { ...inquiet, torse: -0.34, bg: [-2.25, [0.2, 0.3, 0.1, 0.1, 0.35][i], -1.2], bd: [-2.25, [0.35, 0.15, 0.3, 0.2, 0.1][i], -1.2], tete: [0.1 * (i % 2 ? 1 : -1), -0.25, 0.15 * (i % 2 ? 1 : -1)] };
    const mort: Pose = { ...b, bg: [-0.05, [0.1, 0.3, 0.12, 0.15, 0.4][i], -0.2], bd: [-0.05, [0.12, 0.1, 0.3, 0.2, 0.15][i], -0.25], tete: id === "mamie" ? [T > e.ah && p === "s9p2" ? 0.1 : 0, 0.02, 0.02] : [0.1 * (alea(i) - 0.5), 0.03 * h(1.2, i), 0.12 * (alea(i * 3) - 0.5)] };
    if (apres && p !== "s9p2") { mort.bg = [-0.06, 0.03, -0.12]; mort.bd = [-0.06, 0.03, -0.12]; }
    const pose = apres ? mort : mixP(mixP(beau, inquiet, al), abri, vu);
    const f: Face = apres ? [F("plisse", "plat", "ferme"), F("grand", "haut", "o"), F("grand", "inquiet", "ferme", [0, 0]), F("grand", "haut", "pince"), F("grand", "plat", "ferme", [0, 0.6])][i] : vu > 0.4 ? F(i % 2 ? "grand" : "ferme", "haut", "rire") : al > 0.4 ? F("grand", "inquiet", ["pince", "o", "force", "o", "force"][i] as Face["bouche"]) : F(i % 2 ? "joie" : "grand", i % 2 ? "doux" : "haut", ["sourire", "rire", "sourire", "o", "sourire"][i] as Face["bouche"]);
    return gens(id, q, ry, pos(id, q, ry, pose), f, { ouv: apres && id === "mamie" ? pm : vu > 0.4 ? 2 : 0, plus: apres ? (L, sq, t) => decore(L, sq, id, i, t) : (L, sq) => { if (id === "tonton" && T > e.nez) boule(L, pt(sq.tete, [0, 0.33, 0.57]), 0.17, ROUGE); } }, T);
  });
}
/** Guirlandes, boules et aiguilles posées sur chacun après l'explosion. */
function decore(L: ListeO, sq: SqP, id: string, i: number, T: number): void {
  const C = ["#F2C23A", "#E83A8A", "#3AA8F0", "#F2C23A", "#C8CCE0"][i];
  if (id === "mamie") { tinsel(L, sq.tete, 0.5, 0.5, 0.76, 0.9, 1.35, "#F2C23A", T, 0.4); tinsel(L, sq.torse, 0.56, 0.36, 0.72, 0.95, 1.1, "#F2C23A", T, 1); boule(L, [0, 1.36, -0.26], 0.15, "#1E78F0", sq.tete); }
  if (id === "yanis") { tinsel(L, sq.torse, 0.6, 0.42, 0.15, 0.8, 2, C, T); boule(L, [0.2, 1.28, 0.1], 0.14, "#FFB81E", sq.tete); boule(L, [-0.27, 1.22, 0.15], 0.12, ROUGE, sq.tete); }
  if (id === "papa") { tinsel(L, sq.torse, 0.64, 0.44, 0.1, 0.95, 2.4, C, T); tinsel(L, sq.tete, 0.52, 0.52, 0.72, 0.62, 1.1, "#F2C23A", T); }
  if (id === "tata") { for (let k = 0; k < 5; k++) boule(L, [-0.42 + 0.21 * k, 0.98 + 0.05 * (k % 2), 0.22], 0.11, ["#E8202E", "#FFB81E", "#1E78F0", "#F03A9A", "#E6ECF6"][k], sq.tete); tinsel(L, sq.torse, 0.58, 0.4, 0.5, 0.98, 1.3, "#2EC07A", T); }
  if (id === "tonton") { boule(L, [0, 0.33, 0.57], 0.17, ROUGE, sq.tete); tinsel(L, sq.torse, 0.7, 0.46, 0.2, 0.9, 1.8, "#E8306A", T); }
  for (let k = 0; k < 9; k++) bx(L, [(alea(i * 9 + k) - 0.5) * 0.8, 0.88 + 0.06 * alea(k), (alea(i * 7 + k * 3) - 0.5) * 0.8], [0.04, 0.03, 0.2], k % 2 ? "#1F8A46" : "#4CC46A", "herbe", [0.2, k * 1.3, 0.2], sq.tete, undefined, false);
}
const RESTE: KOpt = { boules: false, pele: 0.58, pend: true, lum: () => 0, etoile: false };
function s9(c: Ctx): ActeurM[] {
  const { d, T, e } = c, pk = dit(d, T, 8, 7, 11), co = k01(T, e.ah - 0.1, e.ah + 0.12), h = (f: number, g = 0) => Math.sin(T * f + g);
  const po = arbre(T, 8, -0.35 * (1 - co)); po.bg = mixM(po.bg, [-0.95 + 0.12 * h(15), 0.75, -1.0], co); po.bd = mixM(po.bd, [-0.95 - 0.12 * h(14), 0.75, -1.0], co); po.torse = 0.12 * co; po.tete = regarde(K, 0, ECH_K, teteDe(FAM8.mamie, ECH.mamie), 1); if (co > 0.5) po.tete[2] = 0.1 * h(12);
  return [kenza(c, K, 0, po, co > 0.4 ? F("grand", "colere", pk ? "rire" : "force", [-0.2, 0.2]) : F("normal", "plat", "ferme", [-0.3, 0.3]), { ...RESTE, nez: 0.3, oreille: true, herisse: 0.35 }, pk, {}, co > 0.4), ...famille(c)];
}
function s10(c: Ctx): ActeurM[] {
  const { d, T, p, e } = c;
  if (p === "s10p2" && T < e.janvier) return [];
  const pk = dit(d, T, 9, 0, 9);
  if (p === "s10p2") return rue(c, F("plisse", "plat", pk ? "doux" : "ferme"), pk, [0, 0.03, 0.05]);
  const k = k01(T, e.c("s10p1") + 1.4, e.c("s10p1") + 1.75), po = arbre(T, 9, -0.3); po.bd = mixM(po.bd, [-1.5, 0.05, -0.95], fen(T, e.c("s10p1") + 0.6, e.c("s10p1") + 0.85, e.fc("s10p1") - 0.5, e.fc("s10p1") - 0.2)); po.torse = 0.08 * k; po.tete = [0.03, 0.02, -0.08 + 0.05 * k];
  return [kenza(c, K, 0, po, F("plisse", k > 0.5 ? "haut" : "plat", pk ? "doux" : "pince", [0, 0], ["cernes"]), { ...RESTE, nez: 0.2, oreille: true, herisse: 0.3 }, pk)];
}

// ------------------------------------------------------------------ Scènes 10 à 12 : la rue des gens-sapins
const PEAUX = ["#F2CBA8", "#D9A27A", "#8A5A3C", "#F0C4A0", "#B9805A", "#6A4430", "#E8B894"], POILS = ["#2A1C14", "#8A4A22", "#E0B050", "#1A1210", "#B8562E", "#C8C4BC", "#3A2A44"], COUPES: Coupe[] = ["court", "carre", "long", "degrade", "couronne", "afro", "chignon", "boucles", "tresses", "meche", "couettes"], VERTS = ["#2E8A46", "#3E7A3A", "#1E7A5A", "#5A8A2E", "#2A6A4A"];
export const styleRue = (i: number): Style => ({ peau: PEAUX[(i * 3) % 7], poil: POILS[(i * 5) % 7], coupe: COUPES[(i * 7) % 11], tenue: i % 3 ? "pull" : "hoodie", mhaut: "laine", haut: VERTS[i % 5], c2: "#F2EAD8", bas: ["#33405E", "#5A4A3A", "#4A4A52"][i % 3], pied: "#5A3420", acc: i % 5 === 2 ? ["lunettes"] : i % 5 === 4 ? ["echarpe"] : [], c3: "#D8485A" });
function sapinRue(id: string, p: V3, ry: number, i: number, T: number): ActeurM {
  const g = i * 3.1 + 2, ech = 0.86 + 0.18 * alea(g), po = arbre(T, g, -0.25 * alea(g * 5)); po.tete = [0.35 * Math.sin(T * 0.7 + g), 0.06, 0.12 * (alea(g * 3) - 0.5)]; if (i % 4 === 1) po.bd = [-0.05, 0.15, -0.1]; if (i % 6 === 3) { po.bg = G.croise(); po.bd = G.croise(); }
  return acteur(id, p, ry, ech, po, styleRue(i), visage(T, g, F(i % 3 ? "plisse" : "normal", "plat", i % 2 ? "ferme" : "triste", [0, 0], i % 2 ? ["cernes"] : [])), { figurant: true, etat: { enLair: true, saisit: ["pot"] }, plus: (L, sq, t) => { sapin(L, sq, t, { boules: i % 3 === 0 ? boules(sq, t).filter((_, k) => k % 4 === i % 4) : null, lum: i % 2 ? () => 0 : null, pele: 0.35 + 0.35 * alea(g * 7), pend: true, g: i * 50, vert: ["#2A7A44", "#4A7A3A", "#6A7A3A"][i % 3], pointes: ["#5AA85A", "#8A9A4A", "#A89A4A"][i % 3] }); if (i % 3 !== 1) etoileTete(L, sq, { pen: 1.1 * (alea(g * 9) - 0.5), lum: 0.35 }); } });
}
function rue(c: Ctx, f: Face, ouv: number, tete: [number, number, number], fixe = false): ActeurM[] {
  const { d, T, e, p } = c, po = arbre(T, 10, -0.42), pv = dit(d, T, 10, 3, 9), fr = 0.012 * Math.sin(T * 37), der = T >= e.chute;
  po.tete = tete; po.bg = [-0.2 + fr, 0.42, -0.5]; po.bd = [-0.2 - fr, 0.42, -0.5];
  const A = [kenza(c, K11, p === "s12p1" ? mel(RY11, 0.62, k01(T, e.c("s12p1") - 0.1, e.c("s12p1") + 0.3)) : RY11 - 0.0, po, { ...f, traits: ["cernes", "joues"] }, { ...RESTE, nez: 0.45, oreille: !der, herisse: 0.2, etoile: false }, ouv, {}, fixe)];
  const seul = p === "s10p2";
  if (!seul) {
    const vo = arbre(T, 11, -0.2); vo.tete = p === "s11p1" ? mixT([0.05, 0.05, 0], regarde(V11, RY11 - 0.1, 1, teteDe(K11, ECH_K), 1, 0.9), fen(T, t10(d, 3) - 0.35, t10(d, 3) - 0.1, 99, 100)) : [0.1, 0.04, 0.05];
    A.push(acteur("voisin", V11, RY11 - 0.1, 1.02, vo, VOISIN, visage(T, 6.6, F("plisse", "plat", pv ? "doux" : "ferme", [0, 0], ["barbe", "cernes"])), { ouv: pv, etat: { enLair: true, saisit: ["pot"] }, plus: (L, sq, t) => { sapin(L, sq, t, { boules: boules(sq, t).filter((_, k) => k % 3 === 0), lum: (g) => (g === 2 && Math.sin(t * 7) > 0.6 ? 0.8 : 0), pele: 0.5, pend: true, g: 900, vert: "#4A7A3A", pointes: "#8A9A4A" }); etoileTete(L, sq, { pen: -0.5, lum: 0.4 }); } }));
    SAPINS.forEach((q) => A.push(sapinRue(`rue${q.i}`, q.p, q.ry, q.i, T)));
  }
  return A;
}
const t10 = (d: Donnees, k: number) => d.mw[10]?.[k]?.[0] ?? 0;
function s11(c: Ctx): ActeurM[] {
  const { d, T, p, e } = c;
  if (p === "s12p1") { const pk = dit(d, T, 11, 0, 8), k = k01(T, e.chute + 0.05, e.chute + 0.3), r = k01(T, e.chute + 0.75, e.chute + 0.95); return rue(c, F(k > 0.5 && r < 0.5 ? "bas" : "normal", k > 0.5 ? "plat" : "haut", pk ? "sourire" : "pince", [0.3 * k * (1 - r), 0.7 * k * (1 - r)]), pk, [-0.14 + 0.24 * k * (1 - r), 0.04 + 0.2 * k * (1 - r), -0.1], true); }
  const pk = dit(d, T, 10, 0, 2), m = p === "s11p1" ? fen(T, e.c("s11p1") + 0.05, e.c("s11p1") + 0.3, t10(d, 6) + 0.1, t10(d, 6) + 0.45) : 0;
  return rue(c, F(m > 0.5 ? "grand" : "plisse", m > 0.5 ? "haut" : "plat", pk ? "doux" : "pince", [-0.5 * m, 0]), pk, mixT([0, 0.03, 0.04], regarde(K11, RY11, ECH_K, teteDe(V11), 1, 1.15), m));
}

// ------------------------------------------------------------------ Aiguillage
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map()));
  const cle = Math.round(T * 1000); let A = m.get(cle); if (A) return A;
  const p = H.seg(d, T), c: Ctx = { d, T, e: E(d), p };
  const n = Number(p.slice(1, p.indexOf("p")));
  A = p === "s2p4" ? [] : [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s11][n - 1](c);
  if (m.size > 6) m.clear(); m.set(cle, A); return A;
}
export { chapeau, lisse, sursaut, FICHE };
