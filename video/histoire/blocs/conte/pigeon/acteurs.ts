/** « Pigeon » — qui est là, ce qu'ils font et l'oiseau qui décide sur leur tête, plan par plan. PUR (fonction de T). */
import { G, PI, alea, borne, debout, fen, k01, mel, mixM, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, melAngle, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { F, acteur, paume, type ActeurM, type Coupe, type Face, type Style } from "../atelier/persos";
import { ASSISE } from "../atelier/decors";
import { bx, cy, pq, sp, type ListeO } from "../atelier/dessin";
import { CANARD, PIGEONS, POUSSIN, acoup, cage, oiseau, surTete, vers, vie, type StyleOiseau, type VieOiseau } from "../atelier/oiseaux";
import { texPanneau } from "../atelier/toile";
import { BANC6, BOUL, C1, COULOIRS, DEVANT1, E, ECH_G, ENTREE6, ENZO2, ENZO3, ENZO4, ENZO5, ENZO6, FOULE1, FUITE9, GEANT10, H, HAIE, INES1, INES5, INES7, MAMAN, MARCHE10, MARCHE7, PATRON, RY5, VEND, VEND10, VIREUR, cap, dit, tLent, type Donnees, type Plan } from "./histoire";
import { texBillet, texCV } from "./toile";

type SqP = ReturnType<typeof squelette>;
// ------------------------------------------------------------------ Styles
export const ENZO: Style = { peau: "#D9A27A", poil: "#1E1512", coupe: "degrade", tenue: "veste", mhaut: "tissu", mbas: "tissu", haut: "#12B886", bas: "#12B886", c2: "#FFFFFF", pied: "#FFFFFF", semelle: "#FFD43B", iris: "#5A3A1E" };
export const INES: Style = { peau: "#B9805A", poil: "#3A2018", coupe: "boucles", tenue: "veste", mhaut: "tissu", haut: "#4A7AC0", bas: "#F4EFE4", c2: "#FFD0DC", pied: "#E8506A", iris: "#4A2C18", acc: ["boucles"] };
const BOULANGERE: Style = { peau: "#F0C4A0", poil: "#8A3A22", coupe: "carre", tenue: "tablier", haut: "#F08AA0", bas: "#5A4A6A", c2: "#FFFFFF", pied: "#FFFFFF", iris: "#3A7A5A" };
const LE_PATRON: Style = { peau: "#E8B894", poil: "#8A8A92", coupe: "couronne", tenue: "costume", haut: "#27406E", bas: "#27406E", pied: "#2A1E1A", acc: ["cravate"], c3: "#D0303E", carrure: 1.06 };
const LE_VENDEUR: Style = { peau: "#E8C0A0", poil: "#5A3A22", coupe: "court", tenue: "manteau", mhaut: "tissu", haut: "#C09A62", bas: "#3A3440", c2: "#8A6A3E", c3: "#5A4632", pied: "#3A2418", acc: ["chapeau"] };
const LE_GEANT: Style = { peau: "#D8A078", poil: "#5A3018", coupe: "court", tenue: "chemise", haut: "#E8683A", bas: "#3A5A9A", c2: "#FFE0B0", pied: "#7A4A2A", iris: "#3A7A9A" };
const MAMAN_S: Style = { peau: "#8A5A3C", poil: "#1A1210", coupe: "tresses", tenue: "robe", haut: "#FFC23C", bas: "#7A4A34", c2: "#FFFFFF", c3: "#E8504A", pied: "#E8504A" };
const BEBE: Style = { peau: "#8E5E40", poil: "#1A1210", coupe: "court", tenue: "pyjama", haut: "#8AD8F0", bas: "#8AD8F0", c2: "#FFFFFF", pied: "#FFFFFF" };
const VIREUR_S: Style = { peau: "#F0C8A8", poil: "#C8963C", coupe: "court", tenue: "costume", haut: "#8A3A7A", bas: "#8A3A7A", pied: "#3A2418", acc: ["cravate"], c3: "#FFD43B" };
/** Jean-Claude : lunettes rondes dorées, collier de perles. Il juge. */
export const JC: StyleOiseau = { espece: "pigeon", corps: "#CFC8DC", aile: "#EDE8F4", barre: "#4A4270", cou: "#4AC0A8", poitrine: "#D8B8E0", iris: "#F08A24", acc: ["lunettes", "perle"], c3: "#F0B83A", t: 1.08 };
const JC_TABLE: StyleOiseau = { ...JC, acc: ["lunettes", "serviette"] };
const P_TOQUE: StyleOiseau = { ...PIGEONS[2], acc: ["toque"] };
const P_CHEF: StyleOiseau = { ...PIGEONS[0], acc: ["cravate"], c3: "#D0303E", t: 1.1 };

const PEAUX = ["#F2CBA8", "#D9A27A", "#8A5A3C", "#F0C4A0", "#B9805A", "#6A4430", "#E8B894", "#A8704A"];
const POILS = ["#2A1C14", "#8A4A22", "#E0B050", "#1A1210", "#B8562E", "#5A3A22", "#C8C4BC", "#3A2A44"];
const HAUTS = ["#E8504A", "#2E8AC8", "#FFC23C", "#7A4AB8", "#FF8AB0", "#2E9A5A", "#FF9A3C", "#4AC0C8", "#F4EFE4", "#C83A7A"];
const BAS = ["#33405E", "#5A4A3A", "#6A8AB8", "#3A3A48", "#8A6A9A", "#4A6A4A"];
const COUPES: Coupe[] = ["court", "carre", "degrade", "long", "couronne", "afro", "queue", "court", "tresses", "boucles", "degrade", "court"];
const TENUES: Style["tenue"][] = ["pull", "chemise", "hoodie", "robe", "costume", "tshirt", "veste", "salopette", "blouse", "tshirt", "pull", "manteau"];
export type Passant = { style: Style; ech: number; o: StyleOiseau; g: number };
export const PASSANTS: Passant[] = Array.from({ length: 30 }, (_, i) => {
  const te = TENUES[(i * 5) % 12], h = HAUTS[(i * 3) % 10];
  return { g: i * 3.7 + 2, ech: 0.93 + 0.1 * alea(i * 9), o: PIGEONS[(i * 5 + 6) % 13], style: { peau: PEAUX[(i * 3) % 8], poil: POILS[(i * 5) % 8], coupe: COUPES[(i * 7) % 12], tenue: te, mhaut: te === "veste" ? "tissu" : undefined, haut: h, bas: BAS[(i * 7) % 6], pied: ["#FFFFFF", "#5A3420", "#2A2A34", "#E8504A"][i % 4], c2: te === "costume" ? "#FFFFFF" : HAUTS[(i * 7 + 4) % 10], c3: HAUTS[(i * 3 + 5) % 10], acc: te === "costume" ? ["cravate"] : i % 4 === 1 ? ["sac"] : [] } };
});

// ------------------------------------------------------------------ Petites pièces
const teteDe = (p: V3, ech = 1, h = 2.35): V3 => [p[0], p[1] + h * ech, p[2]];
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
const visage = (T: number, g: number, f: Face): Face => (cligne(T, g) && f.yeux !== "joie" && f.yeux !== "ferme" ? { ...f, yeux: "ferme" } : f);
/** Bandes du survêtement (manches et jambes) et col montant. */
function bandes(L: ListeO, sq: SqP): void {
  const B = (M: M4, p: V3, s: V3, c = "#FFFFFF") => bx(L, p, s, c, "tissu", undefined, M, undefined, false);
  for (const [b, k, s] of [[sq.brasG, sq.coudeG, 1], [sq.brasD, sq.coudeD, -1]] as Array<[M4, M4, number]>) for (const z of [-0.07, 0.07]) { B(b, [s * 0.212, -0.14, z], [0.012, 0.54, 0.06]); B(k, [s * 0.202, -0.13, z], [0.012, 0.34, 0.06]); }
  for (const [j, g, s] of [[sq.jambeG, sq.genouG, 1], [sq.jambeD, sq.genouD, -1]] as Array<[M4, M4, number]>) for (const z of [-0.07, 0.07]) { B(j, [s * 0.213, -0.2375, z], [0.012, 0.5, 0.06]); B(g, [s * 0.206, -0.14, z], [0.012, 0.32, 0.06]); }
  B(sq.torse, [0, 0.97, 0.02], [0.5, 0.16, 0.5], "#0E9A70"); B(sq.torse, [0, 0.66, 0], [0.955, 0.1, 0.535], "#FFD43B");
}
/** Index tendu, ou `n` doigts levés, au bout de la main. */
function doigts(L: ListeO, sq: SqP, cote: "g" | "d", n: number, c: string): void {
  const s = cote === "g" ? 1 : -1;
  for (let i = 0; i < n; i++) bx(L, [s * (0.1 - 0.1 * i), -0.13, -0.06], [0.085, 0.24, 0.1], c, "peau", [0, 0, s * (0.12 - 0.1 * i)], paume(sq, cote), undefined, false);
}
/** Lunettes de soleil posées sur le nez ; `k` 1 = remontées, 0 = glissées au bout du nez. */
function solaires(L: ListeO, sq: SqP, k: number): void {
  const M = tr(sq.tete, [0, mel(0.3, 0.465, k), 0.43 + 0.05 * (1 - k)], [mel(0.25, 0, k), 0, 0]);
  for (const s of [-1, 1]) { bx(L, [s * 0.19, 0, 0], [0.31, 0.2, 0.05], "#101018", "lisse", undefined, M, undefined, false); bx(L, [s * 0.19 + 0.07, 0.04, 0.028], [0.09, 0.05, 0.006], "#6A7AA0", "lisse", [0, 0, 0.5], M, undefined, false); bx(L, [s * 0.38, 0.05, -0.24], [0.03, 0.04, 0.5], "#101018", "lisse", [0.1 * (1 - k), 0, 0], M, undefined, false); }
  bx(L, [0, 0.06, 0], [0.1, 0.045, 0.05], "#101018", "lisse", undefined, M, undefined, false);
}
type Oi = { s: StyleOiseau; g?: number; ry?: number; dz?: number; dx?: number; t?: number; calme?: number; v?: (M: M4, v: VieOiseau) => VieOiseau };
const dessus = (coupe: Coupe, o: Oi, T0?: number): NonNullable<ActeurM["plus"]> => (L, sq, T) => {
  const M = surTete(sq, coupe, { ry: o.ry, dz: o.dz, dx: o.dx, t: o.t }), v = vie(T0 ?? T, o.g ?? 1, {}, o.calme);
  oiseau(L, M, o.s, o.v ? o.v(M, v) : v);
};
const et = (...f: Array<ActeurM["plus"] | undefined>): NonNullable<ActeurM["plus"]> => (L, sq, T) => { for (const g of f) g?.(L, sq, T); };
const tenue = (L: ListeO, sq: SqP) => bandes(L, sq);

type Opt = { etat?: ActeurM["etat"]; pose?: Pose; face?: Face; v?: Oi["v"]; o?: StyleOiseau | null; plus?: ActeurM["plus"]; tBird?: number; ouv?: number; calme?: number; ryO?: number };
function passant(id: string, i: number, p: V3, ry: number, T: number, o: Opt = {}): ActeurM {
  const q = PASSANTS[i % 30];
  const face = o.face ?? visage(T, q.g, F(["normal", "joie", "normal", "bas"][i % 4] as Face["yeux"], ["doux", "plat", "haut", "doux"][i % 4] as Face["sourcils"], ["sourire", "doux", "ferme", "sourire"][(i * 3) % 4] as Face["bouche"], [0, 0], i % 3 === 0 ? ["joues"] : []));
  return acteur(id, p, ry, q.ech, o.pose ?? respire(debout(T, q.g), T, q.g), q.style, face, { figurant: true, etat: o.etat, ouv: o.ouv, plus: et(o.plus, o.o === null ? undefined : dessus(q.style.coupe, { s: o.o ?? q.o, g: q.g, v: o.v, calme: o.calme, ry: o.ryO }, o.tBird)) });
}
/** Marcheur ordinaire : son pigeon avance la tête à chaque pas. */
function marcheur(id: string, i: number, pts: Array<[number, number]>, t0: number, v: number, T: number, o: Opt = {}): ActeurM {
  const q = PASSANTS[i % 30], m = suit(trajet(pts, t0, v), T, q.ech, undefined, { g: q.g, haut: o.pose });
  const f = v / (0.62 * q.ech * (0.72 + 0.13 * v));
  return passant(id, i, m.p, m.ry, T, { ...o, pose: m.pose, v: o.v ?? ((_M, w) => ({ ...w, avance: acoup(T, f, q.g), etire: [0, 0, 0.1 * acoup(T, f, q.g)] })) });
}

// ------------------------------------------------------------------ Scènes
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const enzo = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}, ouv?: number): ActeurM => acteur("enzo", p, ry, 1, pose, ENZO, visage(c.T, 1.3, face), { ...o, ouv: ouv ?? 0, plus: et(tenue, o.plus) });
const ines = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, oi: Partial<Oi> | null, o: Partial<ActeurM> = {}, ouv?: number): ActeurM => acteur("ines", p, ry, 0.95, pose, INES, visage(c.T, 4.1, { ...face, traits: [...(face.traits ?? []), "cils"] }), { ...o, ouv: ouv ?? 0, plus: et(oi ? dessus("boucles", { s: JC, g: 8, ...oi }) : undefined, o.plus) });

