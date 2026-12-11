/**
 * « Dans ce cinéma, l'écran garde un spectateur » (projection) — le monde, en mode cinéma.
 * Seul le décor du lieu courant est dessiné (`e.lieu` : 0 salle + film derrière l'écran, 1 cabine, 2 entrée, 3 couloir), avec SES lumières :
 * - salle : la lumière vient de l'ÉCRAN (lampe ponctuelle teintée par le film, devant l'ouverture), du PROJECTEUR (projecteur conique qui suit
 *   la cible du faisceau, avec ombres) et des appliques en éventail (qui s'éteignent pendant la séance) ; le film a sa propre lumière principale
 *   à ombres (soleil du western, lune du film de fusées, nuit du quai), arrêtée par le plafond et le cadre de scène ;
 * - cabine : ampoule du plafond, lampe de bureau, fuite du carter du projecteur ; entrée : lune froide, marquise et lustre ; couloir : réglettes des affiches.
 * Le faisceau (pyramide vers l'écran, cône qui « choisit ») est un volume additif sans écriture de profondeur (retiré des passes AO/flou),
 * avec des poussières émissives. Un spectateur choisi s'illumine puis se défait en particules qui volent vers l'écran ; il se recompose dans le film.
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { C_ECRAN, ECRAN, E, P_PROJ, Z_ECRAN, acteurs, appliques, faisceau, film, generique, periode, type Act, type DonneesP, type Film } from "./histoire";
import { accessoires, decor, decorFilm } from "./monde";
import { Dessin, liste, pq, repereEcran, type Bt, type Liste } from "./objets";
import { figure } from "./persos";
import { alea, borne, centreTete, fen, k01, lisse, type V3 } from "./poses";
import { meler, texAccroche, texCoins, texFaisceau, texHalo, texOnde, texVis, texVoile } from "./toile";

/** État d'un plan de ce monde : `lieu` 0..3 ; `texte` = apparition (0..1) du texte d'accroche collé à la caméra. */
export type EtatP = EtatConte & { lieu: number; texte?: number };

// ================================================================== Lumière du film projeté
const LUM_FILM: Record<Film, { ecran: string; i: number; key: V3; cle: string; ki: number; amb: [string, string, number] }> = {
  western: { ecran: "#FFD9A6", i: 1, key: [14, 30, -2], cle: "#FFE2B4", ki: 3.2, amb: ["#F4DCB8", "#8A6A4A", 0.55] },
  fusee: { ecran: "#C8D8FF", i: 0.8, key: [-16, 26, -4], cle: "#DCE6FF", ki: 2.2, amb: ["#B8C4DC", "#4A4A50", 0.45] },
  quai: { ecran: "#FFE0B8", i: 0.7, key: [-12, 22, 2], cle: "#C8D0E8", ki: 1.8, amb: ["#8A94B0", "#3A3430", 1.2] },
  generique: { ecran: "#FFF4E0", i: 0.25, key: [0, 30, 0], cle: "#FFFFFF", ki: 0, amb: ["#202020", "#101010", 0.1] },
};

/** Projecteur conique du faisceau : suit la cible, ombres portées (le spectateur choisi détaché du noir). */
const SpotProjo: React.FC<{ cible: V3; i: number; angle: number }> = ({ cible, i, angle }) => {
  const l = useMemo(() => {
    const s = new THREE.SpotLight();
    s.castShadow = true;
    s.shadow.mapSize.set(1024, 1024);
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.04;
    s.shadow.camera.near = 0.5;
    s.shadow.camera.far = 40;
    s.penumbra = 0.55;
    s.decay = 2;
    s.distance = 40;
    return s;
  }, []);
  useLayoutEffect(() => {
    l.position.set(P_PROJ[0], P_PROJ[1], P_PROJ[2] - 0.35);
    l.target.position.set(...cible);
    l.target.updateMatrixWorld();
    l.color.set("#FFF1D8");
    l.intensity = i;
    l.angle = angle;
  });
  useEffect(() => () => l.dispose(), [l]);
  return (
    <>
      <primitive object={l} />
      <primitive object={l.target} />
    </>
  );
};

