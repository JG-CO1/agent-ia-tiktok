/** LE NUAGE dessiné : peau de coton (maillage de nuage.ts recalculé à chaque image), duvet, yeux mouillés, lèvre, larme, collier, étiquette, laisse. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { bouche, COUL, collier, etiquette, GOUTTE, nappe, OEIL, PeauNuage, repereOeil, sourcil, tuyau, visage, type EtatNuage } from "./nuage";
import { matEau, uniformesEau } from "./eau";
import { SOLEIL } from "./histoire";
import { tr, type V3 } from "../fleurs/poses";
import { texEtiquette } from "./toile";

const BRUIT = /* glsl */ `
float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
type U = { uClair: { value: THREE.Color }; uOmbre: { value: THREE.Color }; uJoue: { value: THREE.Color }; uJoues: { value: number }; uSol: { value: THREE.Vector3 }; uLueur: { value: number }; uH: { value: number }; uE: { value: number } };
const uniformes = (h = 0): U => ({ uClair: { value: new THREE.Color() }, uOmbre: { value: new THREE.Color() }, uJoue: { value: new THREE.Color() }, uJoues: { value: 0.8 }, uSol: { value: new THREE.Vector3(...SOLEIL).normalize() }, uLueur: { value: 1 }, uH: { value: h }, uE: { value: 0.5 } });
/** Coton : ombre bleutée dans les plis et dessous, petites boucles, lumière du soleil qui traverse le bord. `duvet` : coquille transparente qui adoucit le contour. */
function matCoton(u: U, duvet: boolean): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, metalness: 0, transparent: duvet, depthWrite: !duvet });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aDir; attribute float aCreux; varying vec3 vDirN; varying float vCreux; varying vec3 vNW; uniform float uH; uniform float uE;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n vDirN = aDir; vCreux = aCreux; vNW = normalize(mat3(modelMatrix) * objectNormal); transformed += objectNormal * uH * uE;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vDirN; varying float vCreux; varying vec3 vNW; uniform vec3 uClair; uniform vec3 uOmbre; uniform vec3 uJoue; uniform float uJoues; uniform vec3 uSol; uniform float uLueur; uniform float uH;${BRUIT}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 D = normalize(vDirN); float face = smoothstep(0.62, 0.86, D.z);
        float boucles = 0.6 * n3(D * 17.0) + 0.4 * n3(D * 38.0 + 4.0);
        float k = clamp(smoothstep(0.25, -0.95, vNW.y) * 0.75 + smoothstep(0.18, 0.62, vCreux) * 0.5 * (1.0 - 0.7 * face) + (0.5 - boucles) * 0.34 * (1.0 - 0.75 * face), 0.0, 1.0);
        diffuseColor.rgb = mix(uClair, uOmbre, k);
        vec2 q = vec2((abs(D.x) - 0.555) / 0.13, (D.y + 0.15) / 0.098); float jo = D.z > 0.0 ? exp(-pow(dot(q, q), 1.25)) : 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, uJoue, jo * uJoues);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { float e = 0.02; vec3 P0 = D * 15.0; vec3 g = vec3(n3(P0 + vec3(e*15.0,0,0)), n3(P0 + vec3(0,e*15.0,0)), n3(P0 + vec3(0,0,e*15.0))) - n3(P0); normal = normalize(normal - 0.6 * (1.0 - 0.8 * face) * (viewMatrix * vec4(g, 0.0)).xyz); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        { vec3 V = normalize(vViewPosition); vec3 SV = normalize((viewMatrix * vec4(uSol, 0.0)).xyz); float bord = pow(1.0 - clamp(dot(normalize(vNormal), V), 0.0, 1.0), 2.4), der = 0.35 + 0.65 * clamp(dot(normalize(vNormal), SV) * 0.6 + 0.55, 0.0, 1.0);
          totalEmissiveRadiance += uLueur * bord * der * vec3(1.0, 0.72, 0.44) * 0.95 + uClair * 0.05; }`);
    if (duvet) s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `{ float f = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0); float t = n3(D * 46.0) * 0.6 + n3(D * 91.0) * 0.4; diffuseColor.a = smoothstep(0.02, 0.5, f) * smoothstep(0.28 + uH * 5.0, 0.62 + uH * 5.0, t) * 0.55 * (1.0 - 0.9 * face); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (duvet ? "nuageloue-duvet" : "nuageloue-coton");
  return m;
}
const FS_OEIL = /* glsl */ `
varying vec3 vL; varying vec3 vNo; varying vec3 vVi; uniform float uOuv; uniform float uJoie; uniform vec2 uReg; uniform float uPup; uniform float uEau; uniform float uT; uniform vec3 uPaup; uniform float uJour;
float dis(vec2 p, vec2 c, float r) { return smoothstep(r, r * 0.86, length(p - c)); }
void main() {
  vec2 p = vL.xy; float r = length(p);
  vec2 ir = uReg * vec2(0.24, 0.2) + vec2(0.0, -0.03); vec2 q = (p - ir) / 0.74; float ri = length(q);
  vec3 c = mix(vec3(0.95, 0.96, 1.0), vec3(0.62, 0.68, 0.86), smoothstep(0.25, 1.0, p.y * 0.9 + 0.25 * r)); // blanc, ombre de la paupière
  vec3 iris = mix(vec3(0.012, 0.012, 0.05), vec3(0.10, 0.20, 0.62), smoothstep(0.35, -0.85, q.y)); iris += vec3(0.10, 0.30, 0.62) * pow(max(0.0, 1.0 - length(q - vec2(0.0, -0.62)) / 0.62), 1.6) * 1.3;
  iris = mix(iris, vec3(0.006, 0.005, 0.02), smoothstep(0.80, 0.98, ri)); iris = mix(iris, vec3(0.004, 0.003, 0.012), smoothstep(0.52 * uPup, 0.44 * uPup, length(q - vec2(0.0, 0.05))));
  c = mix(c, iris, smoothstep(1.0, 0.955, ri));
  // eau qui monte au bord : ménisque brillant, ondule
  float ligne = -0.98 + 0.78 * uEau + 0.035 * uEau * sin(p.x * 5.0 + uT * 7.0) + 0.16 * p.x * p.x * uEau; float w = smoothstep(0.02, -0.02, p.y - ligne) * step(0.02, uEau);
  c = mix(c, c * vec3(0.72, 0.88, 1.05) + vec3(0.10, 0.20, 0.30), w * 0.75); c += vec3(0.85, 0.95, 1.0) * smoothstep(0.045, 0.0, abs(p.y - ligne)) * step(0.02, uEau) * 0.85;
  // reflets : la grande fenêtre du ciel, sa petite sœur, une étincelle
  vec2 t = vec2(0.012 * sin(uT * 11.0), 0.010 * cos(uT * 9.0)) * uEau; float re = max(dis(p, vec2(-0.27, 0.36) + 0.4 * ir + t, 0.235), max(dis(p, vec2(0.27, -0.30) + 0.4 * ir - t, 0.115), dis(p, vec2(0.36, 0.30) + 0.3 * ir, 0.055)));
  c = mix(c, vec3(1.55, 1.52, 1.45), re);
  c *= 1.0 - 0.45 * smoothstep(0.86, 1.0, r);
  // paupières (couleur du nuage) et cils
  float haut = mix(-1.1, 1.12, uOuv) - 0.18 * p.x * p.x, bas = mix(-1.2, 0.25, uJoie) + 0.55 * uJoie * (1.0 - p.x * p.x) - 0.35 * uJoie; float ferme = max(smoothstep(-0.01, 0.01, p.y - haut), smoothstep(0.01, -0.01, p.y - bas));
  c = mix(c, uPaup * mix(0.62, 0.96, smoothstep(-1.1, 0.7, p.y)) * mix(vec3(0.9, 0.94, 1.04), vec3(1.0), smoothstep(-0.6, 0.6, p.y)) * (1.0 - 0.22 * smoothstep(0.72, 1.0, r)), ferme); float cil = max(smoothstep(0.075, 0.03, abs(p.y - haut)) * step(-0.95, haut) * step(haut, 1.0), smoothstep(0.07, 0.03, abs(p.y - bas)) * step(-1.0, bas)); c = mix(c, vec3(0.03, 0.02, 0.07), cil * step(r, 0.985));
  gl_FragColor = vec4(c * uJour, 1.0);
}`;
const matOeil = () => new THREE.ShaderMaterial({ uniforms: { uOuv: { value: 1 }, uJoie: { value: 0 }, uReg: { value: new THREE.Vector2() }, uPup: { value: 1 }, uEau: { value: 0 }, uT: { value: 0 }, uPaup: { value: new THREE.Color() }, uJour: { value: 1 } }, vertexShader: `varying vec3 vL; varying vec3 vNo; varying vec3 vVi; void main() { vL = position; vec4 v = modelViewMatrix * vec4(position, 1.0); vVi = -v.xyz; vNo = normalMatrix * normal; gl_Position = projectionMatrix * v; }`, fragmentShader: FS_OEIL });
const BOULE = new THREE.SphereGeometry(1, 56, 40);
const encre = () => new THREE.MeshStandardMaterial({ color: "#3A2C50", roughness: 0.8 });

export const NuageVif: React.FC<{ E: EtatNuage; laisse?: V3[]; bal?: number }> = ({ E, laisse, bal = 0 }) => {
  const o = useMemo(() => {
    const peau = new PeauNuage(36), u0 = uniformes(0), DU = [0.016, 0.032, 0.05].map(uniformes), g = new THREE.Group(), geo = () => new THREE.BufferGeometry();
    const aj = <M extends THREE.Material>(ge: THREE.BufferGeometry, m: M, ombre = true): THREE.Mesh<THREE.BufferGeometry, M> => { const x = new THREE.Mesh(ge, m); x.frustumCulled = false; x.castShadow = ombre; x.receiveShadow = ombre; x.matrixAutoUpdate = false; g.add(x); return x; };
    const corps = aj(peau.geo, matCoton(u0, false)); const duvet = DU.map((u, i) => { const x = aj(peau.geo, matCoton(u, true), false); x.receiveShadow = true; x.renderOrder = 20 + i; x.userData.horsProfondeur = true; return x; });
    const yeux = [aj(BOULE, matOeil(), false), aj(BOULE, matOeil(), false)], sourcils = [aj(geo(), encre(), false), aj(geo(), encre(), false)];
    const levreH = aj(geo(), encre(), false), dedans = aj(geo(), new THREE.MeshBasicMaterial({ color: "#5A1430", side: THREE.DoubleSide }), false), levre = aj(geo(), new THREE.MeshStandardMaterial({ color: "#F6A3B4", roughness: 0.32 }));
    const larme = aj(GOUTTE, matEau(true), false), col = aj(geo(), new THREE.MeshStandardMaterial({ color: "#E3182B", roughness: 0.45 })), lai = aj(geo(), new THREE.MeshStandardMaterial({ color: "#EE1C30", roughness: 0.5 }));
    const or = new THREE.MeshStandardMaterial({ color: "#F6C244", roughness: 0.25, metalness: 0.8 }), anneau = aj(new THREE.TorusGeometry(0.055, 0.016, 10, 24), or), plaque = aj(plaqueArrondie(0.86, 0.3, 0.07, 0.035), new THREE.MeshStandardMaterial({ color: "#C98A2A", roughness: 0.4, metalness: 0.2 }));
    const lu = aj(new THREE.PlaneGeometry(0.82, 0.262), new THREE.MeshStandardMaterial({ map: texEtiquette(), roughness: 0.6, emissiveMap: texEtiquette(), emissive: "#FFFFFF", emissiveIntensity: 0.14 }), false); lu.receiveShadow = true;
    return { g, peau, u0, DU, corps, duvet, yeux, sourcils, levreH, dedans, levre, larme, col, lai, anneau, plaque, lu };
  }, []);
  useLayoutEffect(() => {
    o.peau.remplir(E); const V = visage(E), b = bouche(E, V), e = E.e;
    for (const u of [o.u0, ...o.DU]) { u.uClair.value.set(COUL.clair(E.teinte)); u.uOmbre.value.set(COUL.ombre(E.teinte)); u.uJoue.value.set(COUL.joue(E.teinte)); u.uJoues.value = E.joues; u.uE.value = e; u.uLueur.value = 1 - 0.42 * Math.min(1, E.teinte); }
    ([-1, 1] as const).forEach((s, i) => {
      const y = o.yeux[i], u = y.material.uniforms; y.matrix.copy(repereOeil(E, V, s)); y.matrixWorldNeedsUpdate = true;
      u.uOuv.value = E.yeux; u.uJoie.value = E.joie; u.uReg.value.set(...E.regard); u.uPup.value = E.pup; u.uEau.value = E.mouille; u.uT.value = E.T; u.uPaup.value.set(COUL.clair(E.teinte)); u.uJour.value = 1 - 0.12 * Math.min(2, E.teinte);
      tuyau(sourcil(E, V, s), [0.35, 0.75, 1, 1, 1, 1, 0.9, 0.7, 0.35].map((k) => 0.026 * k * e), { seg: 8 }, o.sourcils[i].geometry); (o.sourcils[i].material as THREE.MeshStandardMaterial).color.set(E.teinte > 0.9 ? "#3A3A5E" : "#7C82A8");
    });
    const n = b.haut.length, eff = (i: number) => Math.min(1, 6 * Math.min(i, n - 1 - i) / n + 0.45);
    tuyau(b.haut, b.haut.map((_, i) => b.trait * e * eff(i)), { seg: 8 }, o.levreH.geometry);
    o.dedans.visible = E.bouche.o > 0.04; if (o.dedans.visible) nappe(b.haut, b.bas, o.dedans.geometry);
    o.levre.visible = E.bouche.lev > 0.04; if (o.levre.visible) { tuyau(b.levre, b.ep.map((x) => x * e), { seg: 14 }, o.levre.geometry); o.levre.material.color.set(COUL.levre(E.teinte)); }
    o.larme.visible = E.larme > 0.02; if (o.larme.visible) { const p = V.pt(OEIL.x + 0.1, OEIL.y - OEIL.h * 0.86, 0.045), k = E.larme * 0.27 * e; o.larme.matrix.copy(tr(null, p, [0, 0, 0.1 * Math.sin(E.T * 19) * E.larme], [k * (1 + 0.05 * Math.sin(E.T * 23)), k * (1 + 0.09 * Math.sin(E.T * 17)), k])); o.larme.matrixWorldNeedsUpdate = true; }
    const c = collier(E, V); tuyau(c.P, 0.052 * e, { seg: 10, ferme: true, N: c.N, plat: 0.42 }, o.col.geometry);
    const Et = etiquette(E, V, bal); o.anneau.matrix.copy(Et).multiply(tr(null, [0, -0.06, 0.02])); o.plaque.matrix.copy(Et).multiply(tr(null, [0, -0.25, 0.02])); o.lu.matrix.copy(Et).multiply(tr(null, [0, -0.25, 0.058])); for (const m of [o.anneau, o.plaque, o.lu]) m.matrixWorldNeedsUpdate = true;
    o.lai.visible = !!laisse; if (laisse) tuyau(laisse, 0.021, { seg: 8 }, o.lai.geometry);
  }, [o, E, laisse, bal]);
  return <primitive object={o.g} />;
};
function plaqueArrondie(l: number, h: number, r: number, ep: number): THREE.BufferGeometry {
  const s = new THREE.Shape(), a = l / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  return new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 });
}
void uniformesEau;
