/**
 * « Chambre 31 » — décor dynamique : façade de nuit puis à l'aube, hall (damier, registre, panneau de clés, horloge, ascenseur), restaurant (chaise
 * haute, horloge de minuit, calendrier), couloir et chambre 31 (porte qui s'ouvre, berceau, tablier, lettre, tempête du souvenir, aube), cabine
 * d'ascenseur (grille, cadran, boutons, gaine qui défile) et cave aux archives. Seul le lieu où se trouve la caméra est dessiné.
 * Les cartes de lecture (titre, fiche, lettre) sont posées devant la caméra (HUD) : texte lisible sur un téléphone.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Ciel, Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import {
  ASC_H, BANC, BERCEAU, CALENDRIER, CHAISE_HAUTE, COLONNES_H, COMPTOIR, CH, FEN31, FENETRE31, HORLOGE_H, HORLOGE_R, HZ, LIVRE, OREILLER, PORTE31, RACK, SALLE_H, SALLE_R, alea,
  construireHotel, crochetCle, ha, lieuDe, re, co, ca, cv, type Lieu, type ZonesHotel,
} from "./monde";
import { Foule, acteursDe } from "./persos";
import { eclat, zChariot } from "./temps";
export { eclairs, eclat, zChariot } from "./temps";
import { Chariot, ChaiseHaute, Cle31, Etincelles, Grille, Lettre3D, Mobile, Nuage, Notes, Plan, Poussiere, Porte31, Tablier } from "./objets";
import {
  FICHE, FICHE_LIGNES, LETTRE, REGISTRE_LIGNE31, angleAiguille, repete, texBoutons, texCadran, texCalendrier, texDamier, texEnseigne, texFenetre, texFichePapier, texFicheLigne,
  texFicheSoulignement, texHorloge, texLettreLigne, texLettrePapier, texMoquette, texNumero, texOmbre, texParquet, texRack, texRegistre, texTapis, texTitre,
} from "./toile";

export const cielHotel = (e?: EtatConte) => e?.ciel ?? "#0A0F22";
export { lieuDe };

const PI = Math.PI;
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mix3 = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const tc = (t: Teinte, k = 1) => new THREE.Color(Math.min(1.2, t[0] * k), Math.min(1.2, t[1] * k), Math.min(1.2, t[2] * k));
type Props = { zones: ZonesHotel; T: number; frame: number; e: EtatConte; data: DonneesConte };
const plus = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const vacille = (T: number, s: number, a = 0.12) => 1 + a * (Math.sin(T * 9.1 + s * 3.7) * 0.5 + Math.sin(T * 23.3 + s * 1.9) * 0.3 + Math.sin(T * 5.3 + s) * 0.2);

// ------------------------------------------------------------------ Cartes de lecture devant la caméra
/** Pose les enfants dans un plan perpendiculaire à l'axe de la caméra (profondeur d), taille d'écran = fractions de la hauteur. */
const Hud: React.FC<{ e: EtatConte; d?: number; children: (W: number, H: number) => React.ReactNode }> = ({ e, d = 1.5, children }) => {
  const c = e.cam;
  const pos = new THREE.Vector3(...c.pos);
  const look = new THREE.Vector3(...c.look);
  const fwd = look.clone().sub(pos).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, look, new THREE.Vector3(0, 1, 0)));
  const H = 2 * d * Math.tan((c.fov * PI) / 360);
  const W = H * (1080 / 1920);
  const p = pos.clone().add(fwd.multiplyScalar(d));
  return (
    <group position={[p.x, p.y, p.z]} quaternion={q}>
      {children(W, H)}
    </group>
  );
};
const HudPlan: React.FC<{ W: number; H: number; sx: number; sy: number; hf: number; ar: number; tex: THREE.Texture; o: number; z?: number; ordre?: number }> = ({ W, H, sx, sy, hf, ar, tex, o, z = 0, ordre = 100 }) =>
  o <= 0.003 ? null : (
    <mesh position={[(sx - 0.5) * W, (0.5 - sy) * H, z]} renderOrder={ordre}>
      <planeGeometry args={[hf * H * ar, hf * H]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );

/** Carte-titre du début : la règle d'emblée, lisible dès les premières images. */
const HudTitre: React.FC<{ e: EtatConte; T: number }> = ({ e, T }) => {
  const o = k01(T, 0.0, 0.25) * (1 - k01(T, 4.1, 4.6));
  if (o <= 0.003) return null;
  const ar = 1024 / 520;
  const pop = 1 + 0.04 * Math.max(0, 1 - T * 3);
  return (
    <Hud e={e} d={1.4}>
      {(W, H) => <HudPlan W={W} H={H} sx={0.5} sy={0.24} hf={Math.min(0.22, (0.92 * W) / (H * ar)) * pop} ar={ar} tex={texTitre()} o={o} />}
    </Hud>
  );
};

/** Fiche lue en gros plan : les lignes se révèlent mot à mot (texte copié de la narration). */
const HudFiche: React.FC<{ e: EtatConte; T: number; data: DonneesConte }> = ({ e, T, data }) => {
  const ev = data.ev;
  const o = k01(T, ev.fiche + 0.35, ev.fiche + 0.8) * (1 - k01(T, ev.s7 + 0.1, ev.s7 + 0.6));
  if (o <= 0.003) return null;
  const hp = 0.46;
  const ar = FICHE.w / FICHE.h;
  const py = [300, 420, 640, 760, 1020];
  return (
    <Hud e={e} d={1.5}>
      {(W, H) => {
        const hh = hp * H;
        const ww = hh * ar;
        return (
          <>
            <HudPlan W={W} H={H} sx={0.5} sy={0.3} hf={hp} ar={ar} tex={texFichePapier()} o={o} ordre={100} />
            {FICHE_LIGNES.map((l, k) => {
              const ok = k01(T, data.mot(5, l.mot) - 0.08, data.mot(5, l.mot) + 0.28) * o;
              return <HudPlan key={k} W={W} H={H} sx={0.5} sy={0.3 + (py[k] / 1384 - 0.5) * hp} hf={(ww * 0.98 * 150) / 1024 / H} ar={1024 / 150} tex={texFicheLigne(k)} o={ok} ordre={101} />;
            })}
            <HudPlan W={W} H={H} sx={0.5 + 0.34 * (ww / W)} sy={0.3 + (py[4] / 1384 - 0.5) * hp + 0.022} hf={(ww * 0.32 * 120) / 1024 / H} ar={1024 / 120} tex={texFicheSoulignement()} o={k01(T, data.mot(5, 34) - 0.05, data.mot(5, 34) + 0.3) * o} ordre={102} />
          </>
        );
      }}
    </Hud>
  );
};

let _ligne: THREE.Texture | null = null;
const texLigne = () => {
  if (!_ligne) {
    _ligne = texRegistre().clone();
    _ligne.repeat.set(0.88, 0.17);
    _ligne.offset.set(0.06, 1 - 0.585 - 0.085);
    _ligne.needsUpdate = true;
  }
  return _ligne;
};
/** La ligne 31 du registre, agrandie en bandeau (lisible sur téléphone). */
const HudLigne: React.FC<{ e: EtatConte; T: number; data: DonneesConte }> = ({ e, T, data }) => {
  const ev = data.ev;
  const o = k01(T, ev.ligneNom - 0.15, ev.ligneNom + 0.2) * (1 - k01(T, ev.cleBrille - 0.6, ev.cleBrille - 0.3));
  if (o <= 0.003) return null;
  const ar = (1536 * 0.88) / (1080 * 0.17);
  return (
    <Hud e={e} d={1.5}>
      {(W, H) => (
        <>
          <mesh position={[0, (0.5 - 0.3) * H, -0.001]} renderOrder={99}>
            <planeGeometry args={[W * 0.99, ((0.94 * W) / ar) * 1.45]} />
            <meshBasicMaterial color="#1A0A0C" transparent opacity={0.8 * o} depthTest={false} depthWrite={false} fog={false} />
          </mesh>
          <HudPlan W={W} H={H} sx={0.5} sy={0.3} hf={(0.94 * W) / ar / H} ar={ar} tex={texLigne()} o={o} ordre={100} />
        </>
      )}
    </Hud>
  );
};

/** Lettre : trois lignes, une par phrase (copiées de la narration). */
const HudLettre: React.FC<{ e: EtatConte; T: number; data: DonneesConte }> = ({ e, T, data }) => {
  const ev = data.ev;
  const o = k01(T, ev.l1 - 0.5, ev.l1 - 0.1) * (1 - k01(T, ev.s9 + 0.0, ev.s9 + 0.5));
  if (o <= 0.003) return null;
  const hp = 0.4;
  const ar = LETTRE.w / LETTRE.h;
  const deb = [ev.l1, ev.l2, ev.l3];
  return (
    <Hud e={e} d={1.5}>
      {(W, H) => {
        const hh = hp * H;
        const ww = hh * ar;
        return (
          <>
            <HudPlan W={W} H={H} sx={0.5} sy={0.3} hf={hp} ar={ar} tex={texLettrePapier()} o={o} ordre={100} />
            {[0, 1, 2].map((k) => (
              <HudPlan key={k} W={W} H={H} sx={0.5} sy={0.3 + ([0.33, 0.56, 0.8][k] - 0.5) * hp} hf={(ww * 300) / 768 / H} ar={768 / 300} tex={texLettreLigne(k)} o={k01(T, deb[k] - 0.1, deb[k] + 0.3) * o} ordre={101} />
            ))}
          </>
        );
      }}
    </Hud>
  );
};

// ------------------------------------------------------------------ Horloges et cadrans (aiguilles = blocs)
const Aiguilles: React.FC<{ p: V3; r: number; h: number; m: number; ry?: number }> = ({ p, r, h, m, ry = 0 }) => {
  const ah = -((h % 12) + m / 60) * (PI / 6);
  const am = -(m / 60) * 2 * PI;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[0, 0, ah]}>
        <Bloc p={[0, r * 0.26, 0.02]} s={[r * 0.1, r * 0.55, 0.04]} c="#1A1210" brut />
      </group>
      <group rotation={[0, 0, am]}>
        <Bloc p={[0, r * 0.38, 0.05]} s={[r * 0.065, r * 0.8, 0.04]} c="#1A1210" brut />
      </group>
      <Bloc p={[0, 0, 0.07]} s={[r * 0.14, r * 0.14, 0.05]} c="#D1A244" brut />
    </group>
  );
};

