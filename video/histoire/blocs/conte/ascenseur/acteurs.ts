/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — les gens, plan par plan : papa (quarante-deux ans, puis dix), Maya, et les voisins des trois gags. PUR. */
import { bx, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, debout, fen, k01 } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, plante, regarde, respire, saisir, suit, trajet } from "../physique/mouvement";
import { PI, add, borne, cligne, genou, h, lisse, mel, mixM, mv, pas, pt, talons, tient, tr, vif, type M4, type Mb, type Pose, type V3 } from "./gestes";
import { CHAT } from "./lieux";
import { AGES, E, EMAYA, EPAPA, EPETIT, GAGS, PEFFET, PLACE, PLANTE, age, echAge, parle, plan, tempsGag, type Donnees, type Gag, type Plan } from "./histoire";
import { BLEU, N, PEAU, POIL, bouton, costume, cravate, epi, grain, oreiller, paumeOuverte, plumeTete, telephone, type Sq } from "./objets";
import { texPull } from "./toile";

const PAPA: Style = { peau: PEAU, poil: POIL, coupe: "court", iris: "#4A2C18", tenue: "costume", haut: BLEU, bas: BLEU, pied: "#8A4A24", semelle: "#2A1810" };
const MAYA: Style = { peau: "#DDA477", poil: "#1C1518", coupe: "tresses", iris: "#3A2214", tenue: "hoodie", haut: "#FFC928", bas: "#3E7A8E", pied: "#FFFFFF", c2: "#FFF4D8", c3: "#E8486A", semelle: "#F2F2F2" };
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan; u: number };
const yeux = (T: number, f: Face, g: number): Face => (cligne(T, g) && ["normal", "grand", "bas", "haut"].includes(f.yeux) ? { ...f, yeux: "ferme" } : f);

type OP = Partial<ActeurM> & { rx?: number; age?: number; epi?: number; sans?: boolean; nu?: boolean; retrousse?: boolean; fg?: number; fd?: number; b?: number; souffle?: number; tel?: "g" | "d"; telOn?: number; choco?: boolean; plume?: boolean; dev?: number; vif?: boolean };
/** Papa, à n'importe quel âge : même épi, même grain de beauté, même cravate, même costume (d'adulte). */
function pere(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OP = {}): ActeurM {
  const { age: a = 10, epi: ep = a < 16 ? 1 : 0, sans, nu, retrousse, fg, fd, b, souffle, tel, telOn = 1, choco, plume: pl, dev = 0, vif: vi, ...r } = o, ech = echAge(a), g = borne((EPAPA / ech - 1) / (EPAPA / EPETIT - 1)), petit = a < 16;
  const f: Face = { ...face, traits: [...(petit ? ["joues" as const] : ["cernes" as const]), ...(face.traits ?? [])] };
  return acteur(r.id ?? (petit ? "petit" : "papa"), p, ry, ech, pose, PAPA, vi ? f : yeux(c.T, f, 0.33), { ...r, ouv: r.ouv ?? parle(c.d, c.T, petit ? "petit" : "papa"), plus: (L, sq, T) => {
    epi(L, sq.tete, ep, T); grain(L, sq.tete);
    if (dev) cravate(L, sq.torse, 0.6, 0.16, 0.3, b ?? 0, dev);
    costume(L, sq, { g, T, fg, fd, b, nu, sans: sans || !!dev, retrousse, souffle, assis: r.posture === "assis" || r.posture === "genoux" });
    if (tel) telephone(L, paume(sq, tel, [tel === "g" ? -0.03 : 0.03, -0.08, 0.2], [-0.5 - PI / 2, 0, 0]), T, telOn, 0.8);
    if (choco) { sp(L, [-0.27, 0.2, 0.405], [0.2, 0.13, 0.025], "#5A2A14", "mat", [0, 0, 0.4], sq.tete); sp(L, [-0.2, 0.13, 0.405], [0.1, 0.08, 0.025], "#5A2A14", "mat", undefined, sq.tete); }
    if (pl) plumeTete(L, pt(sq.tete, [-0.3, 1.0, 0.12]), [0.2, 0.2 + ry, 0.55], 1.1);
    r.plus?.(L, sq, T);
  } });
}
function maya(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number } = {}): ActeurM {
  return acteur("maya", p, ry, EMAYA, pose, MAYA, yeux(c.T, { ...face, traits: ["cils", ...(face.traits ?? [])] }, 0.71), { ...o, ouv: o.ouv ?? parle(c.d, c.T, "maya") });
}
/** Papa au téléphone : dos rond, l'écran devant le ventre, le pouce qui défile ; ne voit rien d'autre. */
const auTel = (T: number, tete: [number, number, number] = [0, 0.5, 0]): Partial<Pose> => ({ torse: 0.12, tete: [tete[0], tete[1] + 0.02 * h(T, 2.2), tete[2]], bd: [-0.36 + 0.015 * h(T, 7), -0.3, -1.42], bg: [0.02, 0.07, -0.12] });
/** Gros chagrin : hoquets, manches qui battent. */
const sanglot = (T: number): number => 0.5 + 0.5 * h(T, 9.2);
const PETIT_E = 0.3;

