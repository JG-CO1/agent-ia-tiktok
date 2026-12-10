/**
 * « Bakoutoubo » (humour) — les personnages, en boîtes et plaques (cf. objets.tsx). Le héros est le SEUL personnage aux couleurs froides (sweat à capuche turquoise,
 * mèche blonde en bataille, sac à dos jaune, baskets blanches). Tous les Bakoutoubo sont identiques (coupe au carré brune, pull orange-rouge, badge blanc, grand
 * sourire serein) ; chaque rôle n'ajoute qu'UN accessoire. Le squelette et le hamster ont eux aussi la coupe et le badge.
 */
import type { Act } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { squelette, tr, type M4, type V3 } from "./poses";
import { peauRouge, texBadge, texListe, texProduit, texVisage } from "./toile";

export const C = {
  turq: "#12C2C9",
  turqF: "#0C9AA6",
  jean: "#2B3F6B",
  blanc: "#F7F7F4",
  blond: "#F8D85A",
  sac: "#FFC400",
  peauH: "#F2C7A2",
  pull: "#E8472A",
  pullF: "#C2381E",
  pant: "#5A4636",
  chauss: "#2E2622",
  brun: "#5B3A26",
  peauB: "#E9B98F",
  os: "#EFEAD8",
  or: "#E8B923",
  noir: "#1D1D22",
};

/** Coupe au carré brune : calotte, nuque, côtés, frange. `M` = repère de la tête ; `e` = échelle. */
export function carre(L: Liste, M: M4, c = C.brun, e = 1): void {
  bx(L, [0, 0.845 * e, -0.02 * e], [0.92 * e, 0.17 * e, 0.92 * e], c, "mat", undefined, M);
  bx(L, [0, 0.47 * e, -0.44 * e], [0.92 * e, 0.72 * e, 0.1 * e], c, "mat", undefined, M);
  bx(L, [0.435 * e, 0.47 * e, -0.06 * e], [0.09 * e, 0.72 * e, 0.74 * e], c, "mat", undefined, M);
  bx(L, [-0.435 * e, 0.47 * e, -0.06 * e], [0.09 * e, 0.72 * e, 0.74 * e], c, "mat", undefined, M);
  bx(L, [0, 0.735 * e, 0.42 * e], [0.84 * e, 0.11 * e, 0.07 * e], c, "mat", undefined, M);
}
/** Haut-de-forme (bord, calotte, ruban doré) posé à `h` au-dessus du crâne. */
export function hautDeForme(L: Liste, M: M4, h = 0): void {
  bx(L, [0, 0.96 + h, 0], [1.16, 0.07, 1.16], C.noir, "lisse", undefined, M);
  bx(L, [0, 1.3 + h, 0], [0.72, 0.62, 0.72], C.noir, "lisse", undefined, M);
  bx(L, [0, 1.07 + h, 0], [0.77, 0.13, 0.77], C.or, "metal", undefined, M);
}
/** Écharpe de maire, violet et or, en bandoulière ; `k` = déroulé (0..1). */
export function echarpe(L: Liste, M: M4, k = 1): void {
  if (k <= 0.02) return;
  const l = 1.32 * k;
  bx(L, [0, 0.52, 0.243], [0.22, l, 0.03], "#6A2FB3", "mat", [0, 0, 0.72], M);
  bx(L, [0.085, 0.595, 0.249], [0.04, l, 0.03], C.or, "metal", [0, 0, 0.72], M);
  bx(L, [-0.085, 0.445, 0.249], [0.04, l, 0.03], C.or, "metal", [0, 0, 0.72], M);
  bx(L, [0, 0.52, -0.243], [0.22, l, 0.03], "#6A2FB3", "mat", [0, 0, -0.72], M);
  if (k > 0.9) bx(L, [-0.42, 0.06, 0.2], [0.2, 0.34, 0.1], "#6A2FB3", "mat", [0, 0, 0.1], M);
}

