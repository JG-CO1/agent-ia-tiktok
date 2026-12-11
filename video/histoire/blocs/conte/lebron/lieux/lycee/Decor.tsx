/**
 * Lieu « lycee » (vidéo LeBron) — décor dynamique. Ne dessine QUE l'espace du plan courant (gymnase, façade, terrain de football ou studio) :
 * foule qui bondit selon l'agitation, flashs, bannières « CHAMPION » qui se déroulent, tableau de score stylisé, ballon, filets, trophées, confettis,
 * cadre de couverture fictive « THE CHOSEN ONE », ballon ovale, projecteurs de la ville au loin, personnages (poses de histoire.ts).
 */
import React, { useMemo } from "react";
import type { V3 } from "../../../../geo";
import { Bloc, type Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Anneau, Balle, Carton, CielDeg, PointsFn, Persos, Trophee, apparait, texCielDeg, type Retouche } from "../../outils-b/outils";
import { alea, k01, loc } from "../../outils-b/pure";
import { R_BALLE } from "../../../../ville/lieux";
import {
  BANNIERES, BANC, CADRE, PHOTOGRAPHES, OFF_F, OFF_S, OFF_T, RIM, RIM_O, TABLE, H_TABLE, agitation, balleGym, ballonOvale, etatFig, etatLbj, facadeSoir, gymVide, zoneDe, type Etat,
} from "./histoire";
import { GYM, construireLycee } from "./monde";
import { texBanniere, texChosen, texDraft2003, texTableau } from "./toile";

type Ev = Record<string, number>;
const A = 0.07;

/** Objets tenus (repère de la main droite : origine au bout de la main, y vers le bas). */
const Appareil: React.FC = () => (
  <>
    <Bloc p={[0, -0.05, 0.12]} s={[0.5, 0.38, 0.34]} c="#16161A" />
    <Bloc p={[0, -0.05, 0.38]} s={[0.24, 0.24, 0.3]} c="#2A2A30" />
  </>
);
const Carnet: React.FC = () => <Bloc p={[0, -0.02, 0.16]} s={[0.36, 0.05, 0.46]} c="#F4F1E6" />;
const Ovale: React.FC<{ p?: V3; ry?: number; rx?: number }> = ({ p = [0, -0.08, 0.1], ry = 0, rx = 0 }) => (
  <group position={p} rotation={[rx, ry, 0]}>
    <mesh scale={[0.2, 0.2, 0.36]}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color="#7A3E1E" />
    </mesh>
    <mesh position={[0, 0.19, 0]} scale={[0.03, 0.02, 0.2]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#F4F1E6" />
    </mesh>
  </group>
);

/** Flashs d'appareils dans une zone rectangulaire (fréquence selon l'agitation). */
const Flashs: React.FC<{ T: number; n: number; x: [number, number]; y: [number, number]; z: [number, number]; taux: number; graine: number }> = ({ T, n, x, y, z, taux, graine }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const f = (((T * (0.5 + alea(i + graine) * 0.7) * (0.4 + taux) + alea(i * 3 + graine) * 10) % 1) + 1) % 1;
      if (f > 0.06 || alea(i * 7 + graine) > 0.25 + 0.75 * taux) return null;
      const p: V3 = [x[0] + alea(i * 5 + graine) * (x[1] - x[0]), y[0] + alea(i * 11 + graine) * (y[1] - y[0]), z[0] + alea(i * 13 + graine) * (z[1] - z[0])];
      return <Lueur key={i} p={p} s={3.2 * (1 - f * 12)} c="#FFFFFF" o={0.95} />;
    })}
  </>
);

/** Étoiles autour de la caméra (nuit). */
const Etoiles: React.FC<{ cam: V3; T: number; o: number }> = ({ cam, T, o }) => (
  <PointsFn n={160} T={T} taille={1.3} couleur="#FFFFFF" opacite={o} fn={(i, _t, out) => {
    const a = alea(i + 3) * Math.PI * 2;
    const h = 0.12 + alea(i + 7) * 0.85;
    const r = 380;
    out[0] = cam[0] + Math.cos(a) * Math.cos(h * 1.4) * r;
    out[1] = cam[1] + Math.sin(h * 1.4) * r * 0.6 + 20;
    out[2] = cam[2] + Math.sin(a) * Math.cos(h * 1.4) * r;
    return true;
  }} />
);

