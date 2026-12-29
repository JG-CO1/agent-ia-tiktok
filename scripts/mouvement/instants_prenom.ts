/** Les instants de la deuxième phase et des scènes parlées, pour le son (en secondes de chaque scène). npx tsx scripts/mouvement/instants_prenom.ts > instants2.json */
import { SCENES } from "../../video/histoire/blocs/conte/souple/episode";
const r: Record<string, unknown> = {}; for (const [k, s] of Object.entries(SCENES)) {
  const pas: Array<[number, string, number]> = [], D = 1 / 60; for (const q of s.K.acteurs) for (const o of ["piedG", "piedD"] as const) { let haut = false, der = -1; for (let t = D; t < s.DUREE; t += D) { const y = s.P(q, s.corpsA(t), o)[1], v = (s.P(q, s.corpsA(t - D), o)[1] - y) / D; if (y > 0.15 * s.K.ech[q]) haut = true; if (haut && y < 0.125 * s.K.ech[q] && t - der > 0.15) { pas.push([+t.toFixed(3), q, +Math.min(3, Math.max(0.3, v)).toFixed(2)]); haut = false; der = t; } } }
  r[k] = { fin: s.DUREE, vb: Array.from({ length: Math.floor(s.K.fin) + 1 }, (_, n) => s.seconde(n)), tings: s.tings, teles: s.TELES.map((x) => [x.ta, x.tz, x.q]), coups: s.CHOCS.map(([t, c]) => ({ t, qui: c.qui, ou: c.ou, force: c.force })), pas: pas.sort((a, b) => a[0] - b[0]) };
}
process.stdout.write(JSON.stringify(r));
