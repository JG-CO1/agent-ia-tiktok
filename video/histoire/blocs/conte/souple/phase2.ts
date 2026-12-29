/** LE DERNIER PRÉNOM, épisode 1 — la deuxième phase du duel : ils disparaissent, on ne voit plus que les chocs ; le taxi ; puis Maël donne tout. Chorégraphie : scripts/mouvement/duel_minuit2.py. */
import donnees from "../../../../public/mouvement/duel-minuit2.json";
import { bx } from "../atelier/dessin";
import { PI, alea, borne, k01, mel, type V3 } from "../fleurs/poses";
import { gravats, rayons } from "../niveau99/combat";
import { etincelles, lueur } from "../prenom/neon";
import { chapeau } from "./duel";
import { eclabousse, onde } from "./combat";
import { moteur } from "./moteur";

const FANTOMES: Array<[number, V3, 0 | 1]> = [[4, [-18.2, 1.3, -1], 0], [4.7, [-12.8, 2.1, -1.8], 1], [5.4, [-16.2, 3.8, -2.6], 0], [6, [-14, 1.2, 0.2], 1], [8.3, [-18.6, 2.6, -1.6], 1], [8.9, [-13, 4.2, -2.8], 0], [9.5, [-16.8, 1.2, 0], 1], [10, [-14.6, 5.2, -2], 0], [12.2, [-13.6, 2.4, -1.4], 1], [12.9, [-16.6, 1.3, -0.8], 0]];
const TAXI = 17.7;
export const PHASE2 = moteur({
  donnees, acteurs: ["mael", "minuit"], ech: { mael: 1, minuit: 1.32 }, look: (q) => (q === "mael" ? "maelF" : "spectre"), fin: 56, casse: true, sans: () => ["chapeau", "ruban"],
  serre: [[0, 0], [3, 2.5], [7, 6], [11, 10], [14, 13], [18.5, 16.5], [24, 21.5], [26.5, 24], [28, 25], [46.5, 43], [49.5, 45.5], [56, 51]], ancres: [3, 18.5, 24, 26.5, 49.5],
  gel: (_c, n) => (n === 7 || n === 11 ? 0.2 : n === 14 ? 0.16 : n === 46.5 ? 0.24 : undefined), faible: (c) => c.qui === "mael" && c.T > (27 * 30) / 176 && c.T < (46 * 30) / 176,
  bd: [[7, "KLANG !", 1.1, "mael", 0.3, -0.2, 1.5, 1], [14, "BAAM !", 1.0, "minuit", 0.26, 0.9, 1.35, 0.32], [35, "VLAN !", 0.9, "mael", 0.2, -0.9, 1.0, 0.2], [46.5, "KABAM !", 1.25, "mael", 0.46, -0.4, 1.5, 1]],
  tings: [53], rue: { doigt: -9, up: -9, vitre: -9, sol: -99, taxi: 2.63 },
  aura: (q, n) => (q === "mael" ? (n < 14 ? 0.8 : n < 22.5 ? 0.08 : n < 47 ? mel(0.1, 1.25, k01(n, 22.5, 25)) : mel(1.0, 0.25, k01(n, 47, 53))) : n < 28 ? 0.7 : n < 51 ? 0.22 : mel(0.22, 0.95, k01(n, 51, 54))),
  mine: (q, n, t, ch) => {
    if (q === "minuit") { const g = { oeil: 0.78, sourcil: 0.9, regard: [0, -0.4] as [number, number], bouche: "coin" as const, ombre: 0.7 }; if (n > 27.5 && n < 51) return ch && ch.v < 0.26 ? { ...g, oeil: 1.1, sourcil: -0.6, bouche: "o", ouv: 0.8 } : { ...g, oeil: 0.5, bouche: "grimace" }; return n >= 51 && n < 53 ? { ...g, oeil: 0.35, bouche: "ferme" } : g; }
    const cl = Math.floor(t * 60) % 170 < 6 ? 0.2 : 1, b = { marques: 0.5, sueur: 0.8, regard: [0, 0.25] as [number, number] }, rage = { ...b, oeil: 0.95, sourcil: 1, bouche: "cri" as const, ouv: 0.9 };
    if (n < 3) return { ...b, oeil: 0.9 * cl, sourcil: 1, bouche: "coin" }; if (n < 13.8) return rage; if (n < 14.6) return { ...b, oeil: 1.25, pupille: 0.45, sourcil: -1, bouche: "o", ouv: 1 }; if (n < 20) return { ...b, oeil: 0, serre: true, sourcil: 0.7, bouche: "cri", ouv: 1, sueur: 1 }; if (n < 22.4) return { ...b, oeil: 0.55, oeil2: 0, serre: true, sourcil: 0.4, bouche: "grimace", ouv: 0.8, sueur: 1 }; if (n < 24.5) return { ...b, oeil: 1.0, sourcil: 1, bouche: "dents", ombre: 0.5 }; if (n < 49) return rage; if (n < 53) return { ...b, oeil: 0.9 * cl, sourcil: 0.6, bouche: "o", ouv: 0.5 + 0.4 * Math.sin(t * 9), sueur: 1 }; return { ...b, oeil: 1.15, pupille: 0.6, sourcil: -0.9, bouche: "o", ouv: 0.6, sueur: 1 };
  },
  plans: ({ C, P, vue, doux, moy, B }) => [
    { a: 0, b: 3.4, c: (T, k) => vue([mel(-13.7, -14.4, k), 0, -1], mel(0.26, 0.14, k), mel(8.0, 7.0, k), 0.8, 1.5, 50) },
    { a: 3.4, b: 12.6, c: (_T, k) => ({ pos: [mel(-15.2, -15.7, k), mel(1.3, 1.0, k), mel(6.6, 5.8, k)], look: [mel(-15.4, -14.2, doux(k)), mel(2.7, 3.3, k), -1.6], fov: 58 }) },
    { a: 12.6, b: 15.2, c: (_T, k) => vue([mel(-16.7, -16.2, k), 0, -1], mel(0.42, 0.55, k), mel(4.6, 4.2, k), 0.8, 1.4, 48) },
    { a: 15.2, b: 19.2, c: (_T, k) => ({ pos: [mel(-15.0, -14.6, k), 1.15, mel(1.3, 0.6, k)], look: [mel(-12.8, -11.7, k), 1.1, -4.8], fov: 50 }) },
    { a: 19.2, b: 27.2, gros: true, c: (T, k) => { const m = C("mael", Math.min(T, B(25)), 0.3), hh = moy((x) => P("mael", Math.min(x, B(26.1)), "tete", [0, 1.9, 0]), T, 0.3)[1]; return { pos: [m[0] - mel(1.5, 1.9, k), 0.45, m[2] + mel(2.2, 2.7, k)], look: [m[0], 0.6 * hh, m[2]], fov: mel(48, 54, k) }; } },
    { a: 27.2, b: 34.2, c: (T, k) => vue([C("minuit", T, 0.5)[0], 0, -1], mel(0.42, 0.22, k), mel(5.0, 4.7, k), 0.8, 1.5, 49) },
    { a: 34.2, b: 43.6, c: (T, k) => vue([C("minuit", T, 0.5)[0], 0, -1], mel(-0.35, -0.12, k), mel(4.9, 4.6, k), 0.7, 1.5, 49) },
    { a: 43.6, b: 47.8, c: (T, k) => vue([C("minuit", B(45), 0.4)[0] - 0.4, 0, -1], mel(0.5, 0.36, k), mel(4.8, 4.2, doux(k)), 0.6, 1.5, 48) },
    { a: 47.8, b: 52.2, c: (T, k) => vue([C("minuit", T, 0.4)[0] - 1.0, 0, -1], mel(0.24, 0.1, k), mel(5.2, 5.8, k), 0.6, 1.5, 50) },
    { a: 52.2, b: 56, gros: true, c: (T, k) => { const hh = moy((x) => P("minuit", x, "tete", [0, 1.85, 0]), T, 0.3); return { pos: [hh[0] - mel(2.2, 1.7, k), 1.8, hh[2] + mel(2.0, 1.5, k)], look: [hh[0], hh[1] - 0.05, hh[2]], fov: 42 }; } },
  ],
  ombres: (n, { C, B }) => (n < 3 || (n > 27.3 && n < 56) ? [{ x: C("mael", B(n), 0.15)[0], z: C("mael", B(n), 0.15)[2] + 0.15, l: 2.0, dx: -0.55, dz: 1, e: 0.75, mot: "MAËL", c: "#FF7A1C" }] : []),
  lampe: (n, { C, B }) => (n < 13 ? -15.4 : C("mael", B(n), 0.6)[0]),
  special: (L, t, cam, n, { seconde, P, B, corpsA }) => {
    if (n < 14.8 || n > 27.2) chapeau(L, 60);
    // on ne les voit plus : seulement les chocs, partout dans la rue, au sol et dans les airs
    FANTOMES.forEach(([m, p, q], i) => { const u = t - seconde(m), c = q ? "#B070FF" : "#FFB050"; if (u < 0 || u > 1.6) return; if (u < 0.05) rayons(L, cam, p, { n: 14, g: i * 9, r: 0.25, l: 0.5, e: 0.012, c: "#FFFFFF", lum: 1.2 }); lueur(L, p, cam.pos, 1.1, 0.42 * Math.exp(-u * 9), c); etincelles(L, p, t, seconde(m), c, 26, 2.0); if (p[1] < 2.7) { onde(L, u, [p[0], 0, p[2]], 2.4, 0.5, 0.3, 40 + i); eclabousse(L, [p[0], 0.05, p[2]], u, 16, 3, 900 + i); gravats(L, [p[0], 0.1, p[2]], u, { n: 8, v: 3.4, dir: [0, 4, 0.4], e: 0.13, g: 70 + i * 40, reste: 2 }); }
      for (let j = 0; j < 22; j++) { const a = (j / 22) * 2 * PI, r = 0.3 + 2.0 * (1 - Math.exp(-u * 9)), e = 0.05 * Math.max(0, 1 - u / 0.4); if (e > 0.003) bx(L, [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), p[2]], [0.34, e, e], j % 3 ? "#FFFFFF" : c, "lum", [0, 0, a + PI / 2], null, 1, false); } });
    // le taxi se plie autour de lui ; plus tard, il s'embrase et la rue s'éclaire en orange
    const u = t - seconde(TAXI); if (u > 0) gravats(L, [-11.4, 0.9, -5.0], u, { n: 26, v: 3.6, dir: [0, 3.6, 2.2], e: 0.13, g: 4400, reste: 30, tons: ["#FFC21F", "#D99A10", "#C8D4F2"] });
    const f = k01(n, 22.8, 24) * (1 - k01(n, 26.4, 27.2)); if (f > 0) { const m = P("mael", corpsA(t), "bassin"); for (let i = 0; i < 70; i++) { const v = (t * (1.1 + alea(i)) + alea(i * 3)) % 1, a = 2 * PI * alea(i * 5) + t, r = 0.5 + 0.9 * alea(i * 7); bx(L, [m[0] + r * Math.cos(a), 0.1 + 4.6 * v, m[2] + r * Math.sin(a)], [0.02, (0.25 + 0.6 * alea(i * 11)) * f, 0.02], i % 3 ? "#FF8A2A" : "#FFE3A8", "lum", undefined, null, 1.1, false); } for (let k = 0; k < 3; k++) onde(L, (t - seconde(22.8 + k * 1.2)), [m[0], 0, m[2]], 3.0, 0.7, 0.3, 700 + k); void borne; }
    void B;
  },
});
