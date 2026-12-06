/**
 * Lieu « quartier » — décor dynamique : ciel (soir / tempête / matin), lampadaires, fenêtres éclairées (la maison rouge s'éteint d'un coup), porte rouge à vantail mobile
 * (poignée qui s'agite, serrure, clé côté salon), plaques « ne jamais fermer à clé », inscription lumineuse mot à mot sur le mur du salon, pluie et éclairs,
 * maison disparue (opacité), poussière dorée, plan de coupe sur l'écran du téléphone (viseur, galerie, vieille photo).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Bloc, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Ciel, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { construirePlace, type ZonesQuartier } from "./monde";
import { texCiel, texPlaque, texInscription, texEcran, ECRAN } from "./toile";
import { PersosQuartier } from "./persos";
import { eclair, PI, PORTE, INSCR, PHONE_P, ROUGE, H_LAMPE, Z_FAC, alea, ambDe, angleDePorte, cleTournee, lumieresMaison, type Amb, type V3 } from "./repere";

const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;

export const fondQuartier = (a: Amb) => ({ soir: "#2A2250", tempete: "#323C48", matin: "#EBD2A8" }[a]);

const TS: Record<Amb, { sol: Teinte; fen: Teinte; lum: Teinte; perso: Teinte; salon: Teinte }> = {
  soir: { sol: [0.52, 0.6, 1.02], fen: [1.9, 1.5, 0.85], lum: [1.6, 1.45, 1.2], perso: [0.88, 0.94, 1.14], salon: [1.5, 1.2, 0.82] },
  tempete: { sol: [0.34, 0.4, 0.56], fen: [1.3, 1.05, 0.7], lum: [1.3, 1.15, 1.0], perso: [0.62, 0.68, 0.85], salon: [1.3, 1.05, 0.75] },
  matin: { sol: [1.08, 1.0, 0.92], fen: [0.85, 0.75, 0.55], lum: [1.0, 0.9, 0.75], perso: [1.12, 1.02, 0.92], salon: [1.1, 0.95, 0.75] },
};

// ------------------------------------------------------------------ Particules locales
type Fn = (i: number, T: number, out: V3) => boolean;
const Pts: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn }> = ({ n, T, taille, couleur, opacite, additif = true, fn }) => {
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
      else att.setXYZ(i, 0, -500, 0);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={7}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={false} />
    </points>
  );
};

/** Pluie : traits qui tombent autour de la caméra. */
const Pluie: React.FC<{ T: number; cam: V3; n?: number }> = ({ T, cam, n = 520 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const x = cam[0] + (alea(i * 3) - 0.5) * 70;
      const z = cam[2] + (alea(i * 5 + 1) - 0.5) * 70;
      const v = 38 + alea(i * 7) * 14;
      const y = ((alea(i * 11) * 40 - T * v) % 40 + 40) % 40;
      att.setXYZ(i * 2, x, y, z);
      att.setXYZ(i * 2 + 1, x + 0.35, y + 1.7, z);
    }
    att.needsUpdate = true;
  });
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={8}>
      <lineBasicMaterial color="#B8C8E8" transparent opacity={0.45} depthWrite={false} fog={false} />
    </lineSegments>
  );
};

// ------------------------------------------------------------------ Ciel
const CielMonde: React.FC<{ a: Amb; cam: V3 }> = ({ a, cam }) => (
  <group position={cam}>
    <mesh position={[0, 120, 0]} renderOrder={-30}>
      <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
      <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
    {a === "soir" && <Ciel etoiles lune={[150, 120, -320]} rayonLune={22} couleurLune="#F2F0E4" />}
    {a === "matin" && (
      <>
        <sprite position={[-300, 50, -150]} scale={[420, 300, 1]} renderOrder={-24}>
          <spriteMaterial map={halo()} color="#FFE2B0" transparent opacity={0.8} depthWrite={false} fog={false} />
        </sprite>
      </>
    )}
    {Array.from({ length: 10 }, (_, i) => (
      <sprite key={i} position={[Math.sin(i * 1.3 + 0.4) * 320, 70 + alea(i) * 90, Math.cos(i * 1.3 + 0.4) * 320 * (i % 2 ? 1 : -1) - 40]} scale={[190 + alea(i + 5) * 150, 36 + alea(i + 7) * 24, 1]} renderOrder={-26}>
        <spriteMaterial map={halo()} color={a === "soir" ? "#3A3F8A" : a === "tempete" ? "#232A34" : i % 2 ? "#FFD9B8" : "#E8DCD0"} transparent opacity={a === "tempete" ? 0.75 : 0.45} depthWrite={false} fog={false} />
      </sprite>
    ))}
  </group>
);

