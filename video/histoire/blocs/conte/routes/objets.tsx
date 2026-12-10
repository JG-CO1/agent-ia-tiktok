/**
 * « Règle n°7 » (routes) — objets animés (tout est fonction du temps T, jamais d'horloge) : flèches de bois qui pivotent sur leur poteau, grands panneaux qui basculent (« HIER », « AVANT », « TROP TARD »),
 * boutique qui devient un dessin à la craie puis tombe en poussière, cartes de craie qui se tracent sur les murs et le sol, barques, traînées lumineuses derrière les passants,
 * objets tenus (canne, parapluie, plateau de pains, perche, craie) et texte à l'écran collé à la caméra.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, teinter, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { alea } from "../../maths";
import { Lueur } from "../lib";
import { PointsFn } from "../village/objets";
import { BLOCS_BOUTIQUE, BOUTIQUE, CANAL, MUR_E, MUR_O, POTEAUX, type BlocB, type Fleche, type Poteau } from "./monde";
import { angleFleche, bascule, boutique, craieMur, craieSol, type Ev } from "./histoire";
import { type LigneTexte, texCraie, texEnseigne, texFleche, texMarelle, texTexteEcran } from "./toile";

const PI = Math.PI;
const BLANC: Teinte = [1, 1, 1];
export { alea };

let planU: THREE.PlaneGeometry | null = null;
/** Plan unité partagé (1 × 1). */
export const plan = () => (planU ??= new THREE.PlaneGeometry(1, 1));

// ------------------------------------------------------------------ Plaque texturée (panneau, enseigne, cadran)
export const Plaque: React.FC<{ p: V3; r?: V3; s: [number, number]; tex: THREE.Texture; t?: Teinte; o?: number; decoupe?: boolean; ordre?: number }> = ({ p, r, s, tex, t = BLANC, o = 1, decoupe, ordre }) => (
  <mesh position={p} rotation={r} scale={[s[0], s[1], 1]} geometry={plan()} renderOrder={ordre}>
    <meshBasicMaterial map={tex} color={teinter("#FFFFFF", t)} transparent={!decoupe && o < 0.999} opacity={o} alphaTest={decoupe ? 0.5 : 0} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
  </mesh>
);