/** Scène 1 : la foule se tourne vers Enzo. */
function s1({ d, T, e, p }: Ctx): ActeurM[] {
  const A: ActeurM[] = [];
  const cible = teteDe(C1, 1, 2.75), k = k01(T, -0.17, 0.24);
  FOULE1.forEach(({ p: q, i }) => {
    const face = cap(q, C1), g = PASSANTS[i].g, ry0 = face + (alea(i * 3) > 0.5 ? 1 : -1) * (0.7 + 0.4 * alea(i));
    const ry = melAngle(ry0, face, 0.75 * k01(T, -0.2 + 0.05 * alea(i), 0.34)), lent = k01(T, -0.17 + 0.07 * alea(i * 5), 0.22 + 0.07 * alea(i * 5));
    const r = regarde(q, ry, PASSANTS[i].ech, teteDe(C1), lent), pen = k01(T, e.penche + 0.06 * alea(i * 7), e.penche + 0.2) * 0.42;
    const pose = respire(debout(T, g), T, g);
    pose.tete = [mel(r[0] === 0 ? 0 : -r[0] * 0.2, r[0], lent), r[1], 0];
    if (i % 5 === 1) pose.bd = [-0.7, -0.2, -1.5];
    if (i % 5 === 3) { pose.bg = G.hanche(); pose.bd = G.hanche(); }
    A.push(passant(`p${i}`, i, q, ry, T, { pose, face: F(i % 3 ? "grand" : "plisse", i % 2 ? "haut" : "plat", ["pince", "o", "ferme"][i % 3] as Face["bouche"]), v: (M, v) => ({ ...vers(M, cible, v, k), roulis: (i % 2 ? 1 : -1) * pen, paupiere: Math.max(v.paupiere, 0.32), etire: [0, 0.06 * k, 0.09 * pen] }) }));
  });
  if (p === "s1p1") {
    // l'enfant du premier plan : son gros pigeon, de profil, tourne un œil énorme vers Enzo, puis vers NOUS
    const q = DEVANT1, n = k01(T, 1.62, 1.76);
    A.push(acteur("devant", q, 2.6, 0.62, { ...debout(T, 3), tete: [0.35 * k, -0.25, 0] }, PASSANTS[9].style, F("grand", "haut", "o"), { figurant: true, plus: dessus(PASSANTS[9].style.coupe, { s: PIGEONS[0], g: 9, t: 1.62, ry: -0.95, calme: 0.1, v: (_M, v) => ({ ...v, lacet: mel(-1.35, 0.35, k) - 1.75 * n, regard: [mel(0.9, 0.1, n), 0], paupiere: Math.max(v.paupiere, 0.3), colere: 0.2, roulis: 0.4 * k01(T, e.penche, e.penche + 0.15) }) }) }));
  }
  // Enzo : pointe du doigt, puis paumes ouvertes
  const ge = k01(T, 1.35, 1.7), q = plante(C1, 0.08, 1, respire({ ...debout(T), torse: 0.05 }, T));
  let pose = saisir(C1, 0.08, 1, q, { g: [2.3, 3.0 + 0.12 * Math.sin(T * 13), 1.5] }, 1);
  const tendu = pose.bg;
  pose = mixP(pose, { ...pose, torse: 0.09 }, ge);
  pose.bg = mixM(tendu, G.quoi(-0.35), ge);
  pose.bd = mixM([-0.55, 0.35, -1.25], G.quoi(-0.35), ge);
  const vI = k01(T, 3.15, 3.42);
  const cib: V3 = [mel(mel(0.2, 1.4, k01(T, 0.9, 1.3)), INES1[0], vI), 2.35, mel(6, INES1[2], vI)];
  pose.tete = regarde(C1, 0.08, 1, cib, 1);
  const parle = T < t0(d) ? 2 : dit(d, T, 0, 0, 10);
  A.push(enzo({ d, T, e, p }, C1, 0.08, pose, F("grand", vI > 0.5 ? "inquiet" : "haut", parle ? "rire" : T > e.penche ? "pince" : "o"), { plus: (L, sq) => { if (ge < 0.5) doigts(L, sq, "g", 1, ENZO.peau); } }, parle));
  // Inès : regarde ses pieds, remonte, s'arrête sur ses cheveux
  const ry = cap(INES1, C1), z = e.toise;
  const h = p === "s1p1" ? 2.4 : mel(mel(2.4, 0.2, k01(T, z, z + 0.32)), 3.1, k01(T, z + 0.62, z + 1.05)), hj = p === "s1p1" ? 2.7 : mel(mel(2.7, 0.2, k01(T, z + 0.12, z + 0.44)), 3.1, k01(T, z + 0.74, z + 1.15));
  const pi = respire({ ...debout(T, 2), bg: G.hanche(), bd: G.hanche(), tete: regarde(INES1, ry, 0.95, [0, h, 0], 1) }, T, 2), pa = dit(d, T, 0, 11, 17);
  A.push(ines({ d, T, e, p }, INES1, ry, pi, F(h < 1.2 ? "bas" : "normal", T > z + 1.0 ? "haut" : "plat", pa ? "sourire" : "pince"), { calme: 0.1, v: (M, v) => ({ ...vers(M, [0, hj, 0], v, k), paupiere: T > z + 1.1 ? 0.5 : 0.3, colere: 0.25, roulis: 0.3 * k01(T, z + 1.1, z + 1.3) }) }, {}, pa));
  return A;
}
const t0 = (d: Donnees) => d.mw[0]?.[0]?.[0] ?? 0.2;

