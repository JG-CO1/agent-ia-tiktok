/** Lieu « colline » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import { bx } from "../../../atelier/dessin";
import { ASSISE } from "../../../atelier/decors";
import { bavarde, dit, type Donnees } from "../../../atelier/temps";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, mixP, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, jambeVers, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { ARMAND_NU, BANC, ECH, ECH_AGE, F, FACE, FOSSES, TOMBE, aGenoux, acteur, bouquet, casquetteTenue, centreCloche, creuse, deuil, entreMains, habitant, lanterne, ou as corps, parapluie, paume, pelle, perso, recueilli, voute, xChemin, ySol, Y_VILLAGE, type ActeurM, type Face, type Nom, type Passant, type Style } from "../../commun";
import { H as HOR, K, deb, finDe, type Seg } from "./coupe";
import { BOUL, BROUETTE, COFFRE, E_BR, FOUR, H_FOUR, LUCIEN, ROSE, RY_BR, SEAU } from "./decor";
import { bocal, bonnetNuit, brioche, calendrier, cocotte, coiffe, louche, loupe, recette, sabot, sandwich, tablier } from "./objets";

type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; plie?: number; touche?: string[]; ech?: number; style?: Partial<Style>; id?: string; dos?: number; figurant?: boolean };
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains ; `dos` : voûte. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02 };
  if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd;
  if (o.dos) q = voute(q, o.dos);
  const b = q.tete ?? [0, 0, 0]; q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), b[1] + 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  q = plante(p, ry, ech, q); return o.plie ? flechit(p, ry, ech, q, o.plie) : q;
}
const extra = (o: O): Partial<ActeurM> => ({ ouv: o.ouv, plus: o.plus, etat: { touche: o.touche }, ...(o.figurant ? { figurant: true } : {}) } as Partial<ActeurM>);
/** Un personnage nommé, debout. */
const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? 0; return perso(nom, p, ry, tenue(T, p, ry, e, p[0] * 3 + p[2] * 5, { dos: nom === "armand" ? 0.12 : nom === "dame" ? 0.1 : undefined, ...o }), face, { ...extra(o), ech: e, style: o.style, id: o.id }); };
const hab = (T: number, id: string, i: number, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? 0.93 + 0.12 * alea(i * 5 + 2), ry = o.ry ?? 0; return habitant(id, i, p, ry, tenue(T, p, ry, e, i * 1.7, o), face, { ...extra(o), ech: e }); };
const noir = (T: number, id: string, i: number, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? 0.93 + 0.12 * alea(i * 5 + 2), ry = o.ry ?? 0; return deuil(id, i, p, ry, tenue(T, p, ry, e, i * 1.7, o), face, { ...extra(o), ech: e }); };
/** Quelqu'un d'habillé exprès. */
const joue = (T: number, id: string, st: Style, ech: number, p: V3, face: Face, o: O = {}): ActeurM => acteur(id, p, o.ry ?? 0, ech, tenue(T, p, o.ry ?? 0, ech, p[0] + p[2], o), st, face, extra(o));
/** Les deux mains sur les oreilles (`k`), ou une seule, en cornet (`c`). */
const oreilles = (a: ActeurM, k: number, c?: "g" | "d"): ActeurM => { const M = squelette(a.p, a.ry, a.pose, a.ech).tete, e = (s: number): V3 => pt(M, [s * (c ? 0.62 : 0.56), 0.16, c ? 0.2 : 0.06]); return { ...a, pose: saisir(a.p, a.ry, a.ech, a.pose, c ? { [c]: e(c === "g" ? 1 : -1) } : { g: e(1), d: e(-1) }, k) }; };
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Point devant la bouche. */
const bouche = (p: V3, ry: number, ech: number, q: Pose, dx = 0): V3 => pt(squelette(p, ry, q, ech).tete, [dx, 0.12, 0.56]);
/** Un point du repère du corps (x à sa gauche, z devant), en monde. */
const dev = (p: V3, ry: number, e: number, q: V3): V3 => pt(tr(null, p, [0, ry, 0], e), q);

// ------------------------------------------------------------------ Habits
const BOULANGERE: Style = { peau: "#F0CDB0", poil: "#B8602A", iris: "#4E7A4A", coupe: "chignon", tenue: "robe", haut: "#E87A24", jupe: "#E87A24", c2: "#F6B04A", c3: "#F6B04A", bas: "#F0CDB0", pied: "#8A4A24" };
const VOISINE: Style = { peau: "#EBC29E", poil: "#3A2418", iris: "#5A3E26", coupe: "carre", tenue: "robe", haut: "#C23A46", jupe: "#C23A46", c2: "#F6D8C8", c3: "#F6D8C8", bas: "#EBC29E", pied: "#7A2A2E" };
const AMIE: Style = { peau: "#C98E66", poil: "#E4E0DC", iris: "#3A2A1E", coupe: "chignon", tenue: "robe", haut: "#F0D8C0", jupe: "#F0D8C0", c2: "#C23A46", c3: "#C23A46", bas: "#C98E66", pied: "#5A3A2A", acc: ["lunettes"] };
const FRERE: Style = { peau: "#E2B48C", poil: "#E8E4DE", iris: "#4A6A9A", coupe: "couronne", tenue: "manteau", haut: "#34558E", c2: "#4A6EA8", c3: "#E2DCCB", bas: "#2A3A5A", pied: "#2A2628", mhaut: "laine", acc: ["casquette"] };

