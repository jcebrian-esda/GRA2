"""monta un clip en alta a partir de sus claves.  hdv.py <clip> <ida|vuelta|todo> salida.mp4 [desde hasta]"""
import sys,subprocess;ARG=sys.argv[1:];sys.argv=['hd.py']
from hd import *
import cv2
J=json.load(open(HD+'claves.json'));NI=round(T_IDA*60)
SALAS={'12':('S1','S2'),'23':('S2','S3'),'34':('S3','S4')}
sm=lambda x:(lambda x:x*x*(3-2*x))(min(1.,max(0.,x)))
class Clip:
    def __init__(s,q):
        s.q=q;s.r=RepR(q);C=s.r.C;R_=C[:,:12].reshape(-1,3,4);pos=np.array([-m[:,:3].T@m[:,3] for m in R_]);d=np.array([-m[2,:3] for m in R_]);s.ks=J[q];s.im={};s.vi={}
        if q[0]=='i':
            e=np.linalg.norm(pos-pos[0],axis=1);s.p=e/e[NI];n=next(k for k in OBJ if q[1:] in OBJ[k]);s.f={0:'S'+n,NI:'C'+q[1:]}
        else:
            g=np.degrees(np.arccos(np.clip((d[:-1]*d[1:]).sum(1),-1,1)));m=np.linalg.norm(np.diff(pos,axis=0),axis=1);z=np.abs(np.diff(s.r.O,axis=0)).max((1,2));s.p=np.r_[0,np.cumsum(m+g/14+z*.6+1e-4)];a,b=SALAS.get(q,(None,'S1'));s.f={0:a or 'des_0000',s.ks[-1]:b}
        for k in s.ks[1:-1]:s.f[k]=f'{q}_{k:04d}'
        s.kp=np.array([s.p[k] for k in s.ks]);s.vz={}
    def img(s,k):
        if k not in s.im:
            if len(s.im)>12:x=next(iter(s.im));s.im.pop(x);s.vi.pop(x,None);s.vz.pop(x,None)
            s.im[k]=np.ascontiguousarray(cv2.imread(HD+s.f[k]+'.png'));f=HD+s.f[k]+'_v.png';s.vi[k]=np.ascontiguousarray(cv2.imread(f)) if os.path.exists(f) else None;s.vz[k]=s.r.vid(k)
        return s.im[k]
    def cuadro(s,i):
        x=s.p[i];j=int(np.clip(np.searchsorted(s.kp,x,'right')-1,0,len(s.ks)-2));u=sm((x-s.kp[j])/max(1e-9,s.kp[j+1]-s.kp[j]));ks=[s.ks[j],s.ks[j+1]];w=[1-u+1e-3,u+1e-3]
        for e in(j-1,j+2):
            if 0<=e<len(s.ks):ks.append(s.ks[e]);w.append(2e-3)
        ims=[s.img(k) for k in ks];f=s.r.rell(i);R=None
        if f:
            a=cv2.imread(f[0]);R=np.zeros((H,W,3),np.uint8);R[:,NUC:NUC+1920]=cv2.resize(a,(1920,1080),interpolation=cv2.INTER_CUBIC)
        o,h,m=s.r.sacaR(i,ks,w,ims,R,True);h=(m>=250)
        if h.any() and h.mean()<.3:o=tapa(o,h)
        return s.vidrio(i,ks,w,o)
    def vidrio(s,i,ks,w,o):
        r=s.r
        if len(r.VG)<4:return o
        q,d=r.vid(i);k=q>0
        if k.mean()<1e-5:return o
        sel=[(a,b) for a,b in zip(ks,w) if s.vi.get(a) is not None]
        if not sel:return o
        ct=r.ct;n=len(sel);A=lambda l:(ct.c_void_p*n)(*[x.ctypes.data for x in l]);kk=[a for a,_ in sel];C=np.ascontiguousarray(r.C[i]);O=np.ascontiguousarray(r.O[i]);CK=np.ascontiguousarray(r.C[kk]);OK=np.ascontiguousarray(r.O[kk]);ww=np.array([b for _,b in sel],np.float32);v=np.empty((H,W,3),np.uint8);m=np.empty((H,W),np.uint8)
        r.L.warp(W,H,r.p(C),r.p(O),r.p(q),r.p(d),r.no,n,A([s.vi[a] for a in kk]),A([s.vz[a][0] for a in kk]),A([s.vz[a][1] for a in kk]),r.p(CK),r.p(OK),r.p(ww),r.p(v),r.p(m))
        ys,xs=np.nonzero(k[::2,::2]);y0,y1,x0,x1=max(0,ys.min()-2),min(H,ys.max()+4),max(0,xs.min()-2),min(W,xs.max()+4);kf=k.astype(np.float32);cu=((kf[::2,::2]+kf[1::2,::2]+kf[::2,1::2]+kf[1::2,1::2])/4)[y0:y1,x0:x1];V=v[y0:y1,x0:x1].astype(np.float32);mm=m[y0:y1,x0:x1]
        bien=((cu>.99)&(mm==0)).astype(np.float32)
        V=np.where((cu>.01)[...,None],V/np.maximum(cu,.25)[...,None]-64,0)
        if bien.sum()<50:return o
        mal=(mm>0)|((cu>0)&(cu<.99))
        if mal.any():
            g=lambda a,t:cv2.GaussianBlur(a,(0,0),t);F=None
            for t in(3,14,60):
                a,b=g(V*bien[...,None],t),g(bien,t);x=a/np.maximum(b,1e-6)[...,None];F=x if F is None else np.where((fb>.02)[...,None],F,x);fb=b if t==3 else np.maximum(fb,b)
            V=np.where(mal[...,None],F,V)
        z=o[y0:y1,x0:x1].astype(np.float32)+V*cu[...,None];o[y0:y1,x0:x1]=np.clip(z+.5,0,255).astype(np.uint8);return o
