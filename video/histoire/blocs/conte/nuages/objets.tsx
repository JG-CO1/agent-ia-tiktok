/**
 * « Règle n°8 » (nuages) — briques de dessin du mode cinéma (reprises du monde « bakoutoubo »). Tout le monde (décors, personnages, accessoires) est une LISTE de boîtes et de plaques texturées :
 * les boîtes sont dessinées par lots instanciés (un appel de dessin par famille de matériau, matériaux partagés), les plaques partagent leur matériau par texture.
 * Aucune horloge : chaque liste est recalculée à partir de l'image courante.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { tr, type M4, type V3 } from "./poses";

/** Famille de matériau d'une boîte : mat (tissu, mur), lisse (plastique, bois verni), mouille (pavés et toits sous la pluie : brillants), metal (laiton, fer), lum (émissif : rayonne
 *  dans le bloom au-delà du seuil), sans (mat qui ne projette pas d'ombre : nuages, plafond), verre (bocaux : transparent, reflets d'environnement, n'écrit pas la profondeur). */
export type Fam = "mat" | "lisse" | "mouille" | "metal" | "lum" | "sans" | "verre";
export type Bt = { m: M4; c: string; k?: Fam; lum?: number };
export type Pq = { m: M4; tex: THREE.Texture; lum?: number; rug?: number; metal?: number; brut?: number; alpha?: boolean; opac?: number; dessus?: boolean; ombre?: boolean };
export type Liste = { b: Bt[]; p: Pq[] };
export const liste = (): Liste => ({ b: [], p: [] });

/** Boîte : centre `p`, taille `s`, couleur, famille, rotation ; `M` = repère parent. */
export function bx(L: Liste, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void {
  L.b.push({ m: tr(M, p, r, s), c, k, lum });
}
/** Boîte tendue entre deux points `a` et `b` (manche de parapluie, rayon de lumière…), section `l` × `l`. */
export function seg(L: Liste, a: V3, b: V3, l: number, c: string, k: Fam = "mat", lum?: number): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = d.length();
  if (n < 1e-4) return;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(l, n, l));
  L.b.push({ m, c, k, lum });
}
/** Plaque texturée (face vers +z local) : centre `p`, taille [l, h]. */
export function pq(L: Liste, p: V3, s: [number, number], tex: THREE.Texture, o: Omit<Pq, "m" | "tex"> & { r?: V3; M?: M4 | null } = {}): void {
  const { r, M, ...reste } = o;
  L.p.push({ m: tr(M ?? null, p, r, [s[0], s[1], 1]), tex, ...reste });
}

