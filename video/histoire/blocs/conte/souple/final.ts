/** LE DERNIER PRÉNOM, épisode 6 « Le dernier prénom », EN ENTIER (docs/DERNIER-PRENOM-EP6-V2.md) : l'ouverture en drone, l'arrivée, le grand combat, l'oiseau d'Elma, Maël gagne, le matin.
 *  Scènes sans combat : scripts/mouvement/scenes_final.py (arrive, descend, matin). Les scènes du combat comptent en secondes du combat (D0 = son début dans l'épisode), les autres en secondes de l'épisode.
 *  LE GRAND COMBAT, version 3 (Gabriel : « on comprend rien », « plus d'émotions », « le boss final stylé », « des paroles », « le décor plus épique »).
 *  Quatre temps, des plans de profil qui tiennent, des paroles : 1. il esquive les mains dans le dos ; 2. il se bat vraiment, le cadran casse ; 3. la chute, Elma crie, il se relève ; 4. Minuit reprend le M, le A, le Ë.
 *  Corps : scripts/mouvement/combats_final.py (toit, air, trou, rouages). Son : scripts/longue/audio_final.py. n = la seconde du combat. */
import airJ from "../../../../public/mouvement/final-air.json";
import arriveJ from "../../../../public/mouvement/final-arrive.json";
import descendJ from "../../../../public/mouvement/final-descend.json";
import matinJ from "../../../../public/mouvement/final-matin.json";
import victoireJ from "../../../../public/mouvement/final-victoire.json";
import paroles from "../../../../public/mouvement/paroles-final.json";
import rouagesJ from "../../../../public/mouvement/final-rouages.json";
import toitJ from "../../../../public/mouvement/final-toit.json";
import trouJ from "../../../../public/mouvement/final-trou.json";
import { bx, cy, type ListeO } from "../atelier/dessin";
import { PI, alea, k01, mel, tr, type V3 } from "../fleurs/poses";
import { gravats } from "../niveau99/combat";
import { lueur } from "../prenom/neon";
import { HORLOGE, XM, XP, YM, ZM, ZT, aiguilles, aiguillesMur, airDrone, arene6, autreTour, briseCadran, briseHorloge, cadranToit, fumee, geant, gouffre, lumieres, oiseauPlat, ombreGeante, panorama6, puits, roue, rueMatin, surEscalier, tourelle, tourne2, vide_ } from "./etages";
import { onoma } from "./Manga";
import { cratere, type Config, type Outils, type SceneJouee } from "./moteur";
import { lisse, outils } from "./outils";
import { om } from "./quatre";
import type { Mine } from "./visage";

const R = rouagesJ.reperes, XT = toitJ.reperes.xtour, XK = toitJ.reperes.xcasse, { parle: parle0, sanglot: sanglot0, scene } = outils(paroles as never), ORANGE = "#FF7A1C", N = false as const, Z0 = -1;
/** l'épisode : l'ouverture (OUV secondes), l'arrivée, puis le combat commence à D0 */
const OUV = 7.6, D0 = OUV + arriveJ.reperes.duree;
/** dans les scènes du combat, n compte depuis D0 : la bouche, elle, suit le son de l'épisode */
const parle = (q: string, n: number, m: Mine): Mine => parle0(q, n + D0, m), sanglot = (q: string, n: number, m: Mine, crie = false): Mine => sanglot0(q, n + D0, m, crie);
type Pp = Outils["P"]; const BOIS = ["#6B4438", "#5A3A34", "#8A5A42"], VERRE = ["#FFC860", "#3A2450", "#FFE6A8", "#2A173E"];
const COMMUN = { ech: { mael: 1, minuit: 1.32, elma: 0.68, maman: 0.97 }, acteurs: ["mael", "minuit"], look: (q: string) => (q === "mael" ? "maelF6" : q === "minuit" ? "spectreN" : q), dedans: true, rue: { vide: true }, rond: () => false, brume: () => 0, echarpe: (q: string) => q === "mael", lumiere: () => 0.5 } satisfies Partial<Config>;
type Choc = { v: number; force: number } | null;
const HOMME = (n: number, ch: Choc, marques: number, fort: boolean): Mine => { const b = { marques, sueur: 0.7, regard: [0, 0.25] as [number, number] }; if (ch && ch.v < 0.7) return { ...b, oeil: 0, serre: true, sourcil: 0.7, bouche: "cri", ouv: 1 }; return fort ? { ...b, oeil: 0.95, sourcil: 1, bouche: "cri", ouv: 0.85 } : { ...b, oeil: n % 3.1 < 0.1 ? 0.2 : 0.9, sourcil: 1, bouche: "dents" }; };
const PEUR = (marques: number): Mine => ({ oeil: 1.25, pupille: 0.5, sourcil: -0.9, regard: [0, 0.3], bouche: "o", ouv: 0.5, sueur: 1, marques });
const OMBRE = (ch: Choc, rit: boolean): Mine => { const mal = !!ch && ch.v < 0.5; return { oeil: mal ? 1.1 : 0.85, sourcil: mal ? -0.6 : 1, regard: [0, -0.4], bouche: mal ? "grimace" : rit ? "coin" : "ferme", ombre: 0.7 }; };
const PETITE = (n: number, peur: number): Mine => ({ oeil: 1.05 + 0.2 * peur, pupille: 1 - 0.4 * peur, sourcil: -0.7 - 0.3 * peur, regard: [0, 0], bouche: peur > 0.5 ? "o" : "ferme", ouv: 0.45, sueur: 0.6 + 0.4 * peur, larmes: 0.5 + 0.5 * peur } as Mine);
const SANG = lumieres(["#0E0414", "#3A0C2A", "#B02A34"], ["#FFB4B4", "#6A3A20", 1.0], ["#FFC8A8", 0.9], [[-15, 4, 4, "#FFD8C8", 60, 17], [-22, 3.4, 2.4, "#FFB8A0", 50, 14], [-21, 3.4, -5, "#B03CFF", 80, 15], [-9, 3.4, -5, "#FF5A3A", 80, 15], [-15, 6, -6, "#FF3A3A", 50, 14], [-15, -2.5, -1, "#FFB84E", 50, 12]]);
const FEU = (x: (n: number) => number): NonNullable<Config["eclaire"]> => (n, e) => lumieres(["#1A0808", "#3A1414", "#8E3A1A"], ["#FFC098", "#6A2414", 0.95], ["#FFD8B0", 0.55], [[x(n) + 0.6, 4, 3.4, "#FFE0B8", 60, 15], [x(n) - 6, 4, -7, "#FF7A2A", 20, 14], [x(n) + 6, 4.5, -7, "#FFA04A", 20, 14], [x(n), -3, -1, "#FF5A1A", 60, 12], [XM, YM - 2, ZM + 6, "#FFE2B0", 26, 22]])(n, e);
const suis = (P: Pp, q: string, t0: number, n: number, l = 0.28): V3 => { let r: V3 = [0, 0, 0]; for (let i = -4; i <= 4; i++) { const p = P(q, Math.max(0.02, n + (l * i) / 4 - t0), "bassin"); r = [r[0] + p[0] / 9, r[1] + p[1] / 9, r[2] + p[2] / 9]; } return r; };
const va = (n: number, a: number, b: number): number => lisse(k01(n, a, b));
/** il disparaît, il reparaît : une bouffée d'ombre à chaque bout */
const bouffees = (L: ListeO, J: { teles?: unknown }, P: Pp, t: number, cam: V3): void => { for (const [q, a, b] of (J.teles ?? []) as Array<[string, number, number]>) for (const [T, d] of [[a, -0.03], [b, 0.03]] as const) { const p = P(q, Math.max(0.02, T + d), "bassin"); fumee(L, [p[0], Math.max(0, p[1] - 1.2), p[2]], t - T + 0.04, cam, q === "minuit" ? "#9A5CFF" : "#FF9A4A", 12, 0.7); } };
/** deux fentes qui s'allument dans le noir */
const yeux = (L: ListeO, e: V3, y: number, cam: V3, r: V3 = [0, -0.5, 0]): void => { if (y <= 0) return; for (const s of [-1, 1]) bx(L, [e[0], e[1], e[2] + 0.17 * s], [0.02, 0.075 * y, 0.24], "#F4ECFF", "lum", [0.42 * s, r[1], 0], null, 2, N); lueur(L, e, cam, 1.5 * y, 0.4, "#8E3CFF"); };