def tapa(o,h):
    """huecos sin ninguna fuente: color de alrededor"""
    h=cv2.dilate(h.astype(np.uint8),np.ones((3,3),np.uint8));ys,xs=np.nonzero(h);y0,y1,x0,x1=max(0,ys.min()-64),min(H,ys.max()+65),max(0,xs.min()-64),min(W,xs.max()+65)
    X=o[y0:y1,x0:x1];h=h[y0:y1,x0:x1];n,m=X.shape[:2];r=None
    for t,e in((3,2),(12,6),(48,12)):
        k=(h==0).astype(np.float32);z=(max(2,m//e),max(2,n//e));a=cv2.resize(X.astype(np.float32)*k[...,None],z,interpolation=cv2.INTER_AREA);b=cv2.resize(k,z,interpolation=cv2.INTER_AREA);a=cv2.GaussianBlur(a,(0,0),t/e);b=cv2.GaussianBlur(b,(0,0),t/e);y=cv2.resize(a/np.maximum(b,1e-5)[...,None],(m,n));b=cv2.resize(b,(m,n))
        r=y if r is None else np.where((bb>.05)[...,None],r,y);bb=b if r is y else np.maximum(bb,b)
    X[h>0]=r[h>0].clip(0,255).astype(np.uint8);return o
def ff(sal,fps=60,crf=20,audio=None):
    c=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-']+(['-i',audio] if audio else [])
    return subprocess.Popen(c+['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-crf',str(crf),'-preset','fast','-g','120']+(['-c:a','aac','-b:a','160k'] if audio else [])+['-movflags','+faststart','-f','mp4',sal+'.t'],stdin=-1)
if __name__=='__main__':
    q,que,sal=ARG[:3];c=Clip(q);n=len(c.r.C);rg=range(0,NI+1) if que=='ida' else range(NI+1,n) if que=='vuelta' else range(n)
    if len(ARG)>3:rg=range(int(ARG[3]),int(ARG[4]))
    p=ff(sal);t0=time.time();ant=None;D=[]
    for i in rg:
        x=c.cuadro(i)
        if ant is not None:D.append(cv2.absdiff(x[::4,::4],ant[::4,::4]).mean())
        ant=x;p.stdin.write(cv2.cvtColor(x,cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close();assert p.wait()==0;os.rename(sal+'.t',sal);D=np.array(D);print(q,que,len(rg),'f',round((time.time()-t0)/len(rg),2),'s/f',os.path.getsize(sal)//1024,'KB','mayor cambio %.1f en %d; mediana %.1f'%(D.max(),D.argmax(),np.median(D)))
