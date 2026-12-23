/** Géométrie du cadrage : où tombent dans l'image les boîtes d'un corps (partagé par controle-cadrage et recadrer). */
import { corpsDe, type Boite } from "../../video/histoire/blocs/conte/physique/corps";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number };
export type Cadre = { x0: number; x1: number; y0: number; y1: number; derriere: boolean };
export type Zone = { x0: number; x1: number; y0: number; y1: number };
/** zone sûre : l'interface des Shorts couvre le haut et le bas ; une longue n'a pas d'interface */
export const zoneSure = (longue: boolean): Zone => (longue ? { x0: 0.03, x1: 0.97, y0: 0.03, y1: 0.97 } : { x0: 0.03, x1: 0.97, y0: 0.12, y1: 0.8 });

export function base(c: Cam) {
  const f = c.look.map((v, i) => v - c.pos[i]) as V3, l = Math.hypot(...f) || 1, F = f.map((v) => v / l) as V3, rl = Math.hypot(F[0], F[2]) || 1e-6, R: V3 = [-F[2] / rl, 0, F[0] / rl];
  return { F, R, U: [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]] as V3, th: Math.tan((c.fov * Math.PI) / 360), l };
}
/** Rectangle occupé dans l'image par des boîtes (0..1 = l'image, y vers le bas). */
export function cadre(c: Cam, B: Boite[], ASPECT: number): Cadre {
  const { F, R, U, th } = base(c), r: Cadre = { x0: 9, x1: -9, y0: 9, y1: -9, derriere: false };
  for (const b of B) for (let k = 0; k < 8; k++) {
    const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], d = [0, 1, 2].map((i) => b.c[i] + s[0] * b.h[0] * b.ax[0][i] + s[1] * b.h[1] * b.ax[1][i] + s[2] * b.h[2] * b.ax[2][i] - c.pos[i]);
    let z = d[0] * F[0] + d[1] * F[1] + d[2] * F[2]; if (z < 0.1) { r.derriere = true; z = 0.1; }
    const x = 0.5 + (d[0] * R[0] + d[1] * R[1] + d[2] * R[2]) / z / th / ASPECT / 2, y = 0.5 - (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z / th / 2;
    r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); r.y0 = Math.min(r.y0, y); r.y1 = Math.max(r.y1, y);
  }
  return r;
}
export const centre = (c: Cam, b: Boite, A: number) => cadre(c, [{ ...b, h: [0, 0, 0] }], A);
export const dedans = (q: Cadre) => !q.derriere && q.x0 > 0 && q.x0 < 1 && q.y0 > 0 && q.y0 < 1;
export const depasse = (q: Cadre, z = { x0: 0, x1: 1, y0: 0, y1: 1 }, m = 0.008) => (q.derriere ? 9 : Math.max(z.x0 - q.x0, q.x1 - z.x1, z.y0 - q.y0, q.y1 - z.y1) - m);
/** Réglage (fov et visée) qui fait tenir ces boîtes dans la zone sûre, caméra immobile. */
export function regle(c: Cam, B: Boite[], ASPECT: number, Z: Zone): Cam {
  let q: Cam = { ...c, look: [...c.look] as V3 };
  for (let i = 0; i < 14; i++) {
    const k = cadre(q, B, ASPECT), { R, U, th, l, F } = base(q), dx = (k.x0 + k.x1) / 2 - (Z.x0 + Z.x1) / 2, dy = (k.y0 + k.y1) / 2 - (Z.y0 + Z.y1) / 2;
    const e = Math.max((k.x1 - k.x0) / (Z.x1 - Z.x0), (k.y1 - k.y0) / (Z.y1 - Z.y0)), a = Math.max(-0.5, Math.min(0.5, dx * 2 * th * ASPECT)), b = Math.max(-0.5, Math.min(0.5, -dy * 2 * th));
    q = { pos: q.pos, look: [0, 1, 2].map((j) => q.pos[j] + l * (F[j] + R[j] * a * 0.8 + U[j] * b * 0.8)) as V3, fov: Math.min(150, (Math.atan(th * Math.min(1.6, Math.max(0.7, e))) * 360) / Math.PI) };
  }
  return q;
}

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** le segment a→b traverse-t-il la boîte (gonflée de m) ? */
export function coupe(a: V3, b: V3, B: Boite, m = 0): boolean {
  const o = sub(a, B.c), d = sub(b, a); let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const p = dot(o, B.ax[i]), v = dot(d, B.ax[i]), h = B.h[i] + m;
    if (Math.abs(v) < 1e-9) { if (Math.abs(p) > h) return false; continue; }
    const x = (-h - p) / v, y = (h - p) / v; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y));
    if (t0 > t1) return false;
  }
  return true;
}
export const dans = (p: V3, B: Boite, m = 0) => { const o = sub(p, B.c); return B.ax.every((x, i) => Math.abs(dot(o, x)) < B.h[i] + m); };
/** Les parties du corps qu'aucun meuble ne cache (derrière un comptoir, on ne demande pas de cadrer des jambes invisibles). La tête compte toujours. */
export function visibles(pos: V3, B: Boite[], tete: Boite, S: Boite[]): Boite[] {
  const c = B.reduce((a, b) => [a[0] + b.c[0] / B.length, a[1] + b.c[1] / B.length, a[2] + b.c[2] / B.length] as V3, [0, 0, 0] as V3), pres = S.filter((s) => coupe(pos, c, s, 1.6));
  return B.filter((b) => b === tete || !pres.some((s) => Math.max(...s.h) > 0.3 && !dans(pos, s) && !dans(b.c, s) && coupe(pos, b.c, s)));
}

export type Quelquun = { id: string; p: V3; parle: boolean; corps: Record<string, Boite> };
/** Tous ceux que le cadre doit respecter : les acteurs (hors figurants), et les `sujets` du monde (chat, statue, objet qui parle : héros sans squelette d'acteur). */
export function presents(DEF: any, d: unknown, T: number): Quelquun[] {
  const A = (DEF.acteurs(d, T) as any[]).filter((a) => !a.figurant && !a.etat?.fond && a.p.every(Number.isFinite) && a.p[1] > -60).map((a) => ({ id: a.id as string, p: a.p as V3, parle: (a.ouv ?? 0) > 0, corps: corpsDe(a.sq) as unknown as Record<string, Boite> }));
  const S = ((DEF.sujets?.(d, T) ?? []) as Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }>).map((s) => {
    const B = s.boites.map((b) => ({ c: b.c, h: b.h, ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], r: Math.hypot(...b.h) }) as unknown as Boite);
    return { id: s.id, p: B[0].c as V3, parle: Boolean(s.parle), corps: Object.fromEntries(B.map((b, i) => [["tete", "bassin"][i] ?? `b${i}`, b])) };
  });
  return [...A, ...S];
}