export const MondeLycee: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireLycee(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const zone = zoneDe(T, ev);
  const lb = etatLbj(T, ev);
  const etats = new Map<string, Etat>();
  const etat = (id: string, t: number): Etat => {
    if (t !== T) return id === "lycee.lbj" ? etatLbj(t, ev) : etatFig(id, t, ev);
    let s = etats.get(id);
    if (!s) {
      s = id === "lycee.lbj" ? lb : etatFig(id, T, ev);
      etats.set(id, s);
    }
    return s;
  };
  const vide = gymVide(T, ev);
  const soir = facadeSoir(T, ev);
  const teinteZone: Teinte = zone === "gym" ? (vide ? [0.62, 0.66, 0.78] : [1.02, 1.0, 0.98]) : zone === "facade" ? (soir ? [0.66, 0.62, 0.8] : [1.06, 1.02, 0.96]) : zone === "foot" ? [0.8, 0.86, 1.0] : [1.04, 1.0, 0.96];

  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    const s = etat(id, t);
    if (s.cache) return { cache: true };
    const mainD = s.objet === "appareil" ? <Appareil /> : s.objet === "carnet" ? <Carnet /> : s.objet === "ovale" ? <Ovale /> : undefined;
    return { p: s.p, ry: s.ry, pose: s.pose, emotion: s.emotion, echelle: s.echelle, mainD, ombre: s.p[1] < 0.3 };
  };
  const ballonSous = lb.objet === "ballon-sous" ? loc(lb.p, lb.ry, lb.echelle ?? 1, [-0.86, 1.38, 0.3]) : null;

  return (
    <>
      {zone === "gym" && <Gym z={z} T={T} ev={ev} t={teinteZone} vide={vide} lb={lb} cam={cam} />}
      {zone === "facade" && <Facade z={z} T={T} ev={ev} t={teinteZone} soir={soir} cam={cam} />}
      {zone === "foot" && <Foot z={z} T={T} ev={ev} t={teinteZone} cam={cam} />}
      {zone === "studio" && <Studio z={z} T={T} ev={ev} t={teinteZone} cam={cam} />}
      {ballonSous && <Balle p={ballonSous} T={0} />}
      {zone === "facade" && soir && (
        <Carton cam={e.cam} tex={texDraft2003()} aspect={1300 / 260} h={0.12} y={0.17} o={apparait(T, ev.lycee_2003, ev.lycee_monte - 0.08, 0.3)} s={1 + 0.1 * (1 - k01(T, ev.lycee_2003, ev.lycee_2003 + 0.5))} />
      )}
      <Persos lieu="lycee" data={data} T={T} frame={frame} cam={cam} teinte={() => teinteZone} retouche={retouche} portee={900} />
    </>
  );
};