function membres(L: Liste, sq: ReturnType<typeof squelette>, haut: string, bas: string, chauss: string, peau: string, fin = 1, long = 0): void {
  const l = 0.46 * fin;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [l, 0.475, l], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [l * 0.98, 0.335, l * 0.98], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.04], [0.47 * fin, 0.14, 0.56 * (fin < 1 ? 0.7 : 1)], chauss, "lisse", undefined, g);
  }
  const a = 0.44 * fin;
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [a, 0.5, a], haut, "mat", undefined, b);
    const s = c === sq.coudeD ? long : 0;
    bx(L, [0, -0.17 - s / 2, 0], [a * 0.98, 0.34 + s, a * 0.98], haut, "mat", undefined, c);
    bx(L, [0, -0.435 - s, 0], [0.42 * fin, 0.15, 0.42 * fin], peau, "mat", undefined, c);
  }
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, temps = 0): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  // ================================================================ le squelette pédagogique
  if (a.role === "squelette") {
    membres(L, sq, C.os, C.os, C.os, C.os, 0.36);
    bx(L, [0, 0.5, -0.05], [0.14, 1.0, 0.14], C.os, "mat", undefined, T);
    for (let i = 0; i < 4; i++) bx(L, [0, 0.32 + i * 0.17, 0], [0.8 - i * 0.04, 0.08, 0.4], C.os, "mat", undefined, T);
    bx(L, [0, 0.96, 0], [1.3, 0.1, 0.18], C.os, "mat", undefined, T);
    bx(L, [0, 0.02, 0], [0.72, 0.2, 0.32], C.os, "mat", undefined, sq.bassin);
    bx(L, [0, 0.4, 0], [0.76, 0.76, 0.76], C.os, "mat", undefined, H);
    pq(L, [0, 0.4, 0.383], [0.76, 0.76], texVisage({ type: "squelette", peau: C.os, face: a.face, ouv: 0 }), { M: H });
    carre(L, H);
    pq(L, [0.18, 0.66, 0.205], [0.4, 0.182], texBadge(1), { M: T, rug: 0.5 });
    return;
  }
  const heros = a.role === "heros";
  const peau = heros ? peauRouge(C.peauH, a.rouge ?? 0) : C.peauB;
  const blouse = a.role === "medecin";
  const haut = heros ? C.turq : blouse ? C.blanc : C.pull;
  membres(L, sq, haut, heros ? C.jean : C.pant, heros ? C.blanc : C.chauss, peau, 1, a.long ?? 0);
  // ---------------------------------------------------------------- torse
  bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], heros ? C.turq : C.pull, "mat", undefined, T);
  bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], heros ? C.jean : C.pant, "mat", undefined, sq.bassin);
  // ---------------------------------------------------------------- tête, visage
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  const lun = a.lunettes === undefined ? undefined : Math.round(a.lunettes * 20) / 20;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ type: heros ? "heros" : "bakou", peau, face: a.face, ouv: a.ouv, rondes: a.role === "prof", noires: lun, moustache: (a.moustache ?? 0) > 0.98 }), { M: H });
  if (heros) {
    // mèche blonde en bataille
    bx(L, [0, 0.85, -0.03], [0.88, 0.16, 0.88], C.blond, "mat", undefined, H);
    bx(L, [0, 0.6, -0.43], [0.88, 0.5, 0.09], C.blond, "mat", undefined, H);
    bx(L, [0.43, 0.66, -0.12], [0.07, 0.36, 0.6], C.blond, "mat", undefined, H);
    bx(L, [-0.43, 0.66, -0.12], [0.07, 0.36, 0.6], C.blond, "mat", undefined, H);
    bx(L, [0.14, 1.0, 0.16], [0.36, 0.3, 0.3], C.blond, "mat", [0.2, 0.3, 0.55], H);
    bx(L, [-0.2, 0.99, -0.08], [0.3, 0.26, 0.34], C.blond, "mat", [-0.3, 0.2, -0.5], H);
    bx(L, [0.02, 1.05, -0.26], [0.22, 0.3, 0.22], C.blond, "mat", [-0.5, 0, 0.2], H);
    bx(L, [0.16, 0.76, 0.42], [0.46, 0.2, 0.08], C.blond, "mat", [0, 0, 0.34], H);
    bx(L, [-0.24, 0.8, 0.41], [0.26, 0.14, 0.07], C.blond, "mat", [0, 0, -0.3], H);
    // capuche, poche kangourou, cordons
    bx(L, [0, 0.98, -0.2], [0.78, 0.24, 0.34], C.turqF, "mat", [0.25, 0, 0], T);
    bx(L, [0, 0.24, 0.236], [0.56, 0.24, 0.03], C.turqF, "mat", undefined, T);
    bx(L, [0.1, 0.8, 0.24], [0.035, 0.26, 0.02], C.blanc, "mat", undefined, T);
    bx(L, [-0.1, 0.8, 0.24], [0.035, 0.26, 0.02], C.blanc, "mat", undefined, T);
    // sac à dos jaune + bretelles
    bx(L, [0, 0.52, -0.4], [0.74, 0.8, 0.34], C.sac, "mat", undefined, T);
    bx(L, [0, 0.38, -0.59], [0.5, 0.34, 0.06], "#E0A800", "mat", undefined, T);
    bx(L, [0.3, 0.62, 0.236], [0.11, 0.76, 0.03], C.sac, "mat", undefined, T);
    bx(L, [-0.3, 0.62, 0.236], [0.11, 0.76, 0.03], C.sac, "mat", undefined, T);
    bx(L, [0.3, 1.005, 0], [0.11, 0.03, 0.5], C.sac, "mat", undefined, T);
    bx(L, [-0.3, 1.005, 0], [0.11, 0.03, 0.5], C.sac, "mat", undefined, T);
    // déguisement du cinéma : la fausse moustache qui tombe
    const mo = a.moustache;
    if (mo !== undefined && mo > 0.02 && mo <= 0.98) {
      const ch = 1 - mo;
      bx(L, [0.1 * ch, 0.3 - 2.4 * ch * ch, 0.44 + 0.2 * ch], [0.44, 0.1, 0.05], "#2A1B14", "mat", [0, 0, 6 * ch], H);
    }
    if (a.chapeau !== undefined && a.chapeau !== null) hautDeForme(L, H, 0.06 + a.chapeau);
    echarpe(L, T, a.echarpe ?? 0);
    if (a.badge) {
      const e = a.pop ?? 1;
      // badge « Iᵉʳ » : sur le cœur, par-dessus l'écharpe (qui barre le torse en diagonale)
      if (a.badge === 2) pq(L, [0.1, 0.74, 0.272], [0.5 * e, 0.228 * e], texBadge(2), { M: T, rug: 0.5 });
      else pq(L, [0.03, 0.66, 0.262], [0.56 * e, 0.255 * e], texBadge(a.badge), { M: T, rug: 0.5 });
    }
    // vapeur (colère) : petits cubes blancs qui montent de la tête
    const v = a.vapeur ?? 0;
    if (v > 0.03) {
      for (let i = 0; i < 10; i++) {
        const k = (((temps * 0.95 + i * 0.37) % 1) + 1) % 1;
        const cote = i % 2 ? 1 : -1;
        const s = 0.2 * v * (1 - k * 0.6);
        bx(L, [cote * (0.46 + 0.18 * k), 0.75 + 1.1 * k, 0.05 * Math.sin(i * 2.3)], [s, s, s], "#FFFFFF", "mat", [i, k * 3, i * 0.7], H);
      }
    }
  } else {
    carre(L, H);
    const dessus = a.role === "maire" || a.role === "medecin" || a.role === "caissiere";
    pq(L, [dessus ? 0.28 : 0.2, 0.69, dessus ? 0.268 : 0.236], [0.42, 0.19], texBadge(1), { M: T, rug: 0.5 });
    switch (a.role) {
      case "prof":
        bx(L, [0, 0.62, 0.24], [0.13, 0.56, 0.03], "#3B2A6B", "mat", undefined, T);
        bx(L, [0, 0.93, 0.245], [0.2, 0.13, 0.04], "#3B2A6B", "mat", undefined, T);
        break;
      case "coach":
        bx(L, [0, 0.66, -0.02], [0.96, 0.12, 0.96], "#FFD400", "mat", undefined, H);
        bx(L, [0, 0.66, 0.47], [0.3, 0.13, 0.03], "#17171C", "mat", undefined, H);
        bx(L, [0, 0.56, 0.27], [0.16, 0.11, 0.09], "#D8DDE3", "metal", undefined, T);
        bx(L, [0.12, 0.78, 0.24], [0.03, 0.4, 0.02], "#17171C", "mat", [0, 0, 0.5], T);
        bx(L, [-0.12, 0.78, 0.24], [0.03, 0.4, 0.02], "#17171C", "mat", [0, 0, -0.5], T);
        break;
      case "caissiere":
        bx(L, [0, 0.74, 0.5], [0.84, 0.05, 0.36], "#3E9B4F", "lisse", undefined, H);
        bx(L, [0, 0.76, 0], [0.95, 0.09, 0.95], "#3E9B4F", "mat", undefined, H);
        bx(L, [0, 0.4, 0.24], [0.74, 0.82, 0.03], "#3E9B4F", "mat", undefined, T);
        bx(L, [0, -0.2, 0.24], [0.74, 0.42, 0.03], "#3E9B4F", "mat", undefined, sq.bassin);
        bx(L, [0.26, 0.9, 0.24], [0.08, 0.24, 0.03], "#3E9B4F", "mat", undefined, T);
        bx(L, [-0.26, 0.9, 0.24], [0.08, 0.24, 0.03], "#3E9B4F", "mat", undefined, T);
        break;
      case "maire":
        hautDeForme(L, H, a.chapeau ?? 0);
        echarpe(L, T, a.echarpe ?? 1);
        break;
      case "medecin":
        // blouse blanche ouverte sur le pull, stéthoscope
        bx(L, [0.32, 0.5, 0.01], [0.32, 1.02, 0.5], C.blanc, "mat", undefined, T);
        bx(L, [-0.32, 0.5, 0.01], [0.32, 1.02, 0.5], C.blanc, "mat", undefined, T);
        bx(L, [0, 0.5, -0.03], [0.94, 1.02, 0.44], C.blanc, "mat", undefined, T);
        bx(L, [0.32, -0.26, 0.01], [0.32, 0.5, 0.5], C.blanc, "mat", undefined, sq.bassin);
        bx(L, [-0.32, -0.26, 0.01], [0.32, 0.5, 0.5], C.blanc, "mat", undefined, sq.bassin);
        bx(L, [0, -0.26, -0.2], [0.94, 0.5, 0.08], C.blanc, "mat", undefined, sq.bassin);
        bx(L, [0.17, 0.78, 0.27], [0.05, 0.5, 0.04], "#30323A", "lisse", [0, 0, 0.12], T);
        bx(L, [-0.17, 0.78, 0.27], [0.05, 0.5, 0.04], "#30323A", "lisse", [0, 0, -0.12], T);
        bx(L, [0, 1.0, -0.2], [0.5, 0.06, 0.1], "#30323A", "lisse", undefined, T);
        bx(L, [-0.2, 0.5, 0.29], [0.15, 0.15, 0.05], "#D8DDE3", "metal", undefined, T);
        break;
      case "vendeur":
        // calot rayé, nœud papillon
        for (let i = 0; i < 5; i++) bx(L, [-0.28 + i * 0.14, 1.04, 0], [0.14, 0.3, 0.6], i % 2 ? "#FFFFFF" : "#D8392B", "mat", undefined, H);
        bx(L, [0, 0.93, 0], [0.76, 0.06, 0.66], "#FFFFFF", "mat", undefined, H);
        bx(L, [0.12, 0.93, 0.25], [0.18, 0.15, 0.05], "#17171C", "mat", [0, 0, 0.3], T);
        bx(L, [-0.12, 0.93, 0.25], [0.18, 0.15, 0.05], "#17171C", "mat", [0, 0, -0.3], T);
        bx(L, [0, 0.93, 0.26], [0.08, 0.09, 0.05], "#17171C", "mat", undefined, T);
        break;
      case "hotesse":
        // foulard noué, petit chapeau
        bx(L, [0, 0.97, 0.02], [0.7, 0.13, 0.52], "#E0318C", "mat", undefined, T);
        bx(L, [0.2, 0.86, 0.25], [0.2, 0.26, 0.05], "#E0318C", "mat", [0, 0, 0.5], T);
        bx(L, [0.08, 0.84, 0.25], [0.16, 0.2, 0.05], "#E0318C", "mat", [0, 0, -0.2], T);
        bx(L, [0.12, 1.03, 0.02], [0.52, 0.2, 0.52], "#E0318C", "mat", [0, 0, -0.08], H);
        bx(L, [0.12, 1.04, 0.02], [0.55, 0.06, 0.55], C.or, "metal", [0, 0, -0.08], H);
        break;
      case "pilote":
        // casquette à visière, épaulettes dorées
        bx(L, [0, 1.0, -0.02], [0.96, 0.2, 0.96], "#2B2B33", "mat", undefined, H);
        bx(L, [0, 1.13, -0.04], [1.04, 0.1, 1.04], "#2B2B33", "mat", undefined, H);
        bx(L, [0, 0.92, 0.55], [0.8, 0.05, 0.3], C.noir, "lisse", [0.18, 0, 0], H);
        bx(L, [0, 1.02, 0.47], [0.26, 0.14, 0.03], C.or, "lisse", undefined, H);
        bx(L, [0.68, 1.03, 0], [0.46, 0.07, 0.42], C.or, "lisse", undefined, T);
        bx(L, [-0.68, 1.03, 0], [0.46, 0.07, 0.42], C.or, "lisse", undefined, T);
        break;
      default:
        break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  switch (a.tient) {
    case "pates": {
      const M = tr(sq.coudeD, [0, -0.52, 0.2], [-0.3, 0, 0]);
      bx(L, [0, 0, 0], [0.42, 0.56, 0.18], "#F2B632", "mat", undefined, M);
      pq(L, [0, 0, 0.092], [0.42, 0.525], texProduit("#F2B632", "PÂTES"), { M });
      break;
    }
    case "valise": {
      const M = tr(sq.coudeG, [0.1, -0.86, 0]);
      bx(L, [0, 0, 0], [0.3, 0.7, 0.86], heros ? "#2F6FD0" : "#B5651D", "lisse", undefined, M);
      bx(L, [0, 0.39, 0], [0.06, 0.1, 0.3], "#30323A", "lisse", undefined, M);
      break;
    }
    case "registre":
    case "bloc": {
      const M = tr(sq.coudeG, [-0.12, -0.46, 0.16], [-0.25, 0, 0]);
      bx(L, [0, 0, 0], [0.56, 0.05, 0.7], a.tient === "bloc" ? "#8A5A33" : "#3B2A6B", "mat", undefined, M);
      pq(L, [0, 0.028, 0], [0.5, 0.625], texListe(), { M, r: [-Math.PI / 2, 0, 0] });
      break;
    }
    case "micro":
      bx(L, [0, -0.5, 0.06], [0.09, 0.34, 0.09], "#30323A", "lisse", undefined, sq.coudeD);
      bx(L, [0, -0.72, 0.06], [0.16, 0.16, 0.16], "#8D99A6", "metal", undefined, sq.coudeD);
      break;
    default:
      break;
  }
}

/** Le hamster de la classe (coupe au carré, badge) ; `patte` 0..1 = patte levée. `p` = sol de la cage. */
export function hamster(L: Liste, p: V3, ry: number, patte: number, T: number): void {
  const M = tr(null, [p[0], p[1] + 0.02 * Math.abs(Math.sin(T * 3)), p[2]], [0, ry, 0]);
  bx(L, [0, 0.24, 0], [0.52, 0.48, 0.46], "#E8B77A", "mat", undefined, M);
  bx(L, [0, 0.1, 0.232], [0.3, 0.2, 0.02], "#FBEBD2", "mat", undefined, M);
  bx(L, [0.19, 0.52, 0.02], [0.13, 0.1, 0.06], "#F2A29A", "mat", undefined, M);
  bx(L, [-0.19, 0.52, 0.02], [0.13, 0.1, 0.06], "#F2A29A", "mat", undefined, M);
  bx(L, [0.17, 0.02, 0.1], [0.14, 0.05, 0.2], "#F2A29A", "mat", undefined, M);
  bx(L, [-0.17, 0.02, 0.1], [0.14, 0.05, 0.2], "#F2A29A", "mat", undefined, M);
  // coupe au carré miniature
  bx(L, [0, 0.47, -0.03], [0.56, 0.08, 0.46], C.brun, "mat", undefined, M);
  bx(L, [0.26, 0.36, -0.03], [0.05, 0.22, 0.42], C.brun, "mat", undefined, M);
  bx(L, [-0.26, 0.36, -0.03], [0.05, 0.22, 0.42], C.brun, "mat", undefined, M);
  bx(L, [0, 0.36, -0.235], [0.56, 0.26, 0.04], C.brun, "mat", undefined, M);
  pq(L, [0, 0.31, 0.233], [0.36, 0.36], texVisage({ type: "bakou", peau: "#E8B77A", face: { yeux: patte > 0.5 ? "joie" : "normal", sourcils: "aucun", bouche: "grand_sourire" }, ouv: 0 }), { M });
  pq(L, [0, 0.085, 0.245], [0.2, 0.09], texBadge(1), { M });
  // la patte
  const Mp = tr(M, [-0.3, 0.2, 0.08], [0, 0, -2.75 * patte]);
  bx(L, [0, -0.1, 0], [0.1, 0.26, 0.1], "#E8B77A", "mat", undefined, Mp);
  bx(L, [0, -0.25, 0], [0.11, 0.07, 0.11], "#F2A29A", "mat", undefined, Mp);
  bx(L, [0.3, 0.14, 0.08], [0.1, 0.22, 0.1], "#E8B77A", "mat", undefined, M);
}
