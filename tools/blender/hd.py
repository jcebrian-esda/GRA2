"""alta resolucion: fotogramas clave en Cycles y geometria exacta para calcular los intermedios.
   hd.py <clip> g            geometria, camaras y lista de claves
   hd.py <clip> k [desde]    render de las claves"""
import sys,os,time,math,json
A=sys.argv[1:];sys.argv=[sys.argv[0],'n','x']
import numpy as np
DES0=7.0   # segundo del despertar desde el que se ve nitido
W,H=2368,1080;K=(W/H)/(16/9);HD='/home/claude/m/hd/'
def ancha(c):
    """el mismo encuadre 16:9 en el centro, con mas sala a los lados"""
    c.data.lens/=K;c.data.shift_x/=K
def camara(c):
    import bpy
    bpy.context.view_layer.update();m=np.array(c.matrix_world.inverted());f=c.data.lens/36*W   # ajuste horizontal
    return np.r_[m[:3].ravel(),f,W/2-c.data.shift_x*W,H/2+c.data.shift_y*W].astype(np.float64)
def malla(base,vidrio=False):
    """triangulos en mundo, con el numero de objeto movil (0 = fijo)"""
    import bpy
    dg=bpy.context.evaluated_depsgraph_get();V=[];I=[];n=0
    for o in bpy.data.objects:
        if o.type!='MESH' or o.hide_render or not o.visible_camera:continue
        if es_vidrio(o)!=vidrio:continue
        e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles();k=len(me.loop_triangles)
        if k:
            v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);t=np.empty(k*3,np.int32);me.loop_triangles.foreach_get('vertices',t)
            M=np.array(e.matrix_world);v=v@M[:3,:3].T+M[:3,3];V.append(v[t]);I.append(np.full(k,base.get(o.name,0),np.int32))
        e.to_mesh_clear()
    if not V:return np.zeros((3,3),np.float32),np.zeros(1,np.int32)
    return np.concatenate(V).astype(np.float32),np.concatenate(I)
def es_vidrio(o):return bool(o.data.materials) and all(m and m.name.startswith('cristal') for m in o.data.materials)
def calidad(n=8,b=3):
    import bpy
    s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=W,H;s.render.resolution_percentage=100;s.render.use_persistent_data=True;y=s.cycles
    y.samples=n;y.max_bounces=b;y.diffuse_bounces=min(b,2);y.glossy_bounces=min(b,2);y.transparent_max_bounces=6;y.caustics_reflective=False;y.caustics_refractive=False
    y.use_denoising=True;y.denoising_prefilter='ACCURATE';y.denoising_input_passes='RGB_ALBEDO_NORMAL';y.adaptive_threshold=.03;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=15
def graba(nombre,poner,c,dur,fps=60,cadena=None):
    """geometria fija + matrices de camara y de lo que se mueve, a 60 por segundo"""
    import bpy
    n=int(round(dur*fps))+1;ob=[o for o in bpy.data.objects if o.type=='MESH' and not o.hide_render]
    ts=np.arange(n)/fps;Cs=[];W0=None;Ws=[]
    for t in ts:
        poner(float(t));ancha(c);Cs.append(camara(c));Ws.append(np.array([np.array(o.matrix_world)[:3].ravel() for o in ob],np.float64));c.data.lens*=K;c.data.shift_x*=K
    Ws=np.array(Ws);mv=np.abs(Ws-Ws[:1]).max((0,2))>1e-5;grupos={};base={};Os=[np.tile(np.eye(4)[:3].ravel(),(n,1))]
    poner(0.);bpy.context.view_layer.update()
    for i in np.nonzero(mv)[0]:
        m0=np.eye(4);m0[:3]=Ws[0,i].reshape(3,4);inv=np.linalg.inv(m0);seq=[]
        for k in range(n):a=np.eye(4);a[:3]=Ws[k,i].reshape(3,4);seq.append((a@inv)[:3].ravel())
        seq=np.array(seq);kk=seq.round(4).tobytes()
        if kk not in grupos:grupos[kk]=len(Os);Os.append(seq)
        base[ob[i].name]=grupos[kk]
    V,I=malla(base);VG,IG=malla(base,True);np.savez(HD+nombre+'.npz',V=V,I=I,VG=VG,IG=IG,C=np.array(Cs),O=np.array(Os).transpose(1,0,2),fps=fps);print('GEO',nombre,len(I),"tri",len(Os)-1,'moviles',n,'fotogramas',flush=True)
def esquinas1(dy):
    from nave import caja,mat
    for x in(-1,1):caja('esquina',(x*5.90,dy+1.97,1.5),(1.0,.5,3.0),mat('gris',(.12,.14,.17),.35,.8),.05);caja('cierre',(x*6.75,dy-3,1.6),(.5,11.5,3.4),mat('gris',(.12,.14,.17),.35,.8),0)