// ------------------------------------------------------------------ Ouverture : le troisième refus
const FM = FOSSES.maman, FB = FOSSES.b;
export const MOI: V3 = [16.5, 0, -1.2], ARM: V3 = [11.7, 0, -1.1], RY_MOI = -1.72, RY_ARM = 1.36;
const RECUL = 0.75, D_RECUL = 0.5;
/** Un pas en arrière, un pied puis l'autre (`u` 0..1). */
function pasArriere(p0: V3, ry: number, ech: number, pose: Pose, u: number): { p: V3; pose: Pose } {
  const k = borne(u), dx = -Math.sin(ry), dz = -Math.cos(ry), av = (q: number): V3 => [p0[0] + dx * RECUL * q, p0[1], p0[2] + dz * RECUL * q], p = av(lisse(k)), P = plante(p, ry, ech, pose); if (k <= 0 || k >= 1) return { p, pose: P };
  const a = lisse(borne(k / 0.55)), b = lisse(borne((k - 0.45) / 0.55)), q: Pose = { ...P, y: (P.y ?? 0) - 0.05 * Math.sin(PI * k) }, sq = squelette(p, ry, q, ech), lat = (s: number, w: number, h: number): V3 => { const c = av(w); return [c[0] + s * 0.23 * ech * Math.cos(ry), h, c[2] - s * 0.23 * ech * Math.sin(ry)]; };
  q.jd = jambeVers(sq, "d", lat(-1, a, 0.16 * Math.sin(PI * a))); q.jg = jambeVers(sq, "g", lat(1, b, 0.16 * Math.sin(PI * b))); return { p, pose: q };
}
const PREMIER: V3[] = Array.from({ length: 10 }, (_, i) => [6.8 + i * 1.66 + 0.08 * (alea(i) - 0.5), 0, 2.75 + 0.22 * (alea(i * 3) - 0.5)] as V3), DERRIERE: V3[] = Array.from({ length: 20 }, (_, i) => [7.0 + (i % 10) * 1.5 + (i < 10 ? 0.75 : 0.1) + 0.2 * (alea(i * 5) - 0.5), 0, 4.25 + (i < 10 ? 0 : 1.45) + 0.2 * (alea(i * 7) - 0.5)] as V3);
export const NB_NOIRS = PREMIER.length + DERRIERE.length;
/** Instant où toute l'assemblée recule d'un pas, ensemble. */
export const tRecul = (d: Donnees): number => deb(d, "OUV-3") + 0.22;
/** Les rangs du fond, silhouettes en noir (dans `effets`). */
export const fondNoir = (d: Donnees, T: number): Passant[] => { const u = lisse(borne((T - tRecul(d)) / D_RECUL)); return DERRIERE.map((p, i) => ({ p: [p[0], 0, p[2] + RECUL * u] as V3, ry: PI + 0.2 * (alea(i * 3) - 0.5), i: i + 3, ech: 0.95 + 0.12 * alea(i * 2), g: i * 1.7, penche: -0.05 * Math.sin(PI * borne((T - tRecul(d)) / D_RECUL)) })); };
function assemblee(d: Donnees, T: number, s: Seg): ActeurM[] {
  const u = (T - tRecul(d)) / D_RECUL, peur = 1 - k01(T, deb(d, "OUV-6"), deb(d, "OUV-6") + 0.8);
  if (s === "OUV-1" || s === "OUV-2" || s === "OUV-5" || s === "OUV-7") return [];
  return PREMIER.map((p0, i) => {
    const ry = PI + 0.05 * (i - 4.5), ech = 0.94 + 0.1 * alea(i * 5 + 2), g = i * 1.7, bras: Mb = [-1.35 + 0.05 * Math.sin(T * 5 + g), -0.5, -1.75], leve = i % 3 === 1 ? 1 : i % 3 === 2 ? 0.5 : 0, k = leve * peur * k01(T, deb(d, "OUV-3") - 0.2, deb(d, "OUV-3") + 0.1);
    const base = respire({ ...debout(T, g), torse: 0.02 - 0.08 * peur, tete: [0.12 * Math.sin(T * 0.8 + g), -0.04, 0], bg: mixM([-0.12, 0.03, -0.35], bras, k), bd: mixM([-0.12, 0.03, -0.35], bras, i % 3 === 1 ? k : 0) }, T, g, 0.2 * peur), r = pasArriere(p0, ry, ech, base, u);
    return deuil(`n${i}`, i, r.p, ry, r.pose, peur > 0.5 ? [F("grand", "inquiet", "o", [0, 0.05]), F("grand", "haut", "ferme", [0, 0.05]), F("grand", "inquiet", "pince", [0, 0])][i % 3] : FACE.triste, { ech });
  });
}
function ouverture(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), tombe = centreCloche("maman"), terreP: V3 = [FM.x, 0.4, FM.z];
  // le narrateur : le bras devant le visage, puis il baisse les bras ; il regarde la terre, la cloche, Armand
  const abri = fen(T, -1, -0.5, 1.5, 2.4), versA = k01(T, k.casquette - 0.2, k.casquette + 0.3), parle = s === "OUV-8" ? dit(d, T, 0, 35, 39) : 0, face8 = k01(T, deb(d, "OUV-8") - 0.4, deb(d, "OUV-8") - 0.05);
  const vue: V3 = T < deb(d, "OUV-4") ? terreP : tombe, r1 = regarde(MOI, RY_MOI, 1, vue), r2 = regarde(MOI, RY_MOI, 1, [ARM[0], 2.2, ARM[2]]), r3: V3 = [-0.66, -0.02, 0];
  const tete: [number, number, number] = [mel(mel(r1[0], r2[0], versA), r3[0], face8), mel(mel(r1[1], r2[1], versA), r3[1], face8) + 0.05, 0];
  const moi = pers(T, "moi", MOI, abri > 0.5 ? F("ferme", "inquiet", "pince") : parle || face8 > 0.5 ? F("normal", "inquiet", "ferme") : T > k.refuse ? F("grand", "inquiet", "o") : F("grand", "inquiet", "ferme"), { ry: RY_MOI, tete, torse: mel(0.03, -0.12, abri), bg: mixM([-0.1, 0.1, -0.35], [-1.75, -0.5, -1.5], abri), bd: mixM([-0.1, 0.1, -0.35], [-1.35, -0.45, -1.3], abri), fort: 0.35, ouv: parle });
  // Armand : la main au front, la casquette quitte la tête, puis contre sa poitrine
  const monte = k01(T, k.enleve - 0.42, k.enleve - 0.02), descend = k01(T, k.enleve + 0.12, k.casquette + 0.25), nu = T >= k.enleve, q0 = respire(voute(debout(T, 3), 0.12), T, 3, 0.1);
  let pose: Pose = { ...q0, tete: regarde(ARM, RY_ARM, ECH.armand, T < k.enleve - 0.4 ? tombe : [MOI[0], 2.4, MOI[2]], 0.9) as [number, number, number] };
  const tenu = recueilli(pose, 1), rep = tenu.tete!; pose = { ...pose, bg: mixM(mixM(pose.bg, [-2.62, 0.1, -1.35], monte), tenu.bg, descend), bd: mixM(pose.bd, tenu.bd, k01(T, k.enleve + 0.3, k.casquette + 0.25)), tete: [mel(pose.tete![0], rep[0], 0), mel(pose.tete![1], 0.3, descend * (1 - k01(T, k.dit - 0.35, k.dit - 0.05))), 0] };
  pose = plante(ARM, RY_ARM, ECH.armand, pose);
  const ouA = dit(d, T, 0, 32, 34), armand = perso("armand", ARM, RY_ARM, pose, T < k.enleve ? F("grand", "inquiet", "ferme") : ouA ? F("normal", "triste", "ferme") : F("normal", "triste", "ferme", [0, 0.05]), { ouv: ouA, style: nu ? ARMAND_NU : undefined, plus: (L, sq) => { if (nu) { const a = pt(paume(sq, "g"), [0, 0, 0]), M = entreMains(sq), b = pt(M, [0, 0, 0]); casquetteTenue(L, tr(null, [mel(a[0], b[0], descend), mel(a[1], b[1] + 0.05, descend), mel(a[2], b[2], descend)], [mel(-1.0, 0, descend), RY_ARM, 0], 0.95, "YXZ")); } } });
  return [moi, armand, ...assemblee(d, T, s)];
}

