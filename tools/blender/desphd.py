"""el despertar en alta: lo borroso sale de los fotogramas de antes y lo nitido, de las claves nuevas"""
import sys;OUT=sys.argv[1];MODO=sys.argv[2:];sys.argv=['hdv.py','x','x','x']
from hdv import *
D=10.3;F60=60;N=round(D*F60);S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
fs=sorted(int(f[:4]) for f in os.listdir('dp') if '.t.' not in f);FIN=cv2.imread(HD+'S1_b.png');cache_={}
def dp(i):
    k=fs[0] if i<94 else min(fs,key=lambda q:abs(q-i)) if i<=fs[-1] else fs[-1]
    if k not in cache_:
        if len(cache_)>4:cache_.pop(next(iter(cache_)))
        cache_[k]=cv2.copyMakeBorder(cv2.resize(cv2.imread(f'dp/{k:04d}.jpg'),(1920,1080),interpolation=cv2.INTER_CUBIC),0,0,NUC,NUC,cv2.BORDER_REFLECT)
        if os.path.exists(f'dl/{k:04d}.ok'):
            # los lados, renderizados aparte; se funden en 24 px para que no se vea la union
            for n in 'id':
                L=cv2.imread(f'dl/{k:04d}{n}.png');an=round(L.shape[1]*2);L=cv2.resize(L,(an,H),interpolation=cv2.INTER_CUBIC).astype(np.float32);R=cache_[k][:,:an] if n=='i' else cache_[k][:,W-an:];x=np.arange(an);m=np.clip((NUC+24-x)/24.,0,1) if n=='i' else np.clip((x-(an-NUC-24))/24.,0,1);R[:]=(L*m[None,:,None]+R*(1-m[None,:,None])).clip(0,255).astype(np.uint8)
    return cache_[k]
def viejo(t):
    x=t*24;i=int(x);u=x-i
    if t<3.9:return dp(int(round(x)))
    return cv2.addWeighted(dp(i),1-u,dp(i+1),u,0)
C_=None
def nuevo(t):
    global C_
    if C_ is None:C_=Clip('des')
    return C_.cuadro(min(len(C_.r.C)-1,int(round((t-DES0)*60))))
w,h=int(320*K+.5),180;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=((xx+.5)/w*2-1)*K;Y=(yy+.5)/h*2-1
def grande(m):return cv2.resize((np.clip(m,0,1)*255).astype(np.uint8),(W,H),interpolation=cv2.INTER_CUBIC)
def parpado(t):
    o=.30*S(1.1,2.1,t)*(1-S(2.25,2.7,t))+1.25*S(2.95,4.0,t)
    if o>=1.2:return None
    if o<=.001:return np.zeros((H,W),np.uint8)
    c=1-.55*(1-min(o,1.))*X*X;up=o*1.55*c;dn=o*1.30*c;s=.10+.22*min(o,1.);m=np.clip((up+Y)/s,0,1)*np.clip((dn-Y)/s,0,1);m=m*m*(3-2*m);return grande(m*min(1.,o/.12))
r=np.random.default_rng(2);Rv=[cv2.GaussianBlur(r.standard_normal((400,w+80)).astype(np.float32),(0,0),s) for s in(26,11,5)];Rv=[a/a.std() for a in Rv]
def vapor(t):
    e=S(3.98,4.45,t)*(1-S(4.9,6.9,t))
    if e<=0:return None
    q=0
    for k,(a,p) in enumerate(zip(Rv,(.55,.35,.18))):
        d=(t-3.9)*(34+18*k);M=np.float32([[1,0,-(20+5*np.sin(t*.8+k))],[0,1,-(60+d)]]);q=q+p*cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    bo=np.clip(np.abs(X)*1.25-.25,0,1)*.8+.35*S(4.6,5.6,t);return grande(np.clip(.45+.38*q,0,1)*bo*e*.62)
def mez(a,b,m):m3=cv2.merge([m]*3);return cv2.add(cv2.multiply(a,255-m3,scale=1/255),cv2.multiply(b,m3,scale=1/255))
BL=np.full((H,W,3),(232,226,214),np.uint8);DZ=1.5
def cuadro(i):
    t=i/F60
    if t<1.08:return np.zeros((H,W,3),np.uint8)
    if t>=9.75:return FIN
    x=viejo(t) if t<DES0+.02 else nuevo(t)
    if DES0+.02<=t<7.5:k=S(DES0,7.5,t);x=cv2.addWeighted(viejo(t),1-k,x,k,0)
    if t>9.2:k=S(9.2,9.75,t);x=cv2.addWeighted(x,1-k,FIN,k,0)
    v=vapor(t)
    if v is not None:x=mez(x,BL,v)
    g=.32*S(4.7,5.7,t)*(1-S(5.8,8.2,t))+.10*(1-S(4.7,5.5,t))
    if g>.004:x=cv2.addWeighted(x,1+g,cv2.resize(cv2.GaussianBlur(cv2.resize(x,(W//6,H//6),interpolation=cv2.INTER_AREA),(0,0),6),(W,H)),g*.35,0)
    s=DZ*(22-9*S(3.0,4.4,t)-7*S(4.8,7.0,t)-6*S(6.6,9.1,t))
    if s>.35:
        e=4 if s>12 else 2 if s>5 else 1
        x=cv2.GaussianBlur(x,(0,0),s) if e==1 else cv2.resize(cv2.GaussianBlur(cv2.resize(x,(W//e,H//e),interpolation=cv2.INTER_AREA),(0,0),s/e),(W,H),interpolation=cv2.INTER_CUBIC)
    m=parpado(t);return x if m is None else cv2.multiply(x,cv2.merge([m]*3),scale=1/255)
if MODO and MODO[0]=='x':
    L=[cv2.resize(cuadro(int(float(t)*60)),(789,360),interpolation=cv2.INTER_AREA) for t in MODO[1:]];L+=[L[-1]*0]*(-len(L)%3);cv2.imwrite(OUT,np.vstack([np.hstack(L[i:i+3]) for i in range(0,len(L),3)]))
else:
    p=ff(OUT,audio='snd/despertar10.wav');ant=None;d=[]
    for i in range(N):
        x=cuadro(i)
        if ant is not None:d.append(cv2.absdiff(x[::4,::4],ant[::4,::4]).mean())
        ant=x;p.stdin.write(cv2.cvtColor(x,cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close();assert p.wait()==0;os.rename(OUT+'.t',OUT);print('despertar',N,'mayor cambio %.1f en %.2f s'%(max(d),np.argmax(d)/60),os.path.getsize(OUT)//1024,'KB')