// ------------------------------------------------------------------ FAÇADE
const Facade: React.FC<Props> = ({ zones, T, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const aube = k01(T, ev.aube + 1.0, ev.aube + 5.5);
  const tn = mix3([0.8, 0.86, 1.1], [1.05, 0.9, 0.86], aube);
  const tl = mix3([1.4, 1.22, 0.95], [0.95, 0.85, 0.75], aube);
  const d = zones.dExt;
  const lampes = d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 150);
  const f31 = d.fenetre31;
  const batt = 0.7 + 0.3 * Math.sin(T * 2.2);
  const lune: V3 = [-70, 150, -280];
  return (
    <>
      <Zone g={zones.ext} t={tn} />
      <Zone g={zones.extLum} t={tl} />
      <group position={cam}>
        {aube < 0.8 && <Ciel lune={lune} rayonLune={22} couleurLune="#F3F2E4" etoiles />}
        <sprite position={[-50, 20 + 22 * aube, -380]} scale={[380, 150, 1]} renderOrder={-9}>
          <spriteMaterial map={halo()} color="#FF9F6B" transparent opacity={0.85 * aube} depthWrite={false} fog={false} />
        </sprite>
        <sprite position={[-50, 18 + 20 * aube, -378]} scale={[90, 90, 1]} renderOrder={-8}>
          <spriteMaterial map={halo()} color="#FFE3A8" transparent opacity={0.95 * aube} depthWrite={false} fog={false} />
        </sprite>
        <sprite position={[0, 6, -300]} scale={[700, 90, 1]} renderOrder={-9}>
          <spriteMaterial map={halo()} color={aube > 0.2 ? "#FFB27A" : "#3C4F8F"} transparent opacity={0.5} depthWrite={false} fog={false} />
        </sprite>
      </group>
      {/* enseigne verticale « HÔTEL » et halos de la marquise */}
      <mesh position={[-34.4, 33, HZ + 1.7]}>
        <planeGeometry args={[3.6, 14.4]} />
        <meshBasicMaterial map={texEnseigne()} color={tc(tl, 1.0)} toneMapped={false} />
      </mesh>
      <Lueur p={[-34.4, 33, HZ + 3]} s={18} c="#FFD58A" o={0.28} />
      <Lueur p={d.marquise} s={30} c="#FFB868" o={0.5} />
      <Lueur p={[0, 3.2, HZ + 4]} s={20} c="#FFC271" o={0.5} />
      <Tache p={[0, 0.45, HZ + 12]} s={[26, 18]} c="#FFB868" o={0.35} />
      {/* la fenêtre 31 : lumière dorée qui respire */}
      <Lueur p={[f31[0], f31[1] + 1.8, f31[2] + 1.5]} s={26 + 3 * batt} c="#FFC85A" o={0.5 + 0.2 * batt * (1 - aube)} />
      <Lueur p={[f31[0], f31[1] + 1.8, f31[2] + 0.9]} s={9} c="#FFE9A8" o={0.7 * (1 - 0.5 * aube)} />
      {lampes.map((l, i) => (
        <group key={i}>
          <Lueur p={l} s={8} c="#FFC870" o={0.75 * (1 - 0.5 * aube)} />
          <Tache p={[l[0], 0.5, l[2]]} s={[14, 14]} c="#FFC870" o={0.3 * (1 - 0.5 * aube)} />
        </group>
      ))}
      <Poussiere T={T} centre={[cam[0], 14, cam[2] - 22]} demi={[40, 14, 40]} n={70} opacite={0.3} couleur="#E9ECFF" taille={0.22} />
    </>
  );
};