// ------------------------------------------------------------------ La règle : on enterre, on se tait, ou ça sonne
const NOIRS_B: Array<[number, number, number]> = [[-13.3, -7.5, 2], [-12.7, -5.9, 1], [-18.6, -3.3, 4], [-13.2, -1.3, 7], [-18.5, -7.1, 0], [-18.9, -5.2, 5]];
export const PELLETEUR: V3 = [-17.7, 0, -1.3];
function enterre(_d: Donnees, T: number): ActeurM[] {
  const u = (T / 1.05) % 1, ry = 0.95, q = plante(PELLETEUR, ry, ECH.armand, creuse(u));
  return [perso("armand", PELLETEUR, ry, q, FACE.calme, { plus: (L, sq) => pelle(L, sq) }), ...NOIRS_B.map(([x, z, i], n) => { const p: V3 = [x, 0, z]; return noir(T, `b${n}`, i, p, [FACE.triste, FACE.ferme, FACE.doux][n % 3], { ry: vers(p, [FB.x, 0, FB.z]), bg: [-0.42, -0.3, -0.75], bd: [-0.42, -0.3, -0.75], tete: [0.06 * Math.sin(T + n), 0.3, 0] }); })];
}
/** Armand assis sur sa brouette, sandwich en main ; le petit sur son seau, l'autre moitié du sandwich. */
const H_BR = 1.02 * E_BR + 0.02, P_ARM: V3 = [BROUETTE[0] + 0.3 * Math.sin(RY_BR), 0, BROUETTE[2] + 0.3 * Math.cos(RY_BR)], P_PET: V3 = [SEAU[0], 0, SEAU[2]], RY_PET = -0.8;
export const E_PET = ECH_AGE(7);
function attente(d: Donnees, T: number): ActeurM[] {
  const k = K(d), dire = deb(d, "ATT-3"), ouA = dit(d, T, 1, 60, 73), parle = k01(T, dire - 0.35, dire - 0.05);
  const mord = Math.max(fen(T, k.attendre - 0.3, k.attendre + 0.05, k.attendre + 0.3, k.attendre + 0.65), fen(T, k.vieux - 0.35, k.vieux, k.vieux + 0.3, k.vieux + 0.65)), salue = fen(T, k.cest - 0.05, k.cest + 0.3, k.cest + 0.75, k.cest + 1.1), croque = T > k.vieux ? 2 : T > k.attendre ? 1 : 0;
  let q = respire(voute(assisSur(T, H_BR, ECH.armand, 2, { bg: [-0.7, 0.08, -0.7], bd: [-0.7, 0.05, -1.1] }), 0.12), T, 2, 0.08), mache = croque && !ouA ? 0.03 * Math.sin(T * 13) * (1 - mord) * (1 - parle) : 0;
  const geste = 0.12 * Math.sin((T - dire) * 5.2) * (ouA ? 1 : 0.25);
  q.tete = [mel(mel(-0.25, 0.1, salue), 0.72 + 0.08 * Math.sin(T * 2.2), parle), 0.0 + mache + 0.05 * geste, 0.04 * Math.sin(T * 1.7)];
  const repos = dev(P_ARM, RY_BR, ECH.armand, [-0.28, 1.36, 0.72]), dit2 = dev(P_ARM, RY_BR, ECH.armand, [-0.5, 1.62 + geste, 0.72]), b = bouche(P_ARM, RY_BR, ECH.armand, q, -0.12), cib: V3 = [0, 1, 2].map((i) => mel(mel(repos[i], dit2[i], parle), b[i], mord)) as V3;
  q = saisir(P_ARM, RY_BR, ECH.armand, q, { d: cib }, 1); if (salue > 0.01) q.bg = mixM(q.bg, [-2.45, 0.18, -1.55], salue); if (parle > 0.01) q.bg = mixM(q.bg, [-0.95 + geste, 0.35, -0.75], parle * fen(T, dire + 0.5, dire + 0.9, dire + 3.4, dire + 3.9));
  const armand = perso("armand", P_ARM, RY_BR, q, ouA ? F("normal", "doux", "ferme") : salue > 0.4 ? FACE.sourit : mord > 0.6 ? F("ferme", "haut", "o") : F("normal", "doux", "ferme", [-0.1, 0]), { ouv: ouA || (mord > 0.7 ? 1 : 0), assise: true, posture: "assis", plus: (L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: Parameters<NonNullable<ActeurM["plus"]>>[1]) => { const m = pt(paume(sq, "d"), [0, 0, 0]); sandwich(L, tr(null, [m[0], m[1] + 0.1, m[2]], [0, RY_BR + PI, 0.12], 0.95), croque); } } as Partial<ActeurM>);
  const mp = fen(T, k.attendre + 0.5, k.attendre + 0.8, k.attendre + 1.05, k.attendre + 1.35), bp = T > k.attendre + 0.9 ? 1 : 0; let w = respire(assisSur(T, 0.52, E_PET, 5, { bg: [-0.8, 0.05, -0.95], bd: [-0.8, 0.05, -0.95] }), T, 5, 0.08);
  w.tete = [mel(-0.1, -0.78, k01(T, k.cest - 0.4, k.cest)) + 0.1 * Math.sin(T * 1.3), mel(0.04, -0.2, parle), 0.05 * Math.sin(T * 1.1)]; const rp = dev(P_PET, RY_PET, E_PET, [0.2, 1.3, 0.74]), bq = bouche(P_PET, RY_PET, E_PET, w, 0.1), c2: V3 = [0, 1, 2].map((i) => mel(rp[i], bq[i], mp)) as V3; w = saisir(P_PET, RY_PET, E_PET, w, { g: c2 }, 1);
  const petit = perso("petit", P_PET, RY_PET, w, parle > 0.5 ? F("grand", "haut", "o", [-0.1, -0.1]) : mp > 0.6 ? F("ferme", "haut", "o") : FACE.sourit, { ech: E_PET, assise: true, posture: "assis", plus: (L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: Parameters<NonNullable<ActeurM["plus"]>>[1]) => { const m = pt(paume(sq, "g"), [0, 0, 0]); sandwich(L, tr(null, [m[0], m[1] + 0.08, m[2]], [0, RY_PET, -0.1], 0.72), 1 + bp); } } as Partial<ActeurM>);
  return [armand, petit];
}

