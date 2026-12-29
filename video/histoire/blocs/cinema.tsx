/**
 * Mode « cinéma » du format blocs (facultatif, activé par `rendu: "cinema"` dans le récit) :
 * vraies lumières, ombres portées (shadow maps), occlusion ambiante, bloom, légère profondeur de champ et
 * étalonnage, au lieu des couleurs « cuites » sans lumière des autres récits (qui ne changent pas).
 *
 * Rendu hors-ligne, image par image : rien ici ne dépend d'une horloge. La chaîne d'effets est branchée sur le
 * moteur de rendu avec `renderer.setEffects()` (tampon HDR demi-flottant, tone mapping appliqué une seule fois à la
 * fin), donc sans `useFrame` ni `EffectComposer` ; les réglages (mise au point, force du bloom…) sont de simples
 * fonctions de l'image courante, passées par les plans (`etat.cine`).
 */
import React, { createContext, useEffect, useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { V3 } from "./geo";
import type { Cam } from "./maths";

/** Vrai dans un récit « cinéma » : les `Bloc` et les avatars passent en matériaux éclairés avec ombres. */
export const ContexteCinema = createContext(false);

/** Réglages d'image d'un plan (tous facultatifs ; les valeurs par défaut sont dans `DEFAUT`). */
export type ReglageCine = {
  /** distance de mise au point en unités du monde (défaut : distance caméra → point visé) */
  focus?: number;
  /** ouverture : flou ajouté par unité d'écart à la mise au point (fraction d'écran) */
  ouverture?: number;
  /** flou maximal (fraction d'écran) ; 0 = pas de profondeur de champ (plans avec texte collé à la caméra) */
  flou?: number;
  /** force du bloom (0 = aucun) et seuil de luminance linéaire à partir duquel une surface rayonne */
  bloom?: number;
  seuil?: number;
  /** intensité de l'occlusion ambiante (0 à 1) et rayon en unités du monde */
  ao?: number;
  rayonAO?: number;
  /** exposition, contraste (autour du gris moyen), saturation */
  expo?: number;
  contraste?: number;
  sat?: number;
  /** température : > 0 plus chaud, < 0 plus froid */
  chaud?: number;
  /** teintes des ombres et des hautes lumières (multiplicateurs RVB) */
  ombres?: V3;
  lumieres?: V3;
  /** vignette (0 à 1) et grain (0 = aucun) */
  vignette?: number;
  grain?: number;
  /** personnages « flous » (8 au plus) : tout ce qui se trouve dans le cylindre vertical devient flou, bords compris, le reste de l'image reste net */
  flous?: ZoneFloue[];
};

/** Cylindre vertical du monde : centre (x, z), rayon r, hauteurs y0 → y1 ; force 0 (net) à 1 (silhouette à peine lisible, ≈ 3 % de l'image). */
export type ZoneFloue = { x: number; z: number; r: number; y0: number; y1: number; force: number };

export const DEFAUT: Required<Omit<ReglageCine, "focus" | "flous">> = {
  ouverture: 0.00026,
  flou: 0.0042,
  bloom: 0.3,
  seuil: 1.2,
  ao: 0.9,
  rayonAO: 0.85,
  expo: 1,
  contraste: 1.07,
  sat: 1.1,
  chaud: 0.04,
  ombres: [0.96, 0.99, 1.05],
  lumieres: [1.03, 1.0, 0.96],
  vignette: 0.26,
  grain: 0.012,
};

// ------------------------------------------------------------------ Passes
/** Les objets qui n'écrivent pas la profondeur (halos, décalques, particules, sprites) n'ont rien à faire dans
 *  les tampons de profondeur et de normales : on les masque le temps de ces rendus auxiliaires. */
function masquer(scene: THREE.Scene, cache: THREE.Object3D[]) {
  scene.traverse((o) => {
    if (!o.visible) return;
    const x = o as THREE.Mesh & { isSprite?: boolean; isPoints?: boolean; isLine?: boolean };
    const m = x.material as THREE.Material | THREE.Material[] | undefined;
    const mat = Array.isArray(m) ? m[0] : m;
    if (x.isSprite || x.isPoints || x.isLine || o.userData.horsProfondeur || (mat && mat.transparent && !mat.depthWrite)) {
      o.visible = false;
      cache.push(o);
    }
  });
}
function demasquer(cache: THREE.Object3D[]) {
  for (const o of cache) o.visible = true;
  cache.length = 0;
}

/** Occlusion ambiante calculée à DEMI-résolution (ombres douces de contact : aucune différence visible, ≈ 0,6 s gagnée par image en rendu logiciel). */
const DEMI_AO = 0.5;
class AOCine extends GTAOPass {
  private caches: THREE.Object3D[] = [];
  setSize(l: number, h: number) {
    super.setSize(Math.max(1, Math.round(l * DEMI_AO)), Math.max(1, Math.round(h * DEMI_AO)));
  }
  _overrideVisibility() {
    masquer(this.scene as THREE.Scene, this.caches);
  }
  _restoreVisibility() {
    demasquer(this.caches);
  }
}

/** Flou d'arrière-plan : il réutilise la profondeur de l'image principale (au lieu de redessiner toute la scène) et ne fait aucun des 40 prélèvements
 *  là où l'image est nette (décalage de moins d'un tiers de pixel). ≈ 0,5 s gagnée par image en rendu logiciel, image identique. */
class FlouCine extends BokehPass {
  private caches: THREE.Object3D[] = [];
  private profondeur: THREE.Texture | null = null;
  needsDepthTexture = true;
  constructor(scene: THREE.Scene, camera: THREE.Camera, reglages: { focus?: number; aperture?: number; maxblur?: number }) {
    super(scene, camera, reglages);
    const m = this.matiere(), f = m.fragmentShader, un = "col += texture2D( tColor, vUv.xy );", fin = "gl_FragColor = col / 41.0;";
    const a = f.indexOf(un) + un.length, b = f.indexOf(fin);
    if (a < un.length || b < 0) return; // autre version de three : le flou d'origine reste en place
    m.fragmentShader = `${f.slice(0, a)}\nfloat nb = 1.0;\nfor ( int k = 0; k < 1 && abs( dofblur.x ) > 0.0006; k ++ ) { nb = 41.0;${f.slice(a, b)}}\ngl_FragColor = col / nb;${f.slice(b + fin.length)}`;
  }
  private matiere() {
    return (this as unknown as { materialBokeh: THREE.ShaderMaterial }).materialBokeh;
  }
  /** appelé par le moteur (WebGLOutput) avec la profondeur de l'image principale */
  setDepthTexture(d: THREE.Texture) {
    this.profondeur = d;
    this.matiere().defines.DEPTH_PACKING = 0;
    this.matiere().needsUpdate = true;
  }
  render(renderer: THREE.WebGLRenderer, ecriture: THREE.WebGLRenderTarget, lecture: THREE.WebGLRenderTarget) {
    if (this.profondeur) {
      const u = this.uniforms as Record<string, { value: unknown }>, c = this.camera as THREE.PerspectiveCamera, avant = renderer.autoClear;
      u.tDepth.value = this.profondeur;
      u.tColor.value = lecture.texture;
      u.nearClip.value = c.near;
      u.farClip.value = c.far;
      renderer.autoClear = false;
      renderer.setRenderTarget(this.renderToScreen ? null : ecriture);
      (this as unknown as { _fsQuad: { render: (r: THREE.WebGLRenderer) => void } })._fsQuad.render(renderer);
      renderer.autoClear = avant;
      return;
    }
    masquer(this.scene as THREE.Scene, this.caches);
    try {
      super.render(renderer, ecriture, lecture, 0, false);
    } finally {
      demasquer(this.caches);
    }
  }
}

const EN_PLEIN = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

/** Répare les pixels invalides (« pas un nombre », infini) avant le bloom : une seule arête mal éclairée donnait une ligne de pointillés
 *  noirs, et le flou du bloom pouvait l'étaler à toute l'image (image entièrement noire). Un pixel sain n'est jamais modifié. */
const ReparationShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, pas: { value: new THREE.Vector2(1, 1) } },
  vertexShader: EN_PLEIN,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 pas;
    varying vec2 vUv;
    bool sain(vec4 c) {
      return c.r > -1.0 && c.r < 60000.0 && c.g > -1.0 && c.g < 60000.0 && c.b > -1.0 && c.b < 60000.0 && c.a > -1.0 && c.a < 60000.0;
    }
    void main() {
      vec4 px = texture2D(tDiffuse, vUv);
      if (!sain(px)) {
        vec4 somme = vec4(0.0);
        float n = 0.0, rayon = 1.0;
        for (int k = 0; k < 6; k++) {
          for (int j = 0; j < 8; j++) {
            float a = float(j) * 0.7853981;
            vec4 v = texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * rayon * pas);
            if (sain(v)) { somme += v; n += 1.0; }
          }
          if (n > 0.5) break;
          rayon *= 2.0;
        }
        px = n > 0.5 ? somme / n : vec4(0.0, 0.0, 0.0, 1.0);
      }
      gl_FragColor = px;
    }
  `,
};

const ZONES = 8;
/** Personnages flous : la profondeur de l'image donne la position de chaque pixel dans le monde ; ceux qui tombent dans une zone sont étalés sur un
 *  disque, et le décor reste net derrière. Un pixel loin de toute zone (cadre à l'écran) n'est jamais modifié. */
class FlousCorps extends ShaderPass {
  needsDepthTexture = true;
  constructor() {
    super({
      uniforms: {
        tDiffuse: { value: null },
        tDepth: { value: null },
        inverse: { value: new THREE.Matrix4() },
        nb: { value: 0 },
        aspect: { value: 9 / 16 },
        zones: { value: Array.from({ length: ZONES }, () => new THREE.Vector4()) },
        hauts: { value: Array.from({ length: ZONES }, () => new THREE.Vector4()) },
        cadres: { value: Array.from({ length: ZONES }, () => new THREE.Vector4()) },
      },
      vertexShader: EN_PLEIN,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse, tDepth;
        uniform mat4 inverse;
        uniform int nb;
        uniform float aspect;
        uniform vec4 zones[${ZONES}], hauts[${ZONES}], cadres[${ZONES}];
        varying vec2 vUv;
        bool dedans(vec2 uv, vec4 z, vec4 h) {
          vec4 m = inverse * vec4(uv * 2.0 - 1.0, texture2D(tDepth, uv).x * 2.0 - 1.0, 1.0);
          vec3 q = m.xyz / m.w;
          return length(q.xz - z.xy) < z.z && q.y > h.x && q.y < h.y;
        }
        void main() {
          vec4 px = texture2D(tDiffuse, vUv);
          for (int i = 0; i < ${ZONES}; i++) {
            if (i >= nb) break;
            vec4 c = cadres[i];
            if (vUv.x < c.x || vUv.y < c.y || vUv.x > c.z || vUv.y > c.w) continue;
            float rayon = 0.03 * zones[i].w;
            vec3 corps = vec3(0.0), fond = vec3(0.0);
            float nc = 0.0, nf = 0.0;
            for (int k = 0; k < 40; k++) {
              float t = float(k) + 0.5, d = sqrt(t / 40.0) * rayon, a = t * 2.3999632;
              vec2 uv = clamp(vUv + vec2(cos(a) * d, sin(a) * d * aspect), 0.001, 0.999);
              vec3 v = texture2D(tDiffuse, uv).rgb;
              if (dedans(uv, zones[i], hauts[i])) { corps += v; nc += 1.0; } else { fond += v; nf += 1.0; }
            }
            if (nc < 0.5) continue;
            vec3 derriere = dedans(vUv, zones[i], hauts[i]) ? (nf > 0.5 ? fond / nf : corps / nc) : px.rgb;
            px.rgb = mix(derriere, corps / nc, smoothstep(0.0, 1.0, nc / 40.0));
          }
          gl_FragColor = px;
        }
      `,
    });
  }
  setDepthTexture(d: THREE.Texture) {
    this.uniforms.tDepth.value = d;
  }
  /** zones de l'image courante ; `cam` est déjà placée */
  regler(l: ZoneFloue[], cam: THREE.PerspectiveCamera, aspect: number) {
    const u = this.uniforms as Record<string, { value: unknown }>, vues = l.filter((z) => z.force > 0.01).slice(0, ZONES);
    this.enabled = vues.length > 0;
    u.nb.value = vues.length;
    u.aspect.value = aspect;
    if (!this.enabled) return;
    cam.updateMatrixWorld();
    (u.inverse.value as THREE.Matrix4).copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
    const v = new THREE.Vector3();
    vues.forEach((z, i) => {
      (u.zones.value as THREE.Vector4[])[i].set(z.x, z.z, z.r, z.force);
      (u.hauts.value as THREE.Vector4[])[i].set(z.y0, z.y1, 0, 0);
      let [a, b, c, d] = [1, 1, 0, 0], derriere = false;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [z.y0, z.y1]) {
        v.set(z.x + sx * z.r, y, z.z + sz * z.r).applyMatrix4(cam.matrixWorldInverse);
        if (v.z > -cam.near) derriere = true;
        v.applyMatrix4(cam.projectionMatrix);
        a = Math.min(a, v.x * 0.5 + 0.5), b = Math.min(b, v.y * 0.5 + 0.5), c = Math.max(c, v.x * 0.5 + 0.5), d = Math.max(d, v.y * 0.5 + 0.5);
      }
      const m = 0.03 * z.force;
      (u.cadres.value as THREE.Vector4[])[i].set(...(derriere ? [0, 0, 1, 1] : [a - m, b - m, c + m, d + m]) as [number, number, number, number]);
    });
  }
}

