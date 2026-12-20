/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret) — briques de dessin : celles du monde « piscine » (listes de boîtes,
 * cylindres et plaques instanciés ; plaque additive tournée vers la caméra pour les halos, ondes, lucioles et poussières ; rayon de lumière
 * tourné vers la caméra autour de son axe), plus les VOIX D'AUTREFOIS : des boîtes dorées translucides (additives, sans profondeur écrite),
 * dessinées en un seul lot instancié. Aucune horloge : chaque liste est recalculée à partir de l'image courante.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Boites, Dessin, Plaques, bx, cy, face, fondre, liste, pq, rayon, repereEcran, type Bt, type Fam, type Liste, type Pq } from "../piscine/objets";

export { Boites, Dessin, Plaques, bx, cy, face, fondre, liste, pq, rayon, repereEcran, type Bt, type Fam, type Liste, type Pq };

const GEO = new THREE.BoxGeometry(1, 1, 1);
let MAT_FANTOME: THREE.MeshBasicMaterial | null = null;
const matFantome = () =>
  (MAT_FANTOME ??= new THREE.MeshBasicMaterial({ transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
const TMP = new THREE.Color();
/** Les silhouettes dorées (boîtes additives) : la couleur porte déjà l'intensité. */
export const Fantomes: React.FC<{ l: Bt[] }> = ({ l }) => {
  const cap = Math.max(64, 2 ** Math.ceil(Math.log2(Math.max(1, l.length))));
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(GEO, matFantome(), cap);
    m.frustumCulled = false;
    m.castShadow = false;
    m.receiveShadow = false;
    m.renderOrder = 22;
    m.userData.horsProfondeur = true;
    return m;
  }, [cap]);
  useLayoutEffect(() => {
    for (let i = 0; i < l.length; i++) {
      mesh.setMatrixAt(i, l[i].m);
      mesh.setColorAt(i, TMP.set(l[i].c).multiplyScalar(l[i].lum ?? 1));
    }
    mesh.count = l.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [mesh, l]);
  useEffect(() => () => void mesh.dispose(), [mesh]);
  return l.length ? <primitive object={mesh} /> : null;
};