// ------------------------------------------------------------------ Alors on cherche quoi ; le boulanger
const P_BOU: V3 = [11.55, 0, 15.5];
function cherche(T: number): ActeurM[] {
  const a: V3 = [12.15, 0, 14.0], g = aGenoux(T, 1), t = 0.05 * Math.sin(T * 3); let q: Pose = { ...g, torse: 0.2, tete: [-0.15, 0.1 + t, -0.62], bg: [-1.35, 0.1, -0.5], bd: [-0.4, 0.1, -0.7] }; q = saisir(a, 1.35, 0.95, q, { g: [12.98, 1.35, 14.0] }, 1);
  const lo: V3 = [16.5, 0, 15.0], ry2 = vers(lo, [14.1, 0, 14.6]), l2 = dev(lo, ry2, 1, [-0.2, 1.82, 0.85]), am: V3 = [11.1, 0, 16.6], pe: V3 = [15.4, 0, 17.5], po = dev(pe, 0.2, E_PET, [0, 1.95 + 0.06 * Math.sin(T * 7), 0.72]);
  return [
    habitant("c0", 2, a, 1.35, q, F("ferme", "haut", "pince"), { ech: 0.95, posture: "genoux" }),
    hab(T, "c1", 4, lo, F("grand", "haut", "ferme", [0, 0.1]), { ry: ry2, torse: 0.26, tete: [0.1 * Math.sin(T * 2.4), 0.08, 0], d: l2, bg: G.hanche(), plus: (L, sq) => { const m = pt(paume(sq, "d"), [0, 0, 0]); loupe(L, tr(null, [m[0], m[1] + 0.16, m[2]], [0, ry2, 0])); } }),
    pers(T, "armand", am, F("normal", "haut", "pince", [0.1, -0.1]), { ry: 0.55, bd: G.tete(0.1 * Math.sin(T * 9)), bg: G.hanche(), tete: [0.15 + 0.1 * Math.sin(T * 2), 0.05, 0.1] }),
    pers(T, "petit", pe, F("grand", "haut", "o", [0, -0.3]), { ry: 0.2, ech: E_PET, g: [po[0] + 0.17, po[1], po[2]], d: [po[0] - 0.17, po[1], po[2]], tete: [0, -0.34, 0], plus: (L) => { bx(L, [po[0], po[1] + 0.2, po[2]], [0.34, 0.34, 0.34], "#B8643A", "lisse", undefined, null, undefined, false); bouquet(L, tr(null, [po[0], po[1] + 0.3, po[2]]), 5, ["#F08A24", "#F2B03A"], 0.6); } }),
    hab(T, "c2", 4 + 4, [17.3, 0, 16.4], F("normal", "colere", "pince", [0.2, 0]), { ry: -0.35, bg: [-1.0 + 0.16 * Math.sin(T * 4), 0.25, -0.9], bd: [-1.0 - 0.16 * Math.sin(T * 4), 0.25, -0.9], tete: [0.35 * Math.sin(T * 4), 0.1, 0], plus: (L, sq) => { sabot(L, tr(null, pt(paume(sq, "g"), [0, 0.1, 0]), [0, 0.6, 0], 0.8), "#8A4A3A"); const m = pt(paume(sq, "d"), [0, 0.1, 0]); bx(L, m, [0.42, 0.3, 0.05], "#F6EEDC", "papier", [0.2, -0.3, 0], null, undefined, false); } }),
  ];
}
function boulanger(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), cl = centreCloche(BOUL), habille = (fou: number): ActeurM["plus"] => (L, sq) => { tablier(L, sq); if (fou < 0.5) coiffe(L, sq); };
  if (s === "BOU-1") return [joue(T, "boulangere", BOULANGERE, 0.95, P_BOU, F("normal", "inquiet", "pince"), { ry: 1.0, regard: cl, bg: G.hanche(), bd: G.hanche(), plus: habille(0) })];
  if (s === "BOU-2") { const j = (T - deb(d, "BOU-2")) / (finDe(d, "BOU-2") - deb(d, "BOU-2")), f = 0.08 * Math.sin(T * 13); return [oreilles(joue(T, "boulangere", { ...BOULANGERE, coupe: j > 0.45 ? "petard" as const : "chignon" as const }, 0.95, P_BOU, F(j > 0.7 ? "ferme" : "grand", "inquiet", "pince"), { ry: 0.75, bg: [-2.35 + f, 0.32, -2.3], bd: [-2.35 - f, 0.32, -2.3], tete: [0.12 * Math.sin(T * 5), 0.12, 0.08 * Math.sin(T * 7)], torse: 0.08, fort: 0.5, plus: habille(j > 0.45 ? 1 : 0) }), 1)]; }
  if (s === "BOU-3") return [0, 6, 4, 9, 2, 11].map((i, n) => { const p: V3 = [-3.5 + n * 1.38, 0, 10.4 + 0.75 * (n % 2)], f = 0.06 * Math.sin(T * 14 + n * 2), e = n === 3 ? 0.68 : 0.97; const a = hab(T, `v${n}`, i, p, { ...F(n % 3 === 0 ? "ferme" : "grand", "colere", n % 2 ? "triste" : "pince"), traits: ["cernes"] }, { ech: e, ry: 0.06 * (2.5 - n), bg: [-2.35 + f, 0.32, -2.3], bd: [-2.35 - f, 0.32, -2.3], tete: [0.16 * Math.sin(T * 6 + n), 0.06, 0.1 * Math.sin(T * 8 + n)], fort: 0.5, plus: (L, sq) => bonnetNuit(L, sq, ["#5A7AC0", "#C2452F", "#6A9A5A"][n % 3], T) }); const b = oreilles(a, 1); return { ...b, style: { ...a.style, tenue: "robe" as const, haut: ["#DCE6F4", "#F6E2C8", "#E4F0DC", "#F2DCE4"][n % 4], jupe: ["#DCE6F4", "#F6E2C8", "#E4F0DC", "#F2DCE4"][n % 4], c2: "#FFFFFF", acc: [] } }; });
  if (s === "BOU-4") { const p: V3 = [COFFRE[0], 0, COFFRE[2] - 1.0], a = T * 7.5, l = Math.sin(a), h = 0.5 + 0.5 * Math.sin(a), h2 = 0.5 - 0.5 * Math.sin(a); return [joue(T, "boulangere", BOULANGERE, 0.95, p, F("grand", "inquiet", "pince", [0, 0.3]), { ry: 0, torse: 0.3 + 0.06 * l, tete: [0.3 * l, 0.12, 0], bg: [mel(-0.75, -2.5, h), mel(0.05, 0.5, h), -0.6], bd: [mel(-0.75, -2.5, h2), mel(0.05, 0.5, h2), -0.6], fort: 0.4, plus: habille(0) })]; }
  if (s === "BOU-5") { // le sabot retourné : la recette en tombe, dans sa main
    const p: V3 = [2.55, 0, 1.0], tourne = k01(T, deb(d, "BOU-5") + 0.05, deb(d, "BOU-5") + 0.45), tombe = borne((T - k.sabot + 0.12) / 0.34), h: V3 = [1.72, 1.86, 1.75], bas: V3 = [2.75, 1.22, 1.95], y = mel(1.78, 1.6, tombe * tombe);
    return [joue(T, "boulangere", BOULANGERE, 0.95, p, tombe > 0.4 ? F("grand", "haut", "rire", [0, 0.1]) : F("grand", "inquiet", "o", [0.1, 0]), { ry: 0.05, tete: [-0.05, tombe > 0.4 ? 0.08 : -0.02, 0], d: h, g: bas, plus: (L, sq) => { tablier(L, sq); coiffe(L, sq); sabot(L, tr(null, [h[0], h[1] + 0.2, h[2]], [mel(0.2, 1.75, tourne) + 0.12 * Math.sin(T * 30) * (1 - tombe) * tourne, 0.3, 0], 0.95)); if (tombe > 0) recette(L, tr(null, [mel(h[0], 2.52, tombe), y - 0.16, mel(1.9, 2.14, tombe)], [-0.1, 0.18 - 0.5 * (1 - tombe), 0.7 * (1 - tombe)]), 0.56); } })];
  }
  // BOU-6 : elle croque ; la cloche s'arrête net
  const m = k01(T, deb(d, "BOU-6") - 0.1, deb(d, "BOU-6") + 0.42), croc = T > deb(d, "BOU-6") + 0.5, baisse = k01(T, k.rien + 0.1, k.rien + 0.5), base = tenue(T, P_BOU, 1.0, 0.95, 3, {}), b = bouche(P_BOU, 1.0, 0.95, base), r = dev(P_BOU, 1.0, 0.95, [0, 1.42, 0.78]), kk = m * (1 - baisse), c: V3 = [0, 1, 2].map((i) => mel(r[i], b[i], kk)) as V3, e = 0.2;
  return [joue(T, "boulangere", BOULANGERE, 0.95, P_BOU, T > k.rien ? F("grand", "haut", "sourire", [0.1, 0]) : croc ? F("ferme", "doux", "sourire") : F("joie", "haut", "o"), { ry: 1.0, ouv: croc ? (Math.sin(T * 14) > 0.2 && T < k.rien ? 1 : 0) : 2, tete: [T > k.rien ? 0.28 * baisse : 0, 0.02, 0], g: dev([c[0], c[1] - 0.12, c[2]], 1.0, 1, [e, 0, 0]), d: dev([c[0], c[1] - 0.12, c[2]], 1.0, 1, [-e, 0, 0]), plus: (L, sq) => { tablier(L, sq); coiffe(L, sq); brioche(L, tr(null, [c[0], c[1] - 0.18, c[2]], [0, 1.0 + PI, 0], 0.92), croc ? 1 : 0); } })];
}

