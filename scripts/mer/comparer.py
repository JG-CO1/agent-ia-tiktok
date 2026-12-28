"""comparer.py <dossier de travail> <image de fond> <vitesse> <sortie.mp4> "TITRE=fichier.wav" … : fait entendre plusieurs voix à la suite, sur la même image et la même musique."""
import subprocess, sys, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
T, image, V, sortie = sys.argv[1].rstrip("/") + "/", sys.argv[2], float(sys.argv[3]), sys.argv[4]; SR = 48000; F = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
lit = lambda *a: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", *a, "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float)
fond = Image.open(image).convert("RGB"); segs, liste = [], []
for k, a in enumerate(sys.argv[5:]):
    titre, f = a.split("="); y = lit("-i", f, "-af", f"silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.30:stop_threshold=-42dB:stop_silence=0.26,rubberband=tempo={V}:transients=crisp,highpass=f=75,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=3,loudnorm=I=-16:TP=-3:LRA=7", "-ac", "1")
    fin = np.where(np.abs(y) > .01)[0][-1]; y = y[:fin + int(.1 * SR)]; n = len(y) + int(1.3 * SR); v = np.zeros(n); v[int(.35 * SR):int(.35 * SR) + len(y)] = y
    m = lit("-ss", "8", "-t", str(n / SR), "-i", "video/public/musique/marque-melancolique-boucle.wav", "-ac", "2").reshape(-1, 2)[:n]; m = np.pad(m, ((0, n - len(m)), (0, 0))); r = lambda z: np.sqrt((z ** 2).mean()); m *= r(y) / max(r(m), 1e-9) * 10 ** (-13 / 20)
    e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / (.3 * SR)); segs.append((v[:, None] + m) * e[:, None])
    I = fond.copy(); d = ImageDraw.Draw(I); 
    for txt, c, y0 in ((f"VOIX {k + 1}", 190, 780), (titre, 78, 1000)):
        p = ImageFont.truetype(F, c); w = d.textlength(txt, font=p); d.text(((1080 - w) / 2, y0), txt, font=p, fill="white", stroke_width=max(6, c // 16), stroke_fill=(8, 20, 40))
    I.save(f"{T}carte{k}.png"); liste.append(f"file '{T}carte{k}.png'\nduration {n / SR:.4f}"); print(titre, f"{len(y) / SR:.1f} s", flush=True)
x = np.concatenate(segs); x *= min(1, .6 / np.abs(x).max()); open(T + "l.txt", "w").write("\n".join(liste) + f"\nfile '{T}carte{len(segs) - 1}.png'\n")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", T + "comp.wav"], input=x.astype("<f4").tobytes())
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", T + "l.txt", "-i", T + "comp.wav", "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-c:a", "aac", "-b:a", "256k", "-t", f"{len(x) / SR:.3f}", "-movflags", "+faststart", sortie], stdin=subprocess.DEVNULL)
t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", sortie, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, stdin=subprocess.DEVNULL).stderr[-600:]; print("durée", round(len(x) / SR, 1), re.findall(r"(?:I|Peak):\s+-?[\d.]+", t))