// ------------------------------------------------------------------ HALL
const Hall: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const nuit3 = k01(T, ev.trois - 0.4, ev.trois + 0.3) * (1 - k01(T, ev.s7 + 0.5, ev.s7 + 1.0));
  const tn = mix3([1.06, 0.93, 0.8], [0.5, 0.48, 0.64], nuit3);
  const tl = mix3([1.28, 1.12, 0.92], [0.72, 0.64, 0.66], nuit3);
  const d = zones.dHall;
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "hall", 90);
  const dam = useMemo(() => repete(texDamier(), 60 / 12, 44 / 12), []);
  const runner = useMemo(() => repete(texMoquette("couloir"), 1, 31 / 8), []);
  const lum = 1 - 0.55 * nuit3;
  // horloge : 22 h 40 qui avance, 3 h 00 pile à trois heures
  const kh = k01(T, ev.trois - 0.4, ev.trois + 0.2);
  const hm = T < ev.trois - 0.4 ? { h: 10, m: 40 + T * 0.55 } : { h: 10 + 5 * kh, m: (1 - kh) * (40 + (ev.trois - 0.4) * 0.55) };
  const clePos = crochetCle(31);
  const clePresente = T < ev.cleOff;
  const brille = T < ev.cleOff ? (0.28 + 0.9 * k01(T, ev.cleBrille - 0.25, ev.cleBrille + 0.2) * (1 - k01(T, ev.s3 - 0.4, ev.s3))) : 0;
  // grille de l'ascenseur du hall : ouverte, se referme sur « Dans l'ascenseur »
  const ouv = 1 - k01(T, ev.ascFerme - 0.2, ev.ascFerme + 0.9);
  const lg = Math.abs(ASC_H.z1 - ASC_H.z0);
  // registre : repère de la ligne 31 (plan incliné du support)
  const LR = { w: 3.7, h: 2.7 };
  const lnY = (0.5 - REGISTRE_LIGNE31.y) * LR.h;
  const lnX = ((REGISTRE_LIGNE31.x0 + REGISTRE_LIGNE31.x1) / 2 - 0.5) * LR.w;
  const lnW = (REGISTRE_LIGNE31.x1 - REGISTRE_LIGNE31.x0) * LR.w;
  const surligne = k01(T, ev.ligneNom - 0.1, ev.ligneNom + 0.5) * (0.55 + 0.25 * Math.sin(T * 3));
  const ecrit = k01(T, ev.s7 + 6.4, ev.s7 + 8.6);
  const stylo = ev.s7 + 6.4 < T && T < ev.s7 + 9.0;
  return (
    <>
      <Zone g={zones.hall} t={tn} />
      <Zone g={zones.hallLum} t={tl} />
      {/* sol de marbre, chemin de moquette */}
      <mesh position={ha(0, 0.025, 0)} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[60, 44]} />
        <meshBasicMaterial map={dam} color={tc(tn, 1.0)} toneMapped={false} />
      </mesh>
      <mesh position={ha(0, 0.045, 5.7)} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[8, 31]} />
        <meshBasicMaterial map={runner} color={tc(tn, 0.95)} toneMapped={false} />
      </mesh>
      <Tache p={ha(0, 0.07, -4)} s={[40, 30]} c="#FFC271" o={0.12 * lum} />
      {/* panneau de clés (texture) et clé 31 intacte */}
      <mesh position={ha(RACK.x, RACK.y, RACK.z + 0.085)}>
        <planeGeometry args={[RACK.w, RACK.h]} />
        <meshBasicMaterial map={texRack()} color={tc(tn, 1.05)} toneMapped={false} />
      </mesh>
      {clePresente && (
        <group position={clePos}>
          <Cle31 t={tn} s={1.0} brille={brille} T={T} />
        </group>
      )}
      <Lueur p={ha(RACK.x, RACK.y + 1, RACK.z + 3)} s={22} c="#FFC271" o={0.18 * lum} />
      {/* horloge du hall */}
      <mesh position={ha(HORLOGE_H.x, HORLOGE_H.y, HORLOGE_H.z + 0.05)}>
        <planeGeometry args={[HORLOGE_H.r * 2, HORLOGE_H.r * 2]} />
        <meshBasicMaterial map={texHorloge()} color={tc(tn, 1.1)} toneMapped={false} />
      </mesh>
      <Aiguilles p={ha(HORLOGE_H.x, HORLOGE_H.y, HORLOGE_H.z + 0.06)} r={HORLOGE_H.r} h={hm.h} m={hm.m} />
      <Lueur p={ha(HORLOGE_H.x, HORLOGE_H.y, HORLOGE_H.z + 2)} s={9} c="#FFD79A" o={0.25 * lum} />
      {/* registre sur son support incliné */}
      <group position={ha(LIVRE.x, LIVRE.y + 0.61, LIVRE.z + 0.066)} rotation={[PI / 2 - 0.5, PI, 0]}>
        <mesh>
          <planeGeometry args={[LR.w, LR.h]} />
          <meshBasicMaterial map={texRegistre()} color={tc(tn, 1.1)} toneMapped={false} />
        </mesh>
        <mesh position={[lnX, lnY, 0.01]} renderOrder={3}>
          <planeGeometry args={[lnW, REGISTRE_LIGNE31.h * LR.h * 1.1]} />
          <meshBasicMaterial color="#FFD27A" transparent opacity={surligne * 0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        {stylo && (
          <group position={[lnX - lnW / 2 + lnW * ecrit * 0.95, lnY, 0.12]} rotation={[0, 0.5, 0.6]}>
            <Bloc p={[0, 0.3, 0]} s={[0.07, 0.7, 0.07]} c="#1A1210" brut />
            <Bloc p={[0, -0.08, 0]} s={[0.04, 0.12, 0.04]} c="#D1A244" brut />
          </group>
        )}
      </group>
      <Lueur p={ha(LIVRE.x, LIVRE.y + 2.0, LIVRE.z + 0.4)} s={7} c="#FFD27A" o={0.4 * lum + 0.35 * k01(T, ev.ligneNom - 0.2, ev.ligneNom + 0.4) * (1 - k01(T, ev.cleBrille - 0.4, ev.cleBrille))} />
      {/* souvenir : billets et pièces posés près du registre */}
      {T >= ev.s7 + 5.6 && T < ev.s8 && (
        <group position={ha(LIVRE.x + 2.6, LIVRE.y + 0.15, LIVRE.z + 0.2)}>
          {[0, 1, 2, 3].map((i) => (
            <Bloc key={i} p={[0, 0.05 + i * 0.05, 0]} s={[0.9, 0.04, 0.5]} c={i % 2 ? "#6E8F5C" : "#8FAE6C"} r={[0, 0.2 * i - 0.2, 0]} />
          ))}
          {[0, 1, 2].map((i) => (
            <Bloc key={`p${i}`} p={[0.7 + i * 0.22, 0.05, 0.25 - i * 0.2]} s={[0.18, 0.04, 0.18]} c="#F0CE7A" brut />
          ))}
          <Etincelles T={T} t0={ev.paye} p={[0.3, 0.4, 0]} n={18} r={1.2} dur={1.4} couleur="#FFD86A" taille={0.12} />
        </group>
      )}
      {/* ascenseur du hall : grille de laiton, cadran d'étage au-dessus */}
      <group position={ha(ASC_H.x - 0.0 + 0.3, 0.0, ASC_H.zc)} rotation={[0, PI / 2, 0]}>
        <Grille ouverture={ouv} larg={lg} haut={ASC_H.haut - 0.6} t={tn} />
      </group>
      <group position={ha(ASC_H.x + 0.45, ASC_H.haut + 2.2, ASC_H.zc)} rotation={[0, PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[3.4, 2.1]} />
          <meshBasicMaterial map={texCadran()} color={tc(tn, 1.1)} toneMapped={false} />
        </mesh>
        <group position={[0, -0.35 * 2.1 + 0.0, 0.03]} rotation={[0, 0, -angleAiguille(1 + 0.0)]}>
          <Bloc p={[0, 0.55, 0]} s={[0.07, 1.1, 0.04]} c="#F0CE7A" brut />
        </group>
      </group>
      {/* lumière : lustres, appliques, lampes, torchères, poussière dans les rais */}
      {[ha(-12, 11.6, 3), ha(12, 11.6, 3), ha(0, 11.6, -5)].map((p, i) => (
        <group key={i}>
          <Lueur p={plus(p, [0, 0.2, 0])} s={17 * lum + 3} c="#FFC878" o={0.62 * lum} />
          <Tache p={[p[0], 0.08, p[2]]} s={[26, 26]} c="#FFC271" o={0.3 * lum} />
          <Faisceau p={plus(p, [0, 0.6, 0])} dir={[0, -1, 0]} long={11} rayon={7.5} c="#FFC878" o={0.055 * lum} />
        </group>
      ))}
      {d.lustres.map((p, i) => (
        <Lueur key={`l${i}`} p={p} s={2.8} c="#FFE2A0" o={0.85 * lum * vacille(T, i, 0.05)} />
      ))}
      {d.appliques.map((p, i) => (
        <Lueur key={`a${i}`} p={p} s={5.4} c="#FFC271" o={0.62 * lum} />
      ))}
      {d.lampes.map((p, i) => (
        <Lueur key={`m${i}`} p={p} s={9} c="#FFC271" o={0.45 * lum} />
      ))}
      {d.torcheres.map((p, i) => (
        <group key={`t${i}`}>
          <Lueur p={p} s={9} c="#FFC271" o={0.5 * lum} />
          <Tache p={[p[0], 0.08, p[2] + 1.0]} s={[10, 10]} c="#FFC271" o={0.22 * lum} />
        </group>
      ))}
      <Lueur p={ha(0, 1.6, 21)} s={34} c="#6F86C8" o={0.22} />
      <Poussiere T={T} centre={[cam[0], 6, cam[2] - 6]} demi={[16, 6, 14]} n={90} opacite={0.5 * lum + 0.15} couleur="#FFE2A8" taille={0.1} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tn} />
    </>
  );
};

