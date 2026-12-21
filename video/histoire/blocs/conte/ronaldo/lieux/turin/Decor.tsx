/**
 * Lieu « turin » (vidéo Ronaldo, agent C) — rendu du décor actif (voir jeu.ts : `decor`) :
 *   stade moderne gris et blanc dans une ville crème, ocre et anthracite (jour d'été, soir, nuit), montagnes enneigées au loin ;
 *   la place à arcades et son tram orange générique ; le vestiaire blanc ; trois coupes, trois drapeaux unis stylisés et trois souliers dorés.
 * Incrustations : uniquement les dates, lieux, scores et libellés de la régie. Aucun logo, aucune inscription, aucun numéro, aucune rayure.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { ECRAN, ECRAN_H, ECRAN_L, H_TOIT, LX, NR, bord, construireFoule, construireStade, type EtatFoule, type Palette, type ZonesStade } from "./stade";
import { EH, EW, dessinerEcran, rapportLegende, texDynamique, texLegende, texLegendeDyn } from "./toile";
import { Figures, Incrust, PI, PointsFn } from "./outils";
import { Trophee } from "./trophees";
import { etatJeu, type EtatJeu } from "./jeu";
import { PHARES_TRAM, construireAlpes, construirePlace, construireTram, construireVestiaireBlanc, construireVille } from "./monde";
import { DRAPEAUX_X, DRAPEAUX_Z, PORTE_T, PZ, SOULIERS_Z, TRAM_X, VT, type Ev } from "./pos";

// ------------------------------------------------------------------ palette du stade (gris, blanc, ocre ; aucune rayure)
export const PAL_TUR: Palette = {
  herbeA: "#3F7444",
  herbeB: "#4A8250",
  bord: "#2E3A32",
  ligne: "#F0F2F2",
  siegesA: "#C9CDD3",
  siegesB: "#B4B9C1",
  beton: "#9EA3AB",
  toit: "#E6E8EA",
  dessousToit: "#8E949C",
  structure: "#D8DBDF",
  led: ["#3A3C42", "#E8E8E8", "#C9A45A", "#3A3C42"],
  lumiere: "#F6F4EC",
  foule: ["#3A3C42", "#F0F0F0", "#C9A45A", "#2A2C32", "#D8D8D8", "#5A5E66", "#3A3C42", "#E8E2D2", "#8A8E96", "#2A2C32"],
  peaux: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
};

// ------------------------------------------------------------------ caches
const cache = new Map<string, unknown>();
function memo<T>(cle: string, f: () => T): T {
  let v = cache.get(cle) as T | undefined;
  if (v === undefined) {
    v = f();
    cache.set(cle, v);
  }
  return v;
}
const stade = () => memo<ZonesStade>("stade", () => construireStade(PAL_TUR));
const foule = (e: EtatFoule) => memo<THREE.BufferGeometry[]>(`foule-${e}`, () => construireFoule(PAL_TUR, e));
const ville = () => memo("ville", construireVille);
const place = () => memo("place", construirePlace);
const tram = () => memo("tram", construireTram);
const alpes = () => memo("alpes", construireAlpes);
const vest = () => memo("vest", construireVestiaireBlanc);
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

const ZoneNette: React.FC<{ g: THREE.BufferGeometry; t: Teinte }> = ({ g, t }) => (
  <mesh geometry={g}>
    <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} fog={false} />
  </mesh>
);

// ------------------------------------------------------------------ écran géant
function ecranEntier(c: EtatConte): boolean {
  const cam = new THREE.PerspectiveCamera(c.cam.fov, 16 / 9, 0.1, 3000);
  cam.position.set(...c.cam.pos);
  cam.lookAt(...c.cam.look);
  cam.updateMatrixWorld();
  for (const [dy, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const v = new THREE.Vector3(ECRAN[0] - 0.5, ECRAN[1] + (dy * ECRAN_H) / 2, ECRAN[2] + (dz * ECRAN_L) / 2).project(cam);
    if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.985 || Math.abs(v.y) > 0.985) return false;
  }
  return true;
}
const Ecran: React.FC<{ j: EtatJeu; c: EtatConte }> = ({ j, c }) => {
  const tex = ecranEntier(c)
    ? texDynamique("rt-ecran", EW, EH, j.ecran, dessinerEcran)
    : texDynamique("rt-ecran-veille", EW, EH, { ca: j.ecran.ca, cb: j.ecran.cb, k: j.ecran.k }, dessinerEcran);
  const k = j.ecran.k ?? 1;
  return (
    <mesh position={[ECRAN[0] - 0.5, ECRAN[1], ECRAN[2]]} rotation={[0, -PI / 2, 0]}>
      <planeGeometry args={[ECRAN_L, ECRAN_H]} />
      <meshBasicMaterial map={tex} color={new THREE.Color(k, k, k)} toneMapped={false} fog={false} />
    </mesh>
  );
};
const Filet: React.FC<{ g: THREE.BufferGeometry; sg: number; b: number; t: Teinte }> = ({ g, sg, b, t }) => (
  <group position={[sg * LX, 0, 0]} scale={[1 + b, 1 + b * 0.15, 1 + b * 0.08]}>
    <group position={[-sg * LX, 0, 0]}>
      <Zone g={g} t={t} />
    </group>
  </group>
);

// ------------------------------------------------------------------ objets
const OBJETS: Record<string, React.ReactNode> = {
  sac: (
    <group>
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[0.55, 0.62, 1.25]} />
        <meshBasicMaterial color="#26282E" />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.08, 0.5, 0.1]} />
        <meshBasicMaterial color="#14151A" />
      </mesh>
    </group>
  ),
};

/** Drapeau uni stylisé, flottant : bandes horizontales (`h`) ou verticales (`v`), aucun emblème, aucune croix. */
type Bandes = { sens: "h" | "v"; bandes: Array<[number, string]> };
const DRAPEAUX: Bandes[] = [
  { sens: "h", bandes: [[0.38, "#F2F2F2"], [0.24, "#C8202B"], [0.38, "#F2F2F2"]] }, // Angleterre stylisée : blanc, bande rouge
  { sens: "h", bandes: [[0.25, "#C8202B"], [0.5, "#F2C230"], [0.25, "#C8202B"]] }, // Espagne stylisée : rouge, jaune, rouge
  { sens: "v", bandes: [[1 / 3, "#1F8A46"], [1 / 3, "#F2F2F2"], [1 / 3, "#C8202B"]] }, // Italie : vert, blanc, rouge
];
const Drapeau: React.FC<{ p: V3; d: Bandes; T: number; t: Teinte; g: number }> = ({ p, d, T, t, g }) => {
  const L = 5.4;
  const H = 3.4;
  const N = 12;
  const tc = new THREE.Color(t[0], t[1], t[2]);
  const strips: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N;
    const x = u * L;
    const z = Math.sin(u * 5 - T * 5 + g) * 0.35 * u;
    const y0 = H * 0.06 * Math.sin(u * 3 - T * 4 + g) * u;
    if (d.sens === "v") {
      let acc = 0;
      let c = d.bandes[0][1];
      for (const [w, col] of d.bandes) {
        if (u >= acc && u < acc + w + 1e-6) c = col;
        acc += w;
      }
      strips.push(
        <mesh key={i} position={[x, y0, z]}>
          <boxGeometry args={[L / N + 0.02, H, 0.06]} />
          <meshBasicMaterial color={new THREE.Color(c).multiply(tc)} side={THREE.DoubleSide} />
        </mesh>,
      );
    } else {
      let acc = H / 2;
      d.bandes.forEach(([w, col], k) => {
        const hh = w * H;
        strips.push(
          <mesh key={`${i}-${k}`} position={[x, y0 + acc - hh / 2, z]}>
            <boxGeometry args={[L / N + 0.02, hh, 0.06]} />
            <meshBasicMaterial color={new THREE.Color(col).multiply(tc)} />
          </mesh>,
        );
        acc -= hh;
      });
    }
  }
  return (
    <group position={p}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.16, 2 * 9.2, 0.16]} />
        <meshBasicMaterial color={new THREE.Color(0.85 * t[0], 0.86 * t[1], 0.9 * t[2])} />
      </mesh>
      <mesh position={[0, 9.3, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshBasicMaterial color={new THREE.Color("#C9A45A").multiply(tc)} />
      </mesh>
      <group position={[0.08, 7.3, 0]}>{strips}</group>
    </group>
  );
};