/** Scène 2 : la vie de tous les jours, un pigeon sur chaque tête. */
function s2(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], a = e.c("s2p1") - 1;
  for (const [x, z0, s, v, i] of COULOIRS) {
    const z = (u: number) => z0 + s * v * (u - a - 0.16);
    if (p === "s2p2" && x > 0 && (z(e.c("s2p2") + 1.7) > -3.2 && z(e.c("s2p2")) < 6)) continue;
    if (p === "s2p3" && z(e.c("s2p3")) > 0.6 && z(e.c("s2p3")) < 7 && x > 3) continue;
    A.push(marcheur(`m${i}`, i, [[x, z0], [x, z0 + s * 40]], a, v, T));
  }
  if (p === "s2p1") {
    const m = suit(MAMAN(d), T, 0.98, undefined, { haut: { bg: [-0.8, 0, -0.8], bd: [-0.8, 0, -0.8] } }), z = m.p[2], bx0 = m.p[0];
    const pose = saisir(m.p, m.ry, 0.98, { ...m.pose, tete: [0, 0.3, 0] }, { g: [bx0 + 0.42, 1.42, z + 0.72], d: [bx0 - 0.42, 1.42, z + 0.72] });
    A.push(acteur("maman", m.p, m.ry, 0.98, pose, MAMAN_S, visage(T, 6, F("joie", "doux", "sourire", [0, 0.3], ["cils", "joues"])), { plus: et((L) => landau(L, [bx0, 0, z + 1.75], m.s), dessus("tresses", { s: PIGEONS[10], g: 3, v: (M, v) => ({ ...vers(M, [bx0, 1.7, z + 1.9], v, 0.8), avance: acoup(T, 2) }) })) }));
    const pb: V3 = [bx0, 0.86, z + 1.62];
    A.push(acteur("bebe", pb, 0, 0.52, { ...assisSur(T, 0.24, 0.52, 3), bg: [-1.1, 0.25, -0.6], bd: [-1.1 - 0.3 * Math.sin(T * 9), 0.25, -0.6] }, BEBE, visage(T, 9, F("grand", "haut", Math.sin(T * 5) > 0 ? "rire" : "sourire", [0, -0.4], ["joues"])), { posture: "assis", ouv: 1, etat: { enLair: true, touche: ["maman"] }, plus: dessus("court", { s: POUSSIN, g: 5, t: 1.75, calme: 0.7, v: (_M, v) => ({ ...v, paupiere: 0, colere: 0, bec: Math.max(0, Math.sin(T * 11)) * 0.8, aileG: 0, aileD: 0, tangage: v.tangage + 0.1 }) }) }));
  }
  if (p === "s2p2") {
    const m = suit(VIREUR(d), T, 1), k = k01(T, e.vire, e.vire + 0.1), ap = k01(T, e.vire + 0.9, e.vire + 1.1);
    const sq0 = regarde(m.p, m.ry, 1, [m.p[0] + 4, 2.4, m.p[2] + 1.4], k01(T, e.vire + 0.1, e.vire + 0.32) * (1 - ap));
    A.push(acteur("vireur", m.p, m.ry, 1, { ...m.pose, tete: sq0, bd: mixM(m.pose.bd, [-0.75, -0.2, -1.5], 1) }, VIREUR_S, F(k > 0.5 ? "grand" : "normal", k > 0.5 ? "haut" : "plat", k > 0.5 ? "o" : "ferme"), {
      plus: et((L, sq) => { const M = paume(sq, "d", [0, -0.1, 0.05]); bx(L, [0, -0.02, 0.05], [0.24, 0.05, 0.4], "#22242C", "lisse", [PI / 2 - 0.4, 0, 0], M, undefined, false); }, dessus("court", { s: PIGEONS[12], g: 4, calme: 0.1, v: (_M, v) => ({ ...v, lacet: mel(0, 1.5, k * (1 - ap)), aileG: 0.95 * k01(T, e.vire + 0.06, e.vire + 0.2) * (1 - ap), bat: 0.12 * Math.sin(T * 26), avance: acoup(T, 3.4), paupiere: 0.3, colere: 0.3 }) })),
    }));
  }
  if (p === "s2p3") {
    const a3 = e.c("s2p3"), s = fen(T, a3 + 0.02, a3 + 0.24, e.cheveux - 0.42, e.cheveux - 0.12), m = k01(T, e.cheveux - 0.3, e.cheveux + 0.12);
    const vent = k01(T, e.plumeB - 0.12, e.plumeB + 0.1);
    let pose = respire(debout(T), T);
    pose = { ...pose, bg: mixM(pose.bg, G.quoi(-0.1), s), bd: mixM(pose.bd, G.quoi(-0.1), s), torse: 0.04 - 0.1 * vent, tete: [mel(0, 0.24, m) - 0.25 * vent, mel(0.02, -0.12, m), mel(0, -0.14, m) + 0.12 * vent] };
    pose = saisir(ENZO2, 0.12, 1, plante(ENZO2, 0.12, 1, pose), { d: [ENZO2[0] - 0.46, 2.78 + 0.04 * Math.sin(T * 10), ENZO2[2] + 0.34] }, m);
    A.push(enzo(c, ENZO2, 0.12, pose, F(vent > 0.5 ? "plisse" : m > 0.4 ? "haut" : s > 0.4 ? "normal" : "bas", s > 0.4 ? "inquiet" : "triste", m > 0.5 ? "pince" : "triste")));
  }
  return A;
}
function landau(L: ListeO, p: V3, s: number): void {
  const M = tr(null, p), B = (q: V3, t: V3, c: string, k: "tissu" | "metal" | "mat" = "tissu", r?: V3) => bx(L, q, t, c, k, r, M, undefined, false);
  B([0, 0.86, 0], [0.86, 0.1, 1.3], "#E8504A"); for (const q of [-1, 1]) B([q * 0.42, 1.06, -0.02], [0.08, 0.42, 1.3], "#F2665E"); B([0, 0.98, 0.64], [0.86, 0.26, 0.08], "#F2665E"); B([0, 1.1, -0.64], [0.86, 0.5, 0.08], "#F2665E");
  B([0, 1.05, 0.3], [0.78, 0.16, 0.62], "#FFF4D8");
  for (let i = 0; i < 4; i++) { const a = 0.35 + i * 0.42; B([0, 1.28 + Math.sin(a) * 0.62, -0.4 - Math.cos(a) * 0.42], [0.92, 0.1, 0.36], i % 2 ? "#FFFFFF" : "#E8504A", "tissu", [-1.35 + i * 0.36, 0, 0]); }
  for (const x of [-0.42, 0.42]) { bx(L, [x, 1.22, -0.84], [0.05, 0.05, 0.62], "#C8CCD4", "metal", [-0.35, 0, 0], M, undefined, false); for (const z of [-0.42, 0.44]) { cy(L, [x, 0.3, z], [0.6, 0.09, 0.6], "#2A2E38", "mat", [0, 0, PI / 2], M, undefined, false); cy(L, [x * 1.03, 0.3, z], [0.4, 0.1, 0.4], "#F2F2F2", "metal", [0, 0, PI / 2], M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [x * 1.13, 0.3, z], [0.03, 0.42, 0.05], "#8A929E", "metal", [(i * PI) / 3 + s / 0.3, 0, 0], M, undefined, false); } B([x * 0.9, 0.58, 0], [0.05, 0.6, 0.05], "#C8CCD4", "metal", [0.7, 0, 0]); B([x * 0.9, 0.58, 0], [0.05, 0.6, 0.05], "#C8CCD4", "metal", [-0.7, 0, 0]); }
  B([0, 1.42, -1.04], [0.94, 0.08, 0.08], "#2A2E38", "mat");
}

