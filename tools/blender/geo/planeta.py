# Planeta inventado: ruido fractal sobre la esfera. Sin ningun dato de la Tierra.
import numpy as np,math,cv2,sys
from scipy.ndimage import map_coordinates,gaussian_filter
SEED=int(sys.argv[1]) if len(sys.argv)>1 else 11
def ruido(W,H,base,octs,seed,g=.53):
    r=np.random.default_rng(seed);lo=(np.arange(W)+.5)/W*2*np.pi-np.pi;la=np.pi/2-(np.arange(H)+.5)/H*np.pi;lo,la=np.meshgrid(lo,la)
    P=np.stack([np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.sin(la)]);z=np.zeros((H,W));a=1;f=base
    for o in range(octs):
        n=int(2*f)+6;G=r.standard_normal((n,n,n));z+=a*map_coordinates(G,(P+1)*f+2.2+.31*o,order=3,mode='wrap');a*=g;f*=2
    return z
W,H=2048,1024
def alturas():
    z=ruido(W,H,1.15,7,SEED);d=ruido(W,H,2.2,4,SEED+50);z=z+.35*d;la=np.linspace(90,-90,H)[:,None];z=z-np.quantile(z,.60)-.55*np.clip((np.abs(la)-66)/24,0,1);return z/np.abs(z).max(),la
z,la=alturas();tierra=z>0;hielo=np.abs(la)+6*ruido(W,H,5,4,SEED+9)>78
def rampa(v,xs,cs):return np.stack([np.interp(v,xs,[c[k] for c in cs]) for k in range(3)],-1)
def costa(m,g):e=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8));return cv2.dilate(e,np.ones((g,g),np.uint8))>0 if g>1 else e>0
gy,gx=np.gradient(gaussian_filter(z,1.2,mode=('nearest','wrap')));som=np.clip(1+(-gx-gy)*38,.62,1.35)[...,None]
def globo(mar,tie,hi,linea,reticula):
    c=np.where(tierra[...,None],rampa(z,np.linspace(0,.8,len(tie)),tie)*som,rampa(-z,np.linspace(0,.7,len(mar)),mar))
    c=np.where(hielo[...,None],np.array(hi)*np.clip(som,.85,1.1),c);c[costa(tierra,2)]=linea
    for k in range(12):c[:,int(k*W/12)%W]=c[:,int(k*W/12)%W]*.55+np.array(reticula)*.45
    for k in range(1,6):c[int(k*H/6)]=c[int(k*H/6)]*.55+np.array(reticula)*.45
    return np.clip(c,0,255).astype(np.uint8)
def guardar(n,i):cv2.imwrite(n,cv2.cvtColor(i,cv2.COLOR_RGB2BGR))
guardar('globo_a.png',globo([(58,120,128),(30,72,92),(16,40,62)],[(196,120,70),(168,84,52),(120,58,48),(206,170,140)],(228,222,214),(70,34,28),(190,200,200)))
guardar('globo_b.png',globo([(206,184,140),(190,164,118)],[(150,98,58),(124,76,44),(98,60,36)],(222,208,176),(78,48,28),(146,116,78)))
def hoja(w,h,pad,mar,tie,linea,ret,marco,niveles,oct_=None):
    Z=cv2.resize(z.astype(np.float32),(w-2*pad,h-2*pad),interpolation=cv2.INTER_AREA);m=Z>0;I=np.full((h,w,3),mar,np.uint8);S=I[pad:h-pad,pad:w-pad];S[m]=tie
    for q in niveles:S[costa(Z>q,1)&m]=(np.array(tie)*.55+np.array(linea)*.45).astype(np.uint8)
    S[costa(m,3)]=linea;hh,ww=Z.shape
    for k in range(13):cv2.line(S,(min(ww-1,k*ww//12),0),(min(ww-1,k*ww//12),hh),ret,1)
    for k in range(7):cv2.line(S,(0,min(hh-1,k*hh//6)),(ww,min(hh-1,k*hh//6)),ret,1)
    if oct_:
        f=lambda x:(int(pad+(x+180)/360*ww),int(pad+(90-46*math.sin(math.radians(x+70)))/180*hh));cv2.polylines(I,[np.array([f(x) for x in range(-180,181,2)])],False,oct_,6,cv2.LINE_AA)
        for x in(-130,-35,60,140):cv2.circle(I,f(x),13,oct_,-1,cv2.LINE_AA)
    cv2.rectangle(I,(pad//2,pad//2),(w-pad//2,h-pad//2),marco,5);return I
guardar('mapa_pantalla.png',hoja(1600,860,34,(6,26,40),(34,112,132),(120,232,248),(18,58,76),(110,228,245),(.1,.2,.32,.46),(255,184,92)))
guardar('mapa_papel.png',hoja(1400,800,40,(222,206,170),(182,146,100),(96,64,38),(204,186,148),(120,90,56),(.12,.26,.42)))
print('tierra',round(tierra.mean(),2))