// ======================================================================== GYMNASE
const Gym: React.FC<{ z: ReturnType<typeof construireLycee>; T: number; ev: Ev; t: Teinte; vide: boolean; lb: Etat; cam: V3 }> = ({ z, T, ev, t, vide, lb, cam }) => {
  const ag = agitation(T, ev);
  const bond = (i: number) => {
    const ph = i * 2.1;
    const debout = Math.max(0, (ag - 0.5) * 2);
    return 0.55 * debout + Math.max(0, Math.sin(T * (5.2 + i * 0.8) + ph)) * (0.08 + 0.5 * ag);
  };
  const bg = balleGym(T, ev);
  const balle = lb.balle ?? bg.balle;
  const swishEst = lb.balle ? lb.swish ?? -1 : bg.swish;
  const lampes: Teinte = vide ? [0.9, 0.85, 0.8] : [2.1, 2.0, 1.75];
  // bannières : enroulées avant les titres, déroulées ensuite
  const deroule = (i: number) => (T < ev.lycee_ban - A ? 0 : k01(T, [ev.lycee_b1, ev.lycee_b2, ev.lycee_b3][i] - 0.15, [ev.lycee_b1, ev.lycee_b2, ev.lycee_b3][i] + 0.75));
  const titres = T >= ev.lycee_ban - A && T < ev.lycee_troph - A;
  const trophees = T >= ev.lycee_troph - A && T < ev.lycee_studio - A;
  const phaseTab = Math.floor(T * 1.5) % 4;
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("lbj-gym", ["#0B140F", "#0B140F", "#0B140F", "#0B140F"])} />
      <Zone g={z.gym} t={t} />
      <Zone g={z.gymLampes} t={lampes} />
      {!vide && z.foule.map((g, i) => (
        <group key={i} position={[0, bond(i), 0]}>
          <Zone g={g} t={[t[0] * 0.96, t[1] * 0.96, t[2] * 0.98]} />
        </group>
      ))}
      {trophees && <Zone g={z.table} t={t} />}
      {/* paniers et ballon */}
      <Anneau p={RIM} swish={swishEst} ry={0} couleur="#E8862A" />
      <Anneau p={RIM_O} swish={-1} ry={Math.PI} couleur="#E8862A" />
      {balle && (
        <>
          <Balle p={balle} T={T} />
          <Ombre x={balle[0]} z={balle[2]} r={R_BALLE * 1.1} o={Math.max(0.1, 0.4 - balle[1] * 0.05)} />
        </>
      )}
      {/* bannières dorées « CHAMPION » (mur nord) : tringle, puis toile qui se déroule */}
      {BANNIERES.x.map((x, i) => {
        const u = deroule(i);
        return (
          <group key={i}>
            <mesh position={[x, BANNIERES.haut + 0.12, BANNIERES.z + 0.25]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.16, 0.16, BANNIERES.l + 0.6, 8]} />
              <meshBasicMaterial color="#C9962A" />
            </mesh>
            {u > 0.01 && (
              <mesh position={[x, BANNIERES.haut - (BANNIERES.h * u) / 2, BANNIERES.z + 0.22]} scale={[BANNIERES.l, BANNIERES.h * u, 1]}>
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial map={texBanniere()} transparent alphaTest={0.5} toneMapped={false} color={vide ? "#B0B0B8" : "#FFFFFF"} />
              </mesh>
            )}
            {u > 0.01 && u < 1 && <Lueur p={[x, BANNIERES.haut - BANNIERES.h * u, BANNIERES.z + 0.8]} s={5} c="#FFE08A" o={0.7 * (1 - u)} />}
            {titres && u > 0.98 && <Lueur p={[x, BANNIERES.haut - BANNIERES.h * 0.45, BANNIERES.z + 1]} s={11} c="#FFD36A" o={0.22 + 0.08 * Math.sin(T * 3 + i)} />}
          </group>
        );
      })}
      {/* tableau de score stylisé (mur ouest) */}
      <mesh position={[-GYM.x + 0.75, 15.5, -9]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10.2, 4.8]} />
        <meshBasicMaterial map={texTableau(phaseTab)} toneMapped={false} color={vide ? "#606060" : "#FFFFFF"} />
      </mesh>
      {/* lumière : halos des lampes, faisceaux, taches au sol ; porte du couloir */}
      {[-21, -7, 7, 21].map((x) => [-18, -3, 12].map((zz) => <Lueur key={`${x}_${zz}`} p={[x, GYM.h - 1.8, zz]} s={9} c="#FFF2CF" o={vide ? 0.06 : 0.3} />))}
      {!vide && [-14, 0, 14].map((x, i) => <Faisceau key={i} p={[x, GYM.h - 1.4, 1]} dir={[0.05 * (i - 1), -1, 0.1]} long={21} rayon={6} c="#FFF0C8" o={0.035} />)}
      <Tache p={[0, 0.12, 0]} s={[46, 26]} c="#FFF0C8" o={vide ? 0.04 : 0.16} />
      <Lueur p={[-GYM.x + 1.2, 3.2, 7]} s={8} c="#FFE6A8" o={0.45} />
      {vide && (
        <>
          <Faisceau p={[BANC[0], GYM.h - 1.4, BANC[2] - 2]} dir={[0, -1, 0.12]} long={22} rayon={4.5} c="#FFE9B8" o={0.1} />
          <Tache p={[BANC[0], 0.13, BANC[2] - 0.6]} s={[9, 7]} c="#FFE9B8" o={0.4} />
          <Lueur p={[BANC[0], GYM.h - 1.6, BANC[2] - 2]} s={6} c="#FFF2CF" o={0.6} />
        </>
      )}
      {/* flashs des gradins et des photographes */}
      {!vide && (
        <>
          <Flashs T={T} n={26} x={[-26, 26]} y={[3, 11]} z={[-29, -15]} taux={ag} graine={1} />
          <Flashs T={T} n={12} x={[-26, 26]} y={[3, 7]} z={[21, 28]} taux={ag} graine={2} />
          <Flashs T={T} n={6} x={[23.6, 24.8]} y={[1.3, 1.9]} z={[-6, 6]} taux={Math.min(1, ag + 0.2)} graine={3} />
        </>
      )}
      {/* confettis or et vert pendant les titres */}
      {titres && (["#E8C14A", "#1F5A3A", "#F4F1E6"] as const).map((c, k) => (
        <PointsFn key={c} n={90} T={T} taille={0.42} couleur={c} opacite={0.95} additif={false} fn={(i, tt, o) => {
          const u = (((tt - ev.lycee_ban) * (2.6 + alea(i + k * 50) * 2.0) + alea(i * 3 + k) * 22) % 22 + 22) % 22;
          o[0] = -14 + alea(i * 5 + k) * 28 + Math.sin(tt * 2 + i) * 0.8;
          o[1] = 21 - u;
          o[2] = -8 + alea(i * 7 + k) * 18 + Math.cos(tt * 1.7 + i) * 0.8;
          return true;
        }} />
      ))}
      {/* trois trophées de meilleur joueur (petits, génériques) qui s'allument un par un */}
      {trophees && [-2.5, 0, 2.5].map((dx, i) => (
        <Trophee key={i} p={[TABLE[0] + dx, H_TABLE, TABLE[2]]} allume={k01(T, [ev.lycee_t1, ev.lycee_t2, ev.lycee_t3][i] - 0.05, [ev.lycee_t1, ev.lycee_t2, ev.lycee_t3][i] + 0.25)} echelle={0.36} />
      ))}
      {/* poussière dans la lumière */}
      <PointsFn n={90} T={T} taille={0.12} couleur="#FFF1C4" opacite={vide ? 0.4 : 0.25} fn={(i, tt, o) => {
        o[0] = -20 + alea(i + 3) * 40;
        o[1] = 1 + ((alea(i + 70) * 14 - tt * 0.15) % 14 + 14) % 14;
        o[2] = -10 + alea(i + 19) * 24;
        return true;
      }} />
    </>
  );
};