/** Scène 3 : la boulangère consulte la direction. */
function s3(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c;
  const mur = fen(T, e.murmure, e.murmure + 0.32, e.ah - 0.12, e.ah + 0.12), non = p === "s3p2" ? fen(T, e.non - 0.05, e.non + 0.05, e.non + 0.75, e.non + 0.9) : 0;
  const pb = dit(d, T, 2, 5, 11) || dit(d, T, 2, 18, 24), pe = dit(d, T, 2, 0, 4) || dit(d, T, 2, 12, 17);
  // boulangère
  let po = respire(debout(T, 5), T, 5);
  po = { ...po, bg: [-0.62, 0.05, -0.75], bd: [-0.62, 0.05, -0.75] };
  const haut = p === "s3p2" ? fen(T, e.c("s3p2") + 0.2, e.c("s3p2") + 0.55, e.ah - 0.1, e.ah + 0.2) : 0;
  po.tete = p === "s3p1" ? regarde(BOUL, 0, 1, teteDe(ENZO3)) : [mel(-0.1, 0.12, haut), mel(0.02, -0.34, haut) + 0.09 * Math.abs(Math.sin(T * 6)) * mur, 0.16 * haut + 0.05 * Math.sin(T * 24) * non];
  const plusB: ActeurM["plus"] = (L) => {
    if (p !== "s3p4") return;
    const m = tr(null, paquet(T, e), [-0.25, 0.1, 0.02]);
    bx(L, [0, 0, 0], [0.62, 0.86, 0.34], "#FFB02E", "papier", undefined, m, undefined, false);
    for (const y of [-0.36, 0.36]) bx(L, [0, y, 0], [0.635, 0.1, 0.355], "#D8382E", "papier", undefined, m, undefined, false);
    pq(L, [0, 0.02, 0.176], [0.58, 0.6], texPanneau({ lignes: ["BIS-", "COTTES"], fond: "#FFF2C8", encre: "#C8281E", bord: "#C8281E", ratio: 1.03, neuf: true }), { M: m });
  };
  if (p === "s3p4") { const q = paquet(T, e); po = saisir(BOUL, 0, 1, { ...po, torse: 0.1 * k01(T, e.biscotte + 0.2, e.biscotte + 0.6), tete: [-0.08, 0.02, -0.06] }, { g: [q[0] + 0.36, q[1] - 0.08, q[2] - 0.04], d: [q[0] - 0.36, q[1] - 0.08, q[2] - 0.04] }); }
  const boul = acteur("boulangere", BOUL, 0, 1, po, BOULANGERE, visage(T, 7, F(haut > 0.5 ? "haut" : non > 0.3 || p === "s3p4" ? "plisse" : "normal", non > 0.3 || p === "s3p4" ? "haut" : "doux", pb ? "sourire" : non > 0.3 ? "pince" : "doux", [0, 0], ["joues", "cils"])), {
    ouv: pb, plus: et(plusB, dessus("carre", { s: P_TOQUE, g: 2, calme: 0.12, v: (M, v) => {
      if (p === "s3p1") return { ...v, lacet: mel(0.2, 2.35, k01(T, e.c("s3p1") + 0.75, e.c("s3p1") + 0.9)), paupiere: 0.42 };
      if (p === "s3p4") return { ...vers(M, teteDe(ENZO3, 1, 2.3), v, 1), paupiere: 0.46, colere: 0.35, gonfle: 0.5, bec: 0 };
      const w = vers(M, teteDe(ENZO3), v, 1 - mur);
      return { ...w, etire: [0.86 * mur, -0.98 * mur + 0.05 * Math.sin(T * 17) * mur, 0.12 * mur], lacet: mel(w.lacet, -1.45, mur) + non * 0.75 * Math.sin((T - e.non) * 19), tangage: mel(w.tangage, 0.05, mur), roulis: 0.1 * mur, bec: mur * Math.max(0, Math.sin(T * 21)), paupiere: non > 0.2 ? 0.45 : 0.3, colere: 0.3, gonfle: 0.6 * non };
    } })),
  });
  // Enzo
  let pz = respire(debout(T), T);
  const un = p === "s3p1" ? fen(T, e.c("s3p1") - 0.1, e.c("s3p1") + 0.2, e.c("s3p1") + 5, e.c("s3p1") + 6) : 0, o = p === "s3p3" ? k01(T, e.c("s3p3") + 0.02, e.c("s3p3") + 0.3) : 0;
  pz = { ...pz, bd: mixM(mixM(pz.bd, [-1.35, 0.1, -1.35 + 0.1 * Math.sin(T * 8)], un), G.quoi(-0.35), o), bg: mixM(pz.bg, G.quoi(-0.35), o), torse: 0.05 + 0.1 * o * k01(T, t2(d, 2, 16) - 0.1, t2(d, 2, 16) + 0.1), tete: regarde(ENZO3, PI, 1, p === "s3p1" ? [mel(BOUL[0], BOUL[0] - 0.1, 1), 2.35, BOUL[2]] : [0, mel(3.2, 2.4, k01(T, e.c("s3p3") + 0.5, e.c("s3p3") + 0.7)), BOUL[2]], 1) };
  if (p === "s3p4") { const q = paquet(T, e), k = k01(T, e.biscotte + 0.75, e.biscotte + 1.2); pz = saisir(ENZO3, PI, 1, { ...pz, tete: regarde(ENZO3, PI, 1, q, k01(T, e.biscotte + 0.15, e.biscotte + 0.4)) }, { g: [q[0] - 0.2, q[1] - 0.3, q[2] + 0.24], d: [q[0] + 0.2, q[1] - 0.3, q[2] + 0.24] }, k); }
  const A = [boul, enzo(c, ENZO3, PI, plante(ENZO3, PI, 1, pz), p === "s3p1" ? F("joie", "haut", pe ? "rire" : "sourire", [0, 0], ["joues"]) : p === "s3p3" ? F("grand", o > 0.5 && T > t2(d, 2, 16) ? "colere" : "haut", pe ? "rire" : "o") : F("plisse", "inquiet", "pince"), {}, pe)];
  // un client attend derrière, avec le sien
  A.push(passant("client", 3, [1.75, 0, 3.0], -2.75, T, { v: (M, v) => vers(M, teteDe(ENZO3), v, k01(T, e.non + 0.2, e.non + 0.4)) }), passant("client2", 7, [-3.1, 0, 3.1], 2.5, T));
  return A;
}
const t2 = (d: Donnees, s: number, k: number) => d.mw[s]?.[k]?.[0] ?? 0;
/** Trajet du paquet de biscottes : posé contre elle, il glisse au-dessus du comptoir vers Enzo. */
function paquet(T: number, e: Ctx["e"]): V3 { const k = k01(T, e.biscotte + 0.2, e.biscotte + 0.75); return [mel(0.02, -0.22, k), mel(1.72, 1.96, k), mel(-0.62, 0.08, k)]; }

/** Scène 4 : l'entretien. */
function s4(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, h = ASSISE(1.04), A: ActeurM[] = [];
  const pp = dit(d, T, 3, 0, 14) || dit(d, T, 3, 18, 22), pe = dit(d, T, 3, 15, 17);
  const surBureau = p === "s4p4";
  // le CV : tenu, tourné, puis posé (tamponné)
  const tour = k01(T, e.tourneCV - 0.1, e.tourneCV + 0.35), dem = k01(T, e.c("s4p2") + 0.1, e.c("s4p2") + 0.5);
  let po = assisSur(T, h, 1.04, 1);
  const cv: V3 = [0, mel(1.78, 1.62, dem), mel(-0.88, -0.82, dem)];
  if (p === "s4p1" || p === "s4p2") po = saisir(PATRON, 0, 1.04, { ...po, tete: p === "s4p1" ? [0, mel(0.32, 0.02, k01(T, t2(d, 3, 4) - 0.1, t2(d, 3, 4) + 0.15)) + 0.12 * Math.max(0, Math.sin((T - t2(d, 3, 4)) * 9)) * fen(T, t2(d, 3, 4), t2(d, 3, 4) + 0.1, t2(d, 3, 5) + 0.3, t2(d, 3, 5) + 0.5), 0] : [0.05 * Math.sin(T * 2), mel(0, -0.24, dem), mel(0, 0.1, dem)] }, { g: [0.33, cv[1] - 0.12, cv[2]], d: [-0.33, cv[1] - 0.12, cv[2]] });
  else { const x = 0.12 * Math.sin(T * 5) * k01(T, t2(d, 3, 20), t2(d, 3, 20) + 0.2); po = { ...po, bg: [-0.75, 0.05, -1.0], bd: [-0.75, 0.05, -1.0], tete: [x, 0.12, 0.05] }; if (surBureau) po = saisir(PATRON, 0, 1.04, po, { g: [0.5, 1.3, -0.72], d: [-0.5, 1.3, -0.72] }); }
  const cvp: ActeurM["plus"] = (L) => { if (surBureau || p === "s4p3") return; const M = tr(null, cv, [-0.32 - 0.1 * dem, PI + PI * tour, 0]); bx(L, [0, 0, 0], [0.56, 0.76, 0.015], "#FFFFFF", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.012], [0.55, 0.75], texCV(false), { M }); };
  const alors = fen(T, e.etAlors - 0.05, e.etAlors + 0.14, e.etAlors + 1.2, e.etAlors + 1.4);
  A.push(acteur("patron", PATRON, 0, 1.04, po, LE_PATRON, visage(T, 11, F(p === "s4p1" ? (T > t2(d, 3, 4) - 0.1 ? "joie" : "bas") : surBureau ? "bas" : dem > 0.5 ? "haut" : "normal", p === "s4p1" ? "haut" : surBureau ? "triste" : "doux", pp ? "rire" : surBureau ? "pince" : "doux", [0, 0], ["rides"])), { posture: "assis", ouv: pp, plus: et(cvp, surBureau ? undefined : dessus("couronne", { s: P_CHEF, g: 4, calme: 0.1, v: (M, v) => {
    const w = vers(M, teteDe(ENZO4, 1, 2.1), v, 1);
    if (p === "s4p1") return { ...vers(M, [0, 1.7, -0.8], v, 1), etire: [0, 0.02, 0.18], paupiere: 0.36 };
    return { ...w, avance: 0.9 * alors, etire: [0, 0.16 * alors, 0.12 * alors], roulis: 0.42 * alors, aileG: 0.42 * alors, aileD: 0.42 * alors, bat: -0.35, gonfle: 0.9 * alors, paupiere: 0.46, colere: 0.4 };
  } })) }));
  // Enzo : fier, puis tout seul
  const gene = p === "s4p3" ? k01(T, t2(d, 3, 17) + 0.35, t2(d, 3, 17) + 0.7) : p === "s4p4" ? 1 : 0;
  let pz = assisSur(T, ASSISE(), 1, 0);
  pz = { ...pz, tete: p === "s4p3" ? [0.35 * gene * Math.sin((T - t2(d, 3, 17)) * 2.6), mel(-0.08, 0.02, gene), 0] : regarde([ENZO4[0], ENZO4[1] - 0.3, ENZO4[2]], PI, 1, p === "s4p2" ? [0, 2.7, PATRON[2]] : p === "s4p4" ? [0, 1.3, 0.1] : [0, 2.2, PATRON[2]], 1), torse: mel(-0.02, 0.08, gene) };
  A.push(enzo(c, ENZO4, PI, pz, p === "s4p1" ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : p === "s4p3" ? F(gene > 0.5 ? "bas" : "normal", "inquiet", pe ? "o" : gene > 0.5 ? "pince" : "doux", [0, 0], gene > 0.4 ? ["sueur"] : []) : F("grand", "inquiet", "pince"), { posture: "assis" }, pe));
  return p === "s4p4" ? A.filter((x) => x.id !== "enzo") : A; // la caméra est à sa place
}

