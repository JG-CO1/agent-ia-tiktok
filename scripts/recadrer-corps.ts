/** Programme de scripts/recadrer.ts (voir son en-tête). */
import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { appliquer, type Reglage, type Reglages } from "../video/histoire/blocs/cadrage";
import { boiteDe, type Boite, type Solide } from "../video/histoire/blocs/conte/physique/corps";
import { decouper, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansBruts } from "../video/histoire/blocs/plans-registre";
import { cadre, centre, coupe, dans, dedans, depasse, presents, sub, visibles, type Cam, type Cadre, type V3, type Zone } from "./cadrage/geo";
import { mondeDe, preparer } from "./physique/mondes";

const args = process.argv.slice(2), opt = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined), id = args[0];
if (!id || id.startsWith("--")) throw new Error("Usage : tsx scripts/recadrer.ts <id> [--plans a,b] [--sans-gros] [--efface]");
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const cle = recit.episode ?? recit.id, LONG = recit.format === "longue", A = LONG ? 16 / 9 : 9 / 16, DOS = "video/histoire/blocs/cadrages", FIC = path.join(DOS, `${cle}.json`);
const Z: Zone = LONG ? { x0: 0.05, x1: 0.95, y0: 0.06, y1: 0.94 } : { x0: 0.055, x1: 0.945, y0: 0.135, y1: 0.785 };
const FMAX = LONG ? 62 : 66, FMIN = 24, GROS = 1.4;

type G = { id: string; B: Boite[]; /** ce qui n'est pas caché par un meuble */ V: Boite[]; tete: Boite; bassin: Boite; parle: boolean };
type Inst = { T: number; cam: Cam; gens: G[]; S: Solide[]; /** tout ce qui est dessiné près de l'axe (cordes, micros, poteaux) */ D: Boite[] };
const memo = new WeakMap<object, Boite[]>();
/** Toutes les pièces opaques d'une liste de dessin, même les plus fines : elles peuvent passer devant un visage. */
function dessins(L: any): Boite[] {
  if (!L) return [];
  let B = memo.get(L);
  if (!B) memo.set(L, (B = [...L.b, ...L.c, ...L.s].filter((x: any) => x.k !== "verre").map((x: any) => boiteDe(x.m)).filter((b) => Math.max(...b.h) > 0.05)));
  return B;
}
/** distance d'un point au segment a→b */
function ecart(p: V3, a: V3, b: V3): number { const d = sub(b, a), o = sub(p, a), l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9, k = Math.max(0, Math.min(1, (o[0] * d[0] + o[1] * d[1] + o[2] * d[2]) / l)); return Math.hypot(o[0] - d[0] * k, o[1] - d[1] * k, o[2] - d[2] * k); }

