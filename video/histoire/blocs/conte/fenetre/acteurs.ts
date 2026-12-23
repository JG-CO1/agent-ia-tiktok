/**
 * « Règle n°22 » (fenetre) — qui est là, ce qu'il fait, ce qu'il ressent, plan par plan. Le regard part AVANT le geste. Nino raconte (voix off) : sa bouche ne
 * bouge qu'à la toute dernière question ; mamie parle à l'image (« J'voulais pas t'déranger, mon grand »). PUR.
 */
import { ASSISE, nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { acteur, F, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, alea, borne, fen, k01, lisse, mel, pt, sursaut, tr, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, bond, mixP, regarde, saisir, suit, trajet, plante } from "../physique/mouvement";
import { BAIES, FOND_TRACE, SOCLE, assiette } from "./decors";
import { ASSIS_CH, BOUL, CHAISE_N, E, ECH, LIT_CH, MAMIE_P, RENE, TABLE, dit, seg, type Donnees } from "./histoire";
import { doigts, loc, mv, pas, tient, type SqP } from "./outils";
import { texTel } from "./toile";

// ------------------------------------------------------------------ Apparences
export const NINO: Style = { peau: "#F0C09A", poil: "#4A2A18", coupe: "meche", tenue: "pyjama", haut: "#3F6FD0", bas: "#3F6FD0", pied: "#F2C23C", semelle: "#C8963A", c2: "#FFE48A", iris: "#5A8A3E" };
export const MAMIE_S: Style = { peau: "#F2CDB0", poil: "#ECE8E0", coupe: "chignon", tenue: "pull", haut: "#7E6CC0", bas: "#4E4A66", pied: "#B8607A", c2: "#F6EFE0", iris: "#4A7A9A", jupe: "#5E5886", acc: ["lunettes"], mhaut: "laine" };
const RENE_S: Style = { peau: "#EDBE9C", poil: "#E8E2D8", coupe: "couronne", tenue: "salopette", haut: "#C8B48A", bas: "#5A4A3E", pied: "#4A3222", c2: "#EFE6D2", iris: "#4A6A8A" };
const DAME_S: Style = { peau: "#C98A62", poil: "#5A4A4E", coupe: "carre", tenue: "robe", haut: "#C8574A", bas: "#C8574A", pied: "#6A3A34", c2: "#F6E2C0", iris: "#3A2416", acc: ["boucles"] };
const BOUL_S: Style = { peau: "#F2C6A4", poil: "#8A4E2A", coupe: "court", tenue: "tablier", haut: "#E8E0D0", bas: "#4A5468", pied: "#4A3222", c2: "#FFFFFF", iris: "#5A7A3E", acc: ["toque"], carrure: 1.08 };
const VOIS: Style[] = [
  { peau: "#E8B890", poil: "#3A2A22", coupe: "carre", tenue: "pull", haut: "#3E8E7E", bas: "#4A3E4A", pied: "#3A3040", c2: "#F4EBD6", c3: "#E8B54A" },
  { peau: "#7A4E34", poil: "#1A1412", coupe: "degrade", tenue: "pull", haut: "#D8893A", bas: "#3A3A44", pied: "#E8E4DA", c2: "#F4EBD6", c3: "#8A4A2A" },
  { peau: "#F2CBA8", poil: "#E0B45A", coupe: "couettes", tenue: "pyjama", haut: "#E8A6C0", bas: "#E8A6C0", pied: "#F4EFE2", c2: "#FFFFFF" },
  { peau: "#F0C8A8", poil: "#9A948C", coupe: "tonsure", tenue: "chemise", haut: "#6A7AA8", bas: "#4A4238", pied: "#4A3222", c2: "#F4EBD6", acc: ["lunettes"] },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "long", tenue: "manteau", haut: "#C89A3A", bas: "#4A3E3A", pied: "#5A3A2A", c2: "#F4EBD6", c3: "#4A7A9A", acc: ["echarpe"] },
  { peau: "#8E5E40", poil: "#1C1614", coupe: "boucles", tenue: "manteau", haut: "#5E7AC8", bas: "#3A3A44", pied: "#F2F0EA", c2: "#FFFFFF", c3: "#F2C23C", acc: ["bonnet"] },
  { peau: "#F4D0B4", poil: "#7A4322", coupe: "court", tenue: "manteau", haut: "#5E8A78", bas: "#5A5048", pied: "#4A3222", c2: "#F4EBD6", c3: "#D8493A", acc: ["echarpe"] },
];