// ======================================================================== FAÇADE
const Facade: React.FC<{ z: ReturnType<typeof construireLycee>; T: number; ev: Ev; t: Teinte; soir: boolean; cam: V3 }> = ({ z, T, ev, t, soir, cam }) => {
  const [ox, , oz] = OFF_F;
  const nuit = soir ? k01(T, ev.lycee_monte - 0.5, ev.lycee_monte + 3) : 0;
  const fen: Teinte = soir ? [1.45, 1.12, 0.62] : [0.55, 0.66, 0.82];
  return (
    <>
      <CielDeg cam={cam} tex={soir ? texCielDeg("lbj-crepuscule", ["#0A0F2A", "#232A5A", "#7A4A6A", "#E4874A"]) : texCielDeg("lbj-apresmidi", ["#4C82C2", "#8DB9E2", "#EAD7A8", "#F4DDB2"])} />
      {soir && <Etoiles cam={cam} T={T} o={0.35 + 0.5 * nuit} />}
      <Zone g={z.facade} t={t} />
      <Zone g={z.facadeFen} t={fen} />
      {soir && (
        <>
          <Zone g={z.ville} t={[0.7, 0.7, 0.85]} />
          <Zone g={z.villeFen} t={[1.6, 1.3, 0.8]} />
          {/* projecteurs qui balaient le ciel au-dessus de la ville (la draft) */}
          {[-70, -25, 20, 65].map((x, i) => (
            <Faisceau key={i} p={[ox + x, 0, oz + 190]} dir={[Math.sin(T * 0.5 + i * 1.7) * 0.35, 1, -0.15 + Math.cos(T * 0.37 + i) * 0.12]} long={230} rayon={16} c="#DCE6FF" o={0.05 + 0.07 * nuit} />
          ))}
          {[-70, -25, 20, 65].map((x, i) => <Lueur key={`l${i}`} p={[ox + x, 4, oz + 190]} s={22} c="#DCE6FF" o={0.35 * nuit + 0.1} />)}
          {/* réverbères et lanternes allumés, porte éclairée */}
          {[8, 18, 28, 38].map((zz) => [-1, 1].map((s) => <Lueur key={`${zz}_${s}`} p={[ox + s * 3.4, 4.5, oz + zz]} s={3.2} c="#FFD98A" o={0.7} />))}
          {[8, 18, 28, 38].map((zz) => <Tache key={zz} p={[ox, 0.1, oz + zz]} s={[10, 6]} c="#FFD98A" o={0.18} />)}
          <Lueur p={[ox, 2.8, oz + 1.2]} s={7} c="#FFD98A" o={0.45} />
          <Tache p={[ox, 0.12, oz + 3.5]} s={[8, 5]} c="#FFD98A" o={0.3} />
        </>
      )}
      {!soir && <Lueur p={[ox - 60, 40, oz - 80]} s={60} c="#FFF2C8" o={0.25} />}
    </>
  );
};