(async () => {
  const nom = recit.mise_en_scene as string, d = await preparer(nom, recit, minutage), { DEF } = await import(path.resolve("video/histoire/blocs/conte", nom, "def.ts")), M = await mondeDe(nom, d);
  const plans = decouper(recit, minutage, plansBruts(nom, cle) as any[]) as any[];
  const anciens: Reglages = !args.includes("--efface") && fs.existsSync(FIC) ? JSON.parse(fs.readFileSync(FIC, "utf8")) : {}, seuls = opt("--plans")?.split(","), R: Reglages = {};
  const bilan = { deja: 0, gros: 0, recadre: 0, partiel: [] as string[], echec: [] as string[] };
  let avec = 0, nbGros = 0; const attente: Array<{ id: string; dur: number }> = [];
  for (const pl of plans) {
    const pid = pl.def.id as string, dur = Math.max(0.2, pl.fin - pl.debut);
    if (anciens[pid] && (anciens[pid].main || (seuls && !seuls.includes(pid)))) { R[pid] = anciens[pid]; avec++; if (anciens[pid].gros) nbGros++; continue; }
    if (seuls && !seuls.includes(pid)) continue;
    const n = Math.max(3, Math.min(9, Math.ceil(dur / 0.35) + 1)), I: Inst[] = [], voix = new Set<string>();
    for (let i = 0; i < n; i++) {
      const T = pl.debut + 0.02 + ((dur - 0.06) * i) / (n - 1);
      const cam = pl.def.etat({ p: Math.min(1, (T - pl.debut) / dur), t: T - pl.debut, d: dur, T, frame: Math.round(T * 30), mot: (k: number) => tempsMot(recit, minutage, pl.def.scene, k) - pl.debut, data: d }).cam as Cam;
      const gens: G[] = [];
      for (const a of presents(DEF, d, T)) {
        gens.push({ id: a.id, B: Object.values(a.corps), V: [], tete: a.corps.tete, bassin: a.corps.bassin, parle: a.parle });
        if (a.parle) voix.add(a.id);
      }
      const S = (M?.solides(T) ?? []).filter((s) => Math.hypot(...sub(s.c, cam.pos)) - Math.hypot(...s.h) < 30);
      for (const g of gens) g.V = visibles(cam.pos, g.B, g.tete, S);
      const ou = DEF.lieu(d, T), m = gens.length ? gens.reduce((a, g) => (Math.hypot(...sub(g.bassin.c, cam.look)) < Math.hypot(...sub(a.bassin.c, cam.look)) ? g : a)).bassin.c : cam.look, dir = sub(cam.pos, m), l = Math.hypot(...dir) || 1, loin = cam.pos.map((v, k) => v + (dir[k] / l) * 14) as V3;
      I.push({ T, cam, gens, S, D: [...dessins(DEF.fixe(ou, d)), ...dessins(DEF.mobile?.(d, T, ou))].filter((b) => ecart(b.c, loin, m) < 3.5 + b.r) });
    }
    /** ce qu'on voit : part du temps où la tête (ou le bassin) est dans l'image, taille de la tête */
    const vu = new Map<string, { t: number; b: number; a: number; coupe: number; tc: number }>();
    for (const x of I) for (const g of x.gens) {
      const q = cadre(x.cam, [g.tete], A), t = dedans(centre(x.cam, g.tete, A)), b = dedans(centre(x.cam, g.bassin, A)), v = vu.get(g.id) ?? { t: 0, b: 0, a: 0, coupe: 0, tc: 0 };
      if (Math.hypot(...sub(g.tete.c, x.cam.pos)) > (LONG ? 60 : 40)) continue;
      v.t += +t / n; v.b += +b / n; if (t) v.a = Math.max(v.a, q.y1 - q.y0); if ((t || b) && depasse(cadre(x.cam, g.V, A)) > 0) v.coupe += 1 / n; if (t && depasse(q) > 0) v.tc += 1 / n; vu.set(g.id, v);
    }
    const V = [...vu].filter(([, v]) => v.t >= 0.4 || (v.t > 0 && v.b >= 0.4)).sort((x, y) => Number(voix.has(y[0])) - Number(voix.has(x[0])) || y[1].a - x[1].a);
    if (!V.length) continue;
    avec++;
    const [pid1, p1] = V[0], gros = p1.b < 0.5 && p1.coupe > 0.5;
    if (V.every(([, v]) => v.coupe * dur <= 0.45)) { bilan.deja++; continue; }
    const seul = plans.filter((q) => q.def.scene === pl.def.scene).length === 1;
    if (gros && dur <= 1.55 && !seul && p1.tc * dur <= 0.45 && !args.includes("--sans-gros")) { bilan.gros++; nbGros++; continue; }
    // qui doit être entier : tous ceux qu'on voit vraiment, sinon ceux qui parlent et le principal, sinon le principal
    const grands = V.filter(([i, v]) => voix.has(i) || i === pid1 || v.a >= 0.35 * p1.a).map(([i]) => i), choix = [V.map(([i]) => i), grands, V.filter(([i]) => voix.has(i) || i === pid1).map(([i]) => i), [pid1]];
    let mieux: { g: Reglage; cout: number; fov: number; qui: string[]; autres: string[] } | undefined;
    const vus = new Set<string>();
    for (let rang = 0; rang < choix.length + 2; rang++) {
      // deux derniers tours : on ajoute ceux que la meilleure solution coupe encore
      const qui = rang < choix.length ? choix[rang] : mieux?.autres.length ? [...mieux.qui, ...mieux.autres] : [];
      if (!qui.length) continue;
      const ck = [...qui].sort().join(); if (vus.has(ck)) continue; vus.add(ck);
      let boites = I.map((x) => x.gens.filter((g) => qui.includes(g.id)).flatMap((g) => g.V));
      const d0 = Math.hypot(...sub(I[0].gens.find((g) => g.id === pid1)?.bassin.c ?? I[0].cam.look, I[0].cam.pos));
      for (const r of [0, 0.15, 0.3, 0.5, 0.75, 1, 1.4, 1.9, 2.5, 3.3].map((k) => k * Math.max(1.6, Math.min(d0, 6)))) for (const c of [0, -0.6, 0.6, -1.3, 1.3]) for (const h of [0, -0.5, 0.5, -1.1]) {
        const g: Reglage = { r, c: c * (1 + r * 0.25), h, l: 0, t: 0, k: 1 };
        // ce que coûte déjà ce déplacement : inutile d'aller plus loin s'il ne peut pas gagner
        if (mieux && Math.min(rang, 3) * 0.25 + Math.abs(c) * 0.12 + Math.abs(h) * 0.1 + (r / Math.max(1.6, Math.min(d0, 6))) * 0.13 >= mieux.cout) continue;
        // place de la caméra : dans l'air, dans la même pièce que la caméra écrite, au-dessus du sol
        const P = I.map((x) => appliquer(x.cam, g).pos);
        if (P.some((p) => p[1] < 0.35 && p[1] < Math.min(...I.map((x) => x.cam.pos[1])) - 0.05)) continue;
        if ((r || c || h) && I.some((x, i) => x.S.some((s) => dans(P[i], s, 0.22) || (!dans(x.cam.pos, s, 0.02) && coupe(x.cam.pos, P[i], s, 0.05))))) continue;
        let fov = 0, ok = false;
        for (let it = 0; it < 12; it++) {
          const u: Cadre = { x0: 9, x1: -9, y0: 9, y1: -9, derriere: false }; fov = 0;
          I.forEach((x, i) => { const cm = appliquer(x.cam, g); fov = Math.max(fov, cm.fov); if (!boites[i].length) return; const q = cadre(cm, boites[i], A); u.x0 = Math.min(u.x0, q.x0); u.x1 = Math.max(u.x1, q.x1); u.y0 = Math.min(u.y0, q.y0); u.y1 = Math.max(u.y1, q.y1); u.derriere ||= q.derriere; });
          const e = Math.max((u.x1 - u.x0) / (Z.x1 - Z.x0), (u.y1 - u.y0) / (Z.y1 - Z.y0)), th = Math.tan((fov * Math.PI) / 360), dx = (u.x0 + u.x1 - Z.x0 - Z.x1) / 2, dy = (u.y0 + u.y1 - Z.y0 - Z.y1) / 2;
          ok = !u.derriere && depasse(u, Z, 0.012) <= 0 && e > 0.9;
          if (ok) break;
          g.l += Math.max(-0.4, Math.min(0.4, dx * 2 * th * A * 0.8)); g.t += Math.max(-0.4, Math.min(0.4, -dy * 2 * th * 0.8)); g.k *= Math.min(1.5, Math.max(0.75, e * 1.01));
          if (fov > 130 && it > 5) break;
        }
        if (fov < FMIN) { g.k *= Math.tan((FMIN * Math.PI) / 360) / Math.tan((fov * Math.PI) / 360); fov = FMIN; ok = true; }
        if (!ok || fov > FMAX) continue;
        // visages : rien devant ; personne d'autre coupé par le bord
        let cache = 0, coupes = 0, haut = 0; const autres = new Set<string>();
        I.forEach((x, i) => {
          const cm = appliquer(x.cam, g);
          for (const q of x.gens) {
            if (qui.includes(q.id)) {
              if (q.id === pid1) { const e = cadre(cm, q.V, A); haut += (e.y1 - e.y0) / n; }
              for (const o of x.gens) if (o.id !== q.id && coupe(cm.pos, q.tete.c, o.tete, -0.05)) cache += 0.7 / n;
            } else { const e = cadre(cm, q.V, A), t = dedans(centre(cm, q.tete, A)), b = t || q.V.filter((z) => dedans(centre(cm, z, A))).length >= 2; if (b && depasse(e) > 0 && Math.hypot(...sub(q.tete.c, cm.pos)) < 40) autres.add(q.id), coupes += (t && depasse(cadre(cm, [q.tete], A)) > 0 ? (q.parle ? 3 : 1.6) : 1) / n; }
          }
        });
        const cout = Math.min(rang, 3) * 0.25 + 3 * cache + 1.6 * coupes + 1.6 * (Z.y1 - Z.y0 - haut) + Math.max(0, fov - 55) * 0.02 + Math.max(0, 40 - fov) * 0.03 + Math.abs(c) * 0.12 + Math.abs(h) * 0.1 + (r / Math.max(1.6, Math.min(d0, 6))) * 0.13 + (Math.abs(g.t) + Math.abs(g.l)) * 0.25;
        let vrai = cout;
        if (!mieux || cout < mieux.cout) for (const i of new Set([0, n >> 1, n - 1])) { // ce qui passe devant les visages et les corps (cordes, poteaux, micros), et ce qui bouche l'image
          const x = I[i], cm = appliquer(x.cam, g), cibles = x.gens.filter((q) => qui.includes(q.id)); let poids = 0, bouche = 0;
          for (const q of cibles) {
            const e = q.tete, w = q.id === pid1 ? 1 : 0.6, V = q.V.filter((z) => z !== e).slice(0, 5), pts: Array<[V3, number]> = [...[[0, 0], [0.7, 0.6], [-0.7, 0.6], [0.7, -0.6], [-0.7, -0.6]].map(([a, b]) => [[0, 1, 2].map((k) => e.c[k] + e.ax[0][k] * e.h[0] * a + e.ax[1][k] * e.h[1] * b) as V3, 0.4] as [V3, number]), ...V.map((z) => [z.c, 0.15] as [V3, number])];
            for (const [p, v] of pts) { poids += v * w; if (x.D.some((b) => !dans(p, b, 0.03) && coupe(cm.pos, p, b))) bouche += v * w; }
          }
          vrai += (poids ? (2.4 * bouche) / poids : 0);
          // un objet collé à l'objectif
          const dd = Math.hypot(...sub(cibles[0]?.bassin.c ?? cm.look, cm.pos)), F = sub(cm.look, cm.pos), l = Math.hypot(...F) || 1, f = F.map((v) => v / l) as V3, rl = Math.hypot(f[0], f[2]) || 1e-6, Rr: V3 = [-f[2] / rl, 0, f[0] / rl], th = Math.tan((cm.fov * Math.PI) / 360); let pres = 0;
          for (const u of [-0.8, 0, 0.8]) for (const v of [-0.8, 0, 0.8]) { const p = [0, 1, 2].map((k) => cm.pos[k] + dd * 0.35 * (f[k] + Rr[k] * u * th * A + (k === 1 ? v * th : 0))) as V3; if (x.D.some((b) => coupe(cm.pos, p, b))) pres++; }
          vrai += (pres / 9) * 1.2;
          if (mieux && vrai >= mieux.cout) break;
        }
        if (!mieux || vrai < mieux.cout) mieux = { g: { ...g }, cout: vrai, fov, qui, autres: [...autres] };
      }
    }
    if (!mieux) { bilan.echec.push(`${pid} (${pl.debut.toFixed(1)}–${pl.fin.toFixed(1)} s, ${V.map(([i]) => i).join("+")})`); if (anciens[pid]) R[pid] = anciens[pid]; continue; }
    const g = Object.fromEntries(Object.entries(mieux.g).map(([k, v]) => [k, +(v as number).toFixed(4)])) as Reglage;
    R[pid] = g; bilan.recadre++;
    if (mieux.cout > 1.6 || mieux.qui.length < V.length) bilan.partiel.push(`${pid} (${mieux.qui.join("+")} sur ${V.map(([i]) => i).join("+")}, fov ${mieux.fov.toFixed(0)}, recul ${g.r}, coût ${mieux.cout.toFixed(2)})`);
    if (gros && dur >= 2.1 && p1.tc < 0.3) attente.push({ id: pid, dur });
  }
  // un gros plan trop long : entier d'abord, puis le gros plan écrit, 1,4 s (un plan sur cinq au plus)
  if (!args.includes("--sans-gros")) for (const x of attente) if (nbGros + 1 <= (avec + 1) * 0.22) { R[x.id].gros = +Math.min(GROS, x.dur - 0.9).toFixed(2); nbGros++; avec++; }
  // --plans : d'autres peuvent avoir réglé d'autres plans pendant ce calcul (longue partagée) ; on relit le fichier et on ne remplace que les siens
  const frais: Reglages = seuls && fs.existsSync(FIC) ? JSON.parse(fs.readFileSync(FIC, "utf8")) : {};
  if (seuls) { for (const p of seuls) { delete frais[p]; if (R[p]) frais[p] = R[p]; } }
  const tmpR = path.join(DOS, `.${id}-${process.pid}`); fs.writeFileSync(tmpR, JSON.stringify(seuls ? frais : R, null, 1) + "\n"); fs.renameSync(tmpR, FIC);
  const L = fs.readdirSync(DOS).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort(), v = (s: string) => `R_${s.replace(/[^a-z0-9]/gi, "_")}`;
  const index = `/** Écrit par scripts/recadrer.ts : ne pas modifier à la main (les réglages sont dans les .json). */\nimport type { Reglages } from "../cadrage";\n${L.map((s) => `import ${v(s)} from "./${s}.json";`).join("\n")}\n\nexport const CADRAGES: Record<string, Reglages | undefined> = {\n${L.map((s) => `  "${s}": ${v(s)} as Reglages,`).join("\n")}\n};\n`;
  const tmp = path.join(DOS, `.index-${process.pid}`); fs.writeFileSync(tmp, index); fs.renameSync(tmp, path.join(DOS, "index.ts"));
  console.log(`${id} : ${bilan.recadre} plans recadrés, ${bilan.deja} déjà bons, ${bilan.gros} gros plans courts gardés, ${attente.filter((x) => R[x.id].gros).length} coupés en deux (entier puis gros plan)`);
  if (bilan.partiel.length) console.log(`à regarder : ${bilan.partiel.join(" ; ")}`);
  if (bilan.echec.length) console.log(`SANS SOLUTION (à recadrer à la main) : ${bilan.echec.join(" ; ")}`);
})();