/** Scène 5 : dîner à trois. */
function s5(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  const v3 = p === "s5p1" ? k01(T, e.trois + 0.12, e.trois + 0.4) : 1, pi = dit(d, T, 4, 9, 17), pe = dit(d, T, 4, 18, 21);
  const jc: V3 = [0, 2.0, -0.9];
  // Enzo : sourit à Inès, puis découvre le troisième convive
  let pz = assisSur(T, ASSISE(), 1, 0);
  const rI = regarde(ENZO5, RY5, 1, [INES5[0], 2.2, 0], 1), rJ = regarde([ENZO5[0], -0.3, ENZO5[2]], RY5, 1, jc, 1);
  const kj = p === "s5p1" ? v3 : p === "s5p2" ? k01(T, e.pan, e.pan + 0.3) : fen(T, e.c("s5p3") - 1, e.c("s5p3") - 0.5, 90, 91);
  const fr = p === "s5p3" ? k01(T, t2(d, 4, 19) - 0.1, t2(d, 4, 19) + 0.1) : 0;
  pz = { ...pz, tete: [mel(rI[0], rJ[0] - 0.1, kj), mel(rI[1], rJ[1], kj) - 0.04 * fr, 0.05 * Math.sin(T * 1.6) * (1 - kj)], torse: 0.06 + 0.1 * fr, bg: [-0.9, 0.08, -0.95], bd: [-0.9, 0.08, -0.95] };
  A.push(enzo(c, ENZO5, RY5, pz, p === "s5p1" ? (v3 > 0.5 ? F("grand", "haut", "ferme") : F("joie", "doux", "sourire", [0, 0], ["joues"])) : F(fr > 0.4 ? "plisse" : "grand", fr > 0.4 ? "colere" : "inquiet", pe ? "rire" : "pince"), { posture: "assis" }, pe));
  // Inès : tendre, puis désolée
  let pa = assisSur(T, ASSISE(0.95), 0.95, 2);
  const lo = regarde([INES5[0], -0.3, 0], -RY5, 0.95, jc, 1), lE = regarde(INES5, -RY5, 0.95, [ENZO5[0], 2.2, 0], 1), kl = p === "s5p1" ? 0.0 : p === "s5p2" ? fen(T, e.pan - 0.3, e.pan, e.pan + 6, e.pan + 7) : 1;
  pa = { ...pa, tete: [mel(lE[0], lo[0], kl), mel(lE[1], lo[1], kl), p === "s5p2" ? 0.1 * Math.sin(T * 1.8) : 0], bg: mixM(pa.bg, [-0.95, 0.05, -1.1], 1), bd: p === "s5p1" ? [-1.35, -0.1, -1.75] : [-0.95, 0.05, -1.1] };
  A.push(ines(c, INES5, -RY5, pa, p === "s5p1" ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : F(kl > 0.5 ? "normal" : "joie", kl > 0.5 ? "triste" : "inquiet", pi ? "sourire" : "doux"), null, { posture: "assis", plus: (L, sq) => { if (p === "s5p1") { const M = paume(sq, "d", [0, -0.06, 0.06]); cy(L, [0, -0.2, 0.0], [0.2, 0.34, 0.2], "#FF9A5A", "verre", undefined, M, undefined, false); } } }, pi));
  // Jean-Claude sur SA chaise
  const M = tr(null, [0, 1.13, -1.08], undefined, 1.0), sort = p === "s5p1" ? k01(T, e.trois, e.trois + 0.12) : 1, reb = p === "s5p1" ? sursaut(T, e.trois + 0.1, 20, 0.12) : 0;
  const vol = fen(T, e.frite - 0.16, e.frite + 0.02, e.frite + 0.1, e.frite + 0.34), a = T > e.frite + 0.04 && T < e.avale + 0.1;
  A.push(acteur("jc", [0, -40, -40], 0, 0.01, debout(0), LE_VENDEUR, F("ferme", "plat", "ferme"), { figurant: true, etat: { enLair: true }, plus: (L) => {
    let v = vie(T, 8, {}, 0.12);
    const cible: V3 = p === "s5p1" ? [-0.7, 2.3, 4] : p === "s5p2" ? [-1.9, 2.4, 1.5] : teteDe([ENZO5[0], -0.3, ENZO5[2]]);
    v = { ...vers(M, cible, v, 1 - vol), paupiere: p === "s5p2" && T > e.avale ? 0.52 : 0.4, colere: 0.45, tasse: 1 - sort, etire: [-0.36 * vol, mel(-0.34, p === "s5p1" ? 0.16 : 0, sort) + 0.08 * reb - 0.56 * vol, 0.5 * vol], bec: a ? 0.25 + (T > e.avale - 0.5 ? 0.25 * Math.max(0, Math.sin(T * 24)) : 0) : vol * 0.8, gonfle: 0.2 + 0.6 * k01(T, e.avale, e.avale + 0.2) };
    if (vol > 0.02) { v.lacet = mel(v.lacet, -0.5, vol); v.tangage = mel(v.tangage, 0.75, vol); }
    if (p === "s5p3") v.roulis = 0.3 * fr;
    oiseau(L, M, JC_TABLE, v);
    if (a) { const q = becDe(M, v, JC_TABLE.t ?? 1), k = 1 - k01(T, e.avale - 0.25, e.avale); if (k > 0.03) bx(L, [0, 0, 0.02], [0.055, 0.055, 0.42 * k], "#FFC83C", "mat", [0, PI / 2 - 0.25, 0], q, undefined, false); }
  } }));
  // les autres tables
  for (const [i, x, z, s] of [[5, -4.4, -2.9, -1], [9, -4.4, -2.9, 1], [12, 4.5, -2.7, -1], [16, 4.5, -2.7, 1]]) { const q = PASSANTS[i], y = -s * PI / 2; A.push(passant(`t${i}`, i, [x + s * 1.42, 0, z], y, T, { pose: { ...assisSur(T, ASSISE(), q.ech, i), tete: [0.3 * Math.sin(T * 1.3 + i), 0.05, 0] }, v: p === "s5p3" || p === "s5p2" ? (Mq, v) => vers(Mq, teteDe(ENZO5), v, k01(T, e.frite, e.frite + 0.3)) : undefined })); }
  A.push(marcheur("serveur", 21, [[-8, -4.15], [9, -4.15]], e.c("s5p1") - 3.3, 1.9, T));
  return p === "s5p1" ? A : A.filter((x) => x.id !== "serveur");
}
/** Repère du bout du bec (même chaîne que `oiseau`). */
export function becDe(M0: M4, v: VieOiseau, t = 1): M4 {
  const M = tr(M0, [0, 0, 0], undefined, t), B = tr(M, [0, 0.19 - 0.09 * v.tasse, 0], [v.corps[1], v.corps[0], v.corps[2]]);
  const H0 = tr(B, [v.etire[0], 0.62 + 0.03 * v.gonfle + v.etire[1], 0.19 + 0.13 * v.avance + v.etire[2]], [v.tangage, v.lacet, v.roulis], 1, "YXZ");
  return tr(H0, [0, 0.09, 0.36], undefined, 1 / t);
}

