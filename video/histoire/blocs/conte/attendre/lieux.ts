/** « Règle n°34 » (regle-attendre) — les lieux : la place (fontaine, bancs, horloge, kiosque, façades, douze statues) à trois lumières et le soir de fête ; l'angle de rue vide (même cadre, trois lumières). PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { memoLieu } from "../atelier/Scene";
import { debout, tr, type M4, type Pose } from "../fleurs/poses";
import { plante, saisir } from "../physique/mouvement";
import { paume } from "../atelier/persos";
import { BANC, BV, FONT, HB, HORL, LB, PAN, PERE, PI, SEUL, XLV, alea, type V3 } from "./histoire";
import { B, H_SOCLE, S, Y, bouquet, coule, fontaine, horloge, lanterne, pliante, socle } from "./objets";
import { arbre, banc, bx, cable, cy, lampadaire, liste, maison, pancarte, pq, repere, sol, touffes, type ListeO } from "./outils";
import { texEnseigne } from "./toile";

const N = undefined;
// ------------------------------------------------------------------ Les statues : onze sur leur socle (le douzième est le monsieur, sur son banc)
const CIRE: Style = { peau: "#A87A44", poil: "#6A4C28", coupe: "court", iris: "#4A2E16", tenue: "manteau", haut: "#84623A", bas: "#725230", pied: "#5A4024", c2: "#AC8650", c3: "#906C40", semelle: "#5E3A1E", mhaut: "tole", mbas: "tole" };
type Statue = { nom: string; p: V3; ry: number; ech: number; st: Partial<Style>; face: Face; pose: (p: V3, ry: number, e: number) => Pose; plus?: ActeurM["plus"] };
const W = (p: V3, ry: number, e: number, v: V3): V3 => [p[0] + (v[0] * Math.cos(ry) + v[2] * Math.sin(ry)) * e, p[1] + v[1] * e, p[2] + (-v[0] * Math.sin(ry) + v[2] * Math.cos(ry)) * e];
const tenir = (g: V3 | undefined, d: V3 | undefined, o: Partial<Pose> = {}): Statue["pose"] => (p, ry, e) => saisir(p, ry, e, plante(p, ry, e, { ...debout(0, 1), ...o }), { g: g && W(p, ry, e, g), d: d && W(p, ry, e, d) });
const D = F("normal", "doux", "doux"), H = F("normal", "haut", "doux");
export const STATUES: Statue[] = [
  { nom: "dame", p: [-4.1, 0, -1.7], ry: 0.3, ech: 0.98, st: { coupe: "chignon", tenue: "robe", acc: ["boucles"] }, face: F("normal", "haut", "sourire", [0.4, 0]), pose: tenir([0.2, 1.42, 0.52], [-0.2, 1.36, 0.52], { tete: [0.35, -0.05, 0.08] }), plus: (L, sq) => bouquet(L, tr(paume(sq as never, "g", [-0.16, 0.12, 0.16]), [0, 0, 0], [1.35, 0, 0.1]), 3, 1.75) },
  { nom: "gardien", p: [6.5, 0, 0.9], ry: -0.4, ech: 1.02, st: { coupe: "court", tenue: "maillot", court: true, acc: [] }, face: F("grand", "haut", "sourire"), pose: tenir([1.18, 2.02, 0.42], [-1.18, 2.02, 0.42], { torse: 0.08, tete: [0, 0.02, 0] }), plus: (L, sq) => { for (const [M, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) { B(L, [0, -0.5, 0.0], [0.46, 0.34, 0.22], "#C8B27A", "cuir", M); B(L, [0, -0.33, 0], [0.44, 0.1, 0.44], "#8A7A58", "cuir", M); for (let i = 0; i < 4; i++) B(L, [-0.17 + i * 0.113, -0.72, 0], [0.095, 0.16, 0.18], i % 2 ? "#BCA66E" : "#CDB87E", "cuir", M); B(L, [-s * 0.27, -0.5, 0.06], [0.1, 0.2, 0.17], "#C8B27A", "cuir", M, [0, 0, s * 0.5]); B(L, [0.06 * s, -0.52, 0.115], [0.16, 0.12, 0.01], "#7A6A48", "tissu", M, [0, 0, 0.3]); } } },
  { nom: "voyageuse", p: [-3.3, 0, -7.2], ry: 0.25, ech: 0.97, st: { coupe: "carre", acc: ["beret"] }, face: D, pose: tenir(undefined, [-0.72, 0.98, 0.1], { tete: [-0.5, 0, 0] }), plus: (L, sq) => { const M = paume(sq as never, "d"); B(L, [0, -0.36, 0], [0.24, 0.5, 0.74], "#8A5A2C", "tole", M); B(L, [0, -0.09, 0], [0.06, 0.06, 0.26], "#6E4520", "tole", M); } },
  { nom: "casque", p: [3.0, 0, -7.6], ry: -0.15, ech: 0.88, st: { coupe: "meche", tenue: "hoodie", acc: ["casque"] }, face: H, pose: tenir([0.3, 1.2, 0.4], undefined, { tete: [0.2, 0.05, 0.1] }) },
  { nom: "violoniste", p: [-6.7, 0, 1.1], ry: 0.55, ech: 1.0, st: { coupe: "meche", tenue: "costume", acc: ["noeud"] }, face: F("joie", "haut", "doux"), pose: tenir([0.62, 1.42, 0.55], [-0.5, 1.3, 0.62], { tete: [0.15, 0, 0.1] }), plus: (L, sq) => { const M = tr(paume(sq as never, "g"), [0, 0, 0], [-0.6, 0.3, 0.4]); S(L, [0, -0.1, 0.12], [0.3, 0.42, 0.13], "#A8662E", "tole", M); S(L, [0, -0.38, 0.12], [0.36, 0.38, 0.13], "#A8662E", "lisse", M); B(L, [0, 0.24, 0.13], [0.07, 0.6, 0.05], "#5E3A1E", "bois", M); const K = paume(sq as never, "d"); B(L, [0, 0.1, 0.1], [0.03, 1.1, 0.03], "#D8B070", "bois", K, [0.3, 0, -0.5]); } },
  { nom: "marin", p: [7.0, 0, -4.7], ry: -0.35, ech: 1.02, st: { coupe: "court", tenue: "pull", acc: ["bonnet"], c3: "#8A5A2C" }, face: H, pose: tenir([0.85, 1.9, 0.5], undefined, { tete: [0.25, -0.05, 0] }), plus: (L, sq) => lanterne(L, tr(null, [...(paumeP(sq, "g"))] as V3)) },
  { nom: "montre", p: [9.7, 0, 3.6], ry: -0.55, ech: 0.96, st: { coupe: "queue", tenue: "veste", acc: ["montre"] }, face: D, pose: tenir([0.1, 1.42, 0.62], undefined, { tete: [0.1, 0.18, 0] }) },
  { nom: "parapluie", p: [9.0, 0, -1.8], ry: -0.55, ech: 1.0, st: { coupe: "degrade", acc: ["chapeau"], c3: "#7A4C26" }, face: D, pose: tenir(undefined, [-0.42, 1.55, 0.5], { tete: [-0.2, 0, 0] }), plus: (L, sq) => { const q = paumeP(sq, "d"); Y(L, [q[0], q[1] + 0.85, q[2]], [0.05, 2.3, 0.05], "#6E4520", "tole"); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; B(L, [q[0] + Math.sin(a) * 0.5, q[1] + 1.82, q[2] + Math.cos(a) * 0.5], [0.72, 0.05, 1.0], i % 2 ? "#8A5A2C" : "#A06E38", "tole", null, [0.32, a, 0]); } } },
  { nom: "cuisinier", p: [-8.8, 0, -2.9], ry: 0.6, ech: 1.0, st: { coupe: "court", tenue: "tablier", acc: ["toque"] }, face: F("joie", "haut", "sourire"), pose: tenir([0.26, 1.2, 0.72], [-0.26, 1.2, 0.72]), plus: (L, sq) => { const a = paumeP(sq, "g"), b = paumeP(sq, "d"), m: V3 = [(a[0] + b[0]) / 2, a[1] + 0.02, (a[2] + b[2]) / 2]; Y(L, m, [0.7, 0.05, 0.7], "#B98447", "tole"); Y(L, [m[0], m[1] + 0.16, m[2]], [0.5, 0.28, 0.5], "#A06E38", "tole"); for (let i = 0; i < 5; i++) Y(L, [m[0] + 0.15 * Math.sin(i * 1.26), m[1] + 0.38, m[2] + 0.15 * Math.cos(i * 1.26)], [0.03, 0.16, 0.03], "#D8963E", "tole"); } },
  { nom: "facteur", p: [6.0, 0, -9.0], ry: -0.2, ech: 1.0, st: { coupe: "court", tenue: "veste", acc: ["casquette", "sac"], c3: "#8A5A2C" }, face: D, pose: tenir([0.25, 1.5, 0.6], undefined, { tete: [0.15, 0.1, 0] }), plus: (L, sq) => B(L, [-0.05, 0.02, 0.1], [0.44, 0.3, 0.02], "#C89A5A", "tole", paume(sq as never, "g"), [-0.7, 0, 0]) },
  { nom: "mamie", p: [-6.2, 0, -8.8], ry: 0.3, ech: 0.92, st: { coupe: "chignon", tenue: "manteau", acc: ["lunettes", "echarpe"] }, face: F("joie", "doux", "doux"), pose: tenir([0.18, 1.2, 0.55], [-0.18, 1.2, 0.55], { tete: [0.1, 0.08, 0] }) },
];
function paumeP(sq: ActeurM["sq"], c: "g" | "d"): V3 { const e = paume(sq as never, c).elements; return [e[12], e[13], e[14]]; }
/** Celles qui restent, au soir de fête. */
export const RESTE = ["gardien", "marin", "parapluie"];
export function statue(i: number): ActeurM { const s = STATUES[i], p: V3 = [s.p[0], H_SOCLE, s.p[2]]; return acteur(`st${i}`, p, s.ry, s.ech, s.pose(p, s.ry, s.ech), { ...CIRE, ...s.st }, s.face, { plus: s.plus }); }
export const BRONZE_VIEUX = CIRE;

