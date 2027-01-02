#!/usr/bin/env python3
"""Le Dernier Prénom : une musique de fond par scène, selon l'émotion (Gabriel, 1er janvier 2027). Les images ne changent pas.
  ambiance.py <épisode 1-4> <vidéo sans musique.mp4> <sortie.mp4> <funk.mp3>
Combat : la funk de Gabriel, sa basse tombe pile sur le premier gros coup. Le reste est composé ici (orchestre.py), aucune œuvre reprise, 0 crédit.
La musique baisse dès que quelqu'un parle (au moins 10 dB sous la voix), la funk passe alors « derrière la porte ». Le MP3 de la funk ne va jamais dans le dépôt."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from orchestre import *
from sons_prenom import limite, sonie
MES = 240 / 176; BASSE, REPRISE, FIN_F = 12 * MES, 28 * MES, 39 * MES   # la funk : la basse entre à 12 mesures, le grand retour à 28
NIVEAU = dict(combat=-22, emotion=-24, tendre=-25, drole=-25, entrainement=-24, tension=-25, mystere=-25, espoir=-24)   # LUFS, avant de faire la place à la voix

class Piste:
    """de la musique en stéréo, posée à la seconde"""
    def __init__(s, d): s.d, s.x = d, np.zeros((int((d + 3) * SR), 2))
    def __call__(s, y, t, v=1.0, pan=0.0):
        if 0 <= t < s.d:
            for c, g in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))): ajoute(s.x[:, c], y, t, v * g)
    def loin(s, h=.3, d=2.2): s.x = np.stack([salle(s.x[:, c], h, d, 4200, .1, 7 + c)[:len(s.x)] for c in (0, 1)], 1); return s.x
def boite(m, d=2.0): t = temps(d); f = float(hz(m)); return (np.sin(TAU * f * t) * expo(t, .6) + .3 * np.sin(TAU * f * 3.98 * t) * expo(t, .15)) * att(t, .0015) * .5
def pince(m, d=.5): t = temps(d); f = float(hz(m)); return sum(a * np.sin(TAU * f * h * t) * expo(t, .16 / h ** .6) for h, a in ((1, 1), (2, .5), (3, .28), (4, .12))) * att(t, .002) * .5
def bois(m): t = temps(.3); f = float(hz(m)); return (np.sin(TAU * f * t) + .35 * np.sin(TAU * f * 3.9 * t) * expo(t, .03)) * expo(t, .07) * att(t, .001) * .5
AM, FA, DO, SOL, REM, MI = (57, 60, 64), (53, 57, 60), (55, 60, 64), (55, 59, 62), (53, 57, 62), (52, 56, 59)
GRAVE = {AM: 45, FA: 41, DO: 48, SOL: 43, REM: 50, MI: 40}

def emotion(d, fort=1.0, chant=True):
    """piano seul, puis les cordes, puis les voix : ça monte avec la scène"""
    p = Piste(d); B = 60 / 66; n = int(d / (4 * B)) + 1; A = (AM, FA, DO, SOL, AM, FA, REM, MI); C = ((76, 0), (74, 2), (72, 3)), ((72, 0), (69, 2)), ((67, 0), (72, 1.5), (74, 3)), ((74, 0), (71, 2)), ((76, 0), (81, 2)), ((79, 0), (77, 1.5), (76, 3)), ((77, 0), (74, 2)), ((76, 0), (80, 2))
    for i in range(n):
        a, t, k = A[i % 8], 4 * B * i, min(1, (i + 1) / max(2, n - 1)); p(piano(GRAVE[a] - 12 if GRAVE[a] > 43 else GRAVE[a], 3.4), t, .55)
        for j, m in enumerate((a[0], a[1], a[2], a[1] + 12, a[2], a[1], a[2], a[0] + 12)): p(piano(m, 2.2), t + j * B / 2, .3 + .08 * (j % 4 == 0), -.25 + .07 * j)
        if chant and i: [p(piano(m + (12 if fort > 1.2 and i >= n // 2 else 0), 3.0), t + x * B, .62, .15) for m, x in C[i % 8]]
        p(nappe((a[0] - 12, *a), 4 * B + 1.2, 700 + 900 * k * fort, 1.4, 1.2), t, .5 * k * fort)
        if fort > 1.2 and i >= 1: p(choeur(tuple(m + 12 for m in a), 4 * B, .6, .8, .6), t, .28 * k, .2); p(geant(42), t, .35 * k)
    return p.loin(.38, 2.8)
def drole(d):
    """pas de chat : cordes pincées, basse qui boite, xylophone de travers"""
    p = Piste(d); B = 60 / 116; A = (DO, AM, REM, SOL); M = ((72, 0), (76, .5), (79, 1), (78, 1.5), (79, 2), (76, 3)), ((81, 0), (79, .75), (76, 1.5), (72, 2), (71, 2.5), (69, 3)), ((74, 0), (77, .5), (81, 1), (80, 1.5), (81, 2), (77, 3)), ((79, 0), (77, .5), (74, 1), (71, 1.5), (67, 2), (68, 2.5), (67, 3))
    for i in range(int(d / (4 * B)) + 1):
        a, t = A[i % 4], 4 * B * i; g = GRAVE[a]; p(pince(g, .6), t, 1.0); p(pince(g - 5 if g > 45 else g + 7, .6), t + 2 * B, .85)
        for x in (1, 3): [p(pince(m + 12, .3), t + x * B, .32, .3) for m in a]
        [p(bois(m), t + x * B, .6, -.25) for m, x in M[i % 4] if not (i % 2 and x == 2)]
        [p(fer(), t + x * B, .18, .4) for x in (.5, 1.5, 2.5, 3.5)]
        if i % 4 == 3: p(bois(91), t + 3.5 * B, .5)
    return p.loin(.14, 1.0)
def entrainement(d):
    """ça motive : un étage de plus toutes les deux mesures"""
    p = Piste(d); B = 60 / 128; A = (AM, FA, DO, SOL); n = int(d / (4 * B)) + 1
    for i in range(n):
        a, t, e = A[i % 4], 4 * B * i, min(4, i // 2 if n > 9 else i); g = GRAVE[a] - 12
        for x in range(4): p(grosse(), t + x * B, .85 if e or x % 2 == 0 else .5)
        for x in range(8): p(basse(g if g > 30 else g + 12, B * .42), t + x * B / 2, .42); p(fer(), t + (x + .5) * B / 2, .2, .3)
        if e >= 1: [p(claire(), t + x * B, .55) for x in (1, 3)]; [p(archet(m + 12, .1), t + j * B / 4, .32, -.3) for j, m in enumerate((a[0], a[2], a[1], a[2]) * 4)]
        if e >= 2: [p(guitare(g + 12, B * .9), t + x * B, .3) for x in (0, 1.5, 3)]
        if e >= 3: [p(cuivre(m, 1.9 * B, .9), t + x * B, .2, .2) for m in a for x in (0, 2)]; p(meneur((76, 72, 79, 74)[i % 4], 3.6 * B), t, .26)
        if i % 4 == 3: [p(peau(110 + 20 * j), t + (3 + j / 4) * B, .5) for j in range(4)]
        if i % 4 == 0 and i: p(cymbale(), t, .5)
    return p.loin(.12, 1.2)
def tension(d):
    """un bourdon, un cœur, des cordes qui grattent et qui montent"""
    p = Piste(d); p(nappe((33, 40, 45), d + .5, 420, 1.2, .5), 0, .9); i = 0; t = 0.0
    while t < d: k = t / d; p(geant(44), t, .55 + .3 * k); p(geant(44), t + .24, .32); t += 1.15 - .45 * k
    for j in range(int(d / .125)): t = j * .125; k = t / d; p(archet((57, 58, 57, 60)[(j // 16) % 4], .09), t, (.12 + .32 * k) * (.6 + .4 * np.sin(t * 1.6) ** 2), .35 - .7 * (j % 2))
    for j in range(1, int(d / 3.5) + 1): p(nappe((64, 65), 2.6, 1500, 1.8, .5), 3.5 * j - 1.5, .28)
    return p.loin(.3, 2.4)
def mystere(d):
    """une boîte à musique perdue dans le noir"""
    p = Piste(d); A = ((45, 52, 57, 60), (41, 53, 56, 60), (45, 52, 57, 63), (40, 52, 56, 59)); M = (76, 81, 84, 80, 76, 75, 69, 72); t = 0.0; i = 0
    while t < d: p(nappe(A[i % 4], 6.2, 650, 1.6, 1.6), t, .8); [p(boite(M[(2 * i + j) % 8]), t + .8 + 1.5 * j, .5, .4 - .8 * (j % 2)) for j in range(3)]; p(piano(A[i % 4][0] - 12 if A[i % 4][0] > 43 else A[i % 4][0], 4.0), t, .5); t += 5.0; i += 1
    return p.loin(.5, 3.0)
def espoir(d):
    """il se relève : les cuivres et les voix s'ouvrent"""
    p = Piste(d); B = 60 / 80; A = (FA, SOL, AM, DO); M = (72, 74, 76, 79)
    for i in range(int(d / (4 * B)) + 1):
        a, t, k = A[i % 4], 4 * B * i, min(1, .55 + .15 * i); g = GRAVE[a]; p(geant(48), t, .7 * k); p(geant(48), t + 2.5 * B, .4 * k); p(basse(g - 12 if g > 42 else g, 3.8 * B), t, .3); [p(cuivre(m, 3.7 * B, .7, .5), t, .2 * k, .2) for m in a]; p(choeur(tuple(m + 12 for m in a), 3.9 * B, .3, .5), t, .36 * k, -.1)
        [p(archet(m + 12, .16), t + j * B / 2, .34 * k, -.35) for j, m in enumerate((a[0], a[1], a[2], a[1]) * 2)]; p(meneur(M[i % 4], 3.6 * B), t, .26 * k)
    return p.loin(.3, 2.2)