// ------------------------------------------------------------------ RESTAURANT
const Restaurant: React.FC<{ zones: ZonesHotel; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const tn: Teinte = [1.02, 0.92, 0.82];
  const tl: Teinte = [1.25, 1.1, 0.92];
  const d = zones.dResto;
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "resto", 90);
  const sol = useMemo(() => repete(texMoquette("resto"), 54 / 8, 44 / 8), []);
  const mn = k01(T, ev.minuit - 3.4, ev.minuit - 0.05);
  const hm = { h: 11 + 0.0, m: 50 + 10 * mn };
  const sonne = Math.max(0, 1 - Math.abs(T - ev.minuit - 0.15) * 2.2);
  const chaise = d.bougies[d.bougies.length - 1];
  void chaise;
  const ch = re(CHAISE_HAUTE[0], CHAISE_HAUTE[1], CHAISE_HAUTE[2]);
  const eclChaise = k01(T, ev.chaise - 0.4, ev.chaise + 0.5);
  return (
    <>
      <Zone g={zones.resto} t={tn} />
      <Zone g={zones.restoLum} t={tl} />
      <mesh position={re(0, 0.025, -2)} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[SALLE_R.x1 - SALLE_R.x0, SALLE_R.z1 - SALLE_R.z0]} />
        <meshBasicMaterial map={sol} color={tc(tn, 0.95)} toneMapped={false} />
      </mesh>
      {/* la chaise haute, dressée au fond de la salle : lumière douce qui s'allume sur elle */}
      <group position={ch} rotation={[0, 0, 0]}>
        <ChaiseHaute t={tn} T={T} lueur={0.25 + 0.75 * eclChaise} />
      </group>
      <Tache p={[ch[0], 0.07, ch[2] + 1.6]} s={[9, 9]} c="#FFD890" o={0.18 + 0.3 * eclChaise} />
      <Faisceau p={re(0, 12.2, -17)} dir={[0, -1, -0.28]} long={12.5} rayon={4.8} c="#FFD890" o={0.04 + 0.06 * eclChaise} />
      {/* horloge qui marque minuit, calendrier du 14 mars */}
      <mesh position={re(HORLOGE_R.x, HORLOGE_R.y, HORLOGE_R.z + 0.04)}>
        <planeGeometry args={[HORLOGE_R.r * 2, HORLOGE_R.r * 2]} />
        <meshBasicMaterial map={texHorloge()} color={tc(tn, 1.1)} toneMapped={false} />
      </mesh>
      <Aiguilles p={re(HORLOGE_R.x, HORLOGE_R.y, HORLOGE_R.z + 0.05)} r={HORLOGE_R.r} h={hm.h} m={hm.m} />
      <Lueur p={re(HORLOGE_R.x, HORLOGE_R.y, HORLOGE_R.z + 1.6)} s={8 + 7 * sonne} c="#FFD79A" o={0.22 + 0.6 * sonne} />
      <mesh position={re(CALENDRIER.x, CALENDRIER.y, CALENDRIER.z + 0.14)}>
        <planeGeometry args={[CALENDRIER.w, CALENDRIER.h]} />
        <meshBasicMaterial map={texCalendrier()} color={tc(tn, 1.1)} toneMapped={false} />
      </mesh>
      <Lueur p={re(CALENDRIER.x, CALENDRIER.y, CALENDRIER.z + 1.8)} s={7 + 3 * k01(T, ev.calendrier - 0.2, ev.calendrier + 0.3)} c="#FFE2A8" o={0.15 + 0.35 * k01(T, ev.calendrier - 0.2, ev.calendrier + 0.3) * (1 - k01(T, ev.paul - 0.3, ev.paul))} />
      {/* lustres, appliques, bougies */}
      {[re(-13.5, 11.6, -4), re(13.5, 11.6, -4), re(0, 11.6, -14), re(0, 11.6, 6)].map((p, i) => (
        <group key={i}>
          <Lueur p={plus(p, [0, 0.2, 0])} s={15} c="#FFC878" o={0.55} />
          <Tache p={[p[0], 0.08, p[2]]} s={[22, 22]} c="#FFC271" o={0.22} />
          <Faisceau p={plus(p, [0, 0.6, 0])} dir={[0, -1, 0]} long={11} rayon={6.5} c="#FFC878" o={0.045} />
        </group>
      ))}
      {d.lustres.map((p, i) => (
        <Lueur key={`l${i}`} p={p} s={2.6} c="#FFE2A0" o={0.85 * vacille(T, i, 0.05)} />
      ))}
      {d.appliques.map((p, i) => (
        <Lueur key={`a${i}`} p={p} s={5.2} c="#FFC271" o={0.58} />
      ))}
      {d.bougies.map((p, i) => (
        <Lueur key={`b${i}`} p={plus(p, [0, 0.4, 0])} s={2.4} c="#FFB868" o={0.8 * vacille(T, i * 2.1, 0.25)} />
      ))}
      {[-17, 0, 17].map((x) => (
        <Lueur key={x} p={re(x, 7, -22.6)} s={12} c="#5A6CB8" o={0.22} />
      ))}
      <Poussiere T={T} centre={[cam[0], 6, cam[2] - 6]} demi={[16, 6, 14]} n={80} opacite={0.45} couleur="#FFE2A8" taille={0.1} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tn} />
    </>
  );
};

