/** Lieu « sommet » : papier peint, dessins d'enfant, craie sur le mur, panneaux (canevas, aucune image externe, aucune marque). `q` 0..4 = la chambre qui retrouve ses couleurs. */
import type { CanvasTexture } from "three";
import { gris } from "../../persos";
import { MAIN, POLICE, bonhomme, ecrire, rr, texture, user, type Ctx } from "../../toile";

const V = (q: number) => 0.9 * (1 - q / 4);
/** Le papier peint : un ciel d'étoiles et de lunes, à moitié effacé. `bord` : le côté droit est déchiré (fond transparent). */
export const texPapier = (q: number, bord = false): CanvasTexture => texture(`n99-som-papier|${q}|${bord}`, 1024, 640, (c) => {
  const v = V(q), g = (x: string) => gris(x, v); c.clearRect(0, 0, 1024, 640); c.save();
  if (bord) { c.beginPath(); c.moveTo(0, 0); let x = 700; for (let y = 0; y <= 640; y += 32) { x += 34 * Math.sin(y * 0.09) + 11 + 24 * Math.sin(y * 0.31); c.lineTo(Math.min(1010, x), y); } c.lineTo(0, 640); c.closePath(); c.clip(); }
  c.fillStyle = g("#A9CDEA"); c.fillRect(0, 0, 1024, 640); c.fillStyle = g("#9CC2E2"); for (let x = 0; x < 1024; x += 128) c.fillRect(x, 0, 64, 640);
  for (let i = 0; i < 74; i++) {
    const x = (i * 137.5) % 1024, y = (i * 89.3 + 40 * Math.sin(i)) % 640, r = 9 + 7 * Math.abs(Math.sin(i * 3.1)), vu = 0.22 + 0.6 * Math.abs(Math.sin(i * 1.7)) * (0.45 + 0.55 * (q / 4)); c.globalAlpha = vu; c.fillStyle = g(i % 4 ? "#F6F9FF" : "#D8ECFF");
    if (i % 5 === 0) { c.beginPath(); c.arc(x, y, r * 1.2, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = g("#A3C8E6"); c.beginPath(); c.arc(x + r * 0.6, y - r * 0.2, r * 1.05, 0, 7); c.fill(); }
    else { c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 + i, z = k % 2 ? r * 0.45 : r; c.lineTo(x + z * Math.cos(a), y + z * Math.sin(a)); } c.closePath(); c.fill(); }
  }
  c.globalAlpha = 0.4 - 0.05 * q; c.fillStyle = g("#7E93AE"); for (const [x, y, a, b] of [[150, 90, 110, 50], [520, 560, 220, 60], [820, 200, 90, 130], [330, 300, 70, 90]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, 7); c.fill(); }
  c.globalAlpha = 1; user(c, 1024, 640, 33, 0.5); c.restore();
});