// ================================================================== 1. LE CADRAN. « Cent jours. » Il court ; rien ; trois coups dans le vide ; un doigt ; « Entraîne-toi. » ; un coup de pied. Puis il revient, il le touche, et Minuit se bat vraiment : le cadran casse
const T = toitJ.reperes, [E1] = T.e, CASSE = T.k3 + 0.3;
export const TOIT6 = scene(0, T.air + 0.1, { ...COMMUN, acteurs: ["mael", "minuit", "elma"], tons: VERRE, donnees: toitJ, decor: cadranToit, eclaire: SANG, gel: (c) => (c.ou.startsWith("doigt") ? 0.3 : c.force >= 3 ? 0.3 : c.force > 2.6 ? 0.2 : c.force < 2.45 ? 0.24 : 0.15),
  bd: [[T.coup0, "TOC.", 0.8, "minuit", 0.4, -0.6, 1.3, 0.22], [T.gifle, "VLAN !", 1.25, "minuit", 0.3, -0.9, 1.35, 0.35], [T.monte, "KRAAK !", 1.35, "mael", 0.42, -1.15, 1.5, 1]], tings: [T.ting],
  aura: (q, n) => (q === "mael" ? (n < T.gifle ? 0.6 : n < T.tour ? 0.2 : 0.2 + 0.9 * k01(n, T.retour - 1.0, T.retour - 0.5) * (1 - 0.7 * k01(n, T.k1, T.k2))) : q === "minuit" ? 0.45 + 0.8 * k01(n, T.ting - 0.1, T.k1) : 0),
  mine: (q, n, _t, ch) => (q === "elma" ? sanglot("elma", n, PETITE(n, n > T.gifle + 0.1 ? 1 : 0.3)) : q === "mael" ? parle("mael", n, n > T.coup0 + 0.22 && n < E1 - 0.2 ? PEUR(0) : n > T.doigt + 0.1 && n < T.gifle + 0.1 ? PEUR(0.1) : n > T.ting - 0.5 && n < T.k1 ? { ...PEUR(0.4), regard: [0.5 * Math.sin(n * 9), 0.2] } : HOMME(n, ch, n < T.gifle ? 0 : 0.4, n < T.doigt || (n > T.retour - 0.4 && n < T.monte + 0.3))) : parle("minuit", n, OMBRE(n < T.retour ? null : ch, n < T.retour - 0.4 || n > T.ting - 0.3))),
  plans: ({ P }) => { const S = (n: number, l = 0.3): V3 => suis(P, "mael", 0, n, l); return [
    // l'affiche : le cadran, la lune, lui au milieu, Elma au fond, Maël au bord
    { a: 0, b: 1.5, mesure: [0.1, 1.4], c: (n) => { const k = va(n, 0, 1.6); return { pos: [mel(-18.2, -17.1, k), mel(6.5, 1.15, k), mel(13.5, 9.8, k)], look: [-16.6, mel(0.6, 2.6, k), Z0], fov: 58 }; } },
    // il court : on le suit, de profil
    { a: 1.5, b: 3.0, c: (n) => { const m = S(n, 0.2); return { pos: [m[0] - 0.6, 0.8, 6.2], look: [m[0] + 1.3, 1.35, Z0], fov: 56 }; } },
    // le même plan pour tout : le poing, rien ; trois coups, trois fois il n'est plus là ; le doigt. La caméra reste entre eux deux
    { a: 3.0, b: T.doigt + 0.42, mesure: [E1 + 0.1, T.doigt + 0.3], c: (n) => { const k = va(n, 3.0, T.doigt), x = (n < E1 ? -14.75 : mel(-14.75, (S(n, 0.5)[0] + suis(P, "minuit", 0, n, 0.5)[0]) / 2, va(n, E1 - 0.1, E1 + 0.25))); return { pos: [x - mel(0.7, 0.2, k), 0.85, mel(6.0, 5.8, k)], look: [x, 1.55, Z0], fov: 54 }; } },
    // « Entraîne-toi. » : son visage, le poing de Maël arrêté sur son doigt
    { a: T.doigt + 0.42, b: T.gifle - 0.3, gros: true, c: (n) => { const t = P("minuit", T.doigt + 0.5, "tete", [0, 1.8, 0]), k = va(n, T.doigt + 0.4, T.gifle); return { pos: [t[0] - mel(2.5, 2.2, k), t[1] - 0.42, t[2] + mel(1.9, 1.7, k)], look: [t[0] - 0.25, t[1] - 0.2, t[2]], fov: 44 }; } },
    // le coup de pied : on part avec Maël jusque dans la tour
    { a: T.gifle - 0.3, b: T.tour + 0.78, gros: true, large: true, c: (n) => { const m = S(n, 0.2), k = va(n, T.gifle + 0.04, T.gifle + 0.62), h = va(n, T.tour + 0.3, T.tour + 0.8); const x0 = P("minuit", T.gifle, "bassin")[0]; return { pos: [mel(x0 - 0.9, m[0] + 2.4, k), mel(0.9, 0.75, k), mel(6.2, 6.8 - 0.8 * h, k)], look: [mel(x0 - 1.3, m[0] - 0.3, k), mel(1.6, 1.3 - 0.3 * h, k), mel(Z0, m[2], k)], fov: 58 }; } },
    // Elma
    { a: T.tour + 0.78, b: T.retour - 0.66, gros: true, c: (n) => { const e = P("elma", T.tour + 1, "tete", [0, 1.8, 0]), k = va(n, T.tour + 0.7, T.retour - 0.6); return { pos: [e[0] - mel(2.0, 1.75, k), e[1] + 0.02, e[2] + mel(0.62, 0.5, k)], look: [e[0], e[1] - 0.06, e[2]], fov: 40 }; } },
    // il revient : le ventre, le menton, Minuit décolle
    { a: T.retour - 0.66, b: T.ting - 0.35, mesure: [T.retour - 0.3, T.monte + 0.25], c: (n) => { const k = va(n, T.retour - 0.66, T.monte), h = va(n, T.monte, T.monte + 0.4), g = va(n, T.monte + 0.5, T.ting - 0.4); const x0 = P("minuit", T.retour - 0.2, "bassin")[0]; return { pos: [x0 + 0.1 + 1.2 * h + 0.5 * k, 0.6, Z0 + 5.6 + 1.2 * h], look: [x0 + 0.2 + 1.3 * h + 0.6 * g, 1.5 + 1.2 * Math.sin(PI * k01(n, T.monte, T.monte + 1.2)), Z0], fov: 56 }; } },
    // il cherche : deux yeux s'allument derrière lui
    { a: T.ting - 0.35, b: T.k1 - 0.46, gros: true, c: (n) => { const m = P("mael", T.ting, "tete", [0, 1.8, 0]), k = va(n, T.ting - 0.35, T.k1 - 0.4); return { pos: [m[0] + mel(2.3, 2.0, k), m[1] - 0.25, m[2] + mel(1.5, 1.3, k)], look: [m[0] - 0.55, m[1] + 0.05, m[2]], fov: 46 }; } },
    // un seul plan, large : le dos, le menton, d'en haut, et le cadran casse
    { a: T.k1 - 0.46, b: T.air + 0.2, mesure: [T.k1 - 0.2, T.k3 - 0.25], c: (n) => { const x = mel(P("mael", T.k1, "bassin")[0] - 0.7, P("mael", T.k2 + 0.1, "bassin")[0] + 0.5, va(n, T.k1 + 0.1, T.k2)), h = va(n, T.k2, T.k3 - 0.1), d = va(n, T.k3 + 0.02, CASSE + 0.1); return { pos: [x - 0.6, mel(0.8, 1.2, h), Z0 + 8.4], look: [x, mel(1.5, 3.0, h) - 1.9 * d, Z0], fov: 58 }; } }]; },
  ombres: (n, { P }) => (n < T.gifle || (n > T.retour - 0.4 && n < T.k2) ? [om(P, "mael", n, 9, "MAËL", ORANGE, { e: 1.05 })] : []),
  special: (L, t, cam, n, { P }) => { const c = cam.pos; if (n < CASSE) aiguilles(L, n); tourelle(L, XT - 0.75, -1.5, n - T.tour + 0.16, -1); fumee(L, [XT, 0, Z0], n - T.tour + 0.12, c, "#D8A0B0", 18, 2.4); gravats(L, [XT, 1.4, Z0], n - T.tour + 0.14, { n: 40, v: 5, dir: [-3, 4, 1], e: 0.2, g: 7600, reste: 30, tons: ["#5A3A78", "#4A2C62", "#6A4688"] });
    bouffees(L, toitJ, P, n, c); if (n > T.ting - 0.1 && n < T.k1 - 0.42) { const m = P("mael", T.ting, "tete", [0, 1.8, 0]); yeux(L, [m[0] - 1.75, m[1] + 0.55, m[2] - 0.1], va(n, T.ting - 0.1, T.ting + 0.08), c, [0, 0, 0]); } briseCadran(L, n - CASSE, XK, c); void t; } }, ["mael", "minuit"]);
