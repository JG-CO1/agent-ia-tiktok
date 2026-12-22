/**
 * Ce que le détecteur sait lire. Un monde récent fournit `video/histoire/blocs/conte/<monde>/physique.ts` avec `physique(data): MondePhysique`
 * (acteurs + solides nommés, mobiles compris) : c'est la règle depuis le lot 35. Les mondes des lots 33 et 34 sont lus ici par des adaptateurs :
 * leurs solides sont déduits des listes de boîtes du décor FIXE (les meubles mobiles n'y figurent pas).
 */
import fs from "node:fs";
import path from "node:path";
import { boiteDe, type Acteur, type MondePhysique, type Solide } from "../../video/histoire/blocs/conte/physique/corps";

type ListeB = { b: Array<{ m: any; c?: string; k?: string }>; c?: Array<{ m: any; k?: string }>; s?: Array<{ m: any; k?: string }>; p?: Array<{ m: any; alpha?: boolean }> };
const memo = new WeakMap<object, Solide[]>();
/** Solides d'une liste de dessin : boîtes, cylindres (boîte inscrite) et grandes plaques horizontales (sols). */
export function solidesDe(L: ListeB): Solide[] {
  let S = memo.get(L);
  if (S) return S;
  S = [];
  for (const x of L.b) if (x.k !== "lum") S.push(boiteDe(x.m));
  for (const x of L.c ?? []) {
    const b = boiteDe(x.m);
    b.h = [b.h[0] * 0.86, b.h[1], b.h[2] * 0.86];
    S.push(b);
  }
  for (const x of L.p ?? []) {
    const b = boiteDe(x.m);
    if (!x.alpha && Math.abs(b.ax[2][1]) > 0.9 && b.h[0] > 0.8 && b.h[1] > 0.8) S.push({ ...b, h: [b.h[0], b.h[1], 0.01] });
  }
  memo.set(L, S);
  return S;
}
/** Posture déduite de la pose (mondes anciens) : couché, à genoux, assis, debout. */
export function posture(p: any, rx = 0): Acteur["posture"] {
  if (Math.abs(rx) > 1.0) return "couche";
  if ((p.jg?.[0] ?? 0) < -0.95 && (p.jd?.[0] ?? 0) < -0.95) return "assis";
  if (Math.max(p.jg?.[2] ?? 0, p.jd?.[2] ?? 0) > 1.25 && (p.y ?? 0) < -0.2) return "genoux";
  return "debout";
}
type A = { id: string; p: any; ry: number; ech?: number; rx?: number; pose: any };

export async function mondeDe(nom: string, data: any): Promise<MondePhysique | null> {
  const base = path.resolve("video/histoire/blocs/conte", nom);
  if (fs.existsSync(path.join(base, "physique.ts"))) return (await import(path.join(base, "physique.ts"))).physique(data);
  const M = (f: string) => import(path.join(base, f));
  const { squelette } = await import("../../video/histoire/blocs/conte/fleurs/poses");
  const act = (a: A, sq?: any, etat?: Acteur["etat"]): Acteur => ({ id: a.id, p: a.p, ry: a.ry, ech: a.ech ?? 1, sq: sq ?? squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0), posture: posture(a.pose, a.rx), etat });
  if (nom === "rires" || nom === "chaise") {
    const [H, D] = [await M("histoire.ts"), await M("decors.ts")];
    return {
      acteurs: (T) => H.scene(data, T).acts.map((a: A) => act(a)),
      solides: (T) => (nom === "rires" ? solidesDe(D.fixe(D.lieu(H.seg(data, T)))) : solidesDe(D.decor().fixe)),
    };
  }
  if (nom === "phare") {
    const [H, D] = [await M("histoire.ts"), await M("decors.ts")];
    return {
      acteurs: (T) => H.acteurs(data, T).map((a: A) => act(a)),
      solides: (T) => {
        const amb = H.ambiance(data, T);
        return H.dedans(amb) ? solidesDe(D.decorDedans(data, T)) : solidesDe(D.decorFixe(amb === "crepuscule" ? "crepuscule" : amb === "pluie" ? "pluie" : "nuit"));
      },
    };
  }
  if (nom === "patinoire") {
    const [H, D] = [await M("histoire.ts"), await M("decors.ts")];
    return {
      acteurs: (T) => H.acteurs(data, T).map((a: A & { patins?: boolean }) => act(a, undefined, a.patins ? { glisse: true } : undefined)),
      solides: (T) => (H.ambiance(data, T) === "maison" ? solidesDe(D.decorMaison()) : solidesDe(D.decorSalle(true, true, true))),
      sol: (_x, _z, y) => (y > -0.3 && y < 0.6 ? 0 : -Infinity), // la glace et le béton (surfaces dessinées à part)
    };
  }
  if (nom === "commentateurs" || nom === "phrases") {
    const H = await M("histoire.ts");
    const D = await M("decor.ts");
    return {
      acteurs: (T) => H.acteurs(data, nom === "phrases" ? H.temps(data.e, T) : T).map((a: A) => act(a, H.squeletteA(a))),
      solides: (T) => (nom === "phrases" ? solidesDe(D.fixe(data.e, H.temps(data.e, T))) : solidesDe(D.decor(D.lieuDe(H.sceneA(data.e, T))))),
    };
  }
  return null;
}
/** Préparation du récit (instants clés) : `mise.ts` du monde. */
export async function preparer(nom: string, recit: any, minutage: any): Promise<any> {
  const f = path.resolve("video/histoire/blocs/conte", nom, "mise.ts");
  return (await import(f)).preparer(recit, minutage);
}
