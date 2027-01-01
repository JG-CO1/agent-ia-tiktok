"""Petite boîte à outils de synthèse (numpy seul) pour les combats et les musiques du film « Niveau 99 » : tout est calculé, aucun échantillon, aucun son extérieur, déterministe."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
TAU = 2 * np.pi
temps = lambda d: np.arange(int(round(d * SR))) / SR
expo = lambda t, d: np.exp(-np.maximum(t, 0) / d)
att = lambda t, a: np.clip(t / a, 0, 1)
lisse = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
cloche = lambda t, d: np.sin(np.pi * np.clip(t / d, 0, 1))
sat = lambda x, d: np.tanh(x * d) / np.tanh(d)
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
blanc = lambda n, g: np.random.default_rng(g).standard_normal(int(n))


def filtre(x, bas=None, haut=None, ordre=2):
    """Passe-bande en fréquence (pentes douces, phase nulle)."""
    n = len(x); m = 1 << int(np.ceil(np.log2(max(2, n + 2048)))); X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SR); h = np.ones_like(f)
    if bas: h *= 1 / np.sqrt(1 + (bas / np.maximum(f, 1e-3)) ** (2 * ordre))
    if haut: h *= 1 / np.sqrt(1 + (f / haut) ** (2 * ordre))
    return np.fft.irfft(X * h, m)[:n]


def balaye(d, g, centre, large=0.6):
    """Bruit filtré autour d'une fréquence qui bouge : `centre(t)` en Hz, `large` en octaves."""
    n = int(round(d * SR)); L, H = 2048, 512; x = np.pad(blanc(n + 2 * L, g), 0); w = np.hanning(L + 1)[:-1]; out = np.zeros(n + 3 * L); f = np.maximum(np.fft.rfftfreq(L, 1 / SR), 1)
    for i in range(0, n + L, H):
        c = float(centre(min(max((i - L / 2) / SR, 0), d))); gain = np.exp(-0.5 * (np.log2(f / max(c, 20)) / large) ** 2); out[i:i + L] += np.fft.irfft(np.fft.rfft(x[i:i + L] * w) * gain, L) * w
    y = out[L // 2:L // 2 + n]; return y / (np.abs(y).max() + 1e-9)


def osc(d, f, forme="sin"):
    t = temps(d); ph = np.cumsum(TAU * (f(t) if callable(f) else np.full(len(t), f)) / SR); return np.sin(ph) if forme == "sin" else 2 * ((ph / TAU) % 1) - 1


def ajoute(dst, src, a=0.0, g=1.0):
    i = int(round(a * SR)); j = max(0, -i); i = max(0, i); n = min(len(src) - j, len(dst) - i)
    if n > 0: dst[i:i + n] += src[j:j + n] * g
    return dst


def partiels(f, d, P, tau):
    t = temps(d); return sum(a * np.sin(TAU * f * r * t + 1.7 * i) * expo(t, tau * k) for i, (r, a, k) in enumerate(P))


_IR = {}
def salle(x, humide=0.25, duree=1.6, sombre=3200, queue=None, g=7, avant=0.012):
    """Réverbération par convolution : une salle de pierre (bruit qui s'éteint, de plus en plus sombre)."""
    q = duree if queue is None else queue; cle = (duree, sombre, g, avant)
    if cle not in _IR:
        t = temps(duree); r = blanc(len(t), g); ir = filtre(r, 120, sombre) * expo(t, duree / 5.5) + 0.5 * filtre(blanc(len(t), g + 1), 120, sombre * 0.4) * expo(t, duree / 3.6); ir = np.concatenate([np.zeros(int(avant * SR)), ir]); _IR[cle] = ir / np.sqrt((ir ** 2).sum())
    ir = _IR[cle]; n = len(x) + int(q * SR); m = 1 << int(np.ceil(np.log2(len(x) + len(ir)))); y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]; out = np.zeros(n); out[:len(x)] = x; out[:len(y)] += humide * y
    f = int(0.06 * SR); out[-f:] *= np.linspace(1, 0, f); return out


def ecrit(chemin, x, crete=0.708, sr=SR):
    x = np.asarray(x, float); x = x * (crete / (np.abs(x).max() + 1e-9)) if crete else x; Path(chemin).parent.mkdir(parents=True, exist_ok=True); st = x.ndim == 2
    with wave.open(str(chemin), "wb") as w:
        w.setnchannels(2 if st else 1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    return len(x) / sr
