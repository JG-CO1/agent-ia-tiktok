"""Un Short de bout en bout.  python outils/faire.py s001 voix   (dépense des crédits)  |  son  |  film  (images, montage, contrôles, miniature, livraison)
Livre dans ../videos/shorts-janvier-2027/<n>_<TITRE>/ : la vidéo, la version _SANS_MUSIQUE, miniature.jpg, publication.txt."""
import json, os, re, subprocess, sys, unicodedata
ep, *E = sys.argv[1:]; S = f"{ep}/sorties"; os.makedirs(S, exist_ok=True); PY = sys.executable; env = {"MODULES": os.path.realpath("../node_modules"), **os.environ, "PYTHONPATH": "outils", "NODE_USE_ENV_PROXY": "1", "ACCORD": "oui"}
def run(*a, **k): r = subprocess.run(a, stdin=subprocess.DEVNULL, capture_output=True, text=True, env=env, **k); print((r.stdout.strip().split("\n")[-1])[-400:]); assert r.returncode == 0, (r.stderr[-1500:], r.stdout[-800:]); return r.stdout + r.stderr
def son(): run(PY, f"{ep}/son.py")
if "voix" in E:
    run(PY, "outils/texte.py", ep); run("node", "outils/eleven.mjs", ep); run(PY, "outils/voix.py", ep, "pose", f"{S}/prise.wav", f"{S}/mots.json")
    run(PY, "outils/bouche.py", f"{S}/voix.wav", f"{ep}/minutage.json", "ecrit"); run(PY, "outils/bouche.py", f"{S}/voix.wav", f"{ep}/minutage.json", "juge")
if "son" in E: son()
if "film" in E or "finir" in E:   # « finir » : refait l'assemblage et les contrôles sans refaire les images
    "film" in E and son(); D = json.load(open(f"{ep}/minutage.json"))["duree"]; N = int(D * 30); X = json.load(open(f"{ep}/texte.json")); n = 4; c = [N * i // n for i in range(n + 1)]; assert D < 60
    if "film" in E:
        Q = [subprocess.Popen(["node", "outils/rendre.mjs", ep, "plage", f"{S}/t{i}.mp4", "1", str(c[i]), str(c[i + 1])], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for i in range(n)]
        for q in Q: o = q.communicate()[0]; assert q.returncode == 0, o[-2000:]
        print(o.strip().split("\n")[-1]); run("node", "outils/rendre.mjs", ep, "images", f"{S}/mini", "1", "-1"); open(f"{S}/liste.txt", "w").write("".join(f"file 't{i}.mp4'\n" for i in range(n)))
    nom = re.sub(r"[^A-Z0-9]+", "_", unicodedata.normalize("NFD", X["titre"].upper()).encode("ascii", "ignore").decode()).strip("_"); L = f"../videos/shorts-janvier-2027/{ep[1:]}_{nom}"; os.makedirs(L, exist_ok=True); F = [f"{L}/{nom}.mp4", f"{L}/{nom}_SANS_MUSIQUE.mp4"]
    "film" in E and run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{S}/liste.txt", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-r", "30", f"{S}/v.mp4")
    def crete(f): return float(re.findall(r"max_volume: (-?[\d.]+) dB", subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", f, "-vn", "-af", "aresample=192000,volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
    for f, w in zip(F, ("mixe", "mixe_sm")):
        for lim in (None, .5, .42, .35):   # l'encodage AAC fait parfois dépasser un son sec : on abaisse le plafond et on recommence
            run("ffmpeg", "-v", "error", "-y", "-i", f"{S}/v.mp4", "-i", f"{S}/{w}.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", *(["-af", f"aresample=192000,alimiter=limit={lim}:level=false:attack=1:release=60,aresample=48000"] if lim else []), "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", f)
            if crete(f) <= -3.2: break
    from PIL import Image; im = Image.open(f"{S}/mini/000-1.jpg"); assert im.size == (1080, 1920); im.save(f"{L}/miniature.jpg", quality=92); assert os.path.getsize(f"{L}/miniature.jpg") < 2e6
    open(f"{L}/publication.txt", "w").write(f"TITRE\n{X['titre']}\n\nDESCRIPTION\n{X['desc']}\n\nHASHTAGS\n{X['tags']}\n\nGENRE\n{X['genre']}\n\nIMAGES ET VOIX : créées avec l'aide de l'IA (mention à activer).\n")
    for f in F:   # contrôles sur le fichier livré
        j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,nb_frames:format=duration,size", "-of", "json", f], capture_output=True, text=True).stdout); v, a = j["streams"]; d = float(j["format"]["duration"])
        assert (v["codec_name"], v["width"], v["height"], a["codec_name"]) == ("h264", 1080, 1920, "aac") and abs(int(v["nb_frames"]) - N) < 2 and d < 60 and int(j["format"]["size"]) < 1e8, j
        o = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-xerror", "-i", f, "-af", "ebur128=peak=true:framelog=quiet", "-vf", "blackdetect=d=0.2:pix_th=0.06", "-f", "null", "-"], capture_output=True, text=True); assert o.returncode == 0 and "black_start" not in o.stderr, o.stderr[-900:]
        i, p = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o.stderr)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o.stderr)[-1]); assert p <= -3 and -16.5 < i < -13, (i, p); print(f"{os.path.basename(f)} : {d:.1f} s, {int(j['format']['size']) / 1e6:.0f} Mo, {i} LUFS, crête {p} dBFS")
    for f in [f"t{i}.mp4" for i in range(n)] + ["v.mp4", "mixe.wav", "mixe_sm.wav"]: os.remove(f"{S}/{f}")
    print("LIVRÉ", L)
