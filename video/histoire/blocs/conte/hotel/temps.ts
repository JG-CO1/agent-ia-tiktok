/** « Chambre 31 » — instants et trajectoires partagés entre le décor et les plans (sans React ni three). */
import { entre, mel } from "../../maths";

/** Instants des éclairs du souvenir (tempête). */
export const eclairs = (ev: Record<string, number>): number[] => [ev.tempete - 0.3, ev.tempete + 0.55, ev.partie + 0.35];
/** Intensité de l'éclair à l'instant T (0 à 1). */
export const eclat = (T: number, ev: Record<string, number>): number => {
  let m = 0;
  for (const t of eclairs(ev)) {
    const d = T - t;
    if (d >= 0 && d < 0.9) m = Math.max(m, Math.exp(-d * 7) * (0.6 + 0.4 * Math.abs(Math.sin(d * 36))));
  }
  return m;
};
/** Position (z, couloir) du chariot de la femme de chambre dans le souvenir. */
export const zChariot = (T: number, ev: Record<string, number>): number => mel(6, -25.4, 1 - Math.pow(1 - entre(T, ev.s7 + 0.2, ev.nom + 3.2), 2.2));
