/** « Le chat à la cravate » (cravate) — le jeu de Patate (et du chaton qu'il était) : où il est, sa pose, son regard, à chaque instant. PUR. */
import { ASSIS, BOULE, DORT, DRESSE, QUATRE, SPHINX, avec, localC, marcheChat, mixC, monde, souffleC, type PoseC, type VieC } from "./chat";
import { BOUTON, CHAT_ACCUEIL, CHAT_CHAMBRE, CHAT_COULOIR, CHAT_PALIER, CHAT_PASSE, CHAT_RENTRE, CHAT_RUE, CHAT_TRAVERSE, DAME, DEUX_CHAT, E, EC, H, PI, PION, RY_C, SIEGE_C, TROTTOIR, borne, cas, fen, k01, lisse, mel, solRue, type Donnees, type V3 } from "./histoire";

export type Ch = { p: V3; ry: number; e: number; q: PoseC; v: VieC; bebe?: boolean; /** robe des autres chats du refuge */ c?: string };
const cli = (T: number, g: number) => { const u = (T * 0.27 + g) % 1; return u < 0.055 ? Math.sin((PI * u) / 0.055) : 0; };
/** Regard digne : paupière mi-close, clignement lent (jamais si `non`). */
const vie = (T: number, o: VieC, g = 0.3, non = false): VieC => ({ sour: 0.25, ...o, paup: Math.max(o.paup ?? 0.3, non ? 0 : cli(T, g)) });
const reg3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Lieux du chat
export const P_MIROIR: V3 = [0, 0, 2.55], P_REFUGE: V3 = [0.1, 1.42, -0.62], P_CANAPE: V3 = [0.1, 0.5, 0.1], P_GAMELLE: V3 = [2.0, 0, 1.9], P_FEU: V3 = [1.42, TROTTOIR, 4.66], RY_FEU = 2.1;
export const P_ATTEND: V3 = [0.1, 0, 2.3], P_TIROIR: V3 = [-2.2, 0, 1.55], RY_TIROIR = -PI / 2;
/** Chaton sous la chaise de Marcel. */
export const P_CHATON: V3 = [0.93, 0, -0.42], EB = 0.42;
export const P_CHATON_M: V3 = [-0.8, 1.36, 0.56];

/** Assis à la table : la patte gauche ou droite va jusqu'au point `m` (monde), `k` 0..1. */
export function aTable(T: number, m: V3 | null, k: number, tete?: V3, g = 0): PoseC {
  const repos = avec(ASSIS, { g: [0.14, 0.25, 0.34], d: [-0.14, 0.25, 0.34], C: [0, 0.78, 0.12], tete: [0, 1.24, 0.24] });
  const p0: PoseC = { ...repos, g: [[0.13, 0, 0.3], [-0.13, 0, 0.3], repos.g[2], repos.g[3]], rt: tete ?? [0, 0.1, 0] };
  if (!m || k < 0.001) return souffleC(p0, T + g);
  const q = localC(SIEGE_C, RY_C, EC, m), bord: V3 = [-0.2, 0.36, 0.52];
  const p1: PoseC = { ...repos, B: [0, 0.42, -0.02], C: [0.02, 0.72, 0.44], tete: [0, 1.12, 0.62], K: [0, 0.76, 0.76], rt: tete ?? [0.1, 0.4, 0], g: [q, bord, [0.32, 0, 0.12], [-0.32, 0, 0.12]] };
  return souffleC(mixC(p0, p1, k), T + g, 0.5);
}
/** Le pion : avancement de la patte et du pion. */
export function coupPion(d: Donnees, T: number): { patte: number; pion: number; m: V3 } {
  const e = E(d), a = cas(PION.i0, PION.j), b = cas(PION.i1, PION.j), pion = lisse((T - e.glisse) / (e.pose - e.glisse)), q = reg3(a, b, pion);
  const haut = 0.3 * (1 - k01(T, e.touche - 0.12, e.touche)) + 0.35 * k01(T, e.pose + 0.18, e.pose + 0.5);
  return { patte: fen(T, e.touche - 0.75, e.touche - 0.1, e.pose + 0.3, e.pose + 0.9), pion, m: [q[0] + 0.085, q[1] + 0.2 + haut, q[2] + 0.03] };
}
/** Plus tard, il pousse sa propre dame vers le danger. */
export function coupDame(d: Donnees, T: number): { patte: number; dame: number; m: V3 } {
  const e = E(d), a = cas(DAME.i0, DAME.j0), b = cas(DAME.i1, DAME.j1), dame = lisse((T - e.pousse) / 0.5), q = reg3(a, b, dame);
  return { patte: fen(T, e.pousse - 0.55, e.pousse - 0.06, e.pousse + 0.62, e.pousse + 1.0), dame, m: [q[0] + 0.11, q[1] + 0.26 + 0.2 * (1 - k01(T, e.pousse - 0.12, e.pousse)) + 0.2 * k01(T, e.pousse + 0.52, e.pousse + 0.75), q[2] + 0.04] };
}