// ------------------------------------------------------------------ Matériaux partagés
const GEO = new THREE.BoxGeometry(1, 1, 1);
const PLAN = new THREE.PlaneGeometry(1, 1);
const mats = new Map<string, THREE.Material>();
function materiau(k: Fam): THREE.Material {
  let m = mats.get(k);
  if (!m) {
    m =
      k === "lum"
        ? new THREE.MeshBasicMaterial()
        : k === "verre"
          ? new THREE.MeshStandardMaterial({ roughness: 0.06, metalness: 0, transparent: true, opacity: 0.3, depthWrite: false, envMapIntensity: 1 })
          : new THREE.MeshStandardMaterial(k === "mat" || k === "sans" ? { roughness: 0.86, metalness: 0 } : k === "lisse" ? { roughness: 0.34, metalness: 0 } : k === "mouille" ? { roughness: 0.36, metalness: 0.05 } : { roughness: 0.42, metalness: 0.92 });
    mats.set(k, m);
  }
  return m;
}
function materiauPlaque(q: Pq): THREE.Material {
  const cle = `${q.tex.uuid}|${q.lum ?? ""}|${q.rug ?? ""}|${q.metal ?? ""}|${q.brut ?? ""}|${q.alpha ? 1 : 0}|${q.opac ?? ""}|${q.dessus ? 1 : 0}`;
  let m = mats.get(cle);
  if (!m) {
    const transp = q.alpha || q.opac !== undefined;
    if (q.brut !== undefined) {
      const b = new THREE.MeshBasicMaterial({ map: q.tex, transparent: transp, opacity: q.opac ?? 1, depthWrite: !transp, depthTest: !q.dessus });
      b.color.setScalar(q.brut);
      m = b;
    } else if (q.lum !== undefined) {
      // écran, enseigne rétro-éclairée : la texture est la lumière émise (emissiveMap), la surface ne reçoit presque rien
      m = new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#FFFFFF", emissiveMap: q.tex, emissiveIntensity: q.lum, roughness: 0.6 });
    } else m = new THREE.MeshStandardMaterial({ map: q.tex, roughness: q.rug ?? 0.8, metalness: q.metal ?? 0, transparent: transp, opacity: q.opac ?? 1, depthWrite: !transp });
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

// ------------------------------------------------------------------ Lots instanciés
const Lot: React.FC<{ l: Bt[]; k: Fam }> = ({ l, k }) => {
  const cap = Math.max(32, 2 ** Math.ceil(Math.log2(Math.max(1, l.length))));
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(GEO, materiau(k), cap);
    m.frustumCulled = false;
    m.castShadow = k !== "lum" && k !== "sans" && k !== "verre";
    m.receiveShadow = k !== "lum" && k !== "verre";
    if (k === "verre") m.renderOrder = 8;
    return m;
  }, [cap, k]);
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
const FAMS: Fam[] = ["mat", "lisse", "mouille", "metal", "lum", "sans", "verre"];
/** Toutes les boîtes d'une liste, triées par famille de matériau (un appel de dessin par famille). */
export const Boites: React.FC<{ l: Bt[] }> = ({ l }) => {
  const lots = useMemo(() => FAMS.map((k) => l.filter((b) => (b.k ?? "mat") === k)), [l]);
  return (
    <>
      {FAMS.map((k, i) => (lots[i].length ? <Lot key={k} l={lots[i]} k={k} /> : null))}
    </>
  );
};

const P0 = new THREE.Vector3();
const Q0 = new THREE.Quaternion();
const S0 = new THREE.Vector3();
const Plaque: React.FC<{ q: Pq }> = ({ q }) => {
  q.m.decompose(P0, Q0, S0);
  return <mesh position={[P0.x, P0.y, P0.z]} quaternion={[Q0.x, Q0.y, Q0.z, Q0.w]} scale={[S0.x, S0.y, S0.z]} geometry={PLAN} material={materiauPlaque(q)} receiveShadow={q.brut === undefined && q.lum === undefined} castShadow={!!q.ombre} renderOrder={q.dessus ? 50 : q.alpha || q.opac !== undefined ? 10 : 0} frustumCulled={false} />;
};
export const Plaques: React.FC<{ l: Pq[] }> = ({ l }) => (
  <>
    {l.map((q, i) => (
      <Plaque key={i} q={q} />
    ))}
  </>
);
export const Dessin: React.FC<{ l: Liste }> = ({ l }) => (
  <>
    <Boites l={l.b} />
    <Plaques l={l.p} />
  </>
);

/** Repère d'un plan collé à la caméra : à `dist` devant elle, centré à (sx, sy) de l'écran (0..1), de largeur `fl` (fraction de la largeur d'écran). */
export function repereEcran(cam: { pos: V3; look: V3; fov: number }, dist: number, sx: number, sy: number, fl: number, ratio: number): M4 {
  const f = new THREE.Vector3(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]).normalize();
  const d = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const h = new THREE.Vector3().crossVectors(d, f);
  const H = 2 * dist * Math.tan((cam.fov * Math.PI) / 360);
  const W = (H * 9) / 16;
  const c = new THREE.Vector3(cam.pos[0], cam.pos[1], cam.pos[2]).addScaledVector(f, dist).addScaledVector(d, (sx - 0.5) * W).addScaledVector(h, (0.5 - sy) * H);
  const l = W * fl;
  return new THREE.Matrix4().makeBasis(d.clone().multiplyScalar(l), h.clone().multiplyScalar(l / ratio), f.clone().negate()).setPosition(c);
}
