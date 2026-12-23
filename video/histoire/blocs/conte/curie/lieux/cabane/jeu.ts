/** Lieu « cabane » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import { bx, cy, sp, tube, type ListeO } from "../../../atelier/dessin";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { bavarde, type Donnees } from "../../../atelier/temps";
import { G, PI, alea, borne, debout, fen, k01, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, mainDe, plante, regarde, respire, saisir, suit, trajet, type Trajet } from "../../../physique/mouvement";
import { FOULE, GENS, LUEUR, MARIE, barbe, femme, tubeRadium } from "../../commun";
import { SEAUX, C1, CAISSE, COUPE1, ELEC, ETABLI, LIT, TUBE } from "./decor";
import { H, K, deb, type Seg } from "./coupe";
import { barre, coupelle, feuille, fiole, roche } from "./objets";
import { texFiole } from "./toile";
import { pq } from "../../../atelier/dessin";

export type Sq = ActeurM["sq"];
export type Jeu = { acts: ActeurM[] };
/** Chemise de nuit : la même Marie, robe claire. */
const NUITS: Style = { ...MARIE.labo, tenue: "chemise", haut: "#D9D2C4", bas: "#CFC8BA", c2: "#F2EDE2", c3: "#7A86A8", pied: "#7A5A78" };
const LABO = MARIE.labo;
const mal = (k: number): Face["traits"] => (k > 0.5 ? ["cernes"] : []) as Face["traits"];

/** Point repéré dans le corps (x gauche, y haut, z devant), pieds en `p`. */
export const loc = (p: V3, ry: number, v: V3, e = 1): V3 => [p[0] + (Math.cos(ry) * v[0] + Math.sin(ry) * v[2]) * e, p[1] + v[1] * e, p[2] + (-Math.sin(ry) * v[0] + Math.cos(ry) * v[2]) * e];
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const L3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
type O = { ry?: number; ech?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; roulis?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; figurant?: boolean; plus?: ActeurM["plus"]; touche?: string[]; y?: number };
/** Un personnage debout, pieds plantés. `g` / `d` : points du monde que touchent les mains. */
function pers(T: number, id: string, style: Style, face: Face, p: V3, o: O = {}): ActeurM {
  const ech = o.ech ?? 1, ry = o.ry ?? 0, gr = p[0] * 3 + p[2] * 5 + id.length;
  let q: Pose = { ...debout(T, gr), y: -0.012 - (o.y ?? 0), torse: o.torse ?? 0.02, roulis: o.roulis };
  if (o.bg) q.bg = o.bg;
  if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.08);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1);
  if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  q = plante(p, ry, ech, q);
  const opt = { figurant: o.figurant, plus: o.plus, ouv: o.ouv, etat: { touche: o.touche } } as Partial<ActeurM>;
  return style === LABO || style === NUITS ? femme(id, p, ry, ech, q, style, face, opt) : acteur(id, p, ry, ech, q, style, face, opt);
}
const marie = (T: number, face: Face, p: V3, o: O = {}) => pers(T, "marie", LABO, face, p, o);
const poilPierre = GENS.pierre.poil;
const pierre = (T: number, face: Face, p: V3, o: O = {}, style: Style = GENS.pierreLabo) => pers(T, "pierre", style, face, p, { ...o, plus: (L, sq, t) => { barbe(L, sq as never, poilPierre); o.plus?.(L, sq, t); } });
/** Deux petits reflets dans les yeux (le radium s'y voit). */
export const reflets = (L: ListeO, sq: Sq, k: number, c = LUEUR): void => { if (k > 0.05) for (const s of [-1, 1]) { sp(L, [s * 0.165 + 0.035, 0.475, 0.412], [0.05 * k, 0.055 * k, 0.012], c, "lum", undefined, sq.tete, 1.7); } };

// ------------------------------------------------------------------ La chambre
/** Marie endormie sur le côté, tournée vers la table de nuit. `oeil` 0..1 : un œil s'ouvre. */
export const DORT: V3 = [0.12, 0.86, 1.45], RX = -PI / 2 + 0.2;
export function dort(T: number, oeil: number, sourire: number, malade: number): ActeurM {
  const r = 0.012 * Math.sin(T * 1.5), re = 0.05 * oeil;
  const q: Pose = { ...debout(0), y: 0, torse: 0.03 + r, tete: [1.2 - re, 0.02 - r, 0.42], bg: [-0.02, 0.05, -0.12], bd: [-0.5 - r, -0.02, -0.72], jg: [-0.05, 0.02, 0.08], jd: [-0.08, 0.02, 0.1] };
  const f = F(oeil > 0.75 ? "bas" : oeil > 0.25 ? "plisse" : "ferme", sourire > 0.4 ? "doux" : malade > 0.5 ? "inquiet" : "plat", sourire > 0.5 ? "sourire" : sourire > 0.1 ? "doux" : malade > 0.5 ? "triste" : "ferme", [0.25, 0.1], ["cernes"] as Face["traits"]);
  return femme("marie", DORT, 0, 1, q, NUITS, f, { rx: RX, posture: "couche", etat: { enLair: true, glisse: true }, plus: (L, sq) => couette(L, sq.racine, r) });
}
/** Courtepointe bordée sur le corps couché (repère du corps). */
function couette(L: ListeO, M: M4, r: number): void {
  const C = ["#3F5A86", "#7A8FB4", "#53709C", "#C8B890"];
  bx(L, [0, 0.52, -0.02], [1.62, 1.72, 0.62 + r], "#48648F", "laine", undefined, M, undefined, false);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) bx(L, [-0.64 + i * 0.32, -0.16 + j * 0.32, 0.3 + r / 2], [0.3, 0.3, 0.03], C[(i * 2 + j * 3) % 4], "laine", [0, 0, 0.02 * (alea(i + j * 5) - 0.5)], M, undefined, false);
  bx(L, [0, 1.4, 0.0], [1.64, 0.2, 0.68 + r], "#EFE8D8", "tissu", undefined, M, undefined, false);
}
/** Assise au bord du lit, de face. `main` = où va la main gauche (0 : devant elle, 1 : sur la table de nuit). */
export const BORD: V3 = [0.72, 0, 0.75];
function auBord(T: number, face: Face, tete: [number, number, number], tube: "deux" | "pose" | "libre", k = 1): ActeurM {
  let q = assisSur(T, LIT.h, 1, 1);
  const ry = PI / 2, devantElle = loc(BORD, ry, [0.1, tube === "deux" ? 1.38 : 1.5, 0.62]), pose: V3 = [TUBE[0], TUBE[1] + 0.12, TUBE[2] + 0.02];
  q.torse = tube === "deux" ? 0.06 : mel(0.06, 0.14, k); q.tete = tete; q = respire(q, T, 1, 0.05);
  q = tube === "deux" ? saisir(BORD, ry, 1, q, { g: [devantElle[0], devantElle[1], devantElle[2] - 0.09], d: [devantElle[0], devantElle[1] - 0.06, devantElle[2] + 0.1] }) : saisir(BORD, ry, 1, q, { g: L3(devantElle, pose, k) });
  return femme("marie", BORD, ry, 1, q, NUITS, face, { assise: true, posture: "assis", plus: (L, sq, t) => { if (tube !== "libre") tubeRadium(L, tenuTube(sq, tube), t, 0.7, tube === "deux" ? 0.7 : 0.8); reflets(L, sq, tete[1] < 0.3 ? 1 : 0); } });
}
/** Tube serré entre les doigts : vertical, au bout de la main gauche. */
export const tenuTube = (sq: Sq, m: "deux" | "pose"): M4 => { const g = pt(mainDe(sq, "g"), [0, 0.03, 0.09]); if (m === "pose") return tr(null, g); const d = pt(mainDe(sq, "d"), [0, 0.03, 0.09]); return tr(null, [(g[0] + d[0]) / 2 + 0.03, Math.max(g[1], d[1]) + 0.1, (g[2] + d[2]) / 2]); };