// ================================================================== 2. LA CHUTE : seul, sur le dos, une main vers la lumière ; le trou rétrécit là-haut
const TA = airJ.reperes.zero, chuteV = (n: number): number => { const u = Math.max(0, n - T.air); return 9 * u + 2.4 * u * u; };
export const AIR6 = scene(TA, R.rouages + 0.1, { ...COMMUN, acteurs: ["mael"], vol: true, donnees: airJ, decor: vide_, aura: () => 0.15,
  eclaire: lumieres(["#0A0418", "#241040", "#5A2A6A"], ["#FFE2C0", "#7A3A1A", 1.1], ["#FFE8D0", 0.9], [[0.5, 5.4, 3.4, "#FFF0D8", 70, 16], [-3.5, 1, -3, "#B03CFF", 40, 12], [0, -4, 1, "#FF6A2A", 60, 12]]),
  mine: (_q, n) => ({ oeil: mel(0.75, 0.18, va(n, T.air + 0.9, R.rouages - 0.3)), sourcil: -0.7, regard: [0, 0.5], bouche: "o", ouv: 0.35, marques: 0.55, sueur: 0.8 }),
  plans: () => [
    // d'en haut : il tombe loin de nous, la main tendue
    { a: TA, b: T.air + 1.35, gros: true, large: true, c: (n) => { const k = va(n, T.air - 0.1, T.air + 1.4); return { pos: [0.5, mel(5.2, 7.4, k), 1.5], look: [-0.1, 1.3, 0], fov: 50 }; } },
    // de profil, tout près : ses yeux se ferment
    { a: T.air + 1.35, b: R.rouages + 0.2, gros: true, large: true, c: (n) => { const k = va(n, T.air + 1.35, R.rouages); return { pos: [mel(1.5, 1.1, k), mel(0.9, 1.25, k), mel(5.0, 4.2, k)], look: [0.05, 1.25, 0], fov: 50 }; } }], ombres: () => [],
  special: (L, _t, cam, n) => { const v = chuteV(n), c = cam.pos; puits(L, v); gouffre(L, v); lueur(L, [0.3, 7, 0], c, 5, 0.3, "#FFE8C8");
    for (let i = 0; i < 40; i++) { const a = 2 * PI * alea(i * 3), r = 1.3 + 3.6 * alea(i * 5), y = -5 + 12 * ((alea(i * 7) + 0.09 * (n - T.air) * (0.4 + alea(i * 11))) % 1), p: V3 = [r * Math.cos(a), y, 0.75 * r * Math.sin(a)], e = 0.1 + 0.3 * alea(i * 13); if (Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > 1.6) bx(L, p, [e, e * 0.12, e * 0.8], VERRE[i % 4], i % 2 ? "lum" : "lisse", [n * (0.6 + alea(i)), n * 0.8 + i, i], null, 0.6, N); }
    for (let i = 0; i < 26; i++) { const k = (alea(i * 17) + n * 1.2) % 1; bx(L, [-5.5 + 11 * alea(i * 19), -7 + 17 * k, -3.2 + 2 * alea(i * 23)], [0.022, 1.7, 0.022], "#FFD0B0", "lum", undefined, null, 0.3, N); } } });
// ================================================================== 3 et 4. LES ROUAGES, devant la grande horloge
const TR = R.zero, [XG, ZG] = R.roue, RG = 2.3, LETTRES: Array<[string, number]> = [["M", R.M], ["A", R.A], ["Ë", R.E]], perdu = (n: number): number => LETTRES.filter(([, a]) => n >= a).length;
/** Elma, penchée sur le trou : le plan est entre les deux moitiés des rouages */
const EA = R.rouages + 2.1, EB = R.leve - 1.72, TT = trouJ.reperes.zero, XE = XK + 4.5;
export const TROU6 = scene(EA, EB, { ...COMMUN, acteurs: ["elma"], tons: VERRE, donnees: trouJ, decor: cadranToit, aura: () => 0,
  eclaire: lumieres(["#0E0414", "#3A0C2A", "#B02A34"], ["#FFB4B4", "#FFB060", 1.1], ["#FFC8A8", 0.8], [[XE - 2.5, -1.5, Z0, "#FFC070", 60, 14], [XE + 1, 3, 3, "#FFD8C8", 30, 12], [-21, 3.4, -5, "#B03CFF", 60, 15]]),
  mine: (_q, n) => sanglot("elma", n, { ...PETITE(n, 1), regard: [0, 0.6] }),
  plans: ({ P }) => [{ a: EA, b: EB, gros: true, c: (n) => { const e = P("elma", 1.5, "tete", [0, 1.8, 0]), k = va(n, EA, EB); return { pos: [e[0] - mel(1.55, 1.3, k), mel(0.3, 0.38, k), e[2] + mel(1.95, 1.7, k)], look: [e[0] - 0.05, e[1] - 0.1, e[2]], fov: 42 }; } }], ombres: () => [],
  special: (L, _t, cam) => { briseCadran(L, 9, XK, cam.pos, true); } });