// ------------------------------------------------------------------ Madame Rose et la cocotte
export const COC0: V3 = [26.95, 0, -0.2], COC1: V3 = [26.95, 0, -2.45];
/** Où est la cocotte : portée à bout de bras, posée au mot « cocotte ». */
export function cocotteA(d: Donnees, T: number): { p: V3; porte: number } { const k = K(d), a = deb(d, "COC-3"), u = borne((T - a) / Math.max(0.3, k.pose - 0.18 - a)), porte = 1 - k01(T, k.pose - 0.18, k.pose + 0.08), z = mel(COC0[2], COC1[2], u); return { p: [COC1[0], 0.52 * porte + 0.05 * porte * Math.abs(Math.sin(u * PI * 3)), z], porte }; }
function rose(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), cl = centreCloche(ROSE);
  if (s === "COC-1") {
    const sort = k01(T, k.cocotte - 0.2, k.cocotte + 0.18), p: V3 = [26.6, 0, -7.95], cache: Pose = { ...aGenoux(T, 1), torse: mel(0.3, 0.12, sort), roulis: mel(-0.18, 0.3, sort), tete: [0.25 * Math.sin(T * 5) * (1 - sort), mel(0.3, -0.05, sort), mel(0, -0.2, sort)] };
    return [acteur("voisine", p, 0, 0.93, cache, VOISINE, F("grand", "inquiet", sort > 0.5 ? "pince" : "o", [0.25 * Math.sin(T * 6), 0]), { posture: "genoux" }), hab(T, "r0", 2, [23.7, 0, -4.9], F("normal", "haut", "pince"), { ry: 1.0, regard: cl, bg: G.quoi(0.06 * Math.sin(T * 5)), bd: G.quoi(-0.06 * Math.sin(T * 5)) }), pers(T, "armand", [29.75, 0, -3.9], F("normal", "haut", "pince"), { ry: -0.75, regard: [27, 1.0, -4.6], bd: G.tete(0.1 * Math.sin(T * 8)), bg: G.hanche() })];
  }
  if (s === "COC-2") { // elle tourne la sauce, elle entend la cloche, elle se fige
    const fige = k01(T, k.pretee - 0.08, k.pretee + 0.12), a = T * 5, p: V3 = [FOUR[0], 0, FOUR[2] - 1.25], tour: V3 = [FOUR[0] - 0.62 + 0.14 * Math.cos(a) * (1 - fige), H_FOUR + 1.32 + 0.2 * k01(T, k.pretee, k.pretee + 0.25), FOUR[2] - 0.2 + 0.16 * Math.sin(a) * (1 - fige)];
    return [joue(T, "voisine", VOISINE, 0.98, p, fige > 0.5 ? F("grand", "inquiet", "pince", [0.35, 0]) : F("joie", "haut", "sourire", [0, 0.1]), { ry: 0, d: tour, bg: mixM([-0.75, 0.3, -0.9], [-1.5, -0.5, -2.1], fige), tete: [mel(0.12 * Math.sin(T * 3), 0.42, fige), mel(0.14, -0.06, fige), 0.06 * Math.sin(T * 3) * (1 - fige)], torse: mel(0.12, 0.0, fige), plus: (L, sq) => { tablier(L, sq, "#FBF6EA"); const m = pt(paume(sq, "d"), [0, 0, 0]); louche(L, tr(null, [m[0] + 0.08, m[1] - 0.4, m[2]], [0.1, 0, 0.22 + 0.08 * Math.cos(a) * (1 - fige)])); } })];
  }
  const c = cocotteA(d, T), a = deb(d, "COC-3"), v = (COC0[2] - COC1[2]) / Math.max(0.3, k.pose - 0.18 - a), calme = k01(T, k.arretee, k.arretee + 0.35);
  return ([[1.36, "voisine", VOISINE, 0.95], [-1.36, "amie", AMIE, 0.92]] as Array<[number, string, Style, number]>).map(([dx, id, st, ech], i) => {
    const j = trajet([[c.p[0] + dx, COC0[2] + 1.0], [c.p[0] + dx, COC1[2]]], a - 1.0 / v, v), sol = suit(j, T, ech, undefined, { amp: 0.8, g: i, haut: { torse: 0.16, bg: [-0.3, 0.1, -0.5], bd: [-0.3, 0.1, -0.5], tete: [0, -0.1, 0] } }), cote = dx > 0 ? 1 : -1, poignee: V3 = [c.p[0] + cote * 0.98, c.p[1] + 0.68, c.p[2]], fin = T > k.pose - 0.1;
    // face à −z : la main gauche est du côté −x
    let pose = fin ? tenue(T, sol.p, sol.ry, ech, i * 3, { regard: cl, torse: mel(0.34, 0.02, k01(T, k.pose + 0.05, k.pose + 0.4)), bg: [-0.3, 0.1, -0.5], bd: [-0.3, 0.1, -0.5] }) : sol.pose; const lache = k01(T, k.pose + 0.05, k.pose + 0.38);
    pose = saisir(sol.p, sol.ry, ech, pose, dx > 0 ? { g: poignee } : { d: poignee }, 1 - lache); if (calme > 0.01) { pose = { ...pose, bg: mixM(pose.bg, [-1.0, -0.42, -1.6], calme), bd: mixM(pose.bd, [-1.0, -0.42, -1.6], calme), tete: [mel(pose.tete?.[0] ?? 0, (i ? -1 : 1) * 0.55 * k01(T, k.arretee + 0.5, k.arretee + 0.8), calme), 0, 0] }; }
    return acteur(id, sol.p, sol.ry, ech, pose, st, T < k.pose ? F("grand", "colere", "pince") : T < k.arretee ? F("grand", "inquiet", "o") : F("joie", "doux", "sourire"), { ouv: 0, plus: (L, sq) => tablier(L, sq, i ? "#C23A46" : "#FBF6EA") });
  });
}