// ------------------------------------------------------------------ COULOIR + CHAMBRE 31
const Couloir: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const d = zones.dCouloir;
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "couloir", 90);
  const storm = T >= ev.s7 - 0.2 && T < ev.s8 - 0.2;
  const ecl = storm ? eclat(T, ev) : 0;
  const ouvert = k01(T, ev.porte + 0.05, ev.porte + 1.3);
  const dor = k01(T, ev.porte + 0.2, ev.porte + 1.5);
  const aube = k01(T, ev.aube - 0.2, ev.aube + 1.4);
  // couloir : chaud et tamisé ; chambre : sombre, orage bleu, puis dorée, puis aube
  const tCor: Teinte = mix3([0.98, 0.86, 0.74], [1.12, 0.96, 0.8], dor * 0.6);
  const tLCor: Teinte = [1.25, 1.08, 0.88];
  const tChDark: Teinte = [0.42, 0.4, 0.52];
  const tStorm: Teinte = [0.5 + 0.9 * ecl, 0.58 + 0.9 * ecl, 0.8 + 0.8 * ecl];
  const tGold: Teinte = mix3([1.18, 1.0, 0.76], [1.1, 0.96, 0.86], aube);
  const tCh = storm ? tStorm : mix3(tChDark, tGold, dor);
  const tLCh = storm ? ([0.9 + ecl, 1.0 + ecl, 1.2 + ecl * 0.6] as Teinte) : mix3([0.6, 0.55, 0.62], [1.35, 1.15, 0.85], dor);
  const sol = useMemo(() => repete(texMoquette("couloir"), 5 / 4, 70 / 4), []);
  const parquet = useMemo(() => repete(texParquet(), 22 / 6, 23.4 / 6), []);
  const tapis = useMemo(() => texTapis(), []);
  const numeros = useMemo(() => [35, 26, 17, 8, -1, -10, -19], []);
  const fen = k01(T, ev.aube - 0.3, ev.aube + 1.0);
  const fenOrage = storm ? 1 : 0;
  const fenNuit = Math.max(0, 1 - fen - fenOrage);
  // chariot de la femme de chambre (souvenir) : roule jusqu'à la porte 31
  const tC = ev.s7 + 0.2;
  const chariot = T >= tC && T < ev.s8 - 0.2;
  const zc = zChariot(T, ev);
  const tablierBanc = T >= ev.s8 - 2;
  const lettreOreiller = T >= ev.s8 - 2 && T < ev.l1 - 0.3;
  const sousPorte = (1 - ouvert) * (0.5 + 0.2 * Math.sin(T * 1.7));
  const ombreMere = k01(T, ev.tempete + 0.9, ev.tempete + 1.2) * (1 - k01(T, ev.partie + 0.9, ev.partie + 1.3));
  const dawnFx = aube;
  const bx = (BERCEAU.x0 + BERCEAU.x1) / 2;
  const bz = (BERCEAU.z0 + BERCEAU.z1) / 2;
  const orageNu = fenOrage * (0.8 + 0.2 * ecl);
  return (
    <>
      <Zone g={zones.couloir} t={tCor} />
      <Zone g={zones.couloirLum} t={tLCor} />
      <Zone g={zones.chambre} t={tCh} />
      <Zone g={zones.chambreLum} t={tLCh} />
      {/* moquette du couloir, numéros des autres chambres */}
      <mesh position={co(0, 0.03, 5)} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[5, 70]} />
        <meshBasicMaterial map={sol} color={tc(tCor, 0.95)} toneMapped={false} />
      </mesh>
      {numeros.map((z, i) => (
        <group key={z}>
          <mesh position={co(-2.9, 4.0, z)} rotation={[0, PI / 2, 0]}>
            <planeGeometry args={[1.0, 0.62]} />
            <meshBasicMaterial map={texNumero(301 + i * 2)} color={tc(tCor, 1.1)} toneMapped={false} />
          </mesh>
          <mesh position={co(2.9, 4.0, z)} rotation={[0, -PI / 2, 0]}>
            <planeGeometry args={[1.0, 0.62]} />
            <meshBasicMaterial map={texNumero(302 + i * 2)} color={tc(tCor, 1.1)} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {d.appliques.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={5.2} c="#FFC271" o={0.6} />
          <Tache p={[p[0] * 0 + p[0] + (p[0] < -500 ? 0 : 0), 0.07, p[2]]} s={[7, 7]} c="#FFC271" o={0.16} />
        </group>
      ))}
      <Lueur p={co(0, 6.4, 22)} s={14} c="#FFC271" o={0.25} />
      {/* porte 31 : battant articulé, plaque, rai de lumière sous la porte */}
      <group position={[-600, 0, 0]}>
        <Porte31 angle={ouvert * 1.5} z={PORTE31.z} t={tCor} />
      </group>
      <Lueur p={co(0, 4.15, PORTE31.z + 0.6)} s={5.4} c="#FFD27A" o={0.45 * (1 - ouvert)} />
      {sousPorte > 0.01 && (
        <>
          <mesh position={co(0, 0.06, PORTE31.z + 2.2)} rotation={[-PI / 2, 0, 0]} renderOrder={3}>
            <planeGeometry args={[2.9, 4.4]} />
            <meshBasicMaterial map={halo()} color="#FFD27A" transparent opacity={0.85 * sousPorte} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <Lueur p={co(0, 0.35, PORTE31.z + 0.4)} s={4.4} c="#FFD27A" o={0.8 * sousPorte} />
        </>
      )}
      {ouvert > 0 && (
        <>
          <Faisceau p={co(0, 4.2, PORTE31.z - 1.6)} dir={[0, -0.12, 1]} long={26} rayon={4.4} c="#FFD27A" o={0.1 * dor} />
          <Lueur p={co(0, 3.2, PORTE31.z - 1.6)} s={16} c="#FFD27A" o={0.5 * dor} />
          <Tache p={co(0, 0.07, PORTE31.z + 4)} s={[6, 18]} c="#FFD27A" o={0.4 * dor} />
        </>
      )}
      {/* chambre 31 : parquet, tapis, fenêtre (nuit / orage / aube) */}
      <mesh position={co(0, 0.02, -42.3)} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[22, 23.4]} />
        <meshBasicMaterial map={parquet} color={tc(tCh, 1.0)} toneMapped={false} />
      </mesh>
      <mesh position={co(2.0, 0.04, -41)} rotation={[-PI / 2, 0, 0]}>
        <planeGeometry args={[9.4, 9.4]} />
        <meshBasicMaterial map={tapis} color={tc(tCh, 1.0)} transparent toneMapped={false} />
      </mesh>
      {([["nuit", fenNuit], ["orage", orageNu], ["aube", dawnFx]] as Array<["nuit" | "orage" | "aube", number]>).map(([et, o], i) =>
        o > 0.01 ? (
          <mesh key={et} position={co(0, (FENETRE31.y0 + FENETRE31.y1) / 2, FENETRE31.z + 0.5 - i * 0.002)}>
            <planeGeometry args={[FENETRE31.x1 - FENETRE31.x0, FENETRE31.y1 - FENETRE31.y0]} />
            <meshBasicMaterial map={texFenetre(et)} transparent opacity={Math.min(1, o)} color={tc(et === "aube" ? [1.15, 1.1, 1.05] : [1, 1, 1], 1)} toneMapped={false} />
          </mesh>
        ) : null,
      )}
      {storm && (
        <>
          <Nuage
            n={70}
            T={T}
            taille={0.1}
            couleur="#B8CCE0"
            opacite={0.7}
            fn={(i, t, o) => {
              const y = 8.6 - ((((t * 11 + alea(i) * 5.8) % 5.8) + 5.8) % 5.8);
              o[0] = co(0, 0, 0)[0] + (alea(i * 3 + 1) - 0.5) * 9.2 - (8.6 - y) * 0.12;
              o[1] = y;
              o[2] = co(0, 0, FENETRE31.z - 0.5)[2];
              return true;
            }}
          />
          <Lueur p={co(0, 5.7, FENETRE31.z + 1.2)} s={22} c="#BFD4FF" o={0.2 + 0.8 * ecl} />
          <Lueur p={co(0, 4.4, -40)} s={30} c="#DDE8FF" o={0.9 * ecl} />
        </>
      )}
      {ombreMere > 0.01 && (
        <mesh position={co(6.7, 4.2, -53.88)} renderOrder={4}>
          <planeGeometry args={[3.6, 7.2]} />
          <meshBasicMaterial map={texOmbre()} transparent opacity={ombreMere * (0.55 + 0.4 * ecl)} depthWrite={false} />
        </mesh>
      )}
      {/* aube : faisceau rose et poussière dorée par la fenêtre */}
      {dawnFx > 0.01 && (
        <>
          <Faisceau p={co(0, 6.2, FENETRE31.z + 0.6)} dir={[0.05, -0.32, 1]} long={26} rayon={6.5} c="#FFC99A" o={0.1 * dawnFx} />
          <Lueur p={co(0, 5.8, FENETRE31.z + 2)} s={26} c="#FFC99A" o={0.45 * dawnFx} />
          <Tache p={co(0, 0.07, -46)} s={[12, 18]} c="#FFC99A" o={0.3 * dawnFx} />
        </>
      )}
      {/* lumières de la chambre : lampe de chevet, lustre, berceau (dorés une fois la porte ouverte) */}
      {d.lampes.map((p, i) => (
        <Lueur key={`m${i}`} p={p} s={10} c="#FFD27A" o={0.2 + 0.6 * dor} />
      ))}
      <Lueur p={co(0, 8.0, -42)} s={24} c="#FFD27A" o={0.5 * dor} />
      <Lueur p={co(bx, 3.2, bz)} s={9} c="#FFE2A8" o={0.15 + 0.5 * dor} />
      <Tache p={co(bx, 0.07, bz + 1)} s={[11, 11]} c="#FFD27A" o={0.3 * dor} />
      <Tache p={co(-7, 0.07, -41)} s={[11, 11]} c="#FFD27A" o={0.24 * dor} />
      {/* berceau : mobile doré ; tablier plié sur le banc ; lettre sur l'oreiller */}
      {T >= ev.s8 - 2 && (
        <group position={co(bx, 6.4, bz)}>
          <Mobile T={T} t={tCh} />
        </group>
      )}
      {tablierBanc && (
        <group position={co((BANC.x0 + BANC.x1) / 2, BANC.h, (BANC.z0 + BANC.z1) / 2)} rotation={[0, 0.12, 0]}>
          <Tablier t={tCh} />
          <Lueur p={[0, 0.5, 0]} s={5} c="#FFE2A8" o={0.35 * k01(T, ev.tablier - 0.3, ev.tablier + 0.3)} />
        </group>
      )}
      {lettreOreiller && (
        <group position={co(OREILLER.x, OREILLER.y + 0.08, OREILLER.z)} rotation={[-PI / 2 + 0.12, 0, 0.08]}>
          <Lettre3D s={0.62} rev={[0, 0, 0]} />
          <Lueur p={[0, 0, 0.5]} s={4.5} c="#FFF1C8" o={0.4 * k01(T, ev.lettre - 0.3, ev.lettre + 0.3)} />
        </group>
      )}
      {/* souvenir : chariot et tablier de ménage */}
      {chariot && (
        <group position={co(1.8, 0, zc)} rotation={[0, PI / 2, 0]}>
          <Chariot t={tCor} tablier />
        </group>
      )}
      <Poussiere T={T} centre={[cam[0], 5, cam[2] - 4]} demi={[8, 5, 10]} n={90} opacite={0.5} couleur={storm ? "#CFD8FF" : "#FFE2A8"} taille={0.09} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={lieuTeinte(cam, tCor, tCh)} />
    </>
  );
};
/** Teinte des personnages : celle du couloir ou de la chambre selon la position de la caméra. */
const lieuTeinte = (cam: V3, tCor: Teinte, tCh: Teinte): Teinte => (cam[2] < -30.6 ? tCh : tCor);