export const ROUAGES6 = scene(TR, R.fin + 0.1, { ...COMMUN, tons: BOIS, donnees: rouagesJ, decor: arene6, eclaire: FEU((n) => (n < R.mega + 0.4 ? -16 : n < R.M - 0.5 ? mel(-14, -8, va(n, R.mega, R.mega + 1)) : -16)),
  gel: (c) => (c.force > 3.1 ? 0.36 : c.force >= 3 ? 0.28 : c.force >= 2.6 ? 0.17 : c.force >= 2.2 ? 0.12 : 0.09), bd: [[R.r[3], "BAM !", 1.0, "mael", 0.3, -1.0, 1.35, 0.25], [R.mega, "KABAM !", 1.4, "mael", 0.46, -0.8, 1.7, 1], [R.ko, "BOUM !!", 1.5, "minuit", 0.5, -1.5, 0.9, 1]], tings: [R.ting2],
  aura: (q, n) => (q === "mael" ? 1.3 * k01(n, R.leve - 0.5, R.leve) * (1 - 0.75 * k01(n, R.mega + 0.5, R.M)) * (1 - k01(n, R.A, R.ko)) : n < R.mega + 0.4 ? 0.5 : 1.2 * k01(n, R.ting2 - 0.8, R.ting2 + 0.3)), cache: (q, n) => q === "minuit" && n > R.mega + 1.05 && n < R.M - 0.6,
  mine: (q, n, _t, ch) => (q === "minuit" ? parle("minuit", n, OMBRE(n > R.M - 0.6 ? null : ch, n < R.atk - 0.5 || n > R.M - 0.6)) : n > R.ko ? { oeil: 0.3, oeil2: 0, serre: true, sourcil: -0.6, regard: [0, -0.3], bouche: "grimace", ouv: 0.5, marques: 0.9, sueur: 1 } : n < R.leve - 1.55 ? { oeil: 0, serre: true, sourcil: 0.7, regard: [0, 0], bouche: "grimace", ouv: 0.7, marques: 0.55, sueur: 1 } : n > R.mega + 1 && n < R.M ? PEUR(0.6) : parle("mael", n, HOMME(n, ch, 0.6, n > R.leve - 0.3 && n < R.mega + 0.5))),
  plans: ({ P }) => { const S = (n: number, l = 0.45): V3 => suis(P, "mael", TR, n, l); return [
    // le cratère, d'en haut
    { a: TR, b: R.rouages + 1.15, gros: true, large: true, c: (n) => { const k = va(n, R.rouages + 0.2, R.rouages + 1.3); return { pos: [mel(-19.6, -20.2, k), mel(5.2, 2.6, k), mel(5.2, 4.2, k)], look: [mel(-17.9, -17.7, k), mel(0.3, 0.5, k), Z0], fov: 56 }; } },
    // Minuit descend sans toucher terre, devant la grande horloge ; Maël est par terre, devant nous
    { a: R.rouages + 1.15, b: EA, gros: true, large: true, c: (n) => { const k = va(n, R.rouages + 1.1, EA); return { pos: [mel(-13.2, -13.6, k), mel(0.5, 0.42, k), mel(7.1, 6.5, k)], look: [-15.7, mel(4.9, 3.3, k), Z0], fov: 60 }; } },
    // sa main se ferme ; il se relève, en feu
    { a: EB, b: R.leve + 0.35, gros: true, c: (n) => { const k = va(n, EB + 0.3, R.leve), m = P("mael", Math.max(0.02, n - TR), "tete", [0, 1.8, 0]); return { pos: [mel(-16.3, -15.4, k), mel(0.4, 1.0, k), mel(0.9, 2.6, k)], look: [m[0] + 0.1, m[1] - mel(0.1, 0.45, k), m[2]], fov: mel(44, 52, k) }; } },
    // un seul plan, de profil : Minuit frappe, Maël a lu son ombre ; quatre coups, un cinquième
    { a: R.leve + 0.35, b: R.mega + 0.45, mesure: [R.atk - 0.2, R.mega + 0.02], c: (n) => { const k = va(n, R.r[0], R.mega), m = suis(P, "minuit", TR, Math.min(Math.max(n, R.atk - 0.25), R.mega - 0.72), 0.7)[0] - mel(0.55, 0.85, va(n, R.r[3], R.mega)), a = mel(-0.2, -0.04, k); return { pos: [m + 5.2 * Math.sin(a), 0.7, Z0 + 5.2 * Math.cos(a)], look: [m, 1.5, Z0], fov: 54 }; } },
    // la grande roue
    { a: R.mega + 0.45, b: R.ting2 - 0.95, gros: true, large: true, c: (n) => { const k = va(n, R.mega + 0.3, R.roue_); return { pos: [mel(-12.6, XG - 4.6, k), mel(0.9, 1.1, k), mel(5.4, 5.2, k)], look: [mel(-12, XG + 0.1, k), mel(1.8, 1.75, k), mel(Z0, ZG, k)], fov: 56 }; } },
    // son ombre monte sur toute l'horloge : Maël est tout petit devant
    { a: R.ting2 - 0.95, b: R.M - 0.62, gros: true, large: true, c: (n) => { const k = va(n, R.ting2 - 0.95, R.M - 0.6), m = S(R.M - 1, 0.1); return { pos: [m[0] + mel(0.2, 0.6, k), mel(0.5, 0.42, k), mel(7.8, 7.0, k)], look: [m[0] + 1.0, mel(3.6, 5.2, k), -6], fov: 62 }; } },
    // il reprend les lettres : M, A, Ë
    { a: R.M - 0.62, b: R.ko - 0.4, c: (n) => { const k = va(n, R.M, R.ko), m = S(n, 0.6)[0] + mel(0.9, 0.35, k), a = mel(-0.2, 0.16, k); return { pos: [m + 5.8 * Math.sin(a), 0.7, Z0 + 5.8 * Math.cos(a)], look: [m, 1.5 + 0.3 * k, Z0], fov: 56 }; } },
    { a: R.ko - 0.4, b: R.fin + 0.2, gros: true, large: true, c: (n) => { const f = S(R.ko + 1.2, 0.1), q = va(n, R.ko + 1.0, R.fin - 1), h = va(n, R.ko - 0.1, R.ko + 0.2); return { pos: [f[0] - mel(1.4, 2.0, q), mel(0.45, 2.4, q), f[2] + mel(6.4, 5.8, q)], look: [f[0] + 0.55, mel(mel(2.2, 1.5, h), 0.95, q), f[2]], fov: 56 }; } }]; },
  ombres: (n, { P }) => { const k = perdu(n); return n < R.leve - 0.3 || (n > R.mega + 0.45 && n < R.M - 0.62) ? [] : [om(P, "mael", n - TR, [8, 5.4, 3.4, 1.8][k], "MAËL".slice(k), ORANGE, { dx: -0.55, e: [1, 0.95, 0.9, 0.8][k], ...(n > R.ko ? { z: P("mael", n - TR, "bassin")[2] + 2.1, l: 1.7, e: 1.1, dx: -0.3 } : {}) })]; },
  special: (L, _t, cam, n, { P }) => { const c = cam.pos; tourne2(L, n, c); aiguillesMur(L, n); const u = n - R.rouages - 0.02; cratere(L, u + 0.2, [-18, 0, Z0], BOIS); fumee(L, [-18, 0, Z0], u, c, "#FF9A6A"); gravats(L, [-18, 6, Z0], u + 0.5, { n: 30, v: 2.5, dir: [0, -3, 0.4], e: 0.2, g: 8800, reste: 30, tons: VERRE }); const f = P("mael", R.ko + 0.5 - TR, "bassin"); cratere(L, n - R.ko + 0.15, [f[0], 0, f[2]], BOIS); fumee(L, [f[0], 0, f[2]], n - R.ko, c, "#C890FF", 20, 3);
    bouffees(L, rouagesJ, P, n - TR, c); lueur(L, [-18, 14, Z0], c, 4, 0.12 * (1 - va(n, R.leve, R.leve + 2)), "#FFE8C8");
    // la grande roue : il la décroche, elle part en roulant ; la fumée ; deux yeux s'allument dedans, et son ombre monte sur l'horloge
    const v = n - R.roue_ + 0.12, d = v > 0 ? 9 * (1 - Math.exp(-0.9 * v)) : 0; roue(L, [XG + 0.6 + d, RG + 0.15 + (v > 0 ? 0.5 * Math.abs(Math.sin(5 * v)) * Math.exp(-1.6 * v) : 0), ZG - 1.1], RG, v > 0 ? 0.4 + d / RG : 0.4, "#D98A44", 12); gravats(L, [XG, 1.4, ZG - 0.6], v, { n: 60, v: 5.4, dir: [2, 4.4, 2], e: 0.24, g: 8300, reste: 30, tons: ["#C97A3C", "#9A5A32", "#FFB45A"] }); fumee(L, [XG, 0.2, ZG], v, c, "#B89088", 26, 3.4);
    yeux(L, [XG + 0.1, 2.3, ZG + 0.5], k01(n, R.ting2 - 0.75, R.ting2 - 0.55) * (1 - k01(n, R.M - 0.72, R.M - 0.62)), c, [0, PI / 2, 0]); ombreGeante(L, va(n, R.ting2 - 0.7, R.ting2 + 0.5), n, P("mael", R.M - 1 - TR, "bassin")[0] + 1.6);
    // chaque lettre se décolle de son ombre, par terre, et file dans la main de Minuit
    LETTRES.forEach(([m, t0]) => { const w = n - t0, D = m === "Ë" ? 0.6 : 0.98; if (w < 0 || w > D) return; const q = P("minuit", n - TR, "torse"), g = P("mael", t0 - TR, "bassin"), k = lisse(k01(w, 0.5 * D, D)), p: V3 = [mel(g[0] - 0.9, q[0], k), mel(0.3 + 2.0 * lisse(k01(w, 0, 0.25)), q[1], k), mel(g[2] + 1.3, q[2] + 0.5, k)]; onoma(L, m, p, cam, mel(1.3, 0.4, k), "#FF7A1E", Math.min(w, D - 0.08), D); lueur(L, p, c, 0.9 * (1 - 0.5 * k), 0.3, ORANGE); }); } }, ["mael", "minuit"]);

