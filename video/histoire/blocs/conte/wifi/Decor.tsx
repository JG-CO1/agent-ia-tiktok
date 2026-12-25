/** Humour-wifi — composant 3D : le monde de l'atelier (def.ts) et LE parchemin, une vraie nappe souple texturée, recalculée à chaque image. */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import type { EtatConte } from "../lib";
import { DEF } from "./def";
import { rubans } from "./effets";
import type { Ruban } from "./ruban";
import { PAGE, texParche } from "./toile";

const K = 4; // cases dans la largeur : la feuille se creuse un peu
const Bande: React.FC<{ r: Ruban }> = ({ r }) => {
  const o = useMemo(() => { const g = new THREE.BufferGeometry(), m = new THREE.MeshStandardMaterial({ roughness: 0.88, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.castShadow = true; q.receiveShadow = true; return { g, m, q }; }, []);
  useEffect(() => () => { o.g.dispose(); o.m.dispose(); }, [o]);
  useLayoutEffect(() => {
    const n = r.pts.length, P: number[] = [], U: number[] = [], I: number[] = [], A = new THREE.Vector3(), W = new THREE.Vector3(), H = new THREE.Vector3(); let s = r.s0 ?? 0;
    for (let i = 0; i < n; i++) {
      const a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(n - 1, i + 1)], p = r.pts[i]; if (i) { const q = r.pts[i - 1]; s += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * (r.k ?? 1); }
      A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); W.set(...r.w[i]); W.addScaledVector(A, -W.dot(A)).normalize(); H.crossVectors(A, W);
      for (let k = 0; k <= K; k++) { const v = k / K - 0.5, z = 0.05 * r.l * (v * v * 4 - 0.4) * 0.5; P.push(p[0] + W.x * v * r.l + H.x * z, p[1] + W.y * v * r.l + H.y * z, p[2] + W.z * v * r.l + H.z * z); U.push(k / K, 1 - s / (3 * PAGE)); }
      if (i) for (let k = 0; k < K; k++) { const c = i * (K + 1) + k, d = c - (K + 1); I.push(d, c, c + 1, d, c + 1, d + 1); }
    }
    o.g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); o.g.setIndex(I); o.g.computeVertexNormals();
    const t = texParche(); if (t.wrapT !== THREE.RepeatWrapping) { t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; } if (o.m.map !== t) { o.m.map = t; o.m.needsUpdate = true; }
  }, [r, o]);
  return <primitive object={o.q} />;
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => { const d = p.data as Donnees, T = p.frame / 30, R = useMemo(() => rubans(d, T), [d, T]); return <><M.Monde {...p} />{R.map((r) => <Bande key={r.id} r={r} />)}</>; };
export const WIFI = { Monde, ciel: M.ciel };