// ------------------------------------------------------------------ Le vieux Lucien et son frère
export const BAS: V3 = [xChemin(126) + 0.4, Y_VILLAGE, 126.2];
/** Les trois essais sur le chemin : la pluie (il redescend), le soleil (il s'arrête, il s'éponge), la nuit (il monte, lanterne au poing). */
export const essaiT = (d: Donnees): [number, number] => { const a = deb(d, "LUC-3"), l = finDe(d, "LUC-3") - a; return [a + 0.36 * l, a + 0.66 * l]; };
export const essai = (d: Donnees, T: number): 0 | 1 | 2 => { const [u, v] = essaiT(d); return T < u ? 0 : T < v ? 1 : 2; };
function frere(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), sol = (_x: number, z: number) => ySol(0, z);
  if (s === "LUC-1") return [pers(T, "armand", [-8.5, 0, 20.3], FACE.calme, { ry: vers([-8.5, 0, 20.3], [0, 0, 30]), bd: [-2.35, -0.1, -1.95], bg: G.hanche(), tete: [0.1 * Math.sin(T * 1.2), -0.02, 0] }), pers(T, "petit", [-9.8, 0, 20.6], FACE.calme, { ech: E_PET, ry: vers([-9.8, 0, 20.6], [0, 0, 30]), bg: [-0.2, 0.1, -0.3], tete: [-0.2 + 0.1 * Math.sin(T * 1.4), -0.05, 0] })];
  if (s === "LUC-2") { const ent = k01(T, k.pardon - 0.7, k.pardon - 0.35), non = fen(T, k.pardon - 0.2, k.pardon, k.pardon + 0.5, k.pardon + 0.8); return [joue(T, "frere", FRERE, 0.98, BAS, F(non > 0.4 ? "ferme" : "normal", "colere", "pince", [0.2 * (1 - non), 0]), { ry: 0.12, bg: G.hanche(), bd: G.hanche(), tete: [mel(0, 0.45, ent * (1 - non)) + 0.38 * non * Math.sin((T - k.pardon) * 11), -0.04 - 0.08 * non, 0], torse: -0.03 })]; }
  if (s === "LUC-3") {
    // une seule marche continue, trois temps qui passent : deux semaines pour monter
    const e = essai(d, T), a = deb(d, "LUC-3"), l = finDe(d, "LUC-3") - a, t0 = a + [0, 0.36, 0.66][e] * l, z0 = 61.2, v = 1.7, j = trajet(Array.from({ length: 10 }, (_, i) => { const z = z0 + v - i * 0.9; return [xChemin(z), z] as [number, number]; }), a - 1.0, v), m = suit(j, T, 0.98, sol, { amp: 0.9, haut: { torse: 0.2, bg: [-0.25, 0.1, -0.5], bd: [-0.25, 0.1, -0.5] } });
    const pose: Pose = { ...m.pose, ...(e === 0 ? { bd: [-0.95, -0.05, -1.45] as Mb } : e === 1 ? { bd: mixM(m.pose.bd, [-2.35, -0.12, -2.0], fen(T, t0 + 0.05, t0 + 0.25, t0 + 0.55, t0 + 0.75)) } : { bg: [-1.35, 0.1, -0.35] as Mb }) };
    return [acteur("frere", m.p, m.ry, 0.98, pose, e === 0 ? { ...FRERE } : FRERE, [F("ferme", "colere", "pince"), F("bas", "inquiet", "o"), F("normal", "doux", "ferme")][e], { plus: (L, sq) => { const h = pt(paume(sq, "d"), [0, 0, 0]); if (e === 0) parapluie(L, tr(null, [h[0], h[1] + 0.75, h[2]], [0.08, m.ry, 0.05 * Math.sin(T * 6)]), 1, "#2E4E86"); if (e === 2) lanterne(L, tr(null, pt(paume(sq, "g"), [0, 0, 0]), [0.1 * Math.sin(T * 5), m.ry, 0]), 1); } })];
  }
  const p: V3 = [-11.15, 0, 15.55], pose1 = k01(T, k.colline - 0.25, k.colline + 0.25), h: V3 = [LUCIEN.x - 0.28, 2.5, LUCIEN.z + 0.05], mi = T > k.colline + 0.35 && T < k.colline + 0.8; // il pose la main sur le béret
  return [joue(T, "frere", FRERE, 0.98, p, F("bas", "triste", T > tLucien(d) + 0.2 ? "doux" : "ferme"), { ry: 0.95, g: [mel(-10.4, h[0], pose1), mel(1.7, h[1], pose1), mel(16.0, h[2], pose1)], bd: [-0.12, 0.08, -0.3], tete: [0.35, 0.16, 0.06], torse: 0.08, ouv: mi ? bavarde(T, k.colline + 0.35, k.colline + 0.8, 1) : 0 })];
}
/** La cloche de Lucien s'arrête. */
export const tLucien = (d: Donnees): number => K(d).colline + 0.82;