// ------------------------------------------------------------------ CABINE D'ASCENSEUR
const Cabine: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const tn: Teinte = [1.02, 0.9, 0.76];
  const tl: Teinte = [1.3, 1.12, 0.88];
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "cabine", 60);
  const ouv = 1 - k01(T, ev.ascFerme + 0.1, ev.ascFerme + 0.9);
  // descente : repères de la gaine qui défilent vers le haut
  const t0 = ev.etage + 0.9;
  const t1 = ev.cave + 0.35;
  const vit = (t: number) => 15 * k01(t, t0, t0 + 1.0) * (1 - k01(t, t1 - 0.9, t1));
  let dist = 0;
  for (let t = t0; t < Math.min(T, t1); t += 0.05) dist += vit(t) * 0.05;
  const etage = T < t0 ? 1 + 0.04 * Math.sin(T * 7) * k01(T, ev.bouton, ev.bouton + 0.3) : Math.max(0, 1 - k01(T, t0 + 0.2, t1 - 0.2));
  const allume = T >= ev.etage + 0.7 ? "S" : "";
  const lampe = vacille(T, 2, 0.04 + 0.2 * k01(T, t0, t1));
  const marq = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);
  return (
    <>
      <Zone g={zones.cabine} t={tn} />
      <Zone g={zones.cabineLum} t={tl} />
      {/* panneau de commandes : boutons S, 0, 1, 2, 3 (le « 3 » n'est jamais pressé) */}
      <mesh position={ca(3.57, 1.95, 2.3)} rotation={[0, -PI / 2, 0]}>
        <planeGeometry args={[0.8, 2.0]} />
        <meshBasicMaterial map={texBoutons(allume)} color={tc(tn, 1.1)} toneMapped={false} />
      </mesh>
      {allume && <Lueur p={ca(3.4, 1.2, 2.3)} s={3} c="#FFE2A0" o={0.55 * k01(T, ev.etage + 0.7, ev.etage + 1.0)} />}
      {/* cadran d'étage au-dessus de la grille */}
      <group position={ca(0, 7.55, 3.93)} rotation={[0, PI, 0]}>
        <mesh>
          <planeGeometry args={[2.6, 1.625]} />
          <meshBasicMaterial map={texCadran()} color={tc(tn, 1.15)} toneMapped={false} />
        </mesh>
        <group position={[0, -0.35 * 1.625, 0.03]} rotation={[0, 0, -angleAiguille(etage + 0.0)]}>
          <Bloc p={[0, 0.42, 0]} s={[0.06, 0.84, 0.04]} c="#F0CE7A" brut />
        </group>
        <Lueur p={[0, 0, 0.3]} s={5} c="#FFD27A" o={0.28} />
      </group>
      {/* grille de laiton : se ferme ; la gaine défile derrière */}
      <group position={ca(0, 0.1, 4.25)}>
        <Grille ouverture={ouv} larg={7.2} haut={7.4} t={tn} />
      </group>
      {marq.map((i) => {
        const y = (((i * 5 - dist) % 45) + 45) % 45 - 3;
        return (
          <group key={i}>
            {[-1, 1].map((s) => (
              <group key={s}>
                <Bloc p={ca(s * 5.9, y, 8.5)} s={[0.3, 0.5, 5.5]} c="#6A5A3A" brut />
                <Lueur p={ca(s * 5.5, y + 0.2, 8.5)} s={4} c="#FFC271" o={0.5} />
              </group>
            ))}
            <Bloc p={ca(0, y, 13.9)} s={[8, 0.25, 0.1]} c="#8A6A2A" brut />
          </group>
        );
      })}
      {[-2.4, 2.4].map((x) => (
        <Bloc key={x} p={ca(x, 18, 8.6)} s={[0.14, 44, 0.14]} c="#2A2A33" />
      ))}
      <Lueur p={ca(0, 7.2, 8.0)} s={9} c="#FFC271" o={0.28 * (T >= t0 ? 1 : 0.35)} />
      {/* lumière de la cabine */}
      <Lueur p={ca(0, 7.4, 0)} s={16 * lampe} c="#FFC878" o={0.6 * lampe} />
      <Tache p={ca(0, 0.07, 0)} s={[11, 11]} c="#FFC271" o={0.3 * lampe} />
      <Lueur p={ca(0, 3.2, -3.4)} s={7} c="#FFD79A" o={0.2} />
      <Notes T={T} t0={ev.fredonne - 0.1} t1={ev.bouton - 0.4} p={ca(3.0, 5.4, 1.2)} n={9} />
      <Poussiere T={T} centre={ca(0, 4, 0)} demi={[3.4, 4, 3.4]} n={50} opacite={0.5} couleur="#FFE2A8" taille={0.07} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tn} />
    </>
  );
};

