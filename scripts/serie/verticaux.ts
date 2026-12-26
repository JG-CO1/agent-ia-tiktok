/**
 * Shorts tirés du film « Niveau 99 » : cherche la caméra verticale de chaque plan (personnages ENTIERS, chiffre compris, visages dégagés), au plus près du regard du film.
 *   npx tsx scripts/serie/verticaux.ts <id> [plan,plan…] [--liste]
 * `veut` (dans verticaux.json) = qui le plan doit montrer, si le programme se trompe de héros : ["nino"] ou ["n99:buste", "nino"].
 * Écrit video/histoire/blocs/conte/niveau99/verticaux.json ; un plan avec "main": true n'est plus touché. Ensuite : croquis.ts, controle-cadrage.ts, controle-camera.ts, controle-physique.ts.
 */
import "../physique/faux-dom";
import fs from "node:fs";
import { boiteDe, type Boite, type Solide } from "../../video/histoire/blocs/conte/physique/corps";
import { DEF } from "../../video/histoire/blocs/conte/niveau99/def";
import { MV, camera, planFilm, tFilm, type Vue } from "../../video/histoire/blocs/conte/niveau99/extraits";
import { physique } from "../../video/histoire/blocs/conte/niveau99/physique";
import { PLANS_FILM } from "../../video/histoire/blocs/conte/niveau99/plans";
import { extrait, preparer } from "../../video/histoire/blocs/conte/niveau99/temps";
import { decouper, tempsMot } from "../../video/histoire/blocs/decoupage";
import { plansDe } from "../../video/histoire/blocs/plans-registre";
import { cadre, centre, coupe, dans, dedans, depasse, presents, sub, visibles, type Cam, type Quelquun, type V3 } from "../cadrage/geo";

