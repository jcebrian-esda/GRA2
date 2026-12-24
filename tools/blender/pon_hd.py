"""lleva al juego lo que haya terminado en alta, con su version ligera"""
import os,subprocess,sys
from PIL import Image
H='/home/claude/m/hd/';D=(sys.argv[1] if len(sys.argv)>1 else '/home/claude/w/juego')+'/assets/salas/';os.makedirs(D+'ligero',exist_ok=True)
NOM={'mapas':'mesa1','registro':'diario1'};T=0
def nuevo(a,b):return os.path.exists(a) and (not os.path.exists(b) or os.path.getmtime(b)<os.path.getmtime(a))
for f in sorted(os.listdir(H)):
    if f.endswith('_b.png') and f[0] in 'SC':
        n=f[:-6];d=D+(f'sala{n[1:]}' if n[0]=='S' else NOM.get(n[1:],n[1:]))+'.webp'
        if nuevo(H+f,d):Image.open(H+f).save(d,quality=93,method=5);T+=1
for f in sorted(os.listdir(H+'out')):
    if not f.endswith('.mp4'):continue
    if nuevo(H+'out/'+f,D+f):subprocess.run(['cp',H+'out/'+f,D+f],check=True);T+=1
    if nuevo(H+'out/'+f,D+'ligero/'+f):
        subprocess.run(['ffmpeg','-v','error','-y','-i',H+'out/'+f,'-vf','fps=30,scale=1578:720:flags=lanczos','-c:v','libx264','-crf','23','-preset','fast','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','copy','-movflags','+faststart',D+'ligero/'+f],check=True);T+=1
print('nuevos',T,'total',sum(os.path.getsize(D+x) for x in os.listdir(D) if os.path.isfile(D+x))//2**20,'MB; ligero',sum(os.path.getsize(D+'ligero/'+x) for x in os.listdir(D+'ligero'))//2**20,'MB')