// ------------------------------------------------------------------ Flèches sur poteaux
const UneFleche: React.FC<{ f: Fleche; a: number; roulis: number; t: Teinte }> = ({ f, a, roulis, t }) => {
  const col = teinter("#FFFFFF", t);
  return (
    <group position={[0, f.y, 0]} rotation={[0, a, 0]}>
      <group position={[f.long * 0.15, 0, 0]} rotation={[0, 0, roulis]}>
        <Bloc p={[-0.03 * f.long, 0, 0]} s={[f.long * 0.66, f.haut * 0.6, 0.07]} c="#5A3A30" t={t} />
        <mesh position={[0, 0, 0.045]} scale={[f.long, f.haut, 1]} geometry={plan()}>
          <meshBasicMaterial map={texFleche(f.label, f.c, "droite")} color={col} alphaTest={0.5} />
        </mesh>
        <mesh position={[0, 0, -0.045]} rotation={[0, PI, 0]} scale={[f.long, f.haut, 1]} geometry={plan()}>
          <meshBasicMaterial map={texFleche(f.label, f.c, "gauche")} color={col} alphaTest={0.5} />
        </mesh>
      </group>
    </group>
  );
};
/** Toutes les flèches des poteaux proches de la caméra (les trois panneaux à bascule sont dessinés à part). */
export const Fleches: React.FC<{ T: number; ev: Ev; cam: V3; teinte: (p: V3) => Teinte; portee?: number }> = ({ T, ev, cam, teinte, portee = 105 }) => (
  <>
    {POTEAUX.filter((p) => p.zone !== "hier" && Math.hypot(p.p[0] - cam[0], p.p[2] - cam[2]) < portee).map((p) => {
      const t = teinte(p.p);
      return (
        <group key={p.id} position={p.p}>
          {p.fleches.map((f, k) => {
            const { a, roulis } = angleFleche(p, k, T, ev);
            return <UneFleche key={k} f={f} a={a} roulis={roulis} t={t} />;
          })}
        </group>
      );
    })}
  </>
);
/** Les trois grands panneaux : une planche qui bascule autour de son axe long ; le recto porte l'ancien nom, le verso (ardoise, lettres de craie) le nouveau. */
export const Bascules: React.FC<{ T: number; ev: Ev; t: Teinte }> = ({ T, ev, t }) => {
  const col = teinter("#FFFFFF", t);
  const liste = POTEAUX.filter((p) => p.zone === "hier");
  return (
    <>
      {liste.map((p: Poteau, i) => {
        const f = p.fleches[0];
        const [avant, apres] = f.label.split(">");
        const versOuest = p.p[0] > 0; // la pointe montre le milieu de la rue
        const ang = bascule(i, T, ev);
        const dx = versOuest ? -1.1 : 1.1;
        const k = Math.sin(ang); // éclat de craie pendant la bascule
        return (
          <group key={p.id} position={[p.p[0] + dx, f.y, p.p[2] + 0.22]}>
            <group rotation={[ang, 0, 0]}>
              <Bloc s={[f.long * 0.7, f.haut * 0.62, 0.09]} c="#4A2E28" t={t} />
              {ang < PI / 2 ? (
                <mesh position={[0, 0, 0.055]} scale={[f.long, f.haut, 1]} geometry={plan()}>
                  <meshBasicMaterial map={texFleche(avant, 0, versOuest ? "gauche" : "droite")} color={col} alphaTest={0.5} />
                </mesh>
              ) : (
                // une fois basculée, la planche porte le nouveau mot des deux côtés (à l'endroit aussi vu du nord)
                <mesh position={[0, 0, 0.055]} rotation={[0, 0, PI]} scale={[f.long, f.haut, 1]} geometry={plan()}>
                  <meshBasicMaterial map={texFleche(apres, 7, versOuest ? "droite" : "gauche")} alphaTest={0.5} />
                </mesh>
              )}
              <mesh position={[0, 0, -0.055]} rotation={[PI, 0, 0]} scale={[f.long, f.haut, 1]} geometry={plan()}>
                <meshBasicMaterial map={texFleche(apres, 7, versOuest ? "gauche" : "droite")} alphaTest={0.5} />
              </mesh>
            </group>
            {ang > 0.05 && <Lueur p={[0, 0, 0.3]} s={5.5} c="#FFF2DC" o={0.1 + 0.3 * Math.abs(k)} />}
          </group>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ La boutique qui s'efface
type Arete = { c: V3; s: V3; h: number; g: number };
const E = 0.11;
function aretesDe(b: BlocB, n: number): Arete[] {
  const [x, y, z] = b.p;
  const [w, h, d] = b.s;
  const out: Arete[] = [];
  let g = n * 13;
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) out.push({ c: [x, y + (sy * h) / 2, z + (sz * d) / 2], s: [w + E, E, E], h: y + (sy * h) / 2, g: g++ });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push({ c: [x + (sx * w) / 2, y, z + (sz * d) / 2], s: [E, h + E, E], h: y, g: g++ });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) out.push({ c: [x + (sx * w) / 2, y + (sy * h) / 2, z], s: [E, E, d + E], h: y + (sy * h) / 2, g: g++ });
  return out;
}
let ARETES: Arete[] | null = null;
const aretes = () => (ARETES ??= BLOCS_BOUTIQUE.flatMap((b, i) => (b.craie ? aretesDe(b, i) : [])));
const HB = BOUTIQUE.h + 4;
/** Instant (depuis le début de la chute) où une arête se détache : le haut d'abord. */
const retard = (a: Arete) => (1 - Math.min(1, a.h / HB)) * 0.55 + alea(a.g * 3.7) * 0.45;
export const Boutique: React.FC<{ T: number; ev: Ev; t: Teinte; tLum: Teinte }> = ({ T, ev, t, tLum }) => {
  const { solide, trait, chute } = boutique(T, ev);
  const xc = (BOUTIQUE.x0 + BOUTIQUE.x1) / 2;
  const zc = (BOUTIQUE.z0 + BOUTIQUE.z1) / 2;
  const L = aretes();
  const fini = chute > 2.4;
  return (
    <>
      {solide > 0.01 && (
        <>
          {BLOCS_BOUTIQUE.map((b, i) => (
            <Bloc key={i} p={b.p} s={b.s} c={b.c} t={b.lum ? tLum : t} brut={b.lum} opacite={solide < 0.995 ? solide : undefined} />
          ))}
          <Plaque p={[BOUTIQUE.x0 - 0.47, 5.0, zc]} r={[0, -PI / 2, 0]} s={[5.6, 1.05]} tex={texEnseigne("ÉPICERIE", "#3A2A30", "#F4E8D2", 640, 120)} t={t} o={solide} />
        </>
      )}
      {/* le dessin à la craie : les arêtes blanches, qui se détachent et tombent */}
      {trait > 0.01 && !fini && L.map((a, i) => {
        const tau = chute - retard(a);
        if (tau <= 0) return <Bloc key={i} p={a.c} s={a.s} c="#FFFDF4" brut opacite={trait < 0.995 ? trait : undefined} />;
        if (tau > 1.0) return null;
        const y = Math.max(0.06, a.c[1] - 7.5 * tau * tau);
        const k = 1 - tau;
        const dx = (alea(a.g) - 0.5) * 2.4 * tau;
        const dz = (alea(a.g + 5) - 0.5) * 2.4 * tau;
        return <Bloc key={i} p={[a.c[0] + dx, y, a.c[2] + dz]} s={[Math.max(E, a.s[0] * k), Math.max(E * 0.6, a.s[1] * k), Math.max(E, a.s[2] * k)]} r={[tau * 2.2 * (alea(a.g + 9) - 0.5), 0, tau * 2.6 * (alea(a.g + 2) - 0.5)]} c="#FFFDF4" brut opacite={Math.max(0, k)} />;
      })}
      {/* poussière de craie */}
      {chute > 0 && chute < 4.5 && (
        <PointsFn n={520} T={T} taille={0.34} couleur="#FFF8EA" opacite={0.85 * Math.min(1, Math.max(0, (4.5 - chute) / 2.2))} additif={false} fn={(i, _t, o) => {
          const a = L[i % L.length];
          const tau = chute - retard(a) - alea(i * 2.3) * 0.35;
          if (tau <= 0) return false;
          const u = alea(i * 5.1) - 0.5;
          const axe = a.s[0] > 1 ? 0 : a.s[1] > 1 ? 1 : 2;
          const px = a.c[0] + (axe === 0 ? u * a.s[0] : 0);
          const py = a.c[1] + (axe === 1 ? u * a.s[1] : 0);
          const pz = a.c[2] + (axe === 2 ? u * a.s[2] : 0);
          const sol = 0.12 + alea(i * 9.7) * 0.5;
          const chuteY = py - (2.2 + alea(i * 3.9) * 2.2) * tau - 1.6 * tau * tau;
          o[0] = px + (alea(i * 7.3) - 0.5) * 2.6 * tau - 0.7 * tau;
          o[1] = Math.max(sol + Math.sin(T * 1.3 + i) * 0.1, chuteY);
          o[2] = pz + (alea(i * 4.7) - 0.5) * 2.6 * tau;
          return true;
        }} />
      )}
      {/* ce qui reste : le tracé au sol, à la craie */}
      {chute > 0.4 && (
        <>
          {([[xc, BOUTIQUE.z0, BOUTIQUE.x1 - BOUTIQUE.x0, 0.14], [xc, BOUTIQUE.z1, BOUTIQUE.x1 - BOUTIQUE.x0, 0.14], [BOUTIQUE.x0, zc, 0.14, BOUTIQUE.z1 - BOUTIQUE.z0], [BOUTIQUE.x1, zc, 0.14, BOUTIQUE.z1 - BOUTIQUE.z0]] as Array<[number, number, number, number]>).map(([x, z, w, d], i) => (
            <Bloc key={i} p={[x, 0.05, z]} s={[w, 0.04, d]} c="#FFFDF4" brut opacite={Math.min(0.8, (chute - 0.4) * 1.2)} />
          ))}
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------ Cartes de craie (murs et sol de la rue d'enfance)
const NB = 10;
let BANDES: THREE.BufferGeometry[] | null = null;
/** Bandes verticales d'un plan unité (pour tracer la carte de proche en proche). */
function bandes(): THREE.BufferGeometry[] {
  if (!BANDES) {
    BANDES = [];
    for (let j = 0; j < NB; j++) {
      const g = new THREE.PlaneGeometry(1 / NB, 1);
      g.translate((j + 0.5) / NB - 0.5, 0, 0);
      const uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let v = 0; v < uv.count; v++) uv.setX(v, (j + uv.getX(v)) / NB);
      uv.needsUpdate = true;
      BANDES.push(g);
    }
  }
  return BANDES;
}
const Carte: React.FC<{ p: V3; r: V3; s: [number, number]; tex: THREE.Texture; k: number; sens: 1 | -1; o?: number }> = ({ p, r, s, tex, k, sens, o = 0.96 }) => {
  if (k <= 0.001) return null;
  const mat = (op: number) => <meshBasicMaterial map={tex} color="#FFF8E8" transparent opacity={op} depthWrite={false} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} toneMapped={false} />;
  if (k >= 0.999)
    return (
      <mesh position={p} rotation={r} scale={[s[0], s[1], 1]} geometry={plan()} renderOrder={2}>
        {mat(o)}
      </mesh>
    );
  const B = bandes();
  return (
    <group position={p} rotation={r} scale={[s[0], s[1], 1]}>
      {B.map((g, j) => {
        const rang = sens > 0 ? j : NB - 1 - j;
        const v = Math.min(1, Math.max(0, k * (NB + 1) - rang));
        return v > 0.01 ? (
          <mesh key={j} geometry={g} renderOrder={2}>
            {mat(o * v)}
          </mesh>
        ) : null;
      })}
    </group>
  );
};
/** Cartes des murs : [z du centre, rang d'apparition, graine, nombre de chemins]. Il est près de z = -136, côté ouest. */
export const CARTES_O: Array<[number, number, number, number]> = [[-137.5, 0, 3, 5], [-131.1, 1, 8, 6], [-143.9, 2, 12, 5], [-124.7, 4, 17, 6]];
export const CARTES_E: Array<[number, number, number, number]> = [[-134.4, 2, 23, 6], [-140.8, 3, 29, 5], [-147.2, 5, 34, 6]];
export const CARTES_SOL: Array<[number, number, number, number]> = [[0.2, -129.4, 41, 0], [-0.3, -138.2, 47, 1], [0.3, -147.0, 53, 2]];
export const Craies: React.FC<{ T: number; ev: Ev; tout?: boolean }> = ({ T, ev, tout }) => {
  const kM = (rang: number) => (tout ? 1 : craieMur(rang, T, ev));
  const kS = (rang: number) => (tout ? 1 : craieSol(rang, T, ev));
  return (
    <>
      {CARTES_O.map(([z, rang, g, n]) => (
        <Carte key={`o${z}`} p={[MUR_O.x + 0.05, 2.5, z]} r={[0, PI / 2, 0]} s={[6.3, 3.15]} tex={texCraie(g, n)} k={kM(rang)} sens={z > -137 ? -1 : 1} />
      ))}
      {CARTES_E.map(([z, rang, g, n]) => (
        <Carte key={`e${z}`} p={[MUR_E.x - 0.05, 2.5, z]} r={[0, -PI / 2, 0]} s={[6.3, 3.15]} tex={texCraie(g, n)} k={kM(rang)} sens={1} />
      ))}
      {CARTES_SOL.map(([x, z, g, rang]) => (
        <Carte key={`s${z}`} p={[x, 0.06, z]} r={[-PI / 2, 0, (g % 2 ? 1 : -1) * PI / 2]} s={[8.4, 7.4]} tex={texCraie(g, 6, true)} k={kS(rang)} sens={1} o={0.9} />
      ))}
      <Carte p={[2.3, 0.065, -152.2]} r={[-PI / 2, 0, 0.12]} s={[2.0, 4.0]} tex={texMarelle()} k={kS(3)} sens={1} o={0.9} />
    </>
  );
};

// ------------------------------------------------------------------ Barques
export const Barque: React.FC<{ p: V3; ry?: number; T: number; t: Teinte; lanterne?: boolean; g?: number }> = ({ p, ry = 0, T, t, lanterne = true, g = 0 }) => {
  const tangage = Math.sin(T * 1.1 + g) * 0.025;
  return (
    <group position={[p[0], p[1] + Math.sin(T * 1.3 + g) * 0.04, p[2]]} rotation={[tangage, ry, Math.sin(T * 0.9 + g * 2) * 0.03]}>
      <Bloc p={[0, 0.12, 0]} s={[1.7, 0.5, 5.0]} c="#6A4434" t={t} />
      <Bloc p={[0, 0.2, 0]} s={[1.34, 0.42, 4.6]} c="#8E6A50" t={t} />
      <Bloc p={[0, 0.3, 2.75]} s={[1.1, 0.6, 0.7]} c="#6A4434" t={t} r={[-0.35, 0, 0]} />
      <Bloc p={[0, 0.3, -2.75]} s={[1.1, 0.6, 0.7]} c="#6A4434" t={t} r={[0.35, 0, 0]} />
      <Bloc p={[0, 0.42, 0.9]} s={[1.5, 0.1, 0.4]} c="#A07E5C" t={t} />
      <Bloc p={[0, 0.42, -0.4]} s={[1.5, 0.1, 0.4]} c="#A07E5C" t={t} />
      <Bloc p={[0.86, 0.4, 0]} s={[0.08, 0.14, 5.0]} c="#E8824A" t={t} />
      <Bloc p={[-0.86, 0.4, 0]} s={[0.08, 0.14, 5.0]} c="#E8824A" t={t} />
      {lanterne && (
        <>
          <Bloc p={[0, 1.0, 2.6]} s={[0.07, 1.3, 0.07]} c="#2E2630" t={t} />
          <Bloc p={[0, 1.65, 2.6]} s={[0.34, 0.42, 0.34]} c="#FFD890" brut />
          <Lueur p={[0, 1.65, 2.6]} s={3.4} c="#FFC878" o={0.5 + 0.06 * Math.sin(T * 7 + g)} />
        </>
      )}
    </group>
  );
};
export const BARQUES_QUAI: Array<[number, number, number]> = [[30.4, -50, 0], [37.6, -12, PI], [30.4, -148, 0], [37.6, -166, PI], [30.4, -100, 0], [37.6, -66, PI], [30.4, 20, 0]];

// ------------------------------------------------------------------ Traînées lumineuses (le sol garde la trace de qui passe, puis elle s'efface)
let dalle: THREE.PlaneGeometry | null = null;
const geoDalle = () => {
  if (!dalle) {
    dalle = new THREE.PlaneGeometry(1, 1);
    dalle.rotateX(-PI / 2);
  }
  return dalle;
};
export const Trainee: React.FC<{ pts: V3[]; c: string; o: number; s?: number }> = ({ pts, c, o, s = 1.25 }) => (
  <>
    {pts.map((p, j) => (
      <mesh key={j} position={[p[0], p[1] + 0.07, p[2]]} scale={[s * (1 - j * 0.035), 1, s * (1 - j * 0.035)]} geometry={geoDalle()} renderOrder={2}>
        <meshBasicMaterial map={halo()} color={c} transparent opacity={o * (1 - j / (pts.length + 1)) ** 1.3} depthWrite={false} toneMapped={false} />
      </mesh>
    ))}
  </>
);

// ------------------------------------------------------------------ Eau du canal
export const Eau: React.FC<{ tex: THREE.Texture; T: number }> = ({ tex, T }) => {
  const L = CANAL.z1 - CANAL.z0;
  const g = useMemo(() => {
    const k = new THREE.PlaneGeometry(CANAL.x1 - CANAL.x0, L);
    k.rotateX(-PI / 2);
    const uv = k.getAttribute("uv") as THREE.BufferAttribute;
    for (let v = 0; v < uv.count; v++) uv.setXY(v, uv.getX(v) * 1.6, uv.getY(v) * (L / 6.5));
    return k;
  }, [L]);
  tex.offset.set(Math.sin(T * 0.21) * 0.05, T * 0.035);
  return (
    <mesh position={[CANAL.xc, CANAL.eau, (CANAL.z0 + CANAL.z1) / 2]} geometry={g}>
      <meshBasicMaterial map={tex} color="#C8B4D8" />
    </mesh>
  );
};

// ------------------------------------------------------------------ Objets tenus (origine = bout de la main ; main pendante : y vers le bas ; avant-bras à l'horizontale : +z local = le haut)
export const Canne: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.44, 0.02]} s={[0.07, 1.0, 0.07]} c="#5A3A2A" t={t} />
    <Bloc p={[0, 0.06, -0.06]} s={[0.1, 0.1, 0.3]} c="#3A2620" t={t} />
  </>
);
export const Parapluie: React.FC<{ t: Teinte }> = ({ t }) => (
  <>
    <Bloc p={[0, -0.04, 0.95]} s={[0.05, 0.05, 2.1]} c="#2E2630" t={t} />
    <Bloc p={[0, -0.04, 1.86]} s={[2.5, 2.5, 0.07]} c="#7A4A8A" t={t} />
    <Bloc p={[0, -0.04, 1.98]} s={[1.8, 1.8, 0.16]} c="#8A5A9A" t={t} />
    <Bloc p={[0, -0.04, 2.12]} s={[1.0, 1.0, 0.14]} c="#9A6AAA" t={t} />
    <Bloc p={[0, -0.04, 2.24]} s={[0.12, 0.12, 0.16]} c="#2E2630" t={t} />
  </>
);
/** Plateau de pains (repère de l'avatar : devant le buste). */
export const Plateau: React.FC<{ t: Teinte; y: number }> = ({ t, y }) => (
  <group position={[0, y, 0.78]}>
    <Bloc p={[0, 0, 0]} s={[1.5, 0.06, 0.8]} c="#A07E5C" t={t} />
    {[-0.5, -0.17, 0.17, 0.5].map((x, i) => (
      <Bloc key={i} p={[x, 0.13, 0.02 * (i % 2 ? 1 : -1)]} s={[0.24, 0.2, 0.66]} c={i % 2 ? "#E0A050" : "#D08A3E"} t={t} />
    ))}
    <Bloc p={[-0.17, 0.3, 0]} s={[0.22, 0.16, 0.6]} c="#E8B060" t={t} r={[0, 0.5, 0]} />
    <Bloc p={[0.3, 0.3, 0.05]} s={[0.3, 0.2, 0.3]} c="#C87A34" t={t} />
  </group>
);
/** Perche de la barque (repère de l'avatar). */
export const Perche: React.FC<{ t: Teinte; u: number }> = ({ t, u }) => (
  <Bloc p={[-0.62, 0.45, -0.5 + 0.12 * u]} s={[0.07, 4.4, 0.07]} c="#6A4A3A" t={t} r={[0.56 + 0.07 * u, 0, 0.03]} />
);
export const Craie: React.FC = () => <Bloc p={[0, -0.07, 0.03]} s={[0.07, 0.2, 0.07]} c="#FFFDF4" brut />;

// ------------------------------------------------------------------ Texte à l'écran, collé à la caméra (cadre 9:16)
/** `sy` = position verticale du centre du texte (fraction de la hauteur, depuis le haut) ; la largeur occupe `larg` de l'écran (≤ 0,86). */
export const EcranTexte: React.FC<{ cam: { pos: V3; look: V3; fov: number }; cle: string; lignes: LigneTexte[]; tailles?: number[]; sy: number; o?: number; pop?: number; larg?: number }> = ({ cam, cle, lignes, tailles, sy, o = 1, pop = 1, larg = 0.86 }) => {
  const { tex, hw } = texTexteEcran(cle, lignes, tailles);
  const d = 2.2;
  const tf = Math.tan((cam.fov * PI) / 360);
  const Hs = 2 * d * tf;
  const Ws = Hs * (9 / 16);
  const w = Ws * larg * pop;
  const h = w * hw;
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  const fwd = new THREE.Vector3(...cam.look).sub(new THREE.Vector3(...cam.pos)).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const pos = new THREE.Vector3(...cam.pos).addScaledVector(fwd, d).addScaledVector(up, (1 - 2 * sy) * (Hs / 2));
  return (
    <mesh position={pos} quaternion={q} renderOrder={90}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
};
