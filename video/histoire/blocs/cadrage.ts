/**
 * RECADRAGE : corrige la caméra d'un plan sans toucher à sa mise en scène (ordre de Gabriel du 23 déc. 2026 : personnages ENTIERS dans le cadre).
 * Les réglages sont calculés par `npx tsx scripts/recadrer.ts <id>` et rangés dans `cadrages/<id>.json` (puis `cadrages/index.ts`) ;
 * le mouvement de caméra écrit dans le plan est gardé : on lui ajoute un recul, un décalage, un lacet, un tangage et un angle de champ constants.
 */
import type { CtxGen, EtatGen, PlanGen } from "./types";

type V3 = [number, number, number];
export type Reglage = {
  /** recul le long de l'axe, décalage à droite, élévation (unités du monde) */ r: number; c: number; h: number;
  /** lacet et tangage ajoutés (radians) */ l: number; t: number;
  /** multiplicateur de la tangente du demi-angle de champ */ k: number;
  /** le cadrage serré d'origine revient sur les `gros` dernières secondes du plan (un vrai cut, 1,5 s au plus) */ gros?: number;
  /** réglé à la main : le programme n'y touche plus */ main?: boolean;
};
export type Reglages = Record<string, Reglage>;
export type CamR = { pos: V3; look: V3; fov: number };

export function appliquer(cam: CamR, g: Reglage): CamR {
  const d = cam.look.map((v, i) => v - cam.pos[i]) as V3, l = Math.hypot(...d) || 1, F = d.map((v) => v / l) as V3, rl = Math.hypot(F[0], F[2]) || 1e-6, R: V3 = [-F[2] / rl, 0, F[0] / rl];
  const pos: V3 = [cam.pos[0] - F[0] * g.r + R[0] * g.c, cam.pos[1] - F[1] * g.r + g.h, cam.pos[2] - F[2] * g.r + R[2] * g.c];
  const lac = Math.atan2(F[0], -F[2]) + g.l, tan = Math.max(-1.45, Math.min(1.45, Math.asin(Math.max(-1, Math.min(1, F[1]))) + g.t)), L = l + Math.max(0, g.r);
  return { pos, look: [pos[0] + Math.sin(lac) * Math.cos(tan) * L, pos[1] + Math.sin(tan) * L, pos[2] - Math.cos(lac) * Math.cos(tan) * L], fov: (Math.atan(Math.tan((cam.fov * Math.PI) / 360) * g.k) * 360) / Math.PI };
}

/** Instant (depuis le début du plan) où le cadrage serré revient ; `d` = durée du plan. */
export const retour = (g: Reglage | undefined, d: number) => (g?.gros && d - g.gros > 0.6 ? d - g.gros : Infinity);

export function recadrer(plans: PlanGen[], G: Reglages | undefined): PlanGen[] {
  if (!G) return plans;
  return plans.map((p) => {
    const g = G[p.id];
    if (!g) return p;
    return { ...p, etat: (c: CtxGen): EtatGen => {
      const e = p.etat(c);
      if (c.t >= retour(g, c.d)) return e;
      const cam = appliquer(e.cam as CamR, g), f = e.cine?.focus as number | undefined;
      if (f === undefined) return { ...e, cam };
      const o = e.cam as CamR, l = Math.hypot(o.look[0] - o.pos[0], o.look[1] - o.pos[1], o.look[2] - o.pos[2]) || 1; // le point net reste au même endroit du décor
      return { ...e, cam, cine: { ...e.cine, focus: Math.hypot(...([0, 1, 2].map((i) => o.pos[i] + ((o.look[i] - o.pos[i]) / l) * f - cam.pos[i]) as V3)) } };
    } };
  });
}