// ------------------------------------------------------------------ Aides
type Haut = Partial<Pose>;
/** Contacts voulus (bras autour des épaules, assis côte à côte). */
const PROCHES = ["nino", "mamie", "rene", "dame", "boul"];
/** Posture pour le détecteur : cuisses à l'horizontale = assis. */
const postureDe = (p: Pose): ActeurM["posture"] => ((p.jg?.[0] ?? 0) < -0.95 && (p.jd?.[0] ?? 0) < -0.95 ? "assis" : undefined);
const cil = (T: number, g: number) => (T * 0.34 + g * 0.37) % 1 < 0.035;
const vis = (T: number, g: number, f: Face): Face => (cil(T, g) && f.yeux !== "ferme" && f.yeux !== "joie" ? { ...f, yeux: "ferme" } : f);
/** Téléphone dans la main droite, écran vers le visage. */
const telephone = (L: ListeO, sq: SqP): void => { const M = tr(paume(sq, "d", [0.02, -0.08, 0.12]), [0, 0, 0], [-0.55, 0, 0]); bx(L, [0, 0, 0], [0.34, 0.62, 0.05], "#23262E", "lisse", undefined, M, undefined, false); bx(L, [0, 0, -0.03], [0.29, 0.55, 0.012], "#BFE4FF", "lum", undefined, M, 0.6, false); pq(L, [0, 0, 0.03], [0.29, 0.55], texTel(), { M, brut: 1.2 }); };
type OptN = { ouv?: number; pliG?: number; pliD?: number; tel?: boolean; bottes?: boolean; neige?: number; etat?: ActeurM["etat"]; rx?: number; plus?: (L: ListeO, sq: SqP, T: number) => void };
const etoile = (L: ListeO, M: ReturnType<typeof tr>, p: V3, e: number, r = 0) => { for (const a of [0, PI / 4]) bx(L, p, [e, e, 0.016], "#FFE48A", "mat", [0, r, a], M, undefined, false); };
/** Nino, 12 ans : pyjama bleu à étoiles jaunes, bottes de pluie jaunes trop grandes dehors, chaussettes dedans. */
const nino = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptN = {}): ActeurM => {
  const st: Style = q.bottes ? NINO : { ...NINO, pied: "#E8E2D2", semelle: "#D8493A" };
  return acteur("nino", p, ry, ECH.nino, pose, st, { ...face, traits: ["joues", "taches", ...(face.traits ?? [])] as Face["traits"] }, {
    ouv: q.ouv, etat: q.etat, rx: q.rx, posture: postureDe(pose),
    plus: (L, sq, t0) => {
      doigts(L, sq.coudeG, 1, st.peau, q.pliG ?? 0.35); doigts(L, sq.coudeD, -1, st.peau, q.pliD ?? (q.tel ? 0.75 : 0.35));
      [[-0.3, 0.74], [0.31, 0.34], [-0.24, 0.3], [0.12, 0.12], [-0.38, 0.52], [0.36, 0.84]].forEach(([x, y], i) => { etoile(L, sq.torse, [x, y, 0.272], 0.105 + 0.02 * (i % 2)); etoile(L, sq.torse, [-x, y - 0.04, -0.272], 0.105); });
      for (const b of [sq.brasG, sq.brasD, sq.coudeG, sq.coudeD]) { etoile(L, b, [0.02, -0.08, 0.226], 0.09); etoile(L, b, [0.0, -0.1, -0.226], 0.09); } for (const j of [sq.jambeG, sq.jambeD]) { etoile(L, j, [0.06, -0.16, 0.226], 0.1); etoile(L, j, [-0.09, -0.36, 0.226], 0.08); }
      if (q.bottes) for (const [M, g] of [[sq.piedG, sq.genouG], [sq.piedD, sq.genouD]] as const) { bx(L, [0, -0.045, 0.1], [0.56, 0.21, 0.92], "#F6C534", "lisse", undefined, M, undefined, false); bx(L, [0, -0.115, 0.1], [0.6, 0.07, 0.98], "#C88A2A", "mat", undefined, M, undefined, false); bx(L, [0, -0.17, 0], [0.56, 0.42, 0.58], "#F6C534", "lisse", undefined, g, undefined, false); bx(L, [0, 0.03, 0], [0.6, 0.07, 0.62], "#C88A2A", "lisse", undefined, g, undefined, false); }
      if (q.neige) { for (let i = 0; i < 7; i++) sp(L, [-0.42 + 0.14 * i, 1.03 + 0.02 * alea(i), (alea(i * 3) - 0.5) * 0.4], [0.2, 0.12 * q.neige, 0.2], "#F4F8FF", "neige", undefined, sq.torse); for (let i = 0; i < 6; i++) sp(L, [-0.32 + 0.13 * i, 0.86 + 0.03 * alea(i * 7), (alea(i * 5) - 0.6) * 0.5], [0.2, 0.09 * q.neige, 0.2], "#F4F8FF", "neige", undefined, sq.tete); }
      if (q.tel) telephone(L, sq);
      q.plus?.(L, sq, t0);
    },
  });
};
type OptM = { ouv?: number; pliG?: number; pliD?: number; etat?: ActeurM["etat"]; plus?: (L: ListeO, sq: SqP, T: number) => void };
const mamie = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptM = {}): ActeurM => acteur("mamie", p, ry, ECH.mamie, pose, MAMIE_S, { ...face, traits: ["rides", "joues", ...(face.traits ?? [])] as Face["traits"] }, {
  ouv: q.ouv, etat: q.etat, posture: postureDe(pose),
  plus: (L, sq, t0) => {
    doigts(L, sq.coudeG, 1, MAMIE_S.peau, q.pliG ?? 0.35); doigts(L, sq.coudeD, -1, MAMIE_S.peau, q.pliD ?? 0.35);
    for (const s of [-1, 1]) bx(L, [s * 0.13, 0.5, 0.272], [0.06, 0.98, 0.03], nuance(MAMIE_S.haut, 1.25), "laine", undefined, sq.torse, undefined, false); for (let i = 0; i < 4; i++) sp(L, [0.13, 0.84 - i * 0.22, 0.3], [0.07, 0.07, 0.03], "#F2D27A", "lisse", undefined, sq.torse); // gilet boutonné
    for (let i = 0; i < 7; i++) sp(L, [-0.18 + 0.06 * i, 0.93 - 0.05 * Math.sin((i / 6) * PI), 0.275], [0.055, 0.055, 0.05], "#FFFDF4", "lisse", undefined, sq.torse); // collier
    q.plus?.(L, sq, t0);
  },
});
const autre = (id: string, st: Style, ech: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}, tenu?: (L: ListeO, sq: SqP, T: number) => void): ActeurM => acteur(id, p, ry, ech, pose, st, face, { posture: postureDe(pose), ...o, plus: (L, sq, t0) => { doigts(L, sq.coudeG, 1, st.peau, 0.35); doigts(L, sq.coudeD, -1, st.peau, 0.35); tenu?.(L, sq, t0); } });
const RI = (t: string[]) => t as Face["traits"];
/** Part de bûche au chocolat (tranche roulée). */
export function tranche(L: ListeO, p: V3, M: ReturnType<typeof tr> | null = null): void { cy(L, [p[0], p[1] + 0.1, p[2]], [0.34, 0.2, 0.34], "#7A4526", "mat", undefined, M, undefined, false); cy(L, [p[0], p[1] + 0.205, p[2]], [0.27, 0.02, 0.27], "#F4E2B8", "mat", undefined, M, undefined, false); cy(L, [p[0], p[1] + 0.21, p[2]], [0.15, 0.025, 0.15], "#7A4526", "mat", undefined, M, undefined, false); sp(L, [p[0] + 0.05, p[1] + 0.24, p[2] + 0.03], [0.08, 0.08, 0.08], "#D8493A", "lisse", undefined, M); }

