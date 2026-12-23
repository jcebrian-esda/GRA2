import cv2,numpy as np,subprocess,os,sys
FPS=24;N=266;W,H=1280,720;fs=sorted(int(f[:4]) for f in os.listdir('cr') if '.t.' not in f);im={i:cv2.imread(f'cr/{i:04d}.jpg') for i in fs}
def base(i):
    if i<=fs[0]:return im[fs[0]]
    if i>=fs[-1]:return im[fs[-1]]
    if i in im:return im[i]
    a=max(k for k in fs if k<i);b=min(k for k in fs if k>i);x,y=im[a],im[b];g,h=[cv2.cvtColor(q,cv2.COLOR_BGR2GRAY) for q in(x,y)];f=cv2.calcOpticalFlowFarneback(g,h,None,.5,5,25,3,7,1.5,0);k=(i-a)/(b-a);hh,ww=g.shape;yy,xx=np.mgrid[0:hh,0:ww].astype(np.float32)
    return cv2.addWeighted(cv2.remap(x,xx-f[...,0]*k,yy-f[...,1]*k,1,borderMode=1),1-k,cv2.remap(y,xx+f[...,0]*(1-k),yy+f[...,1]*(1-k),1,borderMode=1),k,0)
E_='/home/claude/gra2/assets/audio/efectos/puerta.mp3';out=sys.argv[1]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',E_,'-filter_complex',f'[1]adelay=500:all=1,volume=1.6,apad[a]','-map','0:v','-map','[a]','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-t',str(N/FPS),'-movflags','+faststart',out],stdin=-1)
ant=None;d=[]
for i in range(N):
    x=cv2.resize(base(i),(W,H),interpolation=cv2.INTER_CUBIC)
    if ant is not None:d.append(cv2.absdiff(x,ant).mean())
    ant=x;p.stdin.write(x.tobytes())
p.stdin.close();assert p.wait()==0;print('mayor salto %.1f en %.2f s; faltan %d'%(max(d),(np.argmax(d)+1)/24,sum(1 for i in range(fs[0],fs[-1]) if i not in im)))