const liasse = (L: ListeO, M: M4, k = 1.25): void => { for (let i = 0; i < 3; i++) { const N = tr(M, [0.06 * (i - 1), -0.12 + 0.02 * i, 0.07 + 0.014 * i], [0.15, 0, 0.32 * (i - 1)], k); bx(L, [0, 0, 0], [0.56, 0.29, 0.012], "#B8E6C0", "papier", undefined, N, undefined, false); for (const s of [0, PI]) pq(L, [0, 0, s ? -0.008 : 0.008], [0.55, 0.28], texBillet(), { M: N, dessus: false }); } };
/** Scène 6 : le mec derrière le marché. */
function s6(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  if (p === "s6p1") {
    const a = e.c("s6p1"), s = k01(T, a + 1.5, a + 1.85);
    let po = assisSur(T, ASSISE(), 1, 0);
    po = { ...po, torse: 0.32 - 0.1 * s, bg: [-0.62, 0.02, -0.75], bd: [-0.95, -0.22, -1.75], tete: [mel(-0.1, mel(0.75, 0.1, k01(T, e.refus + 0.75, e.refus + 1.0)), k01(T, a + 0.45, a + 0.75)), mel(0.2, 0.02, k01(T, a + 0.4, a + 0.7)) + 0.2 * k01(T, e.refus + 0.9, e.refus + 1.2), 0] };
    A.push(enzo(c, BANC6, PI / 2, po, F(T > a + 0.5 && T < e.refus + 0.7 ? "normal" : "bas", "triste", "triste", [0, 0], ["cernes"])));
    A.push(marcheur("m1", 13, [[-2.0, 8.5], [-2.0, -14]], a - 1.7, 3.4, T));
    return A;
  }
  // vendeur
  const m = suit(ENTREE6(d), T, 1), pv = dit(d, T, 5, 13, 22), pe = dit(d, T, 5, 23, 28);
  const eP: V3 = p === "s6p2" ? m.p : ENZO6, rv = cap(VEND, ENZO6);
  const ouvre = p === "s6p3" ? k01(T, e.manteau, e.manteau + 0.34) : p === "s6p4" ? 0.55 : p === "s6p5" ? 0.12 : 0;
  let po = respire(debout(T, 6), T, 6);
  po = { ...po, tete: p === "s6p2" ? [0.5 * Math.sin((T - e.c("s6p2")) * 2.4) * (1 - k01(T, e.c("s6p2") + 1.2, e.c("s6p2") + 1.6)), 0, 0] : p === "s6p4" ? [mel(-0.35, 0, k01(T, t2(d, 5, 20) - 0.3, t2(d, 5, 20))), mel(0.22, 0, k01(T, t2(d, 5, 20) - 0.3, t2(d, 5, 20))), 0.06] : [0, 0.02, 0.05 * Math.sin(T * 3)] };
  const sq0 = squelette(VEND, rv, po, 1), ang = mel(0.06, 2.55, ouvre);
  const pan = (s: 1 | -1): M4 => tr(sq0.torse, [s * 0.47, 0.18, 0.3], [0, s * ang, 0]);
  const bord = (s: 1 | -1): V3 => pt(pan(s), [-s * 0.42, 0.28, 0.03]);
  if (p !== "s6p5") po = saisir(VEND, rv, 1, po, { g: bord(1), d: bord(-1) }, p === "s6p2" ? 0.98 : 1);
  const prend = k01(T, e.donne - 0.1, e.donne + 0.35);
  const li: V3 = [-0.22, 1.8, -0.2];
  if (p === "s6p5") po = saisir(VEND, rv, 1, { ...po, bg: [-0.7, 0.1, -1.2] }, { d: li }, prend);
  A.push(acteur("vendeur", VEND, rv, 1, plante(VEND, rv, 1, po), LE_VENDEUR, F("normal", "haut", "sourire", [0, 0], ["noires"]), { ouv: pv, plus: (L, sq) => {
    // pans du manteau ; doublure : œufs et cages
    for (const s of [-1, 1] as const) {
      const M = tr(sq.torse, [s * 0.47, 0.18, 0.3], [0, s * ang, 0]);
      bx(L, [-s * 0.24, -0.04, 0], [0.5, 1.5, 0.06], "#C09A62", "tissu", undefined, M, undefined, false); bx(L, [-s * 0.24, -0.04, -0.035], [0.46, 1.44, 0.02], "#8A2A3A", "tissu", undefined, M, undefined, false); bx(L, [-s * 0.4, 0.62, 0.05], [0.2, 0.3, 0.05], "#A8844E", "tissu", [0, 0, s * 0.3], M, undefined, false);
      for (let i = 0; i < 6; i++) { const q: V3 = [-s * (0.12 + 0.24 * (i % 2)), 0.5 - 0.3 * Math.floor(i / 2), -0.1]; if (i === (s > 0 ? 2 : 3)) { cage(L, tr(M, [q[0], q[1] - 0.18, q[2] - 0.05]), [0, 0, 0], 0.32); continue; } sp(L, q, [0.17, 0.22, 0.17], ["#F8F0DC", "#CFE8F0", "#F0D0B0", "#FFE8A0"][(i + (s > 0 ? 1 : 0)) % 4], "lisse", undefined, M); bx(L, [q[0], q[1] - 0.1, q[2] + 0.02], [0.2, 0.1, 0.12], "#6A1E2C", "tissu", undefined, M, undefined, false); }
      cage(L, tr(M, [-s * 0.24, -0.76, -0.12]), [0, 0, 0], 0.36);
    }
    if (p === "s6p5" && T > e.prend) liasse(L, tr(mainDe(sq, "d"), [0, -0.05, 0.16], [PI / 2, 0, 0]));
  } }));
  // Enzo
  let pz: Pose = p === "s6p2" ? m.pose : respire(debout(T), T);
  const re = cap(ENZO6, VEND), kE = p === "s6p5" ? 1 : 0;
  if (p === "s6p2") pz = { ...pz, tete: [0.5 * Math.sin((T - e.c("s6p2")) * 3.4) * (1 - k01(T, e.c("s6p2") + 1.5, e.c("s6p2") + 1.9)), 0, 0] };
  if (p === "s6p3") pz = { ...pz, torse: -0.12 * k01(T, e.manteau + 0.12, e.manteau + 0.4), tete: [0, -0.04, 0] };
  if (kE) { const ex = fen(T, e.c("s6p5") + 0.02, e.c("s6p5") + 0.2, e.donne - 0.6, e.donne - 0.3); pz = { ...pz, bg: mixM(pz.bg, G.quoi(-0.4), ex), bd: mixM(pz.bd, G.quoi(-0.4), ex), torse: 0.1 * ex - 0.02, tete: [0, mel(0, 0.12, prend), 0.08 * Math.sin(T * 14) * ex] }; pz = saisir(ENZO6, re, 1, pz, { d: [li[0] - 0.1, li[1], li[2] - 0.3] }, k01(T, e.donne - 0.3, e.donne + 0.12) * (1 - k01(T, e.prend + 0.1, e.prend + 0.45))); }
  A.push(enzo(c, eP, p === "s6p2" ? m.ry : re, kE || p === "s6p3" ? plante(eP, re, 1, pz) : pz, p === "s6p2" ? F("plisse", "inquiet", "pince") : p === "s6p3" ? F("grand", "haut", "o") : prend > 0.3 ? F("bas", "triste", pe ? "triste" : "pince") : F("grand", "haut", pe ? "rire" : "o"), { plus: (L, sq) => { if (kE && T > e.donne - 0.35 && T <= e.prend) liasse(L, tr(mainDe(sq, "d"), [0, -0.05, 0.16], [PI / 2, 0, 0])); } }, pe));
  // au marché, au loin, la vie continue
  for (const [i, x, v, dt] of [[3, -7, 1.6, 0], [8, 8, -1.7, 1], [11, -5, 1.4, 1.6], [15, 4, -1.6, 0.5]]) A.push(marcheur(`m${i}`, i, [[x, v > 0 ? -18.6 : -20.8], [x + v * 14, v > 0 ? -18.6 : -20.8]], e.c("s6p2") - 1.5 - dt, Math.abs(v), T));
  return p === "s6p4" ? A.filter((x) => x.id !== "enzo") : A;
}