// ------------------------------------------------------------------ Nino assis au bord du lit, le téléphone à la main
const H_LIT = LIT_CH[1] + 0.07;
function auLit(d: Donnees, T: number, tourne: number, face: Face, tel = true, ouv = 0, saut = 0): ActeurM {
  const p: V3 = [ASSIS_CH[0], 0, 1.5], ry = 0.12, base = assisSur(T, H_LIT, ECH.nino, 0.4), main = loc(p, ry, ECH.nino, [-0.12, 1.98 + 0.05 * saut, 0.62]), g = loc(p, ry, ECH.nino, [0.62, 1.32, 0.12]);
  const tete: [number, number, number] = [1.12 * tourne, mel(0.2, -0.24, tourne) - 0.12 * saut, 0.05 * tourne];
  const pose = saisir(p, ry, ECH.nino, { ...base, torse: 0.05 - 0.08 * saut, tete }, { d: tel ? main : undefined, g }, 1);
  return nino(T, [p[0], 0.03 * saut, p[2]], ry + 0.25 * tourne, pose, face, { tel, ouv, pliG: 0.1 });
}
/** Trajets. */
const J = {
  suit: (d: Donnees) => trajet([[-1.7, -6.5], [-1.35, -1.2], [-1.05, 3.9]], E(d).c.suit - 0.5, 4.2, { ryFin: 0.12, arrivee: E(d).ouais - 0.12 }),
  maisons: (d: Donnees) => trajet([[-2.7, -37], [-3.0, -28], [-3.0, -20]], E(d).c.maisons - 0.3, 4.6),
  courant: (d: Donnees) => trajet([[5.5, 5.15], [3.7, 5.12], [CHAISE_N[0] + 0.1, CHAISE_N[2] + 0.98]], E(d).c.courant + 0.19, 4, { ryFin: -PI / 2 - 0.2, arrivee: E(d).assis - 0.4 }),
};
/** Assis en face de mamie, sur la chaise au coussin orange. */
const N_ASSIS: V3 = [CHAISE_N[0] - 0.02, 0, CHAISE_N[2]], H_CH = 0.62;
const attable = (T: number, haut: Haut = {}): Pose => ({ ...assisSur(T, H_CH, ECH.nino, 1.2), ...haut });
/** Bras posés sur la nappe. */
const surTable = (p: V3, ry: number, ech: number, pose: Pose, a = 0.36, z = 0.62, o: { g?: V3; d?: V3 } = {}, k = 1): Pose => saisir(p, ry, ech, pose, { g: o.g ?? [loc(p, ry, ech, [a, 0, z])[0], TABLE[1] + 0.12 * ech, loc(p, ry, ech, [a, 0, z])[2]], d: o.d ?? [loc(p, ry, ech, [-a, 0, z])[0], TABLE[1] + 0.12 * ech, loc(p, ry, ech, [-a, 0, z])[2]] }, k);
const M_RY = PI / 2, M_H = ASSISE(0.94), MP: V3 = [MAMIE_P[0] + 0.0, 0, MAMIE_P[2]];
/** Mamie attablée, seule ou non. `tete` : lacet, tangage. */
const mamieTable = (T: number, tete: [number, number, number], face: Face, o: { g?: V3; d?: V3; k?: number; torse?: number; ry?: number } & OptM = {}): ActeurM => {
  const ry = M_RY + (o.ry ?? 0), base = { ...assisSur(T, M_H, ECH.mamie, 0.7), tete, torse: 0.05 + (o.torse ?? 0) + 0.015 * Math.sin(T * 1.6) };
  return mamie(T, MP, ry, surTable(MP, ry, ECH.mamie, base, 0.3, 0.6, { g: o.g, d: o.d }, o.k ?? 1), face, { pliG: 0.25, pliD: 0.25, ...o });
};