GENRES = dict(emotion=emotion, tendre=lambda d: emotion(d, .6), sommet=lambda d: emotion(d, 1.5), drole=drole, entrainement=entrainement, tension=tension, mystere=mystere, espoir=espoir)

def scenes(ep, Q):
    """[genre, début, fin, seconde où la basse de la funk tombe]. Un trou = un silence voulu."""
    L = lambda k: Q["L" + k]; F = lambda k: Q["F" + k]
    if ep == 1: return [("tension", 0, Q["rew"]), ("mystere", Q["passe"] if "passe" in Q else Q["facade"], Q["dedans"]), ("drole", Q["dedans"], Q["lit"] - .2), ("tendre", Q["lit"], L("70") - .2), ("mystere", L("70") - .2, Q["fuite"]), ("tension", Q["fuite"], Q["coup"] - .15), ("emotion", Q["rue"], L("59") - .3), ("tension", L("59") - .3, L("26") - .3), ("sommet", L("26") - .3, Q["seul"] - .4), ("mystere", Q["seul"] + .4, Q["retour"]), ("espoir", Q["retour"], Q["fin"] - .1), ("mystere", Q["fin"] - .1, Q["duree"])]
    if ep == 2: return [("combat", 0, Q["rew"], .3), ("combat", Q["passe"], Q["poub"] - .1, Q["gris1"]), ("drole", Q["plume"] - .5, Q["coups"][0] - 1.0), ("combat", Q["coups"][0] - 1.0, Q["dernier"] + .9, Q["coups"][0]), ("drole", L("10") - .2, Q["jours"]), ("entrainement", Q["jours"], Q["larmes"]), ("emotion", Q["larmes"], Q["nuit"] - .2), ("drole", Q["nuit"], L("13") - .6), ("emotion", L("13") - .4, Q["final"] - .1), ("combat", Q["final"], Q["silence"] - .1, Q["final"] + .45), ("espoir", Q["goutte"] + .3, L("16") - .2), ("mystere", L("16") - .2, Q["duree"])]
    if ep == 3: return [("combat", 0, Q["rew"], Q["coup0"]), ("drole", Q["passe"], Q["duel1"] - .1), ("combat", Q["duel1"], Q["tete"] - .2, Q["k1"]), ("drole", Q["tete"], Q["iris"] - .1), ("tension", Q["iris"], Q["tombe"] - .6), ("tension", Q["tombe"] + .9, Q["duel"] - .1), ("combat", Q["duel"], Q["serre"] - .1, Q["coups"][0]), ("tension", Q["serre"], Q["c4"] - .15), ("combat", Q["c4"], Q["terre"] - .4, Q["c4"]), ("emotion", Q["terre"] + .6, Q["frere"] - .2), ("sommet", Q["frere"] - .2, Q["aube"] - .2), ("entrainement", Q["aube"], Q["elma"] - .1), ("mystere", Q["elma"], Q["duree"])]
    if ep == 5: return [("mystere", 0, Q["monte"] + .3), ("combat", Q["monte"] - .5, Q["haut"] + 1.6, Q["coupsI"][0]), ("emotion", Q["haut"] + .2, Q["bond"] + .6), ("tension", Q["bond"] - .6, Q["bol"]), ("sommet", Q["bol"] + 1.0, Q["arrete"] + .8), ("mystere", Q["arrete"] - .6, Q["duree"])]   # six morceaux longs, qui se fondent l'un dans l'autre
    if ep == 6: return [("combat", Q["combat"], Q["casse"] + .15, Q["coup0"]), ("emotion", Q["air"] - .3, Q["leve"] - .5), ("combat", Q["leve"] - .9, Q["ko"], Q["r0"]), ("espoir", Q["v_oiseau"] - .4, Q["v_tant"] + .7), ("combat", Q["v_h0"] - 1.5, Q["v_vcasse"] + .1, Q["v_h0"]), ("sommet", Q["v_vcasse"] - .1, Q["duree"])]   # six morceaux : la basse tombe trois fois (le premier coup, « J'te laisse pas », et quand Maël gagne) ; le piano dans la chute ; l'ouverture n'a que le tic-tac
    return [("combat", 0, Q["rew"], Q["coup0"]), ("combat", Q["passe"], Q["avale"] - .3, Q["k1"][0]), ("emotion", Q["avale"], Q["gout"] - .1), ("tension", Q["gout"], Q["defile"] - .2), ("combat", Q["defile"], Q["pour"] - .2, Q["g"][0]), ("tendre", Q["pour"], Q["iris"] - .1), ("tension", Q["iris"], Q["duel2"] - .1), ("combat", Q["duel2"], Q["terre"] - .2, Q["k2"][0]), ("tension", Q["terre"], Q["petite"] - .1), ("emotion", Q["petite"] + .2, Q["rend"] - .6), ("sommet", Q["rend"], Q["recul"]), ("tendre", Q["recul"], Q["rev"] - .2), ("combat", Q["rev"], Q["arret"] - .12, Q["k3"][0]), ("espoir", Q["pousse"] - .1, Q["bol"]), ("emotion", Q["bol"], Q["nuit"] - .3), ("mystere", Q["nuit"], Q["duree"])]

