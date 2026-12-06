#!/usr/bin/env python3
"""
Assemblage final de la vidéo longue : concaténation image par image des segments (intro, cartes, histoires, outro), voix + sons des
segments recollés à l'échantillon près, puis lit de musique « Numbers » (stems synthétisés localement) mixé par-dessous :
fort sur l'intro, les cartes et l'outro, très discret sous les histoires (qui portent déjà leur propre partition).
Usage : python3 scripts/longue-dimanche/assembler.py <dossier_travail> <sortie.mp4>
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RACINE = Path(__file__).resolve().parents[2]
W = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])
SEG = W / "seg"
SFX = RACINE / "video/public/sfx/numbers"
SR = 48000
FPS = 30
PLAN = json.load(open(RACINE / "scripts/longue-dimanche/plan.json"))
ordre = ["intro"]
for r in PLAN["regles"]:
    ordre += [f"lien{r['n']:02d}", f"clip{r['n']:02d}"]
ordre.append("outro")


def sh(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def nb_images(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout
    return int(out.strip().strip(","))


# 1. vidéo seule (copie) + audio exact par segment
(W / "audio").mkdir(exist_ok=True)
videos, wavs, durees = [], [], []
for nom in ordre:
    p = SEG / f"{nom}.mp4"
    n = nb_images(p)
    d = n / FPS
    wv = W / "audio" / f"{nom}.wav"
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vn", "-af", f"aresample={SR},apad", "-t", f"{d:.5f}", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s16le", str(wv)])
    videos.append(p)
    wavs.append(wv)
    durees.append(d)
total = sum(durees)
print(f"durée totale : {total:.2f} s ({int(total // 60)} min {total % 60:.1f} s)")
(W / "liste_video.txt").write_text("".join(f"file '{p}'\n" for p in videos))
sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(W / "liste_video.txt"), "-an", "-c:v", "copy", str(W / "video_seule.mp4")])
sh(["ffmpeg", "-v", "error", "-y", "-i", str(W / "video_seule.mp4"), "-f", "null", "-"])  # lecture complète : détecte une image corrompue

# 2. voix + sons des segments, bout à bout
(W / "liste_audio.txt").write_text("".join(f"file '{p}'\n" for p in wavs))
sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(W / "liste_audio.txt"), "-c:a", "pcm_s16le", str(W / "voix_sons.wav")])


# 3. lit musical « Numbers »
def lire(nom):
    with wave.open(str(SFX / f"stem-{nom}.wav")) as f:
        a = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
    return a


def boucle(a, n_ech):
    return np.tile(a, int(np.ceil(n_ech / len(a))))[:n_ech]


n44 = int(total * 44100) + 44100
core = sum(boucle(lire(s), n44) for s in ("arpege", "basse", "pad", "ticks"))
tension = boucle(lire("tension"), n44)
theme = boucle(lire("theme"), n44)
cordes_maj = boucle(lire("cordes-majeur"), n44)

# enveloppes (par segment) : 1 = plein (intro, cartes, outro), 0,3 = sous les histoires
t0, env_core, env_tens, env_theme = 0.0, [], [], []
bornes = []
for nom, d in zip(ordre, durees):
    bornes.append((nom, t0, t0 + d))
    t0 += d
t = np.arange(n44) / 44100


def enveloppe(valeur_par_segment, rampe=0.5):
    e = np.zeros(n44, np.float32)
    for nom, a, b in bornes:
        e[(t >= a) & (t < b)] = valeur_par_segment(nom)
    k = int(rampe * 44100)
    if k > 1:
        e = np.convolve(e, np.ones(k, np.float32) / k, mode="same")
    return e


GAIN_CLIP = 0.30
e_core = enveloppe(lambda n: GAIN_CLIP if n.startswith("clip") else 1.0)
e_tens = enveloppe(lambda n: 0.9 if n == "intro" else 0.0)
e_theme = enveloppe(lambda n: 0.9 if n == "outro" else 0.0)
e_cordes = enveloppe(lambda n: 0.7 if n == "outro" else 0.0)
lit = core * e_core + tension * e_tens * 0.7 + theme * e_theme * 1.2 + cordes_maj * e_cordes * 0.6
# calage du niveau : le lit « plein » à -27 LUFS (voix à -16)
lit_ref = core
tmp = W / "lit_ref.wav"
with wave.open(str(tmp), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100)
    f.writeframes((np.clip(lit_ref[: 44100 * 40], -1, 1) * 32767).astype(np.int16).tobytes())
mes = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
li = [l for l in mes.splitlines() if "I:" in l and "LUFS" in l][-1]
lufs = float(li.split("I:")[1].split("LUFS")[0])
gain = 10 ** ((-27.0 - lufs) / 20)
print(f"lit musical : {lufs:.1f} LUFS -> gain {gain:.2f}")
lit = (lit * gain).astype(np.float32)
with wave.open(str(W / "lit.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100)
    f.writeframes((np.clip(lit, -1, 1) * 32767).astype(np.int16).tobytes())

# 4. mixage final et encodage : deux passes à 1 100 kb/s (fichier < 100 Mo, limite d'un fichier git) puis audio AAC 128 kb/s
SORTIE.parent.mkdir(parents=True, exist_ok=True)
BV = "1100k"
sh(["ffmpeg", "-v", "error", "-y", "-i", str(W / "voix_sons.wav"), "-i", str(W / "lit.wav"),
    "-filter_complex", f"[1:a]aresample={SR},pan=stereo|c0=c0|c1=c0[m];[0:a][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.97:level=disabled,atrim=0:{total:.4f}[a]",
    "-map", "[a]", "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2", str(W / "audio_final.m4a")])
x264 = ["-c:v", "libx264", "-preset", "medium", "-b:v", BV, "-maxrate", "1800k", "-bufsize", "3600k", "-pix_fmt", "yuv420p", "-r", "30", "-g", "60", "-profile:v", "high", "-an"]
sh(["ffmpeg", "-v", "error", "-y", "-i", str(W / "video_seule.mp4"), *x264, "-pass", "1", "-passlogfile", str(W / "x264"), "-f", "null", "/dev/null"])
sh(["ffmpeg", "-v", "error", "-y", "-i", str(W / "video_seule.mp4"), *x264, "-pass", "2", "-passlogfile", str(W / "x264"), str(W / "video_enc.mp4")])
sh(["ffmpeg", "-v", "error", "-y", "-i", str(W / "video_enc.mp4"), "-i", str(W / "audio_final.m4a"), "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", str(SORTIE)])
json.dump({"segments": [{"nom": n, "debut": round(a, 3), "fin": round(b, 3)} for n, a, b in bornes], "duree": total}, open(W / "chronologie.json", "w"), indent=1)
print("OK", SORTIE)