/** Scènes 7 et 8 : triomphe, COIN, arrêt sur image, puis panique. */
export const PT = (d: Donnees): V3 => { const m = suit(MARCHE7(d), tLent(d, E(d).coin), 1); return [m.p[0], 0, m.p[2]]; };
function s78(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], TL = tLent(d, T), fige = T >= e.coin, P8 = PT(d), pan = T >= e.panique;
  const m = suit(MARCHE7(d), TL, 1, undefined, { amp: 1.25 });
  const tEn = teteDe(m.p), can: V3 = [m.p[0], 3.7, m.p[2]], choque = k01(T, e.coin + 0.12, e.coin + 0.3);
  HAIE.forEach(({ p: q, i }) => {
    const j = (i + 2) % 30, S = PASSANTS[j], pres = Math.exp(-((q[2] - m.p[2] - 0.6) ** 2) / 5), ry = cap(q, [m.p[0] * 0.5, 0, mel(q[2], m.p[2] + 0.6, 0.55)]);
    if (pan) {
      // sursaut : il bondit, fait demi-tour EN L'AIR, puis détale sur son rayon
      const [pts, dep, v] = fuite(d, i), dir = Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), b = bond(T, dep, 0.42), cri = k01(T, e.panique, e.panique + 0.12);
      const w = suit(trajet(pts, b.t1 - 0.34, v, { ry0: dir }), T, S.ech, undefined, { amp: 1.5 });
      if (Math.hypot(w.p[0], w.p[2]) > 24) return;
      const av = T < b.t1, r = av ? melAngle(ryHaie(d, i), dir, k01(T, dep + 0.03, b.t1 - 0.02)) : w.ry, base: Pose = b.enLair ? { ...debout(T), jg: [-0.7, 0.1, 1.0], jd: [-0.35, 0.1, 0.7] } : av ? flechit(q, r, S.ech, debout(T), b.plie) : w.pose;
      A.push(passant(`h${i}`, j, [w.p[0], b.y, w.p[2]], r, T, { pose: { ...base, bg: mixM(base.bg, [-2.75 + 0.35 * Math.sin(T * 17 + i), 0.12, -0.5], cri), bd: mixM(base.bd, [-2.75 - 0.35 * Math.sin(T * 17 + i), 0.12, -0.5], cri) }, face: F("grand", "inquiet", "rire"), ouv: 2, o: null, etat: b.enLair ? { enLair: true } : undefined }));
      return;
    }
    let po = respire(debout(TL, S.g), TL, S.g);
    po = { ...po, torse: 0.3 * pres, bd: mixM(po.bd, i % 3 === 0 ? [-2.7, 0.2, -0.5 + 0.35 * Math.sin(TL * 9 + i)] : [-1.2, -0.45, -1.7], 0.25 + 0.75 * pres), tete: regarde(q, ry, S.ech, [m.p[0], mel(2.6, 3.4, choque), m.p[2]], 1) };
    const crie = T > e.crie + 0.1;
    A.push(passant(`h${i}`, j, q, ry, TL, { pose: po, face: fige ? F("grand", crie ? "inquiet" : "haut", crie || i % 2 ? "o" : "pince") : F(i % 2 ? "joie" : "normal", "doux", i % 3 ? "sourire" : "rire"), ouv: fige ? 1 : 0, tBird: TL, calme: 0.15, v: (M, v) => ({ ...vers(M, can, v, fige ? choque : 0.75), tangage: fige ? mel(v.tangage, 0.1, choque) : 0.7 * pres + v.tangage, paupiere: fige ? mel(0.36, 0, choque) : 0.4, colere: 0, etire: [0, 0.14 * choque, 0], roulis: 0 }) }));
  });
  // Inès sourit, puis comprend
  const ri = cap(INES7, [P8[0], 0, P8[2]]), pi = dit(d, T, 7, 0, 3) || dit(d, T, 7, 7, 9), cr = k01(T, e.crie - 0.08, e.crie + 0.08);
  {
    const q: V3 = INES7, r = p === "s7p1" || p === "s7p2" ? 1.42 : ri; let po: Pose = respire(debout(T, 2), T, 2);
    if (p === "s7p1" || p === "s7p2") po = { ...respire(debout(TL, 2), TL, 2), bg: [-0.9, -0.35, -1.9], bd: [-0.9, -0.35, -1.9], tete: [p === "s7p2" ? 0.12 : 0.6, 0, 0.1 + 0.03 * Math.sin(TL * 5)] };
    else if (p === "s7p3") po = { ...debout(e.coin, 2), bg: [-0.9, -0.35, -1.9], bd: [-0.9, -0.35, -1.9] };
    else if (p === "s8p1") po = { ...po, bg: [-0.9, -0.35, -1.9], bd: mixM([-0.9, -0.35, -1.9], [-1.9, -0.1, -0.5], k01(T, t2(d, 7, 1) - 0.1, t2(d, 7, 1) + 0.15)), tete: regarde(INES7, ri, 0.95, [P8[0], 3.5, P8[2]], 1) };
    else if (p === "s8p3" && T > e.panique + 0.45) { const x = k01(T, e.panique + 0.45, e.panique + 0.75); po = flechit(INES7, ri, 0.95, plante(INES7, ri, 0.95, { ...po, torse: 0.1 + 0.25 * x, bd: mixM([-1.95, -0.12, -0.1], [-2.5, 0.25, -1.9], x), bg: mixM([-2.5, 0.5, -0.6], [-2.5, 0.25, -1.9], x), tete: [0.4 * Math.sin((T - e.panique) * 4), 0.05, 0] }), 0.2 * x); }
    else po = { ...po, torse: -0.1 * cr, bd: mixM([-1.9, -0.1, -0.5], [-1.95, -0.12, -0.1], cr), bg: mixM(po.bg, [-2.5, 0.5, -0.6], cr), tete: regarde(INES7, ri, 0.95, [P8[0], 3.4, P8[2]], 1) };
    const parti = p === "s8p3" && T > e.panique + 0.06;
    A.push(ines(c, q, r, po, p === "s7p1" || p === "s7p2" ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : p === "s7p3" ? F("grand", "haut", "ferme") : F("grand", cr > 0.5 ? "inquiet" : "haut", pi ? "rire" : "o"), parti ? null : { calme: 0.1, v: (M, v) => { const s = p === "s7p1" || p === "s7p2" ? 0 : 1, w = vers(M, s ? can : tEn, v, 1); return s ? { ...w, paupiere: 0, colere: 0, bec: 0.75, etire: [0, 0.16, 0.04], gonfle: 0.6 } : { ...w, paupiere: 0.42 }; } }, {}, pi));
  }
  // Enzo et LE canard
  const pe = dit(d, T, 6, 13, 17) || dit(d, T, 7, 4, 6), debt = p === "s7p3" || p === "s8p1" || p === "s8p2" || p === "s8p3";
  let po: Pose = { ...m.pose, tete: [0, -0.1, 0.05 * Math.sin(TL * 4)], torse: (m.pose.torse ?? 0) - 0.1 };
  let q: V3 = m.p, r = 0;
  if (debt) {
    q = P8; const b = k01(T, e.baisse - 0.35, e.baisse - 0.05), s8 = p === "s8p2" ? 1 : 0, quoi = s8 * k01(T, t2(d, 7, 5) - 0.12, t2(d, 7, 5) + 0.1);
    po = respire({ ...debout(T), tete: [p === "s8p1" ? -0.5 : 0.06 * Math.sin(T * 22) * quoi, mel(0, -0.3, b) + 0.2 * quoi, 0] }, T);
    po.bd = mixM(po.bd, [-1.9, -0.45, -2.05], p === "s7p3" ? b : 0);
    if (s8) { po.bg = mixM(po.bg, G.quoi(-0.5), quoi); po.bd = mixM(po.bd, G.quoi(-0.5), quoi); }
    if (p === "s8p3") { const x = k01(T, e.panique + 0.1, e.panique + 0.35); po = { ...po, bg: mixM(G.quoi(-0.5), [-2.6, 0.5, -1.6], x), bd: mixM(G.quoi(-0.5), [-2.6, 0.5, -1.6], x), torse: -0.06, tete: [0.9 * Math.sin((T - e.panique) * 5.2) * x, -0.05, 0] }; r = 0; po = flechit(q, r, 1, plante(q, r, 1, po), 0.16 * x); } else po = plante(q, r, 1, po);
  }
  const lun = p === "s7p1" || p === "s7p2" ? 1 : p === "s7p3" ? 1 - k01(T, e.baisse - 0.15, e.baisse + 0.1) : 0;
  const co = fen(T, e.coin - 0.03, e.coin + 0.05, e.coin + 0.42, e.coin + 0.52), an = fen(T, e.coin - 0.3, e.coin - 0.1, e.coin - 0.04, e.coin + 0.02);
  A.push(enzo(c, q, r, po, p === "s7p1" || p === "s7p2" ? F("ferme", "haut", "sourire", [0, 0], ["joues"]) : p === "s7p3" ? F("haut", "haut", pe ? "o" : "pince") : p === "s8p1" ? F("grand", "plat", "ferme") : F("grand", "haut", pe ? "rire" : "o"), { plus: et((L, sq) => { if (debt ? p === "s7p3" : true) solaires(L, sq, lun); }, dessus("degrade", { s: CANARD, g: 12, calme: 0.12, v: (_M, v) => {
    const bas = p === "s8p2" ? k01(T, e.c("s8p2") + 0.25, e.c("s8p2") + 0.42) : 0;
    const fier: VieOiseau = { ...v, paupiere: 0.3, colere: 0, gonfle: 0.55, etire: [0, 0.06, 0.02], avance: 0.35 * Math.max(0, Math.sin(TL * 6)), lacet: 0.35 * Math.sin(TL * 2.2), tangage: -0.06, regard: [0, 0] };
    if (p === "s7p1" || (p === "s7p2" && T < e.coin + 0.56)) return { ...fier, lacet: fier.lacet * (1 - k01(T, e.coin - 0.5, e.coin - 0.25)), bec: co, etire: [0, 0.06 + 0.2 * co - 0.12 * an, 0.02 + 0.14 * co - 0.06 * an], paupiere: co > 0.3 ? 0 : 0.3, aileG: 0.55 * co, aileD: 0.55 * co, bat: Math.sin(T * 40) * co, gonfle: 0.55 + 0.4 * an };
    if (p === "s8p2") return { ...fier, tangage: 0.85 * bas, etire: [0, -0.05 * bas, 0.34 * bas], lacet: 0, paupiere: 0.1, roulis: 0.25 * bas, avance: 0 };
    if (p === "s8p3") return { ...fier, lacet: 0.9 * Math.sin((T - e.panique) * 3.1) * k01(T, e.panique, e.panique + 0.3), paupiere: 0.3, avance: 0 };
    return { ...fier, lacet: v.lacet, avance: 0, paupiere: 0.34 };
  } })) }, pe));
  return A;
}
const ryHaie = (d: Donnees, i: number) => { const q = HAIE[i].p, m = PT(d); return cap(q, [m[0] * 0.5, 0, mel(q[2], m[2] + 0.6, 0.55)]); };
/** Fuite de chacun : droit devant, à l'opposé d'Enzo, chacun sur SON rayon (les rayons s'écartent : personne ne se croise). */
export function fuite(d: Donnees, i: number): [Array<[number, number]>, number, number] {
  const q = HAIE[i].p, E0 = PT(d), dx = (q[0] - E0[0]) * 1.75, dz = q[2] - E0[2], l = Math.hypot(dx, dz) || 1;
  return [[[q[0], q[2]], [q[0] + (dx / l) * 24, q[2] + (dz / l) * 24]], E(d).panique + 0.1 + 0.16 * alea(i * 3), 4.6 + 1.2 * alea(i * 7) * borne(l / 8)];
}
/** Les pigeons posés sur les têtes au moment de la panique : point de départ et style (pour l'envol). */
type Perchoir = Array<{ p: V3; s: StyleOiseau; g: number; cap: number }>;
const memoP = new WeakMap<Donnees, Perchoir>();
export const perches = (d: Donnees): Perchoir => memoP.get(d) ?? (memoP.set(d, calculPerches(d)), memoP.get(d)!);
function calculPerches(d: Donnees): Perchoir {
  const e = E(d), A = s78({ d, T: e.panique - 0.01, e, p: "s8p3" }), P8 = PT(d);
  return A.filter((a) => a.id !== "enzo").map((a, k) => { const M = surTete(a.sq as SqP, a.style.coupe), i = a.id === "ines" ? -1 : Number(a.id.slice(1)); const q = pt(M, [0, 0, 0]); return { p: q, s: i < 0 ? JC : PASSANTS[(i + 2) % 30].o, g: k * 1.9 + 1, cap: Math.atan2(q[0] - P8[0], q[2] - P8[2]) + 0.7 * (alea(k * 3) - 0.5) }; });
}