def compose(g, d):
    """le genre, puis l'équilibre : assez de médium pour s'entendre sur un téléphone"""
    x = GENRES[g](d); m = np.tile(x.mean(1), 1 + int(2 * SR / len(x))); eq = accorde(m, np.ones(len(m), bool), borne=14); return np.stack([eq(x[:, c]) for c in (0, 1)], 1)
def lit(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).astype(float)
def sourd(x): return np.stack([filtre(x[:, c], 30, 620) for c in (0, 1)], 1)
def funk(F, a, b, drop):
    """le morceau commence assez tôt pour que la basse tombe pile sur `drop` ; un souffle de silence juste avant"""
    q = (BASSE if drop - a < BASSE else REPRISE) - (drop - a) + np.arange(int((b - a) * SR)) / SR; q = np.where(q >= FIN_F, REPRISE + (q - FIN_F) % (FIN_F - REPRISE), q); x = F[np.clip(q * SR, 0, len(F) - 1).astype(int)]
    t = a + np.arange(len(x)) / SR; x[(t > drop - .13) & (t < drop - .008)] = 0; return x

def main():
    ep, video, sortie, mp3 = int(sys.argv[1]), *sys.argv[2:5]; M = json.load(open(Path(__file__).resolve().parents[2] / f"video/public/mouvement/paroles-{('volet', 'touche', 'quatre', 'grande', 'vitre', 'final')[ep - 1]}.json")); Q = {**M["reperes"], "duree": M["duree"]}
    X = lit(video); N = len(X); W = M["mots"]; lit_ = np.zeros((N, 2)); F = lit(mp3); gf = 10 ** ((NIVEAU["combat"] - sonie(F[int(BASSE * SR):int((BASSE + 8) * SR)])) / 20); T = np.arange(N) / SR
    v = np.zeros(N)
    for m in W: v[int(max(0, m[1] - .18) * SR):int((m[2] + .3) * SR)] = 1
    pt = np.arange(0, N, 441); k = np.hanning(31); v = np.interp(np.arange(N), pt, np.convolve(np.pad(v[pt], 15, "edge"), k / k.sum(), "valid"))[:, None]   # 1 : quelqu'un parle
    S_ = scenes(ep, Q); assert all(s[2] > s[1] for s in S_) and all(x[2] <= y[1] + 2.5 for x, y in zip(S_, S_[1:])), S_
    B_ = []
    for o, (g, a, b, *dr) in enumerate(S_):
        i = int(a * SR); n = min(N, int(b * SR)) - i; w = v[i:i + n]
        if g == "combat": x = funk(F, a, b, dr[0])[:n] * gf; w = w[:len(x)]; x = x * (1 - w) + sourd(x) * .62 * w
        else: x = compose(g, b - a)[:n]; w = w[:len(x)]; x = x * 10 ** ((NIVEAU.get(g, NIVEAU["emotion"]) - sonie(np.tile(x, (1 + int(4 * SR / n), 1)))) / 20) * (1 - .58 * w)
        t = np.arange(len(x)) / SR; fa, fb = (.03, .1) if g == "combat" else (.5, .45); fa = max(fa, S_[o - 1][2] - a if o else 0); fb = max(fb, b - S_[o + 1][1] if o + 1 < len(S_) else 1.2);   # deux morceaux qui se chevauchent se fondent
        x = x * (lisse(np.minimum(1, t / (fa if a > 0 else .02))) * lisse(np.minimum(1, (len(x) / SR - t) / fb)))[:, None]; lit_[i:i + len(x)] += x; B_.append((a, b, g))
    for u in Q.get("frappes", []): lit_ *= (1 - .6 * np.exp(-np.maximum(0, T - u) / .13) * (T > u - .05))[:, None]   # chaque coup repousse la musique un instant
    # la voix reste au moins 10 dB au-dessus de la musique, phrase par phrase (l'original contient la voix, les bruits et la pluie)
    P, pires = [], []
    for m in W:
        if P and m[1] - P[-1][1] < .45: P[-1][1] = m[2]
        else: P.append([m[1], m[2]])
    for a, b in P:
        s = slice(int(a * SR), int(b * SR)); e = lambda Z: np.sort((Z[s] ** 2).mean(1).reshape(-1)[: (s.stop - s.start) // 480 * 480].reshape(-1, 480).mean(1)); pv = e(X)[-len(e(X)) // 2:].mean(); pm = e(lit_).mean()
        if pm > 0 and 10 * np.log10(pv / pm) < 11: c = np.sqrt(pv / pm / 12.6); a0, b0 = max(0, s.start - 9600), min(N, s.stop + 9600); q = np.full(b0 - a0, c); q[:9600] = np.linspace(1, c, 9600); q[-9600:] = np.linspace(c, 1, 9600); lit_[a0:b0] *= q[:, None]
        if pm > 0: pires.append(10 * np.log10(pv / e(lit_).mean()))
    for a, b, g in B_: s = slice(int(a * SR), int(b * SR)); d = lambda Z: 10 * np.log10((Z[s] ** 2).mean() + 1e-12); print(f"  {a:6.1f} à {b:6.1f} s  {g:13s} musique {d(lit_):6.1f} dB, le reste {d(X):6.1f} dB")
    Y = X + lit_
    for _ in range(3): Y = limite(Y * 10 ** ((-16.5 - sonie(Y)) / 20), .60)
    Y *= .9; wav = sortie + ".wav"; ecrit(wav, Y, None); print(f"épisode {ep} : voix au moins {min(pires):.0f} dB au-dessus de la musique, {sonie(Y):.1f} LUFS"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sortie], check=True); Path(wav).unlink()
if __name__ == "__main__": main()