// ======================================================================== FOOTBALL
const Foot: React.FC<{ z: ReturnType<typeof construireLycee>; T: number; ev: Ev; t: Teinte; cam: V3 }> = ({ z, T, ev, t, cam }) => {
  const [tx, , tz] = OFF_T;
  const ov = ballonOvale(T, ev);
  const joie = k01(T, ev.lycee_prise, ev.lycee_prise + 0.4);
  const bond = joie * (0.3 + 0.25 * Math.max(0, Math.sin(T * 7)));
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("lbj-foot", ["#03050C", "#0A1024", "#18233E", "#2A3550"])} />
      <Etoiles cam={cam} T={T} o={0.3} />
      <Zone g={z.foot} t={t} />
      <Zone g={z.footLampes} t={[2.4, 2.3, 2.1]} />
      <group position={[0, bond, 0]}>
        <Zone g={z.footFoule} t={[t[0] * 0.85, t[1] * 0.85, t[2] * 0.9]} />
      </group>
      {[[-42, -46], [42, -46], [-42, 40], [42, 40]].map(([x, zz], i) => (
        <group key={i}>
          <Lueur p={[tx + x, 28.6, tz + zz + (zz < 0 ? 1 : -1)]} s={22} c="#FFF4D6" o={0.55} />
          <Faisceau p={[tx + x, 28, tz + zz]} dir={[-x * 0.02, -1, -zz * 0.022]} long={42} rayon={16} c="#FFF4D6" o={0.04} />
        </group>
      ))}
      <Tache p={[tx, 0.1, tz]} s={[110, 60]} c="#FFF4D6" o={0.12} />
      <Flashs T={T} n={14} x={[tx - 40, tx + 40]} y={[2.5, 8.5]} z={[tz - 44, tz - 32]} taux={0.3 + joie * 0.6} graine={9} />
      {ov && <Ovale p={ov.p} ry={ov.ry} rx={T * 9} />}
      <PointsFn n={60} T={T} taille={0.18} couleur="#FFF4D6" opacite={0.25} fn={(i, tt, o) => {
        o[0] = tx - 30 + alea(i + 3) * 60;
        o[1] = 1 + ((alea(i + 70) * 10 - tt * 0.3) % 10 + 10) % 10;
        o[2] = tz - 10 + alea(i + 19) * 24;
        return true;
      }} />
    </>
  );
};