/** La lumière renvoyée par l'image : large cône depuis l'écran vers la salle. */
const LumiereEcran: React.FC<{ couleur: string; i: number }> = ({ couleur, i }) => {
  const l = useMemo(() => {
    const s = new THREE.SpotLight();
    s.angle = 1.15;
    s.penumbra = 0.9;
    s.decay = 2;
    s.distance = 40;
    return s;
  }, []);
  useLayoutEffect(() => {
    l.position.set(0, 4.6, Z_ECRAN + 0.6);
    l.target.position.set(0, 1.2, 6);
    l.target.updateMatrixWorld();
    l.color.set(couleur);
    l.intensity = i;
  });
  useEffect(() => () => l.dispose(), [l]);
  return (
    <>
      <primitive object={l} />
      <primitive object={l.target} />
    </>
  );
};

const Lumieres: React.FC<{ lieu: number; d: DonneesP; T: number }> = ({ lieu, d, T }) => {
  switch (lieu) {
    case 0: {
      const fm = film(d, T);
      const L = LUM_FILM[fm];
      const fx = faisceau(d, T);
      const g = generique(d, T);
      const a = appliques(d, T);
      const ecran = fx.ecran * fx.flicker * (1 - 0.7 * g);
      // lumière principale du film : très loin dans sa direction, pour que le plafond de la salle et le cadre de scène l'arrêtent
      const cible: V3 = [0, 0.7, -22];
      const dir = [L.key[0], L.key[1], L.key[2]];
      const n = Math.hypot(dir[0], dir[1], dir[2]);
      const pos: V3 = [cible[0] + (dir[0] / n) * 55, cible[1] + (dir[1] / n) * 55, cible[2] + (dir[2] / n) * 55];
      const Lc = Math.hypot(fx.cible[0] - P_PROJ[0], fx.cible[1] - P_PROJ[1], fx.cible[2] - P_PROJ[2]);
      return (
        <>
          <AmbianceCine ciel="#3A2A44" sol="#1A0A10" i={0.1 + 0.25 * a} />
          <EnvCine i={0.12} />
          {L.ki > 0 && <SoleilCine pos={pos} cible={cible} couleur={L.cle} i={L.ki * fx.flicker * (1 - g)} zone={26} portee={110} rayon={2.6} />}
          <hemisphereLight args={[L.amb[0], L.amb[1], L.amb[2] * (1 - g) * 0.4]} position={[0, 10, -20]} />
          {/* l'image projetée éclaire la salle (de face) — un cône tourné vers les rangs : il n'éclaire pas le film derrière l'écran */}
          <LumiereEcran couleur={L.ecran} i={75 * L.i * ecran} />
          <pointLight position={[0, 6.5, -21]} color={L.cle} intensity={70 * (1 - g) * (fm === "quai" ? 0.3 : 1)} distance={24} decay={2} />
          {fm === "quai" && <pointLight position={[-3.4, 5.4, -17]} color="#FFD9A0" intensity={45} distance={14} decay={2} />}
          {fm === "quai" && <pointLight position={[-1.5, 4.2, -12.9]} color="#FFE6C0" intensity={10 * (1 - g)} distance={6} decay={2} />}
          {fm === "quai" && <pointLight position={[5.2, 3.0, -21]} color="#FFC890" intensity={18} distance={10} decay={2} />}
          {/* appliques */}
          {[-1, 1].map((s) =>
            [-4, 4.2].map((z) => <pointLight key={`${s}${z}`} position={[s * 7.4, 5.6, z]} color="#FFC882" intensity={26 * a} distance={16} decay={2} />),
          )}
          {/* le faisceau qui choisit */}
          {fx.rond > 0.02 && <SpotProjo cible={fx.cible} i={420 * fx.rond * fx.flicker} angle={Math.min(0.5, Math.atan((fx.rayon * 1.15) / Lc))} />}
          <pointLight position={[0, 9.8, 9]} color="#FFE8C8" intensity={6 + 10 * fx.ecran} distance={8} decay={2} />
        </>
      );
    }
    case 1: {
      const e = E(d);
      const fl = 0.85 + 0.15 * Math.sin(T * 51) * Math.sin(T * 17.3);
      const ap = periode(d, T);
      void ap;
      void e;
      return (
        <>
          <AmbianceCine ciel="#8A7A6A" sol="#2A1E16" i={0.32} />
          <EnvCine i={0.18} />
          {/* l'ampoule nue du plafond (lumière principale à ombres) */}
          <SoleilCine pos={[1.2, 30, 2.6]} cible={[-0.4, 0, 0.4]} couleur="#FFD9A0" i={0.75} zone={8} portee={60} rayon={2.4} />
          <pointLight position={[-3.05, 1.4, 1.6]} color="#FFE0A0" intensity={1.4} distance={4} decay={2} />
          <pointLight position={[-1.2, 3.4, 0.9]} color="#FFD9A0" intensity={2.2} distance={6} decay={2} />
          <pointLight position={[0.6, 1.6, -1.0]} color="#FFF0D8" intensity={2.2 * fl} distance={4} decay={2} />
          <pointLight position={[0, 1.95, -3.6]} color="#FFF4E0" intensity={8 * fl} distance={4} decay={2} />
          <pointLight position={[2.55, 2.6, 6.0]} color="#FFC880" intensity={6} distance={9} decay={2} />
          <pointLight position={[0.8, 3.7, 1.8]} color="#FFD9A0" intensity={3.5} distance={8} decay={2} />
        </>
      );
    }
    case 2:
      return (
        <>
          <AmbianceCine ciel="#43507A" sol="#20141A" i={0.42} />
          <EnvCine i={0.2} />
          <SoleilCine pos={[-14, 24, 22]} cible={[0, 0, 0]} couleur="#AFC0FF" i={0.65} zone={16} portee={80} />
          <pointLight position={[0, 3.3, 2.2]} color="#FFD29A" intensity={46} distance={14} decay={2} />
          <pointLight position={[6.8, 5.0, 4.2]} color="#FFD8A0" intensity={26} distance={14} decay={2} />
          <pointLight position={[0, 5.0, -5.5]} color="#FFD29A" intensity={40} distance={16} decay={2} />
          <pointLight position={[-5.4, 2.6, -3.4]} color="#FFC880" intensity={10} distance={8} decay={2} />
          <pointLight position={[0, 3.3, -10.6]} color="#FFC880" intensity={12} distance={8} decay={2} />
        </>
      );
    default:
      return (
        <>
          <AmbianceCine ciel="#6A4A5A" sol="#2A0A12" i={0.32} />
          <EnvCine i={0.18} />
          <SoleilCine pos={[1.5, 30, 1]} cible={[0, 0, -5]} couleur="#FFD9A0" i={0.55} zone={14} portee={60} />
          {[0, -3.8, -7.6, -11.4].map((z) => (
            <pointLight key={z} position={[-1.3, 4.1, z]} color="#FFE2B0" intensity={9} distance={6} decay={2} />
          ))}
          {[1.9, -5.7, -13.3].map((z) => (
            <pointLight key={z} position={[1.9, 3.3, z]} color="#FFC882" intensity={7} distance={7} decay={2} />
          ))}
        </>
      );
  }
};

