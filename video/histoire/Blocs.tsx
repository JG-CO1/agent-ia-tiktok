import { Carton, type CartonVu } from "./blocs/conte/niveau99/Carton";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ensureFonts } from "../fonts";
import type { Cam } from "./blocs/maths";
import { decouper, dureeBlocs, motsAffiches, planCourant, tempsMot, type Minutage, type RecitBlocs } from "./blocs/decoupage";
import { balisesSon, fenetreSon, gainDucking, lecturesSon, occurrencesMot, reglageSon, sonOriginalDe } from "./blocs/son-original";
import { ContexteCinema, PostCinema, type ReglageCine } from "./blocs/cinema";
import { plansDe } from "./blocs/plans-registre";
import { sceneDe } from "./blocs/scenes";
import { BoutonLike, fenetreBoutonLike } from "./BoutonLike";
import { AppelAbonne, fenetreAppel } from "./AppelAbonne";
import { COULEUR_CLOTURE_HABILLAGE, Habillage, SousTitresGroupes, forcePunch, groupesSousTitres, instantsChute, type HabillageSpec } from "./Habillage";

ensureFonts();

/**
 * Format « blocs » : fausse capture de gameplay d'un jeu en blocs (voir
 * histoires/idees-chatgpt/2026-11-22-style-capture-roblox.md). Low-poly, couleurs plates, aucun éclairage réel,
 * caméra de joueur, coupes franches calées sur les mots de la narration, un seul mot à l'écran.
 * La mise en scène de chaque histoire vit dans son dossier (video/histoire/blocs/minuit/).
 */
export type BlocsSpec = RecitBlocs & { prononciation?: Record<string, string>; /** habillage « ville à règle » (histoires/style-montage-inspiration.md) */ habillage?: HabillageSpec };
/** Mode miniature : image fixe propre (sans sous-titres, sans son) à l'instant `t`, avec une caméra recomposée à la main. */
export type MiniatureSpec = { t: number; cam?: Cam; brouillard?: [string, number, number]; vignette?: number; ciel?: string };
export type BlocsProps = { spec: BlocsSpec; minutage: Minutage; miniature?: MiniatureSpec; /** définition réduite des planches de contrôle */ dpr?: number; /** seconde version sonore des Shorts : voix, bruitages et ambiances, sans musique */ sansMusique?: boolean };

const DISPLAY = "Inter Display, Inter, sans-serif";

const ReglageCamera: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    camera.up.set(0, 1, 0);
    camera.fov = cam.fov;
    camera.near = 0.12;
    camera.far = 950;
    camera.lookAt(...cam.look);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

// Largeur approximative (en em) des capitales d'Inter Display Black, pour faire tenir le mot dans l'écran.
const ETROIT = "IÎÏ'’.,!:;";
const LARGE = "MWŒÆ";
function largeurEm(texte: string) {
  let w = 0;
  for (const ch of texte) w += ch === " " || ch === "\u00a0" ? 0.28 : ETROIT.includes(ch) ? 0.36 : LARGE.includes(ch) ? 1.02 : ch === "-" ? 0.48 : 0.75;
  return w;
}
/** Question finale : la coupe la plus équilibrée, en deux lignes, ou en trois si les lettres seraient trop petites ; un « ? » ou un guillemet ne se retrouve jamais seul. */
function couperQuestion(texte: string): string[] {
  const mots = texte.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").split(" ");
  const pire = (l: string[]) => Math.max(...l.map(largeurEm));
  const couper = (m: string[], n: number): string[] => {
    if (n < 2 || m.length < 2) return [m.join(" ")];
    const essais = m.slice(1).map((_, i) => [m.slice(0, i + 1).join(" "), ...couper(m.slice(i + 1), n - 1)]);
    return essais.reduce((a, b) => (pire(b) < pire(a) ? b : a));
  };
  const deux = couper(mots, 2);
  return LARGEUR_QUESTION / pire(deux) >= 60 ? deux : couper(mots, 3);
}
const LARGEUR_QUESTION = 880;

const nrmMot = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
/** Couleur d'un mot de sous-titre : jaune / rouge si le récit le demande (mots_jaunes / mots_rouges), sinon blanc. */
function couleurMot(spec: { mots_jaunes?: string[]; mots_rouges?: string[] }, texte: string) {
  const n = nrmMot(texte);
  if (spec.mots_rouges?.some((m) => nrmMot(m) === n)) return "#FF3B30";
  if (spec.mots_jaunes?.some((m) => nrmMot(m) === n)) return "#FFD400";
  return "#FFFFFF";
}