// ------------------------------------------------------------------ La dame du banc
/** Jours comptés et épaisseur du calendrier, selon le plan. */
export const jourBan = (d: Donnees, T: number): [number, number] => { const k = K(d); return T < deb(d, "BAN-2") ? [12, 0.06] : T < k.an - 0.12 ? [101, 0.14] : T < k.jours - 0.5 ? [188, 0.24] : T < deb(d, "BAN-3") ? [276, 0.34] : [365, 0.46]; };
const P_DAME: V3 = [BANC[0], 0, BANC[2] - 0.05], P_DEB: V3 = [-17.9, 0, 20.35], TM = TOMBE("mari");
function dame(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), e = ECH.dame, cl = centreCloche(TM), stele: V3 = [TM.x, 1.5, TM.z], [n, ep] = jourBan(d, T);
  if (s <= "BAN-4") {
    const leve = s === "BAN-3" ? 1 - k01(T, deb(d, "BAN-3") + 0.1, k.asseoir + 0.55) : 0, p: V3 = [P_DAME[0], 0, P_DAME[2] - 0.5 * leve], as = assisSur(T, ASSISE(), e, 1, { bg: [-0.75, -0.1, -1.0], bd: [-0.75, -0.1, -1.0] }), dq = s === "BAN-4" ? fen(T, k.sonne2 + 0.1, k.sonne2 + 0.4, 1e6, 1e6 + 1) : 0;
    let q = respire(leve > 0.001 ? mixP(as, plante(p, PI, e, { ...debout(T, 1), torse: 0.3 * Math.sin(PI * leve), bg: [-0.5, -0.1, -1.1], bd: [-0.5, -0.1, -1.1] }), leve) : as, T, 1, 0.06); const c = dev(p, PI, e, [0, mel(1.12, 1.4, leve), 0.74]); q = voute(q, 0.08);
    q.tete = [s === "BAN-1" ? -0.12 + 0.05 * Math.sin(T) : regarde(p, PI, e, s === "BAN-4" ? cl : stele)[0], s === "BAN-2" ? 0.2 + 0.05 * Math.sin(T * 2) : 0.02, 0.03 * Math.sin(T * 1.3)]; const w = 0.33; q = saisir(p, PI, e, q, { g: [c[0] - w, c[1] - 0.12, c[2]], d: [c[0] + w, c[1] - 0.12, c[2]] }, 1 - dq); if (dq > 0.01) { q.bg = mixM(q.bg, G.quoi(0.05 * Math.sin(T * 5)), dq); q.bd = mixM(q.bd, G.quoi(-0.05 * Math.sin(T * 5)), dq); }
    const ou = s === "BAN-2" ? HIV(d, T) : 0; return [perso("dame", p, PI, q, s === "BAN-4" ? F("normal", "inquiet", dq > 0.4 ? "o" : "ferme") : [FACE.doux, F("normal", "inquiet", "ferme"), FACE.calme, F("normal", "haut", "pince")][ou], { assise: leve < 0.02, posture: leve < 0.02 ? "assis" : "debout", plus: (L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: Parameters<NonNullable<ActeurM["plus"]>>[1]) => { calendrier(L, tr(null, [c[0], mel(c[1], 0.86, dq), mel(c[2], p[2] - 0.62, dq)], [mel(-0.12, 1.35, dq), PI, 0], 0.92), n, ep); habitSaison(L, sq, ou); } } as Partial<ActeurM>)];
  }
  if (s === "BAN-5") { const b = T >= k.essaye - 0.05, ry = PI; if (!b) return [pers(T, "dame", P_DEB, FACE.sourit, { ry, torse: 0.14, g: dev(P_DEB, ry, e, [0.16, 1.5, 0.78]), d: dev(P_DEB, ry, e, [-0.16, 1.5, 0.78]), tete: [0, 0.05, 0.06 * Math.sin(T * 5)], plus: (L, sq) => bouquet(L, tr(entreMains(sq), [0, -0.1, 0.05], [0.25, 0, 0]), 9, ["#F2A0B8", "#F7DC4A", "#FFFFFF", "#E8504A"], 1.1) })]; const t = (T - k.essaye) * 9; return [pers(T, "dame", P_DEB, F("ferme", "haut", "o"), { ry, bg: [-1.75 + 0.35 * Math.sin(t), 0.45 + 0.25 * Math.cos(t), -0.5], bd: [-1.75 + 0.35 * Math.sin(t), 0.45 + 0.25 * Math.cos(t), -0.5], tete: [0.1 * Math.sin(t * 0.5), -0.12, 0.12 * Math.sin(t)], ouv: Math.sin(t) > 0 ? 2 : 1 })]; }
  if (s === "BAN-6") { const tend = k01(T, deb(d, "BAN-6") - 0.05, deb(d, "BAN-6") + 0.35), ry = PI, c = dev(P_DEB, ry, e, [0, mel(1.2, 1.34, tend), mel(0.74, 0.92, tend)]); return [pers(T, "dame", P_DEB, F("grand", "haut", "sourire"), { ry, torse: 0.1 + 0.08 * tend, g: [c[0] - 0.33, c[1] + 0.05, c[2]], d: [c[0] + 0.33, c[1] + 0.05, c[2]], tete: [0, 0.02, 0.08 * Math.sin(T * 6)], plus: (L) => bocal(L, tr(null, [c[0], c[1] - 0.24, c[2]], [0, PI, 0], 0.95), T) })]; }
  // BAN-7 : elle danse d'un pied sur l'autre, bras en l'air, puis elle attend une réponse
  const u = T - deb(d, "BAN-7"), fin = k01(u, 0.98, 1.3), danse = 1 - fin, ry = PI - 0.42, ph = u * 9.5, p: V3 = P_DEB, sw = Math.sin(ph) * danse, q: Pose = { ...debout(T, 1), torse: 0.03, roulis: 0.13 * sw, tete: [0.12 * sw, -0.12 * danse, 0.16 * sw], bg: mixM([-2.6 + 0.25 * sw, 0.45 + 0.2 * sw, -0.5], [-0.35, 0.3, -0.7], fin), bd: mixM([-2.6 - 0.25 * sw, 0.45 - 0.2 * sw, -0.5], [-1.0, -0.3, -1.7], fin) };
  const P = plante(p, ry, e, respire(q, T, 1, 0.3)), sq = squelette(p, ry, P, e), pas = (s: number, h: number): V3 => dev(p, ry, e, [s * 0.23, h, 0.06 * (h > 0 ? 1 : 0)]), hg = 0.34 * Math.max(0, sw), hd = 0.34 * Math.max(0, -sw); if (hg > 0.01) P.jg = jambeVers(sq, "g", pas(1, hg)); if (hd > 0.01) P.jd = jambeVers(sq, "d", pas(-1, hd));
  return [perso("dame", p, ry, P, fin > 0.5 ? F("grand", "haut", "o") : F("ferme", "haut", "rire"), {})];
}
const HIV = (d: Donnees, T: number): 0 | 1 | 2 | 3 => { const k = K(d); return T < k.an - 0.12 ? 1 : T < k.jours - 0.5 ? 2 : 3; };
/** Hiver : bonnet et couverture ; été : grand chapeau de paille. */
function habitSaison(L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: Parameters<NonNullable<ActeurM["plus"]>>[1], o: number): void {
  const b = (p: V3, s: V3, c: string, M: typeof sq.tete, k: "laine" | "papier" = "laine") => bx(L, p, s, c, k, undefined, M, undefined, false);
  if (o === 1) { b([0, 0.93, 0], [0.92, 0.3, 0.92], "#8A3A4A", sq.tete); b([0, 0.8, 0], [0.98, 0.14, 0.98], "#F2ECE0", sq.tete); b([0, 1.14, 0], [0.24, 0.2, 0.24], "#F2ECE0", sq.tete); b([0, 0.98, 0.04], [0.8, 0.26, 0.76], "#8A3A4A", sq.torse); }
  if (o === 3) { b([0, 0.88, 0], [1.5, 0.07, 1.5], "#EBCB7A", sq.tete, "papier"); b([0, 1.04, 0], [0.86, 0.3, 0.86], "#EBCB7A", sq.tete, "papier"); b([0, 0.95, 0], [0.9, 0.1, 0.9], "#2A2A34", sq.tete, "papier"); }
}

