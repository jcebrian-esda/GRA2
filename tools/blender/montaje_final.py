import cv2,numpy as np,subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
q,sc,T0,snd,out,txt=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4],sys.argv[5],(sys.argv[6] if len(sys.argv)>6 else '')
FPS=24;D=T0+4.1;N=round(D*FPS);W,H=1280,720
g=lambda p:{int(f.split('_')[1][:4]):'ff/'+f for f in os.listdir('ff') if f.startswith(p+'_') and '.t.' not in f}
fd={k:v for k,v in g(sc).items() if k<114};fd.update({k:v for k,v in g(q).items() if k>=114});fs=sorted(fd);im={i:cv2.imread(fd[i]) for i in fs}
ini,fin=fs[0],fs[-1];usc=max(k for k in fs if k<114)
def base(i):
    if i<=ini:return im[ini]
    if i>=fin:return im[fin]
    if i in im:return im[i]
    if usc<i<114:a=(i-usc)/(114-usc);return cv2.addWeighted(im[usc],1-a,im[114],a,0)
    a,b=im[i-1],im[i+1];ga,gb=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(a,b)]
    fl=cv2.calcOpticalFlowFarneback(ga,gb,None,.5,5,31,3,7,1.5,0);yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    A=cv2.remap(a,xx-fl[...,0]*.5,yy-fl[...,1]*.5,cv2.INTER_CUBIC,borderMode=1);B=cv2.remap(b,xx+fl[...,0]*.5,yy+fl[...,1]*.5,cv2.INTER_CUBIC,borderMode=1);return cv2.addWeighted(A,.5,B,.5,0)
s=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1,max(0,(t-a)/(b-a))))
if txt:
    f=ImageFont.truetype('/home/claude/gra2/assets/fuentes/jetbrains-mono-400.woff2',30);L=txt.split('|');I=Image.new('RGB',(W,H),(8,12,18));d=ImageDraw.Draw(I);y0=H-150
    for k,l in enumerate(L):d.text((W/2,y0+40+k*46),l,font=f,fill=(240,245,250),anchor='mm')
    P=cv2.cvtColor(np.array(I),cv2.COLOR_RGB2BGR);w=max(d.textlength(l,font=f) for l in L);x0,x1=int(W/2-w/2-34),int(W/2+w/2+34);y1=y0+126
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -i {snd} -map 0:v -map 1:a -c:v libx264 -crf 19 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 160k -t {D} -movflags +faststart'.split()+[out],stdin=-1)
ant=None;mx=0
rng=np.random.default_rng(1);G=[cv2.merge([x]*3) for x in(rng.integers(-1,2,(H,W)).astype(np.int8) for _ in range(6))]   # tramado minimo contra las bandas del degradado
for i in range(N):
    t=i/FPS;x=base(i).copy();a=s(T0,T0+.8,t) if txt else 0
    if a>0:x[y0:y1,x0:x1]=cv2.addWeighted(P[y0:y1,x0:x1],.9*a,x[y0:y1,x0:x1],1-.9*a,0)
    x=cv2.convertScaleAbs(x,alpha=s(0,.8,t)*(1-s(D-.8,D,t)));x=cv2.add(x,G[i%6],dtype=cv2.CV_8U)
    if ant is not None:mx=max(mx,cv2.absdiff(x,ant).mean())
    ant=x;p.stdin.write(x.tobytes())
p.stdin.close();assert p.wait()==0;print(os.path.basename(out),'%.2f s'%D,'mayor salto %.1f'%mx)
