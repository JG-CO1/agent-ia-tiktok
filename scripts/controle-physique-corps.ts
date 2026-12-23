/**
 * Détecteur de physique : contrôle, image par image, que personne ne traverse personne ni aucun solide, que les pieds touchent le sol, que la marche
 * ne patine pas, que les gens assis sont posés sur leur siège et que les mains touchent vraiment ce qu'elles saisissent.
 *   npx tsx scripts/controle-physique.ts <id> [--json fichier] [--md fichier] [--debut s] [--fin s] [--tout]
 * Lit le récit, le minutage, les plans (pour savoir ce que voit la caméra) et la mise en scène, sans DOM ni rendu (quelques secondes).
 * Écrit histoires/sorties/<id>/physique.json ; code de sortie 1 s'il reste une alerte GRAVE. Règles et seuils : docs/PHYSIQUE-3D.md.
 */
import "./physique/faux-dom";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { decouper, dureeBlocs, planCourant, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { capsuleDe, chevauche, colonne, corpsDe, penetre, semelle, type Boite, type Corps, type Partie, type Solide } from "../video/histoire/blocs/conte/physique/corps";
import { mondeDe, preparer } from "./physique/mondes";

export const SEUILS = { gens: 0.15, contactVoulu: 0.32, solide: 0.15, main: 0.17, solBas: 0.12, solHaut: 0.16, siege: 0.16, patinage: 0.6, saut: 0.7, prise: 0.16, dureeGrave: 3 };
type V3 = [number, number, number];
type Gravite = "grave" | "moyen" | "léger";
type Fait = { type: string; ids: string; val: number; g: Gravite; detail?: string };
export type Alerte = { plan: string; scene: number; debut: number; fin: number; mot: string; type: string; personnages: string; max: number; gravite: Gravite; detail?: string };

os.setPriority(8); // le rendu complet garde la priorité sur les contrôles
const args = process.argv.slice(2);
const opt = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const id = args[0];
if (!id || id.startsWith("--")) throw new Error("Usage : tsx scripts/controle-physique.ts <id> [--json f] [--md f] [--debut s] [--fin s] [--tout]");
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8"));
const minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));

/** Grille au sol (2 u) pour ne tester que les solides proches ; les grandes boîtes (sols, murs longs) sont toujours testées. */
type Grille = { grands: Solide[]; g: Map<string, Solide[]> };
const grilles = new WeakMap<Solide[], Grille>();
function grille(S: Solide[]): Grille {
  let G = grilles.get(S);
  if (G) return G;
  G = { grands: [], g: new Map() };
  for (const b of S) {
    if (b.r > 5) { G.grands.push(b); continue; }
    for (let i = Math.floor((b.c[0] - b.r) / 2); i <= Math.floor((b.c[0] + b.r) / 2); i++)
      for (let k = Math.floor((b.c[2] - b.r) / 2); k <= Math.floor((b.c[2] + b.r) / 2); k++) {
        const c = `${i},${k}`;
        (G.g.get(c) ?? G.g.set(c, []).get(c)!).push(b);
      }
  }
  grilles.set(S, G);
  return G;
}
function proches(S: Solide[], x: number, z: number, r: number): Solide[] {
  const G = grille(S);
  const v = new Set<Solide>(G.grands);
  for (let i = Math.floor((x - r) / 2); i <= Math.floor((x + r) / 2); i++) for (let k = Math.floor((z - r) / 2); k <= Math.floor((z + r) / 2); k++) for (const b of G.g.get(`${i},${k}`) ?? []) v.add(b);
  return [...v];
}