// ------------------------------------------------------------------ La place
const COUL = [["#F6C08A", "#A8452F", "#3F8F86"], ["#F2A890", "#5A5F78", "#F6F0E0"], ["#FFD98A", "#B0523A", "#4F74B8"], ["#E8D0B0", "#8A4A3A", "#C8553A"], ["#B8D4C8", "#6A5A7A", "#FFF6E0"], ["#F6E3B4", "#7A6A5A", "#2F8F8A"], ["#D8C0E0", "#5A4A6A", "#F6F0E0"], ["#F8B878", "#7A4A3A", "#3F6FA8"]];
/** Lampions de la fête : d'où à où. */
export const FILS: Array<[V3, V3]> = [[[-2.7, 5.2, -0.9], [HORL[0], 5.9, HORL[2]]], [[-7.2, 5.2, -4.0], [-2.7, 5.2, -0.9]], [[HORL[0], 5.9, HORL[2]], [11.6, 5.2, 0.6]], [[-7.2, 5.2, -4.0], [-0.75, 7.0, -11.9]], [[-0.75, 7.0, -11.9], [HORL[0], 5.9, HORL[2]]], [[-12.6, 5.2, -0.6], [-7.2, 5.2, -4.0]]];
/** Chaises pliantes du soir (tout le monde s'assoit) : place, orientation, couleur. */
export const CHAISES: Array<{ p: V3; ry: number; c: string }> = [
  { p: [5.05, 0, 1.75], ry: 0.95, c: "#E0506A" }, { p: [8.0, 0, 1.85], ry: -1.15, c: "#2F8F7E" }, { p: [7.35, 0, -1.3], ry: 0.85, c: "#F7B531" }, { p: [8.45, 0, -4.3], ry: -1.0, c: "#4F8AD8" }, { p: [5.55, 0, -4.2], ry: 0.95, c: "#A84A8A" },
  { p: [-3.3, 0, -2.9], ry: 0.6, c: "#4F8AD8" }, { p: [-1.9, 0, -1.9], ry: 0.1, c: "#F7B531" },
];
function facades(L: ListeO, nuit: number): void {
  const X: Array<[number, number, number, number, number]> = [[-19.2, 5.2, 7.6, 0, 2], [-14.0, 5.0, 6.8, 1, 2], [-8.9, 5.0, 8.4, 2, 2], [-0.75 - 3.35 - 1.05, 2.1, 6.2, 5, 2], [-0.75, 6.6, 9.3, 3, 3], [5.1, 5.0, 7.4, 4, 2], [10.2, 5.0, 8.0, 7, 2], [15.3, 5.0, 6.9, 6, 2], [20.3, 4.8, 8.2, 0, 2]];
  X.forEach(([x, l, h, c, et], k) => maison(L, repere([x, 0, -12]), { l, h, p: 5, c: COUL[c][0], toit: COUL[c][1], volets: COUL[c][2], porte: ["#2F6F8A", "#B0402E", "#3E7A4A"][k % 3], etages: et, lum: (i) => (nuit ? (k === 4 ? (i === 6 ? 0.35 : 0) : alea(k * 7 + i * 3) < 0.28 * nuit ? 0.45 : 0) : 0), cheminee: k % 2 === 0 }));
  // le balcon du père : une porte-fenêtre, des jardinières
  const [x, y] = PERE, z = -12; bx(L, [x, y - 0.09, z + 0.62], [2.5, 0.18, 1.24], "#E8DCC4", "pierre", N, null, N, "balcon"); B(L, [x, y + 1.38, z + 0.05], [1.66, 2.8, 0.1], "#F4EEDF", "bois"); B(L, [x, y + 1.38, z + 0.1], [1.4, 2.56, 0.06], nuit ? "#FFCB74" : "#5A6A7A", nuit ? "lum" : "lisse", null, N, 0.95); for (const [a, b, c, e] of [[0, 1.38, 0.08, 2.56], [0, 1.0, 1.4, 0.07], [0, 1.9, 1.4, 0.07]]) B(L, [x + a, y + b, z + 0.14], [c, e, 0.05], "#F4EEDF", "bois");
  B(L, [x, y + 0.86, z + 1.2], [2.5, 0.08, 0.08], "#2E3440", "metal"); for (let i = 0; i < 11; i++) B(L, [x - 1.2 + i * 0.24, y + 0.43, z + 1.2], [0.05, 0.84, 0.05], "#2E3440", "metal"); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S(L, [x + s * 0.85 + (i - 2.5) * 0.12, y + 0.98 + 0.05 * (i % 2), z + 1.24], [0.2, 0.19, 0.2], i % 3 ? "#F0506A" : "#4E9A46", "mat");
  // les enseignes de la place
  for (const [ex, ey, w, l, f, e] of [[-8.9, 3.95, 3.7, ["AU PREMIER ARRIVÉ"], "#8E2238", "#FFF6E2"], [5.1, 3.95, 3.6, ["PATIENCE & FILS"], "#1F4E4A", "#FFE9B8"], [10.2, 3.95, 3.4, ["ICI, ON S'ASSOIT"], "#3A4A8A", "#FFF6E2"], [-14.0, 3.8, 3.4, ["LE THÉ DU SOIR"], "#7A4A22", "#FFF0CC"]] as Array<[number, number, number, string[], string, string]>) { B(L, [ex, ey, -11.93], [w + 0.14, 0.82, 0.12], f, "bois"); pq(L, [ex, ey, -11.86], [w, 0.7], texEnseigne(l, f, e, 0.19), { rug: 0.6, brut: nuit ? 0.55 : undefined }); }
  for (const [ax, c] of [[-8.9, "#C8384A"], [5.1, "#2F8F7E"]] as Array<[number, string]>) for (let i = 0; i < 8; i++) B(L, [ax - 1.75 + i * 0.5, 3.2, -11.35], [0.5, 0.07, 1.3], i % 2 ? "#FFF6E8" : c, "tissu", null, [0.42, 0, 0]);
}
function kiosque(L: ListeO, p: V3): void {
  const M = repere(p); cy(L, [0, 0.35, 0], [5.4, 0.7, 5.4], "#D8CDB8", "pierre", N, M, N, "kiosque"); Y(L, [0, 0.74, 0], [5.1, 0.08, 5.1], "#B07A4A", "bois", M);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.39; Y(L, [Math.sin(a) * 2.3, 2.35, Math.cos(a) * 2.3], [0.13, 3.3, 0.13], "#F4EEDF", "lisse", M); const b = a + PI / 8; B(L, [Math.sin(b) * 2.12, 1.25, Math.cos(b) * 2.12], [1.72, 0.07, 0.07], "#22464A", "metal", M, [0, b, 0]); B(L, [Math.sin(b) * 2.16, 3.85, Math.cos(b) * 2.16], [1.8, 0.34, 0.07], i % 2 ? "#FFF6E2" : "#C8384A", "bois", M, [0, b, 0]); }
  for (let i = 0; i < 6; i++) Y(L, [0, 4.08 + i * 0.24, 0], [5.4 - i * 0.86, 0.25, 5.4 - i * 0.86], i % 2 ? "#C8553A" : "#B0442E", "tole", M); S(L, [0, 5.62, 0], [0.42, 0.5, 0.42], "#E0AC4A", "metal", M);
}
function place(ou: string): ListeO {
  const L = liste(), nuit = ou === "nuit" ? 1 : ou === "fete" ? 1.6 : ou === "soir" ? 0.5 : 0, fete = ou === "fete", on = nuit >= 1 ? 1 : nuit > 0 ? 0.5 : 0;
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) sol(L, -19.8 + i * 6.6, -9.2 + j * 6.6, 6.6, 6.6, (i + j) % 2 ? "#DCC9A4" : "#D6C29C", "pave");
  // la grande rosace devant la fontaine, et une rose des vents devant le banc : le sol raconte la place
  for (const [r, c] of [[6.9, "#C8AE82"], [6.5, "#E8DABA"]] as Array<[number, string]>) for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI, x = FONT[0] + Math.sin(a) * r * 0.5, z = FONT[2] + Math.cos(a) * r * 0.5; B(L, [x, 0.004, z], [0.76, 0.012, 0.26], c, "pierre", null, [0, a, 0]); }
  const R: V3 = [0, 0, 3.05]; for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; B(L, [R[0] + Math.sin(a) * 1.42, 0.005, R[2] + Math.cos(a) * 1.42], [0.4, 0.014, 0.17], i % 2 ? "#A8523A" : "#EFE2C4", "pierre", null, [0, a, 0]); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI, l = i % 2 ? 0.72 : 1.16; B(L, [R[0] + Math.sin(a) * l * 0.5, 0.006 + 0.002 * (i % 2), R[2] + Math.cos(a) * l * 0.5], [0.2, 0.014, l], i % 2 ? "#C8963E" : "#2F5E78", "pierre", null, [0, a, 0]); }
  facades(L, nuit); kiosque(L, [-10.4, 0, -7.4]); fontaine(L, FONT); horloge(L, HORL);
  banc(L, repere(BANC), LB, "#A8703E", HB); B(L, [0, HB / 2 - 0.06, BANC[2] - 0.05], [0.12, HB - 0.12, 0.62], "#2E3440", "metal");
  const V = repere(BV.p, BV.ry); banc(L, V, BV.l, "#8A7458", HB);
  // la place vide à côté de lui : usée par la pluie, le bois y est plus clair, une petite flaque
  for (let i = 0; i < 4; i++) B(L, [XLV + 0.02 * (i % 2), HB + 0.006, -0.3 + i * 0.21], [0.92 - 0.08 * (i % 2), 0.012, 0.15], i % 2 ? "#CFC0A2" : "#C2B090", "bois", V); if (!fete) { S(L, [XLV - 0.12, HB + 0.014, -0.12], [0.42, 0.02, 0.24], "#A8D0E4", "lisse", V); S(L, [XLV + 0.2, HB + 0.014, 0.18], [0.2, 0.016, 0.14], "#A8D0E4", "lisse", V); }
  for (const [x, z, h, g, c] of [[-13.6, -4.6, 5.4, 3, "#6FA84A"], [12.6, -7.6, 5.6, 8, "#7FB04A"], [-15.0, 1.4, 5.0, 5, "#8AB24E"], [16.2, -1.6, 5.2, 2, "#6FA84A"], [9.6, -9.6, 4.8, 6, "#8AB24E"]] as number[][] as Array<[number, number, number, number, string]>) { arbre(L, [x, 0, z], h, 0, { g, c }); Y(L, [x, 0.03, z], [1.5, 0.08, 1.5], "#8A7A5A", "beton"); touffes(L, x, z, 1.0, 1.0, 5, 0, "#7AA84E", 0.04, g); }
  for (const [x, z, r] of [[-2.7, -0.9, 0.5], [-7.2, -4.0, 0.4], [6.3, -7.0, -0.3], [11.6, 0.6, 0.5], [-12.6, -0.6, 0.5]]) lampadaire(L, [x, 0, z], r, on);
  // un pot de fleurs et une caisse de livres à lire en attendant (à deux)
  for (const [x, z, c] of [[5.9, -1.2, "#F0506A"], [-2.85, 1.25, "#FFD23A"], [1.95, -1.55, "#C86AE0"], [-6.2, -2.6, "#F0506A"]] as Array<[number, number, string]>) { cy(L, [x, 0.22, z], [0.62, 0.44, 0.62], "#C86A3E", "beton", N, null, N, "pot"); for (let i = 0; i < 12; i++) S(L, [x + 0.25 * Math.sin(i * 2.4), 0.54 + 0.13 * alea(i), z + 0.25 * Math.cos(i * 2.4)], [0.2, 0.18, 0.2], i % 3 ? c : "#4E9A46", "mat"); }
  STATUES.forEach((s, i) => { const reste = !fete || RESTE.includes(s.nom); socle(L, s.p, s.ry, !reste, i); if (reste) coule(L, statue(i), 0); });
  cy(L, [PAN[0], 1.5, PAN[2] - 0.1], [0.15, 3.0, 0.15], "#6A6E76", "metal", N, null, N, "panneau");
  if (!fete) { bx(L, [SEUL[0] + 2.3, 0.6, SEUL[2] - 1.7], [0.7, 1.2, 0.6], "#C8384A", "tole", N, null, N, "boîte aux lettres"); pancarte(L, [SEUL[0] - 2.1, 0, SEUL[2] - 1.9], 0.1, [1.3, 0.78], texEnseigne(["ATTENDEZ", "À DEUX"], "#FFE9B8", "#8E2238", 0.6), 2.5); }
  if (!fete) { // le sac de Malo et deux gourdes : il avait prévu pour deux
    const K = repere([1.62, 0, 1.42], -0.35); bx(L, [0, 0.29, 0], [0.5, 0.58, 0.3], "#3F6FA8", "tissu", N, K, N, "sac"); B(L, [0, 0.2, 0.19], [0.36, 0.28, 0.1], "#2F5688", "tissu", K); B(L, [0, 0.5, 0.155], [0.52, 0.2, 0.05], "#345F94", "tissu", K); B(L, [0, 0.36, 0.19], [0.07, 0.09, 0.03], "#FFD23A", "metal", K); B(L, [0, 0.63, -0.03], [0.16, 0.08, 0.05], "#2F5688", "tissu", K);
    for (const [x, c] of [[-1.62, "#F0803A"], [-1.86, "#54B8A4"]] as Array<[number, string]>) { Y(L, [x, 0.2, 1.4], [0.17, 0.4, 0.17], c, "lisse"); Y(L, [x, 0.43, 1.4], [0.1, 0.07, 0.1], "#F4F0E6", "lisse"); }
  }
  if (fete) {
    for (const [x, z] of [[-1.85, 4.2], [1.95, 4.4], [-11.6, 5.4], [-8.7, 5.7], [8.5, 3.5]]) lanterne(L, tr(null, [x, 0.5, z] as V3, undefined, 1.4));
    // une nappe, le thé, un gâteau à partager
    { const K = repere([6.65, 0, 3.15], 0.12); B(L, [0, 0.012, 0], [2.0, 0.02, 1.15], "#F4EEDF", "tissu", K); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) B(L, [-0.8 + i * 0.4, 0.026, -0.38 + j * 0.38], [0.4, 0.012, 0.38], "#E0506A", "tissu", K); Y(L, [0.1, 0.06, 0], [0.62, 0.05, 0.62], "#FFFFFF", "lisse", K); Y(L, [0.1, 0.17, 0], [0.5, 0.18, 0.5], "#8A4A2A", "mat", K); Y(L, [0.1, 0.28, 0], [0.52, 0.06, 0.52], "#FFD9E2", "mat", K); for (let i = 0; i < 6; i++) S(L, [0.1 + 0.18 * Math.sin(i * 1.05), 0.34, 0.18 * Math.cos(i * 1.05)], [0.08, 0.08, 0.08], ["#F0506A", "#FFD23A", "#54B8E0"][i % 3], "mat", K); for (const [x, z, c] of [[-0.62, 0.2, "#F0803A"], [-0.45, -0.28, "#54B8A4"], [0.72, 0.25, "#4F8AD8"], [0.68, -0.25, "#FFD23A"]] as Array<[number, number, string]>) Y(L, [x, 0.13, z], [0.19, 0.2, 0.19], c, "lisse", K); }
    for (const q of CHAISES) pliante(L, repere(q.p, q.ry), q.c);
    FILS.forEach(([a, b], k) => { const P = cable(L, a, b, 0.9, 0.035, "#3A2E3A", 12); P.forEach((q, i) => { if (i % 1 === 0 && i > 0 && i < P.length - 1) S(L, [q[0], q[1] - 0.14, q[2]], [0.2, 0.24, 0.2], ["#FFD070", "#FF9A6A", "#FFE9A8", "#8FE0C8"][(i + k) % 4], "lum", null, 0.95); }); });
  }
  return L;
}

