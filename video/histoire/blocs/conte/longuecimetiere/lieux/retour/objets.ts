/** Lieu « retour » : petits objets propres au lieu (portrait du mari, chaussures pleines de terre, ciseau et maillet, brouette poussée, traits de la fille). PUR. */
import { bx, cy, pq, sp, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import type { Face, Style } from "../../../atelier/persos";
import { PI, alea, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import type { squelette } from "../../../physique/mouvement";
import { texVisage } from "../../../rires/toile";
import { E_TOMBE, F, PETITE, bouquet, fleur, moufles } from "../../commun";
import { RATIO_BANDE, RATIO_MARI, texBande, texMari } from "./toile";

type Sq = ReturnType<typeof squelette>;
/** Les yeux du mari et de sa fille : le même turquoise, le même regard, les mêmes taches de rousseur. */
export const IRIS = "#0FA7BE", PEAU = "#EBC09A";
export const REGARD: Face = F("grand", "haut", "sourire", [0, 0], ["taches"]);
/** Le portrait du mari dans son cadre doré (face +z, centré, largeur `l`). */
export function photoMari(L: ListeO, M: M4, l = 0.66): void {
  const h = l / RATIO_MARI, e = l * 0.6; bx(L, [0, 0, -0.04], [l + 0.12, h + 0.12, 0.06], "#C09A48", "bois", undefined, M, undefined, false); bx(L, [0, 0, -0.012], [l + 0.03, h + 0.03, 0.02], "#F2DFA8", "metal", undefined, M, undefined, false);
  pq(L, [0, 0, 0.004], [l, h], texMari(), { M, rug: 0.5 }); pq(L, [0, 0.06 * h, 0.012], [e, e], texVisage({ peau: PEAU, yeux: REGARD.yeux, sourcils: REGARD.sourcils, bouche: REGARD.bouche, traits: ["taches", "rides"], poil: "#D8D2C6", iris: IRIS }), { M, rug: 0.5 });
}
/** Sa fille, au village. */
export const FILLE: Style = { peau: PEAU, poil: "#7A4A2A", iris: IRIS, coupe: "queue", tenue: "robe", haut: "#3E7A5E", jupe: "#3E7A5E", c2: "#F2E2B8", c3: "#D8504A", bas: "#EBC09A", pied: "#7A4A34", mhaut: "laine" };
/** L'enfant qui demande : sa petite-fille, encore les mêmes yeux. */
export const ENFANT: Style = { peau: PEAU, poil: "#A8642E", iris: IRIS, coupe: "couettes", tenue: "salopette", haut: "#F6E8CE", bas: "#C2504A", c2: "#F2C21E", c3: "#F2C21E", pied: "#4A6A8A" };

/** Chaussures pleines de terre : semelles bordées de mottes, brins d'herbe (dans `plus`). */
export function terreux(L: ListeO, sq: Sq, k = 1): void {
  const T = ["#6E4A2C", "#5A3A22", "#825A38"]; [sq.piedG, sq.piedD].forEach((P, n) => { for (let i = 0; i < 13; i++) { const u = i / 13, a = u * PI * 2 + n, x = 0.235 * Math.sign(Math.cos(a)) * Math.min(1, 1.5 * Math.abs(Math.cos(a))), z = 0.06 + 0.36 * Math.sin(a), e = (0.12 + 0.08 * alea(i * 3 + n * 7)) * k; bx(L, [x, -0.075 + 0.05 * alea(i + n), z], [e, e * 0.8, e * 1.1], T[(i + n) % 3], "platre", [i, i * 2, 0], P, undefined, false); } for (let i = 0; i < 4; i++) bx(L, [0.1 * (i - 1.5), 0.035, 0.12 + 0.07 * i], [0.12 * k, 0.05, 0.11 * k], T[i % 3], "platre", [0, i, 0], P, undefined, false); for (const x of [-0.2, 0.18]) bx(L, [x, 0.0, 0.3], [0.03, 0.18, 0.03], "#6FA04A", "herbe", [0.6, 0, x * 3], P, undefined, false); });
}
/** Mèches en bataille du narrateur, pour ses tenues sans écharpe (l'été). */
export function meches(L: ListeO, H: M4, c = "#6A4428"): void { ([[0.12, 0.98, 0.3, 0.3, 0.3, 0.5], [-0.2, 0.97, 0.22, 0.34, -0.2, -0.5], [0.3, 0.95, 0.0, 0.3, 0.1, -0.7], [-0.08, 1.0, -0.12, 0.36, 0.4, 0.3], [-0.32, 0.94, -0.16, 0.3, 0.2, 0.7], [0.16, 0.97, -0.3, 0.32, -0.3, 0.2], [0.02, 0.86, 0.44, 0.24, 0, 0.45]] as number[][]).forEach(([x, y, z, s, a, b], i) => bx(L, [x, y, z], [s, 0.2, s * 0.8], i % 2 ? nuance(c, 1.18) : c, "mat", [a, 0.3, b], H, undefined, false)); }
/** Le ciseau de tailleur : pointe en `a`, tête en `b`. */
export function ciseau(L: ListeO, a: V3, b: V3): void { const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), Q = tr(null, m, [Math.atan2(Math.hypot(d[0], d[2]), d[1]), Math.atan2(d[0], d[2]), 0], undefined, "YXZ"); cy(L, [0, 0, 0], [0.07, l, 0.07], "#AEB6BE", "metal", undefined, Q, undefined, false); cy(L, [0, l / 2, 0], [0.11, 0.06, 0.11], "#8A9098", "metal", undefined, Q, undefined, false); }
/** Le maillet de bois, au bout de la main droite. */
export function maillet(L: ListeO, sq: Sq): void { const Q = tr(sq.coudeD, [0, -0.5, 0.05]); cy(L, [0, 0, 0.2], [0.08, 0.56, 0.08], "#C89A62", "bois", [PI / 2, 0, 0], Q, undefined, false); cy(L, [0, 0, 0.5], [0.3, 0.36, 0.3], "#A8743E", "bois", undefined, Q, undefined, false); }

// ------------------------------------------------------------------ La petite pierre
/** Milieu de la bande où est le prénom (juste au-dessus de la date), et la face de la pierre. */
export const PRENOM: V3 = [PETITE[0], 0.955, PETITE[2] + 0.139];
export function bande(L: ListeO): void { const l = 0.62; pq(L, PRENOM, [l, l / RATIO_BANDE], texBande(), { rug: 0.8 }); }
/** La margelle du mur de lierre et ses paires de moufles : même place que dans le lieu « nuit » (recopiée, pour ne pas dépendre d'un fichier encore en écriture). */
const N_P = 12, taille = (i: number) => 0.35 + 0.65 * i / (N_P - 1), XP: number[] = (() => { const R: number[] = []; let x = 3.86; for (let i = 0; i < N_P; i++) { const w = 0.94 * taille(i) + 0.07; R.push(x - w / 2); x -= w; } return R; })();
export const MARG = { x0: XP[N_P - 1] - 0.75, x1: 4.06, z: -32.82, y: 0.36, a: 0.3 };
const usee = (i: number): string => { const k = Math.min(1, i / (N_P - 1) * 1.25), a = [0xc2, 0x78, 0x72], b = [0xc8, 0x30, 0x2e]; return "#" + a.map((v, j) => Math.round(v + (b[j] - v) * k).toString(16).padStart(2, "0")).join(""); };
export function margelle(L: ListeO, neige = false): void {
  const l = MARG.x1 - MARG.x0, n = 7; bx(L, [(MARG.x0 + MARG.x1) / 2, 0.14, MARG.z], [l, 0.28, 0.86], "#9A9284", "pierre", undefined, null, undefined, "margelle");
  for (let i = 0; i < n; i++) bx(L, [MARG.x0 + (i + 0.5) * l / n, MARG.y - 0.055, MARG.z], [l / n - 0.03, 0.11, 0.98], neige ? "#EEF3F8" : i % 2 ? "#B8B0A2" : "#AAA294", neige ? "neige" : "beton", [MARG.a, 0, 0], null, undefined, i % 3 === 1 ? "margelle" : false);
  for (let i = 0; i < N_P; i++) moufles(L, tr(null, [XP[i], MARG.y + 0.005, MARG.z], [MARG.a, PI + 0.06 * Math.sin(i * 5), 0]), taille(i), i === N_P - 1 ? "#C8302E" : usee(i));
}
/** Des primevères jaunes autour du carré d'herbe : il en rapporte une par dimanche. */
export function jardinet(L: ListeO, n: number): void { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, u = Math.floor(i / 2) / 8; fleur(L, tr(null, [PETITE[0] + s * (1.12 + 0.16 * alea(i * 3)), 0, PETITE[2] + 0.55 + 1.7 * u], [0.1 * (alea(i) - 0.5), i * 2, 0.12 * s]), i % 3 ? "#F7DC4A" : "#F4B83A", 0.62 + 0.2 * alea(i * 7)); } }
export const pot = (L: ListeO, p: V3, n: number, c: string[], e = 1): void => { cy(L, [p[0], p[1] + 0.17, p[2]], [0.34, 0.34, 0.34], "#A8643E", "lisse", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.33, p[2]], [0.4, 0.06, 0.4], "#B8744A", "lisse", undefined, null, undefined, false); bouquet(L, tr(null, [p[0], p[1] + 0.2, p[2]]), n, c, e); };

/** Repère de la brouette poussée par quelqu'un en `p`, tourné vers `ry` : `leve` = bras levés (rad). Les poignées sont à portée de main. */
export const repereBr = (p: V3, ry: number, leve: number, ech = 0.9): M4 => { const R = tr(null, p, [0, ry, 0]), roue: V3 = [0, 0.34 * ech, 3.5]; return tr(tr(R, roue, [leve, 0, 0]), [0, -0.34 * ech, -1.12 * ech], undefined, ech); };
/** Bout d'une poignée (`s` = 1 : main gauche). */
export const poignee = (M: M4, s: 1 | -1): V3 => pt(M, [s * 0.42, 0.45, -2.02]);
export const E_T = E_TOMBE;
void sp;
