/**
 * « Reggae » — disposition des silhouettes noires sans visage de la salle souterraine (repère local de la salle) :
 * ~400 silhouettes qui dansent en rythme (75 BPM, phases en groupes) et un petit groupe de silhouettes FIGÉES (immobiles, tête basse) dans
 * un coin à gauche de l'estrade, à l'écart. Une clairière libre devant l'estrade (narrateur, chien) et un couloir central pour le narrateur.
 */
import type { V3 } from "../../geo";
import { CLAIRIERE_C, CLAIRIERE_R, FIGEES_C } from "./monde";

export type Sil = { x: number; z: number; ry: number; g: number; v: number; e: number; fig: boolean };
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const R_FIGEES = 7.2;

function construire(): Sil[] {
  const out: Sil[] = [];
  let n = 0;
  for (let x = -53; x <= 53; x += 3.2) {
    for (let z = -4; z <= 46; z += 3.4) {
      const i = n++;
      const px = x + (alea(i * 3) - 0.5) * 1.6 + (Math.round((z + 4) / 3.4) % 2 ? 1.0 : 0);
      const pz = z + (alea(i * 5 + 1) - 0.5) * 1.6;
      if (Math.hypot(px - CLAIRIERE_C[0], pz - CLAIRIERE_C[2]) < CLAIRIERE_R) continue;
      if (Math.abs(px) < 3.0 && pz > CLAIRIERE_C[2]) continue;
      if (Math.hypot(px - FIGEES_C[0], pz - FIGEES_C[2]) < R_FIGEES + 2.2) continue;
      out.push({ x: px, z: pz, ry: Math.atan2(-px * 0.25, -(pz + 30)) + (alea(i * 7 + 2) - 0.5) * 0.7, g: alea(i * 11 + 3) * Math.PI * 2 * 0.0 + Math.floor(alea(i * 11 + 3) * 3) * 0.55, v: Math.floor(alea(i * 13 + 4) * 4), e: 0.92 + alea(i * 17 + 5) * 0.2, fig: false });
    }
  }
  // les silhouettes figées : deux rangs serrés dans le coin, tête basse, tournées vers le mur
  const fig: Array<[number, number]> = [];
  for (let k = 0; k < 16; k++) {
    const r = k < 7 ? 2.2 : k < 13 ? 4.4 : 6.0;
    const a = (k < 7 ? k / 7 : k < 13 ? (k - 7) / 6 : (k - 13) / 3) * Math.PI * 2 + (k % 2) * 0.3;
    fig.push([FIGEES_C[0] + Math.cos(a) * r, FIGEES_C[2] + Math.sin(a) * r]);
  }
  fig.forEach(([x, z], k) => out.push({ x, z, ry: Math.atan2(FIGEES_C[0] - x, FIGEES_C[2] - z) + Math.PI * 0.85 + (alea(k + 90) - 0.5) * 0.6, g: 0, v: 0, e: 0.95 + alea(k + 33) * 0.1, fig: true }));
  return out;
}
export const SILHOUETTES: Sil[] = construire();
/** Position (monde local de la salle) d'une silhouette dansante au hasard proche d'un point : sert aux nuages de « tristesses ». */
export function proches(centre: V3, n: number): Sil[] {
  return SILHOUETTES.filter((s) => !s.fig).sort((a, b) => Math.hypot(a.x - centre[0], a.z - centre[2]) - Math.hypot(b.x - centre[0], b.z - centre[2])).slice(0, n);
}