/** Trait de crayon qui tremble. */
function trait(c: Ctx, P: Array<[number, number]>, w: number, col: string, ferme = false): void { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); P.forEach(([x, y], i) => { const X = x + 2.4 * Math.sin(i * 5 + y), Y = y + 2.4 * Math.sin(i * 3 + x); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); if (ferme) c.closePath(); c.stroke(); }
/** Bonhomme d'enfant : tête ronde, corps en triangle, coloriage au crayon qui déborde. */
function gribouille(c: Ctx, x: number, y: number, h: number, corps: string, poil: string, encre: string, v: number, main: 1 | -1): void {
  const g = (q: string) => gris(q, v), u = h / 100, d = 0.16 + 0.84 * (1 - v / 0.9);
  c.save(); c.globalAlpha = 0.25 + 0.75 * d; c.strokeStyle = g(corps); c.lineWidth = 5 * u; for (let i = 0; i < 9; i++) { const k = i / 9; c.beginPath(); c.moveTo(x - (8 + 17 * k) * u, y - (62 - 38 * k) * u); c.lineTo(x + (10 + 17 * k) * u, y - (60 - 38 * k) * u); c.stroke(); } c.restore();
  trait(c, [[x - 8 * u, y - 64 * u], [x - 27 * u, y - 24 * u], [x + 27 * u, y - 24 * u], [x + 8 * u, y - 64 * u]], 2.6 * u, encre, true);
  for (const s of [-1, 1]) { trait(c, [[x + s * 10 * u, y - 24 * u], [x + s * 11 * u, y - 3 * u], [x + s * 20 * u, y - 2 * u]], 2.8 * u, encre); trait(c, [[x + s * 14 * u, y - 52 * u], [x + s * (s === main ? 40 : 34) * u, y - (s === main ? 34 : 56) * u]], 2.8 * u, encre); }
  c.save(); c.globalAlpha = 0.3 + 0.7 * d; c.fillStyle = g("#F2D2B4"); c.beginPath(); c.arc(x, y - 80 * u, 17 * u, 0, 7); c.fill(); c.restore();
  c.strokeStyle = encre; c.lineWidth = 2.6 * u; c.beginPath(); c.arc(x, y - 80 * u, 17 * u, 0, 7); c.stroke();
  for (let i = -3; i <= 3; i++) trait(c, [[x + i * 4.6 * u, y - (96 - Math.abs(i) * 1.5) * u], [x + i * 6.6 * u, y - (106 - Math.abs(i) * 2.2) * u]], 3 * u, g(poil));
  c.fillStyle = encre; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 6 * u, y - 83 * u, 2.1 * u, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y - 79 * u, 8 * u, 0.3, Math.PI - 0.3); c.stroke();
}
/** LE dessin : un grand et un petit qui se tiennent la main ; sous le grand « MOI », sous le petit un nom qu'on ne lit plus. Hauteur / largeur = 0,75. */
export const RATIO_GRAND = 0.75;
export const texGrandDessin = (q: number): CanvasTexture => texture(`n99-som-grand|${q}`, 960, 720, (c) => {
  const v = V(q), g = (x: string) => gris(x, v), d = 0.3 + 0.7 * (q / 4), encre = q > 1 ? "#33456E" : "#7F8AA0"; c.fillStyle = q > 1 ? "#FBF7EC" : "#E9E9EA"; c.fillRect(0, 0, 960, 720); user(c, 960, 720, 12, 0.6);
  c.globalAlpha = d; c.strokeStyle = g("#7FB8E8"); c.lineWidth = 15; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(30, 40 + i * 13); c.lineTo(930, 34 + i * 13 + 10 * Math.sin(i)); c.stroke(); }
  c.strokeStyle = g("#7FBF6E"); for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(30 + i * 35, 590); c.lineTo(46 + i * 35, 552 + 12 * Math.sin(i * 2)); c.stroke(); } c.globalAlpha = 1;
  gribouille(c, 344, 584, 430, "#3E8468", "#9A7A56", encre, v, 1); gribouille(c, 640, 584, 268, "#7FB0E4", "#B08A5C", encre, v, -1);
  c.fillStyle = encre; ecrire(c, "MOI", 344, 652, 200, 96, encre, undefined, MAIN);
  c.globalAlpha = 0.55; c.fillStyle = "#B9C0CC"; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(560 + i * 20, 650 + 9 * Math.sin(i * 2), 34, 17, -0.3, 0, 7); c.fill(); } c.globalAlpha = 1;
});
/**
 * La craie du mur : « N'OUBLIE PAS : » et sa traînée ; puis « LOU », qui revient dessus. Même taille et même centre que le lé de papier déchiré (8,4 × 9,1) : les plaques
 * transparentes sont triées par leur centre ; une plaque plus petite passait derrière le papier dès que la caméra regardait vers le haut.
 */
