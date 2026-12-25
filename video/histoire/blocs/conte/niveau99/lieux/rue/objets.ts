/** Lieu « rue » : petits objets (ballon, cartable et son 0 à la craie). PUR. Aucun rouge, aucun or. */
import { bx, pq, sp, type ListeO } from "../../../atelier/dessin";
import { nuance } from "../../../atelier/decors";
import { PI, tr, type M4, type V3 } from "../../../fleurs/poses";
import { texZeroCraie } from "./toile";

/** Ballon d'enfant, blanc et bleu ; `roule` = angle (rad) autour de x. */
export function ballon(L: ListeO, p: V3, roule: number, r = 0.3): void {
  sp(L, p, [2 * r, 2 * r, 2 * r], "#F6F4EC", "lisse", [roule, 0, 0]);
  for (let i = 0; i < 6; i++) { const a = roule + (i * PI) / 3; bx(L, [p[0], p[1] + Math.cos(a) * r * 0.9, p[2] + Math.sin(a) * r * 0.9], [r * 1.0, 0.07, r * 0.52], i % 2 ? "#3E86C8" : "#6EC0A8", "lisse", [a, 0, 0], null, undefined, false); }
}
/** Cartable bleu canard sur le dos d'un enfant (repère du torse) ; `zero` 0..1 : le 0 à la craie est là, `efface` 0..1 : une main l'efface. */
export function cartable(L: ListeO, torse: M4, zero = 1, efface = 0): void {
  const M = tr(torse, [0, 0.5, -0.46]), c = "#2E7E8E"; const B = (p: V3, s: V3, k: string, f: "cuir" | "metal" | "tissu" = "cuir") => bx(L, p, s, k, f, undefined, M, undefined, false);
  B([0, 0, 0], [0.86, 0.8, 0.34], c); B([0, 0.2, -0.185], [0.88, 0.44, 0.04], nuance(c, 1.12)); B([0, 0.43, 0], [0.88, 0.07, 0.36], nuance(c, 0.86)); B([0, -0.3, -0.19], [0.62, 0.16, 0.05], nuance(c, 0.86));
  for (const s of [-1, 1]) { B([s * 0.26, -0.06, -0.215], [0.09, 0.12, 0.03], "#C8CED6", "metal"); B([s * 0.26, 0.06, 0.76], [0.11, 0.66, 0.05], nuance(c, 0.8), "tissu"); B([s * 0.26, 0.42, 0.46], [0.11, 0.06, 0.62], nuance(c, 0.8), "tissu"); }
  if (zero > 0.02) pq(L, [0, 0.02, -0.235], [0.8 * zero, 0.8 * zero], texZeroCraie(efface), { r: [0, PI, 0], M, alpha: true, rug: 0.95 });
}