/** Scène 9 : seul sur la place. */
function s9(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, q = PT(d), pe = dit(d, T, 8, 0, 11);
  const n = T < e.un ? 0 : T < e.deux ? 1 : T < e.trois9 ? 2 : 3, k = fen(T, e.un - 0.35, e.un - 0.05, e.canard9 + 0.2, e.canard9 + 0.5);
  const tap = sursaut(T, e.un, 16, 0.1) + sursaut(T, e.deux, 16, 0.1) + sursaut(T, e.trois9, 16, 0.1);
  let po = respire(debout(T), T, 0, 0.15);
  const l = p === "s9p1" ? 1 : 0, haut = l * fen(T, e.canard9 - 0.2, e.canard9 + 0.05, e.canard9 + 0.6, e.canard9 + 0.8), moi = k01(T, e.moi - 0.22, e.moi + 0.05);
  po = { ...po, bg: mixM(po.bg, [-1.15, 0.12, -1.75 + 0.05 * tap], k), bd: mixM(mixM(po.bd, [-1.0, -0.42, -1.45 + 0.1 * tap], k), [-1.15, -0.42, -2.0], l ? 0 : moi), tete: l ? [mel(0.18 * k, 0, haut), mel(0.2 * k, -0.3, haut), 0] : [mel(-0.25, 0, moi), mel(0.22, -0.03, moi), mel(-0.06, 0.06, moi)] };
  po = plante(q, 0.05, 1, po);
  const f = suit(FUITE9(d), T, 1, undefined, { haut: { bg: [-1.2, -0.3, -1.4], bd: [-1.2, -0.3, -1.4] } });
  return [
    enzo(c, q, 0.05, po, l ? F(k > 0.5 && haut < 0.5 ? "bas" : haut > 0.5 ? "haut" : "grand", k > 0.5 ? "inquiet" : "haut", pe ? "o" : "pince") : F(moi > 0.5 ? "normal" : "bas", moi > 0.5 ? "triste" : "inquiet", pe ? "o" : "pince"), { plus: et((L, sq) => { if (k > 0.6 && n) doigts(L, sq, "g", n, ENZO.peau); if (k > 0.6) doigts(L, sq, "d", 1, ENZO.peau); }, dessus("degrade", { s: CANARD, g: 12, calme: 0.3, v: (_M, v) => ({ ...v, tangage: l ? mel(0.75, 0.8, k) : mel(0.8, 0.05, moi), lacet: l ? 0.35 * Math.sin(T * 1.7) : 0, etire: [0, 0, l ? 0.26 : 0.26 * (1 - moi)], roulis: l ? 0.2 * Math.sin(T * 2) : 0.3 * moi, paupiere: 0.3, colere: 0 }) })) }, pe),
    acteur("vendeur", f.p, f.ry, 1, { ...f.pose, tete: [0.0, 0.25, 0] }, LE_VENDEUR, F("normal", "haut", "sourire", [0, 0], ["noires"]), { figurant: true, plus: (L, sq) => { for (const s of ["g", "d"] as const) liasse(L, tr(mainDe(sq, s), [0, -0.05, 0.05], [PI, 0, 0])); } }),
  ];
}

/** Scènes 10 et 11 : un étage au-dessus. */
export type Geante = { p: V3; ry: number; pose: Pose };
function geant(c: Ctx, dz = 0, g = 0): { a: ActeurM; sq: SqP } {
  const { d, T, e, p } = c;
  let P0: V3 = [GEANT10[0], 0, GEANT10[2]], ry = 0, po: Pose;
  if (p === "s10p1" && !dz) { po = plante(P0, 0, ECH_G, respire({ ...debout(T, 3), tete: [0.0, mel(0.32, 0.02, k01(T, e.grue + 0.3, e.grue + 0.9)), 0] }, T)); }
  else { const m = suit(trajet(MARCHE10(d).pts.map(([x, z]) => [x, z + dz] as [number, number]), MARCHE10(d).t0, 3.1), T, ECH_G, undefined, { g, amp: 0.9 }); P0 = m.p; ry = m.ry; po = { ...m.pose, tete: [0.1 * Math.sin(T * 0.9 + g), p === "s11p1" ? -0.05 - 0.12 * k01(T, e.recule, e.recule + 0.8) * (dz ? 0 : 1) : -0.03, 0] }; }
  const st: Style = dz ? { ...LE_GEANT, haut: g > 2 ? "#7A4AB8" : "#2E9A5A", bas: "#5A4A3A", poil: g > 2 ? "#E0B050" : "#1A1210", peau: g > 2 ? "#F0C8A8" : "#8A5A3C", tenue: g > 2 ? "pull" : "tshirt", c2: "#FFE0B0" } : LE_GEANT;
  const a = acteur(dz ? `geant${g}` : "geant", P0, ry, ECH_G, po, st, visage(T, 14 + g, F(p === "s10p1" ? "joie" : "normal", "doux", "sourire", [0, 0], ["joues"])), { figurant: dz !== 0 });
  return { a, sq: a.sq as SqP };
}
/** Petit humain perché : accroupi, bras repliés comme des ailes, la tête avance par à-coups. */
function perche(sq: SqP, ry: number, T: number, g: number): { p: V3; pose: Pose } {
  const p = pt(sq.tete, [0, 0.945, 0.03]);
  const w = 0.16 * Math.sin(T * 22) * fen(T % 2.6, 0.2, 0.3, 0.6, 0.8);
  const pose = plante(p, ry, 1, { ...debout(T, g), y: -0.5, torse: 0.42, tete: [0, -0.4, 0], bg: [0.55, 0.62 + w, -1.9], bd: [0.55, 0.62 + w, -1.9] }, 0.3);
  return { p, pose };
}
function s1011(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], { a: gea, sq } = geant(c), ry = gea.ry;
  A.push(gea);
  const pe = p === "s10p2" ? dit(d, T, 9, 8, 9) : dit(d, T, 10, 0, 20), rou = Math.max(fen(T, e.rou1 - 0.05, e.rou1 + 0.1, e.rou1 + 0.7, e.rou1 + 0.9), fen(T, e.rou2 - 0.05, e.rou2 + 0.1, e.rou2 + 0.6, e.rou2 + 0.8));
  const pr = perche(sq, ry, T, 0), coup = p === "s11p1" ? 0.5 * acoup(T, 1.2) * (1 - k01(T, e.pose, e.pose + 0.3)) : acoup(T, rou > 0.4 ? 3.4 : 1.9);
  if (p === "s11p1") { const cal = k01(T, e.pose + 0.1, e.pose + 0.5); pr.pose = plante(pr.p, ry, 1, { ...pr.pose, torse: mel(0.42, 0.22, cal), tete: [0, mel(-0.55, -0.2, cal) - 0.16 * sursaut(T, e.pose, 18, 0.12), 0], bg: mixM(pr.pose.bg, [-0.5, 0.05, -1.0], cal), bd: mixM(mixM(pr.pose.bd, [-0.5, 0.05, -1.0], cal), [-1.5, 0.3, -0.9], fen(T, e.recule - 0.2, e.recule + 0.1, e.recule + 0.9, e.recule + 1.2)) }, 0.3); }
  else pr.pose.tete = [0.5 * Math.sin(Math.floor(T * 1.4) * 2.1) * (1 - rou), -0.36 - 0.1 * rou, 0.2 * Math.sin(Math.floor(T * 1.4) * 1.3)];
  const en = enzo(c, pr.p, ry, pr.pose, p === "s11p1" ? F(T < e.pose + 0.25 ? "haut" : "normal", T < e.pose + 0.25 ? "haut" : "triste", pe ? "o" : "pince") : F(rou > 0.4 ? "grand" : "plisse", rou > 0.4 ? "haut" : "plat", pe ? "o" : "pince", [0, 0], rou > 0.4 ? ["joues"] : []), { etat: { enLair: true, touche: ["geant"] }, posture: "assis", plus: p === "s11p1" ? (L, s0, T0) => {
    if (T0 < e.pose - 0.02) return;
    dessus("degrade", { s: CANARD, g: 12, calme: 0.2, v: (_M, v) => ({ ...v, tasse: 0.8 * sursaut(T0, e.pose, 16, 0.12), aileG: 0.7 * (1 - k01(T0, e.pose, e.pose + 0.4)), aileD: 0.7 * (1 - k01(T0, e.pose, e.pose + 0.4)), bat: Math.sin(T0 * 34), gonfle: 0.4, paupiere: 0.32, colere: 0 }) })(L, s0, T0);
  } : undefined }, pe);
  // la tête part vers l'avant d'un coup, comme un pigeon : on décale le repère de la tête
  { const s0 = en.sq as SqP; s0.tete = tr(s0.tete, [0, 0.02 * coup, 0.24 * coup]); }
  A.push(en);
  if (p === "s10p1") {
    const pv = dit(d, T, 9, 0, 7), sh = k01(T, e.c("s10p1") + 0.05, e.c("s10p1") + 0.35), pr3 = k01(T, e.grue - 0.1, e.grue + 0.2);
    let po = respire(debout(T, 6), T, 6);
    po = { ...po, bg: mixM(po.bg, [-2.65, 0.32, -0.15 + 0.08 * Math.sin(T * 6)], sh), bd: mixM([0.2, 0.4, -1.3], [-1.3, 0.05, -0.9], pr3), tete: [0.05, -0.04, 0.08] };
    A.push(acteur("vendeur", VEND10, -0.08, 1, plante(VEND10, -0.08, 1, po), LE_VENDEUR, F("normal", "haut", pv ? "rire" : "sourire", [0, 0], ["noires"]), { ouv: pv }));
  } else {
    // d'autres géants, chacun avec SON petit humain
    for (const [dz, g, i] of [[-17, 1, 4], [-34, 3, 14]]) { const o = geant(c, dz, g); A.push(o.a); const w = perche(o.sq, o.a.ry, T, g), q = PASSANTS[i]; A.push(acteur(`perche${g}`, w.p, o.a.ry, 1, w.pose, q.style, F("normal", "plat", "ferme"), { figurant: true, etat: { enLair: true, touche: [`geant${g}`] }, posture: "assis" })); }
  }
  return A;
}

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const p = H.seg(d, T), c: Ctx = { d, T, e: E(d), p }, s = Number(p.slice(1, p.indexOf("p")));
  return s === 1 ? s1(c) : s === 2 ? s2(c) : s === 3 ? s3(c) : s === 4 ? s4(c) : s === 5 ? s5(c) : s === 6 ? s6(c) : s <= 8 ? s78(c) : s === 9 ? s9(c) : s1011(c);
}