// ================================================================== L'OUVERTURE, en drone : la lune de sang, la tour, l'ombre géante derrière elle ; une petite lumière monte l'escalier. Deux voix d'avant
const JOUR = lumieres(["#3A5AC8", "#FF9A7A", "#FFE0A0"], ["#FFE6C8", "#C08060", 1.15], ["#FFE0B0", 1.5], [[XP + 7, 6, ZT, "#FFE0B0", 160, 24], [XP + 9, 88, ZT, "#FFF0D0", 420, 30], [XP + 9, 40, 6, "#FFC890", 300, 34]]);
const PD6: Array<[number, V3, V3, number]> = [[0, [262, 34, 96], [XP, 74, ZT], 44], [3.4, [112, 66, 40], [XP - 4, 98, ZT], 50], [6.2, [XP + 36, 119, ZT + 24], [XP - 5, 112, ZT], 54], [OUV + 0.2, [XP + 14, 122, ZT + 13], [XP - 8, 114.6, ZT + 4], 50]];
const chemin = (K: Array<[number, V3, V3, number]>, n: number): { pos: V3; look: V3; fov: number } => { const i = Math.max(0, Math.min(K.length - 2, K.findLastIndex((x) => n >= x[0]))), [a, p0, l0, f0] = K[i], [b, p1, l1, f1] = K[i + 1], k = lisse(k01(n, a, b)), q = i ? k : 1 - (1 - k01(n, a, b)) ** 2, m = (u: V3, v: V3): V3 => [mel(u[0], v[0], q), mel(u[1], v[1], q), mel(u[2], v[2], q)]; return { pos: m(p0, p1), look: m(l0, l1), fov: mel(f0, f1, q) }; };
const DEHORS = { ...COMMUN, dedans: false, morte: true, pluie: (): [number, number] => [0, 0], aura: () => 0, ombres: () => [] } satisfies Partial<Config>;
export const OUV6 = scene(0, OUV + 0.05, { ...DEHORS, acteurs: ["mael"], donnees: arriveJ, decor: () => panorama6(true), cache: () => true, mine: () => HOMME(0, null, 0, false),
  eclaire: lumieres(["#0E0414", "#3A0C2A", "#B02A34"], ["#FFB0A0", "#A04A5A", 0.95], ["#FFB090", 0.8], [[XP + 7, 6, ZT, "#FFB060", 160, 24], [XP + 9, 88, ZT, "#FF9A3A", 420, 30], [XP + 9, 58, 6, "#A070FF", 300, 34], [XP + 9, 30, -10, "#FF6A9A", 260, 32], [XP + 4, 118, 8, "#FFB890", 300, 34]]),
  plans: () => [{ a: 0, b: OUV + 0.2, gros: true, large: true, c: (n) => chemin(PD6, n) }],
  special: (L, _t, cam, n) => { airDrone(L, n, cam.pos); geant(L, tr(null, [XP - 175, -22 * (1 - va(n, 0, 4)), ZT - 26], [0, PI / 2, 0], 13.5) as never, n, "#14081E", 1.8); lueur(L, [XP - 175 + 2, 110, ZT - 26], cam.pos, 40, 0.1, "#8E3CFF");
    const p = surEscalier(mel(0.3, 0.99, k01(n, 0, OUV))); bx(L, [p[0], p[1] + 0.9, p[2]], [0.5, 1.5, 0.5], "#FFB45A", "lum", undefined, null, 1.8, N); lueur(L, [p[0], p[1] + 1, p[2]], cam.pos, 8, 0.55, ORANGE); lueur(L, [p[0] + 0.6, p[1] - 0.8, p[2]], cam.pos, 4, 0.3, "#FFB45A"); lueur(L, [XP - 5, 115, ZT], cam.pos, 16, 0.14, "#FFB84E"); } });
// ================================================================== L'ARRIVÉE : il monte les dernières marches et entre sur le cadran, l'écharpe en feu
export const ARRIVE6 = scene(OUV, D0 + 0.05, { ...COMMUN, acteurs: ["mael"], tons: VERRE, donnees: arriveJ, decor: cadranToit, eclaire: SANG, aura: (_q, n) => 0.3 + 0.5 * k01(n, OUV + 1.2, D0), mine: (_q, n) => HOMME(n, null, 0, false),
  plans: ({ P }) => [{ a: OUV, b: D0 + 0.1, gros: true, large: true, c: (n) => { const k = va(n, OUV, D0), m = suis(P, "mael", OUV, n, 0.4); return { pos: [m[0] + mel(4.4, 3.4, k), mel(0.45, 0.6, k), mel(5.4, 4.4, k)], look: [m[0] - 0.5, 1.75, Z0 - 1.2], fov: 50 }; } }],
  ombres: (n, { P }) => (n > OUV + 1.3 ? [om(P, "mael", n - OUV, 9 * va(n, OUV + 1.3, D0), "MAËL", ORANGE, { e: 1.05 })] : []), special: (L, _t, _c, n) => { aiguilles(L, n - D0); } });
// ================================================================== APRÈS « Reste couché. » : Elma descend l'escalier de fer
const F1 = D0 + R.fin, V1 = F1 + descendJ.reperes.duree, V = victoireJ.reperes, W = { ...V, h: V.h.map((x) => x + V1) } as typeof V; for (const k of ["tiens", "attends", "mains", "oiseau", "baisse", "plonge", "dechire", "leve", "regarde", "tant", "h5", "h6", "casse", "vfin"] as const) W[k] = V[k] + V1;
const XKO = -18.73, XGE = -13.3, salle = (L: ListeO, n: number, cam: V3): void => { tourne2(L, n, cam); cratere(L, 9, [-18, 0, Z0], BOIS); cratere(L, 9, [XKO, 0, Z0], BOIS); };
export const DESCEND6 = scene(F1, V1 + 0.05, { ...COMMUN, acteurs: ["elma"], tons: BOIS, donnees: descendJ, decor: arene6, eclaire: FEU(() => -22), aura: () => 0, mine: (_q, n) => PETITE(n, 0.8),
  plans: ({ P }) => [{ a: F1, b: V1 + 0.1, gros: true, large: true, c: (n) => { const e = P("elma", Math.max(0.02, n - F1), "torse"), k = va(n, F1, V1); return { pos: [mel(-19.4, -19.0, k), 0.55, mel(2.6, 3.0, k)], look: [mel(e[0], -21.8, 0.35), e[1] + 0.25, Z0], fov: 54 }; } }], ombres: () => [],
  special: (L, _t, cam, n) => { salle(L, n, cam.pos); aiguillesMur(L, n - D0); } });