T_IDA,T_VUE=34/24,71/60;OBJ={'1':['mapas','terminal','registro'],'2':['taza','maqueta','arcon','ventana2','diario2'],'3':['muestras','banco','diario3'],'4':['capsulas4','pertenencias','taquilla','registro_turnos']}
def abre_sala(n):
    """sala suelta: devuelve pon(objeto,u) y la camara"""
    a=sys.argv;sys.argv=['r','n'];import bpy
    if n=='1':
        import acerca as X;G,c=X.montar();esquinas1(0);f=lambda q,u:X.pon(c,q,u)
    else:
        import cercas2 as X;c=X.sala(n);f=lambda q,u:X.pon(c,X.FI[n][q],u)
    sys.argv=a;return f,c
def graba_sala(n):
    f,c=abre_sala(n);from cercas import S5;a,b=round(T_IDA*60),round(T_VUE*60)
    for q in OBJ[n]:
        us=[S5(i/a) for i in range(a+1)]+[S5(1-i/b) for i in range(b+1)];graba('i'+q,lambda t:f(q,us[min(len(us)-1,int(round(t*60)))]),c,(len(us)-1)/60)
def abre_des():
    a=sys.argv;sys.argv=['d','n'];import desp as X;c,L,B=X.prepara(W,H,4);esquinas1(0);sys.argv=a;return (lambda t:X.poner(DES0+t,c,L,B)),c,2.42
def abre(q):
    """monta la escena de un clip y devuelve poner(t), camara, duracion"""
    if q in('12','23','34'):
        a=sys.argv;sys.argv=['r',q,'n'];import recorre as R,bpy;p,fin=R.montar(q);sys.argv=a;q=='12' and esquinas1(-16);return p,bpy.context.scene.camera,fin
class Rep:
    def __init__(s,nombre):
        import ctypes as ct;s.ct=ct;s.L=ct.CDLL('/home/claude/m/rep.so');s.L.warp.restype=ct.c_long;z=np.load(HD+nombre+'.npz');s.V,s.I,s.C,s.O,s.fps=[np.ascontiguousarray(z[k]) for k in('V','I','C','O')]+[int(z['fps'])];s.VG,s.IG=np.ascontiguousarray(z['VG']),np.ascontiguousarray(z['IG']);s.no=s.O.shape[1];s.z={}
    def p(s,a):return a.ctypes.data_as(s.ct.c_void_p)
    def vid(s,i):
        """cristal delante de todo lo demas: raster propio"""
        V,I=s.V,s.I;s.V,s.I=s.VG,s.IG;q,d=s.ras(i);s.V,s.I=V,I;Q,_=s.clave(i) if i in s.z else s.ras(i);k=q<=Q;q[k]=0;d[k]=-1;return q,d
    def ras(s,i):
        Q=np.empty((2*H,2*W),np.float32);D=np.empty((2*H,2*W),np.int16);C=np.ascontiguousarray(s.C[i]);O=np.ascontiguousarray(s.O[i]);s.L.raster(s.p(s.V),s.p(s.I),len(s.I),s.p(C),s.p(O),W,H,2,s.p(Q),s.p(D));return Q,D
    def clave(s,i):
        if i not in s.z:
            if len(s.z)>9:s.z.pop(next(iter(s.z)))
            s.z[i]=s.ras(i)
        return s.z[i]
    def saca(s,i,ks,ws,ims,huecos=False):
        ct=s.ct;Q,D=s.clave(i) if i in s.z else s.ras(i);n=len(ks);Z=[s.clave(k) for k in ks];A=lambda l:(ct.c_void_p*n)(*[x.ctypes.data if x is not None else None for x in l])
        C=np.ascontiguousarray(s.C[i]);O=np.ascontiguousarray(s.O[i]);CK=np.ascontiguousarray(s.C[ks]);OK=np.ascontiguousarray(s.O[ks]);w=np.array(ws,np.float32);o=np.empty((H,W,3),np.uint8);m=np.empty((H,W),np.uint8) if huecos else None
        h=s.L.warp(W,H,s.p(C),s.p(O),s.p(Q),s.p(D),s.no,n,A(ims),A([z[0] for z in Z]),A([z[1] for z in Z]),s.p(CK),s.p(OK),s.p(w),s.p(o),s.p(m) if huecos else None);return o,h,m

