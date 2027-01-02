/** LE DERNIER PRÉNOM, épisode 6 « Le dernier prénom » (docs/DERNIER-PRENOM-EP6-V1.md) : LE GRAND COMBAT, version 3 (Gabriel : « on comprend rien », « plus d'émotions », « le boss final stylé », « des paroles », « le décor plus épique »).
 *  Quatre temps, des plans de profil qui tiennent, des paroles : 1. il esquive les mains dans le dos ; 2. il se bat vraiment, le cadran casse ; 3. la chute, Elma crie, il se relève ; 4. Minuit reprend le M, le A, le Ë.
 *  Corps : scripts/mouvement/combats_final.py (toit, air, trou, rouages). Son : scripts/longue/audio_final.py. n = la seconde du combat. */
import airJ from "../../../../public/mouvement/final-air.json";
import paroles from "../../../../public/mouvement/paroles-final.json";
import rouagesJ from "../../../../public/mouvement/final-rouages.json";
import toitJ from "../../../../public/mouvement/final-toit.json";
import trouJ from "../../../../public/mouvement/final-trou.json";
import { bx, type ListeO } from "../atelier/dessin";
import { PI, alea, k01, mel, type V3 } from "../fleurs/poses";
import { gravats } from "../niveau99/combat";
import { lueur } from "../prenom/neon";
import { XM, YM, ZM, aiguilles, aiguillesMur, arene6, briseCadran, cadranToit, fumee, gouffre, lumieres, ombreGeante, puits, roue, tourelle, tourne2, vide_ } from "./etages";
import { onoma } from "./Manga";
import { cratere, type Config, type Outils, type SceneJouee } from "./moteur";
import { lisse, outils } from "./outils";
import { om } from "./quatre";
import type { Mine } from "./visage";

