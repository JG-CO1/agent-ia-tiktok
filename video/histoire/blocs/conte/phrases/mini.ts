/** « Personne ne finit ses phrases » — scène de l'image brute de miniature : une maison à moitié partie en fumée, la bulle « … ». */
import { MINI } from "./histoire";
import { bl, bx, pq, type ListeP } from "./objets";
import { alea, tr } from "./poses";
import { texBulleMini } from "./toile";

const MUR = "#5A5FE6";
const TOIT = "#FF7A3C";

export function decorMini(L: ListeP): void {
  const [x, , z] = MINI.margot;
  // le sol de la place (lignes de cahier) et le pré derrière
  bx(L, [x, -0.1, 0], [40, 0.2, 14], "#F0DFB6");
  for (let i = 0; i < 9; i++) bx(L, [x, 0.005, 6 - i * 1.4], [40, 0.02, 0.09], i % 4 ? "#7FA8EC" : "#3F78DC");
  bx(L, [x, -0.12, -27], [120, 0.2, 40], "#7CCB4A");
  // la maison : entière à gauche, en miettes à droite
  const zM = -5;
  const g = x - 2.9; // bord gauche
  const c = 0.42;
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 12; i++) {
      const fuite = i - 5.2 + 1.3 * (alea(i * 13 + j * 7) - 0.5) - 0.12 * j;
      const u = Math.max(0, fuite);
      if (u > 5) continue;
      const k = 1 - u * 0.16;
      bx(L, [g + (i + 0.5) * c + u * 0.16, 0.2 + (j + 0.5) * c + u * 0.2 * alea(i + j * 31), zM + u * 0.12], [c * k, c * k, u > 0 ? c * k : 1.6], MUR, "mat", u > 0 ? [u * 0.3 * alea(i + j), u * 0.25, u * 0.35 * (alea(i * 3 + j) - 0.5)] : undefined);
    }
  // toit à redans
  for (let j = 0; j < 4; j++)
    for (let i = j; i < 7; i++) {
      const u = Math.max(0, i - 4 + 0.5 * alea(i + 9 * j));
      const k = 1 - u * 0.2;
      bx(L, [g - 0.2 + (i + 0.5) * 0.46 + u * 0.18, 5.45 + j * 0.42 + u * 0.22, zM], [0.46 * k, 0.42 * k, (u > 0 ? 0.46 : 2) * k], TOIT, "mat", u > 0 ? [u * 0.3, u * 0.2, -u * 0.25] : undefined);
    }
  // fenêtres allumées du côté encore là
  for (const y of [1.7, 4.35]) {
    bx(L, [g + 1.05, y, zM + 0.83], [1.12, 1.3, 0.1], "#FFFFFF");
    bx(L, [g + 1.05, y, zM + 0.87], [0.88, 1.06, 0.1], "#FFD84A");
    bx(L, [g + 1.05, y, zM + 0.94], [0.08, 1.06, 0.04], "#FFFFFF");
    bx(L, [g + 1.05, y, zM + 0.95], [0.88, 0.08, 0.04], "#FFFFFF");
  }
  // la fumée qui la mange, plus claire en haut
  for (let i = 0; i < 46; i++) {
    const h = alea(i + 20);
    bl(L, [x + 0.35 + 2.9 * alea(i) + 0.5 * h, 0.2 + h * 6.6, zM + 0.4 + 1.3 * alea(i + 50)], 0.7 + 1.1 * alea(i + 80), ["#F4EEFF", "#CFC4F2", "#B3A4E6", "#FFD9E6"][i % 4], "sans");
  }
  const M = tr(null, [x + 0.72, 3.04, z + 0.45], [0, 0, -0.04]);
  // fond opaque : sans lui, l'ombrage de contact de la fumée se voit à travers la plaque
  bx(L, [0, 0.057, -0.03], [0.47, 0.335, 0.02], "#FFFFFF", "lum", undefined, M);
  bx(L, [0, 0.057, -0.03], [0.614, 0.175, 0.02], "#FFFFFF", "lum", undefined, M);
  for (const u of [1, -1]) for (const v of [1, -1]) bl(L, [u * 0.229, 0.057 + v * 0.0875, -0.03], [0.16, 0.16, 0.02], "#FFFFFF", "lum", M);
  pq(L, [0, 0, 0], [0.68, 0.5], texBulleMini(), { M, alpha: true, brut: 1 });
}
