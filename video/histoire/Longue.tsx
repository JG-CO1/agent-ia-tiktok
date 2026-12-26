import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ensureFonts } from "../fonts";
import type { Cam } from "./blocs/maths";
import { decouper, planCourant, tempsMot, type Minutage, type RecitBlocs } from "./blocs/decoupage";
import { PLANS as PLANS_LONGUE } from "./blocs/conte/longue/plans";
import { lieuDe as lieuDeLongue } from "./blocs/conte/longue/lieux";
import { preparer as preparerLongue } from "./blocs/conte/longue/mise";
import { PLANS as PLANS_SPORTIF } from "./blocs/conte/sportif/plans";
import { lieuDe as lieuDeSportif } from "./blocs/conte/sportif/lieux";
import { preparer as preparerSportif } from "./blocs/conte/sportif/mise";
import { PLANS as PLANS_LEBRON } from "./blocs/conte/lebron/plans";
import { lieuDe as lieuDeLebron } from "./blocs/conte/lebron/lieux";
import { preparer as preparerLebron } from "./blocs/conte/lebron/mise";
import { PLANS as PLANS_MESSI } from "./blocs/conte/messi/plans";
import { lieuDe as lieuDeMessi } from "./blocs/conte/messi/lieux";
import { preparer as preparerMessi } from "./blocs/conte/messi/mise";
import { PLANS as PLANS_RONALDO } from "./blocs/conte/ronaldo/plans";
import { lieuDe as lieuDeRonaldo } from "./blocs/conte/ronaldo/lieux";
import { preparer as preparerRonaldo } from "./blocs/conte/ronaldo/mise";
import { construireGroupes, construirePhrases, joindre, type Phrase } from "./soustitres-longue";
import { ContexteCinema, PostCinema, type ReglageCine } from "./blocs/cinema";
import { MONDES_LONGS } from "./blocs/conte/atelier/mondes-longs";
import { recadrer } from "./blocs/cadrage";
import { CADRAGES } from "./blocs/cadrages";
import { Carton, type CartonVu } from "./blocs/conte/niveau99/Carton";
import { Calque, type CalqueVu } from "./blocs/conte/prenom/Calque";

ensureFonts();

/**
 * Format « longue » : vidéo YouTube 16:9 (1920×1080) — un film d'animation 3D en blocs, narration continue, sous-titres de 1 à 2 lignes calés sur les mots.
 * La mise en scène vit dans video/histoire/blocs/conte/longue/ (un dossier par lieu ; contrat dans contrat.ts).
 */
export type LongueSpec = Omit<RecitBlocs, "scenes"> & { scenes: Array<{ texte: string; titre?: string }>; prononciation?: Record<string, string>; /** titre plein écran après l'ouverture à froid : [nom, sous-titre] */ carton_titre?: string[]; /** « mots » : un ou deux mots à la fois, très gros (depuis Marie Curie) ; sinon phrases de 1 ou 2 lignes */ sous_titres?: "mots" | "phrases" };
export type MiniatureLongue = { t: number; cam?: Cam; brouillard?: [string, number, number]; vignette?: number; ciel?: string };
export type LongueProps = { spec: LongueSpec; minutage: Minutage; miniature?: MiniatureLongue; /** définition réduite des planches de contrôle */ dpr?: number };

/** Ensembles de mises en scène 16:9 : « longue » (10 règles…) et « sportif » (La vie de… racontée façon blocs). Choisi par `spec.mise_en_scene`. */
const ENSEMBLES = {
  longue: { PLANS: PLANS_LONGUE, lieuDe: lieuDeLongue, preparer: preparerLongue },
  sportif: { PLANS: PLANS_SPORTIF, lieuDe: lieuDeSportif, preparer: preparerSportif },
  lebron: { PLANS: PLANS_LEBRON, lieuDe: lieuDeLebron, preparer: preparerLebron },
  messi: { PLANS: PLANS_MESSI, lieuDe: lieuDeMessi, preparer: preparerMessi },
  ronaldo: { PLANS: PLANS_RONALDO, lieuDe: lieuDeRonaldo, preparer: preparerRonaldo },
};