# --- relleno: los fotogramas de baja resolucion ya hechos, solo para tapar huecos ---
NUC=(W-1920)//2
def relleno(nombre,i,fps=60):
    """(archivo, indice de fotograma a 60) del fotograma antiguo mas cercano"""
    if nombre[0]=='i':
        q=nombre[1:];n=round(T_IDA*60)
        if i>n:                                   # la vuelta: mismo camino al reves
            u=1-(i-n-1)/round(T_VUE*60)
        else:u=i/n
        d='ac/' if q in OBJ['1'] else 'ac2/';k=min(30,max(4,round(u*34)));f=f'{d}{q}_{k:02d}.jpg'
        if not os.path.exists(f):return None
        return f,round(k/34*n)
    if nombre=='des':
        k=min(225,max(168,round((DES0+i/fps)*24)))
        for j in(0,-1,1):
            f=f'dp/{k+j:04d}.jpg'
            if os.path.exists(f) and k+j>=168:return f,round(((k+j)/24-DES0)*fps)
        return None
    k=round(i/fps*24);d=f'rr{nombre}/'
    for j in(0,-1,1,-2,2):
        f=f'{d}{k+j:04d}.jpg'
        if k+j>=0 and os.path.exists(f):return f,min(round((k+j)/24*fps),10**9)
    return None
def nucleo(z):
    q=z[0].copy();q[:,:2*NUC]=1e9;q[:,2*(NUC+1920):]=1e9;return q,z[1]
class RepR(Rep):
    def __init__(s,n):super().__init__(n);s.n=n;s.zr={}
    def rell(s,i):
        f=relleno(s.n,i)
        if not f or f[1]>=len(s.C):return None
        if f[1] not in s.zr:
            if len(s.zr)>5:s.zr.pop(next(iter(s.zr)))
            s.zr[f[1]]=nucleo(s.ras(f[1]))
        return f
    def sacaR(s,i,ks,ws,ims,imr=None,huecos=False):
        """como saca, con el relleno detras de todo"""
        f=s.rell(i)
        if f is None:return s.saca(i,ks,ws,ims,huecos)
        ct=s.ct;Q,D=s.clave(i) if i in s.z else s.ras(i);n=len(ks)+1;Z=[s.clave(k) for k in ks]+[s.zr[f[1]]];A=lambda l:(ct.c_void_p*n)(*[x.ctypes.data if x is not None else None for x in l])
        kk=list(ks)+[f[1]];C=np.ascontiguousarray(s.C[i]);O=np.ascontiguousarray(s.O[i]);CK=np.ascontiguousarray(s.C[kk]);OK=np.ascontiguousarray(s.O[kk]);w=np.array(list(ws)+[1e-4],np.float32);o=np.empty((H,W,3),np.uint8);m=np.empty((H,W),np.uint8) if huecos else None
        h=s.L.warp(W,H,s.p(C),s.p(O),s.p(Q),s.p(D),s.no,n,A(list(ims)+[imr]),A([z[0] for z in Z]),A([z[1] for z in Z]),s.p(CK),s.p(OK),s.p(w),s.p(o),s.p(m) if huecos else None);return o,h,m
def elige(nombre,n=None,maxh=.3,paso=.95,giro=14.,fijas=()):
    """claves necesarias: parte los tramos hasta que casi todo pixel se vea desde alguna"""
    import cv2
    r=RepR(nombre);n=n or len(r.C);C=r.C;R_=C[:,:12].reshape(-1,3,4);pos=np.array([-m[:,:3].T@m[:,3] for m in R_]);dirs=np.array([-m[2,:3] for m in R_]);mv=np.abs(r.O-r.O[:1]).max((1,2))>1e-6
    dz=np.abs(np.diff(r.O,axis=0)).max((1,2))
    ks=sorted({0,n-1,*fijas});ok=set()
    while True:
        nuevo=False
        for a,b in zip(ks[:-1],ks[1:]):
            if (a,b) in ok or b-a<8:continue
            m=(a+b)//2;d=np.linalg.norm(np.diff(pos[a:b+1],axis=0),axis=1).sum();g=np.degrees(np.arccos(np.clip((dirs[a:b]*dirs[a+1:b+1]).sum(1),-1,1))).sum();mal=d>paso or g>giro or dz[a:b].sum()>1.6;motivo='mov'
            if not mal:
                for f in((a+m)//2,m,(m+b)//2):
                    c=[k for k in ks if abs(k-f)<=max(60,b-a)];c=sorted(c,key=lambda k:abs(k-f))[:6];_,h,mk=r.sacaR(f,c,[1.]*len(c),[None]*len(c),huecos=True);D=r.ras(f)[1];e=(mk==255)&(D[::2,::2]>=0);e=cv2.erode(e.astype(np.uint8),np.ones((3,3),np.uint8)).mean()*100
                    if e>maxh:mal=True;motivo='hueco %.2f'%e;break
            if mal:ks=sorted(ks+[m]);nuevo=True;break
            ok.add((a,b))
        if not nuevo:break
    return ks
