/**
 * « Règle n°12 » (ombres) — briques de dessin du mode cinéma : listes de boîtes, cylindres et sphères instanciés (un appel de dessin par famille
 * de matériau et par forme), plaques texturées (celles du monde « projection »). Familles propres à ce monde :
 *   - `sans` : mat qui NE PROJETTE PAS d'ombre portée (tous les personnages : leurs seules ombres sont les silhouettes vivantes tenues en laisse) ;
 *   - `pale` : mat translucide (la mère « à moitié effacée », un passant qui s'efface) ; l'opacité est celle de la liste (`opac` du dessin) ;
 *   - `lum` : émissif (couleur × `lum`) — aussi utilisé, en noir, pour les silhouettes plates des ombres (aucun éclairage, aucune ombre reçue).
 * Aucune horloge : chaque liste est recalculée à partir de l'image courante.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Plaques, repereEcran, type Pq } from "../projection/objets";
import { tr, type M4, type V3 } from "./poses";

export { Ciel, EnvCiel } from "../plage/objets";
export type { SpecCiel } from "../plage/objets";
export { repereEcran };
export type { Pq };

export type Fam = "mat" | "lisse" | "metal" | "lum" | "sans" | "pale";
export type Bt = { m: M4; c: string; k?: Fam; lum?: number };
export type ListeO = { b: Bt[]; c: Bt[]; s: Bt[]; p: Pq[] };
export const liste = (): ListeO => ({ b: [], c: [], s: [], p: [] });
/** Boîte : centre `p`, taille `s`, couleur, famille, rotation ; `M` = repère parent. */
export function bx(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void {
  L.b.push({ m: tr(M, p, r, s), c, k, lum });
}
/** Cylindre (axe y local, diamètre 1, hauteur 1). */
export function cy(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void {
  L.c.push({ m: tr(M, p, r, s), c, k, lum });
}
/** Sphère low-poly (diamètre 1). */
export function sp(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void {
  L.s.push({ m: tr(M, p, r, s), c, k, lum });
}
/** Plaque texturée (face vers +z local) : centre `p`, taille [l, h]. */
export function pq(L: ListeO, p: V3, s: [number, number], tex: THREE.Texture, o: Omit<Pq, "m" | "tex"> & { r?: V3; M?: M4 | null } = {}): void {
  const { r, M, ...reste } = o;
  L.p.push({ m: tr(M ?? null, p, r, [s[0], s[1], 1]), tex, ...reste });
}
const UP = new THREE.Vector3(0, 1, 0);
const Va = new THREE.Vector3();
const Qa = new THREE.Quaternion();
/** Tube (cylindre) de `a` à `b`, d'épaisseur `ep` (corde, laisse, ficelle). */
export function tube(L: ListeO, a: V3, b: V3, ep: number, c: string, k: Fam = "mat", lum?: number): void {
  Va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const l = Va.length();
  if (l < 1e-4) return;
  Qa.setFromUnitVectors(UP, Va.normalize());
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Qa, new THREE.Vector3(ep, l, ep));
  L.c.push({ m, c, k, lum });
}
export function fondre(L: ListeO, src: ListeO): void {
  for (const x of src.b) L.b.push(x);
  for (const x of src.c) L.c.push(x);
  for (const x of src.s) L.s.push(x);
  for (const x of src.p) L.p.push(x);
}

// ------------------------------------------------------------------ Matériaux partagés
const GEO = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
const SPH = new THREE.IcosahedronGeometry(0.5, 2);
const mats = new Map<string, THREE.Material>();
function materiau(k: Fam, opac: number): THREE.Material {
  const cle = k === "pale" ? `pale|${opac}` : k;
  let m = mats.get(cle);
  if (!m) {
    if (k === "lum") m = new THREE.MeshBasicMaterial();
    else if (k === "pale") m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, transparent: true, opacity: opac, depthWrite: opac > 0.35, emissive: "#3A4460", emissiveIntensity: 0.35 });
    else m = new THREE.MeshStandardMaterial(k === "mat" || k === "sans" ? { roughness: 0.86, metalness: 0 } : k === "lisse" ? { roughness: 0.34, metalness: 0 } : { roughness: 0.42, metalness: 0.9 });
    mats.set(cle, m);
  }
  return m;
}
const couleurs = new Map<string, THREE.Color>();
const TMP = new THREE.Color();
function couleur(c: string, lum?: number): THREE.Color {
  let v = couleurs.get(c);
  if (!v) {
    v = new THREE.Color(c);
    couleurs.set(c, v);
  }
  return lum === undefined ? v : TMP.copy(v).multiplyScalar(lum);
}
const Lot: React.FC<{ l: Bt[]; k: Fam; geo: THREE.BufferGeometry; opac: number }> = ({ l, k, geo, opac }) => {
  const cap = Math.max(32, 2 ** Math.ceil(Math.log2(Math.max(1, l.length))));
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, materiau(k, opac), cap);
    m.frustumCulled = false;
    m.castShadow = k === "mat" || k === "lisse" || k === "metal";
    m.receiveShadow = k !== "lum";
    if (k === "pale") m.renderOrder = 30;
    return m;
  }, [cap, k, geo, opac]);
  useLayoutEffect(() => {
    for (let i = 0; i < l.length; i++) {
      mesh.setMatrixAt(i, l[i].m);
      mesh.setColorAt(i, couleur(l[i].c, k === "lum" ? (l[i].lum ?? 1.6) : undefined));
    }
    mesh.count = l.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [mesh, l]);
  useEffect(() => () => void mesh.dispose(), [mesh]);
  return <primitive object={mesh} />;
};
const FAMS: Fam[] = ["mat", "lisse", "metal", "lum", "sans", "pale"];
const Formes: React.FC<{ l: Bt[]; geo: THREE.BufferGeometry; opac: number }> = ({ l, geo, opac }) => {
  const lots = useMemo(() => FAMS.map((k) => l.filter((b) => (b.k ?? "mat") === k)), [l]);
  return <>{FAMS.map((k, i) => (lots[i].length ? <Lot key={k} l={lots[i]} k={k} geo={geo} opac={opac} /> : null))}</>;
};
/** Dessine une liste ; `opac` = opacité de la famille `pale` de cette liste. */
export const Dessin: React.FC<{ l: ListeO; opac?: number }> = ({ l, opac = 0.6 }) => {
  const o = Math.round(opac * 20) / 20;
  return (
    <>
      <Formes l={l.b} geo={GEO} opac={o} />
      {l.c.length > 0 && <Formes l={l.c} geo={CYL} opac={o} />}
      {l.s.length > 0 && <Formes l={l.s} geo={SPH} opac={o} />}
      {l.p.length > 0 && <Plaques l={l.p} />}
    </>
  );
};