/** Un seul mot à l'écran : très gros, blanc, contour noir épais, centré à ~53 % de la hauteur, sans bandeau. */
const Mot: React.FC<{ texte: string; age: number; y?: number; couleur?: string; fort?: boolean }> = ({ texte, age, y = 1018, couleur = "#FFFFFF", fort }) => {
  const taille = Math.min(150, Math.floor(930 / Math.max(1, largeurEm(texte))));
  // `fort` (mot de la tendance) : surgit plus gros, retombe en rebond, halo de sa couleur
  const pop = fort ? 1.04 + 0.26 * Math.exp(-age / 2.2) * Math.cos(age * 0.9) : age < 3 ? 0.86 + 0.14 * Math.min(1, (age + 1) / 3) + (age === 2 ? 0.03 : 0) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        height: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 900,
          fontSize: taille,
          lineHeight: 1,
          letterSpacing: -1,
          color: couleur,
          WebkitTextStroke: `${Math.round(taille * 0.15)}px #000000`,
          paintOrder: "stroke fill",
          transform: `scale(${pop})${fort ? ` rotate(${(-2.2 * Math.exp(-age / 3)).toFixed(2)}deg)` : ""}`,
          filter: fort ? `drop-shadow(0 0 ${Math.round(14 + 22 * Math.exp(-age / 4))}px ${couleur}99)` : undefined,
          whiteSpace: "nowrap",
        }}
      >
        {texte}
      </div>
    </div>
  );
};