// ------------------------------------------------------------------ Remuer le chaudron
/** Où se tenir pour remuer le chaudron `C` en regardant dans la direction `ry`. */
export const poste = (C: V3, ry: number): V3 => { const q = loc([0, 0, 0], ry, [0.8, 0, 1.05]); return [C[0] - q[0], 0, C[2] - q[2]]; };
type Rem = { ry: number; vite?: number; fat?: number; face: Face; tete?: [number, number, number]; entre?: number; C?: V3 };
/** Même geste, tous les jours : la barre tourne dans la pâte ; `fat` 0..1 = de plus en plus lourd ; `entre` 0..1 : la barre passe de la verticale au chaudron. */
export function remue(T: number, o: Rem): ActeurM {
  const C = o.C ?? C1, p = poste(C, o.ry), fat = o.fat ?? 0, a = (T * 2 * PI) / (o.vite ?? 1.55), c = Math.cos(a), s = Math.sin(a), e = o.entre ?? 1;
  const bas = L3([-0.66, 0.06, 0.5], [0.98 + 0.2 * c, 0.78, 1.06 + 0.2 * s], e), haut = L3([-0.66, 2.96, 0.42], [-1.22 - 0.05 * c, 2.5 - 0.12 * fat, 0.3 - 0.06 * s], e);
  const A = loc(p, o.ry, L3(haut, bas, mel(0.42, 0.357, e))), B = loc(p, o.ry, L3(haut, bas, 0.6)), kg = k01(e, 0.35, 0.95);
  const torse = mel(0.03, 0.33 + 0.07 * s + 0.1 * fat, e), t = o.tete ?? [0.3, 0.06, 0];
  return marie(T, o.face, p, { ry: o.ry, torse, roulis: -0.05 * c * e, tete: [t[0], t[1] - torse * 0.55 + 0.1 * fat, t[2]], d: A, g: B, kg, fort: 0.1 + 0.3 * fat, bg: [0.15, 0.1, -0.2], plus: (L, sq) => { const h = pt(mainDe(sq, "d"), [0, 0.02, 0.04]), b = loc(p, o.ry, bas), dir: V3 = [h[0] - b[0], h[1] - b[1], h[2] - b[2]], n = Math.hypot(...dir), l = 2.92; barre(L, [b[0] + (dir[0] / n) * l, b[1] + (dir[1] / n) * l, b[2] + (dir[2] / n) * l], b); } });
}

// ------------------------------------------------------------------ Trajets
const mem = new WeakMap<Donnees, ReturnType<typeof faire>>();
function faire(d: Donnees) {
  return {
    ostwaldCour: trajet([[8.4, 3.0], [4.6, 3.0], [2.4, 1.7], [2.0, -0.4]], deb(d, "CAB-1") - 2.1, 1.7, { ry0: -PI / 2 }),
    ostwald: trajet([[10.2, 1.0], [7.9, 1.0], [6.4, 1.1], [5.15, 1.2]], deb(d, "CAB-2") - 0.25, 1.95, { ry0: -PI / 2, ryFin: -PI / 2 }),
    marie6: trajet([[-1.0, -4.29], [-2.5, -4.29]], K(d).deuxieme - 1.1, 2.4, { ry0: -PI / 2, ryFin: -0.35 }),
  };
}
export const chemins = (d: Donnees): Record<"ostwaldCour" | "ostwald" | "marie6", Trajet> => mem.get(d) ?? (mem.set(d, faire(d)), mem.get(d)!);

const SAVANT = (i: number): Style => ({ ...GENS.savant, haut: FOULE.haut[i % 7], poil: FOULE.poil[(i * 2 + 1) % 6], peau: FOULE.peau[i % 4] });
const DOUX = F("normal", "doux", "doux"), SERIEUX = F("normal", "plat", "ferme");
const OST: V3 = [4.75, 0, 2.25];