// ------------------------------------------------------------------ CAVE
const Cave: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const tn: Teinte = [0.9, 0.88, 0.8];
  const tl: Teinte = [1.25, 1.1, 0.85];
  const d = zones.dCave;
  const liste = acteursDe(data, T, cam, (p) => lieuDe(p) === "cave", 90);
  const arrive = k01(T, ev.cave, ev.cave + 0.4);
  const dingue = Math.max(0, 1 - Math.abs(T - ev.cave - 0.05) * 3);
  return (
    <>
      <Zone g={zones.cave} t={tn} />
      <Zone g={zones.caveLum} t={tl} />
      {d.ampoules.map((p, i) => {
        const f = vacille(T, i * 3 + 1, 0.07) * (alea(Math.floor(T * 7) + i * 13) > 0.97 ? 0.4 : 1);
        return (
          <group key={i}>
            <Lueur p={plus(p, [0, -0.3, 0])} s={14 * f} c="#FFC878" o={0.62 * f} />
            <Faisceau p={plus(p, [0, -0.2, 0])} dir={[0, -1, 0]} long={7} rayon={5.2} c="#FFC878" o={0.07 * f} />
            <Tache p={[p[0], 0.07, p[2]]} s={[16, 16]} c="#FFC271" o={0.3 * f} />
          </group>
        );
      })}
      <Lueur p={cv(10, 3.2, -21)} s={8} c="#FFD79A" o={0.4} />
      <Lueur p={cv(21.5, 5.6, -3.5)} s={9} c="#FFC271" o={0.4 + 0.5 * dingue} />
      <Tache p={cv(-4.4, 0.07, -21.5)} s={[10, 8]} c="#FFD79A" o={0.32} />
      <Lueur p={cv(-4.4, 3.4, -21.8)} s={7} c="#FFE2A8" o={0.22 + 0.3 * k01(T, ev.fiche - 0.6, ev.fiche)} />
      <Poussiere T={T} centre={[cam[0], 4, cam[2] - 3]} demi={[14, 4, 12]} n={140} opacite={0.6} couleur="#EFE0B8" taille={0.1} />
      {arrive > 0 && dingue > 0.02 && <Etincelles T={T} t0={ev.cave} p={cv(21.2, 3, -3.5)} n={12} r={0.8} dur={0.8} couleur="#FFE2A0" taille={0.12} />}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={tn} />
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeHotel: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireHotel(), []);
  const T = frame / 30;
  const lieu: Lieu = lieuDe(e.cam.pos);
  return (
    <>
      {lieu === "ext" && <Facade zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "hall" && <Hall zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "resto" && <Restaurant zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "couloir" && <Couloir zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "cabine" && <Cabine zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "cave" && <Cave zones={zones} T={T} frame={frame} e={e} data={data} />}
      <HudTitre e={e} T={T} />
      <HudLigne e={e} T={T} data={data} />
      <HudFiche e={e} T={T} data={data} />
      <HudLettre e={e} T={T} data={data} />
    </>
  );
};
void [CH, COMPTOIR, FEN31, SALLE_H, Plan, texLettrePapier, ca, re, co];