export const Blocs: React.FC<BlocsProps> = ({ spec, minutage, miniature, dpr, sansMusique }) => {
  const image = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  // miniature : le décor suit `miniature.t`, même hors du film (scènes posées à T ≥ 200, au-delà de la dernière image de la composition)
  const frame = miniature ? Math.round(miniature.t * fps) : image;
  const t = miniature ? miniature.t : frame / fps;
  const duree = dureeBlocs(minutage);

  const mes = sceneDe(spec.mise_en_scene);
  const plans = useMemo(() => decouper(spec, minutage, plansDe(spec.mise_en_scene, spec.episode ?? spec.id)), [spec, minutage]);
  const data = useMemo(() => mes.preparer?.(spec, minutage), [spec, minutage, mes]);
  const mots = useMemo(() => motsAffiches(minutage.mots), [minutage]);
  const sons = useMemo(() => mes.sons(spec, minutage, plans, data).filter((s) => !sansMusique || !/^musique\/|\/stem-/.test(s.src)), [spec, minutage, plans, data, mes, sansMusique]);
  // habillage « ville à règle » : sous-titres par groupes de 1 à 3 mots et zoom punch sur la chute de chaque phrase
  const hab = spec.habillage;
  const groupes = useMemo(() => (hab?.sous_titres === "groupes" ? groupesSousTitres(minutage.mots) : null), [hab, minutage]);
  const chutes = useMemo(() => (hab?.punch ? instantsChute(groupes ?? groupesSousTitres(minutage.mots)) : []), [hab, groupes, minutage]);

  // son original d'une tendance (facultatif) : joué à chaque balise [SON] si le fichier existe, les autres pistes baissent pendant ce temps
  const sonOriginal = useMemo(() => {
    const son = sonOriginalDe(minutage), r = reglageSon(spec);
    if (!son || !r) return null;
    return { src: son.src, volume: r.volume ?? 1, coupee: !!son.voixCoupee, fond: r.fond ?? 0.3, fenetres: lecturesSon(spec, minutage).map((b) => fenetreSon(b, son, r)) };
  }, [spec, minutage]);
  // instants (temps réel de la piste) où le mot de la tendance est prononcé ; `fort` = balise [SON]
  const coups = useMemo(() => {
    if (!reglageSon(spec)) return [] as Array<{ t: number; fort: boolean }>;
    const forts = balisesSon(spec, minutage).map((b) => b.t);
    return occurrencesMot(spec, minutage).map((o) => ({ t: o.t, fort: forts.some((x) => Math.abs(x - o.t) < 0.02) }));
  }, [spec, minutage]);
  const motFort = (texte: string) => { const r = reglageSon(spec); return !!r && nrmMot(texte) === nrmMot(r.mot); };
  // la voix est baissée pendant le son, sauf si elle a déjà été coupée à ces instants (récit dérivé) ; musique et bruitages toujours
  const duckVoix = (sec: number) => (sonOriginal && !sonOriginal.coupee ? gainDucking(sec, sonOriginal.fenetres, 0.06) : 1);
  const duckFond = (sec: number) => (sonOriginal ? gainDucking(sec, sonOriginal.fenetres, sonOriginal.fond) : 1);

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
    if (miniature.cam) etat.cam = miniature.cam; // sans `cam` : on garde la caméra du plan à l'instant t
    if (miniature.brouillard) etat.brouillard = miniature.brouillard;
    etat.fx = { vignette: miniature.vignette ?? 0 };
    (etat as { texte?: number }).texte = 0; // jamais le bandeau d'ouverture : le texte des miniatures est posé ensuite (scripts/miniatures/)
  }
  const ciel = miniature?.ciel ?? mes.ciel(etat);

  // mot de la tendance : à chaque occurrence, coup de zoom (et secousse sur les balises [SON]) — vraie caméra, pas un recadrage 2D
  if (!miniature && coups.length) {
    let zoom = 0, secousse = 0;
    for (const c of coups) {
      const dt = t - c.t;
      if (dt < -0.04 || dt > 0.6) continue;
      const k = dt < 0.05 ? (dt + 0.04) / 0.09 : Math.exp(-(dt - 0.05) / 0.16);
      zoom = Math.max(zoom, k * (c.fort ? 0.085 : 0.045));
      if (c.fort) secousse = Math.max(secousse, k);
    }
    if (zoom > 0.0005) {
      const cam = etat.cam;
      const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
      const a = secousse * 0.011 * dist;
      etat.cam = { ...cam, fov: cam.fov * (1 - zoom), look: [cam.look[0] + a * Math.sin(t * 71), cam.look[1] + a * Math.sin(t * 93 + 1.3), cam.look[2] + a * Math.cos(t * 67)] };
    }
  }
  // zoom « punch » (habillage) : vrai resserrement de la caméra sur la chute de chaque phrase
  if (!miniature && chutes.length) {
    const z = forcePunch(chutes, t);
    if (z > 0.0005) etat.cam = { ...etat.cam, fov: etat.cam.fov * (1 - z) };
  }
  const cine = spec.rendu === "cinema";

  // mot courant : affiché jusqu'au mot suivant (ou 0,4 s après sa fin)
  let iMot = -1;
  for (let i = 0; i < mots.length; i++) if (t >= mots[i].debut) iMot = i;
  const mot = iMot >= 0 ? mots[iMot] : null;
  const motVisible = mot && t <= mot.fin + 0.4;
  const finNarration = mots.length ? mots[mots.length - 1].fin : duree;
  const cloture = interpolate(t, [finNarration + 0.45, finNarration + 0.75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const totalFrames = Math.ceil(duree * fps);
  // bouton like animé : option du récit (désactivée par défaut), jamais en mode miniature ; ne touche ni à la voix ni au minutage
  const like = !miniature ? fenetreBoutonLike(spec.bouton_like, minutage) : null;
  // sous-titres : ordonnée du centre (défaut ≈ 53 % ; les récits « sous-titres bas » la fixent vers 73 %) ; question finale tenue sur 2 lignes au plus
  const yST = spec.sous_titres_y ?? 1018;
  const lignesCloture = spec.sous_titres_y ? couperQuestion(spec.cloture.toUpperCase()) : [spec.cloture];
  const tailleCloture = spec.sous_titres_y ? Math.min(84, Math.max(40, Math.floor(LARGEUR_QUESTION / Math.max(...lignesCloture.map(largeurEm))))) : 84;
  // animation S'ABONNER / cloche / J'AIME : calée sur la phrase parlée « Abonne-toi… demain » (jamais en mode miniature)
  const appel = !miniature && spec.appel_abonne ? fenetreAppel(mots, duree) : null;

  return (
    <AbsoluteFill style={{ background: ciel, overflow: "hidden" }}>
      <ThreeCanvas {...(dpr ? { dpr } : {})} flat={!cine} shadows={cine ? "percentage" : false} width={width} height={height} camera={{ fov: etat.cam.fov, position: etat.cam.pos, near: 0.12, far: 950 }} gl={cine ? ({ antialias: true, outputBufferType: THREE.HalfFloatType } as never) : { antialias: true }} style={{ background: ciel }}>
        <color attach="background" args={[ciel]} />
        {etat.brouillard && <fog attach="fog" args={[etat.brouillard[0], etat.brouillard[1], etat.brouillard[2]]} />}
        <ReglageCamera cam={etat.cam} />
        <ContexteCinema.Provider value={cine}>
          <mes.Monde e={etat} frame={frame} data={data} />
        </ContexteCinema.Provider>
        {cine && <PostCinema r={(etat as { cine?: ReglageCine }).cine} base={spec.cinema as ReglageCine | undefined} cam={etat.cam} frame={miniature ? 0 : frame} />}
      </ThreeCanvas>

      {/* effets de plan (récits sombres) : vignette, teinte (souvenirs), flash (révélations), fondu au noir */}
      {etat.fx?.vignette ? <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 38%, rgba(0,0,0,${etat.fx.vignette}) 100%)` }} /> : null}
      {etat.fx?.teinte ? <div style={{ position: "absolute", inset: 0, background: etat.fx.teinte[0], opacity: etat.fx.teinte[1], mixBlendMode: "soft-light" }} /> : null}
      {etat.fx?.flash && etat.fx.flash[1] > 0.001 ? <div style={{ position: "absolute", inset: 0, background: etat.fx.flash[0], opacity: etat.fx.flash[1] }} /> : null}
      {etat.fx?.noir && etat.fx.noir > 0.001 ? <div style={{ position: "absolute", inset: 0, background: "#000", opacity: etat.fx.noir }} /> : null}

      {!miniature && (etat as { carton?: CartonVu }).carton && <Carton c={(etat as { carton?: CartonVu }).carton!} largeur={width} hauteur={height} />}
      {!miniature && hab && <Habillage h={hab} spec={spec} minutage={minutage} t={t} />}
      {!miniature && groupes && cloture < 0.01 && <SousTitresGroupes groupes={groupes} t={t} y={yST} spec={spec} geants={hab?.mots_geants} />}
      {!miniature && !groupes && motVisible && mot && cloture < 0.01 && <Mot texte={mot.texte} age={frame - Math.round(mot.debut * fps)} y={yST} couleur={couleurMot(spec, mot.texte)} fort={motFort(mot.texte)} />}

      {/* Question finale : reste à l'écran après le dernier mot (même style que les sous-titres, sans bandeau) */}
      {!miniature && cloture > 0 && (
        <div style={{ position: "absolute", left: 70, right: 70, top: yST, height: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: cloture }}>
          <div
            style={{
              fontFamily: DISPLAY,
              fontWeight: 900,
              fontSize: tailleCloture,
              lineHeight: 1.12,
              textAlign: "center",
              textTransform: "uppercase",
              color: hab ? COULEUR_CLOTURE_HABILLAGE : "#FFFFFF",
              WebkitTextStroke: `${Math.round(tailleCloture * 0.167)}px #000000`,
              paintOrder: "stroke fill",
              transform: `scale(${0.94 + 0.06 * cloture})`,
            }}
          >
            {spec.sous_titres_y ? lignesCloture.map((l) => <div key={l} style={{ whiteSpace: "nowrap" }}>{l}</div>) : spec.cloture}
          </div>
        </div>
      )}

      {like && <BoutonLike debut={like.debut} duree={like.duree} />}
      {appel && <AppelAbonne debut={appel.debut} duree={appel.duree} top={Math.max(0, yST - 360)} />}

      {!miniature && minutage.voix && <Audio src={staticFile(minutage.voix)} {...(sonOriginal && !sonOriginal.coupee ? { volume: (f: number) => duckVoix(f / fps) } : {})} />}
      {!miniature && sons.map((s, i) => {
        const from = Math.max(0, Math.round(s.t * fps));
        const env = (f: number) => (s.enveloppe ? interpolate(f, s.enveloppe.map((x) => x[0] * fps), s.enveloppe.map((x) => x[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, Math.min(totalFrames, Math.round((s.duree ?? 4) * fps)))} layout="none">
            <Audio src={staticFile(s.src)} loop={s.boucle} loopVolumeCurveBehavior="extend" volume={sonOriginal ? (f) => s.volume * env(f) * duckFond((from + f) / fps) : s.enveloppe ? (f) => s.volume * env(f) : s.volume} />
          </Sequence>
        );
      })}
      {/* piste dédiée au son original : une lecture par occurrence, calée à l'image près sur le début du mot ; le fichier est lu en entier,
          tel quel (seul son volume est réglable) ; le fondu final ne sert que de garde-fou si le fichier dépasse `duree_max` */}
      {!miniature && sonOriginal && sonOriginal.fenetres.map((f, i) => {
        const n = Math.max(2, Math.ceil(f.duree * fps) + 2);
        return (
          <Sequence key={`so${i}`} from={Math.round(f.debut * fps)} durationInFrames={n} layout="none">
            <Audio src={staticFile(sonOriginal.src)} volume={(k) => sonOriginal.volume * interpolate(k, [n - 0.06 * fps, n], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