// ================================================================== L'OISEAU, ET MAËL GAGNE. Minuit tend la main vers l'ombre d'Elma ; l'oiseau déchire son ombre géante ; Maël se relève sans ombre ; cinq coups, d'en haut, le dernier
const CLAIR = (n: number): number => va(n, W.casse, W.casse + 0.5), HIT: V3 = [-12.4, 4.2, ZM];
export const VICTOIRE6 = scene(V1, W.vfin + 0.05, { ...COMMUN, acteurs: ["mael", "minuit", "elma"], tons: BOIS, donnees: victoireJ, decor: arene6,
  eclaire: (n, e) => (n < W.casse ? FEU(() => -17)(n, e) : lumieres(["#FFE2B0", "#FFC890", "#FF9A5A"], ["#FFF0D8", "#C07848", 0.95 + 0.5 * CLAIR(n)], ["#FFF2D8", 0.6 + 1.1 * CLAIR(n)], [[-17.4, 4, 3.4, "#FFF0D8", 60, 15], [XM, YM, ZM + 5, "#FFF6E0", 130 * CLAIR(n), 30], [-17, -3, -1, "#FF7A2A", 40, 12]])(n, e)),
  gel: (c) => (c.force > 3.3 ? 0.42 : c.force > 3.1 ? 0.3 : c.force >= 3 ? 0.26 : c.force >= 2.5 ? 0.16 : 0.11), bd: [[W.h[0], "PAF !", 1.0, "mael", 0.3, -1.0, 1.3, 0.25], [W.h5, "CRAC !", 1.3, "mael", 0.34, -1.1, 1.0, 0.3], [W.h6, "BADABOUM !!", 1.7, "mael", 0.55, -0.7, 1.7, 1]],
  aura: (q, n) => (q === "mael" ? 1.4 * va(n, W.tant, W.tant + 1.2) : q === "minuit" ? 1.1 * (1 - 0.5 * va(n, W.dechire, W.dechire + 0.4)) * (1 - 0.8 * va(n, W.h[0], W.h6)) : 0), cache: (q, n) => q === "minuit" && n > W.casse - 0.12,
  mine: (q, n, _t, ch) => (q === "elma" ? sanglot0("elma", n, n > W.casse ? { oeil: 1.15, sourcil: 0.1, regard: [0, 0.3], bouche: "o", ouv: 0.5, larmes: 0.6 } as Mine : PETITE(n, n < W.attends ? 0.9 : 0.4))
    : q === "minuit" ? parle0("minuit", n, n > W.dechire && n < W.h[0] ? { oeil: 1.15, sourcil: -0.7, regard: [0, n > W.regarde ? -0.9 : 0], bouche: "grimace", ombre: 0.7 } : OMBRE(ch, n < W.dechire))
    : n < W.leve - 1.45 ? { oeil: 0, serre: true, sourcil: 0.7, regard: [0, 0], bouche: "grimace", ouv: 0.5, marques: 0.9, sueur: 1 } : n < W.h[0] - 0.5 ? parle0("mael", n, { oeil: 0.85, sourcil: 0.7, regard: [0, 0.1], bouche: "ferme", marques: 0.9, sueur: 0.8 }) : n > W.casse + 0.9 ? parle0("mael", n, { oeil: 0.8, sourcil: 0.1, regard: [0, 0.2], bouche: "coin", marques: 0.9, sueur: 0.8 }) : HOMME(n, ch, 0.9, true)),
  plans: ({ P }) => { const Pm = (n: number, o: "tete" | "torse" | "bassin" = "bassin"): V3 => P("mael", Math.max(0.02, n - V1), o, o === "tete" ? [0, 1.8, 0] : undefined), Pn = (n: number, o: "tete" | "bassin" = "bassin"): V3 => P("minuit", Math.max(0.02, n - V1), o, o === "tete" ? [0, 1.8, 0] : undefined), e = P("elma", 3.5, "tete", [0, 1.8, 0]); return [
    // les trois, de profil : Elma, Maël par terre entre eux, Minuit qui tend la main
    { a: V1, b: W.attends - 0.15, mesure: [V1 + 0.1, W.attends - 0.3], c: (n) => { const k = va(n, V1, W.attends); return { pos: [mel(-19.9, -19.5, k), 0.9, mel(7.0, 6.6, k)], look: [-19.5, 1.7, Z0], fov: 56 }; } },
    // Elma : « Attends ! L'oiseau ! » ; elle lève les mains
    { a: W.attends - 0.15, b: W.oiseau - 0.1, gros: true, c: (n) => { const k = va(n, W.attends, W.oiseau); return { pos: [e[0] + mel(1.9, 1.6, k), e[1] - 0.08, e[2] + mel(1.5, 1.3, k)], look: [e[0], e[1] + 0.06, e[2]], fov: 42 }; } },
    // son oiseau, immense, sur la grande horloge ; elle baisse les mains, il vole encore
    { a: W.oiseau - 0.1, b: W.plonge + 0.1, gros: true, large: true, c: (n) => { const k = va(n, W.oiseau, W.plonge); return { pos: [mel(-24.9, -24.5, k), 0.8, mel(5.0, 4.7, k)], look: [mel(-19.9, -19.5, k), mel(6.2, 6.6, k), -10], fov: 62 }; } },
    // il plonge dans l'ombre géante : elle se déchire
    { a: W.plonge + 0.1, b: W.dechire + 1.05, gros: true, large: true, c: (n) => { const k = va(n, W.plonge, W.dechire + 1); return { pos: [mel(-15.8, -15.5, k), 0.55, mel(8.6, 8.2, k)], look: [XGE - 1.0, mel(4.8, 4.3, k), -6], fov: 64 }; } },
    // Maël se relève ; le L s'envole : plus d'ombre du tout
    { a: W.dechire + 1.05, b: W.regarde + 0.1, gros: true, c: (n) => { const k = va(n, W.dechire + 1, W.leve), m = Pm(n, "tete"); return { pos: [mel(-16.2, -15.6, k), mel(0.45, 0.9, k), mel(1.6, 3.0, k)], look: [m[0] + 0.1, m[1] - mel(0.1, 0.5, k), m[2]], fov: mel(46, 54, k) }; } },
    // Minuit cherche son ombre par terre : il n'y en a pas
    { a: W.regarde + 0.1, b: W.tant - 0.1, gros: true, c: (n) => { const t = Pn(W.regarde + 0.5, "tete"), k = va(n, W.regarde, W.tant); return { pos: [t[0] - mel(2.3, 2.0, k), t[1] - 0.5, t[2] + mel(1.7, 1.5, k)], look: [t[0] - 0.2, t[1] - 0.15, t[2]], fov: 42 }; } },
    // « Tant que j'suis là, personne te touche. » : lui devant, elle derrière
    { a: W.tant - 0.1, b: W.h[0] - 0.55, gros: true, c: (n) => { const m = Pm(Math.min(n, W.h[0] - 0.6), "tete"), k = va(n, W.tant, W.h[0] - 0.5); return { pos: [m[0] + mel(1.4, 1.2, k), m[1] - 0.15, m[2] + mel(2.0, 1.75, k)], look: [m[0] - 0.05, m[1] - 0.02, m[2]], fov: 42 }; } },
    // un seul plan, de profil : quatre coups, puis le menton : Minuit décolle
    { a: W.h[0] - 0.55, b: W.h5 - 0.52, mesure: [W.h[0] - 0.2, W.h[4] - 0.05], c: (n) => { const k = va(n, W.h[0], W.h[4]), x = suis(P, "minuit", V1, Math.min(n, W.h[4]), 0.7)[0] - 0.75, h = va(n, W.h[4] + 0.05, W.h5 - 0.55), a = mel(-0.16, 0.02, k); return { pos: [x + 5.4 * Math.sin(a), mel(0.7, 0.9, h), Z0 + mel(5.4, 7.6, h)], look: [x, mel(1.5, 3.6, h), Z0], fov: mel(54, 58, h) }; } },
    // d'en haut : il le rabat au sol, comme Minuit l'avait fait
    { a: W.h5 - 0.52, b: W.h6 - 0.62, mesure: [W.h5 - 0.25, W.h5 + 0.5], c: (n) => { const x = Pn(W.h5)[0] - 0.4, d = va(n, W.h5 + 0.02, W.h5 + 0.4); return { pos: [x - 0.4, 1.1, Z0 + 8.4], look: [x, 3.4 - 2.3 * d, Z0], fov: 58 }; } },
    // le dernier coup, de profil
    { a: W.h6 - 0.62, b: W.h6 + 0.3, mesure: [W.h6 - 0.4, W.h6 + 0.02], c: (n) => { const x = Pn(W.h6)[0] - 0.7, k = va(n, W.h6 - 0.62, W.h6); return { pos: [x + 0.4 - 0.5 * k, 0.75, Z0 + mel(5.8, 5.0, k)], look: [x, 1.7, Z0], fov: 54 }; } },
    // Minuit traverse la grande horloge : le jour entre
    { a: W.h6 + 0.3, b: W.casse + 1.0, gros: true, large: true, c: (n) => { const m = Pm(W.h6 + 0.4), k = va(n, W.h6 + 0.3, W.casse + 0.9); return { pos: [m[0] - mel(1.9, 2.3, k), mel(1.5, 1.2, k), mel(5.4, 6.4, k)], look: [mel(-14.5, XM + 1.5, k), mel(3.4, 6.4, k), ZM], fov: 60 }; } },
    // il est debout dans la lumière ; elle court vers lui
    { a: W.casse + 1.0, b: W.vfin + 0.2, gros: true, c: (n) => { const m = Pm(n, "tete"), k = va(n, W.casse + 1, W.vfin); return { pos: [m[0] + mel(2.8, 2.4, k), mel(0.6, 0.8, k), m[2] + mel(3.3, 2.9, k)], look: [m[0] - 0.3, m[1] - 0.45, m[2]], fov: 50 }; } }]; },
  ombres: (n, { P }) => (n < W.leve - 1.0 ? [om(P, "mael", n - V1, 1.8, "L", ORANGE, { z: P("mael", n - V1, "bassin")[2] + 2.1, l: 1.7, e: 1.1, dx: -0.3 })] : []),
  special: (L, _t, cam, n, { P }) => { const c = cam.pos; salle(L, n, c); if (n < W.casse) aiguillesMur(L, n - D0); bouffees(L, victoireJ, P, n - V1, c);
    // l'ombre géante : entière, puis une déchirure de lumière, et elle s'affaisse
    const dz = n - W.dechire, kg = dz < 0 ? 1 : Math.max(0, 1 - dz / 1.1); if (kg > 0.02) { geant(L, tr(null, [XGE, 0, -7.4], [0, 0, 0], [0.84, 0.84 * kg, 0.84]) as never, n, "#0C0514", 1.6 * kg); if (dz > 0) { for (let i = 0; i < 7; i++) bx(L, [XGE + 0.5 * (i % 2 ? 1 : -1), (1 + 1.5 * i) * kg, -7.3], [0.34 + 2.2 * Math.min(1, dz / 0.5), 1.7 * kg, 0.03], "#FFF2D0", "lum", [0, 0, 0.5 * (i % 2 ? 1 : -1)], null, 1.8, N); gravats(L, [XGE, 5, -7.2], dz, { n: 50, v: 6, dir: [0, 2, 2], e: 0.3, g: 9900, reste: 1.5, tons: ["#0C0514", "#1A0A2A", "#2A1440"] }); lueur(L, [XGE, 5, -7], c, 9, 0.3 * kg, "#FFE6B0"); } }
    // l'oiseau d'Elma : il naît sur l'horloge, il tourne, il plonge dans l'ombre géante
    const bo = n - W.oiseau; if (bo > 0 && dz < 0.12) { const kp = va(n, W.plonge, W.dechire), g = Math.min(1, bo / 0.45), x = mel(-20.0 + 1.3 * Math.sin(bo * 1.5), XGE, kp), y = mel(7.6 + 0.8 * Math.sin(bo * 2.3), 6.0, kp), z = mel(-9.3, -7.2, kp); oiseauPlat(L, tr(null, [x, y, z], [0, 0, mel(0.12 * Math.sin(bo * 2), -0.5, kp)], mel(3.8, 2.0, kp) * g) as never, Math.sin(n * 10), "#0C0514"); lueur(L, [x, y, z - 0.4], c, 4.5 * g, 0.22 * (1 - kp), "#FFE2B0"); if (kp > 0) lueur(L, [x, y, z + 0.3], c, 2.5, 0.25 * kp, "#FFD9A0"); }
    // le L quitte le sol et s'envole
    const wl = n - (W.leve - 1.0); if (wl > 0 && wl < 1.1) { const m = P("mael", W.leve - 1 - V1, "bassin"), p: V3 = [m[0] - 0.8 - 1.5 * wl, 0.3 + 3.8 * wl * wl, m[2] + 1.6 - 1.2 * wl]; onoma(L, "L", p, cam, 1.1 * (1 - 0.5 * wl), "#FF7A1E", Math.min(wl, 1.0), 1.1); lueur(L, p, c, 0.8, 0.3, ORANGE); }
    // le cratère où il le rabat ; puis l'horloge vole en éclats, et les ombres volées repartent par le trou
    const xs = victoireJ.reperes.xsol; cratere(L, n - W.h5 - 0.12, [xs, 0, Z0], BOIS); fumee(L, [xs, 0, Z0], n - W.h5 - 0.2, c, "#C890FF", 18, 2.4); const u = n - W.casse; briseHorloge(L, u, HIT[0], HIT[1], c);
    if (u > 0) for (let i = 0; i < 90; i++) { const k = (alea(i * 3) + 0.45 * u * (0.5 + alea(i * 5))) % 1, a = 2 * PI * alea(i * 7), r = 1 + 5 * alea(i * 11), p: V3 = [mel(HIT[0], XM + r * Math.cos(a), k), mel(HIT[1], YM + r * Math.sin(a) + 3 * k, k), mel(ZM + 1.5, ZM - 6, k)]; bx(L, p, [0.5, 0.2, 0.2], i % 4 ? "#1A0A2A" : "#B8601E", "sans", [0, a, a], null, undefined, N); } } }, ["mael", "minuit", "elma"]);
