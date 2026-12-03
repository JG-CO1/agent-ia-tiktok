/**
 * « Reggae » — objets : le chien (blocs, silhouette noire possible), l'enceinte du porche, guitare et basse, aspirateur et tuyau, laisse,
 * téléphone (écran dessiné), la FOULE NOIRE sans visage (instances, contour lumineux), la pluie, les confettis, les lasers, les notes et
 * anneaux d'ondes sur le temps (75 BPM), les « tristesses » (petits nuages bleus), le voile de désaturation, le texte final collé à la caméra,
 * le mur de LED et les platines du DJ, et des nuages de particules.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { Bloc, geometrieBloc, teinter, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import type { Cam } from "../../maths";
import { Faisceau } from "../lib";
import type { EtatChien } from "./histoire";
import { type Sil, SILHOUETTES } from "./silhouettes";
import { JAUNE, ROUGE, VERT, texAnneau, texFinal, texNote, texTelephone, texTristesse } from "./toile";

const BAT = 0.8;
const PI2 = Math.PI * 2;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lis = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  return x * x * (3 - 2 * x);
};
const RASTA = [ROUGE, JAUNE, VERT];

// ------------------------------------------------------------------ Bloc avec contour optionnel (silhouettes à contre-jour)
export const Bk: React.FC<{ p?: V3; s: V3; c: string; t?: Teinte; r?: V3; rim?: string | null; brut?: boolean }> = ({ p, s, c, t, r, rim, brut }) => (
  <>
    <mesh position={p} scale={s} rotation={r} geometry={geometrieBloc()}>
      <meshBasicMaterial vertexColors={!brut} color={teinter(c, t)} />
    </mesh>
    {rim ? (
      <mesh position={p} scale={[s[0] * 1.2 + 0.07, s[1] * 1.2 + 0.07, s[2] * 1.2 + 0.07]} rotation={r} geometry={geometrieBloc()}>
        <meshBasicMaterial color={rim} side={THREE.BackSide} />
      </mesh>
    ) : null}
  </>
);

// ------------------------------------------------------------------ Le chien (petit chien brun roux à taches blanches, collier rouge)
const C_CORPS = "#B9651F";
const C_FONCE = "#8A4614";
const C_BLANC = "#F4EAD6";
export const Chien: React.FC<{ e: EtatChien; T: number; s?: number; t?: Teinte; rim?: string }> = ({ e, T, s = 0.8, t = [1, 1, 1], rim }) => {
  const k = 1 - 0.965 * e.sil;
  const tt: Teinte = [t[0] * k, t[1] * k, t[2] * k];
  const r = e.sil > 0.04 && rim ? rim : null;
  const ph = (PI2 * T) / BAT;
  const trot = e.mode === "trot";
  const fr = 12;
  const sw = trot ? Math.sin(T * fr) * 0.75 : 0;
  const saute = e.mode === "saute";
  const danse = e.mode === "danse";
  const assis = e.mode === "assis";
  const rebond = danse ? Math.abs(Math.sin(ph / 2)) * 0.2 : trot ? Math.abs(Math.sin(T * fr)) * 0.05 : saute ? 0.1 : 0;
  const wagA = (e.wag > 0.8 ? 0.85 : 0.35 + 0.5 * e.wag) * (e.wag < 0.05 ? 0 : 1);
  const wag = Math.sin((PI2 * T) / (e.wag > 0.8 ? 0.4 : 0.8)) * wagA;
  const leg = (x: number, z: number, a: number) => (
    <group position={[x, 0.7, z]} rotation={[a, 0, 0]}>
      <Bk p={[0, -0.3, 0]} s={[0.3, 0.6, 0.3]} c={C_CORPS} t={tt} rim={r} />
      <Bk p={[0, -0.62, 0.06]} s={[0.32, 0.16, 0.42]} c={C_BLANC} t={tt} rim={r} />
    </group>
  );
  const aF = saute ? -0.9 : danse ? 0.5 * Math.sin(ph) : sw;
  const aB = saute ? 0.8 : danse ? -0.3 * Math.sin(ph) : -sw;
  const tete = danse ? 0.22 * Math.sin(ph / 2) : 0;
  const lang = trot || danse || saute;
  const corps = (
    <>
      <Bk p={[0, 1.0, 0]} s={[0.95, 0.85, 1.7]} c={C_CORPS} t={tt} rim={r} />
      <Bk p={[0, 0.66, 0.05]} s={[0.78, 0.14, 1.2]} c={C_BLANC} t={tt} />
      <Bk p={[0, 0.98, 0.9]} s={[0.66, 0.66, 0.1]} c={C_BLANC} t={tt} />
      <Bk p={[0.49, 1.15, -0.2]} s={[0.04, 0.34, 0.5]} c={C_BLANC} t={tt} />
      <Bk p={[0, 1.46, -0.15]} s={[0.78, 0.1, 1.1]} c={C_FONCE} t={tt} />
      {/* cou, collier rouge à médaille */}
      <Bk p={[0, 1.32, 0.78]} s={[0.7, 0.6, 0.5]} c={C_CORPS} t={tt} rim={r} />
      <Bk p={[0, 1.3, 0.8]} s={[0.78, 0.17, 0.58]} c={ROUGE} t={tt} />
      <Bk p={[0, 1.14, 1.1]} s={[0.15, 0.15, 0.04]} c="#FFD21F" t={tt} brut={e.sil < 0.5} />
      {/* tête */}
      <group position={[0, 1.55, 1.0]} rotation={[0, tete, 0]}>
        <Bk p={[0, 0, 0.1]} s={[0.8, 0.72, 0.72]} c={C_CORPS} t={tt} rim={r} />
        <Bk p={[0, -0.13, 0.6]} s={[0.44, 0.34, 0.4]} c={C_BLANC} t={tt} rim={r} />
        <Bk p={[0, 0.0, 0.82]} s={[0.22, 0.15, 0.08]} c="#14100C" t={tt} />
        <Bk p={[0, 0.2, 0.47]} s={[0.15, 0.34, 0.04]} c={C_BLANC} t={tt} />
        {[-1, 1].map((c) => (
          <group key={c}>
            <Bk p={[c * 0.22, 0.1, 0.47]} s={[0.15, 0.17, 0.05]} c="#14100C" t={tt} />
            <Bk p={[c * 0.2, 0.15, 0.5]} s={[0.05, 0.05, 0.03]} c="#FFFFFF" t={tt} brut />
            <Bk p={[c * 0.47, 0.0, 0.0]} s={[0.14, 0.62, 0.32]} c={C_FONCE} t={tt} r={[0, 0, -c * 0.22]} rim={r} />
          </group>
        ))}
        {lang && <Bk p={[0.04, -0.37, 0.68]} s={[0.15, 0.05, 0.22]} c="#FF7A90" t={tt} />}
        {e.casque && (
          <>
            <Bk p={[0, 0.4, 0.1]} s={[0.92, 0.1, 0.2]} c="#14100C" t={tt} />
            {[-1, 1].map((c) => (
              <group key={c}>
                <Bk p={[c * 0.48, 0.12, 0.1]} s={[0.1, 0.62, 0.2]} c="#14100C" t={tt} />
                <Bk p={[c * 0.56, -0.12, 0.1]} s={[0.22, 0.44, 0.46]} c={c > 0 ? ROUGE : VERT} t={tt} />
              </group>
            ))}
            <Bk p={[0, 0.48, 0.1]} s={[0.4, 0.08, 0.22]} c={JAUNE} t={tt} />
          </>
        )}
      </group>
    </>
  );
  return (
    <group position={e.p} rotation={[0, e.ry, 0]} scale={s}>
      <group position={[0, rebond, 0]}>
        {assis ? (
          <>
            <group position={[0, 0.55, -0.7]} rotation={[-0.55, 0, 0]}>
              <group position={[0, -0.55, 0.7]}>{corps}</group>
            </group>
            {[-1, 1].map((c) => (
              <Bk key={c} p={[c * 0.5, 0.2, -0.55]} s={[0.3, 0.4, 0.9]} c={C_CORPS} t={tt} rim={r} />
            ))}
            {leg(0.33, 0.55, 0.1)}
            {leg(-0.33, 0.55, 0.1)}
          </>
        ) : (
          <>
            {corps}
            {leg(0.33, 0.62, aF)}
            {leg(-0.33, 0.62, -aF)}
            {leg(0.33, -0.62, aB)}
            {leg(-0.33, -0.62, -aB)}
          </>
        )}
        {/* queue : lacet qui balaye au rythme, relevée */}
        <group position={[0, assis ? 0.55 : 1.3, -0.82]} rotation={[0, wag, 0]}>
          <group rotation={[0.9, 0, 0]}>
            <Bk p={[0, 0, -0.42]} s={[0.17, 0.17, 0.86]} c={C_CORPS} t={tt} rim={r} />
            <Bk p={[0, 0, -0.95]} s={[0.2, 0.2, 0.3]} c={C_BLANC} t={tt} rim={r} />
          </group>
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Particules et utilitaires
type Fn = (i: number, T: number, out: V3) => boolean;
export const Nuage: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean }> = ({ n, T, taille, couleur, opacite, additif = true, fn, fog = false }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const out: V3 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      if (fn(i, T, out)) att.setXYZ(i, out[0], out[1], out[2]);
      else att.setXYZ(i, 0, -5000, 0);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={7}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={fog} />
    </points>
  );
};
export const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; couleur?: string; taille?: number }> = ({ T, centre, demi, n = 120, opacite = 0.45, couleur = "#FFF1D2", taille = 0.07 }) => (
  <Nuage
    n={n}
    T={T}
    taille={taille}
    couleur={couleur}
    opacite={opacite}
    fn={(i, t, o) => {
      const h = 2 * demi[1];
      const y = (((alea(i * 3 + 1) * h - t * (0.07 + alea(i) * 0.09)) % h) + h) % h;
      o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.25 + i) * 0.3;
      o[1] = centre[1] - demi[1] + y;
      o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.2 + i * 1.3) * 0.3;
      return true;
    }}
  />
);
/** Tige (bloc étiré) entre deux points. */
export const Tige: React.FC<{ a: V3; b: V3; w?: number; c: string; t?: Teinte; brut?: boolean }> = ({ a, b, w = 0.06, c, t, brut }) => {
  const { q, L, m } = useMemo(() => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    return { q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()), L: Math.max(0.001, d.length()), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3 };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh position={m} quaternion={q} scale={[w, w, L]} geometry={geometrieBloc()}>
      <meshBasicMaterial vertexColors={!brut} color={teinter(c, t)} />
    </mesh>
  );
};
/** Câble qui pend entre deux points (tuyau, laisse) : `sag` = flèche au milieu. */
export const Cable: React.FC<{ a: V3; b: V3; sag: number; n?: number; w?: number; c: string; t?: Teinte }> = ({ a, b, sag, n = 8, w = 0.08, c, t }) => {
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]);
  }
  return (
    <>
      {pts.slice(1).map((p, i) => (
        <Tige key={i} a={pts[i]} b={p} w={w} c={c} t={t} />
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Enceinte du porche (origine = dessus de la caisse, face vers +z)
export const Enceinte: React.FC<{ T: number; on: number; t?: Teinte; ry?: number }> = ({ T, on, t, ry = 0 }) => {
  const pulse = on > 0.01 ? Math.pow(Math.abs(Math.sin((Math.PI * T) / BAT)), 3) : 0;
  return (
    <group rotation={[0, ry, 0]}>
      <Bloc p={[0, 1.5, 0]} s={[1.95, 3.0, 1.5]} c="#1D1D24" t={t} />
      <Bloc p={[0, 3.0, 0.76]} s={[1.95, 0.14, 0.05]} c={ROUGE} t={t} />
      <Bloc p={[0, 2.86, 0.76]} s={[1.95, 0.12, 0.05]} c={JAUNE} t={t} />
      <Bloc p={[0, 2.74, 0.76]} s={[1.95, 0.12, 0.05]} c={VERT} t={t} />
      <Bloc p={[0, 1.2, 0.77]} s={[1.5, 1.5, 0.08]} c="#0E0E12" t={t} />
      <Bloc p={[0, 1.2, 0.83]} s={[1.3 * (1 + 0.05 * pulse), 1.3 * (1 + 0.05 * pulse), 0.1]} c="#2A2A32" t={t} />
      <Bloc p={[0, 1.2, 0.9 + 0.04 * pulse]} s={[0.66, 0.66, 0.1]} c={on > 0.5 ? "#FF8A2A" : "#4A3A30"} t={t} brut={on > 0.5} />
      <Bloc p={[0, 2.25, 0.77]} s={[0.55, 0.55, 0.08]} c="#2A2A32" t={t} />
      <Bloc p={[0, 2.25, 0.82]} s={[0.26, 0.26, 0.08]} c={on > 0.5 ? "#FFD27A" : "#3A3A42"} t={t} brut={on > 0.5} />
      <Bloc p={[0.72, 2.62, 0.78]} s={[0.15, 0.15, 0.05]} c={on > 0.5 ? "#6CFF8A" : "#5A1410"} t={t} brut />
      {on > 0.5 && (
        <sprite position={[0.72, 2.62, 0.95]} scale={[1.2, 1.2, 1]} renderOrder={6}>
          <spriteMaterial map={halo()} color="#7CFF9A" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      )}
      <Bloc p={[0, 0.06, 0]} s={[2.1, 0.12, 1.6]} c="#101014" t={t} />
    </group>
  );
};

// ------------------------------------------------------------------ Guitare et basse (repère du torse : origine = hanche, +z devant)
export const Guitare: React.FC<{ basse?: boolean; t?: Teinte }> = ({ basse = false, t }) => {
  const corps = basse ? "#B01E1A" : "#F28A2B";
  const L = basse ? 2.5 : 2.0;
  return (
    <group>
      <Bloc p={[-0.05, 0.12, 0.38]} s={[0.98, 0.64, 0.2]} c={corps} t={t} />
      <Bloc p={[-0.05, 0.12, 0.49]} s={[0.78, 0.45, 0.03]} c={basse ? "#F4EEDD" : "#1B1B20"} t={t} />
      <Bloc p={[-0.18, 0.1, 0.52]} s={[0.5, 0.06, 0.03]} c="#C9CED6" t={t} />
      <group position={[0.55, 0.4, 0.5]} rotation={[0, -0.32, 0.3]}>
        <Bloc p={[L / 2, 0, 0]} s={[L, 0.15, 0.15]} c="#5A3A1E" t={t} />
        <Bloc p={[L / 2, 0.0, 0.09]} s={[L, 0.05, 0.03]} c="#D9D2BE" t={t} />
        <Bloc p={[L + 0.18, 0.02, 0]} s={[0.4, 0.22, 0.1]} c="#2A1A0E" t={t} />
      </group>
      <Bloc p={[0, 0.58, 0.04]} s={[0.12, 1.0, 0.04]} c="#1B1B20" t={t} r={[0, 0, -0.6]} />
    </group>
  );
};

// ------------------------------------------------------------------ Aspirateur : corps rouge à roulettes (au sol), buse au bout du tube
export const Aspirateur: React.FC<{ t?: Teinte; ry?: number }> = ({ t, ry = 0 }) => (
  <group rotation={[0, ry, 0]}>
    <Bloc p={[0, 0.56, 0]} s={[1.2, 0.82, 1.7]} c="#D3211A" t={t} />
    <Bloc p={[0, 1.04, -0.1]} s={[0.9, 0.2, 1.1]} c="#A81610" t={t} />
    <Bloc p={[0, 0.58, 0.86]} s={[1.22, 0.22, 0.05]} c="#C9CED6" t={t} />
    <Bloc p={[0, 1.3, -0.1]} s={[0.14, 0.28, 0.6]} c="#2A2A30" t={t} />
    <Bloc p={[0, 0.7, 0.92]} s={[0.34, 0.34, 0.2]} c="#1B1B20" t={t} />
    {[-1, 1].map((c) => (
      <Bloc key={c} p={[c * 0.68, 0.3, -0.5]} s={[0.16, 0.6, 0.6]} c="#14141A" t={t} />
    ))}
    <Bloc p={[0, 0.12, 0.7]} s={[0.3, 0.24, 0.3]} c="#14141A" t={t} />
    <Bloc p={[0.3, 0.78, 0.88]} s={[0.12, 0.12, 0.04]} c="#7CFF9A" t={t} brut />
  </group>
);
/** Tube chromé prolongeant la main et buse plate au bout (monde). */
export const TubeAspi: React.FC<{ o: V3; dir: V3; t?: Teinte }> = ({ o, dir, t }) => {
  const L = 2.5;
  const b: V3 = [o[0] + dir[0] * L, o[1] + dir[1] * L, o[2] + dir[2] * L];
  return (
    <>
      <Tige a={o} b={b} w={0.13} c="#C9CED6" t={t} />
      <group position={b}>
        <Bloc p={[0, -0.02, 0]} s={[1.0, 0.14, 0.36]} c="#1B1B20" t={t} />
        <Bloc p={[0, 0.0, 0.0]} s={[0.3, 0.3, 0.3]} c="#8A8F98" t={t} />
      </group>
    </>
  );
};

// ------------------------------------------------------------------ Téléphone (toujours face à la caméra : l'écran est lisible)
export const Telephone: React.FC<{ p: V3; cam: V3; etat: 0 | 1; s?: number; allume?: number }> = ({ p, cam, etat, s = 1.3, allume = 1 }) => {
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  return (
    <group position={p} rotation={[rx, ry, 0, "YXZ"]} scale={s}>
      <mesh>
        <boxGeometry args={[0.62, 1.1, 0.06]} />
        <meshBasicMaterial color="#0C0C10" />
      </mesh>
      <mesh position={[0, 0, 0.034]} renderOrder={3}>
        <planeGeometry args={[0.55, 0.98]} />
        <meshBasicMaterial map={texTelephone(etat)} toneMapped={false} color={new THREE.Color(allume, allume, allume)} />
      </mesh>
      <sprite position={[0, 0, 0.1]} scale={[2.2, 2.6, 1]} renderOrder={2}>
        <spriteMaterial map={halo()} color={etat ? "#FF4A3A" : "#7CFF9A"} transparent opacity={0.28 * allume} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

// ------------------------------------------------------------------ La foule noire : instances, contour de lumière
function geoSilhouette(v: 0 | 1 | 2): THREE.BufferGeometry {
  const b = new Batisseur(false);
  const c = "#08080E";
  b.boite([-0.23, 0.47, 0], [0.46, 0.95, 0.46], c);
  b.boite([0.23, 0.47, 0], [0.46, 0.95, 0.46], c);
  if (v === 2) {
    // figée : épaules tombantes, tête baissée, bras le long du corps
    b.boite([0, 1.42, 0.06], [0.92, 1.0, 0.46], c, [0.18, 0, 0]);
    b.boite([0, 2.22, 0.34], [0.8, 0.8, 0.8], c, [0.55, 0, 0]);
    b.boite([-0.7, 1.35, 0.1], [0.44, 1.15, 0.44], c);
    b.boite([0.7, 1.35, 0.1], [0.44, 1.15, 0.44], c);
  } else {
    b.boite([0, 1.45, 0], [0.92, 1.0, 0.46], c);
    b.boite([0, 2.4, 0], [0.8, 0.8, 0.8], c);
    if (v === 0) {
      b.boite([-0.82, 2.35, 0.05], [0.44, 1.25, 0.44], c, [0, 0, -0.38]);
      b.boite([0.82, 2.35, 0.05], [0.44, 1.25, 0.44], c, [0, 0, 0.38]);
    } else {
      b.boite([-0.95, 1.75, 0.15], [0.44, 1.15, 0.44], c, [0, 0, -0.62]);
      b.boite([0.95, 1.75, 0.15], [0.44, 1.15, 0.44], c, [0, 0, 0.62]);
    }
  }
  return b.construire();
}
const geoSil: Array<THREE.BufferGeometry | null> = [null, null, null];
const gSil = (v: 0 | 1 | 2) => (geoSil[v] ??= geoSilhouette(v));
const RIM_PAL = ["#8A3CFF", "#FF3CA8", "#2CE6FF", "#FF9A2C", "#EAF0FF"].map((h) => new THREE.Color(h));
const RIM_FROID = new THREE.Color("#5C7CFF");
const tmp = new THREE.Object3D();
const tmpC = new THREE.Color();

/** `T` = temps (déjà bloqué par le gel), `amp` = intensité de la danse, `degel` = instant où les silhouettes figées se remettent à bouger. */
export const FouleNoire: React.FC<{ T: number; amp: number; origine: V3; degel: number; liste?: Sil[]; rim?: number }> = ({ T, amp, origine, degel, liste = SILHOUETTES, rim = 1 }) => {
  const refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
  const hulls = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
  const N = liste.length;
  useLayoutEffect(() => {
    const cnt = [0, 0, 0];
    const ph0 = (Math.PI * T) / BAT;
    liste.forEach((s, i) => {
      let v: 0 | 1 | 2;
      let a = amp;
      let lean = 0;
      if (s.fig) {
        const d = Math.hypot(s.x + 23, s.z - 3);
        const t0 = degel + d * 0.035;
        const k = lis((T - t0) / 1.0);
        if (k <= 0) {
          v = 2;
          a = 0;
        } else {
          v = (Math.floor(T / BAT + 0.2 * s.v) % 2) as 0 | 1;
          a = amp * k;
        }
      } else {
        v = ((Math.floor(T / BAT + 0.25 * s.v) + s.v) % 2) as 0 | 1;
      }
      const g = s.g + s.v * 0.5;
      const bounce = a * 0.3 * Math.abs(Math.sin(ph0 + g));
      lean = a * 0.12 * Math.sin(ph0 + g);
      const yaw = s.ry + a * 0.28 * Math.sin(ph0 * 0.5 + g);
      tmp.position.set(origine[0] + s.x, origine[1] + bounce + (v === 2 ? 0 : 0), origine[2] + s.z);
      tmp.rotation.set(0, yaw, lean, "YXZ");
      tmp.scale.setScalar(s.e);
      tmp.updateMatrix();
      const j = cnt[v]++;
      refs[v].current!.setMatrixAt(j, tmp.matrix);
      tmp.scale.set(s.e * 1.16, s.e * 1.06, s.e * 1.16);
      tmp.updateMatrix();
      hulls[v].current!.setMatrixAt(j, tmp.matrix);
      const pulse = 0.5 + 0.5 * Math.pow(Math.abs(Math.sin(ph0 + g * 0.3)), 2);
      if (s.fig && v === 2) tmpC.copy(RIM_FROID).multiplyScalar(0.55);
      else tmpC.copy(RIM_PAL[(i * 7 + s.v) % RIM_PAL.length]).multiplyScalar(0.45 + 0.4 * pulse * (a > 0.3 ? 1 : 0.4));
      tmpC.multiplyScalar(rim);
      hulls[v].current!.setColorAt(j, tmpC);
    });
    for (let v = 0; v < 3; v++) {
      for (const m of [refs[v].current!, hulls[v].current!]) {
        m.count = cnt[v];
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
  });
  return (
    <>
      {([0, 1, 2] as const).map((v) => (
        <React.Fragment key={v}>
          <instancedMesh ref={refs[v]} args={[gSil(v), undefined as unknown as THREE.Material, N]} frustumCulled={false}>
            <meshBasicMaterial vertexColors />
          </instancedMesh>
          <instancedMesh ref={hulls[v]} args={[gSil(v), undefined as unknown as THREE.Material, N]} frustumCulled={false}>
            <meshBasicMaterial side={THREE.BackSide} />
          </instancedMesh>
        </React.Fragment>
      ))}
    </>
  );
};

/** Une silhouette noire « héros » (hors instances) : même forme, la tête peut se tourner vers la caméra (`tourne` : 0 → 1). */
export const SilhouetteHero: React.FC<{ p: V3; ry: number; T: number; tourne: number; rim?: string; echelle?: number }> = ({ p, ry, T, tourne, rim = "#FF3CA8", echelle = 1 }) => {
  const ph = (Math.PI * T) / BAT;
  const bounce = 0.2 * Math.abs(Math.sin(ph));
  const lacet = tourne * 1.2;
  return (
    <group position={[p[0], p[1] + bounce, p[2]]} rotation={[0, ry, 0.08 * Math.sin(ph)]} scale={echelle}>
      <Bk p={[-0.23, 0.47, 0]} s={[0.46, 0.95, 0.46]} c="#08080E" rim={rim} />
      <Bk p={[0.23, 0.47, 0]} s={[0.46, 0.95, 0.46]} c="#08080E" rim={rim} />
      <Bk p={[0, 1.45, 0]} s={[0.92, 1.0, 0.46]} c="#08080E" rim={rim} />
      <group position={[0, 2.0, 0]} rotation={[0, lacet, 0]}>
        <Bk p={[0, 0.4, 0]} s={[0.8, 0.8, 0.8]} c="#08080E" rim={rim} />
      </group>
      <Bk p={[-0.82, 2.35, 0.05]} s={[0.44, 1.25, 0.44]} c="#08080E" r={[0, 0, -0.38]} rim={rim} />
      <Bk p={[0.82, 2.35, 0.05]} s={[0.44, 1.25, 0.44]} c="#08080E" r={[0, 0, 0.38]} rim={rim} />
    </group>
  );
};

// ------------------------------------------------------------------ Pluie : traits qui tombent autour de la caméra
export const Pluie: React.FC<{ T: number; cam: V3; n?: number; o?: number }> = ({ T, cam, n = 900, o = 0.5 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const x = cam[0] + (alea(i * 3 + 1) - 0.5) * 46;
      const z = cam[2] + (alea(i * 5 + 2) - 0.5) * 56;
      const H = 26;
      const y = ((((alea(i * 7 + 3) * H - T * (24 + alea(i) * 8)) % H) + H) % H) + 0.2;
      att.setXYZ(2 * i, x, y, z);
      att.setXYZ(2 * i + 1, x + 0.07, y + 1.3 + alea(i + 9) * 0.5, z + 0.02);
    }
    att.needsUpdate = true;
  });
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={8}>
      <lineBasicMaterial color="#C4D2E6" transparent opacity={o} depthWrite={false} fog={false} />
    </lineSegments>
  );
};

// ------------------------------------------------------------------ Confettis (explosion rouge, jaune, vert, cyan, blanc)
const CONF = ["#FF2A2A", "#FFD21F", "#2CE060", "#2CE6FF", "#FFFFFF", "#FF3CA8"].map((h) => new THREE.Color(h));
export const Confettis: React.FC<{ T: number; t0: number; origine: V3; n?: number; vit?: number; taille?: number; ralenti?: number }> = ({ T, t0, origine, n = 380, vit = 14, taille = 0.34, ralenti = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) CONF[i % CONF.length].toArray(col, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const age = Math.max(0, T - t0) * ralenti;
    for (let i = 0; i < n; i++) {
      if (T < t0) {
        att.setXYZ(i, 0, -5000, 0);
        continue;
      }
      const a = alea(i * 3 + 1) * PI2;
      const b = (alea(i * 5 + 2) - 0.3) * 1.6;
      const v = vit * (0.35 + alea(i * 7 + 3) * 0.9);
      const drag = 1 - Math.exp(-age * 1.6);
      const R = v * drag / 1.6;
      att.setXYZ(i, origine[0] + Math.sin(a) * Math.cos(b) * R + Math.sin(age * 3 + i) * 0.3 * drag, origine[1] + Math.sin(b) * R - 1.6 * age * age * 0.5 * Math.min(1, age) + 1.2, origine[2] + Math.cos(a) * Math.cos(b) * R);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={9}>
      <pointsMaterial size={taille} sizeAttenuation vertexColors depthWrite={false} transparent opacity={1} fog={false} />
    </points>
  );
};

// ------------------------------------------------------------------ Lasers : faisceaux verts, jaunes et rouges qui balaient la foule
export const Lasers: React.FC<{ T: number; sources: V3[]; o?: number; amp?: number }> = ({ T, sources, o = 0.5, amp = 1 }) => {
  const cols = ["#3DFF6A", "#FFE23A", "#FF3A3A"];
  return (
    <>
      {sources.map((p, i) => {
        const a = i * 1.7 + (T * Math.PI) / (BAT * 4) * (i % 2 ? 1 : -1);
        const dir: V3 = [Math.sin(a) * 0.55 * amp, -1, Math.cos(a * 0.8) * 0.5 * amp + 0.2];
        return <Faisceau key={i} p={p} dir={dir} long={64} rayon={0.55} c={cols[i % 3]} o={o} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ Notes et anneaux d'ondes sur le temps (75 BPM)
export const Notes: React.FC<{ T: number; sources: V3[]; couleurs?: string[]; vie?: number; taille?: number; o?: number; haut?: number }> = ({ T, sources, couleurs = RASTA, vie = 2.6, taille = 1.1, o = 1, haut = 4.5 }) => {
  const b = Math.floor(T / BAT);
  const out: React.ReactNode[] = [];
  const n = Math.ceil(vie / BAT);
  sources.forEach((s, si) => {
    for (let j = b - n + 1; j <= b; j++) {
      const age = T - j * BAT;
      if (age < 0 || age > vie) continue;
      const u = age / vie;
      const seed = j * 13 + si * 7;
      out.push(
        <sprite key={`${si}-${j}`} position={[s[0] + Math.sin(age * 1.6 + seed) * 0.8 + (alea(seed) - 0.5) * 1.6, s[1] + u * haut, s[2] + (alea(seed + 5) - 0.5) * 1.4]} scale={[taille * (0.8 + alea(seed + 2) * 0.5), taille * (0.8 + alea(seed + 2) * 0.5), 1]} renderOrder={6}>
          <spriteMaterial map={texNote(seed)} color={couleurs[(seed % couleurs.length + couleurs.length) % couleurs.length]} transparent opacity={o * Math.sin(Math.PI * Math.min(1, u * 1.15))} depthWrite={false} fog={false} />
        </sprite>,
      );
    }
  });
  return <>{out}</>;
};
export const Anneaux: React.FC<{ T: number; sources: Array<V3>; rayon?: number; vie?: number; o?: number; couleurs?: string[]; t0?: number }> = ({ T, sources, rayon = 9, vie = 1.5, o = 0.8, couleurs = RASTA, t0 = 0 }) => {
  const b = Math.floor(T / BAT);
  const out: React.ReactNode[] = [];
  const n = Math.ceil(vie / BAT) + 1;
  sources.forEach((s, si) => {
    for (let j = b - n + 1; j <= b; j++) {
      const age = T - j * BAT;
      if (age < 0 || age > vie || j * BAT < t0) continue;
      const u = age / vie;
      out.push(
        <sprite key={`${si}-${j}`} position={s} scale={[0.6 + rayon * u, 0.6 + rayon * u, 1]} renderOrder={5}>
          <spriteMaterial map={texAnneau()} color={couleurs[(j + si) % couleurs.length]} transparent opacity={o * (1 - u) * (1 - u * 0.4)} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
        </sprite>,
      );
    }
  });
  return <>{out}</>;
};

// ------------------------------------------------------------------ Tristesses : petits nuages bleus au-dessus des têtes, puis notes de danse
export const Tristesses: React.FC<{ T: number; t0: number; t1: number; liste: Sil[]; origine: V3 }> = ({ T, t0, t1, liste, origine }) => {
  if (T < t0) return null;
  const apparait = lis((T - t0) / 0.6);
  const out: React.ReactNode[] = [];
  liste.forEach((s, i) => {
    const x = origine[0] + s.x;
    const z = origine[2] + s.z;
    const base = 3.9 + 0.35 * Math.sin(T * 1.3 + i);
    if (T < t1) {
      const rise = lis((T - t0) / 1.6) * (0.9 + alea(i) * 0.8);
      out.push(
        <sprite key={i} position={[x, origine[1] + base + rise, z]} scale={[3.9 * apparait, 3.9 * apparait, 1]} renderOrder={6}>
          <spriteMaterial map={texTristesse()} transparent opacity={0.95 * apparait} depthWrite={false} fog={false} />
        </sprite>,
      );
    } else {
      const age = T - t1;
      const u = (age + alea(i + 3) * 1.4) % 2.4;
      const k = lis(age / 0.35);
      out.push(
        <sprite key={i} position={[x + Math.sin(u * 2 + i) * 0.5, origine[1] + base + 0.6 + u * 1.5, z]} scale={[2.9 * k, 2.9 * k, 1]} renderOrder={6}>
          <spriteMaterial map={texNote(i)} color={RASTA[i % 3]} transparent opacity={k * (1 - u / 2.4)} depthWrite={false} fog={false} />
        </sprite>,
      );
    }
  });
  return <>{out}</>;
};

// ------------------------------------------------------------------ Plans collés à la caméra (voile de désaturation, texte final)
function devantCam(cam: Cam, d: number) {
  const eye = new THREE.Vector3(...cam.pos);
  const tgt = new THREE.Vector3(...cam.look);
  const m = new THREE.Matrix4().lookAt(eye, tgt, new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  const fwd = tgt.clone().sub(eye).normalize();
  const c = eye.clone().add(fwd.multiplyScalar(d));
  const h = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
  return { q, c, h, w: (h * 9) / 16, up: new THREE.Vector3(0, 1, 0).applyQuaternion(q) };
}
export const Voile: React.FC<{ cam: Cam; couleur?: string; o?: number }> = ({ cam, couleur = "#7C8696", o = 0.4 }) => {
  const f = devantCam(cam, 0.5);
  return (
    <mesh position={f.c} quaternion={f.q} renderOrder={40}>
      <planeGeometry args={[f.w * 1.3, f.h * 1.3]} />
      <meshBasicMaterial color={couleur} transparent opacity={o} depthTest={false} depthWrite={false} fog={false} />
    </mesh>
  );
};
export const TexteFinal: React.FC<{ cam: Cam; o: number; echelle?: number; hauteur?: number }> = ({ cam, o, echelle = 1, hauteur = 0.27 }) => {
  if (o < 0.01) return null;
  const f = devantCam(cam, 1.0);
  const w = f.w * 0.94 * echelle;
  const p = f.c.clone().add(f.up.clone().multiplyScalar(f.h * hauteur));
  return (
    <mesh position={p} quaternion={f.q} scale={[1 + 0.05 * (1 - o), 1 + 0.05 * (1 - o), 1]} renderOrder={50}>
      <planeGeometry args={[w, (w * 480) / 1600]} />
      <meshBasicMaterial map={texFinal()} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Salle : mur de LED animé, platines du DJ
export const BarresLED: React.FC<{ T: number; origine: V3; amp?: number; couleurs?: number }> = ({ T, origine, amp = 1, couleurs = 1 }) => {
  const bars = 20;
  const ph = (Math.PI * T) / BAT;
  const pal = ["#FF2A3A", "#FFD21F", "#2CE060", "#2CE6FF", "#B05CFF", "#FF3CA8"];
  return (
    <>
      {Array.from({ length: bars }, (_, i) => {
        const x = -28.5 + (i + 0.5) * (57 / bars);
        const h = 5 + 14 * (0.2 + 0.8 * amp * Math.pow(Math.abs(Math.sin(ph * (0.5 + (i % 3) * 0.25) + i * 0.8)), 1.5));
        const c = pal[(i + Math.floor(T / (BAT * 2))) % pal.length];
        return (
          <mesh key={i} position={[origine[0] + x, origine[1] + 1.2 + h / 2, origine[2] - 34 + 0.08]}>
            <planeGeometry args={[57 / bars - 0.45, h]} />
            <meshBasicMaterial color={c} transparent opacity={0.55 + 0.4 * couleurs} fog={false} />
          </mesh>
        );
      })}
    </>
  );
};
export const Platines: React.FC<{ T: number; p: V3; vitesse?: number }> = ({ T, p, vitesse = 1 }) => (
  <>
    {[-1, 1].map((c) => (
      <group key={c} position={[p[0] + c * 3.3, p[1], p[2]]} rotation={[0, T * 3.6 * vitesse * c, 0]}>
        <mesh>
          <cylinderGeometry args={[1.0, 1.0, 0.1, 18]} />
          <meshBasicMaterial color="#0A0A10" />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 12]} />
          <meshBasicMaterial color={c > 0 ? ROUGE : VERT} />
        </mesh>
        <mesh position={[0.62, 0.07, 0]}>
          <boxGeometry args={[0.5, 0.05, 0.08]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>
    ))}
  </>
);