const R = rouagesJ.reperes, XT = toitJ.reperes.xtour, XK = toitJ.reperes.xcasse, { parle, sanglot, scene } = outils(paroles as never), ORANGE = "#FF7A1C", N = false as const, Z0 = -1;
type Pp = Outils["P"]; const BOIS = ["#6B4438", "#5A3A34", "#8A5A42"], VERRE = ["#FFC860", "#3A2450", "#FFE6A8", "#2A173E"];
const COMMUN = { ech: { mael: 1, minuit: 1.32, elma: 0.68 }, acteurs: ["mael", "minuit"], look: (q: string) => (q === "mael" ? "maelF6" : q === "minuit" ? "spectreN" : q), dedans: true, rue: { vide: true }, rond: () => false, brume: () => 0, echarpe: (q: string) => q === "mael", lumiere: () => 0.5 } satisfies Partial<Config>;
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
const bouffees = (L: ListeO, J: { teles?: unknown }, P: Pp, t: number, cam: V3): void => { for (const [q, a, b] of (J.teles ?? []) as Array<[string, number, number]>) if (q === "minuit") { for (const [T, d] of [[a, -0.03], [b, 0.03]] as const) { const p = P("minuit", Math.max(0.02, T + d), "bassin"); fumee(L, [p[0], Math.max(0, p[1] - 1.2), p[2]], t - T + 0.04, cam, "#9A5CFF", 12, 0.7); } } };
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
    { a: T.gifle - 0.3, b: T.tour + 0.78, gros: true, c: (n) => { const m = S(n, 0.2), k = va(n, T.gifle + 0.04, T.gifle + 0.62), h = va(n, T.tour + 0.3, T.tour + 0.8); const x0 = P("minuit", T.gifle, "bassin")[0]; return { pos: [mel(x0 - 0.9, m[0] + 2.4, k), mel(0.9, 0.75, k), mel(6.2, 6.8 - 0.8 * h, k)], look: [mel(x0 - 1.3, m[0] - 0.3, k), mel(1.6, 1.3 - 0.3 * h, k), mel(Z0, m[2], k)], fov: 58 }; } },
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
    { a: TA, b: T.air + 1.35, gros: true, c: (n) => { const k = va(n, T.air - 0.1, T.air + 1.4); return { pos: [0.5, mel(5.2, 7.4, k), 1.5], look: [-0.1, 1.3, 0], fov: 50 }; } },
    // de profil, tout près : ses yeux se ferment
    { a: T.air + 1.35, b: R.rouages + 0.2, gros: true, c: (n) => { const k = va(n, T.air + 1.35, R.rouages); return { pos: [mel(1.5, 1.1, k), mel(0.9, 1.25, k), mel(5.0, 4.2, k)], look: [0.05, 1.25, 0], fov: 50 }; } }], ombres: () => [],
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
    { a: TR, b: R.rouages + 1.15, gros: true, c: (n) => { const k = va(n, R.rouages + 0.2, R.rouages + 1.3); return { pos: [mel(-19.6, -20.2, k), mel(5.2, 2.6, k), mel(5.2, 4.2, k)], look: [mel(-17.9, -17.7, k), mel(0.3, 0.5, k), Z0], fov: 56 }; } },
    // Minuit descend sans toucher terre, devant la grande horloge ; Maël est par terre, devant nous
    { a: R.rouages + 1.15, b: EA, gros: true, c: (n) => { const k = va(n, R.rouages + 1.1, EA); return { pos: [mel(-13.2, -13.6, k), mel(0.5, 0.42, k), mel(7.1, 6.5, k)], look: [-15.7, mel(4.9, 3.3, k), Z0], fov: 60 }; } },
    // sa main se ferme ; il se relève, en feu
    { a: EB, b: R.leve + 0.35, gros: true, c: (n) => { const k = va(n, EB + 0.3, R.leve), m = P("mael", Math.max(0.02, n - TR), "tete", [0, 1.8, 0]); return { pos: [mel(-16.3, -15.4, k), mel(0.4, 1.0, k), mel(0.9, 2.6, k)], look: [m[0] + 0.1, m[1] - mel(0.1, 0.45, k), m[2]], fov: mel(44, 52, k) }; } },
    // un seul plan, de profil : Minuit frappe, Maël a lu son ombre ; quatre coups, un cinquième
    { a: R.leve + 0.35, b: R.mega + 0.45, mesure: [R.atk - 0.2, R.mega + 0.02], c: (n) => { const k = va(n, R.r[0], R.mega), m = suis(P, "minuit", TR, Math.min(Math.max(n, R.atk - 0.25), R.mega - 0.72), 0.7)[0] - mel(0.55, 0.85, va(n, R.r[3], R.mega)), a = mel(-0.2, -0.04, k); return { pos: [m + 5.2 * Math.sin(a), 0.7, Z0 + 5.2 * Math.cos(a)], look: [m, 1.5, Z0], fov: 54 }; } },
    // la grande roue
    { a: R.mega + 0.45, b: R.ting2 - 0.95, gros: true, c: (n) => { const k = va(n, R.mega + 0.3, R.roue_); return { pos: [mel(-12.6, XG - 4.6, k), mel(0.9, 1.1, k), mel(5.4, 5.2, k)], look: [mel(-12, XG + 0.1, k), mel(1.8, 1.75, k), mel(Z0, ZG, k)], fov: 56 }; } },
    // son ombre monte sur toute l'horloge : Maël est tout petit devant
    { a: R.ting2 - 0.95, b: R.M - 0.62, gros: true, c: (n) => { const k = va(n, R.ting2 - 0.95, R.M - 0.6), m = S(R.M - 1, 0.1); return { pos: [m[0] + mel(0.2, 0.6, k), mel(0.5, 0.42, k), mel(7.8, 7.0, k)], look: [m[0] + 1.0, mel(3.6, 5.2, k), -6], fov: 62 }; } },
    // il reprend les lettres : M, A, Ë
    { a: R.M - 0.62, b: R.ko - 0.4, c: (n) => { const k = va(n, R.M, R.ko), m = S(n, 0.6)[0] + mel(0.9, 0.35, k), a = mel(-0.2, 0.16, k); return { pos: [m + 5.8 * Math.sin(a), 0.7, Z0 + 5.8 * Math.cos(a)], look: [m, 1.5 + 0.3 * k, Z0], fov: 56 }; } },
    { a: R.ko - 0.4, b: R.fin + 0.2, gros: true, c: (n) => { const f = S(R.ko + 1.2, 0.1), q = va(n, R.ko + 1.0, R.fin - 1), h = va(n, R.ko - 0.1, R.ko + 0.2); return { pos: [f[0] - mel(1.4, 2.0, q), mel(0.45, 2.4, q), f[2] + mel(6.4, 5.8, q)], look: [f[0] + 0.55, mel(mel(2.2, 1.5, h), 0.95, q), f[2]], fov: 56 }; } }]; },
  ombres: (n, { P }) => { const k = perdu(n); return n < R.leve - 0.3 || (n > R.mega + 0.45 && n < R.M - 0.62) ? [] : [om(P, "mael", n - TR, [8, 5.4, 3.4, 1.8][k], "MAËL".slice(k), ORANGE, { dx: -0.55, e: [1, 0.95, 0.9, 0.8][k], ...(n > R.ko ? { z: P("mael", n - TR, "bassin")[2] + 2.1, l: 1.7, e: 1.1, dx: -0.3 } : {}) })]; },
  special: (L, _t, cam, n, { P }) => { const c = cam.pos; tourne2(L, n, c); aiguillesMur(L, n); const u = n - R.rouages - 0.02; cratere(L, u + 0.2, [-18, 0, Z0], BOIS); fumee(L, [-18, 0, Z0], u, c, "#FF9A6A"); gravats(L, [-18, 6, Z0], u + 0.5, { n: 30, v: 2.5, dir: [0, -3, 0.4], e: 0.2, g: 8800, reste: 30, tons: VERRE }); const f = P("mael", R.ko + 0.5 - TR, "bassin"); cratere(L, n - R.ko + 0.15, [f[0], 0, f[2]], BOIS); fumee(L, [f[0], 0, f[2]], n - R.ko, c, "#C890FF", 20, 3);
    bouffees(L, rouagesJ, P, n - TR, c); lueur(L, [-18, 14, Z0], c, 4, 0.12 * (1 - va(n, R.leve, R.leve + 2)), "#FFE8C8");
    // la grande roue : il la décroche, elle part en roulant ; la fumée ; deux yeux s'allument dedans, et son ombre monte sur l'horloge
    const v = n - R.roue_ + 0.12, d = v > 0 ? 9 * (1 - Math.exp(-0.9 * v)) : 0; roue(L, [XG + 0.6 + d, RG + 0.15 + (v > 0 ? 0.5 * Math.abs(Math.sin(5 * v)) * Math.exp(-1.6 * v) : 0), ZG - 1.1], RG, v > 0 ? 0.4 + d / RG : 0.4, "#D98A44", 12); gravats(L, [XG, 1.4, ZG - 0.6], v, { n: 60, v: 5.4, dir: [2, 4.4, 2], e: 0.24, g: 8300, reste: 30, tons: ["#C97A3C", "#9A5A32", "#FFB45A"] }); fumee(L, [XG, 0.2, ZG], v, c, "#B89088", 26, 3.4);
    yeux(L, [XG + 0.1, 2.3, ZG + 0.5], k01(n, R.ting2 - 0.75, R.ting2 - 0.55) * (1 - k01(n, R.M - 0.72, R.M - 0.62)), c, [0, PI / 2, 0]); ombreGeante(L, va(n, R.ting2 - 0.7, R.ting2 + 0.5), n, P("mael", R.M - 1 - TR, "bassin")[0] + 1.6);
    // chaque lettre se décolle de son ombre, par terre, et file dans la main de Minuit
    LETTRES.forEach(([m, t0]) => { const w = n - t0, D = m === "Ë" ? 0.6 : 0.98; if (w < 0 || w > D) return; const q = P("minuit", n - TR, "torse"), g = P("mael", t0 - TR, "bassin"), k = lisse(k01(w, 0.5 * D, D)), p: V3 = [mel(g[0] - 0.9, q[0], k), mel(0.3 + 2.0 * lisse(k01(w, 0, 0.25)), q[1], k), mel(g[2] + 1.3, q[2] + 0.5, k)]; onoma(L, m, p, cam, mel(1.3, 0.4, k), "#FF7A1E", Math.min(w, D - 0.08), D); lueur(L, p, c, 0.9 * (1 - 0.5 * k), 0.3, ORANGE); }); } }, ["mael", "minuit"]);

export const SCENES_FINAL: Record<string, SceneJouee> = { toit: TOIT6, air: AIR6, rouages: ROUAGES6, trou: TROU6 };
/** [scène, à partir de quelle seconde, son zéro] : le plan d'Elma coupe les rouages en deux */
export const ORDRE_FINAL: Array<[string, number, number]> = [["toit", 0, 0], ["air", T.air, TA], ["rouages", R.rouages, TR], ["trou", EA, EA], ["rouages", EB, TR]];
export const DUREE_COMBAT = R.fin;
/** pour le son : [seconde, force, côté, qui] de chaque coup, et les repères */
export const SONS_FINAL = { coups: [["toit", 0], ["rouages", TR]].flatMap(([nom, z]) => SCENES_FINAL[nom as string].CHOCS.map(([t, c]): [number, number, number, string] => [t + (z as number), c.force, Math.sign(c.u[0]), c.qui])), reperes: { ...T, ...R, casse: CASSE, elmaA: EA, elmaB: EB } };
void TT;