// ================================================================== LA VILLE, LE MATIN : par l'horloge cassée, les ombres et les prénoms repartent chez eux
const V2 = W.vfin, A2 = V2 + 4.5, SOLEIL: V3 = [-470, 34, 250];
export const AUBE6 = scene(V2, A2 + 0.05, { ...DEHORS, acteurs: ["mael"], donnees: arriveJ, decor: () => panorama6(false), cache: () => true, mine: () => HOMME(0, null, 0, false), eclaire: JOUR,
  plans: () => [{ a: V2, b: A2 + 0.1, gros: true, large: true, c: (n) => chemin([[V2, [XP + 26, 93, ZT + 9], [XP, 88, ZT], 50], [A2 + 0.1, [XP + 170, 58, ZT + 84], [XP - 5, 72, ZT], 56]], n) }],
  special: (L, _t, cam, n) => { const c = cam.pos, u = n - V2, [hx, hy, hz] = HORLOGE; airDrone(L, n, c); bx(L, [hx + 0.7, hy, hz], [0.1, 7.4, 7.4], "#FFF6DC", "lum", [PI / 4, 0, 0], null, 1.8, N); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; bx(L, [hx + 0.8, hy + 4.4 * Math.cos(a), hz + 4.4 * Math.sin(a)], [0.12, 1.6 + 1.2 * alea(i), 1.1], "#1E0F2E", "sans", [a + 0.5, 0, 0], null, undefined, N); } lueur(L, [hx + 2, hy, hz], c, 14, 0.3, "#FFE6B0");
    cy(L, SOLEIL, [130, 2, 130], "#FFF2C8", "lum", [0, 0, PI / 2], null, 1.6, N); lueur(L, SOLEIL, c, 170, 0.3, "#FFD9A0");
    for (let i = 0; i < 260; i++) { const k = (alea(i * 3) + u * (0.12 + 0.1 * alea(i * 5))) % 1, az = -1.25 + 2.5 * alea(i * 7), d = 6 + (90 + 170 * alea(i * 11)) * k, p: V3 = [hx + 1 + d * Math.cos(az), Math.max(2, hy - (hy - 4) * k ** 1.25 + 7 * Math.sin(3 * k * PI) * (1 - k)), hz + d * Math.sin(az)]; if (Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > 4) bx(L, p, [1.7, 0.5, 0.6], i % 3 ? "#1A0A2A" : "#FF8A2A", i % 3 ? "sans" : "lum", [0, -az, 0.3 * Math.sin(i + 6 * u)], null, 1.3, N); } } });
// ================================================================== LA PORTE DE LA TOUR, AU SOLEIL. Ils sortent. Une femme en couleurs se retourne. Puis l'oiseau s'envole, très loin : une autre tour
const MT = matinJ.reperes, TFIN = A2 + MT.duree, mt = (k: keyof typeof MT): number => A2 + MT[k], LO = A2 + MT.loin, SOL2: V3 = [560, 62, -14];
const rond = (L: ListeO, p: V3, d: number, c: string, lum: number): void => cy(L, p, [d, 2, d], c, "lum", [0, 0, PI / 2], null, lum, N);
/** le soleil est bas, au bout de la rue : les ombres s'allongent vers la tour */
const MATINEE: NonNullable<Config["eclaire"]> = (n, e) => { const b = lumieres(["#6A8AE8", "#FFB088", "#FFE6A8"], ["#FFE8CC", "#C89070", 1.25], ["#FFD9A0", 2.0], [[25.5, 2.6, 0.8, "#FFE6C0", 30, 12], [30.5, 2.4, -0.6, "#FFD9A0", 34, 12], [22.8, 3.0, -2.7, "#FFC890", 30, 9]])(n, e); return { ...b, soleil: { ...b.soleil, dir: [0.95, 0.3, 0.12] } }; };
const LARME: Mine = { oeil: 1.2, pupille: 0.8, sourcil: -0.7, regard: [0, 0], bouche: "o", ouv: 0.4 };
export const MATIN6 = scene(A2, LO + 0.05, { ...DEHORS, dedans: true, acteurs: ["mael", "elma", "maman"], donnees: matinJ, decor: rueMatin, look: (q: string) => (q === "mael" ? "maelF6" : q), eclaire: MATINEE,
  mine: (q, n) => (q === "maman" ? (n < mt("tourne") + 0.8 ? { oeil: 0.8, sourcil: -0.2, regard: [0, 0], bouche: "ferme" } : n < mt("bras") ? LARME : { oeil: 0.5, sourcil: -0.5, regard: [0, 0], bouche: "coin", larmes: 0.9 } as Mine)
    : q === "elma" ? sanglot0("elma", n, n < mt("tourne") + 0.6 ? { oeil: 0.95, sourcil: 0, regard: [0, 0], bouche: "coin" } : { ...LARME, larmes: n > mt("maman") + 0.4 ? 0.9 : 0 } as Mine) : parle0("mael", n, { oeil: n > mt("tourne") + 0.8 ? 1.05 : 0.8, sourcil: -0.15, regard: [0, 0], bouche: n > mt("tourne") + 0.8 && n < mt("bras") ? "ferme" : "coin", marques: 0.8 })),
  plans: ({ P }) => { const Pq = (q: string, n: number): V3 => P(q, Math.max(0.02, n - A2), "tete", [0, 1.8, 0]); return [
    // la porte de la tour, au soleil : ils sortent de l'ombre
    { a: A2, b: mt("bottes") + 0.55, gros: true, large: true, c: (n) => { const k = va(n, A2, mt("bottes") + 0.6); return { pos: [mel(33.5, 32.2, k), mel(0.6, 0.8, k), mel(1.4, 0.8, k)], look: [mel(23.0, 24.0, k), mel(4.6, 2.5, k), -2.7], fov: 58 }; } },
    // tous les deux, de face : il regarde ses bottes
    { a: mt("bottes") + 0.55, b: mt("rentre") - 0.15, c: (n) => { const k = va(n, mt("bottes") + 0.5, mt("rentre")); return { pos: [mel(29.0, 28.6, k), 1.0, mel(-0.9, -1.1, k)], look: [25.35, 1.0, -2.8], fov: 44 }; } },
    // elle lève la tête vers lui : « C'est pour quand maman, elle rentre. »
    { a: mt("rentre") - 0.15, b: mt("tourne") + 0.3, gros: true, c: (n) => { const e = Pq("elma", mt("rentre")), k = va(n, mt("rentre"), mt("tourne")); return { pos: [e[0] + mel(1.8, 1.6, k), e[1] + 0.1, e[2] + mel(1.6, 1.45, k)], look: [e[0] - 0.05, e[1] + 0.1, e[2] + 0.25], fov: 42 }; } },
    // par-dessus leurs épaules : au bout de la rue, dans le soleil, une femme se retourne
    { a: mt("tourne") + 0.3, b: mt("cest") + 0.1, gros: true, large: true, c: (n) => { const k = va(n, mt("tourne") + 0.3, mt("cest")); return { pos: [mel(23.2, 23.7, k), mel(1.05, 1.15, k), mel(-1.9, -2.0, k)], look: [31.5, 1.7, -3.0], fov: mel(48, 44, k) }; } },
    // Elma court, en larmes : « Maman ! Maman, c'est moi ! »
    { a: mt("cest") + 0.1, b: mt("bras") - 0.35, gros: true, c: (n) => { const e = Pq("elma", n); return { pos: [e[0] + 2.1, e[1] + 0.05, e[2] + 0.75], look: [e[0], e[1] + 0.02, e[2]], fov: 42 }; } },
    // dans ses bras, de profil, le soleil derrière elles
    { a: mt("bras") - 0.35, b: mt("oiseau") + 0.05, gros: true, c: (n) => { const k = va(n, mt("bras") - 0.35, mt("oiseau")), e = Pq("elma", mt("bras") + 0.2); return { pos: [e[0] - mel(1.5, 1.3, k), 0.8, e[2] + mel(2.5, 2.3, k)], look: [e[0] + 0.45, e[1] - 0.05, e[2]], fov: 44 }; } },
    // Maël les regarde, sans ombre. L'ombre d'Elma fait un oiseau : il glisse jusqu'à lui, et il s'envole
    { a: mt("oiseau") + 0.05, b: LO + 0.2, gros: true, large: true, c: (n) => { const k = va(n, mt("oiseau"), LO); return { pos: [mel(22.7, 23.0, k), mel(1.35, 1.25, k), mel(-1.5, -1.6, k)], look: [30.9, mel(1.0, 1.25, k), -3.0], fov: 46 }; } }]; },
  ombres: (n, { P }) => (n > mt("sort") - 0.4 ? [om(P, "elma", n - A2, 3.0, "ELMA", "#FFD34A", { dx: -1, dz: 0.12, e: 0.9 }), om(P, "maman", n - A2, 4.2, "", "#FF9A6A", { dx: -1, dz: 0.12, e: 1.0 })] : []),
  special: (L, _t, cam, n) => { const c = cam.pos; rond(L, SOL2, 150, "#FFF2C8", 1.7); lueur(L, SOL2, c, 210, 0.32, "#FFD9A0"); lueur(L, [60, 6, -3], c, 30, 0.1, "#FFE2B0");
    const b = n - mt("oiseau"); if (b > 0) { const v = Math.max(0, n - mt("vole")), g = va(n, mt("oiseau"), mt("vole")), bat = Math.sin(n * (v > 0 ? 13 : 7)), x = mel(28.6, 26.2, g); if (v <= 0) oiseauPlat(L, tr(null, [x, 0.03, -2.6], [-PI / 2, 0, PI - 0.2], 0.9 * Math.min(1, b / 0.3)) as never, bat); else { const p: V3 = [26.2 - 0.8 * v, 0.2 + 2.6 * v + 3 * v * v, -2.6 + 0.5 * v]; oiseauPlat(L, tr(null, p, [0, PI / 2 + 0.3, 0.3], 0.8) as never, bat, "#1A0A2A"); lueur(L, p, c, 1.2, 0.25, "#FFD9A0"); } } } }, ["mael", "elma", "maman"]);