function joue(d: Donnees, T: number): Jeu {
  const s: Seg = H.seg(d, T), [a, b] = H.bornes(d, s), k = K(d), u = T - a, J = (...acts: ActeurM[]): Jeu => ({ acts });
  switch (s) {
    // ================================================================= Ouverture
    case "OUV-1": case "OUV-1B": return J(dort(T, 0, 0, 0));
    case "OUV-2": return J(dort(T, k01(T, a + 0.12, a + 0.42), k01(T, k.joli - 0.3, k.joli + 0.15), 0));
    case "OUV-3": return J(dort(T, 0, 0.3 * (1 - k01(T, k.truc + 0.4, k.malade)), k01(T, k.malade - 0.3, k.malade + 0.2)));
    case "OUV-4": { const lv = k01(T, k.curie - 0.35, k.curie + 0.1); return J(auBord(T, F(lv > 0.5 ? "normal" : "bas", "doux", lv > 0.6 ? "sourire" : "doux", [0, mel(0.3, 0, lv)], ["cernes"] as Face["traits"]), [mel(-0.05, 0.12, lv), mel(0.3, -0.03, lv), 0.06], "deux")); }
    case "OUV-5": case "OUV-6": return J(dort(T, 0, 0, 0));
    case "OUV-7": return J(dort(T, 0, 0.3, 0));
    // ================================================================= Le hangar, vu par Ostwald
    case "CAB-1": { const j = suit(chemins(d).ostwaldCour, T, 1.02, undefined, { haut: { bg: [0.35, 0.18, -0.5] } }); j.pose = { ...j.pose, tete: [0.55, -0.12, 0] }; return J(acteur("ostwald", j.p, j.ry, 1.02, j.pose, GENS.ostwald, F("normal", "haut", "ferme"), { plus: (L, sq) => barbe(L, sq as never, GENS.ostwald.poil) })); }
    case "CAB-2": {
      const j = suit(chemins(d).ostwald, T, 1.02), ar = k01(T, k.visiter - 0.55, k.visiter - 0.1), q = { ...j.pose, tete: [mel(0.0, 0.42 * Math.sin((T - k.visiter) * 3.4), ar), mel(0, -0.12, ar), 0] as [number, number, number] };
      return J(acteur("ostwald", j.p, j.ry, 1.02, q, GENS.ostwald, F(ar > 0.4 ? "grand" : "normal", ar > 0.4 ? "haut" : "plat", ar > 0.6 ? "o" : "ferme"), { plus: (L, sq) => barbe(L, sq as never, GENS.ostwald.poil) }), pierre(T, DOUX, [2.6, 0, 3.5], { ry: 1.35, regard: [j.p[0], 2.3, j.p[2]], bd: G.paume(0.2), bg: [0.1, 0.1, -0.2] }), marie(T, DOUX, [1.2, 0, 2.6], { ry: 1.45, regard: [j.p[0], 2.3, j.p[2]], bg: [-0.5, -0.35, -1.0], bd: [-0.5, -0.35, -1.0] }));
    }
    case "CAB-3": {
      const cherche = Math.sin(u * 5.2) * (1 - k01(T, k.blague - 0.35, k.blague - 0.05)), rit = k01(T, k.blague - 0.2, k.blague + 0.05);
      return J(ostwald(T, F(rit > 0.5 ? "joie" : "grand", "haut", rit > 0.5 ? "rire" : "o", [0.35 * cherche, 0]), { tete: [0.62 * cherche, mel(-0.04, -0.14 + 0.05 * Math.sin(T * 15), rit), 0.05], bd: mixM([-0.2, 0.1, -0.3], G.quoi(), rit), bg: mixM([-0.2, 0.1, -0.3], G.quoi(-0.1), rit), ouv: rit > 0.5 ? 2 : 0, torse: -0.06 * rit }));
    }
    case "CAB-4": {
      const non = 0.2 * Math.sin(u * 8.5) * fen(T, a + 0.12, a + 0.3, b - 0.25, b - 0.05), cli = Math.abs(u - 0.62) < 0.07;
      return J(marie(T, F(cli ? "ferme" : "normal", "plat", "ferme"), [1.25, 0, 3.05], { ry: 1.58, tete: [0.02 + non, 0.03, 0], bg: [-0.12, 0.05, -0.3], bd: G.hanche() }), pierre(T, F(cli ? "ferme" : "normal", "plat", "ferme"), [1.05, 0, 1.28], { ry: 1.36, tete: [0.1 + non * 0.9, 0.05, 0.03], bg: [-0.15, 0.08, -0.3], bd: [-0.15, 0.08, -0.3] }));
    }
    case "CAB-5": {
      const g = Math.sin(T * 5), par = bavarde(T, a + 0.05, k.finEcurie, 2);
      return J(ostwald(T, F(T > k.ecurie - 0.05 ? "joie" : "normal", "haut", par ? "rire" : "sourire", [0, 0]), { ry: -0.72, tete: [0.12 * Math.sin(T * 3.1), -0.02 + 0.04 * g, 0], bd: [-0.95 - 0.16 * g, 0.42, -0.95], bg: [-0.2, 0.14, -0.35 + 0.1 * g], ouv: par }));
    }
    case "CAB-6": return J(ostwald(T, F("grand", "haut", T > k.patates ? "rire" : "o", [0, 0.3]), { p: [-4.5, 0, 0.36], ry: 0.06, torse: 0.1, tete: [0.0, 0.2, 0.02], bg: [0.1, 0.12, -0.5], bd: [0.1, 0.12, -0.5], ouv: T > k.patates ? 1 : 0 }));
    case "CAB-7": { const q = SEAUX[0], u7 = 0.12 * Math.sin((T - k.fuit) * 7) * fen(T, k.fuit - 0.1, k.fuit, k.fuit + 0.4, k.fuit + 0.6); return J(marie(T, F("normal", "inquiet", "pince", [-0.1, 0.35]), [q[0] + 0.15, 0, q[2] - 1.25], { ry: 0.02, torse: 0.66, tete: [-0.25, 0.02 + u7, 0.1], bg: [-0.62, 0.06, -0.5], bd: [-0.62, 0.06, -0.5] })); }
    case "CAB-8": {
      const sau = k01(T, k.partout - 0.1, k.partout + 0.18), M: V3 = [-4.6, 0, 0.42], t = pt(tr(null, [0, 0, 0]), [0, 0, 0]); void t;
      return J(marie(T, F("grand", "inquiet", "o", [0, 0.2]), M, { ry: 0.1, torse: 0.4, tete: [0.42, -0.18 + 0.05 * Math.sin(T * 7), 0], g: [-4.28, 1.27, 1.32], d: [-4.98, 1.27, 1.26], fort: 0.3 }),
        pierre(T, F("grand", "haut", "rire", [0, -0.2]), [-2.45, 0, 2.25], { ry: -0.35, tete: [0.12, -0.42, 0], bd: [mel(-2.3, -2.9, sau), -0.08, -0.2], bg: [mel(-1.8, -2.6, sau), 0.1, -0.4], torse: -0.03, ouv: 1, y: 0.05 * (1 - sau) }));
    }
    // ================================================================= Les chaudrons
    case "CHA-1": { const e = k01(T, k.passe + 0.05, k.journees + 0.35); return J(remue(T, { ry: 0, entre: e, face: F("normal", "plat", "ferme"), tete: [mel(0.12, 0.3, e), 0.06, 0] })); }
    case "CHA-2": return J(remue(T, { ry: 0.35, face: F("bas", "plat", "ferme", [0.1, 0.2], ["sueur"] as Face["traits"]), tete: [0.24, 0.12, 0] }));
    case "CHA-3": {
      const p: V3 = [1.65, 0, 2.1], rr = 0.35 * Math.sin(u * 1.5), m: V3 = loc(p, 0.1, [0.02, 1.49, 0.76]);
      return J(marie(T, F("bas", "doux", "ferme", [0, 0.25]), p, { ry: 0.1, torse: 0.1, tete: [0.05, 0.22, 0.05], g: [m[0] + 0.16, m[1] - 0.06, m[2]], d: [m[0] - 0.16, m[1] - 0.06, m[2]], plus: (L, sq) => { const g = pt(mainDe(sq, "g"), [0, -0.02, 0.05]), h = pt(mainDe(sq, "d"), [0, -0.02, 0.05]); caillou(L, [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2 + 0.17, (g[2] + h[2]) / 2 + 0.03], 0.42, 0.4 + rr); } }));
    }
    case "CHA-4": return J(remue(T, { ry: 0, face: F("normal", "plat", "force"), tete: [0.22, 0.02, 0] }));
    case "CHA-5": return J(remue(T, { ry: -0.55, fat: 0.35, face: F("plisse", "colere", "pince", [0, 0], ["sueur"] as Face["traits"]), tete: [0.3, 0.05, 0] }));
    case "CHA-6": return J(remue(T, { ry: 0.5, fat: 0.7, vite: 1.9, face: F("plisse", "inquiet", "pince", [0, 0], ["joues", "cernes"] as Face["traits"]), tete: [0.2, 0.1, 0] }));
    case "CHA-7": {
      const p: V3 = [CAISSE.p[0], 0, CAISSE.p[2] + 0.06], ry = 0.2, tb = k01(T, a + 0.15, a + 1.0), es = fen(T, a + 0.25, a + 0.7, a + 1.5, a + 2.0);
      let q = assisSur(T, CAISSE.s[1], 1, 2); q.torse = mel(0.12, 0.34, tb); q.roulis = 0.05 * tb; q.bg = [-0.62, 0.02, -0.55]; q.bd = [-0.62, 0.02, -0.55];
      q.tete = [mel(0.05, 0.12, tb), mel(0.05, 0.16, tb) + 0.04 * Math.sin(T * 2.2), mel(0, 0.14, tb)]; q = respire(q, T, 2, 0.45);
      const front = pt(femme("x", p, ry, 1, q, LABO, SERIEUX).sq.tete, [-0.3, 0.74, 0.46]); q = saisir(p, ry, 1, q, { d: front }, es);
      return J(femme("marie", p, ry, 1, q, LABO, F(tb > 0.6 ? "ferme" : "plisse", "triste", "o", [0, 0.1], ["sueur", "cernes"] as Face["traits"]), { assise: true, posture: "assis" }));
    }
    case "CHA-8": {
      const p: V3 = [0, 0, 2.6], o = 0.5 + 0.5 * Math.sin(u * 3.2), g = loc(p, 0, [0.2, 1.36, 0.8]), h = loc(p, 0, [-0.2, 1.36, 0.8]);
      return J(marie(T, F("bas", "triste", "ferme", [0, 0.3], ["cernes"] as Face["traits"]), p, { torse: 0.16, tete: [0.0, 0.26, 0.04], g: [g[0] + 0.03 * o, g[1] + 0.03 * o, g[2]], d: [h[0] - 0.03 * o, h[1] + 0.03 * o, h[2]] }));
    }
    case "CHA-9": { const lv = k01(T, k.tonnes2 - 0.1, k.tonnes2 + 0.25); return J(marie(T, F("grand", "inquiet", lv > 0.5 ? "o" : "ferme", [0, 0]), [0, 0, 2.6], { ry: mel(0, 0.5, lv), torse: 0.05, tete: [mel(0, 0.75, lv), mel(0.1, -0.3, lv), 0], bg: mixM([-0.3, 0.1, -0.5], [-0.1, 0.16, -0.2], lv), bd: mixM([-0.3, 0.1, -0.5], [-0.1, 0.16, -0.2], lv), figurant: false })); }
    // ================================================================= 1898
    case "POL-1": {
      const M: V3 = [-2.5, 0, -4.18], f = loc(M, 0.25, [0.66, 2.3, 0.72]), t = 0.12 * Math.sin(u * 1.6);
      return J(marie(T, F("plisse", "haut", "pince", [0.1, 0]), M, { ry: 0.25, torse: 0.1, tete: [0.2, -0.06, 0.08 + t * 0.3], g: [f[0], f[1], f[2]], bd: [-0.55, 0.0, -0.9], plus: (L, sq) => fiole(L, tr(null, pt(mainDe(sq, "g"), [0, -0.05, 0.08]), [0, 0, t]), "#C89A4A", 0.45, 0.95) }));
    }
    case "POL-2": { const M: V3 = [-2.2, 0, -4.1], e = k01(T, a + 0.1, k.paye - 0.9), x = mel(-3.3, -2.92, e), y = 1.36 + 0.02 * Math.sin(T * 23) * (e < 1 ? 1 : 0); return J(marie(T, F("bas", "doux", "ferme", [0, 0.3]), M, { ry: -0.05, torse: 0.3, tete: [mel(-0.2, 0.3, k01(T, k.paye - 0.25, k.paye)), 0.12, 0], d: [x, y, -3.2 + 0.02 * Math.cos(T * 19)], bg: [-0.75, 0.1, -1.0], plus: plume })); }
    case "POL-3": {
      const e = k01(T, a, a + 0.7), c: V3 = [COUPE1[0], 1.45, COUPE1[2]];
      return J(marie(T, F("grand", "haut", e > 0.6 ? "sourire" : "o", [0.1, 0.1]), [-2.86, 0, -4.16], { ry: 0.55, torse: mel(0.2, 0.36, e), tete: [0.12, 0.05, 0.05], bg: [-0.1, 0.02, -0.5], bd: [-0.5, 0, -1.2], plus: (L, sq) => reflets(L, sq, e, "#FFE9B0") }), pierre(T, F("grand", "haut", e > 0.7 ? "sourire" : "o", [-0.1, 0.1]), [-0.94, 0, -4.16], { ry: -0.55, torse: mel(0.16, 0.34, e), tete: [-0.12, 0.05, -0.05], bg: [-0.5, 0, -1.1], bd: [-0.1, 0.02, -0.5], regard: undefined, plus: (L, sq) => reflets(L, sq, e, "#FFE9B0") })); void c;
    }
    case "POL-4": {
      const p: V3 = [-2.45, 0, -4.18], e = k01(T, k.appelle + 0.1, k.polonium + 0.42), g = loc(p, 0.12, [0.3, 1.39, 0.78]), h = loc(p, 0.12, [mel(-0.22, 0.2, e), 1.36 + 0.02 * Math.sin(T * 21), 0.9]);
      return J(marie(T, F("bas", "doux", e > 0.85 ? "sourire" : "langue", [0.05, 0.3]), p, { ry: 0.12, torse: 0.14, tete: [0.08, 0.2, 0.08], g, d: h, plus: (L, sq) => { const q = pt(mainDe(sq, "g"), [0, -0.12, 0.1]); fiole(L, tr(null, [q[0] - 0.36, q[1] + 0.27, q[2] + 0.06], [0, 0.12, -PI / 2]), "#C89A4A", 0.7, 1.35); pq(L, [q[0] - 0.06, q[1] + 0.27, q[2] + 0.3], [0.68, 0.254], texFiole("Polonium", borne((T - k.appelle - 0.1) / (k.polonium + 0.42 - k.appelle - 0.1))), { r: [0, 0.12, 0], rug: 0.9 }); plume(L, sq); } }));
    }
    case "POL-5": {
      const p: V3 = [-2.1, 0, -4.1], e = k01(T, k.pays - 0.15, k.pays + 0.35), w = (T - a) * 3.1, h: V3 = [-2.2 + 0.32 * Math.cos(w), 1.37, -3.18 + 0.2 * Math.sin(w * 1.3)];
      return J(marie(T, F(e > 0.4 ? "normal" : "bas", "doux", e > 0.4 ? "sourire" : "doux", [0, mel(0.3, 0, e)], (e > 0.7 ? [] : []) as Face["traits"], e > 0.8 ? 1 : 0), p, { ry: 0.02, torse: mel(0.1, 0.2, e), tete: [0.04, mel(0.2, -0.1, e), 0.05], d: L3(h, [-2.42, 1.36, -3.35], e), g: [-1.62, 1.26, -3.4], plus: crayon }));
    }
    case "POL-6": {
      const v = k01(T, k.deuxieme - 0.35, k.deuxieme - 0.05), w = k01(T, a, a + 0.25), j = suit(chemins(d).marie6, T, 1);
      const q: Pose = { ...j.pose, tete: [mel(0, -0.35, v), 0.05, 0], bg: mixM(mixM(j.pose.bg, [-0.55, 0.02, -1.6], w), [-1.7, -0.2, -1.4], v), bd: mixM(mixM(j.pose.bd, [-0.55, 0.02, -1.6], w), [-1.7, -0.2, -1.4], v) };
      return J(femme("marie", j.p, j.ry, 1, q, LABO, F("grand", "haut", v > 0.4 ? "rire" : "o", [0, 0]), { ouv: v > 0.4 ? 1 : 0 }), pierre(T, F("grand", "haut", v > 0.3 ? "rire" : "o", [0, 0.1]), [-4.5, 0, -4.2], { ry: 0.2, torse: mel(0.2, 0.05, v), tete: [mel(0.15, 0.4, v), 0.1, 0], g: [ELEC[0] + 0.44, 1.78, ELEC[2] - 0.12], kg: 0.75 + 0.25 * v, bd: mixM([-0.5, 0.1, -1.0], G.victoire(0.5), v), ouv: v > 0.3 ? 2 : 0 }));
    }
    case "POL-7": return J(marie(T, F("grand", "haut", "doux", [0, 0.15]), [-2.35, 0, -4.18], { ry: 0.3, torse: 0.34, tete: [0.12, 0.06, 0.05], bg: [-0.5, 0, -1.2], bd: [-0.5, 0, -1.2], plus: (L, sq) => reflets(L, sq, 0.8) }));
    // ================================================================= Elle y retourne
    case "RET-1": {
      const mo = k01(T, k.montrer - 0.75, k.montrer - 0.3), hoche = 0.14 * Math.sin((T - k.pas2) * 9) * fen(T, k.pas2 - 0.2, k.pas2, k.pas2 + 0.6, k.pas2 + 0.8), S1: V3 = [1.35, 0, 2.75], tap = 0.06 * Math.max(0, Math.sin((T - k.montrer) * 11)) * k01(T, k.montrer - 0.1, k.montrer);
      return J(marie(T, F(T > k.montrer ? "bas" : "normal", T > k.montrer ? "colere" : "inquiet", T > k.montrer ? "pince" : "ferme", [0.2, 0]), [-0.55, 0, 2.95], { ry: PI / 2 - 0.8, tete: [0.2, 0.1 * mo, 0], bg: [-0.2, 0.08, -0.4], bd: [-0.2, 0.08, -0.4] }),
        pers(T, "savant1", SAVANT(2), F("normal", "haut", "ferme", [-0.1, 0]), S1, { ry: -PI / 2 + 0.8, tete: [-0.2 + hoche, -0.02, 0], bd: mixM([-0.9, -0.5, -1.6], [-1.12 + tap, -0.02, -0.25], mo), bg: [-0.9, -0.5, -1.6], plus: (L, sq) => barbe(L, sq as never, SAVANT(2).poil, "longue") }), pers(T, "savant2", { ...SAVANT(5), acc: ["noeud", "lunettes"] }, F("normal", "haut", "pince"), [0.45, 0, 0.75], { ry: -0.1, tete: [hoche * 0.8, 0.03, 0], bg: [0.3, -0.02, -0.4], bd: [0.3, -0.02, -0.4], figurant: true }));
    }
    case "RET-2": { const e = k01(T, k.retourne - 0.25, k.retourne + 0.05); return J(remue(T, { ry: 0.25, entre: 0.0, face: F(e > 0.4 ? "normal" : "bas", "colere", "pince"), tete: [mel(-0.3, 0.05, e), mel(0.24, -0.02, e), 0], fat: 0.2 })); }
    case "RET-3": { const e = k01(T, k.fatigue - 0.5, k.fatigue + 0.2); return J(remue(T, { ry: 0.12, fat: mel(0.6, 1, e), vite: 2.3, face: F(e > 0.6 ? "ferme" : "plisse", e > 0.5 ? "triste" : "inquiet", e > 0.5 ? "o" : "pince", [0, 0.1], ["sueur", "cernes"] as Face["traits"]), tete: [0.24, mel(0.02, 0.12, e), 0.08 * e] })); }
    // ================================================================= 1902 : la poussière
    case "POU-1": { const e = k01(T, k.annoncent - 0.35, k.annoncent + 0.05); return J(marie(T, F("normal", "doux", e > 0.4 ? "sourire" : "doux"), [-2.35, 0, -4.18], { ry: 0.05, torse: 0.04, tete: [mel(-0.25, 0.02, e), -0.02, 0], g: [-2.15, 1.62, -3.35], bd: [-0.2, 0.1, -0.3] }), pierre(T, F("normal", "doux", "sourire"), [-4.15, 0, -4.18], { ry: 0.12, tete: [mel(0.35, 0.05, e), 0, 0], bg: [-0.25, 0.08, -0.4], bd: mixM([-0.2, 0.08, -0.3], [-1.15, 0.35, -0.5], e) }),
      pers(T, "savant1", SAVANT(1), SERIEUX, [-5.55, 0, -0.9], { ry: PI - 0.5, figurant: true }), pers(T, "savant2", SAVANT(3), SERIEUX, [0.55, 0, -1.9], { ry: PI + 0.9, figurant: true })); }
    case "POU-2": { const e = k01(T, a + 0.12, a + 0.55); return J(marie(T, F(e > 0.5 ? "grand" : "bas", "haut", e > 0.6 ? "sourire" : "doux", [0.1, 0.2]), [-2.86, 0, -4.16], { ry: 0.5, torse: 0.26, tete: [0.1, 0.08, 0.05], g: [mel(COUPE1[0], -2.5, e), mel(1.6, 1.42, e) + 0.32 * Math.sin(PI * e), -3.12], bd: [-0.5, 0, -1.1], plus: (L, sq) => { const h = pt(mainDe(sq, "g"), [0, -0.04, 0.05]); cy(L, [h[0], h[1] - 0.1, h[2]], [0.4, 0.05, 0.4], "#C8963C", "metal", [0, 0, 0.5 * e], null, undefined, false); sp(L, [h[0], h[1] - 0.05, h[2]], [0.09, 0.09, 0.09], "#8A6420", "metal"); reflets(L, sq, e); } }),
      pierre(T, F("grand", "haut", e > 0.6 ? "rire" : "o", [-0.1, 0.2]), [-0.94, 0, -4.16], { ry: -0.55, torse: 0.28, tete: [-0.1, 0.08, -0.05], bg: [-0.5, 0, -1.1], bd: [-0.5, 0, -1.1], plus: (L, sq) => reflets(L, sq, e) })); }
    case "POU-3": return J(pierre(T, F("plisse", "haut", "pince", [0, 0.3]), [-3.72, 0, -4.2], { ry: -0.42, torse: 0.2, tete: [-0.15, 0.12, 0], bg: [-0.4, 0, -0.9], bd: [-0.4, 0, -0.9] }));
    case "POU-4": return J(marie(T, F("bas", "doux", "sourire", [0, 0.3]), [2.7, 0, 4.45], { ry: -0.8, torse: 0.16, tete: [-0.1, 0.24, 0], bg: [-0.45, -0.1, -0.9], bd: [-0.45, -0.1, -0.9] }));
    case "POU-5": {
      const n = k01(T, k.eteint, k.eteint + 0.3), t = k01(T, k.eteint + 0.25, k.eteint + 0.9);
      return J(marie(T, F("grand", "haut", n > 0.5 ? "rire" : "doux", [0, -0.1]), [-2.55, 0, -1.5], { ry: 0.6, tete: [mel(0.4, -0.75, t), mel(0, -0.16, t), 0], bg: mixM([-0.3, 0.1, -0.5], [-0.95, 0.4, -1.3], t), bd: mixM([-0.3, 0.1, -0.5], [-0.95, 0.4, -1.3], t), ouv: 0 }), pierre(T, F("normal", "doux", "sourire", [0, 0]), [-0.55, 0, -2.55], { ry: -1.2, tete: [mel(-0.2, 0.55, t), mel(0.1, -0.14, t), 0], d: [-1.14, 1.62, -2.62], kd: 1 - k01(T, k.eteint + 0.25, k.eteint + 0.6), bg: [-0.2, 0.08, -0.3] }));
    }
    case "POU-6": return J(marie(T, F("grand", "haut", T > k.noir - 0.1 ? "rire" : "o", [0.1, -0.1]), [-2.7, 0, -1.45], { ry: PI - 0.12, tete: [0.1 * Math.sin(u * 1.2), -0.14, 0.05], bg: [-1.5, -0.42, -1.75], bd: [-1.5, -0.42, -1.75], ouv: 0, plus: (L, sq) => reflets(L, sq, 1.15) }), pierre(T, F("grand", "haut", "sourire", [-0.1, -0.1]), [-1.3, 0, -1.05], { ry: PI + 0.25, tete: [-0.12, -0.1, -0.05], plus: (L, sq) => reflets(L, sq, 1) }));
    case "POU-7": {
      const p: V3 = [1.6, 0, 2.1], m = loc(p, -0.1, [0, 1.52, 0.7]), s1 = 0.02 * Math.sin(T * 2);
      return J(marie(T, F(T > k.chauffe + 0.35 ? "ferme" : "bas", "doux", "sourire", [0, 0.25], ["joues"] as Face["traits"]), p, { ry: -0.1, torse: 0.08, tete: [0.02, 0.2, 0.08], g: [m[0] + 0.2 + s1, m[1], m[2]], d: [m[0] - 0.2 - s1, m[1], m[2]], plus: (L, sq) => { const q = coupeTenue(sq); coupelle(L, tr(null, q), 1.5); sp(L, [q[0], q[1] + 0.17, q[2]], [0.13, 0.07, 0.13], LUEUR, "lum", undefined, null, 1.5); } }));
    }
    // ================================================================= La poche
    case "POC-1": case "POC-2": return J(...poche(d, T, s));
    // ================================================================= La veilleuse
    case "VEI-1": {
      const pose = k01(T, k.cote - 0.55, k.lit - 0.15), lache = k01(T, k.lit + 0.05, k.veilleuse - 0.1), s1 = k01(T, k.veilleuse - 0.25, k.veilleuse + 0.1);
      const fa = F(T < k.cote ? "normal" : "bas", "doux", s1 > 0.4 ? "sourire" : "doux", [0.2, 0.2], ["cernes"] as Face["traits"]);
      return J(auBord(T, fa, [mel(0.1, 0.62, pose), mel(0.22, 0.24, pose), 0.05], lache > 0.02 ? "libre" : "pose", lache > 0.02 ? 1 - 0.75 * lache : pose));
    }
    case "VEI-2": return J(dort(T, 0, 0.3 * (1 - k01(T, k.dangereux - 0.6, k.dangereux)), k01(T, k.dangereux - 0.2, k.dangereux + 0.2)));
    case "VEI-3": return J(dort(T, 0, 0, 0));
  }
  return J();
}
/** Ostwald, debout au même endroit (ou ailleurs avec `p`). */
function ostwald(T: number, face: Face, o: O & { p?: V3 }): ActeurM {
  return pers(T, "ostwald", GENS.ostwald, face, o.p ?? OST, { ry: -1.05, ech: 1.02, ...o, plus: (L, sq) => barbe(L, sq as never, GENS.ostwald.poil) });
}
/** Gros caillou de pechblende, facettes et éclats métalliques, tourné de `r`. */
function caillou(L: ListeO, p: V3, e: number, r: number): void {
  const M = tr(null, p, [0.3, r, 0.2]);
  bx(L, [0, 0, 0], [e, e * 0.72, e * 0.8], "#33312E", "pierre", [0.2, 0.3, 0.1], M, undefined, false); bx(L, [0.1 * e, 0.1 * e, 0.12 * e], [e * 0.74, e * 0.66, e * 0.7], "#45423C", "pierre", [0.6, -0.4, 0.3], M, undefined, false); bx(L, [-0.2 * e, -0.05 * e, 0.16 * e], [e * 0.56, e * 0.5, e * 0.5], "#2A2826", "pierre", [-0.3, 0.7, 0.5], M, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [(alea(i) - 0.5) * 0.8 * e, (alea(i * 3) - 0.3) * 0.62 * e, 0.36 * e + 0.12 * e * alea(i * 5)], [0.09 * e, 0.05 * e, 0.07 * e], i % 3 ? "#C8C4B8" : "#E8D8A0", "metal", [alea(i) * 2, alea(i * 7) * 3, 0], M, undefined, false);
}
/** Porte-plume dans la main droite, bec vers le papier. */
const plume = (L: ListeO, sq: Sq): void => { const h = pt(mainDe(sq, "d"), [0, -0.02, 0.07]); tube(L, [h[0] - 0.12, h[1] + 0.34, h[2] - 0.1], [h[0] + 0.02, h[1] - 0.01, h[2] + 0.04], 0.035, "#6A3A22", "bois"); tube(L, [h[0] + 0.02, h[1] - 0.01, h[2] + 0.04], [h[0] + 0.05, h[1] - 0.09, h[2] + 0.07], 0.02, "#C8A050", "metal"); };
const crayon = (L: ListeO, sq: Sq): void => { const h = pt(mainDe(sq, "d"), [0, -0.02, 0.07]); tube(L, [h[0] - 0.1, h[1] + 0.3, h[2] - 0.12], [h[0] + 0.03, h[1] - 0.04, h[2] + 0.05], 0.045, "#C8963C", "bois"); tube(L, [h[0] + 0.03, h[1] - 0.04, h[2] + 0.05], [h[0] + 0.05, h[1] - 0.1, h[2] + 0.07], 0.022, "#2A2A30", "mat"); };
/** Coupelle posée au creux des deux mains (dessous). */
export const coupeTenue = (sq: Sq): V3 => { const g = pt(mainDe(sq, "g"), [0, 0, 0.05]), h = pt(mainDe(sq, "d"), [0, 0, 0.05]); return [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2 + 0.01, (g[2] + h[2]) / 2 + 0.02]; };
/** Pierre ouvre son manteau : la poche luit ; les gens se penchent. */
export const POCHE_P: V3 = [0.2, 0, 2.6];
export const pocheLum = (sq: Sq): V3 => pt(sq.torse, [0.25, 0.44, 0.42]);
function poche(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, "POC-1"), ou = k01(T, a + 0.12, a + 0.6), P = POCHE_P, pench = k01(T, deb(d, "POC-2") - 0.1, deb(d, "POC-2") + 0.6), st: Style = { ...GENS.pierre, tenue: "costume" };
  const main = loc(P, 0.05, [mel(0.35, 0.72, ou), 1.5, mel(0.34, 0.5, ou)]);
  const pi = pierre(T, F("normal", "haut", "sourire", [0.1, 0.05]), P, { ry: 0.05, tete: [mel(0.1, -0.05, ou), 0.08, 0.05], g: main, bd: [-0.45, 0.02, -1.2], plus: (L, sq, t) => {
    // pan du veston ouvert, doublure claire, poche de gilet et tube qui dépasse
    const V = tr(sq.torse, [0.5, 0.45, 0.27], [0, -1.25 * ou, 0]); bx(L, [-0.02, 0, 0.02], [0.44, 0.84, 0.05], "#5E4C38", "tissu", undefined, V, undefined, false); bx(L, [-0.02, 0, -0.012], [0.4, 0.8, 0.03], "#8A2E36", "tissu", undefined, V, undefined, false);
    bx(L, [0.24, 0.45, 0.265], [0.42, 0.82, 0.03], "#C8BCA4", "tissu", undefined, sq.torse, undefined, false); bx(L, [0.25, 0.36, 0.3], [0.27, 0.22, 0.05], "#A89A7C", "tissu", undefined, sq.torse, undefined, false); bx(L, [0.25, 0.475, 0.31], [0.29, 0.035, 0.06], "#8E8064", "tissu", undefined, sq.torse, undefined, false);
    if (ou > 0.3) tubeRadium(L, tr(sq.torse, [0.25, 0.66, 0.31], [0, 0, 0.12]), t, k01(ou, 0.3, 0.7), 0.66);
  } }, st);
  if (s === "POC-1") return [pi]; // gros plan : les curieux sont hors champ
  return [pi, ...[0, 1, 2, 3].map((i) => curieux(T, i, pench))];
}
const PLACE: Array<{ p: V3; f: boolean; ech: number }> = [{ p: [-1.75, 0, 3.15], f: true, ech: 0.97 }, { p: [2.15, 0, 3.05], f: false, ech: 1.02 }, { p: [-1.2, 0, 1.2], f: false, ech: 1.04 }, { p: [1.62, 0, 1.2], f: true, ech: 0.98 }];
function curieux(T: number, i: number, k: number): ActeurM {
  const q = PLACE[i], c: V3 = [POCHE_P[0] + 0.25, 1.5, POCHE_P[2] + 0.5], ry = vers(q.p, c) + (q.p[0] < 0 ? -0.25 : 0.25), fa = F("grand", "haut", k > 0.5 ? (i % 2 ? "sourire" : "o") : "ferme", [q.p[0] < 0 ? 0.2 : -0.2, 0.2]);
  const st: Style = q.f ? { ...GENS.savant, coupe: "chignon", tenue: "manteau", acc: ["chapeau"], haut: ["#6A3F5E", "#3E5A6A"][i % 2], bas: ["#5A3550", "#34505E"][i % 2], poil: "#6E4A2C", c2: "#D8C6A6", c3: "#3A2A34" } : { ...SAVANT(i + 2), acc: ["noeud", "chapeau"] };
  const o: O = { ry, ech: q.ech, torse: 0.04 + (i > 1 ? 0.1 : 0.24) * k, tete: [q.p[0] < 0 ? 0.18 : -0.18, 0.02 + 0.06 * k, 0], bg: [-0.3, 0.05, -0.5], bd: [-0.3, 0.05, -0.5], figurant: false, plus: (L, sq) => reflets(L, sq, k * 0.9) };
  const a = pers(T, `curieux${i}`, st, fa, q.p, o);
  return q.f ? femme(a.id, a.p, a.ry, a.ech, a.pose, st, fa, { plus: a.plus, etat: a.etat }) : a;
}

let der: { d: Donnees; T: number; j: Jeu } | null = null;
/** La scène à l'instant T (gardée en mémoire pour l'image courante). */
export function jeu(d: Donnees, T: number): Jeu {
  if (der && der.d === d && der.T === T) return der.j;
  const j = joue(d, T); der = { d, T, j };
  return j;
}
export const qui = (j: Jeu, id: string): ActeurM => j.acts.find((a) => a.id === id) ?? j.acts[0];
export { feuille, paume, ETABLI };
