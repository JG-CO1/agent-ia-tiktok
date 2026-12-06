/**
 * « Règle n°3 » — état de la statue à l'instant T, tel qu'il est dessiné : cibles des mains (le garçon tel qu'il est dessiné), regard (sur la mère pendant le souvenir),
 * paroles (bouche), lueur. Partagé par le décor, les caméras et les sons.
 */
import type { V3 } from "../../geo";
import { HANCHE } from "../../avatar";
import type { Acteur } from "../../ville/foule";
import { rigStatue, type RigStatue } from "./rig";
import { ciblesDe, etatStatue, type Cibles } from "./etat";
import { acteurAff, type DonneesStatueConte } from "./persos";
import { E_GAR, H_BANC, NORD, SIEGE_GAR } from "./histoire";

const GAR_DEFAUT = { p: SIEGE_GAR, ry: NORD, echelle: E_GAR, pose: { y: H_BANC / E_GAR - HANCHE } } as unknown as Acteur;

export function ciblesA(data: DonneesStatueConte, T: number): Cibles {
  const g = acteurAff(data, "gar", T);
  const c = ciblesDe(g ?? GAR_DEFAUT);
  const ev = data.ev;
  // pendant le souvenir, elle regarde la mère du garçon
  if (T >= ev.maman7 + 0.9 && T < ev.s8 - 0.2) {
    const m = acteurAff(data, "mere", T);
    if (m && m.p[2] > -300) c.regard = [m.p[0], m.p[1] + m.echelle * (HANCHE + (m.pose.y ?? 0) + 1.5), m.p[2]] as V3;
  }
  return c;
}

const cache = new Map<number, RigStatue>();
export function rigDe(data: DonneesStatueConte, T: number): RigStatue {
  const cle = Math.round(T * 1000);
  const c = cache.get(cle);
  if (c) return c;
  const r = rigStatue(etatStatue(T, data.ev, data.paroles, ciblesA(data, T)));
  if (cache.size > 400) cache.clear();
  cache.set(cle, r);
  return r;
}