export function patate(d: Donnees, T: number): Ch[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl);
  switch (pl) {
    case "miroir": {
      const s = Math.sin(T * 8.5), k = k01(T, e.serre - 0.16, e.serre), a = k01(T, e.serre + 0.35, e.serre + 0.75), tire = (1 - k) * mel(0.13, 0.05, k01(T, 0.35, 0.8)) * s;
      const K: V3 = [0, mel(1.0, 1.12, k) + 0.4 * tire, 0.38];
      const nou = avec(DRESSE, { K, d: [-0.075, K[1] + 0.01 + tire, 0.5], g: [0.08, mel(K[1] - 0.24, K[1] - 0.32, k) - tire, 0.5], tete: [0.012 * s * (1 - k), 1.48 + 0.02 * k, 0.12], rt: [0.05 * s * (1 - k), mel(0.12, -0.1, k), 0.03 * s * (1 - k)], q: { A: 0.2 } });
      const fier = avec(DRESSE, { K, g: [0.17, 0.9, 0.44], d: [-0.075, K[1] - 0.02, 0.5], tete: [0, 1.5, 0.1], rt: [0.16 * Math.sin((T - e.serre) * 2.6), -0.1, 0.06] });
      return [{ p: P_MIROIR, ry: PI, e: EC, q: souffleC(mixC(nou, fier, a), T), v: vie(T, { paup: mel(0.22, 0.36, k), pup: 0.55, reg: [0, mel(0.35, 0, k)], sour: mel(0.8, 0.4, k), bal: [0.05 + 0.1 * tire * 5, 0.12 * s * (1 - k)] }, 0.5, true) }];
    }
    case "sort": {
      const m = marcheChat(CHAT_PALIER(d), T, EC);
      return [{ p: m.p, ry: m.ry, e: EC, q: { ...m.pose, rt: [m.pose.rt[0], m.pose.rt[1] - 0.08, 0] }, v: vie(T, { paup: 0.42, pup: 0.4, bal: [0.1 * Math.sin(T * 9), 0.16 * Math.sin(T * 4.5)] }, 0.5, true) }];
    }
    case "jure": return [];
    case "refuge": {
      const nom = k01(T, e.c("refuge") + 2.35, e.c("refuge") + 2.7);
      return [
        { p: P_REFUGE, ry: 0.12, e: 0.74, q: souffleC({ ...ASSIS, rt: [mel(-0.3, 0.05, nom), mel(0.05, -0.05, nom), 0.05] }, T), v: vie(T, { cravate: false, paup: 0.34, pup: 0.6, reg: [mel(-0.5, 0, nom), 0], sour: 0.1 }, 0.72) },
        { p: [-2.05, 1.42, -0.7], ry: 0.4, e: 0.6, c: "#8A8E9C", q: souffleC({ ...DORT }, T, 1.4), v: { cravate: false, paup: 1, ph: T } },
        { p: [2.1, 1.42, -0.72], ry: -0.4 + 0.2 * Math.sin(T), e: 0.56, c: "#4A4450", q: souffleC(ASSIS, T + 1), v: vie(T, { cravate: false, paup: 0.1, pup: 0.9, reg: [-0.4, 0] }, 0.1) },
        { p: [-0.1, 2.92, -0.75], ry: 0.2, e: 0.5, c: "#E8D8C0", q: souffleC({ ...SPHINX, rt: [0, 0.3, 0] }, T + 2), v: vie(T, { cravate: false, paup: 0.2, pup: 0.7, reg: [0, 0.5] }, 0.45) },
      ];
    }
    case "rien": {
      if (T < e.mange) return [{ p: [P_CANAPE[0] + 0.1, P_CANAPE[1], P_CANAPE[2] + 0.02], ry: PI / 2 - 0.25, e: EC, q: souffleC(BOULE, T, 2.4), v: { cravate: false, paup: 1, ph: 0.4 * T, sol: 0 } }];
      if (T < e.rien) {
        const s = 0.5 + 0.5 * Math.sin(T * 15), q: PoseC = { ...QUATRE, C: [0, 0.5, 0.36], tete: [0, 0.46 + 0.03 * s, 0.8], rt: [0, 0.42 + 0.08 * s, 0], g: [[0.19, 0, 0.36], [-0.19, 0, 0.36], QUATRE.g[2], QUATRE.g[3]], q: { ...QUATRE.q, a0: 0.5, da: 0.02, b: 0.2, A: 0.2 } };
        return [{ p: P_GAMELLE, ry: -0.75, e: EC, q, v: { cravate: false, paup: 0.62, pup: 0.4, bouche: s, reg: [0, 0.5] } }];
      }
      return [{ p: [P_CANAPE[0], P_CANAPE[1], P_CANAPE[2] + 0.1], ry: 0.08, e: EC, q: souffleC({ ...ASSIS, rt: [0.05, 0, 0.1 * k01(T, e.rien + 0.3, e.rien + 0.6)] }, T), v: vie(T, { cravate: false, paup: 0.5, pup: 0.25, sour: -0.1 }, 0.1, true) }];
    }
    case "pile": {
      if (T < e.cravate) {
        const k = k01(T, e.six + 0.05, e.six + 0.17), q = souffleC({ ...ASSIS, rt: [mel(-0.5, 0.05, k), mel(0.1, -0.08, k), 0], tete: [0, 1.2 + 0.05 * k, 0.2] }, T);
        return [{ p: P_CANAPE, ry: 0.1, e: EC, q, v: { cravate: false, paup: mel(0.66, 0.02, k), pup: mel(0.3, 0.95, k), sour: 0.2, reg: [0, 0], orY: 0.3 * (1 - k), or: 0 } }];
      }
      // la patte plonge sous le coussin et en tire la cravate
      const k = k01(T, e.cravate + 0.12, e.tire + 0.26), g: V3 = [mel(0.42, 0.22, k), mel(0.12, 0.78, k), mel(0.36, 0.56, k)];
      return [{ p: P_CANAPE, ry: 0.1, e: EC, q: souffleC(avec(ASSIS, { g, rt: [mel(0.5, 0.12, k), mel(0.4, -0.05, k), 0] }), T), v: vie(T, { cravate: false, paup: 0.3, pup: 0.7, reg: [mel(0.5, 0, k), mel(0.5, 0.1, k)], sour: 0.5 }, 0.1, true) }];
    }
    case "reveillon": { const m = marcheChat(CHAT_RUE(d), T, EC, solRue); return [{ p: m.p, ry: m.ry, e: EC, q: { ...m.pose, rt: [0.28, -0.06, 0] }, v: vie(T, { paup: 0.4, pup: 0.6, bal: [0.1 * Math.sin(T * 9), 0.14 * Math.sin(T * 4.5)], sol: TROTTOIR * 0 }) }]; }
    case "bonhomme": { const m = marcheChat(CHAT_PASSE(d), T, EC, solRue); return [{ p: m.p, ry: m.ry, e: EC, q: { ...m.pose, rt: [-0.25, -0.05, 0] }, v: vie(T, { paup: 0.42, pup: 0.6, bal: [0.1 * Math.sin(T * 9), 0.14 * Math.sin(T * 4.5)] }) }]; }
    case "bouton": {
      const b = localC(P_FEU, RY_FEU, EC, BOUTON), k = k01(T, e.leve, e.leve + 0.42), ap = k01(T, e.appuie - 0.18, e.appuie), dedans = fen(T, e.appuie - 0.02, e.appuie + 0.03, e.appuie + 0.2, e.appuie + 0.4);
      const patte: V3 = [mel(0.2, b[0], ap), mel(0.95, b[1] - 0.02, ap), mel(0.42, b[2] - 0.13 + 0.03 * dedans, ap)];
      const q = mixC(avec(ASSIS, { rt: [-0.25, -0.38, 0] }), avec(DRESSE, { d: patte, g: [0.2, 0.86, 0.38], C: [0, 1.06, 0.06 + 0.05 * ap], rt: [0.25 * (1 - ap), mel(-0.2, 0.1, ap), 0] }), k);
      return [{ p: P_FEU, ry: RY_FEU, e: EC, q: souffleC(q, T), v: vie(T, { paup: 0.36, pup: 0.6, reg: [0, k < 0.5 ? -0.4 : 0.1], sour: 0.35 }, 0.6) }];
    }
    case "tranquille": { const m = marcheChat(CHAT_TRAVERSE(d), T, EC, solRue); return [{ p: m.p, ry: m.ry, e: EC, q: { ...m.pose, rt: [0.05, -0.08, 0] }, v: vie(T, { paup: 0.45, pup: 0.5, bal: [0.1 * Math.sin(T * 9), 0.16 * Math.sin(T * 4.5)] }, 0.3, true) }]; }
    case "tilleuls": { const m = marcheChat(CHAT_RENTRE(d), T, EC, (_x, z) => (z > -9.4 ? TROTTOIR : 0.2)); return [{ p: m.p, ry: m.ry, e: EC, q: m.pose, v: vie(T, { paup: 0.4, pup: 0.6 }) }]; }
    case "accueil": {
      const m = marcheChat(CHAT_ACCUEIL(d), T, EC), n = Math.sin(PI * borne((T - e.salue) / 0.5)), k = k01(T, e.salue - 0.35, e.salue);
      return [{ p: m.p, ry: m.ry, e: EC, q: souffleC({ ...m.pose, rt: [mel(m.pose.rt[0], 0.05, k), mel(-0.05, 0.1, k) + 0.38 * n, 0] }, T), v: vie(T, { paup: Math.max(0.36, 0.9 * n), pup: 0.5, bal: [0.06 * m.v * Math.sin(T * 9), 0.06 * Math.sin(T * 4.5)] }) }];
    }
    case "couloir": { const m = marcheChat(CHAT_COULOIR(d), T, EC); return [{ p: m.p, ry: m.ry, e: EC, q: m.pose, v: vie(T, { paup: 0.42, pup: 0.5, bal: [0.1 * Math.sin(T * 10), 0.16 * Math.sin(T * 5)] }, 0.3, true) }]; }
    case "seul": return [];
    case "assoit": {
      const j = CHAT_CHAMBRE(d), h: V3 = [SIEGE_C[0], SIEGE_C[1], SIEGE_C[2]];
      if (T < e.saute) { const m = marcheChat(j, T, EC), k = k01(T, e.saute - 0.22, e.saute - 0.03); return [{ p: m.p, ry: m.ry, e: EC, q: { ...m.pose, B: [0, m.pose.B[1] - 0.2 * k, m.pose.B[2] + 0.08 * k], C: [0, m.pose.C[1] - 0.05 * k, m.pose.C[2]], rt: [-0.2 * k, -0.5 * k, 0] }, v: vie(T, { paup: 0.25, pup: 0.8 }, 0.3, true) }]; }
      const a = marcheChat(j, e.saute, EC), t1 = e.saute + 0.42, w = borne((T - e.saute) / (t1 - e.saute)), p = reg3(a.p, h, lisse(w)); p[1] = mel(a.p[1], h[1], w) + 4 * 0.42 * w * (1 - w);
      const ry = mel(a.ry - 2 * PI * Math.round((a.ry - RY_C) / (2 * PI)), RY_C, lisse(borne((T - e.saute - 0.1) / 0.55))), vol: PoseC = { ...QUATRE, C: [0, 0.8, 0.36], B: [0, 0.6, -0.4], g: [[0.17, 0.42, 0.66], [-0.17, 0.42, 0.66], [0.2, 0.1, -0.7], [-0.2, 0.1, -0.7]], rt: [0, -0.2, 0], tete: [0, 1.1, 0.68], q: { ...QUATRE.q, a0: 0.3, da: -0.02 } };
      const kv = Math.sin(PI * borne(w * 0.92 + 0.04)), pose = T < t1 ? mixC(w < 0.5 ? a.pose : aTable(T, null, 0), vol, kv) : aTable(T, null, 0, [0.1, mel(0.25, -0.02, k01(T, t1, t1 + 0.4)), 0]);
      const am = fen(T, t1 - 0.02, t1 + 0.08, t1 + 0.12, t1 + 0.4);
      return [{ p, ry, e: EC, q: { ...pose, C: [pose.C[0], pose.C[1] - 0.1 * am, pose.C[2]], tete: [pose.tete[0], pose.tete[1] - 0.13 * am, pose.tete[2]] }, v: vie(T, { paup: 0.34, pup: 0.6, bal: [-0.5 * kv * (w < 1 ? 1 : 0) + 0.2 * am, 0.1 * am] }, 0.3, true) }];
    }
    case "joue": { const q = coupPion(d, T); return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, q.m, q.patte, [0.15, 0.42, 0]), v: vie(T, { paup: 0.3, pup: 0.7, reg: [0, 0.5], sour: 0.5 }, 0.3, true) }]; }
    case "retard": case "quoi": return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [0.05, 0, 0]), v: vie(T, { paup: 0.4, pup: 0.5 }) }];
    case "dame": return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [0, 0.15, 0]), v: vie(T, { paup: 0.4 }) }];
    case "cinquante": case "parti": return [];
    case "chaton": {
      const k = k01(T, e.descend + 0.5, e.descend + 0.95), q = souffleC({ ...ASSIS, tete: [0, 1.16, 0.26], rt: [0.28 * k, -0.46 + 0.1 * Math.sin(T * 2.2), 0.12 * Math.sin(T * 1.6)] }, T, 2);
      return [{ p: P_CHATON, ry: 0.42, e: EB, bebe: true, q, v: { cravate: false, paup: 0.02, pup: 0.95, humide: true, reflet: true, reg: [0.1 * Math.sin(T * 1.9), -0.3], sour: -0.3, ph: T * 3 } }];
    }
    case "patate": return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [0.42, 0.16 - 0.14 * k01(T, c + 0.5, c + 1.1), 0]), v: vie(T, { paup: 0.3, pup: 0.8, humide: true, reg: [0, mel(0.6, 0, k01(T, c + 0.5, c + 1.0))], sour: -0.35 }, 0.3, true) }];
    case "vu": {
      // il regarde Marcel dans le miroir ; il le suit des yeux ; puis il revient au miroir, tout seul
      const suit = k01(T, e.partir - 0.3, e.partir + 0.15), seul = k01(T, e.partir + 0.72, e.partir + 1.2), cote = suit * (1 - seul);
      return [{ p: P_CHATON_M, ry: 2.72 - 0.42 * cote, e: EB, bebe: true, q: souffleC({ ...ASSIS, rt: [mel(-0.34, -0.85, suit) * (1 - seul) + 0.12 * seul, mel(-0.3, -0.1, suit) + 0.26 * seul, 0.09 * Math.sin(T * 2) + 0.12 * seul] }, T, 2), v: { cravate: false, paup: mel(0.02, 0.2, seul), pup: 0.9, reg: [mel(-0.4, -0.5, suit) * (1 - seul), mel(-0.3, 0.1, seul)], sour: mel(-0.1, -0.75, seul), or: 0.3 * seul, ph: T * 3, humide: true } }];
    }
    case "revenu": {
      const b = k01(T, c + 0.95, c + 1.5);
      return [{ p: P_ATTEND, ry: 0, e: EC, q: souffleC({ ...ASSIS, rt: [0, mel(-0.18, 0.24, b), 0], tete: [0, 1.2 - 0.04 * b, 0.2 + 0.03 * b] }, T), v: { cravate: false, paup: mel(0.12, 0.45, b), pup: 0.85, humide: true, sour: -0.8, or: 0.25 + 0.35 * b, reg: [0, mel(-0.35, 0.4, b)], ph: 0.5 * T } }];
    }
    case "tiroir": {
      const k = k01(T, e.sortCravate, e.sortCravate + 0.7), q = avec(DRESSE, { g: [0.2, 0.98, 0.42], d: [mel(-0.05, -0.22, k), mel(1.0, 1.21, k), mel(0.62, 0.62, k)], tete: [0, 1.5, 0.16], rt: [0, mel(0.35, 0.02, k), 0.04] });
      return [{ p: P_TIROIR, ry: RY_TIROIR, e: EC, q: souffleC(q, T), v: { cravate: false, paup: mel(0.2, 0.3, k), pup: 0.9, humide: true, sour: mel(-0.5, 0.2, k), reflet: k > 0.3, reg: [0, mel(0.6, 0.1, k)] } }];
    }
    case "chaise": return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [mel(0.1, -0.12, k01(T, e.chaise, e.chaise + 0.4)), 0, 0]), v: vie(T, { paup: 0.36, pup: 0.5, reg: [-0.5, 0] }) }];
    case "joues": return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [-0.35, -0.05, 0]), v: vie(T, { paup: 0.38, pup: 0.5 }) }];
    case "deux": { const m = marcheChat(DEUX_CHAT(d), T, EC, () => TROTTOIR); return [{ p: m.p, ry: m.ry, e: EC, q: { ...m.pose, rt: [0.3, -0.08, 0] }, v: vie(T, { paup: 0.44, pup: 0.5, bal: [0.1 * Math.sin(T * 9), 0.15 * Math.sin(T * 4.5)] }, 0.3, true) }]; }
    case "perds": return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [-0.5, 0.1, 0]), v: vie(T, { paup: 0.5, pup: 0.4, reg: [-0.2, 0.2] }) }];
    case "laisse": {
      const q = coupDame(d, T), loin = k01(T, e.pousse + 0.12, e.pousse + 0.45), re = k01(T, e.gagne, e.gagne + 0.4);
      return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, q.m, q.patte, [mel(0.1, 0.95, loin) - 0.5 * re, mel(0.35, -0.16, loin), 0.08 * loin]), v: vie(T, { paup: mel(0.3, 0.52, loin), pup: 0.45, reg: [0.4 * loin, -0.3 * loin], sour: 0.1, bouche: 0 }, 0.3, true) }];
    }
    case "question": {
      const k = k01(T, e.regard, e.regard + 0.45);
      return [{ p: SIEGE_C, ry: RY_C, e: EC, q: aTable(T, null, 0, [mel(0.1, 1.0, k), mel(0.2, 0.0, k), 0.06 * k]), v: { paup: mel(0.42, 0.24, k), pup: mel(0.5, 0.75, k), sour: mel(0.3, -0.05, k), reg: [0, 0], ph: T * 1.6 } }];
    }
  }
}

/** Pour le cadrage : Patate (et le chaton) comptent comme des personnages : tête avec les oreilles, puis bassin, poitrail, pattes. */
export const sujets = (d: Donnees, T: number) => patate(d, T).filter((q) => !q.c).map((q, i) => {
  const m = (v: V3) => monde(q.p, q.ry, q.e, v), h = (x: number): V3 => [x * q.e, x * q.e, x * q.e];
  return { id: q.bebe ? "chaton" : i ? `patate${i}` : "patate", boites: [{ c: m([q.q.tete[0], q.q.tete[1] + 0.1, q.q.tete[2]]), h: h(0.44) }, { c: m(q.q.B), h: h(0.26) }, { c: m(q.q.C), h: h(0.24) }, ...q.q.g.map((g) => ({ c: m([g[0], g[1] + 0.06, g[2]]), h: h(0.08) }))] };
});