// ------------------------------------------------------------------ La porte rouge (vantail mobile)
const Porte: React.FC<{ T: number; ev: Record<string, number>; lum: number }> = ({ T, ev, lum }) => {
  const ang = angleDePorte(T, ev);
  const secoue = T >= ev["quartier.essaie"] && T < ev["quartier.verrou"] + 0.4 ? Math.max(0, Math.sin(T * 13)) : 0;
  const poignee = secoue * 0.5;
  const cle = cleTournee(T, ev);
  const rouge = "#BE2F2B";
  const rougeF = "#972320";
  const inter = lum > 0.3 ? "#B88A5E" : "#4A3A30";
  const laiton = "#D9B050";
  const w = PORTE.w;
  const yS = PORTE.serrureY;
  return (
    <group position={[PORTE.x0, 0.12, PORTE.z - 0.15]} rotation={[0, ang + secoue * 0.006, 0]}>
      {/* vantail : face rue rouge, face salon bois */}
      <Bloc p={[w / 2, PORTE.h / 2, 0.05]} s={[w, PORTE.h, 0.1]} c={rouge} brut />
      <Bloc p={[w / 2, PORTE.h / 2, -0.05]} s={[w, PORTE.h, 0.1]} c={inter} brut />
      <mesh position={[1.05, 3.55, 0.135]}>
        <planeGeometry args={[0.86, 1.07]} />
        <meshBasicMaterial map={texPlaque()} toneMapped={false} />
      </mesh>
      {/* panneaux moulurés */}
      {[0.55, 2.6].map((y) => (
        <Bloc key={y} p={[w / 2, y + (y < 1 ? 0.6 : 0.8), 0.11]} s={[w - 0.7, y < 1 ? 1.2 : 1.6, 0.04]} c={rougeF} brut />
      ))}
      {/* serrure : platine, trou de clé, poignée */}
      <Bloc p={[PORTE.poigneeX, yS, 0.13]} s={[0.55, 1.15, 0.05]} c="#B8903A" brut />
      <Bloc p={[PORTE.poigneeX, yS + 0.32, 0.17]} s={[0.12, 0.22, 0.03]} c="#1A1410" brut />
      <group position={[PORTE.poigneeX, PORTE.poigneeY - 0.15, 0.2]} rotation={[0, 0, -poignee]}>
        <Bloc p={[0, 0, 0]} s={[0.18, 0.2, 0.16]} c={laiton} brut />
        <Bloc p={[-0.28, -0.04, 0.05]} s={[0.55, 0.12, 0.1]} c={laiton} brut />
      </group>
      <Bloc p={[w - 0.05, yS, -0.02]} s={[0.12, 0.45, 0.2]} c="#B8903A" brut />
      {/* face salon : serrure et clé */}
      <Bloc p={[PORTE.poigneeX, yS, -0.13]} s={[0.55, 0.95, 0.05]} c="#B8903A" brut />
      <group position={[PORTE.poigneeX, yS + 0.05, -0.2]} rotation={[0, 0, cle * PI * 0.5]}>
        <Bloc p={[0, 0, 0]} s={[0.1, 0.1, 0.14]} c={laiton} brut />
        <Bloc p={[0, 0.3, -0.04]} s={[0.12, 0.6, 0.06]} c={laiton} brut />
        <Bloc p={[0, 0.65, -0.04]} s={[0.34, 0.26, 0.07]} c={laiton} brut />
      </group>
      <Bloc p={[w - 0.5, yS - 0.4, -0.15]} s={[0.12, 0.5, 0.06]} c="#444450" brut />
    </group>
  );
};

/** Plaque « ne jamais fermer sa maison à clé » sur chaque porte proche. */
const Plaque: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <mesh position={[p[0] + Math.sin(ry) * 0.3, 3.0, p[2] + Math.cos(ry) * 0.3]} rotation={[0, ry, 0]}>
    <planeGeometry args={[0.7, 0.88]} />
    <meshBasicMaterial map={texPlaque()} toneMapped={false} />
  </mesh>
);

