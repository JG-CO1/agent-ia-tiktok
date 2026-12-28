"""Vidéo test « monde impossible » : recolle les tranches, encode, pose les deux sons, contrôle.
   assembler.py <dossier des tranches> <nombre d'images> [_V2 …] [encore]
   Tranches : NNNN.mp4 (NNNN = numéro de la première image) ; fix_NNNN.mp4 remplace les images de même numéro."""
import subprocess, sys, glob, os, re, itertools
from concurrent.futures import ThreadPoolExecutor
D, N = sys.argv[1], int(sys.argv[2]); MONDE = os.environ.get("MONDE", "monde-mer"); NOM = os.environ.get("NOM", "TEST_LA_MER_AU_DESSUS_DE_NOS_TETES") + next((a for a in sys.argv[3:] if a.startswith("_V")), ""); S = "histoires/sorties/" + MONDE; run = lambda *a: subprocess.run(a, stdin=subprocess.DEVNULL, capture_output=True, text=True)
nb = lambda f: int(run("ffprobe", "-v", "error", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", f).stdout.strip().strip(",") or 0)  # 0 : fichier incomplet, laissé par un assemblage arrêté
T = sorted((int(os.path.basename(f)[:-4]), nb(f), f) for f in glob.glob(D + "/[0-9]*.mp4")); F = sorted((int(re.findall(r"\d+", os.path.basename(f))[0]), nb(f), f) for f in glob.glob(D + "/fix_*.mp4"))
MAX = min(6000, int(99e6 * 8 / (N / 30) / 1000 - 270))  # le fichier doit rester sous 100 Mo
qui = [None] * N  # pour chaque image : (fichier, rang)
for L in (T, F):
    for a, n, f in L:
        for k in range(n):
            if a + k < N: qui[a + k] = (f, k)
trous = [i for i, q in enumerate(qui) if q is None]; assert not trous, ("images manquantes", trous[:40])
B = []  # suites continues
for q in qui:
    if B and B[-1][0] == q[0] and B[-1][2] == q[1]: B[-1][2] += 1
    else: B.append([q[0], q[1], q[1] + 1])
e = []; g = ""
for i, (f, a, b) in enumerate(B): e += ["-i", f]; g += f"[{i}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}];"
g += "".join(f"[v{i}]" for i in range(len(B))) + f"concat=n={len(B)}:v=1,settb=1/30,setpts=N[v]"; img = D + "/image.mp4"
if not (os.path.exists(img) and nb(img) == N) or "encore" in sys.argv:
    r = run("ffmpeg", "-y", "-v", "error", *e, "-filter_complex", g, "-map", "[v]", "-fps_mode", "passthrough", "-enc_time_base", "1:30", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", f"{MAX}k", "-bufsize", f"{2 * MAX}k", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", img); print(r.stderr[-400:])
print("images", nb(img), "sur", N, os.path.getsize(img), "octets,", len(B), "morceaux")
def essai(a):
    src, c, l = a; f = f"{D}/{src}_{c}_{l}.m4a"
    run("ffmpeg", "-y", "-v", "error", "-i", f"{S}/{src}.wav", "-af", f"alimiter=level=0:limit={l}:attack=3:release=50,aresample=48000:resampler=soxr", "-c:a", "aac", "-aac_coder", c, "-b:a", "256k", "-cutoff", "17000", f)
    t = run("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-").stderr[-600:]; return float(re.search(r"I:\s+(-?[\d.]+)", t)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", t)[1]), f
for src, nom in (("mixe", NOM), ("bruitages", NOM + "_SANS_MUSIQUE")):
    with ThreadPoolExecutor(3) as p: R = list(p.map(essai, itertools.product([src], ["twoloop", "fast"], ["0.70", "0.64", "0.58"])))
    ok = sorted(r for r in R if r[1] <= -3); assert ok, sorted(R, key=lambda r: r[1])[:3]
    run("ffmpeg", "-y", "-v", "error", "-i", img, "-i", ok[-1][2], "-map", "0:v", "-map", "1:a", "-c", "copy", "-t", f"{N / 30:.3f}", "-movflags", "+faststart", f"{S}/{nom}.mp4")
    f = f"{S}/{nom}.mp4"; d = run("ffmpeg", "-v", "error", "-i", f, "-f", "null", "-").stderr; print(nom, "sonie %.1f crête %.1f" % ok[-1][:2], os.path.getsize(f), "octets, lecture", d or "sans erreur", run("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames,duration", "-of", "csv=p=0", f).stdout.replace("\n", " | "))
