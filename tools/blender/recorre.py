"""recorridos entre salas con la nave en cruz.  recorre.py 23|34|12 x|b|r   (x: fotos sueltas, b: borrador, r: definitivo)"""
import sys,time
Q,MODO=sys.argv[1],sys.argv[2];ARG=sys.argv[3:];sys.argv=[sys.argv[0],'n']
from nave import *
SU=T_(0,0,.004)
FPS=24;T_AB,T_AF,T_M,V,AC=.5,2.5,2.35,2.35,1.3
S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
P=lambda T,y,x=0:np.array((T@Vector((x,y,0)))[:2])
def recta(a,b):return [a+(b-a)*i/200 for i in range(201)]
def bez(a,b,c,d):return [(1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d for t in np.linspace(0,1,601)]
class Camino:
    def __init__(s,tr):
        p=[tr[0][0]]
        for q in tr:p+=list(q[1:])
        s.p=np.array(p);d=np.linalg.norm(np.diff(s.p,axis=0),axis=1);k=np.r_[True,d>1e-6];s.p=s.p[k];s.s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(s.p,axis=0),axis=1))];s.L=s.s[-1]
        s.Tt=s.L/V+AC;v=lambda t:V*S(0,AC,t)*(1-S(s.Tt-AC,s.Tt,t));dt=1/480;q=[0.]
        for i in range(int((s.Tt+1)*480)):q.append(q[-1]+v(i*dt)*dt)
        s.q=np.array(q)*s.L/q[-1]
    def ritmo(s,f,a=2.3):
        """vuelve a calcular el paso con un freno por tramos: f(x) es la fraccion de velocidad en el metro x"""
        dt=1/480;q=[0.];x=0.;t=0.
        while x<s.L-.002 and t<40:
            x=min(s.L,x+max(.012,V*S(0,AC,t)*f(x)*min(1.,math.sqrt(max(0,s.L-x)/a)))*dt);q.append(x);t+=dt
        s.Tt=t;k=96;q=np.array(q+[s.L]*480);q=np.convolve(np.pad(q,(k,k),'edge'),np.hanning(2*k+1)/np.hanning(2*k+1).sum(),'valid');s.q=np.maximum.accumulate(q)
    def en(s,x):return np.array([np.interp(x,s.s,s.p[:,0]),np.interp(x,s.s,s.p[:,1])])
    def av(s,t):return float(np.interp(max(0,t-T_M)*480,np.arange(len(s.q)),s.q))
    def cuando(s,x):return T_M+float(np.searchsorted(s.q,x))/480
    def en_s(s,pt):return float(s.s[np.argmin(np.linalg.norm(s.p-pt,axis=1))])
    def rumbo(s,x,mira=1.5):
        """hacia donde va: media de la direccion un paso por delante"""
        a=s.en(max(0,min(x-.15,s.L-.3)));b=s.en(min(s.L,max(x+mira,.3)));d=b-a;return math.degrees(math.atan2(-d[0],d[1]))
def sube(H,z):
    for o,l in H:o.location=l+Vector((0,0,z))
def fija(h):return [(o,o.location.copy()) for o in h]
def mirar(c,xy,g,u):
    a=math.radians(g);c.location=(xy[0],xy[1],1.72);ob=Vector((xy[0]-5.7*math.sin(a),xy[1]+5.7*math.cos(a),1.22+.36*u));c.rotation_euler=(ob-c.location).to_track_quat('-Z','Y').to_euler()
def montar12():
    """de la sala 1 a la 2: en linea recta, como el cruce ya aprobado"""
    import sala1;cache.clear();G,c=sala1.montar();bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o!=c:o.matrix_world=T_(0,-16)@o.matrix_world
    h1=[o for o in bpy.data.objects if o.name.startswith(('Platforms/Door_DarkMetal','luzhoja'))];cristal_();sala2b();colocar(T_(0,-16),corredor);h1=fija(h1)
    C=Camino([recta(np.array((0,-21.7)),np.array((0,-5.7)))]);fin=T_M+C.Tt
    def poner(t):
        x=C.av(t);u=S(0,3.5,x)*(1-S(C.L-4,C.L,x));mirar(c,C.en(x),0,u);sube(h1,3.02*S(T_AB,T_AF,t))
    return poner,fin+.6