// ------------------------------------------------------------------ Plan de coupe : l'écran du téléphone
const Telephone3D: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const [cx, , cz] = PHONE_P;
  const mode = T < ev["quartier.tel"] ? 0 : T < ev["quartier.vieille"] ? 1 : 2;
  const k = mode === 1 ? sm((T - ev["quartier.tel"]) / (ev["quartier.vieille"] - ev["quartier.tel"])) : mode === 2 ? sm((T - ev["quartier.vieille"]) / 2.4) : 0;
  const flash = mode === 0 && T >= ev["quartier.photo"] ? Math.max(0, 1 - (T - ev["quartier.photo"]) / 0.3) : 0;
  const tex = texEcran(mode, mode === 1 ? k : mode === 2 ? Math.min(1, k) : 0, flash);
  const sw = 3.2;
  const sh = (sw * ECRAN.h) / ECRAN.w;
  const sway = Math.sin(T * 1.3) * 0.02;
  return (
    <group position={[cx, 0, cz]}>
      <mesh position={[0, 3, -12]}>
        <planeGeometry args={[90, 50]} />
        <meshBasicMaterial color="#0E1430" />
      </mesh>
      <Lueur p={[-9, 5, -10]} s={14} c="#FFB060" o={0.5} />
      <Lueur p={[10, 1, -10]} s={12} c="#7A9CFF" o={0.4} />
      <Lueur p={[6, 9, -10]} s={9} c="#FFD590" o={0.35} />
      <Lueur p={[-12, -2, -10]} s={10} c="#FF8A6A" o={0.3} />
      <group position={[0, 3, 0]} rotation={[sway, -0.12 + sway, sway * 0.5]}>
        <Bloc p={[0, 0, -0.12]} s={[sw + 0.36, sh + 0.36, 0.22]} c="#16161C" brut />
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[sw, sh]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        {/* doigts qui tiennent le téléphone */}
        <Bloc p={[sw / 2 + 0.28, -0.7, 0.1]} s={[0.5, 0.42, 0.34]} c="#E8B890" brut />
        <Bloc p={[sw / 2 + 0.28, -0.15, 0.1]} s={[0.5, 0.42, 0.34]} c="#E8B890" brut />
        <Bloc p={[sw / 2 + 0.28, 0.4, 0.1]} s={[0.5, 0.42, 0.34]} c="#E8B890" brut />
        <Bloc p={[-sw / 2 - 0.28, -1.4, 0.1]} s={[0.55, 0.6, 0.34]} c="#E8B890" brut />
        <Bloc p={[0, -sh / 2 - 1.4, -0.3]} s={[sw + 0.4, 2.6, 0.5]} c="#E8B890" brut />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeQuartier: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones = useMemo<ZonesQuartier>(() => construirePlace(), []);
  const ev = data.ev;
  const cam = e.cam.pos;
  const amb = ((e.ambiance as Amb | undefined) ?? ambDe(T, ev)) as Amb;
  const ts = TS[amb];
  const d = zones.donnees;
  const telephone = Math.hypot(cam[0] - PHONE_P[0], cam[2] - PHONE_P[2]) < 200;
  const dist = (p: V3) => Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
  const lum = lumieresMaison(T, ev);
  const tintSalon: Teinte = [mel(0.2, ts.salon[0], lum), mel(0.22, ts.salon[1], lum), mel(0.38, ts.salon[2], lum)];
  const storm = amb === "tempete";
  const orage = eclair(T, ev);
  const tSol: Teinte = storm ? [ts.sol[0] + orage * 1.6, ts.sol[1] + orage * 1.6, ts.sol[2] + orage * 1.5] : ts.sol;

  // maison disparue : visible dans la tempête, puis se dissout à « disparu »
  const opFant = amb === "tempete" ? 1 : amb === "matin" ? 1 - sm((T - (ev["quartier.disparait"] - 0.3)) / 0.9) : 0;
  const fantomeT = useMemo(() => new THREE.Color(), []);
  fantomeT.setRGB(tSol[0], tSol[1], tSol[2]);

  // inscription : mot à mot
  const mots = [0, 1, 2, 3, 4].map((i) => sm((T - ev[`quartier.mots${i}`]) / 0.5));
  const lueurMur = sm((T - ev["quartier.inscr"]) / 1.2);
  const lampes = d.lampes.filter((p) => dist(p) < 90);
  const fens = d.fenetres.filter((f) => dist(f.p) < 70);
  const plaques = d.portes.filter((p) => p.maison !== 900 && p.maison !== 999 && dist(p.p) < 40);
  const tPorteRouge = Math.max(0, 1 - sm((T - ev["quartier.ouvre"]) / 0.001)); // (non utilisé : la porte est toujours dessinée)
  void tPorteRouge;

  return (
    <>
      <CielMonde a={amb} cam={cam} />
      {!telephone && (
        <>
          <Zone g={zones.sol} t={tSol} />
          <Zone g={zones.fen} t={ts.fen} />
          <Zone g={zones.lum} t={ts.lum} />
          <Zone g={zones.salon} t={tintSalon} />
          {opFant > 0.01 && (
            <>
              <mesh geometry={zones.lot} renderOrder={1}>
                <meshBasicMaterial vertexColors color={fantomeT} transparent opacity={opFant} depthWrite={opFant > 0.99} />
              </mesh>
              <mesh geometry={zones.lotFen} renderOrder={1}>
                <meshBasicMaterial vertexColors color={new THREE.Color().setRGB(ts.fen[0], ts.fen[1], ts.fen[2])} transparent opacity={opFant} depthWrite={opFant > 0.99} />
              </mesh>
            </>
          )}

          <Porte T={T} ev={ev} lum={lum} />
          {plaques.map((p, i) => <Plaque key={i} p={[p.p[0], 0, p.p[2]]} ry={p.ry} />)}

          {/* inscription sur le mur du salon */}
          <mesh position={INSCR.p} renderOrder={3}>
            <planeGeometry args={[INSCR.w, INSCR.h]} />
            <meshBasicMaterial map={texInscription(mots)} transparent toneMapped={false} depthWrite={false} />
          </mesh>
          {T > ev["quartier.inscr"] - 0.2 && <Lueur p={[INSCR.p[0], INSCR.p[1], INSCR.p[2] + 1.2]} s={mel(6, 15, lueurMur)} c="#FFD590" o={0.15 + 0.4 * Math.max(...mots) * (0.6 + 0.4 * lueurMur)} />}

          {/* lampadaires : halo, noyau, flaque */}
          {lampes.map((p, i) => {
            const flick = storm ? 0.6 + 0.4 * Math.sin(T * 17 + i * 5) * Math.sin(T * 7 + i) : 0.9 + 0.1 * Math.sin(T * 5 + i * 2);
            const f = amb === "matin" ? 0.25 : flick;
            const s = p[2] < 0 ? 1 : -1;
            const q: V3 = [p[0], H_LAMPE - 0.4, p[2] + s * 1.2];
            return (
              <group key={i}>
                <Lueur p={q} s={storm ? 10 : 13} c={amb === "soir" ? "#FFC878" : amb === "tempete" ? "#C8D8FF" : "#FFE0B0"} o={0.62 * f} />
                <Lueur p={q} s={3.6} c="#FFF2D0" o={Math.min(1, f)} />
                <Tache p={[p[0], 0.1, p[2] + s * 1.2]} s={[22, 22]} c="#FFC878" o={(amb === "matin" ? 0.1 : 0.34) * f} />
              </group>
            );
          })}

          {/* fenêtres allumées (lueurs) */}
          {fens.slice(0, 50).map((f, i) => (
            <Lueur key={i} p={f.p} s={6.5} c="#FFBE70" o={(amb === "matin" ? 0.18 : 0.5) * (f.rouge ? lum : 1)} />
          ))}
          {lum > 0.02 && <Lueur p={[0, 3.5, -14]} s={22} c="#FFBE70" o={0.26 * lum} />}

          {/* brume basse et poussière de lumière */}
          <Pts n={46} T={T} taille={amb === "matin" ? 12 : 9} couleur={amb === "matin" ? "#FFE8C8" : "#8FA0E8"} opacite={amb === "matin" ? 0.16 : 0.1} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 100 + Math.sin(t * 0.2 + i) * 5;
            o[1] = 0.8 + alea(i * 5) * 3;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 100 + Math.cos(t * 0.17 + i * 1.3) * 5;
            return true;
          }} />
          <Pts n={44} T={T} taille={0.3} couleur={amb === "matin" ? "#FFF0C0" : "#FFE6B0"} opacite={0.55} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3 + 9) - 0.5) * 44 + Math.sin(t * 0.5 + i * 1.7) * 2;
            o[1] = 0.6 + alea(i * 5 + 4) * 8 + Math.sin(t * 0.9 + i) * 0.6;
            o[2] = cam[2] + (alea(i * 7 + 6) - 0.5) * 44 + Math.cos(t * 0.45 + i * 1.3) * 2;
            return true;
          }} />
          {/* la maison qui se dissout : poussière dorée qui monte */}
          {T > ev["quartier.disparait"] - 0.4 && T < ev["quartier.disparait"] + 3.5 && (
            <Pts n={90} T={T} taille={0.7} couleur="#FFD890" opacite={0.8} fn={(i, t, o) => {
              const u = t - (ev["quartier.disparait"] - 0.4);
              o[0] = -19 + (alea(i * 3) - 0.5) * 10;
              o[1] = 0.5 + ((alea(i * 5) * 8 + u * (1.5 + alea(i * 7) * 2)) % 11);
              o[2] = -14 + (alea(i * 11) - 0.5) * 8;
              return true;
            }} />
          )}
          {storm && <Pluie T={T} cam={cam} />}
        </>
      )}
      {telephone && <Telephone3D T={T} ev={ev} />}
      <PersosQuartier data={data} T={T} frame={frame} cam={cam} amb={amb} teinte={ts.perso} />
    </>
  );
};