/** Étalonnage en lumière linéaire (avant le tone mapping du moteur) : exposition, température, saturation,
 *  contraste autour du gris moyen, teintes séparées ombres / hautes lumières, vignette, grain fonction de l'image. */
const EtalonnageShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    expo: { value: 1 },
    contraste: { value: 1 },
    sat: { value: 1 },
    chaud: { value: 0 },
    ombres: { value: new THREE.Vector3(1, 1, 1) },
    lumieres: { value: new THREE.Vector3(1, 1, 1) },
    vignette: { value: 0 },
    grain: { value: 0 },
    image: { value: 0 },
    aspect: { value: 9 / 16 },
  },
  vertexShader: EN_PLEIN,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float expo, contraste, sat, chaud, vignette, grain, image, aspect;
    uniform vec3 ombres, lumieres;
    varying vec2 vUv;
    float hasard(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * 0.1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    void main() {
      vec4 px = texture2D(tDiffuse, vUv);
      vec3 c = max(px.rgb, 0.0) * expo;
      c *= vec3(1.0 + 0.12 * chaud, 1.0, 1.0 - 0.12 * chaud);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = max(mix(vec3(l), c, sat), 0.0);
      c = 0.18 * pow(c / 0.18, vec3(contraste));
      l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c *= mix(ombres, lumieres, smoothstep(0.02, 0.55, l));
      vec2 d = (vUv - vec2(0.5, 0.52)) * vec2(1.0, 1.0 / max(aspect, 0.001)) * vec2(1.0, aspect * 1.25);
      c *= 1.0 - vignette * smoothstep(0.34, 0.86, length(d));
      float n = hasard(vUv * vec2(1080.0, 1920.0) + vec2(image * 17.0, image * 29.0)) - 0.5;
      c *= 1.0 + n * grain * 2.0;
      gl_FragColor = vec4(c, px.a);
    }
  `,
};

/**
 * Chaîne d'effets du mode cinéma, à placer DANS le canvas. Ordre (lumière linéaire) : occlusion ambiante → réparation des pixels invalides → personnages flous (rares) → bloom →
 * profondeur de champ → étalonnage ; le moteur applique ensuite le tone mapping et la conversion sRVB.
 */
export const PostCinema: React.FC<{ r?: ReglageCine; base?: ReglageCine; cam: Cam; frame: number; /** passes en plus, tout à la fin (le mode BD des combats) */ apres?: readonly unknown[] }> = ({ r, base, cam, frame, apres }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  const p = useMemo(() => {
    const t = gl.getDrawingBufferSize(new THREE.Vector2());
    const ao = new (AOCine as unknown as new (...a: unknown[]) => AOCine)(scene, camera, Math.round(t.x * DEMI_AO), Math.round(t.y * DEMI_AO), undefined, { radius: DEFAUT.rayonAO, distanceExponent: 1, thickness: 1.2, scale: 1.15, samples: 12, screenSpaceRadius: false }, { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 8 });
    const bloom = new UnrealBloomPass(t.clone(), DEFAUT.bloom, 0.6, DEFAUT.seuil);
    const flou = new FlouCine(scene, camera, { focus: 6, aperture: DEFAUT.ouverture, maxblur: DEFAUT.flou });
    const reparation = new ShaderPass(ReparationShader);
    (reparation.uniforms.pas.value as THREE.Vector2).set(1 / Math.max(1, t.x), 1 / Math.max(1, t.y));
    const corps = new FlousCorps();
    corps.enabled = false;
    const etalonnage = new ShaderPass(EtalonnageShader);
    (gl as unknown as { setEffects: (e: unknown[]) => void }).setEffects([ao, reparation, corps, bloom, flou, etalonnage, ...(apres ?? [])]);
    return { ao, reparation, corps, bloom, flou, etalonnage };
  }, [gl, scene, camera]);

  useEffect(
    () => () => {
      (gl as unknown as { setEffects: (e: unknown[]) => void }).setEffects([]);
      p.ao.dispose();
      p.reparation.dispose();
      p.corps.dispose();
      p.bloom.dispose();
      p.flou.dispose();
      p.etalonnage.dispose();
    },
    [gl, p],
  );

  // réglages de l'image courante : appliqués avant que le moteur ne dessine l'image
  useLayoutEffect(() => {
    const v = { ...DEFAUT, ...(base ?? {}), ...(r ?? {}) };
    const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
    p.ao.enabled = v.ao > 0.001;
    p.ao.blendIntensity = v.ao;
    p.ao.updateGtaoMaterial({ radius: v.rayonAO });
    p.bloom.enabled = v.bloom > 0.001;
    p.bloom.strength = v.bloom;
    p.bloom.threshold = v.seuil;
    p.flou.enabled = v.flou > 0.00001;
    const u = p.flou.uniforms as Record<string, { value: number }>;
    u.focus.value = r?.focus ?? base?.focus ?? dist;
    u.aperture.value = v.ouverture;
    u.maxblur.value = v.flou;
    const e = p.etalonnage.uniforms as Record<string, { value: unknown }>;
    e.expo.value = v.expo;
    e.contraste.value = v.contraste;
    e.sat.value = v.sat;
    e.chaud.value = v.chaud;
    (e.ombres.value as THREE.Vector3).set(...v.ombres);
    (e.lumieres.value as THREE.Vector3).set(...v.lumieres);
    e.vignette.value = v.vignette;
    e.grain.value = v.grain;
    e.image.value = frame % 240;
    const t = gl.getDrawingBufferSize(new THREE.Vector2());
    e.aspect.value = t.x / Math.max(1, t.y);
    p.corps.regler(r?.flous ?? [], camera, t.x / Math.max(1, t.y));
  });
  return null;
};

// ------------------------------------------------------------------ Lumières
/**
 * Lumière principale (soleil, grande fenêtre, plafonnier lointain) : rayons parallèles avec ombres portées douces.
 * `zone` = demi-largeur (u) de la région qui reçoit des ombres autour de `cible` : la garder serrée sur le décor
 * visible (ombres nettes). Tout ce qui projette une ombre doit se trouver entre la lumière et `portee`.
 */
export const SoleilCine: React.FC<{ pos: V3; cible?: V3; couleur?: string; i?: number; zone?: number; portee?: number; carte?: number; ombre?: number; rayon?: number; sansOmbre?: boolean }> = ({ pos, cible = [0, 0, 0], couleur = "#FFF4E0", i = 2.6, zone = 16, portee = 90, carte = 2048, ombre = 0.82, rayon = 2.2, sansOmbre }) => {
  const l = useMemo(() => new THREE.DirectionalLight(), []);
  useLayoutEffect(() => {
    l.position.set(...pos);
    l.target.position.set(...cible);
    l.target.updateMatrixWorld();
    l.color.set(couleur);
    l.intensity = i;
    l.castShadow = !sansOmbre;
    const c = l.shadow.camera;
    c.left = -zone;
    c.right = zone;
    c.top = zone;
    c.bottom = -zone;
    c.near = 0.5;
    c.far = portee;
    c.updateProjectionMatrix();
    if (l.shadow.mapSize.x !== carte) {
      l.shadow.mapSize.set(carte, carte);
      l.shadow.map?.dispose();
      l.shadow.map = null;
    }
    l.shadow.bias = -0.0002;
    l.shadow.normalBias = 0.05;
    l.shadow.radius = rayon;
    l.shadow.intensity = ombre;
  });
  useEffect(() => () => l.dispose(), [l]);
  return (
    <>
      <primitive object={l} />
      <primitive object={l.target} />
    </>
  );
};

/** Lumière d'ambiance : ciel (dessus) / sol (dessous). Débouche les ombres sans les supprimer. */
export const AmbianceCine: React.FC<{ ciel?: string; sol?: string; i?: number }> = ({ ciel = "#DCE9FF", sol = "#6B5A48", i = 0.75 }) => <hemisphereLight args={[ciel, sol, i]} />;

const environnements = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
/** Environnement de studio procédural (aucun fichier) : reflets doux sur les matériaux lisses ou métalliques. */
export const EnvCine: React.FC<{ i?: number }> = ({ i = 0.28 }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    let env = environnements.get(gl);
    if (!env) {
      const pmrem = new THREE.PMREMGenerator(gl);
      const salle = new RoomEnvironment();
      env = pmrem.fromScene(salle, 0.04).texture;
      salle.dispose();
      pmrem.dispose();
      environnements.set(gl, env);
    }
    scene.environment = env;
    scene.environmentIntensity = i;
    return () => {
      scene.environment = null;
    };
  }, [gl, scene, i]);
  return null;
};