// ------------------------------------------------------------------ Les voisins des trois gags
const GENS: Record<Gag, [Style, Style]> = {
  s3p3: [{ peau: "#E8B890", poil: "#F2EEE8", coupe: "chignon", tenue: "robe", haut: "#8E4AC0", bas: "#6A3A8A", pied: "#4A2A5A", c2: "#F2C850", c3: "#8E4AC0" }, { peau: "#E8B890", poil: "#E8C890", coupe: "court", tenue: "pyjama", haut: "#C89AE8", bas: "#C89AE8", pied: "#FFFFFF", c2: "#FFFFFF" }],
  s3p4: [{ peau: "#9A6440", poil: "#241810", coupe: "degrade", tenue: "veste", mhaut: "tissu", haut: "#2E9A78", bas: "#2A4A5A", pied: "#3A2A20", c2: "#F2E2C0", c3: "#2E9A78", acc: ["casquette"] }, { peau: "#9A6440", poil: "#F4F0EA", coupe: "couronne", tenue: "veste", mhaut: "tissu", haut: "#2E9A78", bas: "#2A4A5A", pied: "#3A2A20", c2: "#F2E2C0", c3: "#2E9A78", acc: ["casquette"] }],
  s3p5: [{ peau: "#F0C4A0", poil: "#B85A28", coupe: "petard", tenue: "tshirt", haut: "#E8483A", bas: "#3A4A7A", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#2A2E3A", acc: ["casque"] }, { peau: "#F0C4A0", poil: "#B85A28", coupe: "tonsure", tenue: "pull", haut: "#1E8A4C", bas: "#3A4A7A", pied: "#FFFFFF", c2: "#D8263A", c3: "#2A2E3A", carrure: 1.22, acc: ["casque"] }],
};
/** Trois voisins du couloir : le rire du petit les fait sortir. */
const VOISINS: Array<[number, number, Style, number]> = [
  [2.0, 8.7, { peau: "#8A5636", poil: "#20140E", coupe: "afro", tenue: "robe", haut: "#2E9A8A", bas: "#2E6A6A", pied: "#F2A02E", c2: "#FFC928", acc: ["boucles"] }, 0.94],
  [-2.0, 12.6, { peau: "#F0C8A8", poil: "#E8E4DC", coupe: "couronne", tenue: "pyjama", haut: "#8AB8F0", bas: "#6A98D8", pied: "#C8502E", c2: "#FFFFFF" }, 0.98],
  [2.0, 16.4, { peau: "#D8A078", poil: "#5A3420", coupe: "chignon", tenue: "tablier", haut: "#E8683A", bas: "#5A4A7A", pied: "#FFFFFF", c2: "#FFF4D8", c3: "#E8486A" }, 0.92]];
const sacoche = (L: ListeO, sq: Sq): void => { bx(L, [0.02, 0.52, 0.29], [0.1, 1.2, 0.04], "#8A4A24", "cuir", [0, 0, 0.72], sq.torse, undefined, N); bx(L, [0.56, 0.02, 0.1], [0.3, 0.52, 0.62], "#A85A2C", "cuir", undefined, sq.torse, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0.56, 0.3 + 0.03 * i, 0.02 + 0.1 * i], [0.22, 0.24, 0.04], ["#FFFFFF", "#F2D8A0", "#A8D0F0"][i], "papier", [0.1, 0, 0.05 * i], sq.torse, undefined, N); };
/** Petit chapeau à voilette (la même, de quatre-vingt-un à un an). */
const voilette = (L: ListeO, H: M4, e = 1, y = 0.95): void => { const M = tr(H, [0.03, y, 0.02], [-0.06, 0, -0.1], e); sp(L, [0, 0, 0], [1.02, 0.12, 1.0], "#5A2A7A", "tissu", undefined, M); sp(L, [0, 0.12, -0.04], [0.68, 0.36, 0.66], "#6E3896", "tissu", undefined, M); sp(L, [0.3, 0.14, 0.2], [0.26, 0.24, 0.22], "#F2608A", "tissu", undefined, M); for (let i = 0; i < 6; i++) bx(L, [-0.35 + i * 0.14, -0.13, 0.47], [0.02, 0.24, 0.02], "#3A1A4A", "sans", undefined, M, undefined, N); for (let i = 0; i < 2; i++) bx(L, [0, -0.08 - 0.12 * i, 0.47], [0.76, 0.02, 0.02], "#3A1A4A", "sans", undefined, M, undefined, N); };
function gag(c: Ctx, q: Gag): ActeurM[] {
  const { T, u } = c, g = tempsGag, [s0, s1] = GENS[q], t0 = T - u, fig = { figurant: true, etat: { fond: true } } as Partial<ActeurM>;
  if (u < g.clos) {
    const m = suit(trajet([[0.1, -0.35], [0, -2.0]], t0 - 0.32, 3.0, { ry0: PI, ryFin: PI }), T, q === "s3p5" ? 0.9 : 0.95, () => 0, { amp: 1.1 });
    if (q === "s3p3") return [acteur("mamie", m.p, m.ry + 0.0, 0.86, { ...m.pose, torse: 0.16 }, s0, F("normal", "doux", "sourire", undefined, ["rides"]), { ...fig, plus: (L, sq) => { voilette(L, sq.tete); bx(L, [0, -0.62, 0.02], [0.44, 0.36, 0.2], "#F2C850", "cuir", undefined, sq.coudeD, undefined, N); } })];
    if (q === "s3p4") return [acteur("facteur", m.p, m.ry, 0.98, m.pose, s0, F("normal", "plat", "sourire"), { ...fig, plus: (L, sq) => sacoche(L, sq) })];
    return [acteur("ado", m.p, m.ry, 0.88, { ...m.pose, tete: [0, 0.12, 0.12 * h(T, 14)] }, s0, F("plisse", "plat", "pince"), { ...fig })];
  }
  const v = u - g.ouvre;
  if (q === "s3p3") {
    // le bébé sort à quatre pattes, le chapeau à voilette de travers, ravi
    const k = h(T, 13), z = -1.35 + 1.75 * borne((u - g.ouvre + 0.05) / 0.85), P: V3 = [0.05 + 0.03 * k, 0.17, z - 0.42];
    return [acteur("bebe", P, 0.06 * k, 0.5, { torse: -0.18, tete: [0.12 * k, -1.02, 0.08 * k], bg: [-1.2 - 0.35 * k, 0.06, -0.05], bd: [-1.2 + 0.35 * k, 0.06, -0.05], jg: [-1.25 + 0.3 * k, 0.1, 1.45], jd: [-1.25 - 0.3 * k, 0.1, 1.45], pg: 1.5, pd: 1.5 }, s1, F("joie", "haut", "rire", undefined, ["joues"]), { ...fig, rx: 1.32, etat: { fond: true, enLair: true, glisse: true }, plus: (L, sq) => voilette(L, sq.tete, 1.05, 0.93) })];
  }
  const m = suit(trajet([[0, -1.7], [0.02, 0.25]], t0 + g.ouvre - 0.06, 2.9, { ry0: 0, ryFin: 0 }), T, 0.95), bo = borne(v / 0.5);
  if (q === "s3p4") return [acteur("facteur2", m.p, 0, 0.9, { ...m.pose, torse: 0.24, tete: [0, -0.22, 0.05 * h(T, 9)], bd: mixM(m.pose.bd, G.tete(-0.05), k01(v, 0.28, 0.5)) }, s1, F("joie", "haut", "sourire", undefined, ["rides", "moustache"]), { ...fig, plus: (L, sq) => { sacoche(L, sq); const a = pt(mainDe(sq, "g"), [0, 0, 0]); bx(L, [a[0], a[1] / 2, a[2]], [0.07, a[1], 0.07], "#7A4A24", "bois", undefined, null, undefined, N); bx(L, [a[0], a[1] + 0.03, a[2] - 0.05], [0.08, 0.08, 0.26], "#7A4A24", "bois", undefined, null, undefined, N); } })];
  return [acteur("ado2", m.p, 0, 0.98, { ...m.pose, torse: -0.08, tete: [0, 0.3 * bo, 0], bg: mixM(m.pose.bg, [-0.42, 0.42, -1.3], bo), bd: mixM(m.pose.bd, [-0.42, 0.42, -1.3], bo) }, s1, F("grand", "haut", "o", [0, 0.6], ["moustache"]), { ...fig, plus: (L, sq) => { sp(L, [0, 0.36, 0.2], [1.12, 0.92, 0.72], "#1E8A4C", "laine", undefined, sq.torse); L.p.push({ m: tr(sq.torse, [0, 0.42, 0.575], [0.02, 0, 0], [0.84, 0.72, 1]), tex: texPull(), rug: 0.95 }); } })];
}

// ------------------------------------------------------------------ Maya et le petit dans l'appartement du couloir : trajets
const PM = [0.75, 0, 1.55] as V3, PH = [1.05, 0, 0.75] as V3;
const TPOUCE: V3 = add([1.25, 0, -4.6], [bouton(10)[0], bouton(10)[1], 0.17]);
/** Où papa se tient pour appuyer, le dos au tableau. */
export const PAPPUI: V3 = [1.05, 0, -3.98];
/** Trajet du bras de papa : la main balaie la rangée du bas sans qu'il regarde. */
export const mainGlisse = (e: ReturnType<typeof E>, T: number): V3 => { const k = lisse((T - e.glisse) / Math.max(0.1, e.appuie - e.glisse)); return [mel(TPOUCE[0] - 0.75, TPOUCE[0], k), TPOUCE[1] + 0.03, TPOUCE[2] + 0.1]; };
/** L'âge et l'échelle de papa pendant l'effet, avec le petit rebond de chaque palier. */
export const POSE_EFFET = (T: number, ding: number): number => { let s = 0; for (const x of [0.16, 0.52, 0.86, 1.18]) s += fen(T - ding, x, x + 0.08, x + 0.12, x + 0.32); return s; };

function scene(c: Ctx): ActeurM[] {
  const { d, T, e, p, u } = c;
  switch (p) {
    case "s1p1": {
      // il pleure à gros sanglots, noyé dans le costume ; un pas en avant, les manches battent
      const s = sanglot(T), k = h(T, 9.2), q = pas(T, [PLACE[0] - 0.1, 0, PLACE[2] - 0.55], PLACE, -0.1, 0.12, -0.35, 0.85, EPETIT, { torse: 0.06 - 0.12 * s, tete: [0.1 * h(T, 3.1), -0.12 - 0.12 * s, 0.1 * k], bg: [-0.42 - 0.3 * s, 0.62 + 0.2 * k, -0.55 - 0.3 * s], bd: [-0.42 - 0.3 * s, 0.62 - 0.2 * k, -0.55 - 0.3 * s] }, 0, 2, PETIT_E);
      return [pere(c, q.p, q.ry, q.pose, F(T > 0.2 && T < 0.8 ? "grand" : "ferme", "triste", "triste", [0.05, -0.1], undefined, 2), { ouv: T % 0.68 < 0.42 ? 2 : 1, vif: true, fg: 0.35 * k, fd: -0.35 * k, b: 0.16 * h(T, 6) })];
    }
    case "s1p2": {
      // les portes s'ouvrent derrière lui : Maya, plus grande que lui
      const s = sanglot(T) * (1 - k01(T, e.ouvre + 0.3, e.ouvre + 0.6)), v = k01(T, e.ouvre + 0.45, e.ouvre + 0.8), P: V3 = [-0.5, 0, -2.3], m = pas(T, [0.72, 0, 1.75], [0.62, 0, 0.75], PI, PI + 0.1, e.ouvre + 0.1, e.ouvre + 1.0, EMAYA, { torse: 0.05, tete: [0.18, 0.2 * k01(T, e.ouvre + 0.3, e.ouvre + 0.7), 0], bg: mixM([0.1, 0.1, -0.2], [-0.9, 0.5, -1.0], v), bd: mixM([-0.1, 0.1, -0.2], [-0.9, 0.5, -1.0], v) });
      return [pere(c, P, PI - 0.2, tient(T, P, PI - 0.2, EPETIT, { torse: 0.05 - 0.1 * s, tete: [-0.62 * v, -0.1 * s, 0], bg: [-0.35 - 0.3 * s, 0.4, -0.7], bd: [-0.35 - 0.3 * s, 0.4, -0.7] }, 0, PETIT_E), v > 0.4 ? F("grand", "inquiet", "o", [-0.6, -0.3], undefined, 1) : F("ferme", "triste", "triste", undefined, undefined, 2), { ouv: v > 0.4 ? 0 : T % 0.7 < 0.4 ? 2 : 1, vif: true, fg: 0.25 * s, fd: -0.2 * s }),
        maya(c, m.p, m.ry, m.pose, F("grand", "haut", "o", [0.3, 0.6]))];
    }
    case "s2p1": {
      // elle jure, la main levée ; derrière elle, le petit renifle
      const k = vif(u / 0.32), s = sanglot(T * 0.6);
      return [pere(c, PLACE, 0.1, tient(T, PLACE, 0.1, EPETIT, { torse: 0.1, tete: [0.3, 0.05 - 0.08 * s, 0], bg: [-0.3, 0.3, -0.9 - 0.2 * s], bd: [-0.3, 0.3, -0.9] }, 0, PETIT_E), F("normal", "triste", "triste", [0.4, -0.3], undefined, 1)),
        maya(c, PM, -0.08, tient(T, PM, -0.08, EMAYA, { torse: 0.03 + 0.04 * k, tete: [0.03, -0.04, 0.05 * h(T, 5)], bd: mixM([-0.3, 0.1, -0.6], [-2.72 + 0.04 * h(T, 8), 0.34, -0.25], k), bg: mixM([-0.1, 0.05, -0.3], [-0.62, -0.42, -1.72], k) }, 1), F("grand", "haut", "sourire", [0, 0]), { plus: (L, sq) => k > 0.6 && paumeOuverte(L, tr(sq.coudeD, [0, -0.62, 0.05], [PI, 0, 0]), 1, MAYA.peau, 0.95) })];
    }
    case "s2p2": {
      // le même cadre, cinq minutes plus tôt : papa, l'écran bleu ; elle lui fait de grands signes
      const o = 0.5 + 0.5 * h(T, 8.5), k = k01(u, 0, 0.3);
      return [pere(c, PLACE, 0.14, tient(T, PLACE, 0.14, EPAPA, auTel(T)), F("bas", "plat", "ferme", [-0.1, 0.9]), { age: 42, tel: "d" }),
        maya(c, [0.98, 0, 0.8], -0.8, tient(T, [0.98, 0, 0.8], -0.8, EMAYA, { torse: -0.03 * o, tete: [-0.75, -0.2, 0.1 * h(T, 4.2)], bd: mixM([-2.2, 0.5, -0.9], [-2.75, 0.12 + 0.3 * o, -0.35], k), bg: [-0.15, 0.12, -0.35] }, 1), F("joie", "haut", "sourire", [-0.6, -0.4]), { plus: (L, sq) => paumeOuverte(L, tr(sq.coudeD, [0, -0.6, 0.03], [PI, 0, 0]), 1, MAYA.peau, 0.92) })];
    }
    case "s2p3": {
      // costume : il lisse sa veste ; cravate : il la serre ; téléphone : l'écran le prend
      const a = T < e.cravate - 0.06, b = !a && T < e.tel - 0.06, k1 = fen(T, e.c("s2p3"), e.c("s2p3") + 0.25, e.cravate - 0.2, e.cravate), k2 = k01(T, e.cravate - 0.12, e.cravate + 0.12), P = PLACE;
      const hb: Partial<Pose> = a ? { torse: -0.05, tete: [0, 0.05, 0], bg: mixM([0, 0.1, -0.2], [-0.42, -0.1, -1.5], k1), bd: mixM([0, 0.1, -0.2], [-0.42, -0.1, -1.5], k1) } : b ? { torse: -0.04, tete: [0.05 * h(T, 12), -0.1, 0.04], bg: [-0.72, -0.42, -1.75 - 0.08 * h(T, 13)], bd: [0, 0.1, -0.2] } : auTel(T, [0.05, 0.34, 0]);
      const p0 = tient(T, P, 0.05, EPAPA, hb), noeud: V3 = [P[0] + 0.03, 1.7 + 0.02 * h(T, 13), P[2] + 0.42]; return [pere(c, P, 0.05, b ? saisir(P, 0.05, EPAPA, p0, { g: [noeud[0] + 0.1, noeud[1] - 0.02, noeud[2]], d: [noeud[0] - 0.08, noeud[1] - 0.34, noeud[2] + 0.02] }, k2) : p0, a ? F("normal", "plat", "ferme") : b ? F("haut", "plat", "pince", [0, -0.5]) : F("bas", "plat", "ferme", [-0.1, 0.9]), { age: 42, b: b ? 0.05 * h(T, 13) * k2 : 0, tel: a || b ? undefined : "d" })];
    }
    case "s2p4": {
      // elle baisse la main : il n'a pas levé les yeux
      const k = k01(T, e.baisse, e.baisse + 0.45), P: V3 = [0.95, 0, 1.75];
      return [pere(c, PLACE, 0.2, tient(T, PLACE, 0.2, EPAPA, auTel(T, [0.1, 0.5, 0])), F("bas", "plat", "ferme", [0, 0.9]), { age: 42, tel: "d" }),
        maya(c, P, -0.18, tient(T, P, -0.18, EMAYA, { torse: 0.06 * k, tete: [mel(-0.5, 0.12, k), mel(-0.08, 0.24, k), 0.06 * k], bg: mixM([-2.6, 0.2 + 0.14 * h(T, 9), -0.4], [-0.05, 0.06, -0.15], k), bd: [-0.05, 0.06, -0.15] }, 1), k > 0.4 ? F("bas", "triste", "triste", [0.1, 0.5]) : F("normal", "inquiet", "sourire", [-0.6, -0.2]))];
    }
    case "s3p2": {
      // deux lettres tombent de l'enseigne ; elle les évite d'un pas
      const P0: V3 = [-0.35, 0, 1.75], P1: V3 = [0.72, 0, 1.95], q = pas(T, P0, P1, -0.15, -0.35, e.lettres + 0.05, e.lettres + 0.5, EMAYA, { torse: -0.06, tete: [-0.15, mel(-0.42, 0.1, k01(T, e.lettres + 0.25, e.lettres + 0.5)), 0], bg: mixM([-0.05, 0.1, -0.2], [-1.2, 0.5, -0.9], fen(T, e.lettres, e.lettres + 0.2, e.lettres + 0.6, e.lettres + 0.9)), bd: mixM([-0.05, 0.1, -0.2], [-1.2, 0.5, -0.9], fen(T, e.lettres, e.lettres + 0.2, e.lettres + 0.6, e.lettres + 0.9)) }, 1, 4);
      return [maya(c, q.p, q.ry, q.pose, T < e.lettres ? F("haut", "inquiet", "pince", [0, -0.8]) : F("grand", "haut", "o", [-0.4, 0.4]))];
    }
    case "s3p3": case "s3p4": case "s3p5": return gag(c, p);
    case "s4p1": {
      // il marche dans la cabine sans quitter l'écran ; Maya, sur le palier, renonce à lui faire signe
      const m = suit(trajet([[-1.05, -2.1], [1.0, -3.35]], T - u + 0.15, 1.75, { ry0: 1.4, ryFin: -0.1 }), T, EPAPA, () => 0, { amp: 0.25, haut: { bd: auTel(T).bd, tete: [0, 0.5, 0] } });
      return [pere(c, m.p, m.ry, m.pose, F("bas", "plat", "ferme", [0, 0.9]), { age: 42, tel: "d" })];
    }
    case "s4p3": {
      // la main seule, en très gros plan (voir effets.ts) ; papa, lui, est hors du champ, à gauche, là où l'effet le trouvera : on ne le voit que sur la miniature 2
      const P = PEFFET;
      return [pere(c, P, 0.1, saisir(P, 0.1, EPAPA, tient(T, P, 0.1, EPAPA, { ...auTel(T, [-0.06, 0.3, 0]), bd: [-0.2, -0.6, -1.2], torse: 0.05 }), { g: [0.6, 1.55, -1.95] }, 1), F("bas", "plat", "ferme", [0, 0.9]), { age: 42, tel: "d" })];
    }
    case "s4p2": {
      // la main gauche part toute seule vers le tableau, dans son dos ; les yeux restent sur l'écran
      const cible = mainGlisse(e, T), k = k01(T, e.glisse - 0.32, e.glisse + 0.02), P = PAPPUI, ry = -0.3;
      const b0 = tient(T, P, ry, EPAPA, { ...auTel(T, [0.0, 0.42, 0]), torse: 0.05 });
      return [pere(c, P, ry, saisir(P, ry, EPAPA, b0, { g: cible }, k), F("bas", "plat", "ferme", [-0.2, 0.9]), { age: 42, tel: "d" })];
    }
    case "s5p1": {
      // il rapetisse par paliers : quarante-deux, trente, vingt, quinze, dix ; le costume, lui, ne change pas de taille
      const a = age(d, T), v = T - e.ding, j = POSE_EFFET(T, e.ding), o = k01(v, 0.05, 0.25), fin = k01(v, 1.45, 1.75), l = 1 - k01(v, 0.3, 0.36), ec = echAge(a);
      const q = tient(T, PEFFET, 0.1, ec, { torse: -0.1 * o + 0.14 * j, tete: [-0.12 + 0.3 * fin, 0.4 * (1 - o) - 0.1 * o + 0.3 * fin, 0.06 * h(T, 11) * o * (1 - fin)], bg: mixM([0.02, 0.07, -0.12], [-0.5 - 0.6 * j, 0.6 + 0.35 * j, -0.75], o * (1 - 0.45 * fin)), bd: mixM([-0.36, -0.3, -1.42], [-0.5 - 0.6 * j, 0.6 + 0.35 * j, -0.75], o * (1 - 0.45 * fin)) }, 0, mel(0.23, PETIT_E, borne((42 - a) / 32)));
      return [pere(c, PEFFET, 0.1, q, v < 0.1 ? F("bas", "plat", "ferme", [0, 0.9]) : fin > 0.5 ? F("grand", "inquiet", "pince", [0, 0.7]) : F("grand", "haut", "o"), { id: "papa", age: a, epi: k01(v, 0.86, 1.05), tel: l > 0.5 ? "d" : undefined, vif: true, fg: 0.5 * j, fd: -0.5 * j, b: 0.3 * j * h(T, 16), souffle: 1.2 * j })];
    }
    case "s5p2": {
      // les portes s'ouvrent : il flotte dans le costume, une manche se lève pour voir
      const k = k01(T, e.manche - 0.1, e.manche + 0.3), r = k01(T, e.manche + 0.7, e.manche + 1.1), P: V3 = [-0.45, 0, -0.95], M: V3 = [0.98, 0, 0.6], q = pas(T, [-0.45, 0, -1.6], P, 0.05, 0.12, e.petit + 0.3, e.petit + 1.0, EPETIT, { torse: 0.08, tete: [mel(0.35, -0.35, r), mel(0.25, 0.1, r), 0], bg: mixM([-0.1, 0.25, -0.2], [-1.45, 0.55, -0.25], k * (1 - 0.6 * r)), bd: mixM([-0.1, 0.25, -0.2], [-1.45, 0.55, -0.25], r) }, 0, 2, PETIT_E);
      return [pere(c, q.p, q.ry, q.pose, F("grand", "inquiet", "pince", [mel(0.5, -0.5, r), 0.5]), { fg: 0.3 * k * h(T, 8), fd: 0.3 * r * h(T, 8), b: 0.1 * h(T, 5) }),
        maya(c, M, -0.75, tient(T, M, -0.75, EMAYA, { torse: -0.05, tete: [-0.3, 0.18, 0], bg: [-0.9, 0.3, -1.6], bd: [-0.1, 0.1, -0.25] }, 1), F("grand", "haut", "o", [-0.5, 0.5]))];
    }
    case "s5p3": {
      const P: V3 = [-0.35, 0, 0.1], k = k01(T, e.qui - 0.05, e.qui + 0.2);
      return [pere(c, P, 0.18, tient(T, P, 0.18, EPETIT, { torse: -0.04, tete: [0.12, -0.16 - 0.05 * k, 0.05 * h(T, 6)], bg: [-0.2, 0.25, -0.5], bd: mixM([-0.2, 0.25, -0.5], [-0.75, 0.3, -1.1], k) }, 0, PETIT_E), F("normal", "colere", "triste", [0.3, -0.6], undefined, 1), { fd: 0.2 * h(T, 9), plus: (L, sq) => { const y = -0.03 - 0.02 * h(T, 4); sp(L, [0.045, 0.235 + y, 0.425], [0.05, 0.13, 0.03], "#CFE8A0", "lisse", undefined, sq.tete); } })];
    }
    case "s6p1": {
      const P: V3 = [-0.5, 0, -1.6], M: V3 = [0.62, 0, 0.75], k = k01(u, 0.1, 0.4);
      return [pere(c, P, 0.35, tient(T, P, 0.35, EPETIT, { torse: -0.04, tete: [0.1, -0.2, 0], bg: [-0.25, 0.3, -0.6], bd: [-0.25, 0.3, -0.6] }, 0, PETIT_E), F("normal", "colere", "ferme", [0, -0.6]), {}),
        maya(c, M, PI + 0.2, tient(T, M, PI + 0.2, EMAYA, { torse: 0.02 - 0.1 * k, tete: [0.05, 0.22 - 0.1 * k, 0.05 * h(T, 7)], bg: mixM([-0.3, 0.2, -0.6], [-0.55, 0.75, -1.15], k), bd: mixM([-0.3, 0.2, -0.6], [-0.55, 0.75, -1.15], k) }, 1), F("grand", "haut", "o", [0.2, 0.5]), { ouv: u > 0.05 && u < 0.45 ? 1 : 0 })];
    }
    case "s6p2": case "s6p3": case "s6p4": {
      const b = p === "s6p3", z = p === "s6p4", k = k01(T, e.ment - 0.1, e.ment + 0.2), w = k01(T, e.voisine - 0.12, e.voisine + 0.12), M: V3 = z ? [0.95, 0, -0.1] : [0.85, 0, 1.15], P1: V3 = z ? [-0.35, 0, 0.75] : [-0.72, 0, 0.75];
      const ep = z ? fen(T, e.epaules - 0.06, e.epaules + 0.12, e.epaules + 0.55, e.epaules + 0.8) : 0, av = b ? k01(T, e.jouer - 0.1, e.jouer + 0.3) : 0;
      const q = p === "s6p2" ? pas(T, [-0.72, 0, 0.2], P1, 0.5, 0.75, e.c("s6p2") + 0.1, e.c("s6p2") + 0.9, EPETIT, { torse: -0.02, tete: [0.2, -0.22 + 0.06 * h(T, 3), 0.14 * w], bg: [-0.2, 0.25, -0.5], bd: [-0.2, 0.25, -0.5] }, 0, 2, PETIT_E) : { p: P1, ry: z ? 0.2 : 0.62, pose: tient(T, P1, z ? 0.2 : 0.62, EPETIT, { torse: 0.02 + 0.05 * av - 0.06 * ep, y: -0.03 * ep, tete: [z ? 0.15 : 0.1, z ? 0.12 - 0.2 * ep : -0.2, 0.18 * ep], bg: mixM([-0.2, 0.25, -0.5], z ? [-0.5, 1.0, -1.0] : [-1.15, 0.45, -0.4], Math.max(ep, av * (1 - k01(T, e.personne, e.personne + 0.3)))), bd: mixM([-0.2, 0.25, -0.5], z ? [-0.5, 1.0, -1.0] : [-1.15, 0.45, -0.4], Math.max(ep, av)) }, 0, PETIT_E) };
      const fz: Face = p === "s6p2" ? F("plisse", w > 0.5 ? "colere" : "plat", "pince", [0.4, -0.5]) : z ? F("bas", "triste", "pince", [0.2, 0.3]) : T < e.personne ? F("grand", "haut", "sourire", [0.4, -0.5]) : F("normal", "triste", "ferme", [0.4, -0.4]);
      const rm = -0.35, tm = regarde(M, rm, EMAYA, [P1[0], 1.4, P1[2]], 0.42);
      const mp: Partial<Pose> = p === "s6p2" ? { torse: -0.04 * k, tete: [mel(tm[0], 0.32, k), mel(0.1, -0.22, k), 0.1 * h(T, 5) * k], bg: mixM(mixM([-0.1, 0.1, -0.3], [-2.35, 0.1, -2.05], k), [-1.35, 0.95, -0.15], w), bd: mixM([-0.1, 0.1, -0.3], [0.15, 0.5, -1.5], k) } : { torse: 0.05, tete: [tm[0], 0.16 + 0.04 * h(T, 2), 0.08], bg: [-0.35, -0.1, -1.0], bd: [-0.35, -0.1, -1.0] };
      const fm: Face = p === "s6p2" ? (k > 0.4 ? F("haut", "inquiet", "sourire", [0.8, -0.8], ["sueur"]) : F("grand", "inquiet", "pince", [-0.4, 0.3])) : z ? F("normal", "triste", "ferme", [-0.5, 0.4]) : F("normal", "doux", T < e.personne ? "doux" : "ferme", [-0.5, 0.4]);
      return [pere(c, q.p, q.ry, q.pose, fz, { epi: 1, fg: z ? 0.9 * ep * h(T, 15) : 0.1 * h(T, 5), fd: z ? -0.9 * ep * h(T, 15 + 0.5) : -0.1 * h(T, 5) }), maya(c, M, rm, tient(T, M, rm, EMAYA, mp, 1), fm, { plus: (L, sq) => { if (p === "s6p2" && w > 0.3) paumeOuverte(L, tr(sq.coudeG, [0, -0.6, 0.02], [PI, 0, 0]), -1, MAYA.peau, 0.92); } })];
    }
    // ---------------------------------------------------------------- « On a TOUT fait »
    case "s7p1": {
      const t0 = T - u - 0.45, a = suit(trajet([[-0.5, 1.2], [-0.62, 13]], t0, 4.6, { ry0: 0 }), T, EPETIT, () => 0, { amp: 1.3, haut: { tete: [0.35, -0.14, 0.06 * h(T, 9)] } }), m = suit(trajet([[0.72, 0.1], [0.66, 12]], t0, 4.6, { ry0: 0 }), T, EMAYA, () => 0, { amp: 0.9, haut: { tete: [-0.25, 0.06, 0], bd: [-1.35, 0.1, -0.25 + 0.12 * h(T, 10)] } });
      return [pere(c, a.p, a.ry, { ...a.pose, bg: [a.pose.bg[0] - 1.3, 1.0, -0.4], bd: [a.pose.bd[0] - 1.3, 1.0, -0.4] }, F("joie", "haut", "rire", undefined, ["joues"]), { fg: 0.9 + 0.3 * h(T, 14), fd: 0.9 + 0.3 * h(T, 14, 1), b: 0.5 + 0.2 * h(T, 11) }), maya(c, m.p, m.ry, m.pose, F("joie", "haut", "rire"))];
    }
    case "s7p2": {
      // bataille d'oreillers : elle frappe, il encaisse, les plumes volent au ralenti
      const b = e.bataille, f = fen(T, b - 0.1, b + 0.02, b + 0.14, b + 0.45), ar = fen(T, b - 0.4, b - 0.14, b - 0.1, b + 0.02), A: V3 = [-0.72, 0, 6.0], M: V3 = [0.72, 0, 6.0], r = k01(T, b + 0.3, b + 0.6), cM = tr(null, [mel(mel(0.62, 0.98, ar), -0.18, f), mel(0.98, 1.5, ar) - 0.18 * f + 0.02 * h(T, 9), 6.42], [0, -0.5, -0.5 * f + 0.7 * ar]), cP = tr(null, [mel(-0.52, -0.05, r), 0.66 + 0.2 * r, 6.46], [0, 0.4, 0.5 * r - 0.3 * f]);
      const qm = saisir(M, -0.75, EMAYA, tient(T, M, -0.75, EMAYA, { torse: 0.05 + 0.18 * f - 0.1 * ar, tete: [-0.1, 0.08, 0.08 * f] }, 1), { g: pt(cM, [0.3, 0, -0.12]), d: pt(cM, [-0.3, 0, -0.12]) }), qp = saisir(A, 0.75, EPETIT, tient(T, A, 0.75, EPETIT, { torse: -0.22 * f + 0.08, tete: [-0.1, -0.25 * f - 0.1, -0.12 * f] }, 0, PETIT_E), { g: pt(cP, [0.26, 0, -0.1]), d: pt(cP, [-0.26, 0, -0.1]) });
      return [pere(c, A, 0.75, qp, f > 0.4 ? F("ferme", "haut", "rire", undefined, ["joues"]) : F("joie", "haut", "rire", undefined, ["joues"]), { retrousse: true, b: 0.4 * f, plus: (L) => oreiller(L, tr(cP, [0, 0, 0], undefined, 0.82), "#FFFFFF"), etat: { touche: ["maya"] } }), maya(c, M, -0.75, qm, F("joie", "haut", "rire"), { plus: (L) => oreiller(L, tr(cM, [0, 0, 0], undefined, 0.95), "#FF9AB0"), etat: { touche: ["petit"] } })];
    }
    case "s7p3": {
      // à plat ventre sur la veste, comme sur une luge ; Maya court derrière
      const k = borne(u / 1.5), z = 2.4 + 5.4 * (1 - (1 - k) ** 1.7), P: V3 = [-0.42, 0.24, z], a = 0.1 * h(T, 5), m = suit(trajet([[0.78, 1.0], [0.72, 7.6]], T - u - 0.3, 4.0, { ry0: 0 }), T, EMAYA, () => 0, { amp: 1.1, haut: { tete: [-0.2, 0.12, 0] } });
      return [pere(c, P, a, { torse: -0.16, tete: [0.1 * h(T, 4), -1.05, 0], bg: [-2.75, 0.35 + 0.1 * h(T, 7), -0.15], bd: [-2.75, 0.35 - 0.1 * h(T, 7), -0.15], jg: [0.1 + 0.2 * h(T, 9), 0.14, 0.3], jd: [0.1 - 0.2 * h(T, 9), 0.14, 0.3] }, F("joie", "haut", "rire", undefined, ["joues"]), { nu: true, rx: 1.4, posture: "couche", etat: { glisse: true, enLair: true }, b: -0.2, sans: true, plus: (L) => { const M = tr(null, [P[0], 0.1, z + 0.85], [0, a, 0]); bx(L, [0, 0, 0], [1.25, 0.08, 1.9], BLEU, "tissu", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.82, 0.01, 0.45 + 0.04 * h(T, 13, s)], [0.5, 0.07, 0.42], "#24439A", "tissu", [0, s * 0.35, 0.05 * h(T, 13, s)], M, undefined, N); bx(L, [0, 0.03, 0.98], [0.8, 0.09, 0.16], "#F6F2E6", "tissu", undefined, M, undefined, N); } }),
        maya(c, m.p, m.ry, { ...m.pose, bg: [-2.5 + 0.2 * h(T, 11), 0.35, -0.4], bd: [-2.5 - 0.2 * h(T, 11), 0.35, -0.4] }, F("joie", "haut", "rire"))];
    }
    case "s7p4": {
      const t0 = T - u, b1 = bond(T, t0 + 0.28, 0.5), b2 = bond(T, t0 + 0.42, 0.4), A: V3 = [-0.95, b1.y, CHAT[2] + 1.35], M: V3 = [0.98, b2.y, CHAT[2] + 1.3], L0 = (s: number, g: number): Mb => [-2.75 + 0.12 * h(T, 12, g), 0.38 * s + 0.1 * h(T, 10, g), -0.2];
      const qa = b1.enLair ? { ...debout(T), bg: L0(1, 0), bd: L0(1, 1), jg: [-0.5, 0.1, 0.9] as Mb, jd: [-0.15, 0.1, 0.5] as Mb, tete: [0.25, -0.18, 0] as [number, number, number] } : flechit([A[0], 0, A[2]], 0.2, EPETIT, tient(T, [A[0], 0, A[2]], 0.2, EPETIT, { bg: L0(1, 0), bd: L0(1, 1), tete: [0.25, -0.18, 0] }, 0, PETIT_E), b1.plie), qm = b2.enLair ? { ...debout(T), bg: L0(1, 2), bd: L0(1, 3), jg: [-0.4, 0.1, 0.8] as Mb, jd: [-0.1, 0.1, 0.4] as Mb, tete: [-0.25, 0.02, 0] as [number, number, number] } : flechit([M[0], 0, M[2]], -0.2, EMAYA, tient(T, [M[0], 0, M[2]], -0.2, EMAYA, { bg: L0(1, 2), bd: L0(1, 3), tete: [-0.25, 0.02, 0] }, 1), b2.plie);
      return [pere(c, A, 0.2, qa, F("joie", "haut", "rire", undefined, ["joues"]), { fg: 0.3 * h(T, 13), fd: 0.3 * h(T, 14), b: 0.25 * h(T, 9), etat: { enLair: b1.enLair } }), maya(c, M, -0.2, qm, F("joie", "haut", "rire"), { etat: { enLair: b2.enLair } })];
    }
    case "s7p5": {
      // la cravate en lasso : trois tours au-dessus de la tête, et hop, la plante
      const A: V3 = [-0.8, 0, 9.6], M: V3 = [0.05, 0, 7.4], w = T * 15, r = k01(T, e.lache - 0.1, e.lache + 0.12), hc: V3 = r > 0 ? mv([A[0] + 0.36, 2.15, A[2] - 0.34], [A[0] + 0.78, 1.42, A[2] - 0.2], r) : [A[0] + 0.34 + 0.08 * Math.cos(w), 2.14, A[2] - 0.34 + 0.08 * Math.sin(w)], cl = 0.5 + 0.5 * h(T, 17);
      return [pere(c, A, 0.85, saisir(A, 0.85, EPETIT, tient(T, A, 0.85, EPETIT, { torse: -0.06 + 0.2 * r, tete: [-0.25, -0.2 + 0.2 * r, 0], bd: [-0.25, 0.3, -0.5] }, 0, PETIT_E), { g: hc }), F("joie", r > 0.5 ? "haut" : "colere", "rire", undefined, ["joues"]), { sans: true, retrousse: true }),
        maya(c, M, 0.25, tient(T, M, 0.25, EMAYA, { torse: 0.02, y: 0.02 * h(T, 17), tete: [0.2, 0.0, 0.06 * h(T, 8)], ...(r > 0.5 ? { bg: [-2.7, 0.35, -0.2] as Mb, bd: [-2.7, 0.35, -0.2] as Mb } : { bg: G.clap(cl), bd: G.clap(cl) }) }, 1), F("joie", "haut", "rire"))];
    }
    // ---------------------------------------------------------------- « Son rire »
    case "s8p1": {
      const P: V3 = [-0.25, 0, 5.4], k = k01(T, e.fort - 0.1, e.fort + 0.25), s = h(T, 17);
      return [pere(c, P, PI + 0.12, tient(T, P, PI + 0.12, EPETIT, { y: 0.015 * s, torse: mel(0.22, -0.2, k) + 0.05 * s, tete: [0.08 * h(T, 4), mel(0.1, -0.42, k) + 0.05 * s, 0.1 * h(T, 3)], bg: mixM([-0.62, -0.2, -1.4], [-0.5, 0.95, -0.7], k), bd: mixM([-0.62, -0.2, -1.4], [-0.5, 0.95, -0.7], k) }, 0, PETIT_E), F("joie", "haut", "rire", undefined, ["joues"]), { ouv: T % 0.3 < 0.17 ? 2 : 1, fg: 0.35 * s, fd: -0.35 * s, b: 0.12 * s, vif: true }), ...VOISINS.map(([x, z, st, ec], i) => { const k2 = k01(T, e.rit + 0.45 + i * 0.36, e.rit + 0.8 + i * 0.36), q: V3 = [x, 0, z], ry = PI + (x > 0 ? -0.35 : 0.35), cl = 0.5 + 0.5 * h(T, 14, i * 2); return acteur(`voisin${i}`, q, ry, ec, tient(T, q, ry, ec, { torse: 0.04 * h(T, 9, i), tete: [(x > 0 ? 0.25 : -0.25) * k2, 0.05, 0.08 * h(T, 5, i)], bg: mixM([-0.05, 0.08, -0.2], G.clap(cl), k2), bd: mixM([-0.05, 0.08, -0.2], G.clap(cl), k2) }, i), st, F(k2 > 0.5 ? "joie" : "grand", "haut", k2 > 0.5 ? "rire" : "o"), { figurant: true }); })];
    }
    case "s8p2": {
      const j = trajet([[0.95, 6.4], [0.72, 4.3]], T - u - 0.35, 2.6, { ry0: PI, ryFin: PI + 0.12 }), m = suit(j, T, EMAYA, () => 0, { amp: 1, haut: undefined }), ec = Math.max(e.ecoute - 0.35, j.t1), k = k01(T, ec, ec + 0.55), P: V3 = [-0.75, 0, 8.6], s = h(T, 15), q = u > 0.55 ? tient(T, m.p, m.ry, EMAYA, { torse: 0.02, tete: [-0.5 * k, 0.06, -0.12 * k], bg: mixM([-0.1, 0.1, -0.3], [-0.72, -0.4, -1.75], k), bd: [-0.05, 0.08, -0.2] }, 1) : m.pose;
      return [pere(c, P, PI - 0.1 + 0.5 * h(T, 3.2), tient(T, P, PI - 0.1 + 0.5 * h(T, 3.2), EPETIT, { y: 0.012 * s, torse: -0.12 + 0.05 * s, tete: [0, -0.35 + 0.05 * s, 0.1 * h(T, 3)], bg: [-1.4, 1.1, -0.3], bd: [-1.4, 1.1, -0.3] }, 0, PETIT_E), F("joie", "haut", "rire", undefined, ["joues"]), { ouv: T % 0.32 < 0.18 ? 2 : 1, fg: 0.4 * s, fd: -0.4 * s, etat: { glisse: true, fond: true } }), maya(c, m.p, m.ry, u > 0.55 && m.enMarche ? m.pose : q, k > 0.4 ? F("grand", "doux", "doux", [-0.7, 0]) : F("joie", "haut", "rire"))];
    }
    // ---------------------------------------------------------------- La cabane
    case "s9p1": case "s9p2": {
      // dos à dos, une lampe de poche entre eux
      const b = p === "s9p2", A: V3 = [-0.52, 0.06, 0.14], M: V3 = [0.5, 0.06, 0.02], ra = -0.86, rm = 0.86, k = b ? k01(T, e.c("s9p2") + 0.1, e.c("s9p2") + 0.6) : 0;
      const qa = { ...assisSur(T, 0.12, EPETIT, 0), torse: -0.06, tete: [0.2 + 0.12 * h(T, 1.4), -0.12 + 0.05 * h(T, 2.1), 0.05] as [number, number, number], bg: mixM([-0.62, 0.1, -0.6], [-0.95, 0.6, -0.4], k * (0.8 + 0.2 * h(T, 4))), bd: [-0.62, 0.1, -0.6] as Mb }, qm = { ...assisSur(T, 0.12, EMAYA, 1), torse: -0.04, tete: [mel(-0.25, -0.55, k), 0.08, 0.06 * h(T, 1.2)] as [number, number, number], bg: [-0.62, 0.02, -0.72] as Mb, bd: [-0.62, 0.02, -0.72] as Mb };
      return [pere(c, A, ra, qa, F(b ? "grand" : "haut", "haut", "sourire", [0.3, -0.5], ["joues"]), { posture: "assis", retrousse: true, etat: { touche: ["maya"] } }), maya(c, M, rm, qm, F("bas", "doux", b ? "ferme" : "doux", [-0.4, 0.3]), { posture: "assis", etat: { touche: ["petit"] } })];
    }
    case "s9p3": case "s9p4": {
      // il crache dans sa main, la tend, très sérieux ; elle met une seconde de trop, puis serre
      const A: V3 = [-0.62, 0.06, 0.1], M: V3 = [0.7, 0.06, 0.12], ra = 0.8, rm = -0.8, cr = fen(T, e.crache - 0.35, e.crache - 0.08, e.crache + 0.2, e.tend), te = k01(T, e.crache + 0.2, e.tend), se = k01(T, e.serre - 0.42, e.serre), sec = fen(T, e.serre, e.serre + 0.1, e.serre + 0.5, e.serre + 0.8) * h(T, 15) * 0.05, main: V3 = [0.02, 0.86 + sec, 0.12];
      const qa0 = talons(T, { torse: 0.04 + 0.06 * te, tete: [0.02, mel(-0.1, 0.18, cr), 0], bg: mixM([-0.5, 0.02, -0.7], [-0.72, -0.3, -1.35], cr) }), qa = saisir(A, ra, EPETIT, qa0, { g: main }, te), qm0 = talons(T, { torse: 0.03, bd: [0.3, 0.12, -1.25], tete: [-0.02, mel(0.1, 0.2, k01(T, e.aie, e.aie + 0.3)) - 0.06 * se, 0] }, 1), qm = saisir(M, rm, EMAYA, qm0, { d: [main[0] + 0.12, main[1], main[2]] }, se);
      return [pere(c, A, ra, qa, cr > 0.4 ? F("plisse", "colere", "o", [0.2, 0.7], ["joues"]) : F("grand", "plat", "ferme", [0.4, -0.3], ["joues"]), { posture: "genoux", retrousse: true, etat: { touche: ["maya"] } }), maya(c, M, rm, qm, p === "s9p3" ? F("normal", "doux", "doux", [-0.4, 0.3]) : se > 0.6 ? F("normal", "triste", "doux", [-0.5, 0.3], undefined, 1) : F("grand", "triste", "pince", [-0.4, 0.4], undefined, 1), { posture: "genoux", etat: { touche: ["petit"] } })];
    }
    // ---------------------------------------------------------------- Le soir
    case "s10p2": {
      const M: V3 = [-0.16, 0, -4.1], A: V3 = [-1.12, 0, -3.62], cible: V3 = [1.25 + bouton(42)[0], bouton(42)[1], -4.2], k = k01(T, e.appuie42 - 0.5, e.appuie42), ba = fen(T, e.baille, e.baille + 0.25, e.baille + 0.8, e.baille + 1.05), s = Math.sin(T * 1.8);
      return [pere(c, A, 0.35, tient(T, A, 0.35, EPETIT, { torse: 0.06, roulis: -0.12, tete: [0.1, mel(0.2, -0.25, ba) + 0.03 * s, -0.34], bg: [-0.1, 0.12, -0.2], bd: mixM([-0.1, 0.2, -0.2], [-1.15, 0.35, -1.2], 0.5 * ba) }, 0, PETIT_E), ba > 0.3 ? F("ferme", "haut", "o", undefined, ["joues"]) : F("plisse", "doux", "doux", [0, 0.3], ["joues"]), { ouv: ba > 0.3 ? 2 : 0, vif: true, etat: { touche: ["maya"] } }),
        maya(c, M, -0.05, saisir(M, -0.05, EMAYA, tient(T, M, -0.05, EMAYA, { torse: 0.02, tete: [mel(-0.45, -0.3, k), 0.22, 0.06], bd: [-0.25, 0.32, -0.75] }, 1), { g: cible }, k), F("bas", "triste", "ferme", [-0.4, 0.5]), { etat: { touche: ["petit"] } })];
    }
    case "s10p3": {
      // il lui fait au revoir, à moitié endormi ; les portes se ferment ; elle garde la main levée
      const k = k01(T, e.ferme + 0.55, e.ferme + 1.0), M: V3 = [1.08, 0, 1.15];
      return [pere(c, [-0.35, 0, -1.7], 0.15, tient(T, [-0.35, 0, -1.7], 0.15, EPETIT, { torse: 0.05, tete: [0.25, 0.08, -0.15], bd: [-2.2, 0.35 + 0.15 * h(T, 6), -0.5] }, 0, PETIT_E), F("plisse", "doux", "sourire", [0.4, 0], ["joues"]), { fd: 0.3 * h(T, 6) }),
        maya(c, M, -0.85, tient(T, M, -0.85, EMAYA, { torse: 0.04 * k, tete: [mel(-0.65, 0.35, k), mel(-0.02, 0.24, k), 0], bd: mixM([-1.95, 0.3 + 0.1 * h(T, 6), -0.75], [-0.1, 0.06, -0.2], k), bg: [-0.05, 0.07, -0.2] }, 1), k > 0.5 ? F("bas", "triste", "triste", [0.2, 0.4], undefined, 1) : F("normal", "triste", "doux", [-0.6, 0.1]))];
    }
    case "s11p1": case "s11p2": case "s11p3": case "s11p4": case "s11p5": {
      // il revient : quarante-deux ans, mais l'épi tout droit
      const P: V3 = [-0.42, 0, -0.35], M: V3 = [1.0, 0, 0.95], fin = p === "s11p5", vib = p === "s11p3" || p === "s11p4" ? 1 - k01(T, e.range - 0.25, e.range) : 0, le = p === "s11p3" ? k01(T, e.sonne - 0.25, e.sonne + 0.15) : p === "s11p4" ? 1 : 0, ra = p === "s11p4" ? k01(T, e.range - 0.1, e.range + 0.35) : fin ? 1 : 0, ac = fin ? 1 : p === "s11p4" ? k01(T, e.accroupi - 0.2, e.accroupi + 0.45) : 0;
      const q = p === "s11p1" ? pas(T, [-0.42, 0, -1.5], P, 0.05, 0.25, e.revient + 0.35, e.revient + 1.3, EPAPA, { tete: [mel(-0.1, 0.35, k01(u, 0.5, 1)), 0.05, 0.1 * h(T, 2.4)], bg: [-0.1, 0.12, -0.3], bd: [-0.25, 0.12, -0.6] }) : undefined;
      const voit = p === "s11p4" ? k01(T, e.regarde + 0.45, e.regarde + 0.75) : fin ? 1 : 0, ry = q ? q.ry : mel(0.25, 0.72, ac), sec = vib * 0.02 * h(T, 90);
      const haut: Partial<Pose> = { torse: 0.04, tete: [p === "s11p2" ? 0.12 : mel(0.05, 0.42 - 0.3 * ac, Math.max(voit, p === "s11p3" ? 1 - le : 0)), mel(mel(0.05, 0.42, le), 0.16 - 0.1 * ac, voit), 0.05], bd: mixM(mixM([-0.15, 0.12, -0.4], [-0.4 + sec, -0.28, -1.4 + sec], le), [0.18, 0.02, -0.75], ra), bg: [-0.08, 0.1, -0.25] };
      const deb = q ? q.pose : tient(T, P, ry, EPAPA, haut), gb: Pose = genou(T, { torse: 0.04, tete: [0.1, 0.02 + 0.03 * h(T, 3), 0.06], bg: fin ? mixM([-0.6, 0.1, -0.9], [-1.15, 0.2, -0.45], k01(T, e.dis + 0.6, e.dis + 1.1)) : [-0.6, 0.1, -0.9], bd: [-0.35, 0.05, -1.1] });
      const pose = ac <= 0 ? deb : ac >= 1 ? gb : melP(deb, gb, ac), J = p === "s11p1" ? k01(T, e.revient + 0.5, e.revient + 0.8) : 0, tj = p === "s11p5" ? k01(T, e.dis + 0.9, e.dis + 1.3) : 0;
      const fp: Face = p === "s11p1" ? F("normal", "haut", "doux", [0.3, 0]) : p === "s11p2" ? F("normal", "doux", "sourire", [0.3, 0]) : p === "s11p3" ? (le > 0.5 ? F("bas", "plat", "ferme", [-0.1, 0.8]) : F("grand", "haut", "ferme", [0.2, 0.3])) : voit > 0.5 ? F("normal", "doux", ac > 0.3 ? "sourire" : "doux", [0.5, 0.2]) : F("bas", "inquiet", "ferme", [-0.1, 0.8]);
      return [pere(c, q?.p ?? P, ry, pose, fp, { age: 42, epi: 1, dev: 0.24, choco: true, plume: true, tel: (p === "s11p3" || p === "s11p4") && ra < 0.75 ? "d" : p === "s11p1" || p === "s11p2" ? "d" : undefined, telOn: vib > 0.5 && le > 0.02 ? 1 : 0, posture: ac > 0.5 ? "genoux" : undefined, etat: { touche: ["maya"], enLair: ac > 0.02 && ac < 0.98 } }),
        maya(c, M, -0.7, tient(T, M, -0.7, EMAYA, { torse: mel(0.03, -0.02, J), tete: [-0.35, mel(-0.2, 0.0, ac), 0.05 * h(T, 2)], bg: mixM([-0.08, 0.08, -0.25], [-0.85, -0.3, -1.7], Math.max(J, tj)), bd: mixM([-0.08, 0.08, -0.25], [-0.85, -0.3, -1.7], tj) }, 1), tj > 0.4 ? F("grand", "haut", "sourire", [-0.5, 0], ["joues"], 1) : ac > 0.5 ? F("grand", "haut", "ferme", [-0.5, 0]) : F("grand", p === "s11p3" || p === "s11p4" ? "inquiet" : "haut", p === "s11p1" ? "o" : "ferme", [-0.5, -0.3]), { etat: { touche: ["papa"] } })];
    }
    case "s12p1": {
      // face à nous : le tableau tout allumé, une place entre eux ; ils nous invitent
      const k = k01(u, 0.25, 0.8), A: V3 = [-1.02, 0, -2.35], M: V3 = [1.08, 0, -2.2], b = 0.5 + 0.5 * h(T, 3.4);
      return [pere(c, A, 0.24, tient(T, A, 0.24, EPAPA, { torse: 0.02, tete: [0.02, 0.04, 0.05 * h(T, 1.7)], bg: mixM([-0.1, 0.1, -0.3], [-1.0, 0.34, -0.4 - 0.12 * b], k), bd: [-0.1, 0.12, -0.35] }), F("normal", "haut", "sourire"), { age: 42, epi: 1, dev: 0.24, choco: true, plume: true, vif: true }),
        maya(c, M, -0.24, tient(T, M, -0.24, EMAYA, { torse: 0.03, tete: [-0.02, 0.0, 0.06 * h(T, 2.2)], bd: mixM([-0.1, 0.1, -0.3], [-1.05, 0.28, -0.45 - 0.12 * b], k01(u, 0.1, 0.6)), bg: [-0.1, 0.1, -0.35] }, 1), F("grand", "haut", "sourire"))];
    }
    default: return [];
  }
}
/** Mélange de poses qui garde les pieds. */
function melP(a: Pose, b: Pose, k: number): Pose { const n = (x = 0, y = 0) => mel(x, y, k), ta = a.tete ?? [0, 0, 0], tb = b.tete ?? [0, 0, 0]; return { y: n(a.y, b.y), torse: n(a.torse, b.torse), roulis: n(a.roulis, b.roulis), tete: [n(ta[0], tb[0]), n(ta[1], tb[1]), n(ta[2], tb[2])], bg: mixM(a.bg, b.bg, k), bd: mixM(a.bd, b.bd, k), jg: mixM(a.jg, b.jg, k), jd: mixM(a.jd, b.jd, k), pg: n(a.pg, b.pg), pd: n(a.pd, b.pd) }; }

const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let M = memo.get(d); if (!M) memo.set(d, (M = new Map())); const v = M.get(T); if (v) return v;
  const p = plan(d, T), e = E(d), A = scene({ d, T, e, p, u: T - e.c(p) }); if (M.size > 400) M.clear(); M.set(T, A); return A;
}
export const teteDe = (d: Donnees, T: number, id: string): V3 => { const a = acteurs(d, T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 1.6, 0]; };
void AGES; void GAGS; void PH; void plante; void respire; void PLANTE;