const K_LE = 1536 / 8.4, surLe = (c: CanvasRenderingContext2D, x: number, y: number, l: number, dessin: () => void): void => { c.clearRect(0, 0, 1536, 1664); c.save(); c.translate((x + 0.7) * K_LE, (9.15 - y) * K_LE); c.scale(l, l); dessin(); c.restore(); }; // coin haut gauche (x, y du monde), échelle
export const texOublie = (): CanvasTexture => texture("n99-som-oublie", 1536, 1664, (c) => surLe(c, -0.2, 7.59, (5.4 * K_LE) / 1024, () => {
  ecrire(c, "N'OUBLIE PAS :", 512, 118, 980, 168, "#F7FAFF", ["#5C6E92", 16], MAIN);
  c.globalAlpha = 0.5; c.fillStyle = "#EDF3FF"; for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(300 + i * 21, 330 + 22 * Math.sin(i * 1.7), 46, 22 + 10 * Math.sin(i), -0.25, 0, 7); c.fill(); } c.globalAlpha = 1;
}));
export const texLouMur = (): CanvasTexture => texture("n99-som-lou-mur", 1536, 1664, (c) => surLe(c, 1.4, 6.355, (2.5 * K_LE) / 512, () => { ecrire(c, "LOU", 256, 132, 470, 220, "#FFFFFF", ["#4C5F88", 20], MAIN); }));
/** Le même mot, au crayon, sous le petit bonhomme. */
export const texLou = (): CanvasTexture => texture("n99-som-lou", 512, 256, (c) => { c.clearRect(0, 0, 512, 256); ecrire(c, "LOU", 256, 132, 470, 220, "#33456E", undefined, MAIN); });
/** Petits dessins punaisés : maison, bateau, baleine, arbre, fusée de papier, chat. */
export const texDessin = (i: number, q: number): CanvasTexture => texture(`n99-som-dessin|${i}|${q}`, 384, 300, (c) => {
  const v = V(q), g = (x: string) => gris(x, v), e = q > 1 ? "#33456E" : "#8A94A8", a = 0.28 + 0.72 * (q / 4), P = (pts: Array<[number, number]>, col: string) => { c.globalAlpha = a; c.fillStyle = g(col); c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.globalAlpha = 1; trait(c, pts, 6, e, true); };
  c.fillStyle = q > 1 ? "#FBF8EF" : "#E6E7EA"; c.fillRect(0, 0, 384, 300); user(c, 384, 300, i + 3, 0.5);
  if (i === 0) { P([[90, 260], [90, 140], [270, 140], [270, 260]], "#E8D3B0"); P([[70, 146], [180, 56], [290, 146]], "#5E86C0"); P([[160, 260], [160, 190], [204, 190], [204, 260]], "#6FB0A0"); }
  if (i === 1) { P([[70, 190], [320, 190], [270, 250], [120, 250]], "#5E86C0"); P([[190, 180], [190, 50], [290, 172]], "#B7DDE8"); trait(c, [[20, 256], [80, 268], [140, 254], [200, 268], [260, 254], [360, 266]], 7, g("#5FA8DC")); }
  if (i === 2) { P([[60, 190], [110, 120], [230, 110], [300, 170], [350, 120], [346, 200], [290, 214], [220, 240], [110, 236]], "#7FA9E0"); c.fillStyle = e; c.beginPath(); c.arc(112, 172, 8, 0, 7); c.fill(); trait(c, [[160, 100], [150, 50], [130, 44]], 7, g("#5FA8DC")); trait(c, [[160, 100], [172, 50], [194, 46]], 7, g("#5FA8DC")); }
  if (i === 3) { P([[174, 270], [178, 170], [212, 170], [216, 270]], "#A9845E"); P([[100, 170], [120, 80], [196, 40], [272, 84], [292, 168], [196, 196]], "#79B86C"); }
  if (i === 4) { P([[150, 230], [150, 110], [192, 40], [234, 110], [234, 230]], "#D6E2EE"); P([[150, 190], [104, 250], [150, 236]], "#8A7ADA"); P([[234, 190], [280, 250], [234, 236]], "#8A7ADA"); c.fillStyle = g("#6FB8E0"); c.beginPath(); c.arc(192, 130, 20, 0, 7); c.fill(); }
  if (i === 5) { P([[100, 250], [90, 140], [104, 80], [140, 116], [230, 116], [266, 80], [280, 140], [270, 250]], "#C9B49C"); c.fillStyle = e; for (const x of [150, 220]) { c.beginPath(); c.arc(x, 165, 9, 0, 7); c.fill(); } trait(c, [[160, 200], [185, 214], [210, 200]], 6, e); }
});
/** La toise : deux colonnes de traits, une grande, une petite ; plus aucun nom. */
export const texToise = (q: number): CanvasTexture => texture(`n99-som-toise|${q}`, 256, 1024, (c) => {
  c.fillStyle = gris("#F1E6CF", V(q)); c.fillRect(0, 0, 256, 1024); c.strokeStyle = "#5C6E92"; c.lineWidth = 5; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(0, 1010 - i * 25); c.lineTo(i % 4 ? 26 : 52, 1010 - i * 25); c.stroke(); }
  c.lineWidth = 9; c.strokeStyle = gris("#3E8468", V(q)); for (const y of [560, 470, 392, 310, 236, 176]) { c.beginPath(); c.moveTo(72, y); c.lineTo(156, y - 3); c.stroke(); } c.strokeStyle = gris("#5E86C0", V(q)); for (const y of [840, 762, 690, 640]) { c.beginPath(); c.moveTo(168, y); c.lineTo(244, y + 3); c.stroke(); }
});
/** Le panneau du palier : « DERNIER ÉTAGE / NE FRAPPEZ PAS ». Hauteur / largeur = 0,5. */
export const RATIO_PALIER = 0.5;
export const texPalier = (): CanvasTexture => texture("n99-som-palier", 1024, 512, (c) => {
  c.fillStyle = "#F2ECDC"; c.fillRect(0, 0, 1024, 512); user(c, 1024, 512, 57); c.strokeStyle = "#24406E"; c.lineWidth = 20; rr(c, 22, 22, 980, 468, 26); c.stroke(); c.fillStyle = "#24406E"; rr(c, 22, 22, 980, 176, 26); c.fill();
  ecrire(c, "DERNIER ÉTAGE", 512, 116, 900, 128, "#F2ECDC"); ecrire(c, "NE FRAPPEZ PAS", 512, 342, 900, 176, "#1E2A44");
});
/** L'ombre portée de deux frères, poing contre poing : sur le mur, dans la lumière de la bille. Hauteur / largeur = 0,72. */
export const RATIO_OMBRE = 0.72;
export const texOmbre = (): CanvasTexture => texture("n99-som-ombre", 768, 553, (c) => { c.clearRect(0, 0, 768, 553); const o = "#26345C", s = { peau: o, poil: o, haut: o, bas: o, ombre: o }; c.filter = "blur(5px)"; bonhomme(c, 262, 540, 480, { ...s, bras: 1 }); bonhomme(c, 552, 540, 316, { ...s, bras: -1 }); c.filter = "none"; });
/** La petite chambre du soir : banderole et pancarte peintes par un enfant de huit ans. */
export const texBienvenue = (): CanvasTexture => texture("n99-som-bienvenue", 1280, 256, (c) => {
  c.clearRect(0, 0, 1280, 256); c.fillStyle = "#FFF8EC"; c.beginPath(); c.moveTo(10, 20); c.quadraticCurveTo(640, 80, 1270, 20); c.lineTo(1262, 196); c.quadraticCurveTo(640, 256, 18, 196); c.closePath(); c.fill(); c.strokeStyle = "#7FB0E4"; c.lineWidth = 10; c.stroke();
  const M = "BIENVENUE PETIT FRÈRE", C = ["#4F86C8", "#3E9A7E", "#8A7ADA", "#4FA8C0"], pas = 1130 / M.length; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 92px ${MAIN}`;
  [...M].forEach((l, i) => { const u = (i + 0.5) / M.length, x = 75 + (i + 0.5) * pas; c.save(); c.translate(x, 122 + 30 * (1 - (2 * u - 1) ** 2)); c.rotate(0.05 * (0.5 - u) * 3 + 0.05 * Math.sin(i * 2.3)); c.fillStyle = C[i % 4]; c.fillText(l, 0, 0); c.restore(); });
});
export const texPorteSoir = (): CanvasTexture => texture("n99-som-freres", 512, 384, (c) => { c.fillStyle = "#EAF4FF"; c.fillRect(0, 0, 512, 384); c.strokeStyle = "#4F86C8"; c.lineWidth = 18; rr(c, 16, 16, 480, 352, 24); c.stroke(); ecrire(c, "CHUT…", 256, 122, 400, 130, "#33456E", undefined, MAIN); ecrire(c, "IL DORT", 256, 262, 420, 118, "#33456E", undefined, MAIN); });
void POLICE;
