# livre.sh epNN : attend la fin du rendu, assemble, contrôle, prépare les fichiers à envoyer
cd /home/user/agent-ia-tiktok/longues; S=/tmp/claude-0/s/173903011924/scratchpad; e=$1; d=$e/sorties; f=$d/film_final.mp4; q=$S/q_$e; mkdir -p $q
until [ -f $S/fini_$e ]; do sleep 10; done
[ -n "$2" ] || bash outils/assemble.sh $e
ffmpeg -v error -y -i $f -vf "fps=1/3,scale=240:-1,tile=10x12" -frames:v 1 $q/tout.jpg; ffmpeg -v error -y -t 8 -i $f -vf "fps=3,scale=320:-1,tile=6x4" -frames:v 1 $q/debut.jpg
ffmpeg -hide_banner -nostats -i $f -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
python3 - $e <<'P'
import json,subprocess,sys,re,os,shutil,unicodedata
e=sys.argv[1]; f=f'{e}/sorties/film_final.mp4'; p=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',f])); v=p['streams'][0]; D=float(p['format']['duration']); n=int(p['format']['size']); m=json.load(open(f'{e}/minutage.json'))['duree']
assert (v['width'],v['height'])==(1920,1080) and abs(D-m)<.3 and n<100e6 and len(p['streams'])==2,(v['width'],D,m,n)
L=open(f'{e}/publication.txt').read().split('\n'); t=next(l for l in L if l.startswith('TITRE')).split(' : ',1)[1]
L[0]=f"VALIDÉ PAR GABRIEL le 01/01/2027, programmation par l'autre session : film final fait et contrôlé le {subprocess.check_output(['date','+%d/%m/%Y'],text=True).strip()} ({int(D//60)} min {int(D%60):02d}, 1920×1080, {n/1e6:.0f} Mo)."
open(f'{e}/publication.txt','w').write('\n'.join(L)); s=re.sub(r'[^A-Za-z0-9]+','-',unicodedata.normalize('NFD',t.replace('œ','oe')).encode('ascii','ignore').decode()).strip('-')
M=next(l for l in L if 'miniature_' in l); k=re.search(r'miniature_(\d)',M)[1]; b=f'{e}/sorties/'
os.path.exists(b+s+'.mp4') and os.remove(b+s+'.mp4'); os.link(f,b+s+'.mp4'); shutil.copy(f'{e}/miniatures/miniature_{k}.jpg',b+f'miniature_{e}.jpg'); shutil.copy(f'{e}/publication.txt',b+f'publication_{e}.txt'); print('OK',e,t,f'{D:.1f}s {n}',b+s+'.mp4','mini',k,'|',M[:120])
P