/** Soulier doré générique (blocs) sur un socle sombre. */
const Soulier: React.FC<{ p: V3; allume: number; eclat: number }> = ({ p, allume, eclat }) => {
  const br = 0.32 + 0.9 * allume + 0.45 * eclat;
  const or = new THREE.Color(1.0 * br, 0.78 * br, 0.3 * br);
  const or2 = new THREE.Color(1.1 * br, 0.9 * br, 0.45 * br);
  const pieces: Array<[V3, V3, THREE.Color]> = [
    [[0, 0.1, 0], [1.6, 0.2, 0.62], or],
    [[-0.25, 0.42, 0], [1.0, 0.5, 0.58], or2],
    [[-0.55, 0.85, 0], [0.5, 0.55, 0.54], or2],
    [[0.45, 0.32, 0], [0.7, 0.28, 0.56], or],
    [[0.78, 0.22, 0], [0.3, 0.16, 0.5], or],
    [[-0.05, 0.69, 0], [0.5, 0.06, 0.5], or],
  ];
  return (
    <group position={p}>
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[1.9, 1.5, 1.4]} />
        <meshBasicMaterial color="#1B1C24" />
      </mesh>
      <mesh position={[0, 1.52, 0]}>
        <boxGeometry args={[2.0, 0.06, 1.5]} />
        <meshBasicMaterial color="#C9A23A" />
      </mesh>
      <group position={[0, 1.56, 0]} rotation={[0, -0.5, 0]} scale={[1.3, 1.3, 1.3]}>
        {pieces.map(([q, s, c], i) => (
          <mesh key={i} position={q}>
            <boxGeometry args={s} />
            <meshBasicMaterial color={c} />
          </mesh>
        ))}
      </group>
      {allume > 0.05 && <Lueur p={[0, 2.3, 0]} s={3.4 + 3 * eclat} c="#FFD27A" o={0.35 * allume + 0.4 * eclat} />}
    </group>
  );
};