// ------------------------------------------------------------------ Plan par plan
export function gens(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = seg(d, T);
  switch (s) {
    case "oeil": { const k = k01(T, e.tourne, e.tourne + 0.42), sau = Math.max(0, sursaut(T, e.tourne + 0.36, 10, 0.16)); return [auLit(d, T, k, F("grand", k > 0.4 ? "haut" : "inquiet", k > 0.6 ? "o" : "pince", [k > 0.4 ? 0.9 : mel(0, 0.95, k01(T, 0.05, 0.3)), k > 0.4 ? -0.5 : -0.2]), true, 0, sau)]; }
    case "pupille": return [auLit(d, T, 1, F("grand", "haut", "o", [0.8, -0.6]), true)];
    case "mamie": { // il s'ennuie, menton dans les mains, la fenêtre juste derrière lui ; elle lui tend une assiette
      const p: V3 = [0.42, 0, 1.36], souf = fen(T, e.rate + 0.25, e.rate + 0.6, e.rate + 0.9, e.rate + 1.4), bal = Math.sin(T * 1.3), y = TABLE[1] + 0.05;
      const base = { ...assisSur(T, 0.62, ECH.nino, 0.4), torse: 0.2 - 0.05 * souf, tete: [0.05 * bal, 0.06 - 0.1 * souf, 0.1 + 0.03 * bal] as [number, number, number] };
      const po = saisir(p, 0, ECH.nino, base, { g: [p[0] + 0.21, y + 0.36, p[2] + 0.5], d: [p[0] - 0.21, y + 0.36, p[2] + 0.5] }, 1);
      const mp: V3 = [-0.92, 0, 1.2], mry = 0.75, vT = regarde(mp, mry, ECH.mamie, [p[0], 1.75, p[2] + 0.3], 0.7), k = fen(T, e.tend, e.tend + 0.4, e.rate + 0.45, e.rate + 1.0), bas = k01(T, e.rate + 0.4, e.rate + 1.0);
      const hp = mv(loc(mp, mry, ECH.mamie, [0.2, 1.36, 0.6]), loc(mp, mry, ECH.mamie, [0.3, 1.5, 0.72]), k), pm = saisir(mp, mry, ECH.mamie, tient(T, mp, mry, ECH.mamie, { tete: [vT[0] * (1 - 0.6 * bas), mel(0.04, 0.26, bas), 0.03] }, 0.5), { g: hp, d: [hp[0] - 0.44 * Math.cos(mry), hp[1], hp[2] + 0.44 * Math.sin(mry)] }, 1);
      return [
        nino(T, p, 0, po, souf > 0.4 ? F("plisse", "triste", "o", [0, 0.2]) : F("bas", "triste", "triste", [0.05, 0.4]), { pliG: 0.85, pliD: 0.85 }),
        mamie(T, mp, mry, pm, vis(T, 2, bas > 0.5 ? F("bas", "triste", "ferme", [0.1, 0.3]) : F("normal", "doux", "sourire", [0.4, 0.1])), { pliG: 0.2, pliD: 0.2, plus: (L) => assiette(L, [hp[0] - 0.22 * Math.cos(mry) + 0.1, hp[1] + 0.02, hp[2] + 0.22 * Math.sin(mry) + 0.12], "#F6F3EA") }),
      ];
    }
    case "tel": {
      const p: V3 = [0.25, 0, 2.35], r = Math.sin(T * 1.5) * 0.02, so = fen(T, e.c.tel + 0.7, e.c.tel + 1.0, e.c.tel + 1.3, e.c.tel + 1.8), pose: Pose = { y: 0.215 - 0.95, torse: -0.12 + r, tete: [0.06, 0.24 - 0.35 * so, 0.1], jg: [-2.02, 0.12, 1.32], jd: [-2.02, 0.12, 1.32], pg: 0, pd: 0, bg: [-0.5, 0.2, -1.2], bd: [-0.8, 0.05, -1.4] };
      const m = loc(p, 0.2, ECH.nino, [-0.02, 0.98 + 0.03 * Math.sin(T * 5), 0.74]);
      return [nino(T, p, 0.2, saisir(p, 0.2, ECH.nino, pose, { d: m, g: loc(p, 0.2, ECH.nino, [0.36, 0.9, 0.55]) }), vis(T, 0, so > 0.4 ? F("plisse", "triste", "o", [0, -0.2]) : F("bas", "plat", "pince", [0, 0.5])), { tel: true })];
    }
    case "leve": { const y = k01(T, e.yeux, e.yeux + 0.12), k = k01(T, e.yeux + 0.22, e.yeux + 0.75); return [auLit(d, T, 0.8 * k, y < 0.5 ? F("bas", "plat", "ferme", [0, 0.6]) : F("grand", k > 0.3 ? "haut" : "inquiet", k > 0.5 ? "o" : "ferme", [0.9 * k01(T, e.yeux + 0.1, e.yeux + 0.25), -0.4]))]; }
    case "elle": return [auLit(d, T, 1, F("grand", "haut", "o", [0.7, -0.6]), true)];
    case "chut": { const nous = k01(T, e.repart + 0.75, e.repart + 1.05); return [auLit(d, T, 1 - 0.95 * nous, nous > 0.5 ? F("grand", "haut", "sourire", [0.1, 0]) : F("grand", "haut", "o", [0.7, -0.6]), true)]; }
    case "volets": {
      const [c0, c1, c2, c3] = e.clacs, R: ActeurM[] = [], B = (i: number): V3 => [BAIES[i].x, BAIES[i].y - 1.05, -0.95], tire = (i: number, t: number, st: Style, ech: number, f: Face): void => { const p = B(i), k = k01(T, t - 0.62, t - 0.08), o: V3 = [p[0] - 0.75 * (1 - k) - 0.12, BAIES[i].y - 0.15, 0.05 - 0.4 * k], po = saisir(p, 0, ech, tient(T, p, 0, ech, { tete: [0, 0.05, 0] }, i), { g: [2 * p[0] - o[0], o[1], o[2]], d: o }, 1); R.push(autre(`v${i}`, st, ech, p, 0, po, f, { figurant: true, etat: { enLair: true } })); };
      if (T < c0 + 0.05) tire(0, c0, VOIS[0], 0.8, F("normal", "inquiet", "pince", [0.2, 0.2]));
      if (T < c1 + 0.05) { tire(1, c1, VOIS[1], 0.84, F("grand", "inquiet", "o", [0, 0.3])); }
      if (T < c2 + 0.05) tire(2, c2, VOIS[3], 0.82, F("plisse", "colere", "pince", [0, 0.1]));
      if (T < c3 + 0.05) { const p: V3 = [B(3)[0] - 0.1, B(3)[1] + 0.12, -0.75], k = k01(T, c3 - 0.8, c3 - 0.45); R.push(autre("petite", VOIS[2], 0.66, [p[0] + 1.5 * k, p[1], p[2] - 0.5 * k], -0.1, tient(T, p, 0, 0.66, { tete: [0.1, -0.2, 0], bg: [-1.5, 0.1, -0.9], bd: [-1.5, 0.1, -0.9] }, 3), F("grand", "haut", k > 0.2 ? "o" : "sourire", [0, -0.6]), { figurant: true, etat: { enLair: true } })); if (k > 0.5) tire(3, c3, VOIS[1], 0.84, F("grand", "inquiet", "pince", [0, 0.2])); }
      return R;
    }
    case "verre": { // elle a l'habitude : elle rattrape le verre d'un doigt, sans le regarder
      const k = k01(T, e.vibre + 0.35, e.vibre + 0.75), v = [0, 1, 2].map((i) => glisseVerre(d, T)[i]) as V3;
      return [mamieTable(T, [mel(-0.1, 0.02, k), mel(0.12, -0.02, k01(T, e.vibre + 0.05, e.vibre + 0.35)) + 0.012 * Math.sin(T * 50) * tremble(d, T), 0], F("grand", "inquiet", k > 0.6 ? "pince" : "o", [mel(0.5, -0.1, k), mel(0.5, -0.4, k)]), { ry: -0.4, g: mv([-0.34, TABLE[1] + 0.17, 2.35], [v[0] - 0.32, v[1] + 0.18, v[2] - 0.02], k), pliG: mel(0.25, 0.1, k) })];
    }
    case "traces": {
      const a = k01(T, e.assied, e.assied + 0.35), debt: V3 = [0.1, FOND_TRACE, 1.9], b = bond(T, e.assied - 0.05, 0.12), ry = 0.1, ech = ECH.nino, bain = k01(T, e.bain, e.bain + 0.3), regB = fen(T, e.c.traces + 0.3, e.c.traces + 0.6, e.assied - 0.2, e.assied);
      const deb = tient(T, debt, ry, ech, { tete: [0.3 * Math.sin((T - e.c.traces) * 2.4) * regB, 0.45 * regB, 0], bg: [-0.3, 0.75, -0.5], bd: [-0.3, 0.75, -0.5] }, 0.2), ass: Pose = { y: 0.215 - 0.95, torse: -0.3, tete: [0.1, 0.1, 0.06], jg: [-1.62, 0.1, 0.12], jd: [-1.62, 0.1, 0.12], bg: [-0.5, 1.15, -0.6], bd: [mel(-0.5, -2.5, bain), mel(1.15, -0.25, bain), mel(-0.6, -1.4 + 0.35 * Math.sin(T * 14), bain)] };
      const p: V3 = [debt[0], debt[1] + b.y * (a < 1 ? 1 : 0), debt[2] - 0.25 * a];
      return [nino(T, p, ry, mixP(deb, ass, a), a > 0.6 ? F("joie", "haut", "sourire", [0, 0]) : F("grand", "haut", regB > 0.5 ? "o" : "sourire", [0, regB > 0.5 ? 0.6 : 0]), { bottes: true, etat: { enLair: a > 0.02 }, plus: (L, sq) => { if (bain > 0.05) { const M = tr(paume(sq, "d", [0, -0.05, 0.05]), [0, 0, 0], [0.4, 0, 0]); cy(L, [0, 0.2, 0], [0.07, 0.8, 0.07], "#C8843A", "bois", undefined, M, undefined, false); bx(L, [0, 0.66, 0.06], [0.2, 0.36, 0.12], "#C8843A", "bois", undefined, M, undefined, false); bx(L, [0, 0.66, 0.15], [0.17, 0.32, 0.08], "#F4EBD6", "laine", undefined, M, undefined, false); } } })];
    }
    case "place": { // trois passants, pas un regard
      const R: ActeurM[] = [], pr = (i: number, x0: number, x1: number, z: number, st: Style, ech: number, tel: boolean, dt = 0) => { const m = suit(trajet([[x0, z], [x1, z + 0.1]], e.c.place - 1 + dt, 1.9), T, ech, undefined, { g: i }), sur = k01(T, e.paquet + 0.14 + 0.1 * i, e.paquet + 0.32 + 0.1 * i), po0 = tel ? saisir(m.p, m.ry, ech, { ...m.pose, tete: [0, 0.4, 0] }, { d: loc(m.p, m.ry, ech, [-0.1, 1.6, 0.55]) }) : { ...m.pose, tete: [i % 2 ? -0.5 : 0.35, 0.05, 0] as [number, number, number] }, tv = regarde(m.p, m.ry, ech, [4.49, 0.6, -4.5], 1), po: Pose = { ...po0, tete: [mel(po0.tete?.[0] ?? 0, tv[0], sur), mel(po0.tete?.[1] ?? 0, tv[1], sur), 0] }; R.push(autre(`pas${i}`, st, ech, m.p, m.ry, po, sur > 0.4 ? F("grand", "haut", "o", [0.2, 0]) : tel ? F("bas", "plat", "ferme") : vis(T, i, F("normal", "plat", "ferme", [0.2, 0.1])), { figurant: true }, tel ? telephone : undefined)); };
      pr(0, -5.2, 6, 3.4, VOIS[4], 0.97, true); pr(1, 5.4, -6, 1.6, VOIS[6], 1.02, false, 0.1); pr(2, -7.6, 5, 0.1, VOIS[5], 0.72, true, 0.2);
      // les occupés : un qui déblaie, une enfant et son bonhomme de neige, deux qui bavardent ; la neige tombe de sa manche : chacun sursaute, un petit décalage après l'autre
      const CH: V3 = [4.49, 0.6, -4.5], elle: V3 = [0.6, 10.5, -5], peur = (g: number): number => k01(T, e.paquet + g, e.paquet + g + 0.16), vu = (p: V3, ry: number, ech: number, g: number, libre: [number, number, number], leve = 0): [number, number, number] => { const a = peur(g), b = k01(T, e.paquet + g + 0.36, e.paquet + g + 0.62) * leve, c = regarde(p, ry, ech, CH, 1), h = regarde(p, ry, ech, elle, 1); return [mel(libre[0], mel(c[0], h[0], b), a), mel(libre[1], mel(c[1], h[1], b), a), 0]; };
      const etonne = (g: number, f: Face): Face => (peur(g) > 0.35 ? F("grand", "haut", "o", [0.3, -0.2], f.traits) : f);
      { // la pelle : un coup toutes les 1,1 s, puis un pas de recul, la pelle contre lui
        const a = peur(0.03), u = ((T - e.c.place + 0.35) / 1.1) % 1, pousse = u < 0.55 ? lisse(u / 0.55) : 1 - lisse((u - 0.55) / 0.45), m = pas(T, [4.35, 0, -1.55], [4.15, 0, -0.75], 0.5, 0.9, e.paquet + 0.05, e.paquet + 0.5, 0.98, { torse: mel(0.16 + 0.16 * pousse, -0.1, a), tete: [0, 0, 0] }, 4), at = (q: V3): V3 => loc(m.p, m.ry, 0.98, q);
        const H1 = at([mel(-0.24, -0.3, a), mel(1.5 - 0.12 * pousse, 1.75, a), mel(0.42 + 0.12 * pousse, 0.4, a)]), H2 = at([mel(0.2, 0.26, a), mel(1.02 - 0.1 * pousse, 1.3, a), mel(0.72 + 0.2 * pousse, 0.44, a)]), po = saisir(m.p, m.ry, 0.98, { ...m.pose, tete: vu(m.p, m.ry, 0.98, 0.03, [0.05, 0.34, 0], 1) }, { d: H1, g: H2 }, 1);
        const bout: V3 = [H2[0] + (H2[0] - H1[0]) * 1.35, Math.max(0.14, H2[1] + (H2[1] - H1[1]) * 1.35), H2[2] + (H2[2] - H1[2]) * 1.35];
        R.push(autre("pelle", { ...VOIS[3], tenue: "manteau", haut: "#8A4A3E", c3: "#E8B54A", acc: ["lunettes", "echarpe"] }, 0.98, m.p, m.ry, po, etonne(0.03, vis(T, 6, F("normal", "plat", "pince", [0, 0.4]))), { figurant: true }, (L) => { tube(L, H1, bout, 0.07, "#8A5E38", "bois"); bx(L, bout, [0.5, 0.06, 0.46], "#C2483C", "lisse", [0.25, m.ry, 0], null, undefined, false); }));
      }
      { // l'enfant tapote son bonhomme, puis saute en l'air
        const p: V3 = [2.68, 0, -1.72], b = bond(T, e.paquet + 0.16, 0.3), ry = mel(-1.05, -0.5, peur(0.12)), q: V3 = [p[0], b.y, p[2]], tape = Math.sin(T * 9), a = peur(0.1);
        const haut: Haut = { torse: mel(0.12, -0.12, a), tete: vu(p, ry, 0.66, 0.1, [0, 0.12, 0], 1), bg: [mel(-1.25 + 0.16 * tape, -2.6, a), 0.1, mel(-0.5, -0.25, a)], bd: [mel(-1.25 - 0.16 * tape, -2.5, a), -0.1, mel(-0.5, -0.25, a)] };
        R.push(autre("bonnet", { ...VOIS[2], tenue: "manteau", haut: "#E0607A", bas: "#5A4A6E", pied: "#F4EFE2", c3: "#F4E2A8", acc: ["echarpe"] }, 0.66, q, ry, b.enLair ? { ...tient(T, q, ry, 0.66, haut, 2) } : plante(q, ry, 0.66, { ...tient(T, q, ry, 0.66, haut, 2), y: -0.015 - b.plie }), etonne(0.1, F("joie", "doux", "sourire", [0, 0])), { figurant: true, etat: { enLair: b.enLair } }));
      }
      ([[0, -3.95, 1, 1, 0.98, 0.2, VOIS[0], "#4E7AA8"], [1, -2.75, -1, 0, 0.95, 0.31, VOIS[1], "#D8893A"]] as Array<[number, number, 1 | -1, number, number, number, Style, string]>).forEach(([i, x, c, leve, ech, g, st, haut]) => { // deux qui bavardent, une tasse chaude à la main
        const p: V3 = [x, 0, -1.75 + 0.1 * i], ry = c * mel(1.05, 0.72, peur(g)), dit = Math.sin(T * 5.2 + i * 3) * (Math.sin(T * 1.7 + i * PI) > 0 ? 1 : 0.2), a = peur(g), boit = fen(T, e.c.place + 0.5 + 1.0 * i, e.c.place + 0.8 + 1.0 * i, e.c.place + 1.1 + 1.0 * i, e.c.place + 1.4 + 1.0 * i) * (1 - a);
        const po = saisir(p, ry, ech, tient(T, p, ry, ech, { torse: -0.12 * a, tete: vu(p, ry, ech, g, [0.05 * dit, 0.05 + 0.06 * dit - 0.1 * boit, 0.05 * dit], leve), bg: [mel(-0.5 - 0.25 * dit, i ? -2.35 : -1.2, a), 0.15, mel(-0.9, -0.5, a)] }, i, 0.4), { d: loc(p, ry, ech, [-0.24, mel(1.42, 1.98, boit), mel(0.6, 0.5, boit)]) }, 1);
        R.push(autre(`cause${i}`, { ...st, tenue: "manteau", haut, acc: i ? ["bonnet"] : ["echarpe"] }, ech, p, ry, po, etonne(g, vis(T, 9 + i, F("normal", "doux", dit > 0.2 ? "rire" : "sourire", [0, 0]))), { figurant: true }, (L, sq) => { cy(L, [0, -0.04, 0.12], [0.2, 0.22, 0.2], i ? "#F2E6CE" : "#D8493A", "lisse", undefined, paume(sq, "d"), undefined, false); }));
      });
      return R;
    }
    case "suit": {
      const m = suit(J.suit(d), T, ECH.nino, undefined, { amp: 1.15, haut: { bg: [-0.4, 0.6, -0.9], bd: [-0.4, 0.6, -0.9] } }), q = k01(T, e.ouais - 0.05, e.ouais + 0.15), h = k01(T, e.ouais, e.ouais + 0.22);
      const pose = m.enMarche ? { ...m.pose, tete: [0.25, -0.2, 0] as [number, number, number] } : tient(T, m.p, m.ry, ECH.nino, { tete: [0.12, -0.02 - 0.05 * h, 0.12 * h], bg: [mel(-0.4, -0.7, h), mel(0.6, 0.62, h), mel(-0.9, -1.3, h)], bd: [mel(-0.4, -0.7, h), mel(0.6, 0.62, h), mel(-0.9, -1.3, h)], y: 0.01 * h }, 0, 0.7);
      return [nino(T, m.p, m.ry, pose, q > 0.4 ? F("normal", "haut", "pince", [0.05, 0]) : F("grand", "haut", "sourire", [0.6, -0.5]), { bottes: true, neige: 0.7 })];
    }
    case "maisons": { const m = suit(J.maisons(d), T, ECH.nino, undefined, { amp: 1.1 }); return [nino(T, m.p, m.ry, { ...m.pose, tete: [0.35, -0.4, 0] }, F("grand", "haut", "sourire", [0.5, -0.5]), { bottes: true, neige: 0.7 })]; }
    case "rene": { const p: V3 = [-2.0, 0, RENE.z + 4.4], ry = -1.2; return [nino(T, p, ry, tient(T, p, ry, ECH.nino, { tete: [0.35, -0.4, 0] }, 0.3), F("grand", "haut", "o", [0.2, -0.5]), { bottes: true, neige: 0.8 })]; }
    case "boulanger": { const p: V3 = [-1.3, 0, BOUL.z + 4.6], ry = -1.15; return [nino(T, p, ry, tient(T, p, ry, ECH.nino, { tete: [0.4, -0.4, 0], bg: [-0.4, 0.4, -1.3], bd: [-0.4, 0.4, -1.3] }, 0.9), F("grand", "haut", "sourire", [0.4, -0.5]), { bottes: true, neige: 0.9 })]; }
    case "lampe": {
      const p: V3 = [0, 0, -0.12], k = k01(T, e.or + 0.02, e.or + 0.5), h = k01(T, e.or + 0.25, e.or + 0.85), base = { ...assisSur(T, ASSISE(0.98), ECH.rene, 0.2), torse: mel(0.2, 0.02, h), tete: [mel(0.05, -0.12, h), mel(0.46, -0.3, h), mel(0.06, 0, h)] as [number, number, number] };
      const po = saisir(p, 0, ECH.rene, base, { g: [-0.0 + 0.5, 1.28, 0.62], d: [-0.46, 1.28, 0.6] }, 1);
      return [autre("rene", RENE_S, ECH.rene, p, 0, po, k < 0.3 ? F("bas", "triste", "ferme", [0, 0.4], RI(["rides", "moustache"])) : h < 0.6 ? F("grand", "haut", "o", [0, -0.5], RI(["rides", "moustache"])) : F("normal", "doux", "sourire", [0, -0.5], RI(["rides", "moustache", "joues"])))];
    }
    case "capte": {
      const p: V3 = [-3.3, 0, 9.2], ry = -0.15, k = k01(T, e.c.capte + 0.45, e.c.capte + 0.85), t0 = regarde(p, ry, ECH.nino, [-8.4, 1.9, 6.4], 1);
      return [nino(T, p, ry, tient(T, p, ry, ECH.nino, { tete: [mel(Math.max(t0[0], -0.8), 0.3, k), mel(-0.05, 0.02, k), 0], bg: [-0.5, 0.15, -1.4], bd: [-0.5, 0.15, -1.4] }, 0.3, 0.25), k > 0.5 ? F("grand", "inquiet", "o", [0.15, 0]) : F("grand", "doux", "ferme", [-0.5, -0.1]), { bottes: true, neige: 1 })];
    }
    case "chez": {
      const p: V3 = [2.5, 0, 25.6], k = k01(T, e.sauf + 0.12, e.sauf + 0.75), ry = 0.2 + 0.2 * k, po = tient(T, p, ry, ECH.nino, { tete: [mel(0.0, 0.3, k), mel(0.05, -0.36, k), 0], bg: [-0.2, 0.18, -0.35], bd: [-0.2, 0.18, -0.35] }, 0.4, 0.15);
      return [nino(T, p, ry, po, k < 0.25 ? F("normal", "inquiet", "pince", [-0.6 * k01(T, e.sauf, e.sauf + 0.12), 0]) : F("grand", "triste", "o", [0.5, -0.5]), { bottes: true, neige: 1 })];
    }
    case "dehors": case "assiettes": {
      const R: ActeurM[] = [], a = s === "dehors" ? k01(T, e.nez - 1.5, e.nez) : 1, vu = k01(T, e.c.dehors + 1.75, e.c.dehors + 2.1), p: V3 = [mel(1.5, 0.12, a), 0.5, mel(-1.15, -0.62, a)];
      const po = saisir(p, 0, ECH.nino, tient(T, p, 0, ECH.nino, { torse: 0.02, tete: [mel(-0.5, -0.12, a), 0.08, 0] }, 0.3), { g: [p[0] + 0.52, 2.2, -0.24], d: [p[0] - 0.52, 2.2, -0.24] }, a);
      if (s === "dehors" ? a > 0.02 : true) R.push(nino(T, p, 0, po, s === "assiettes" || vu > 0.5 ? F("grand", "triste", "ferme", [-0.4, 0.3], [], 1) : F("grand", "haut", "ferme", [-0.3, 0.1]), { pliG: 0.02, pliD: 0.02, neige: 1, etat: { touche: PROCHES, enLair: a < 1 } }));
      if (s === "dehors") { const so = fen(T, e.c.dehors + 0.9, e.c.dehors + 1.3, e.c.dehors + 1.9, e.c.dehors + 2.4); R.push(mamieTable(T, [-0.52, 0.16 + 0.16 * so, 0.04], vis(T, 3, F("normal", "triste", "ferme", [0.4, 0.2])), { ry: -0.42, torse: 0.03 + 0.05 * so })); }
      else { const k = fen(T, e.c.assiettes + 0.25, e.c.assiettes + 0.7, e.c.assiettes + 1.3, e.c.assiettes + 1.7), q: V3 = [TABLE[0] + 0.3, TABLE[1] + 0.16, TABLE[2] - 0.1]; R.push(mamieTable(T, [-0.72, 0.1 + 0.06 * k, 0.06], F("normal", "triste", "doux", [-0.35, 0.45]), { torse: 0.22 * k, g: mv([-0.3, TABLE[1] + 0.12, 2.3], [q[0] - 0.3, q[1] + 0.02, q[2] - 0.1], k) })); }
      return R;
    }
    case "seule": {
      const k = k01(T, e.voit + 0.35, e.voit + 1.1), so = fen(T, e.voit - 0.6, e.voit - 0.2, e.voit + 0.4, e.voit + 0.9);
      return [mamieTable(T, [mel(0.62, 0.16, k), mel(0.12, 0.2, k) + 0.12 * so, -0.04], vis(T, 3, F(so > 0.6 ? "bas" : "grand", "triste", "triste", [mel(-0.2, 0.3, k), 0.2])), { ry: 0.22, torse: 0.04 + 0.05 * so })];
    }
    case "courant": {
      const m = suit(J.courant(d), T, ECH.nino, undefined, { amp: 1.2 }), a = k01(T, e.assis - 0.3, e.assis + 0.06), sur = Math.max(0, sursaut(T, e.ouvre + 0.12, 9, 0.18)), vN = regarde(MP, M_RY, ECH.mamie, [m.p[0], 1.7, m.p[2]], 1), oh = k01(T, e.ouvre + 0.1, e.ouvre + 0.35), R: ActeurM[] = [];
      if (a <= 0) R.push(nino(T, m.p, m.ry, { ...m.pose, tete: [0.55, -0.02, 0] }, F("grand", "inquiet", "o", [0.1, 0]), { neige: 1 }));
      else { const p0 = m.p, p = mv(p0, N_ASSIS, a), ry = mel(-PI / 2 - 0.2, -PI / 2, a), po = mixP(tient(T, p0, m.ry, ECH.nino), surTable(N_ASSIS, -PI / 2, ECH.nino, attable(T, { torse: 0.05 }), 0.3, 0.66), a), sf = k01(T, e.assis + 0.2, e.assis + 0.5); R.push(nino(T, [p[0], 0.16 * Math.sin(PI * a), p[2]], ry, { ...po, tete: [0.42 * a, 0.02, 0], torse: (po.torse ?? 0) + 0.05 * Math.sin(T * 9) * a }, sf > 0.5 ? F("normal", "triste", "doux", [0.1, 0]) : F("grand", "inquiet", "o", [0, 0]), { neige: 1, etat: { enLair: a < 1, touche: PROCHES } })); }
      R.push(mamieTable(T, [mel(0.0, mel(vN[0], -0.42, a), oh), mel(0.28, -0.02, oh) - 0.12 * sur, 0], oh < 0.5 ? F("bas", "triste", "ferme", [0, 0.4]) : a > 0.7 ? F("normal", "inquiet", "doux", [0, 0]) : F("grand", "haut", "o", [0.2, 0]), { torse: -0.1 * sur, d: mv([-0.62, TABLE[1] + 0.12, 2.86], loc(MP, M_RY, ECH.mamie, [-0.12, 1.42, 0.4]), oh * (1 - 0.8 * a)), pliD: 0.1 }));
      return R;
    }
    case "deranger": {
      const o = dit(d, T, 10, 9, 13), h = 0.05 * Math.sin((T - e.c.deranger) * 3.2), k = k01(T, e.c.deranger + 1.1, e.c.deranger + 1.7), mg = mv([-0.2, TABLE[1] + 0.13, 2.4], [0.36, TABLE[1] + 0.2, 2.44], k);
      return [
        mamieTable(T, [-0.32, 0.03 + h, 0.05], F("normal", "triste", k > 0.6 && !o ? "doux" : "sourire", [0.25, 0], [], 1), { ouv: o, torse: 0.1 + 0.07 * k, ry: -0.12, g: mg, pliG: 0.18 }),
        nino(T, N_ASSIS, -PI / 2, surTable(N_ASSIS, -PI / 2, ECH.nino, attable(T, { tete: [0.3, 0.06, 0], torse: 0.06 + 0.03 * Math.sin(T * 5) }), 0.3, 0.66, { d: [0.6, TABLE[1] + 0.1, 2.44] }), F("normal", "triste", "ferme", [0, 0]), { neige: 0.9, etat: { touche: PROCHES } }),
      ];
    }
    case "part": {
      const u = k01(T, e.c.part + 0.15, e.part + 0.55), re = k01(T, e.part + 0.75, e.part + 1.3), rir = k01(T, e.part + 0.5, e.part + 0.8), as: V3 = [TABLE[0] + 0.55, TABLE[1] + 0.05, TABLE[2]], g0: V3 = mv([-0.3, 1.62, 2.72], [as[0] - 0.42, as[1] + 0.32, as[2] + 0.1], u), g = mv(g0, [-0.3, TABLE[1] + 0.13, 2.35], re), servi = T > e.part + 0.62, bouche = fen(T, e.part + 1.5, e.part + 1.75, e.part + 2.0, e.part + 2.3);
      const sg = (q: V3): V3 => [q[0] + 0.42, q[1] - 0.3, q[2] - 0.02];
      return [
        mamieTable(T, [mel(-0.2, -0.5, re), 0.1 - 0.1 * re, 0.04], rir > 0.5 ? F("joie", "doux", "sourire", [0, 0], [], 1) : F("normal", "doux", "sourire", [0.2, 0.3], [], 1), { ry: -0.15, torse: 0.18 * u * (1 - re), g, pliG: 0.55, plus: (L) => { if (T < e.part + 1.2) { const q = sg(g); bx(L, [q[0] - 0.12, q[1] + 0.12, q[2]], [0.6, 0.03, 0.12], "#DCE4EC", "metal", [0, 0, 0.25], null, undefined, false); if (!servi) tranche(L, [q[0] + 0.08, q[1] + 0.06, q[2]]); } if (servi) tranche(L, [as[0], as[1] + 0.02, as[2]]); } }),
        nino(T, N_ASSIS, -PI / 2, surTable(N_ASSIS, -PI / 2, ECH.nino, attable(T, { tete: [0.55, 0.1 - 0.1 * rir, 0], torse: 0.05 }), 0.3, 0.6, { g: mv([0.86, TABLE[1] + 0.1, 2.8], [0.92, 1.72, 2.68], bouche) }), rir > 0.3 ? F(bouche > 0.5 ? "joie" : "normal", "doux", "sourire", [0, 0]) : F("bas", "haut", "o", [0, 0.4]), { etat: { touche: PROCHES }, neige: 0.4 }),
      ];
    }
    case "abonne": { // ceux qui mangeaient seuls : ensemble, au pied de la statue
      const z = 9.6, R: ActeurM[] = [], P = (id: string, st: Style, ech: number, x: number, dz: number, ry: number, f: Face, haut: Haut): void => { const p: V3 = [x, 0, z + dz]; R.push(autre(id, st, ech, p, ry, tient(T, p, ry, ech, haut, x), vis(T, x, f), { etat: { touche: PROCHES } })); };
      const lv = (g: number): number => mel(-0.5, -2.55, k01(T, e.c.abonne + 0.3 + 0.22 * g, e.c.abonne + 0.62 + 0.22 * g)) + 0.16 * Math.sin(T * 6 + g);
      P("rene", RENE_S, ECH.rene, -1.2, -1.25, 0.3, F("joie", "doux", "sourire", [0, 0], RI(["rides", "moustache"])), { bd: [lv(2), 0.2, -0.2], tete: [0.1, -0.08, 0] });
      P("dame", DAME_S, ECH.dame, 1.42, -1.0, -0.3, F("joie", "doux", "sourire", [0, 0], RI(["cils", "joues"])), { bg: [lv(1), 0.2, -0.2], tete: [-0.1, -0.05, 0] });
      P("boul", BOUL_S, ECH.boul, 0.12, -2.0, -0.05, F("joie", "doux", "rire", [0, 0], RI(["joues"])), {});
      { const p: V3 = [-0.5, 0, z - 0.1]; R.push(mamie(T, p, 0.12, tient(T, p, 0.12, ECH.mamie, { tete: [0.12, -0.04, 0] }, 0.6), F("joie", "doux", "sourire", [0, 0]), { etat: { touche: PROCHES } })); }
      { const p: V3 = [0.55, 0, z + 0.5], b = bond(T, e.c.abonne + 0.5, 0.24), q: V3 = [p[0], b.y, p[2]]; R.push(nino(T, q, -0.05, b.enLair ? { ...tient(T, q, -0.05, ECH.nino), bg: [-2.8, 0.1, -0.1] } : plante(q, -0.05, ECH.nino, { ...tient(T, q, -0.05, ECH.nino), y: -0.015 - b.plie, bg: [mel(-0.4, -2.75, k01(T, e.c.abonne + 0.4, e.c.abonne + 0.6)), 0.1, -0.3], bd: [-0.3, 0.15, -0.5] }), F("joie", "haut", "rire", [0, 0]), { bottes: true, neige: 0.6, etat: { enLair: b.enLair, touche: PROCHES } })); }
      return R;
    }
    case "question": {
      const pn: V3 = [-0.46, 0.36, 0.78], pm: V3 = [0.5, 0, 1.02], u = T - e.c.question, o = dit(d, T, 12, 8, 18), dg = fen(T, e.demande + 0.05, e.demande + 0.4, e.demande + 1.3, e.demande + 1.8), vm = k01(u, 2.2, 2.6), fin = k01(T, d.fin - 1.7, d.fin - 1.2);
      const po = saisir(pn, PI, ECH.nino, tient(T, pn, PI, ECH.nino, { tete: [-0.1, 0.02 + 0.03 * Math.sin(u * 4), 0.05 * Math.sin(u * 1.3)] }, 0.2), { d: mv([pn[0] - 0.02, 1.56, 0.42], [pn[0] + 0.06, 1.95, 0.34], dg) }, 1);
      return [
        nino(T, pn, PI, po, F(fin > 0.5 ? "grand" : "normal", dg > 0.3 ? "haut" : "doux", "sourire", [0, 0]), { ouv: o, neige: 0.3, pliD: [0.02 + 0.5 * (1 - dg), 0.7, 0.8, 0.8] as never }),
        mamie(T, pm, PI, saisir(pm, PI, ECH.mamie, tient(T, pm, PI, ECH.mamie, { tete: [mel(0.62, 0.08, vm), 0.06 * (1 - vm), -0.05] }, 0.9), { d: [pn[0] + 0.28, 1.62, 0.98] }, 1), vis(T, 5, F("normal", "doux", "sourire", [0, 0])), { etat: { touche: PROCHES } }),
      ];
    }
    default: return [];
  }
}
/** Le verre qui glisse sur la nappe pendant que tout tremble : elle le rattrape. */
export function glisseVerre(d: Donnees, T: number): V3 { const e = E(d), k = k01(T, e.vibre - 0.35, e.vibre + 0.75); return [mel(-0.08, 0.12, k) + 0.012 * Math.sin(T * 55) * tremble(d, T), TABLE[1] + 0.03, mel(2.72, 3.02, k)]; }
/** Force du tremblement 0..1 (pas de la statue au loin, puis près). */
export function tremble(d: Donnees, T: number): number { const e = E(d); let k = 0; for (const t0 of [e.secoue, e.c.verre + 0.08, e.vibre, e.vibre + 0.75, ...e.boums]) if (T >= t0) k = Math.max(k, Math.exp(-(T - t0) / 0.28)); return k; }
export const sqDe = (d: Donnees, T: number, id: string) => gens(d, T).find((a) => a.id === id)?.sq as SqP | undefined;