def montar(q):
    if q=='12':return montar12()
    limpio(.52);c=cam_sala(0)
    if q=='23':
        G,hl,hr=sala2b();colocar(SU@DL,corredor);(r3,_)=colocar(T3,lab);G3,h3=r3;colocar(T3,fondo_lab)
        C=Camino([bez(np.array((0,-5.7)),np.array((-1.55,-2.9)),P(DL,-.1),P(DL,2.4)),recta(P(DL,2.4),P(T3,-5.7))]);hl,h3=fija(hl),fija(h3)
        en_y=lambda y:C.en_s(P(T3,y));sd=C.en_s(P(DL,3.0))
        # al pasar entre los objetos se va despacio, para verlos por detras
        a0,a1,b0,b1=en_y(4.2),en_y(2.7),en_y(-.2),en_y(-1.7);C.ritmo(lambda x:1-.70*S(a0,a1,x)*(1-S(b0,b1,x)))
        fin=T_M+C.Tt;t1=C.cuando(en_y(2.9))
        K=[(t1-1.2,0),(t1+.35,-30),(t1+.95,-31),(t1+2.95,60),(t1+3.7,76),(fin+.1,180),(fin+2,180)]
        from scipy.interpolate import PchipInterpolator as PI
        tt=np.arange(0,fin+2,1/240);yy=PI([0]+[k[0] for k in K],[0]+[k[1] for k in K])(tt);k_=60;h_=np.hanning(2*k_+1);yy=np.convolve(np.pad(yy,(k_,k_),'edge'),h_/h_.sum(),'valid')
        gira=lambda t:float(np.interp(t,tt,yy));t_c=fin-2.3
        print('GIRO max',round(float(np.abs(np.diff(yy)).max()*240),1),'gr/s','t1',round(t1,2),'fin',round(fin,2),'cierra',round(t_c,2),flush=True)
        def poner(t):
            x=C.av(t);r=C.rumbo(x,max(1.5,sd-x));g=r*S(T_AB,T_M+.7,t)+gira(t);u=S(0,3.5,x)*(1-S(en_y(5),en_y(3),x))-1.9*S(en_y(3.2),en_y(2),x)*(1-S(en_y(-1.8),en_y(-4.6),x));mirar(c,C.en(x),g,u);sube(hl,3.02*S(T_AB,T_AF,t));sube(h3,3.02*(1-S(t_c,t_c+1.8,t)))
        return poner,fin+.9
    if q=='34':
        G,hl,hr=sala2b(apagada=False);colocar(SU@DL,corredor);colocar(SU@DR,corredor);fondo_hub();(r3,_)=colocar(T3,lab);(r4,_)=colocar(T4,camarote);G3,h3=r3;hl,hr,h3=fija(hl),fija(hr),fija(h3)
        C=Camino([recta(P(T3,-5.7),P(DL,1.2)),bez(P(DL,1.2),P(DL,-1.4),P(DR,-1.4),P(DR,1.2)),recta(P(DR,1.2),P(DR,10.3))]);l0,l1,l2,l3=[C.en_s(P(*q)) for q in((DL,2.2),(DL,.6),(DR,-.6),(DR,1.4))]
        # la sala 2 se cruza despacio y mirando a los objetos, que ahora se ven por detras
        C.ritmo(lambda x:1-.52*S(l0,l1,x)*(1-S(l2,l3,x)));ta=C.cuando(C.en_s(P(DL,3.3)));fin=T_M+C.Tt;sube(hl,3.02)
        K=[(ta,0),(ta+1.3,-22),(ta+2.6,-52),(ta+3.7,-56),(ta+5.6,0),(fin+2,0)]
        from scipy.interpolate import PchipInterpolator as PI
        tt=np.arange(0,fin+2,1/240);yy=PI([0]+[k[0] for k in K],[0]+[k[1] for k in K])(tt);h_=np.hanning(121);yy=np.convolve(np.pad(yy,(60,60),'edge'),h_/h_.sum(),'valid');gira=lambda t:float(np.interp(t,tt,yy));t_o=ta+3.6
        print('ta',round(ta,2),'abre',round(t_o,2),'fin',round(fin,2),flush=True)
        sd=C.en_s(P(DR,3.0));s1,s2=C.en_s(P(DL,4.5)),C.en_s(P(DL,-.5))
        def poner(t):
            x=C.av(t);u=S(0,3.5,x)*(1-S(C.L-4,C.L,x))+gira(t)/56*2.4;mirar(c,C.en(x),C.rumbo(x,1.5+S(s1,s2,x)*(max(1.5,sd-x)-1.5))+gira(t),u);sube(h3,3.02*S(T_AB,T_AF,t));sube(hr,3.02*S(t_o,t_o+2,t))
        return poner,fin+.6
def calidad(res,n):
    s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=res;s.render.use_persistent_data=True;y=s.cycles;y.samples=n;y.max_bounces=2;y.diffuse_bounces=1;y.glossy_bounces=1;y.transparent_max_bounces=6;y.caustics_reflective=False;y.caustics_refractive=False;y.denoising_prefilter='FAST';y.adaptive_threshold=.05;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('HILOS','2'));s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
if __name__=='__main__':
    poner,D=montar(Q);n=int(math.ceil(D*FPS));print('DUR',round(D,2),n,flush=True)
    if MODO=='x':
        import cv2;calidad((480,270),7);T=[float(a) for a in ARG] or [D*k/8 for k in range(9)];R=[]
        for t in T:t0=time.time();poner(t);render(M+'x5.jpg');R.append(cv2.imread(M+'x5.jpg'));print('T',round(t,2),round(time.time()-t0,1),flush=True)
        while len(R)%3:R.append(R[-1]*0)
        cv2.imwrite(M+f'rx{Q}.jpg',np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]))
    else:
        b=MODO=='b';calidad((400,226) if b else (800,450),5 if b else 7);F=M+('rb' if b else 'rr')+Q+'/';os.makedirs(F,exist_ok=True)
        R_i=list(range(0,n,2 if b else 1));R_i=[i for i in R_i if b or i/FPS>=T_M-.05 or i%2==0]
        for i in (R_i[::-1] if os.environ.get('SENTIDO')=='r' else R_i):
            f=f'{F}{i:04d}.jpg'
            if os.path.exists(f):continue
            poner(i/FPS);tt_=f+'.%d.t.jpg'%os.getpid();render(tt_);os.rename(tt_,f)
        print('FIN',n,flush=True)
