#!/usr/bin/env python3
"""Bande-son de l'essai Blender : python3 scripts/blender/son.py <musique.mp3> <sortie.m4a> <appuis séparés par des virgules> [sans]. Musique : mêmes règles que Rinto (jamais seule dans le dépôt)."""
import subprocess, sys
from pathlib import Path
import numpy as np
R = Path(__file__).resolve().parents[1]; sys.path[:0] = [str(R / "longue"), str(R / "rinto")]
from synthe import SR, ajoute, balaye, filtre, temps
import sons_combat as C
from sons_prenom import gerbe, limite, mousse, pas, sonie, tissu, tinte
D = 20.0; N = int(D * SR); T = np.arange(N) / SR; S, M = np.zeros((N, 2)), np.zeros((N, 2)); F = lambda f: f / 24
def pose(x, t, g=1.0, pan=0.0):
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(S[:, c], x, max(t, 0), g * v * 1.414)
def fuit(t, d, g, f0=380, f1=1700, pan=0.0): pose(balaye(d, 700 + int(t * 100), lambda x: f0 + f1 * np.sin(np.pi * x / d), .65) * np.sin(np.pi * temps(d) / d) ** 1.4, t, g, pan)
pose(balaye(D, 3, lambda x: 210 + 60 * np.sin(x * .7), .9) * .5, 0, .30)
pose(balaye(4.6, 5, lambda x: 240 + 1300 * (x / 4.6) ** 2, .7) * (temps(4.6) / 4.6) ** .8, 0, .85); fuit(3.6, 1.2, .8, pan=.4); fuit(5.6, .9, .5, pan=-.3); fuit(6.8, .8, .35)
for k, f in enumerate(map(int, sys.argv[3].split(","))): pose(pas(20 + k), F(f), .95 if f < 228 else .6, .12 * (-1) ** k) if f > 84 else None
pose(tissu(4, .3, 1500), F(222), .6); pose(C.pas_geant(12), F(228), .7); fuit(F(228), 1.5, .95, 300, 2100)
for x, g in ((C.pas_geant(15), 1.0), (C.basse(.9, 140, 34, .05, .30, 2.6), .9), (gerbe(16, .6, 300), .5)): pose(x, F(264), g)
for k in range(4): pose(tissu(30 + k, .2, 1100), F(268 + 6 * k), .6)
pose(mousse(.2, 32), F(420), .9, -.2); pose(C.claque(33, .05, 700, 3800, .012), F(424), .5, -.2); pose(tinte(2093, 1.2, .8), F(452), .25, .3)
f = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float).reshape(-1, 2); f *= 10 ** ((-17 - sonie(f)) / 20)
sourd = np.stack([filtre(f[:, c], 60, 620, 4) for c in (0, 1)], 1); mes = 240 / 176; j0 = int((12 * mes - F(264)) * SR)  # le temps fort tombe sur la réception
i = np.arange(N) + j0; ok = i >= 0; ouvre = np.clip((T - 0) / F(228), 0, 1) ** 2; ouvre[T >= F(264)] = 1; M[ok] = f[i[ok]] * ouvre[ok, None] + sourd[i[ok]] * (1 - ouvre[ok, None]); g = np.where((T > F(232)) & (T < F(264)), 0, 1.0); g *= np.clip(T / .3, 0, 1) * np.clip((D - T) / 1.6, 0, 1); k = int(.02 * SR); g = np.convolve(g, np.ones(k) / k, "same"); M *= g[:, None]
k = 10 ** ((-13.5 - sonie(S * .9 + M * 1.15)) / 20); x = (S * .9 + M * 1.15 * ("sans" not in sys.argv[4:])) * k;  # sans musique : bruitages au même niveau
x = limite(x, 10 ** (-3.6 / 20)) if limite.__code__.co_argcount > 1 else limite(x)
x *= min(1, 10 ** (-3.4 / 20) / np.abs(x).max()); print("sonie %.1f, crête %.2f dBFS" % (sonie(x), 20 * np.log10(np.abs(x).max())))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "aac", "-b:a", "256k", sys.argv[2]], input=x.astype("<f4").tobytes(), check=True)