// ======================================================================== STUDIO
const Studio: React.FC<{ z: ReturnType<typeof construireLycee>; T: number; ev: Ev; t: Teinte; cam: V3 }> = ({ z, T, ev, t, cam }) => {
  const [sx, , sz] = OFF_S;
  const seance = T < ev.lycee_cover2 - A;
  const kf = k01(T, ev.lycee_cadre - 0.25, ev.lycee_cadre + 0.45);
  const cadreVisible = T >= ev.lycee_cover - A;
  const yc = CADRE.c[1] + 6.5 * (1 - kf);
  const atterri = Math.max(0, 1 - Math.abs(T - (ev.lycee_cadre + 0.45)) / 0.35);
  const titre = k01(T, ev.lycee_chosen - 0.05, ev.lycee_chosen + 0.25);
  const pop = 1 + 0.18 * (1 - k01(T, ev.lycee_chosen, ev.lycee_chosen + 0.5));
  const { l, h } = CADRE;
  const ep = 0.14;
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("lbj-studio", ["#0E0E12", "#0E0E12", "#0E0E12", "#0E0E12"])} />
      <Zone g={z.studio} t={t} />
      <Zone g={z.studioLum} t={[2.2, 2.2, 2.1]} />
      {/* halo doré derrière lui sur le fond vert ; lumière au sol */}
      <Lueur p={[sx, 3.6, sz - 8.6]} s={13} c="#F2C14A" o={0.5} />
      <Lueur p={[sx, 2.2, sz - 8.6]} s={6} c="#FFE7A0" o={0.45} />
      <Tache p={[sx, 0.1, sz + 0.5]} s={[9, 7]} c="#FFF2D0" o={0.32} />
      {[-6.2, 6.2].map((x) => <Lueur key={x} p={[sx + x * 0.92, 5.4, sz + 3.3]} s={6} c="#FFFFFF" o={0.35} />)}
      {/* flashs des photographes (calés sur leurs poses) */}
      {seance && PHOTOGRAPHES.map(([x, zz], j) => {
        const f = (T - ev.lycee_studio + j * 0.41) % 1.25;
        if (f < 0 || f > 0.12) return null;
        return <Lueur key={j} p={[sx + x * 0.92, j === 2 ? 2.2 : 3.2, sz + zz * 0.92]} s={7 * (1 - f * 6)} c="#FFFFFF" o={0.95} />;
      })}
      {/* cadre de la couverture FICTIVE : il descend, se pose (éclair), puis le titre s'imprime */}
      {cadreVisible && (
        <group position={[sx, yc, CADRE.c[2]]}>
          {[[0, h / 2, l + ep, ep], [0, -h / 2, l + ep, ep], [-l / 2, 0, ep, h + ep], [l / 2, 0, ep, h + ep]].map(([x, y, w, hh], i) => (
            <mesh key={i} position={[x, y, 0]}>
              <boxGeometry args={[w, hh, 0.06]} />
              <meshBasicMaterial color="#FAF7EE" toneMapped={false} />
            </mesh>
          ))}
          <mesh position={[0, h / 2 - 0.3, 0]}>
            <boxGeometry args={[l - 0.5, 0.05, 0.04]} />
            <meshBasicMaterial color="#E8C14A" toneMapped={false} />
          </mesh>
          <mesh position={[0, h / 2 - 1.36, 0]}>
            <boxGeometry args={[l - 1.2, 0.04, 0.04]} />
            <meshBasicMaterial color="#E8C14A" toneMapped={false} transparent opacity={titre} />
          </mesh>
          {titre > 0.01 && (
            <mesh position={[0, h / 2 - 0.84, 0.03]} scale={[pop, pop, 1]}>
              <planeGeometry args={[l - 0.3, ((l - 0.3) * 256) / 1400]} />
              <meshBasicMaterial map={texChosen()} transparent opacity={titre} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
          {atterri > 0 && <Lueur p={[0, 0, 0.3]} s={9 * atterri} c="#FFFFFF" o={0.6 * atterri} />}
        </group>
      )}
    </>
  );
};