// ------------------------------------------------------------------ L'angle de la rue, vide : LE cadre qui revient trois fois
function angle(ou: string): ListeO {
  const L = liste(), n = ou === "angleN" ? 1 : ou === "angleS" ? 0.4 : 0;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) sol(L, -9.9 + i * 6.6, 6 - j * 6.6, 6.6, 6.6, (i + j) % 2 ? "#DCC9A4" : "#D6C29C", "pave");
  // la rue qui s'en va, entre deux maisons d'angle ; personne
  for (let j = 0; j < 7; j++) { B(L, [1.05, 0.012, -4.6 - j * 3.4], [0.5, 0.02, 1.7], "#F4EAD0", "pierre"); }
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const c = COUL[(j * 3 + (s > 0 ? 1 : 4)) % 8], x = s < 0 ? -1.35 : 3.45; maison(L, repere([x, 0, -6.1 - j * 5.0], (-s * PI) / 2), { l: 4.9, h: 6.4 + 1.6 * alea(j * 3 + s), p: 5, c: c[0], toit: c[1], volets: c[2], etages: 2, porte: ["#2F6F8A", "#B0402E", "#3E7A4A"][j % 3], lum: (i) => (n > 0.5 && alea(j * 5 + i * 3 + s) < 0.3 ? 0.45 : 0) }); }
  maison(L, repere([-3.95, 0, -3.5]), { l: 5.2, h: 7.0, p: 5, c: "#F2A890", toit: "#5A5F78", volets: "#F6F0E0", porte: "#2F6F8A", etages: 2, lum: (i) => (n > 0.5 && i === 1 ? 0.4 : 0) }); maison(L, repere([6.0, 0, -3.5]), { l: 5.1, h: 6.6, p: 5, c: "#FFD98A", toit: "#B0523A", volets: "#4F74B8", porte: "#8E2238", etages: 2, lum: () => 0 });
  maison(L, repere([1.05, 0, -27.5]), { l: 7.4, h: 7.6, p: 4, c: "#B8D4C8", toit: "#A8452F", volets: "#FFF6E0", etages: 2, porte: "#8E2238", lum: () => 0 }); arbre(L, [3.0, 0, -25], 6.4, 0, { g: 4, c: "#7FB04A" });
  // la plaque de la rue, la boîte aux lettres, un vélo de fleurs, le réverbère du coin
  B(L, [-2.02, 3.35, -3.42], [1.5, 0.62, 0.06], "#1B4A8A", "tole"); pq(L, [-2.02, 3.35, -3.38], [1.44, 0.56], texEnseigne(["RUE DU", "RENDEZ-VOUS"], "#1B4A8A", "#FFFFFF", 0.4), { rug: 0.4, brut: n > 0.5 ? 0.6 : undefined });
  B(L, [6.0, 3.95, -3.42], [3.3, 0.74, 0.1], "#8E2238", "bois"); pq(L, [6.0, 3.95, -3.36], [3.2, 0.62], texEnseigne(["AU COIN"], "#8E2238", "#FFF0CC", 0.19), { rug: 0.6, brut: n > 0.5 ? 0.5 : undefined });
  lampadaire(L, [3.05, 0, -2.3], -0.5, n > 0.5 ? 1 : 0, 5.0); cy(L, [-1.75, 0.24, -2.7], [0.66, 0.48, 0.66], "#C86A3E", "beton", N, null, N, "pot"); for (let i = 0; i < 12; i++) S(L, [-1.75 + 0.27 * Math.sin(i * 2.4), 0.6 + 0.13 * alea(i), -2.7 + 0.27 * Math.cos(i * 2.4)], [0.22, 0.2, 0.22], i % 3 ? "#F0506A" : "#4E9A46", "mat");
  bx(L, [4.5, 0.62, -2.9], [0.66, 1.24, 0.56], "#C8384A", "tole", N, null, N, "boîte aux lettres"); B(L, [4.5, 0.95, -2.61], [0.42, 0.07, 0.03], "#5A1420", "mat");
  // au premier plan : le bord du passage, une marelle à la craie (on y jouait à deux)
  for (let i = 0; i < 6; i++) { const z = 3.6 - i * 0.86, d = i === 2 || i === 4; for (const s of d ? [-1, 1] : [0]) { const x = 0.55 + s * 0.42 + 0.02 * i; for (const [a, b, w, h] of [[-0.39, 0, 0.045, 0.8], [0.39, 0, 0.045, 0.8], [0, -0.39, 0.8, 0.045], [0, 0.39, 0.8, 0.045]]) B(L, [x + a, 0.006, z + b], [w, 0.014, h], ["#FFFFFF", "#FFE08A", "#FFC0D0"][i % 3], "mat"); } }
  return L;
}
export const fixe = memoLieu((ou) => (ou.startsWith("angle") ? angle(ou) : place(ou)));