// ================================================================== Le faisceau (volumes additifs)
const matFaisceau = (o: number) => {
  const m = new THREE.MeshBasicMaterial({ map: texFaisceau(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  m.color.setScalar(o);
  return m;
};
/** Pyramide de projection : du hublot aux 4 coins de l'écran. */
function geoPyramide(apex: V3, coins: V3[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i < 4; i++) {
    const a = coins[i];
    const b = coins[(i + 1) % 4];
    pos.push(...apex, ...a, ...b);
    uv.push(0.5, 1, 0, 0, 1, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
const CONE = (() => {
  const g = new THREE.ConeGeometry(1, 1, 40, 1, true);
  g.translate(0, -0.5, 0); // pointe en 0, base en y = −1
  return g;
})();
const Y = new THREE.Vector3(0, -1, 0);
/** Volume de lumière : pyramide (vers l'écran) ou cône (sur la cible). */
const Volume: React.FC<{ apex: V3; cible?: V3; rayon?: number; coins?: V3[]; o: number }> = ({ apex, cible, rayon = 1, coins, o }) => {
  const q = Math.round(o * 40) / 40;
  const mat = useMemo(() => matFaisceau(q), [q]);
  const geo = useMemo(() => (coins ? geoPyramide(apex, coins) : CONE), [coins, apex]);
  useEffect(() => () => void mat.dispose(), [mat]);
  if (q <= 0) return null;
  if (coins) return <mesh geometry={geo} material={mat} renderOrder={20} frustumCulled={false} />;
  const c = cible ?? C_ECRAN;
  const v = new THREE.Vector3(c[0] - apex[0], c[1] - apex[1], c[2] - apex[2]);
  const Lg = v.length() * 1.04;
  const quat = new THREE.Quaternion().setFromUnitVectors(Y, v.normalize());
  return <mesh geometry={CONE} material={mat} position={apex} quaternion={quat} scale={[rayon * 1.04, Lg, rayon * 1.04]} renderOrder={21} frustumCulled={false} />;
};
const COINS_ECRAN: V3[] = [
  [ECRAN.x0, ECRAN.y0, Z_ECRAN],
  [ECRAN.x1, ECRAN.y0, Z_ECRAN],
  [ECRAN.x1, ECRAN.y1, Z_ECRAN],
  [ECRAN.x0, ECRAN.y1, Z_ECRAN],
];
const APEX: V3 = [P_PROJ[0], P_PROJ[1], P_PROJ[2] - 0.05];
// cabine : le faisceau sort de l'objectif par le hublot (vers −z, en descendant)
const APEX_CAB: V3 = [0, 1.95, -2.92];
const COINS_CAB: V3[] = [
  [-3.2, -1.6, -14],
  [3.2, -1.6, -14],
  [3.2, 2.2, -14],
  [-3.2, 2.2, -14],
];

/** Poussières dans le faisceau (petites boîtes émissives qui dérivent lentement). */
function poussieres(L: Liste, T: number, apex: V3, cibles: Array<{ c: V3; r: number; o: number }>): void {
  for (let i = 0; i < 90; i++) {
    const cb = cibles[i % cibles.length];
    if (cb.o < 0.05) continue;
    const s = 0.06 + 0.9 * alea(i * 3 + 1);
    const ax = alea(i * 5 + 2) * 2 - 1;
    const ay = alea(i * 7 + 3) * 2 - 1;
    const dx = Math.sin(T * (0.3 + alea(i) * 0.4) + i) * 0.25;
    const dy = Math.sin(T * (0.25 + alea(i + 9) * 0.3) + i * 1.7) * 0.2 - ((T * 0.05 + alea(i + 4)) % 1) * 0.3;
    const p: V3 = [apex[0] + (cb.c[0] - apex[0]) * s + ax * cb.r * s * 0.8 + dx, apex[1] + (cb.c[1] - apex[1]) * s + ay * cb.r * s * 0.8 + dy, apex[2] + (cb.c[2] - apex[2]) * s];
    const sc = 0.02 + 0.025 * alea(i + 30);
    L.b.push({ m: new THREE.Matrix4().makeScale(sc, sc, sc).setPosition(p[0], p[1], p[2]), c: "#FFF0D0", k: "lum", lum: (0.6 + 1.6 * alea(i + 50)) * cb.o * (0.6 + 0.4 * Math.sin(T * 3 + i)) });
  }
}

// ================================================================== Se défaire / se recomposer
const OR_CLAIR = "#FFE6B0";
/** Point d'arrivée (ou de départ) d'une particule sur l'écran. */
const surEcran = (i: number): V3 => [mel(-5, 5, alea(i * 3 + 7)), mel(2.4, 6.8, alea(i * 5 + 11)), Z_ECRAN - 0.1];
function mel(a: number, b: number, k: number) {
  return a + (b - a) * k;
}
function particule(L: Liste, a: V3, b: V3, u: number, i: number): void {
  const k = lisse(u);
  const arc = Math.sin(Math.PI * k) * (0.8 + 1.4 * alea(i + 3));
  const p: V3 = [mel(a[0], b[0], k), mel(a[1], b[1], k) + arc, mel(a[2], b[2], k)];
  const sc = 0.05 + 0.05 * alea(i + 17);
  L.b.push({ m: new THREE.Matrix4().makeScale(sc, sc, sc).setPosition(p[0], p[1], p[2]), c: OR_CLAIR, k: "lum", lum: 2.4 });
}
/** Dessine un acteur avec ses effets : lueur du faisceau, désagrégation vers l'écran, apparition dans le film. */
function acteurEffets(L: Liste, a: Act, T: number): void {
  const dis = a.dissous ?? 0;
  const app = a.apparition;
  const lu = borne(a.lueur ?? 0);
  if (dis <= 0 && (app === undefined || app >= 1) && lu < 0.02) {
    figure(L, a, T);
    return;
  }
  const tmp = liste();
  figure(tmp, a, T);
  const v = new THREE.Vector3();
  const traiter = (src: Bt[], dst: Bt[], base: number) => {
    src.forEach((b, j) => {
      const i = base + j;
      v.setFromMatrixPosition(b.m);
      const p: V3 = [v.x, v.y, v.z];
      const s = alea(i * 1.7 + 5) * 0.65;
      if (dis > 0) {
        const u = borne((dis - s) / 0.35);
        if (u >= 1) return;
        if (u > 0) {
          particule(L, p, surEcran(i), u, i);
          return;
        }
      }
      if (app !== undefined && app < 1) {
        const u = borne((app - s) / 0.35);
        if (u <= 0) return;
        if (u < 1) {
          particule(L, surEcran(i), p, u, i);
          return;
        }
      }
      // lueur : la silhouette se dore (simple éclairage du faisceau), puis rayonne quand elle se défait / se recompose
      const g = Math.max(Math.min(lu, 0.45), dis > 0 ? 0.7 : 0, app !== undefined ? 1 - app : 0);
      if (g < 0.02 || b.k === "lum") dst.push(b);
      else if (g > 0.62) dst.push({ m: b.m, c: meler(b.c, OR_CLAIR, 0.3 + 0.3 * g), k: "lum", lum: 0.35 + 0.55 * g });
      else dst.push({ ...b, c: meler(b.c, OR_CLAIR, g * 0.6) });
    });
  };
  traiter(tmp.b, L.b, 0);
  traiter(tmp.c, L.c, 5000);
  const visage = dis < 0.3 && (app === undefined || app > 0.8);
  if (visage) for (const q of tmp.p) L.p.push(q);
}

// ================================================================== Le monde
export const MondeProjection: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesP;
  const T = frame / 30;
  const lieu = (e as EtatP).lieu ?? 0;
  const fixe = decor(lieu);
  const fm = lieu === 0 ? film(d, T) : "generique";
  const filmL = decorFilm(fm);
  const camPos = e.cam.pos as V3;
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T, lieu)) acteurEffets(L, a, T);
    const A = accessoires(d, T, lieu, camPos);
    for (const b of A.b) L.b.push(b);
    for (const p of A.p) L.p.push(p);
    for (const c of A.c) L.c.push(c);
    const ev = E(d);
    if (lieu === 0) {
      const fx = faisceau(d, T);
      const g = generique(d, T);
      poussieres(L, T, APEX, [
        { c: C_ECRAN, r: 5.5, o: fx.ecran },
        { c: fx.cible, r: fx.rayon, o: fx.rond },
      ]);
      // halo de l'objectif du projecteur (face caméra)
      const ry = Math.atan2(camPos[0] - APEX[0], camPos[2] - APEX[2]);
      pq(L, [APEX[0], APEX[1], APEX[2] - 0.1], [1.6, 1.6], texHalo(), { r: [0, ry, 0], brut: 1.6, additif: true });
      // l'image projetée : voile de pellicule (rayures, poussières) et coins sombres
      const vo = Math.round(fx.ecran * (1 - g) * 0.35 * 20) / 20;
      if (vo > 0) pq(L, [0, (ECRAN.y0 + ECRAN.y1) / 2, Z_ECRAN - 0.04], [ECRAN.x1 - ECRAN.x0, ECRAN.y1 - ECRAN.y0], texVoile(Math.floor(frame / 2)), { brut: vo, additif: true });
      pq(L, [0, (ECRAN.y0 + ECRAN.y1) / 2, Z_ECRAN - 0.06], [ECRAN.x1 - ECRAN.x0, ECRAN.y1 - ECRAN.y0], texCoins(), { brut: 1.0, alpha: true });
      // S8 : l'onde de lumière autour des deux paumes ; S9 : le sous-titre « VIS. » sur l'image
      if (periode(d, T) === "retour") {
        const u = T - ev.paume;
        if (u > 0 && u < 1.8) {
          const n = acteurs(d, T, 0).find((x) => x.id === "narrateur");
          const ct = n ? centreTete(n.p, n.ry, n.pose, n.ech ?? 1) : ([0.15, 3.0, -11.2] as V3);
          for (const k of [0, 0.7]) {
            const w = u - k;
            if (w <= 0) continue;
            const s = 0.4 + w * 2.2;
            const o = Math.round(borne(1 - w / 1.1) * 0.55 * 20) / 20;
            if (o > 0) pq(L, [0.15, ct[1] - 0.55, Z_ECRAN + 0.03], [s, s], texOnde(), { brut: o, additif: true });
          }
        }
        const kv = fen(T, ev.vis - 0.05, ev.vis + 0.05, ev.finVis + 0.55, ev.finVis + 0.85);
        if (kv > 0.01) pq(L, [1.65, 2.55, Z_ECRAN + 0.04], [1.6, 0.62], texVis(), { brut: 1.0, alpha: true, opac: Math.round(kv * 10) / 10 });
      }
    }
    return L;
  }, [d, T, lieu, camPos, frame]);
  const fx = lieu === 0 ? faisceau(d, T) : null;
  const g = lieu === 0 ? generique(d, T) : 0;
  const k = (e as EtatP).texte ?? 0;
  const accroche = useMemo(() => {
    const L: Liste = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.2 + 0.02 * (1 - k), 0.86 * (0.9 + 0.1 * k), 1024 / 440), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  // cabine : intensité du faisceau qui sort par le hublot
  const cabO = lieu === 1 ? 0.9 : 0;
  return (
    <>
      <Lumieres lieu={lieu} d={d} T={T} />
      <Dessin key={`fixe${lieu}`} l={fixe} />
      {lieu === 0 && <Dessin key={`film${fm}`} l={filmL} />}
      <Dessin l={mobile} />
      {fx && <Volume apex={APEX} coins={COINS_ECRAN} o={0.16 * fx.ecran * fx.flicker * (1 - 0.6 * g)} />}
      {fx && <Volume apex={APEX} cible={fx.cible} rayon={fx.rayon} o={0.34 * fx.rond * fx.flicker} />}
      {lieu === 1 && <Volume apex={APEX_CAB} coins={COINS_CAB} o={0.2 * cabO} />}
      <Dessin l={accroche} />
    </>
  );
};

export const cielProjection = (e?: EtatConte) => e?.ciel ?? "#07040A";
void k01;