const DISPLAY = "Inter Display, Inter, sans-serif";
const JAUNE = "#FFD83A";

const ReglageCamera: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    camera.up.set(0, 1, 0);
    camera.fov = cam.fov;
    camera.near = 0.1;
    camera.far = 950;
    camera.lookAt(...cam.look);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** Phrase de sous-titre : apparition douce, mots déjà prononcés en blanc (jaune pour les mots clés), mots à venir atténués. */
const SousTitre: React.FC<{ p: Phrase; t: number; frame: number; fps: number }> = ({ p, t, frame, fps }) => {
  const age = frame - Math.round(p.debut * fps);
  const k = Math.min(1, Math.max(0, (age + 1) / 6));
  const sortie = Math.min(1, Math.max(0, (p.fin - t) / 0.12));
  const o = Math.min(k, sortie);
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 74, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - k) * 14}px)` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 62, lineHeight: 1.18, textAlign: "center", WebkitTextStroke: "9px #000", paintOrder: "stroke fill", letterSpacing: 0.3 }}>
        {p.lignes.map((l, i) => (
          <div key={i} style={{ whiteSpace: "nowrap" }}>
            {l.map((m, j) => {
              const dit = t >= m.debut - 0.02;
              const sep = j === 0 ? "" : /^[?!:;»]$/.test(m.texte) || /^«$/.test(l[j - 1].texte) ? " " : " ";
              const coul = m.cle ? (dit ? JAUNE : "#8C7A22") : dit ? "#FFFFFF" : "#9A9A9A";
              return (
                <React.Fragment key={j}>
                  {sep}
                  <span style={{ color: coul }}>{m.texte}</span>
                </React.Fragment>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Sous-titre « mots » : un ou deux mots, capitales, blanc à contour noir épais, mot clé en jaune ; il surgit en trois images, comme dans les Shorts. */
const SousTitreMots: React.FC<{ p: Phrase; t: number; frame: number; fps: number }> = ({ p, frame, fps }) => {
  const age = Math.max(0, frame - Math.round(p.debut * fps));
  const pop = age < 3 ? 0.86 + 0.14 * Math.min(1, (age + 1) / 3) + (age === 2 ? 0.03 : 0) : 1;
  const mots = p.lignes[0];
  return (
    <div style={{ position: "absolute", left: 120, right: 120, bottom: 78, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, lineHeight: 1.1, whiteSpace: "nowrap", letterSpacing: -0.5, color: mots.some((m) => m.cle) ? JAUNE : "#FFFFFF", WebkitTextStroke: "17px #000", paintOrder: "stroke fill", transform: `scale(${pop})` }}>
        {joindre(mots).replace(/[.,;:]+$/, "").toLocaleUpperCase("fr-FR")}
      </div>
    </div>
  );
};

/** Plaque de chapitre « RÈGLE N° X » (en haut à gauche, quelques secondes au début de chaque règle). */
const Plaque: React.FC<{ titre: string; age: number }> = ({ titre, age }) => {
  const m = /^Règle n°(\d+)\s*:\s*(.+)$/i.exec(titre);
  const c = /^Chapitre (\d+)\s*:\s*(.+)$/i.exec(titre);
  if (!m && !c) return null;
  const o = interpolate(age, [0, 8, 100, 118], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 96, top: 72, maxWidth: 980, padding: "14px 26px 16px", background: "rgba(8,10,22,0.62)", borderLeft: `8px solid ${JAUNE}`, opacity: o, transform: `translateX(${(1 - o) * -24}px)`, fontFamily: DISPLAY }}>
      <div style={{ fontWeight: 900, fontSize: 34, color: JAUNE, letterSpacing: 3 }}>{m ? `RÈGLE N° ${m[1]}` : `CHAPITRE ${c![1]}`}</div>
      <div style={{ fontWeight: 800, fontSize: 30, color: "#fff", lineHeight: 1.2, textTransform: "uppercase" }}>{(m ?? c)![2]}</div>
    </div>
  );
};

/** Carton-titre : occupe la respiration entre la fin de l'ouverture à froid (scène 0) et le chapitre 1. Impact, puis lente poussée. */
const CartonTitre: React.FC<{ lignes: string[]; minutage: Minutage; t: number }> = ({ lignes, minutage, t }) => {
  const mots0 = minutage.mots.filter((m) => m.scene === 0);
  const zero = (minutage as { trous?: Record<string, [number, number]> }).trous?.zero; // Niveau 99 v2 : le carton de Nino passe d'abord
  const a = zero ? zero[1] + 0.3 : (mots0[mots0.length - 1]?.fin ?? 0) + 0.45;
  const b = (minutage.scenes[1]?.debut ?? a + 3) - 0.12;
  if (t < a || t > b) return null;
  const k = Math.min(1, (t - a) / 0.16);
  const s = Math.min(1, (b - t) / 0.3);
  const z = (1.5 - 0.5 * (1 - (1 - k) ** 3)) * (1 + 0.03 * ((t - a) / Math.max(0.1, b - a)));
  const k2 = Math.min(1, Math.max(0, (t - a - 0.55) / 0.3));
  const taille = Math.min(230, Math.floor(1620 / (lignes[0].length * 0.64)));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: s, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: `radial-gradient(ellipse at 50% 50%, rgba(4,5,12,${0.5 * k}) 0%, rgba(4,5,12,${0.82 * k}) 100%)`, fontFamily: DISPLAY, textAlign: "center" }}>
      <div style={{ fontWeight: 900, fontSize: taille, lineHeight: 1, letterSpacing: -2, color: JAUNE, WebkitTextStroke: `${Math.round(taille * 0.09)}px #000`, paintOrder: "stroke fill", opacity: k, transform: `scale(${z})` }}>{lignes[0]}</div>
      {lignes[1] && <div style={{ marginTop: 26, fontWeight: 800, fontSize: 64, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill", opacity: k2, transform: `translateY(${(1 - k2) * 18}px)` }}>{lignes[1]}</div>}
    </div>
  );
};

export const Longue: React.FC<LongueProps> = ({ spec, minutage, miniature, dpr }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = miniature ? miniature.t : frame / fps;

  const mes = (spec as { mise_en_scene?: string }).mise_en_scene;
  const long = mes ? MONDES_LONGS[mes] : undefined; // nouveau moteur (depuis Muhammad Ali) : atelier + rendu cinéma
  const ens = long ? long : mes === "sportif" ? ENSEMBLES.sportif : mes === "lebron" ? ENSEMBLES.lebron : mes === "messi" ? ENSEMBLES.messi : mes === "ronaldo" ? ENSEMBLES.ronaldo : ENSEMBLES.longue;
  const plans = useMemo(() => decouper(spec, minutage, (long ? recadrer(ens.PLANS as never, CADRAGES[spec.id]) : ens.PLANS) as typeof ens.PLANS), [spec, minutage, ens, long]); // la même caméra recadrée que controle-cadrage.ts et croquis.ts
  const data = useMemo(() => ens.preparer(spec, minutage), [spec, minutage, ens]);
  const parMots = spec.sous_titres === "mots";
  const phrases = useMemo(() => (parMots ? construireGroupes(minutage.mots, spec.mots_jaunes) : construirePhrases(minutage.mots, spec.mots_jaunes)), [minutage, spec.mots_jaunes, parMots]);

  const plan = planCourant(plans, t);
  const d = Math.max(0.2, plan.fin - plan.debut);
  const loc = t - plan.debut;
  const etat = plan.def.etat({
    p: Math.min(1, Math.max(0, loc / d)),
    t: loc,
    d,
    T: t,
    frame,
    mot: (k) => tempsMot(spec, minutage, plan.def.scene, k) - plan.debut,
    data,
  });
  if (miniature) {
    if (miniature.cam) etat.cam = miniature.cam; // sans « cam » : la caméra du plan à l'instant t
    if (miniature.brouillard) etat.brouillard = miniature.brouillard;
    etat.fx = { vignette: miniature.vignette ?? 0 };
  }
  const lieu = ens.lieuDe(plan.def.lieu);
  const ciel = miniature?.ciel ?? lieu.ciel(etat);
  const cine = Boolean(long) && (spec as { rendu?: string }).rendu === "cinema";
  const phrase = phrases.find((p) => t >= p.debut && t < p.fin);
  const sc = minutage.scenes[plan.def.scene];
  const ageScene = sc ? Math.round((t - sc.debut) * fps) : 99999;

  return (
    <AbsoluteFill style={{ background: ciel, overflow: "hidden" }}>
      <ThreeCanvas {...(dpr ? { dpr } : {})} flat={!cine} shadows={cine ? "percentage" : false} width={width} height={height} camera={{ fov: etat.cam.fov, position: etat.cam.pos, near: 0.1, far: 950 }} gl={cine ? ({ antialias: true, outputBufferType: THREE.HalfFloatType } as never) : { antialias: true }} style={{ background: ciel }}>
        <color attach="background" args={[ciel]} />
        {etat.brouillard && <fog attach="fog" args={[etat.brouillard[0], etat.brouillard[1], etat.brouillard[2]]} />}
        <ReglageCamera cam={etat.cam} />
        <ContexteCinema.Provider value={cine}>
          <lieu.Monde e={etat} T={t} frame={miniature ? Math.round(t * fps) : frame} data={data as never} />
        </ContexteCinema.Provider>
        {cine && <PostCinema r={(etat as { cine?: ReglageCine }).cine} base={(spec as { cinema?: ReglageCine }).cinema} cam={etat.cam} frame={miniature ? 0 : frame} />}
      </ThreeCanvas>

      {etat.fx?.vignette ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${etat.fx.vignette}) 100%)` }} /> : null}
      {etat.fx?.teinte ? <div style={{ position: "absolute", inset: 0, background: etat.fx.teinte[0], opacity: etat.fx.teinte[1], mixBlendMode: "soft-light" }} /> : null}
      {etat.fx?.flash && etat.fx.flash[1] > 0.001 ? <div style={{ position: "absolute", inset: 0, background: etat.fx.flash[0], opacity: etat.fx.flash[1] }} /> : null}
      {etat.fx?.noir && etat.fx.noir > 0.001 ? <div style={{ position: "absolute", inset: 0, background: "#000", opacity: etat.fx.noir }} /> : null}

      {!miniature && (etat as { carton?: CartonVu }).carton && <Carton c={(etat as { carton?: CartonVu }).carton!} largeur={width} hauteur={height} />}
      {!miniature && (etat as { calque?: CalqueVu }).calque && <Calque c={(etat as { calque?: CalqueVu }).calque!} hauteur={height} />}
      {!miniature && spec.carton_titre && plan.def.scene === 0 && <CartonTitre lignes={spec.carton_titre} minutage={minutage} t={t} />}
      {!miniature && plan.def.scene > 0 && sc && <Plaque titre={spec.scenes[plan.def.scene].titre ?? ""} age={ageScene} />}
      {!miniature && phrase && !(etat.fx?.noir && etat.fx.noir > 0.85) && (parMots ? <SousTitreMots p={phrase} t={t} frame={frame} fps={fps} /> : <SousTitre p={phrase} t={t} frame={frame} fps={fps} />)}
    </AbsoluteFill>
  );
};