// ------------------------------------------------------------------ incrustations
const Titres: React.FC<{ e: EtatConte; j: EtatJeu }> = ({ e, j }) => (
  <>
    {j.titres.map((t, i) => {
      if (t.o < 0.01) return null;
      const w = t.w ?? 0.42;
      const tex = t.dyn ? texLegendeDyn(t.dyn, { t: t.t, sous: t.sous }) : texLegende(t.t, t.sous);
      return <Incrust key={i} e={e} tex={tex} x={0} y={t.y ?? 0.3} w={w} h={(w * 16) / 9 / rapportLegende(!!t.sous)} o={t.o} />;
    })}
  </>
);

// ------------------------------------------------------------------ stade
const Stade: React.FC<{ j: EtatJeu; e: EtatConte; T: number }> = ({ j, e, T }) => {
  const z = stade();
  const t = j.teinte;
  const pr = j.projecteurs;
  const nuit = t[0] < 0.8;
  const pel = mul(t, 1 + 0.35 * pr * (nuit ? 1 : 0.3));
  const anneau = Array.from({ length: 28 }, (_, i) => {
    const p = bord(NR - 13, (i / 28) * 2 * PI, 0.3);
    return [p[0], H_TOIT - 2.3, p[2]] as V3;
  });
  const coins: V3[] = [[-88, H_TOIT, -62], [88, H_TOIT, -62], [-88, H_TOIT, 62], [88, H_TOIT, 62]];
  return (
    <>
      <Zone g={z.pelouse} t={pel} />
      <Zone g={z.lignes} t={pel} />
      <Zone g={z.tribunes} t={mul(t, 0.95)} />
      <Zone g={z.toit} t={t} />
      <Zone g={z.structure} t={t} />
      <Zone g={z.lumineux} t={[0.75 + 0.35 * pr, 0.75 + 0.35 * pr, 0.78 + 0.35 * pr]} />
      <Filet g={z.filetM} sg={-1} b={j.filet[0]} t={mul(pel, 1.05)} />
      <Filet g={z.filetP} sg={1} b={j.filet[1]} t={mul(pel, 1.05)} />
      {foule(j.foule).map((g, i) => {
        const y = j.foule === "bras" ? 0.3 * Math.abs(Math.sin(T * (3 + 0.5 * i) + i * 1.7)) : j.foule === "debout" ? 0.05 * Math.sin(T * 2.2 + i * 1.7) : 0.015 * Math.sin(T * 1.2 + i);
        return (
          <group key={i} position={[0, y, 0]}>
            <Zone g={g} t={mul(t, 0.88)} />
          </group>
        );
      })}
      <Ecran j={j} c={e} />
      {pr > 0.05 && anneau.map((p, i) => <Lueur key={i} p={p} s={7} c="#FFF6E4" o={0.5 * pr} />)}
      {pr > 0.5 && nuit && coins.map((p, i) => <Faisceau key={i} p={p} dir={[-p[0] * 0.8, -p[1], -p[2] * 0.8]} long={95} rayon={24} c="#F4ECD8" o={0.03 * pr} />)}
    </>
  );
};

