import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { decouper, planCourant, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { preparer } from "./physique/mondes";

type N3 = [number, number, number];
const id = process.argv[2]; if (!id) throw new Error("Usage : tsx scripts/controle-camera.ts <id> [--pas 1]");
const pas = Number(process.argv[process.argv.indexOf("--pas") + 1]) || 1;
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));

type Obj = { inv: THREE.Matrix4; genre: "b" | "c" | "s" | "p"; t: N3; o: N3; c: string; ray: number };
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
/** Objets opaques d'une liste, assez grands pour gêner : inverse de la matrice, taille réelle, centre. */
function objets(L: any): Obj[] {
  const R: Obj[] = [];
  for (const g of ["b", "c", "s", "p"] as const) for (const q of (L?.[g] ?? []) as any[]) {
    if (q.k === "verre" || q.k === "lum" || q.alpha || q.additif || (q.opac ?? 1) < 0.9) continue;
    q.m.decompose(V, Q, S); const t: N3 = [Math.abs(S.x), Math.abs(S.y), Math.abs(S.z)], [, moyen, grand] = [...t].sort((a, b) => a - b);
    if (grand < 0.3 || moyen < 0.12 || q.m.determinant() === 0 && g !== "p") continue;
    if (g === "p") t[2] = 0;
    const m = q.m.clone(); if (g === "p") { const e = m.elements, z = new THREE.Vector3(e[0], e[1], e[2]).cross(new THREE.Vector3(e[4], e[5], e[6])).normalize(); e[8] = z.x; e[9] = z.y; e[10] = z.z; } // épaisseur nulle : axe rendu inversible, en mètres
    R.push({ inv: m.invert(), genre: g, t, o: [V.x, V.y, V.z], c: q.c ?? "image", ray: Math.hypot(...t) / 2 });
  }
  return R;
}
const A = new THREE.Vector3(), B = new THREE.Vector3();
/** 2 = le trajet a -> b coupe l'objet ; 1 = l'objectif est à moins de `marge` d'une grande face ; 0 = rien. */
function touche(o: Obj, a: N3, b: N3, marge = 0.06): 0 | 1 | 2 {
  const d = Math.hypot(b[0] - o.o[0], b[1] - o.o[1], b[2] - o.o[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d > o.ray + l + marge) return 0;
  A.set(...a).applyMatrix4(o.inv); B.set(...b).applyMatrix4(o.inv);
  if (o.genre === "p") return Math.sign(A.z) !== Math.sign(B.z) && Math.abs(B.x) < 0.5 && Math.abs(B.y) < 0.5 ? 2 : 0;
  const dedans = (p: THREE.Vector3, k = 0) => o.genre === "s" ? p.length() < 0.5 + k : o.genre === "c" ? Math.hypot(p.x, p.z) < 0.5 + k / Math.max(o.t[0], 0.01) && Math.abs(p.y) < 0.5 + k / Math.max(o.t[1], 0.01)
    : Math.abs(p.x) < 0.5 + k / Math.max(o.t[0], 0.01) && Math.abs(p.y) < 0.5 + k / Math.max(o.t[1], 0.01) && Math.abs(p.z) < 0.5 + k / Math.max(o.t[2], 0.01);
  if (dedans(B)) return 2;
  for (let i = 1, n = Math.min(24, 2 + Math.ceil(l / Math.max(0.02, Math.min(...o.t)))); i < n; i++) { const p = A.clone().lerp(B, i / n); if (dedans(p)) return 2; } // mur fin franchi entre deux images
  return dedans(B, marge) ? 1 : 0;
}
const { DEF } = await import(path.resolve("video/histoire/blocs/conte", recit.mise_en_scene, "def.ts"));
const d = await preparer(recit.mise_en_scene, recit, minutage), plans = decouper(recit, minutage, plansDe(recit.mise_en_scene, recit.episode ?? recit.id) as any[]) as any[];
const fixes = new Map<string, Obj[]>(), F: { plan: string; debut: number; fin: number; quoi: string; g: 1 | 2; img: number }[] = [], t0 = Date.now();
const dire = (o: Obj) => `${{ b: "bloc", c: "cylindre", s: "boule", p: "panneau" }[o.genre]} ${o.c} de ${o.t.map((x) => x.toFixed(1)).join("×")} m en (${o.o.map((x) => x.toFixed(1)).join(", ")})`;
for (const pl of plans) {
  const n0 = Math.ceil(pl.debut * 30 - 1e-6), n1 = Math.ceil(pl.fin * 30 - 1e-6), dd = pl.fin - pl.debut, vus = new Map<string, (typeof F)[number]>(); let avant: N3 | null = null, vite = 0, mob: Obj[] = [];
  for (let n = n0; n < n1; n += pas) {
    const T = n / 30, e = pl.def.etat({ p: (T - pl.debut) / dd, t: T - pl.debut, d: dd, T, frame: n, mot: (k: number) => tempsMot(recit, minutage, pl.def.scene, k) - pl.debut, data: d }), pos = e.cam.pos as N3;
    const ou = DEF.lieu(d, T), cle = JSON.stringify(ou); let fx = fixes.get(cle); if (!fx) fixes.set(cle, (fx = objets(DEF.fixe(ou, d))));
    if ((n - n0) % 3 === 0) mob = DEF.mobile ? objets(DEF.mobile(d, T, ou)) : [];
    // changement de cadre voulu au milieu d'un plan (saut d'un coup, après un mouvement calme) : c'est une coupe, pas une traversée
    const saut = avant ? Math.hypot(pos[0] - avant[0], pos[1] - avant[1], pos[2] - avant[2]) : 0; if (saut > 0.7 * pas && saut > 4 * vite) avant = null; else vite = saut;
    for (const [liste, a] of [[fx, avant ?? pos], [mob, pos]] as [Obj[], N3][]) for (const o of liste) {
      const g = touche(o, a, pos); if (!g) continue;
      const quoi = dire(o), k = liste === mob ? `mobile ${o.genre} ${o.c}` : quoi, x = vus.get(k);
      if (x) { x.fin = T; x.img++; x.g = Math.max(x.g, g) as 1 | 2; } else { const y = { plan: String(pl.def.id), debut: T, fin: T, quoi: (liste === mob ? "mobile, " : "") + quoi, g, img: 1 }; vus.set(k, y); F.push(y); }
    }
    avant = pos;
  }
}
const graves = F.filter((x) => x.g === 2), pres = F.filter((x) => x.g === 1);
for (const x of [...graves, ...pres]) console.log(`| ${x.g === 2 ? "grave" : "proche"} | ${x.debut.toFixed(2)} à ${x.fin.toFixed(2)} s | ${x.plan} | ${x.g === 2 ? "la caméra traverse ou est dans" : "objectif collé à"} : ${x.quoi} |`);
console.log(`${id} : ${plans.length} plans, ${graves.length} traversée(s) de décor par la caméra, ${pres.length} objectif(s) collé(s) à un objet (${((Date.now() - t0) / 1000).toFixed(0)} s de calcul)`);
process.exit(graves.length ? 1 : 0);