/** Le corps est-il dans le champ ? (cône de la caméra, format vertical ou large) */
function visible(cam: { pos: V3; look: V3; fov: number }, C: Corps, aspect: number): boolean {
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
  const l = Math.hypot(...f) || 1;
  const F: V3 = [f[0] / l, f[1] / l, f[2] / l];
  const rl = Math.hypot(F[0], F[2]) || 1e-6;
  const R: V3 = [-F[2] / rl, 0, F[0] / rl];
  const U: V3 = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const th = Math.tan((cam.fov * Math.PI) / 360);
  for (const k of ["tete", "torse", "bassin", "piedG", "piedD"] as Partie[]) {
    const p = C[k].c;
    const d: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
    const z = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
    if (z < 0.1 || z > 90) continue;
    const m = 0.3 / z;
    if (Math.abs(d[0] * R[0] + d[1] * R[1] + d[2] * R[2]) / z < th * aspect + m && Math.abs(d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z < th + m) return true;
  }
  return false;
}
const TRONC: Partie[] = ["tete", "torse", "bassin"];
const BRAS: Partie[] = ["mainG", "avantG", "mainD", "avantD"];
const JAMBES: Partie[] = ["cuisseG", "tibiaG", "cuisseD", "tibiaD"];

async function main() {
  const nom = recit.mise_en_scene as string;
  const data = await preparer(nom, recit, minutage);
  const monde = await mondeDe(nom, data);
  if (!monde) throw new Error(`Le monde « ${nom} » n'a pas de physique.ts (voir docs/PHYSIQUE-3D.md)`);
  const plans = decouper(recit, minutage, plansDe(nom, recit.episode ?? recit.id) as any[]);
  const aspect = recit.format === "longue" ? 16 / 9 : 9 / 16;
  const N = Math.ceil(dureeBlocs(minutage) * 30);
  const [n0, n1] = [Math.max(0, Math.round(Number(opt("--debut") ?? 0) * 30)), Math.min(N, Math.round(Number(opt("--fin") ?? 1e6) * 30))];
  type Suivi = { p: V3; ry: number; sG: V3; sD: V3; plan: string; hist: Array<{ d: number; g: number }>; air: number; vu: boolean };
  const avant = new Map<string, Suivi>();
  const ouverts = new Map<string, Alerte & { der: number; n: number }>();
  const alertes: Array<Alerte & { n: number }> = [];
  const compte = { images: 0, gens: 0 };
  const cible = new Map<string, number>();

  for (let n = n0; n < n1; n++) {
    const T = n / 30;
    const pl = planCourant(plans as any[], T) as any;
    const d = Math.max(0.2, pl.fin - pl.debut);
    const e = pl.def.etat({ p: Math.min(1, Math.max(0, (T - pl.debut) / d)), t: T - pl.debut, d, T, frame: n, mot: (k: number) => tempsMot(recit, minutage, pl.def.scene, k) - pl.debut, data });
    const cam = e.cam;
    const faits: Fait[] = [];
    const S = monde.solides(T);
    const gens = monde.acteurs(T).filter((a) => a.p.every(Number.isFinite) && a.p[1] > -60);
    compte.images++;
    const Q = gens.map((a) => {
      const c = corpsDe(a.sq);
      return { a, c, cap: capsuleDe(c, a.ech, (a.posture ?? "debout") !== "debout"), vu: visible(cam, c, aspect), pres: proches(S, a.p[0], a.p[2], 2.2 * a.ech) };
    });
    const grav = (vu: boolean, g: Gravite, fond?: boolean): Gravite => (!vu ? "léger" : fond && g === "grave" ? "moyen" : g);
    // 1. personnage dans personnage
    for (let i = 0; i < Q.length; i++)
      for (let k = i + 1; k < Q.length; k++) {
        const [A, B] = [Q[i], Q[k]];
        if (Math.hypot(A.a.p[0] - B.a.p[0], A.a.p[2] - B.a.p[2]) > 3.2) continue;
        const cap = chevauche(A.cap, B.cap);
        let max = 0, ou = "";
        for (const [m, x] of Object.entries(A.c) as Array<[Partie, Boite]>)
          for (const [q, y] of Object.entries(B.c) as Array<[Partie, Boite]>) {
            const p = penetre(x, y);
            if (p > max) { max = p; ou = `${m}/${q}`; }
          }
        const voulu = A.a.etat?.touche?.includes(B.a.id) || B.a.etat?.touche?.includes(A.a.id);
        const seuil = voulu ? SEUILS.contactVoulu : SEUILS.gens;
        const vu = A.vu && B.vu;
        const ids = [A.a.id, B.a.id].sort().join(" + ");
        const fond = A.a.etat?.fond && B.a.etat?.fond;
        if (max > seuil) faits.push({ type: "personnage dans personnage", ids, val: max, g: grav(vu, "grave", fond), detail: ou });
        else if (cap > SEUILS.gens && !voulu && max > 0.02) faits.push({ type: "personnages trop serrés", ids, val: cap, g: grav(vu, "moyen", fond), detail: ou });
      }
    for (const q of Q) {
      const { a, c, vu, pres } = q;
      const et = a.etat ?? {};
      const assis = a.posture === "assis", couche = a.posture === "couche", debout = (a.posture ?? "debout") === "debout";
      const cle = a.id;
      const libre = (b: Solide) => b.souple || (b.nom !== undefined && et.saisit?.includes(b.nom));
      // 2. dans un mur, un meuble, un objet solide
      let max = 0, ou = "", mm = 0, om = "";
      for (const b of pres) {
        if (libre(b)) continue;
        for (const m of TRONC) {
          let p = penetre(c[m], b);
          if (couche) p -= 0.22; // il s'enfonce dans le matelas et l'oreiller
          else if (m === "bassin" && !debout) p -= 0.12;
          if (p > max) { max = p; ou = `${m} / ${b.nom ?? "solide"} (${b.c.map((v) => v.toFixed(1)).join(", ")})`; }
        }
        for (const m of [...BRAS, ...JAMBES]) {
          let p = penetre(c[m], b);
          if (couche || (!debout && JAMBES.includes(m))) p -= 0.16;
          if (p > mm) { mm = p; om = `${m} / ${b.nom ?? "solide"} (${b.c.map((v) => v.toFixed(1)).join(", ")})`; }
        }
      }
      if (max > SEUILS.solide) faits.push({ type: "corps dans un solide", ids: cle, val: max, g: grav(vu, "grave", et.fond), detail: ou });
      else if (mm > SEUILS.main) faits.push({ type: "membre dans un solide", ids: cle, val: mm, g: grav(vu, mm > 0.3 ? "grave" : "moyen", et.fond), detail: om });
      // 3. sol sous les pieds, siège sous les gens assis
      const sG = semelle(c.piedG), sD = semelle(c.piedD);
      const hautSous = (x: number, y: number, z: number, m: number) => {
        let r = -Infinity;
        for (const b of pres) {
          const k = colonne(b, x, z);
          if (k && k[1] <= y + m && k[1] > r) r = k[1];
        }
        return Math.max(r, monde.sol?.(x, z, y) ?? -Infinity);
      };
      const w = avant.get(cle);
      const suite = w && w.plan === pl.def.id;
      let air = 0;
      if (!et.enLair) {
        if (assis) {
          const y = c.bassin.c[1] - 0.2 * a.ech;
          const h = Math.max(hautSous(c.bassin.c[0], y, c.bassin.c[2], 0.34), hautSous((c.cuisseG.c[0] + c.cuisseD.c[0]) / 2, y, (c.cuisseG.c[2] + c.cuisseD.c[2]) / 2, 0.34));
          if (y - h > SEUILS.siege + 0.06) faits.push({ type: "assis dans le vide", ids: cle, val: Math.min(9, y - h), g: grav(vu, "moyen", et.fond) });
        } else if (debout) {
          const e1 = [sG, sD].map((s) => s[1] - hautSous(s[0], s[1], s[2], 0.45));
          const bas = Math.min(...e1);
          if (bas < -SEUILS.solBas) faits.push({ type: "pieds sous le sol", ids: cle, val: -bas, g: grav(vu, -bas > 0.2 ? "grave" : "moyen", et.fond) });
          if (bas > SEUILS.solHaut) {
            air = (suite ? w!.air : 0) + 1;
            // un vrai saut dure moins de 0,8 s : au-delà, la personne flotte
            if (air > 24) faits.push({ type: "en l'air sans saut", ids: cle, val: Math.min(9, bas), g: grav(vu, bas > 0.3 ? "grave" : "moyen", et.fond) });
          }
        }
      }
      // 4. patinage, téléportation, volte-face
      const hist = suite ? w!.hist : [];
      if (suite) {
        const dep = Math.hypot(a.p[0] - w!.p[0], a.p[2] - w!.p[2]);
        if (dep > SEUILS.saut && !et.apparait) faits.push({ type: "téléportation", ids: cle, val: dep, g: grav(vu && w!.vu, "grave", et.fond) });
        const dr = Math.abs(Math.atan2(Math.sin(a.ry - w!.ry), Math.cos(a.ry - w!.ry)));
        if (dr > 0.6 && !et.apparait) faits.push({ type: "volte-face instantanée", ids: cle, val: dr, g: grav(vu && w!.vu, "moyen", et.fond) });
        const [g, dd] = [Math.hypot(sG[0] - w!.sG[0], sG[2] - w!.sG[2]), Math.hypot(sD[0] - w!.sD[0], sD[2] - w!.sD[2])];
        // pied d'appui = celui dont le CENTRE est le plus bas (la pointe d'un pied levé peut plonger sous l'autre)
        const [yG, yD] = [c.piedG.c[1], c.piedD.c[1]];
        const app = Math.abs(yG - yD) < 0.02 * a.ech ? Math.min(g, dd) : yG < yD ? g : dd;
        hist.push({ d: dep, g: app });
        if (hist.length > 15) hist.shift();
        const D = hist.reduce((s, h) => s + h.d, 0), G = hist.reduce((s, h) => s + h.g, 0);
        if (hist.length === 15 && D > 0.35 && debout && !et.glisse && !et.enLair && air === 0) {
          const k = G / D;
          if (k > SEUILS.patinage) faits.push({ type: "patinage", ids: cle, val: k, g: grav(vu, "grave", et.fond), detail: `${(D * 2).toFixed(1)} u/s` });
          else if (k > 0.38) faits.push({ type: "pieds qui glissent un peu", ids: cle, val: k, g: grav(vu, "léger", et.fond) });
        }
      }
      avant.set(cle, { p: [...a.p] as V3, ry: a.ry, sG, sD, plan: pl.def.id, hist, air, vu });
      // 6. caméra dans une tête
      const ct = c.tete.c;
      if (Math.hypot(ct[0] - cam.pos[0], ct[1] - cam.pos[1], ct[2] - cam.pos[2]) < 0.62 * a.ech) faits.push({ type: "caméra dans un personnage", ids: cle, val: 1, g: "grave" });
      compte.gens++;
    }
    for (const k of [...avant.keys()]) if (!gens.some((a) => a.id === k)) avant.delete(k);
    // 5. mains qui doivent toucher un objet
    for (const p of monde.prises?.(T) ?? []) {
      const q = Q.find((x) => x.a.id === p.id);
      if (!q) continue;
      const m = q.c[p.cote === "g" ? "mainG" : "mainD"].c;
      const ec = Math.hypot(m[0] - p.p[0], m[1] - p.p[1], m[2] - p.p[2]) - 0.16 * q.a.ech;
      if (ec > SEUILS.prise) faits.push({ type: "main qui ne touche pas l'objet", ids: p.id, val: ec, g: grav(q.vu, ec > 0.35 ? "grave" : "moyen"), detail: p.objet });
    }
    // 7. caméra dans un solide
    for (const b of proches(S, cam.pos[0], cam.pos[2], 0.2)) {
      if (b.souple) continue;
      const v: V3 = [cam.pos[0] - b.c[0], cam.pos[1] - b.c[1], cam.pos[2] - b.c[2]];
      if (b.ax.every((x, i) => Math.abs(v[0] * x[0] + v[1] * x[1] + v[2] * x[2]) < b.h[i])) { faits.push({ type: "caméra dans un solide", ids: "caméra", val: 1, g: "moyen", detail: `${b.nom ?? ""} (${b.c.map((x) => x.toFixed(1)).join(", ")})` }); break; }
    }
    // regroupement des images consécutives
    for (const f of faits) {
      const cle = `${pl.def.id}|${f.type}|${f.ids}`;
      const o = ouverts.get(cle);
      if (o && n - o.der <= 4) {
        o.der = n; o.fin = T; o.n++;
        if (f.val > o.max) { o.max = f.val; o.detail = f.detail; }
        if (f.g === "grave" || (f.g === "moyen" && o.gravite === "léger")) { o.gravite = o.gravite === "grave" ? "grave" : f.g; if (f.g === "grave") cible.set(cle, (cible.get(cle) ?? 0) + 1); }
      } else {
        if (o) alertes.push(o);
        cible.set(cle, f.g === "grave" ? 1 : 0);
        const mot = [...minutage.mots].reverse().find((m: any) => m.debut <= T + 0.02)?.texte ?? "";
        const x = { plan: pl.def.id, scene: pl.def.scene + 1, debut: T, fin: T, mot, type: f.type, personnages: f.ids, max: f.val, gravite: f.g, detail: f.detail, der: n, n: 1 };
        ouverts.set(cle, x);
        Object.defineProperty(x, "cle", { value: cle, enumerable: false });
      }
    }
  }
  for (const o of ouverts.values()) alertes.push(o);
  // un éclair de moins de 3 images ne bloque pas (sauf téléportation)
  for (const a of alertes) if (a.gravite === "grave" && a.n < SEUILS.dureeGrave && a.type !== "téléportation") a.gravite = "moyen";
  const rang: Record<Gravite, number> = { grave: 0, moyen: 1, léger: 2 };
  alertes.sort((a, b) => rang[a.gravite] - rang[b.gravite] || a.debut - b.debut);
  const net: Alerte[] = alertes.map(({ plan, scene, debut, fin, mot, type, personnages, max, gravite, detail }) => ({ plan, scene, debut: +debut.toFixed(2), fin: +(fin + 1 / 30).toFixed(2), mot, type, personnages, max: +max.toFixed(2), gravite, detail }));
  const nb = (g: Gravite) => net.filter((a) => a.gravite === g).length;
  const bilan = { id, monde: nom, images: compte.images, personnages_images: compte.gens, graves: nb("grave"), moyennes: nb("moyen"), legeres: nb("léger"), seuils: SEUILS };
  if (!opt("--debut") && !opt("--fin")) fs.writeFileSync(opt("--json") ?? path.join("histoires/sorties", id, "physique.json"), JSON.stringify({ ...bilan, alertes: net }, null, 1));
  const ligne = (a: Alerte) => `| ${a.gravite} | s${a.scene} ${a.plan} | ${a.debut.toFixed(2)}–${a.fin.toFixed(2)} s | « ${a.mot} » | ${a.type} | ${a.personnages} | ${a.max.toFixed(2)} | ${a.detail ?? ""} |`;
  const tete = "| Gravité | Plan | Temps | Mot | Alerte | Personnages | Max (u) | Où |\n|---|---|---|---|---|---|---|---|";
  if (opt("--md")) fs.writeFileSync(opt("--md")!, `# Contrôle physique — ${id}\n\n${bilan.images} images, ${bilan.graves} grave(s), ${bilan.moyennes} moyenne(s), ${bilan.legeres} légère(s).\n\n${tete}\n${net.map(ligne).join("\n")}\n`);
  const montre = args.includes("--tout") ? net : net.filter((a) => a.gravite !== "léger");
  console.log(`${id} (${nom}) : ${bilan.images} images, ${bilan.graves} grave(s), ${bilan.moyennes} moyenne(s), ${bilan.legeres} légère(s)`);
  if (montre.length) console.log(`${tete}\n${montre.slice(0, 80).map(ligne).join("\n")}`);
  if (bilan.graves) process.exitCode = 1;
}
main();