// ------------------------------------------------------------------ le monde
export const MondeTurin: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const j = etatJeu(T, ev);
  const t = j.teinte;
  const dehors = j.decor !== "vest";
  const nuit = t[0] < 0.8;
  const hz: Teinte = nuit ? [0.42, 0.46, 0.62] : t[1] < 0.9 ? [1.12, 0.98, 1.0] : [1.18, 1.24, 1.32];
  return (
    <>
      {dehors && (
        <>
          <Zone g={ville().sol} t={t} />
          <Zone g={ville().murs} t={t} />
          <Zone g={ville().fenetres} t={nuit || t[1] < 0.9 ? [1.12, 1.05, 0.95] : mul(t, 0.95)} />
          <group position={[e.cam.pos[0], 0, e.cam.pos[2]]}>
            <ZoneNette g={alpes().roche} t={hz} />
            <ZoneNette g={alpes().neige} t={mul(hz, 1.12)} />
          </group>
          <Stade j={j} e={e} T={T} />
        </>
      )}
      {j.decor === "place" && (
        <>
          <Zone g={place().sol} t={t} />
          <Zone g={place().murs} t={t} />
          <Zone g={place().fenetres} t={mul(t, 0.95)} />
          {[[-30, -20], [20, 10], [-10, 30], [40, -30]].map(([x, zz], i) => (
            <Tache key={i} p={[PZ[0] + x, 0.07, PZ[2] + zz]} s={[26, 18]} c="#FFF4DA" o={0.1} />
          ))}
          {j.tram !== undefined && (
            <group position={[PZ[0] + TRAM_X, 0, j.tram]}>
              <Zone g={tram()} t={t} />
              {PHARES_TRAM.map((p, i) => (
                <Lueur key={i} p={p} s={1.8} c="#FFF2C8" o={0.6} />
              ))}
              <Ombre x={0} z={0} r={3} o={0.32} etire={6} />
            </group>
          )}
        </>
      )}
      {j.decor === "vest" && (
        <>
          <Zone g={vest().piece} t={t} />
          <Zone g={vest().mobilier} t={t} />
          <Zone g={vest().lum} t={[1.1, 1.1, 1.12]} />
          {[-11, 0, 11].map((x, i) => (
            <Lueur key={i} p={[VT[0] + x, 9.6, VT[2] - 0.4]} s={7} c="#F4F8FF" o={0.3} />
          ))}
          <mesh position={[PORTE_T[0] + 0.6, 2.6, PORTE_T[2]]} rotation={[0, -PI / 2, 0]}>
            <planeGeometry args={[3.2, 5.2]} />
            <meshBasicMaterial color="#FFF6E4" toneMapped={false} />
          </mesh>
          <Lueur p={[PORTE_T[0] - 1.5, 2.6, PORTE_T[2]]} s={7} c="#FFF6E4" o={0.35} />
        </>
      )}
      {/* ---------------- coupes, drapeaux, souliers */}
      {j.coupes.map((c, i) => (
        <Trophee key={i} p={c.p} forme={c.forme} allume={c.allume} eclat={c.eclat} echelle={c.echelle ?? 1} />
      ))}
      {j.drapeaux &&
        DRAPEAUX.map((d, i) => <Drapeau key={i} p={[DRAPEAUX_X[i], 0, DRAPEAUX_Z]} d={d} T={T} t={mul(t, 1.25)} g={i * 1.7} />)}
      {j.drapeaux && DRAPEAUX_X.map((x, i) => <Lueur key={`l${i}`} p={[x + 2.6, 7.3, DRAPEAUX_Z + 0.3]} s={9} c="#F4ECD8" o={0.12} />)}
      {j.souliers?.map((s, i) => <Soulier key={i} p={[DRAPEAUX_X[i], 0, SOULIERS_Z]} allume={s.allume} eclat={s.eclat} />)}
      {/* ---------------- ballons (et traînée) */}
      {j.balles.map((b, i) => (
        <React.Fragment key={i}>
          <Ballon p={b.p} T={b.T} roule={b.roule} lueur={b.lueur ?? 0} />
          {b.p[1] < 6 && <Ombre x={b.p[0]} z={b.p[2]} r={0.42} o={0.4} />}
        </React.Fragment>
      ))}
      {j.trainee?.map((p, i) => <Ballon key={`tr${i}`} p={p} T={j.balles[0]?.T ?? T} roule={2} opacite={0.32 - i * 0.08} />)}
      <Figures figs={j.figs} frame={frame} teinte={mul(t, j.decor === "vest" ? 1 : 1.04)} ombre={0.36} objets={OBJETS} />
      {/* poussière dorée dans les projecteurs (nuit) */}
      {nuit && j.drapeaux && (
        <PointsFn n={140} T={T} taille={0.3} couleur="#FFE2A8" opacite={0.45} fn={(i, tt, o) => {
          const a = (i * 0.618) % 1;
          o[0] = -16 + a * 32;
          o[1] = 0.5 + ((((i * 0.37) % 1) * 10 + tt * 0.35) % 10);
          o[2] = -12 + ((i * 0.13) % 1) * 14;
          return true;
        }} />
      )}
      <Titres e={e} j={j} />
    </>
  );
};

export const cielTurin = (e?: EtatConte) => e?.ciel ?? "#9CC4E4";