const args = process.argv.slice(2), id = args[0], seuls = args[1] && !args[1].startsWith("--") ? args[1].split(",") : undefined, A = 9 / 16, FIC = "video/histoire/blocs/conte/niveau99/verticaux.json";
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const d = preparer(recit, minutage), x = extrait(d)!, M = physique(d as never), plans = decouper(recit, minutage, plansDe("niveau99", id) as any[]) as any[];
const TOUT = JSON.parse(fs.readFileSync(FIC, "utf8")) as Record<string, Record<string, Vue>>, V = (TOUT[id] ??= {});
const memo = new WeakMap<object, Boite[]>();
const dessins = (L: any): Boite[] => { if (!L) return []; let B = memo.get(L); if (!B) memo.set(L, (B = [...L.b, ...L.c, ...L.s, ...(L.p ?? [])].filter((q: any) => q.k !== "verre" && !q.alpha && !q.dessus).map((q: any) => boiteDe(q.m)).filter((b: Boite) => Math.max(...b.h) > 0.06))); return B; };
type Inst = { T: number; film: Cam; gens: Quelquun[]; S: Solide[]; D: Boite[] };
const lieuDe = new Map<string, Boite[]>();
let serres = 0, faits = 0, prec: { qui: string; az: number; h: number } | undefined; const notes: string[] = [];
for (const pl of plans) {
  const nom = pl.def.id as string, dur = pl.fin - pl.debut, f0 = nom.slice(3), def = PLANS_FILM.find((p) => p.id === f0)!, pf = planFilm(d, f0)!;
  if (V[nom]?.main || (seuls && !seuls.includes(nom))) { const r = V[nom]?.r; prec = r ? { qui: (V[nom].qui ?? []).join(), az: r.az, h: 0.5 } : undefined; continue; }
  const I: Inst[] = [0.03, 0.27, 0.5, 0.73, 0.97].map((q) => {
    const Ts = pl.debut + dur * q, T = tFilm(d, Ts), n = pf.fin - pf.debut;
    const e = def.etat({ p: Math.min(1, (T - pf.debut) / n), t: T - pf.debut, d: n, T, frame: Math.round(T * 30), mot: (w: number) => tempsMot(x.recit, x.minutage, def.scene, w) - pf.debut, data: x.film } as never) as any, film = (e.cam ?? e) as Cam, ou = DEF.lieu(d, Ts);
    return { T: Ts, film, gens: presents(DEF, d, Ts), S: M.solides(Ts), D: [...(lieuDe.get(ou) ?? lieuDe.set(ou, dessins(DEF.fixe(ou, d))).get(ou)!), ...dessins(DEF.mobile?.(d, Ts, ou))] };
  });
  // qui voit-on dans le film (16:9) ?
  const vu = new Map<string, { t: number; h: number; parle: boolean }>();
  for (const i of I) for (const g of i.gens) { if (!dedans(centre(i.film, g.corps.tete, 16 / 9)) || Math.hypot(...sub(g.p, i.film.pos)) > 45) continue; const k = cadre(i.film, Object.values(g.corps), 16 / 9), v = vu.get(g.id) ?? { t: 0, h: 0, parle: false }; v.t += 0.2; v.h = Math.max(v.h, k.y1 - k.y0); v.parle ||= g.parle; vu.set(g.id, v); }
  const L = [...vu].filter(([, v]) => v.t >= 0.39).sort((a, b) => Number(b[1].parle) - Number(a[1].parle) || b[1].h - a[1].h).map(([i]) => i);
  if (args.includes("--liste")) { console.log(nom, dur.toFixed(2), "·", L.map((i) => `${i}${vu.get(i)!.parle ? "*" : ""} ${vu.get(i)!.h.toFixed(2)}`).join(", ")); continue; }
  const veut = (V[nom] as { veut?: string[] } | undefined)?.veut;
  if (!L.length && !veut) { V[nom] = { film: 1.25 }; notes.push(`${nom} : personne, caméra du film`); prec = undefined; continue; }
  const F0 = I[2].film, c0 = sub(F0.pos, F0.look), azF = Math.atan2(c0[0], c0[2]), elF = Math.atan2(c0[1], Math.hypot(c0[0], c0[2])), Ta = tFilm(d, pl.debut), Tb = tFilm(d, pl.debut + dur - 0.04);
  const entiers = [L.slice(0, 4), L.slice(0, 3), L.slice(0, 2), L.slice(0, 1)].filter((q, i, B) => i === B.findIndex((z) => z.join() === q.join()));
  // en buste : le plus grand des deux coupé à la taille, l'autre entier s'il est petit ; un plan sur quatre au plus (il coûte plus cher, sauf après un cadre déjà vu)
  const choix = veut ? [veut] : [...entiers, ...(serres < 0.25 * (faits + 1) && L.length ? [L.length > 1 ? [`${L[0]}:buste`, `${L[1]}:buste`] : [`${L[0]}:buste`]] : [])];
  let mieux: { vue: Vue; cout: number; det: string; h: number } | undefined;
  for (const [rang, qui] of choix.entries()) for (const suit of [false, true]) for (const fov of [44, 56]) for (const de of [0.03, -0.05, 0.14, 0.28]) for (const da of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.35, -1.35, 1.8, -1.8, 2.4, -2.4, 3.1]) {
    const el = de === 0.03 ? Math.max(-0.12, Math.min(0.3, elF)) : de, az = azF + da;
    const nus = qui.map((q) => q.split(":")[0]), buste = qui.some((q) => q.includes(":")), rg = buste && !veut ? 1.1 : rang;
    let cout = rg * 0.35 + (suit ? 0.12 : 0) + Math.abs(da) * 0.16 + Math.abs(el - elF) * 0.25 + (fov - 44) * 0.004;
    if (prec && prec.qui === qui.join() && Math.abs(Math.atan2(Math.sin(az - prec.az), Math.cos(az - prec.az))) < 0.4) cout += 0.6;
    if (mieux && cout >= mieux.cout) continue;
    const vue: Vue = { qui, r: { az, el, fov, m: MV, z: 1.05 }, vers: { az: az + (da >= 0 ? -0.07 : 0.07), z: 0.98 }, ...(suit ? { suit } : {}) };
    let h = 0, face = 0, cache = 0, autres = 0, mur = 0, pris = 0;
    for (const [i, q] of I.entries()) {
      const cam = camera(x.film, `${nom}|${qui.join()}`, vue, q.film, [0.0, 0.2, 0.5, 0.8, 1][i], Ta, Tb, tFilm(d, q.T)) as Cam, solides = q.S;
      if (cam.pos[1] < 0.3 || solides.some((s) => dans(cam.pos, s, 0.2))) { mur += 1; continue; }
      for (const g of q.gens) {
        const B = Object.values(g.corps), dist = Math.hypot(...sub(g.corps.tete.c, cam.pos)), z = nus.indexOf(g.id);
        if (z < 0) { if (dist > 45) continue; const vis = visibles(cam.pos, B, g.corps.tete, solides), k = cadre(cam, vis, A), n = vis.filter((b) => dedans(centre(cam, b, A))).length; if (n >= 2 && depasse(k) > 0) autres += dedans(centre(cam, g.corps.tete, A)) ? 1 : 0.5; if (dist < 1.6) autres += 1; continue; }
        const w = z === 0 ? 1 : 0.6, k = cadre(cam, B, A), f = g.corps.tete.ax[2] as V3, v = sub(cam.pos, g.corps.tete.c), l = Math.hypot(...v) || 1; if (z === 0) h += (k.y1 - k.y0) / 5; if (depasse(qui[z].includes(":") ? cadre(cam, [g.corps.tete], A) : k) > 0) pris += w;
        face += (w * (1 - (f[0] * v[0] + f[1] * v[1] + f[2] * v[2]) / l)) / 5 / (qui.length > 1 ? 1.6 : 1);
        const e = g.corps.tete, pts = [[0, 0], [0.7, 0.6], [-0.7, 0.6], [0.7, -0.6], [-0.7, -0.6]].map(([a, b]) => [0, 1, 2].map((j) => e.c[j] + e.ax[0][j] * e.h[0] * a + e.ax[1][j] * e.h[1] * b) as V3), corps = [g.corps.bassin, ...B.slice(0, 6)].map((b) => b.c as V3);
        const pres = q.D.filter((b) => coupe(cam.pos, e.c, b, 1.6)), gene = (p: V3): boolean => pres.some((b) => !dans(p, b, 0.04) && !dans(cam.pos, b, 0.02) && coupe(cam.pos, p, b)) || q.gens.some((o) => o.id !== g.id && Object.values(o.corps).some((b) => coupe(cam.pos, p, b, -0.03)));
        cache += (w * (pts.filter(gene).length * 0.3 + corps.filter(gene).length * 0.08)) / 5;
      }
      // un mur ou un meuble collé à l'objectif
      const cible = q.gens.find((g) => g.id === nus[0])?.corps.bassin.c as V3 | undefined; if (cible) { const m = [0, 1, 2].map((j) => cam.pos[j] + (cible[j] - cam.pos[j]) * 0.6) as V3; if (solides.some((s) => coupe(cam.pos, m, s) && !dans(cible, s, 0.1))) mur += 0.8; }
    }
    cout += mur * 1.5 + pris * 0.35 + cache * 1.3 + autres * 0.22 + face * 0.42 + 1.5 * Math.max(0, 0.6 - h);
    if (!mieux || cout < mieux.cout) mieux = { vue, cout, h, det: `mur ${mur.toFixed(1)} coupé ${pris.toFixed(1)} caché ${cache.toFixed(2)} autres ${autres.toFixed(1)} dos ${face.toFixed(2)} taille ${h.toFixed(2)}` };
  }
  const m = mieux!, r = m.vue.r!, a = (v: number) => +v.toFixed(3); faits++; if (m.vue.qui!.some((q) => q.includes(":"))) serres++;
  V[nom] = { ...(veut ? { veut } : {}), ...m.vue, r: { az: a(r.az), el: a(r.el), fov: r.fov, z: r.z }, vers: { az: a(m.vue.vers!.az!), z: 0.98 } }; prec = { qui: m.vue.qui!.join(), az: r.az, h: m.h };
  console.log(`${nom} ${dur.toFixed(1)} s · ${m.vue.qui!.join("+")}${m.vue.suit ? " (suit)" : ""} · coût ${m.cout.toFixed(2)} · ${m.det}${L.length > m.vue.qui!.length ? ` · sans ${L.filter((q) => !m.vue.qui!.some((z) => z.split(":")[0] === q)).join("+")}` : ""}`);
}
if (!args.includes("--liste")) { const frais = JSON.parse(fs.readFileSync(FIC, "utf8")); frais[id] = { ...(frais[id] ?? {}), ...V }; fs.writeFileSync(FIC, JSON.stringify(frais, null, 1) + "\n"); console.log(notes.join("\n")); }
