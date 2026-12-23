import cv2,numpy as np,subprocess,os,sys
FPS=24;W,H=1280,720;D=14.5;N=int(D*FPS);out=sys.argv[1]
S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
fs=sorted(int(f[:4]) for f in os.listdir('dp') if '.t.' not in f);FIN=cv2.resize(cv2.imread('sala1.png'),(W,H))
def base(i):
    k=min(fs,key=lambda q:abs(q-i)) if i<=fs[-1] else fs[-1]
    if i<94:k=fs[0]
    return cv2.resize(cv2.imread(f'dp/{k:04d}.jpg'),(W,H),interpolation=cv2.INTER_CUBIC)
w,h=320,180;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=xx/w*2-1;Y=yy/h*2-1
def parpado(t):
    o=.30*S(1.1,2.1,t)*(1-S(2.25,2.7,t))+1.25*S(2.95,4.0,t)
    if o>=1.2:return None
    if o<=.001:return np.zeros((H,W),np.uint8)
    c=1-.55*(1-min(o,1.))*X*X;up=o*1.55*c;dn=o*1.30*c;s=.10+.22*min(o,1.)
    m=np.clip((up+Y)/s,0,1)*np.clip((dn-Y)/s,0,1);m=m*m*(3-2*m);m*=min(1.,o/.12);return cv2.resize((m*255).astype(np.uint8),(W,H),interpolation=cv2.INTER_LINEAR)
r=np.random.default_rng(2);R=[cv2.resize(cv2.GaussianBlur(r.standard_normal((400,w+80)).astype(np.float32),(0,0),s),None,fx=1,fy=1) for s in(26,11,5)];R=[a/a.std() for a in R]
def vapor(t):
    e=S(3.98,4.45,t)*(1-S(4.9,6.9,t))
    if e<=0:return None
    q=0
    for k,(a,p) in enumerate(zip(R,(.55,.35,.18))):
        dy=int((t-3.9)*(34+18*k));q=q+p*np.roll(a,-dy,0)[60:60+h,20+int(5*np.sin(t*.8+k)):][:,:w]
    bo=np.clip(np.abs(X)*1.25-.25,0,1)*.8+.35*S(4.6,5.6,t);v=np.clip(.45+.38*q,0,1)*bo*e*.62;return cv2.resize((np.clip(v,0,1)*255).astype(np.uint8),(W,H),interpolation=cv2.INTER_CUBIC)
def mez(a,b,m):   # b sobre a con mascara de 8 bits
    m3=cv2.merge([m,m,m]);return cv2.add(cv2.multiply(a,255-m3,scale=1/255),cv2.multiply(b,m3,scale=1/255))
BL=np.full((H,W,3),(232,226,214),np.uint8)
def cuadro(i):
    t=i/FPS
    if t<1.08:return np.zeros((H,W,3),np.uint8)
    x=base(i) if t<9.75 else FIN
    if 9.2<t<9.75:k=S(9.2,9.75,t);x=cv2.addWeighted(x,1-k,FIN,k,0)
    v=vapor(t)
    if v is not None:x=mez(x,BL,v)
    g=.32*S(4.7,5.7,t)*(1-S(5.8,8.2,t))+.10*(1-S(4.7,5.5,t))
    if g>.004:x=cv2.addWeighted(x,1+g,cv2.resize(cv2.GaussianBlur(cv2.resize(x,(320,180),interpolation=cv2.INTER_AREA),(0,0),9),(W,H)),g*.35,0)
    s=22-9*S(3.0,4.4,t)-7*S(4.8,7.0,t)-6*S(6.6,9.1,t)
    if s>.35:
        if s>5:x=cv2.resize(cv2.GaussianBlur(cv2.resize(x,(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),s/2),(W,H),interpolation=cv2.INTER_LINEAR)
        else:x=cv2.GaussianBlur(x,(0,0),s)
    m=parpado(t);return x if m is None else cv2.multiply(x,cv2.merge([m]*3),scale=1/255)
if out=='x':
    L=[cv2.resize(cuadro(int(t*24)),(640,360),interpolation=cv2.INTER_AREA) for t in map(float,sys.argv[2:])];L+= [L[-1]*0]*(len(L)%2);cv2.imwrite('v.jpg',np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]))
else:
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i','snd/despertar.wav','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out+'.t.mp4'],stdin=-1)
    ant=None;d=[];lum=[]
    for i in range(N):
        x=cuadro(i);lum.append(float(x.mean()))
        if ant is not None:d.append(cv2.absdiff(x,ant).mean())
        ant=x;p.stdin.write(x.tobytes())
    p.stdin.close();assert p.wait()==0;os.rename(out+'.t.mp4',out);l=np.array(lum);q=np.diff(l);print('mayor cambio entre fotogramas %.1f en %.2f s; mayor cambio de luz %.1f; luz max %.0f'%(max(d),(np.argmax(d)+1)/24,np.abs(q).max(),l.max()))