// ================================================================== DERNIÈRE IMAGE : l'oiseau vole vers le soleil. Très loin, une autre ville, une autre tour : deux yeux s'y ouvrent
const TOUR2: V3 = [330, 0, 6];
export const LOIN6 = scene(LO, TFIN + 0.05, { ...DEHORS, acteurs: ["mael"], donnees: arriveJ, decor: vide_, cache: () => true, mine: () => HOMME(0, null, 0, false), eclaire: lumieres(["#4A5AC8", "#FF9A7A", "#FFE2A8"], ["#FFE6C8", "#C08060", 1.1], ["#FFE0B0", 1.4], [[20, 44, 6, "#FFE6C0", 60, 40]]),
  plans: () => [{ a: LO, b: TFIN + 0.2, gros: true, large: true, c: (n) => { const k = va(n, LO, TFIN); return { pos: [mel(0, 26, k), mel(40, 43, k), 0], look: [300, mel(74, 82, k), 2], fov: mel(46, 40, k) }; } }],
  special: (L, _t, cam, n) => { const c = cam.pos, u = n - LO, y = va(n, mt("yeux"), mt("yeux") + 0.25); rond(L, [460, 92, 6], 230, "#FFC870", 1.15); rond(L, [458, 92, 6], 180, "#FFE6A8", 1.3); lueur(L, [440, 92, 6], c, 300, 0.1, "#FFB070"); autreTour(L, TOUR2, 11, y, "#160C28", 1.7); lueur(L, [TOUR2[0] - 3, 128, TOUR2[2]], c, 30, 0.4 * y, "#8E3CFF");
    bx(L, [170, -3, 0], [700, 0.5, 1400], "#2A1C46", "sans", undefined, null, undefined, N); for (let i = 0; i < 70; i++) { const z = -330 + 9.6 * i + 4 * alea(i), h = 10 + 46 * alea(i * 3) ** 2; if (Math.abs(z - TOUR2[2]) > 40) bx(L, [326 + 20 * alea(i * 5), h / 2, z], [0.5, h, 6 + 6 * alea(i * 7)], i % 2 ? "#1E1234" : "#2A1A42", "sans", undefined, null, undefined, N); } for (let i = 0; i < 12; i++) lueur(L, [250, 4 + 4 * alea(i), -300 + 55 * i], c, 50, 0.1, "#FF9A7A");
    const p: V3 = [mel(14, 70, k01(u, 0, 2.7) ** 0.8), 44.5 + 5 * u + 1.2 * Math.sin(3 * u), 2.5 + 2.5 * Math.sin(1.3 * u)]; oiseauPlat(L, tr(null, p, [0, -PI / 2 + 0.2, 0.25], 2.0) as never, Math.sin(n * 12), "#160C28"); } });

export const SCENES_FINAL: Record<string, SceneJouee> = { ouv: OUV6, arrive: ARRIVE6, toit: TOIT6, air: AIR6, rouages: ROUAGES6, trou: TROU6, descend: DESCEND6, victoire: VICTOIRE6, aube: AUBE6, matin: MATIN6, loin: LOIN6 };
/** [scène, à partir de quelle seconde, son zéro] : le plan d'Elma coupe les rouages en deux */
export const ORDRE_FINAL: Array<[string, number, number]> = [["ouv", 0, 0], ["arrive", OUV, OUV], ["toit", D0, D0], ["air", D0 + T.air, D0 + TA], ["rouages", D0 + R.rouages, D0 + TR], ["trou", D0 + EA, D0 + EA], ["rouages", D0 + EB, D0 + TR], ["descend", F1, F1], ["victoire", V1, V1], ["aube", V2, V2], ["matin", A2, A2], ["loin", LO, LO]];
export const DUREE_EPISODE = TFIN;
/** on change de lieu : une ombre balaie l'image */
export const PASSAGES_FINAL = [OUV, V2, A2];
/** pour le son, en secondes de l'épisode : [seconde, force, côté, qui] de chaque coup, et les repères */
const plus = (o: Record<string, unknown>, d: number): Record<string, unknown> => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" && !k.startsWith("x") && k !== "roue" && k !== "zero" ? v + d : Array.isArray(v) && k !== "roue" ? v.map((x) => (x as number) + d) : v]));
export const SONS_FINAL = { coups: ([["toit", D0], ["rouages", D0 + TR], ["victoire", V1]] as Array<[string, number]>).flatMap(([nom, z]) => SCENES_FINAL[nom].CHOCS.map(([t, c]): [number, number, number, string] => [t + z, c.force, Math.sign(c.u[0]), c.qui])),
  reperes: { ...plus({ ...T, ...R, casse: CASSE, elmaA: EA, elmaB: EB }, D0), ...Object.fromEntries((["tiens", "attends", "mains", "oiseau", "baisse", "plonge", "dechire", "leve", "regarde", "tant", "h5", "h6", "vfin"] as const).map((k) => ["v_" + k, V[k] + V1])), v_h: V.h.map((x) => x + V1), v_vcasse: V.casse + V1, ouv: OUV, combat: D0, f1: F1, v1: V1, v2: V2, a2: A2, ...Object.fromEntries(Object.entries(MT).map(([k, v]) => ["m_" + k, A2 + v])), duree: TFIN } };
void TT;
