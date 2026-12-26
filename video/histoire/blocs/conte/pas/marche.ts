/**
 * MARCHER DANS SES PAS : le corps avance le long d'une file d'empreintes, chaque pied se pose EXACTEMENT dans la sienne et n'en bouge plus tant qu'il porte. PUR.
 * `phi` = numéro (réel) du pas : à phi = j, le corps est au-dessus du pas j ; à phi = j + 0,5 les deux pieds sont à terre (départs et arrêts se font là).
 */
import { HANCHE, PI, borne, debout, lisse, mel, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, melAngle, saisir, squelette } from "../physique/mouvement";
import type { Empreinte } from "./histoire";

type Pied = { p: V3; t: number; appui: number };
const VOL = 0.84, TENU = 0.58;
export type OptPas = { haut?: Partial<Pose>; /** balancement des bras */ amp?: number; /** hauteur du pied en l'air */ leve?: number; torse?: number; /** enfoncement dans le sable */ creux?: number; g?: number };
export function corps(E: Empreinte[], phi: number): { x: number; z: number; ry: number } {
  const i = Math.max(0, Math.min(E.length - 2, Math.floor(phi))), k = borne(phi - i), a = E[i], b = E[i + 1];
  return { x: mel(a.cx, b.cx, k), z: mel(a.cz, b.cz, k), ry: melAngle(a.ry, b.ry, lisse(k)) };
}
function pied(E: Empreinte[], phi: number, c: 1 | -1, ech: number, leve: number, creux: number): Pied {
  const n = E.length, d = E[0].c === c ? 0 : 1; // premier pas de ce côté
  let j = d + 2 * Math.floor((phi + TENU - d) / 2); if (j < 0) j = d; while (j > n - 1) j -= 2;
  const a = E[j], b = E[Math.min(n - 1, j + 2)] === undefined || j + 2 > n - 1 ? a : E[j + 2], u = b === a ? 0 : borne((phi - (j + TENU)) / VOL), e = lisse(u), bouge = Math.hypot(b.x - a.x, b.z - a.z) > 0.02;
  const vol = bouge ? u : 0, h = Math.sin(PI * vol) * leve * ech;
  return { p: [mel(a.x, b.x, e), h - creux * (1 - Math.sin(PI * vol)), mel(a.z, b.z, e)], t: vol > 0 && vol < 1 ? 0.42 * Math.sin(PI * borne(vol / 0.55)) - 0.24 * Math.sin(PI * borne((vol - 0.55) / 0.45)) : 0, appui: vol <= 0 || vol >= 1 ? 1 : 1 - lisse(borne(vol / 0.3)) + lisse(borne((vol - 0.8) / 0.2)) };
}
export function auPas(E: Empreinte[], phi0: number, ech: number, T: number, o: OptPas = {}): { p: V3; ry: number; pose: Pose } {
  const n = E.length, phi = borne(phi0, 0.5, n - 1.5), leve = o.leve ?? 0.12, creux = o.creux ?? 0.02, C = corps(E, phi), p: V3 = [C.x, 0, C.z];
  const y = (f: number): number => { const q = borne(f, 0.5, n - 1.5), k = corps(E, q); let m = 0.01; for (const c of [1, -1] as const) { const w = pied(E, q, c, ech, leve, creux), r = Math.min(0.72, Math.hypot(w.p[0] - k.x, w.p[2] - k.z) / ech); m = Math.max(m, w.appui * (0.945 - Math.sqrt(0.945 * 0.945 - r * r) - w.p[1] / ech)); } return m; };
  let h = 0, w = 0; for (let i = -3; i <= 3; i++) { const q = 4 - Math.abs(i); h += q * y(phi + i * 0.13); w += q; }
  const am = o.amp ?? 0.5, bal = Math.sin((phi + 0.5) * PI) * (E[0].c === 1 ? 1 : -1), repos = debout(T, o.g ?? 0), G = pied(E, phi, 1, ech, leve, creux), D = pied(E, phi, -1, ech, leve, creux);
  const pose: Pose = { ...repos, y: -0.013 - h / w, torse: o.torse ?? 0.04, roulis: 0.022 * bal, tete: [0, -0.02, -0.02 * bal], bg: [repos.bg[0] + 0.5 * am * bal, 0.06, -0.14 - 0.12 * am], bd: [repos.bd[0] - 0.5 * am * bal, 0.06, -0.14 - 0.12 * am], pg: G.t, pd: D.t, ...o.haut };
  const sq = squelette(p, C.ry, pose, ech); pose.jg = jambeVers(sq, "g", G.p); pose.jd = jambeVers(sq, "d", D.p);
  return { p, ry: C.ry, pose };
}
/** Pieds posés où l'on veut (monde), le corps entre les deux : pour s'arrêter dans ses pas, tendre un orteil, s'accroupir. `y` = hauteur du bassin ajoutée. */
export function surPieds(p: V3, ry: number, ech: number, pose: Pose, g: V3, d: V3, tang: { g?: number; d?: number } = {}): Pose {
  const sq = squelette(p, ry, pose, ech); return { ...pose, jg: jambeVers(sq, "g", g), jd: jambeVers(sq, "d", d), pg: tang.g ?? 0, pd: tang.d ?? 0 };
}
/** Point au sol dans le repère d'un corps : `x` vers sa gauche, `z` devant lui. */
export const ici = (p: V3, ry: number, x: number, z: number, y = 0): V3 => [p[0] + Math.cos(ry) * x + Math.sin(ry) * z, p[1] + y, p[2] - Math.sin(ry) * x + Math.cos(ry) * z];
/** À quatre pattes : mains et pieds posés sur quatre points ; `f` = phase du pas de chat (les membres opposés avancent ensemble), `ec` = écart latéral. */
export function quatrePattes(p: V3, ry: number, ech: number, T: number, o: { f?: number; pas?: number; ec?: number; tete?: [number, number, number?]; dos?: number } = {}): Pose {
  const f = o.f ?? 0, L = o.pas ?? 0, ec = o.ec ?? 0.3, A = (q: number): [number, number] => { const m = ((q % 1) + 1) % 1; return m < 0.5 ? [L * (0.5 - m * 2), 0] : [L * (-0.5 + lisse((m - 0.5) * 2)), 0.13 * Math.sin(PI * (m - 0.5) * 2)]; };
  const b: Pose = { y: 0.6 - HANCHE + 0.012 * Math.sin(T * 1.8), torse: 1.36 + (o.dos ?? 0), tete: o.tete ?? [0, -1.05, 0], bg: [-1.4, 0, -0.1], bd: [-1.4, 0, -0.1], jg: [0], jd: [0] };
  const [g1, h1] = A(f), [g2, h2] = A(f + 0.5), q = surPieds(p, ry, ech, b, ici(p, ry, ec * 0.75 * ech, (-0.42 + g1) * ech, h1 * ech), ici(p, ry, -ec * 0.75 * ech, (-0.42 + g2) * ech, h2 * ech), { g: 0.5, d: 0.5 });
  return saisir(p, ry, ech, q, { g: ici(p, ry, ec * ech, (0.92 + g2) * ech, (0.06 + h2) * ech), d: ici(p, ry, -ec * ech, (0.92 + g1) * ech, (0.06 + h1) * ech) }, 1);
}
/** Accroupi, talons au sol : `k` 0 = debout, 1 = accroupi. */
export function accroupi(p: V3, ry: number, ech: number, pose: Pose, k: number, ec = 0.24): Pose {
  return surPieds(p, ry, ech, { ...pose, y: (pose.y ?? -0.02) - 0.42 * k, torse: (pose.torse ?? 0) + 0.32 * k }, ici(p, ry, ec * ech, 0.02), ici(p, ry, -ec * ech, 0.02));
}
export const bras = (x: number, z = 0.06, pli = -0.1): Mb => [x, z, pli];