// ------------------------------------------------------------------ La règle : on ne l'arrête pas avec la main
/** La tombe au bord de l'allée, à portée de main. */
export const TMAIN = TOMBE("u1039");
export const P_ENF: V3 = [-1.2, 0, 22.25], P_ARM2: V3 = [-1.72, 0, 22.9], RY_A2 = PI + 0.08;
function regle(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), cl = centreCloche(TMAIN);
  if (s === "MAI-1") { const a: V3 = [-1.72, 0, 25.3], b: V3 = [-0.5, 0, 24.7], m = k01(T, k.regle - 0.35, k.regle + 0.05); return [pers(T, "armand", a, F("normal", "haut", "ferme"), { ry: 0.35, d: [mel(-2.1, -2.86, m), mel(1.5, 2.2, m), mel(25.75, 25.7, m)], bg: [-0.1, 0.12, -0.4], tete: [-0.3 + 0.5 * m, 0.02, 0] }), pers(T, "petit", b, F("grand", "haut", "ferme", [-0.2, -0.15]), { ech: E_PET, ry: -0.35, tete: [-0.6, -0.16 + 0.08 * Math.sin(T * 6) * m, 0], bg: [-0.2, 0.1, -0.4], bd: [-0.2, 0.1, -0.4] })]; }
  // l'enfant tend la main vers la cloche ; celle d'Armand la retient, doucement
  const ry = vers(P_ENF, [cl[0], 0, cl[2]]), va = k01(T, deb(d, "MAI-2") + 0.1, k.cloche2 - 0.1), retient = k01(T, k.cloche2 - 0.05, k.avecMain - 0.05), lache = k01(T, k.jamais + 0.35, k.jamais + 0.95), ec = s === "MAI-3" ? 1 : lache * k01(T, k.jamais + 0.6, k.jamais + 0.9);
  const repos = dev(P_ENF, ry, E_PET, [-0.4, 0.9, 0.35]), but: V3 = [mel(P_ENF[0], cl[0], 0.56), 1.55, mel(P_ENF[2], cl[2], 0.56) - 0.05], hx = va * (1 - lache), main: V3 = [0, 1, 2].map((i) => mel(repos[i], but[i], hx) + (i === 1 ? -0.12 * retient * hx : 0)) as V3;
  const petit = oreilles(pers(T, "petit", P_ENF, retient > 0.5 && ec < 0.5 ? F("grand", "haut", "o", [0.2, -0.2]) : ec > 0.5 ? F("ferme", "haut", "sourire") : F("grand", "haut", "sourire", [0, -0.1]), { ech: E_PET, ry, tete: [mel(0.05, 0.55, retient * (1 - ec)), mel(-0.16, -0.24, retient) * (1 - 0.6 * ec), 0.16 * ec], d: hx > 0.02 ? main : undefined, kd: 1, bg: mixM([-0.2, 0.1, -0.4], [-1.9, 0.1, -2.0], ec), torse: 0.06 * hx }), ec > 0.02 ? ec : 0, "d");
  const arm0 = dev(P_ARM2, RY_A2, ECH.armand, [0.5, 1.3, 0.5]), tient: V3 = [main[0] + 0.0, main[1] + 0.1, main[2] + 0.12], ka = k01(T, k.cloche2 - 0.45, k.cloche2 + 0.05) * (1 - lache);
  const armand = oreilles(pers(T, "armand", P_ARM2, ec > 0.5 ? F("ferme", "doux", "sourire") : F("normal", "doux", "sourire", [0.1, 0.2]), { ry: RY_A2, touche: ["petit"], g: ka > 0.02 ? ([0, 1, 2].map((i) => mel(arm0[i], tient[i], ka)) as V3) : undefined, torse: 0.06 + 0.12 * ka, tete: [-0.3 * (1 - ec), 0.06 * (1 - ec) + 0.0, -0.12 * ec], bd: mixM([-0.15, 0.1, -0.5], [-1.9, 0.1, -2.0], ec) }), ec > 0.02 ? ec : 0, "d");
  return [petit, armand];
}

/** Tout le monde, à l'instant T. */
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = HOR.seg(d, T), p = s.slice(0, 3);
  if (p === "OUV") return ouverture(d, T, s);
  if (s === "COL-3") return enterre(d, T);
  if (p === "ATT") return attente(d, T);
  if (p === "CHE") return cherche(T);
  if (p === "BOU") return boulanger(d, T, s);
  if (p === "COC") return rose(d, T, s);
  if (p === "LUC") return frere(d, T, s);
  if (p === "BAN") return dame(d, T, s);
  if (p === "MAI") return regle(d, T, s);
  return [];
}
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];
export { corps };
