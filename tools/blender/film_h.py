from film import *
import film,pers,time
# --- humano con receta fija: caras elegidas una vez, posiciones variables -> permite la transformacion
class Molde:
    def __init__(s):
        s.partes=[];s.obj=[];c=C('neutro');s.c=c;s.V0=c.V
        A=dict(np.load(M+'m_neutro.npz'));Z=dict(np.load(M+'m_alienA.npz'));s.A=A;s.Z=Z
        # traje subdividido del alien con la misma topologia
        def sub(V):
            me=bpy.data.meshes.new('t');u,inv=np.unique(A['tights'],return_inverse=True);me.from_pydata(V[u].tolist(),[],[list(dict.fromkeys(f)) for f in inv.reshape(-1,4).tolist()]);o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o)
            x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=2;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;P=np.array([v.co[:] for v in e.vertices]);bpy.data.objects.remove(o);return P
        s.V1=np.r_[Z['V'],sub(Z['V'])];assert s.V1.shape==s.V0.shape,(s.V1.shape,s.V0.shape)
        s.F={'body':c.D['body'],'tights':c.D['tights']};s.J=c.J
    def normales(s,V,g):
        F=s.F[g];N=np.zeros_like(V);n_=np.cross(V[F[:,2]]-V[F[:,0]],V[F[:,3]]-V[F[:,1]])
        for k in range(4):np.add.at(N,F[:,k],n_)
        return N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    def receta(s):
        """repite humano() anotando que caras usa cada placa"""
        R=[];c=s.c;ant=pers.C;malla0=pers.malla
        class K(C):
            def __init__(k,n):k.__dict__.update(c.__dict__)
            def placa(k,n,g,F,off,mt,gros=.012,bev=.004,sub=1):R.append(('placa',n,g,F,off,mt.name,gros))
        def ml(n,V,F,m,smooth=True,sub=0):
            R.append(('malla',n,np.asarray(F),m.name,sub,None if V is c.V else V-c.V));return malla0(n,V,F,m,smooth,sub)
        pers.C=K;pers.malla=ml;pers.humano('neutro',**PEL['neutro']);pers.C=ant;pers.malla=malla0;s.R=R
        for o in list(bpy.data.objects):
            if o.type=='MESH' and o.name.split('.')[0] in('traje','manos','cabeza','pelo','Sphere'):bpy.data.objects.remove(o)
    def poner(s,e):
        for o in s.obj:
            m=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(m)
        antes=set(bpy.data.objects);V=s.V0*(1-e)+s.V1*e;k=max(0.,1-e*1.6)
        N={g:s.normales(V,g) for g in s.F};B=C.__new__(C);B.V=V;B.N=N;B.D=s.F
        for r in s.R:
            if r[0]=='malla':
                _,n,F,mt,sub,d=r
                if n=='pelo':
                    if k<=0:continue
                    amp=np.linalg.norm(d,axis=1)[:,None];o=malla(n,V+N['body']*(amp*k-.02*(1-k)),F,bpy.data.materials[mt],sub=1);x=o.modifiers.new('g','SOLIDIFY');x.thickness=.012*k;x.offset=-1
                else:malla(n,V,F,bpy.data.materials[mt],sub=sub)
            elif k>0 and r[1]!='ceja':
                _,n,g,F,off,mt,gr=r;C.placa(B,n,g,F,off*k-.03*(1-k),bpy.data.materials[mt],gr*k)
        for q in('eyeL','eyeR'):
            u=np.unique(s.A[q]);p=V[u];ce=(p.max(0)+p.min(0))/2;d=(p.max(0)-p.min(0))/2;esf(ce+[0,0,.03*e],.1,bpy.data.materials['iris'],tuple(d[[0,2,1]]*1.0))
        s.obj=[o for o in bpy.data.objects if o not in antes]
        for n,a in s.col.items():bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*(np.array(a)*(1-e)+np.array((.085,.13,.135))*e),1)
def montar_h():
    G={}
    def hacer(q):
        m=Molde();m.receta();m.col={n:tuple(bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3] for n in('traje','piel','refuerzo')};m.poner(0.);G['m']=m
    film.hacer=hacer;en=montar('neutro');return en,G['m']
E0,E1=7.8,10.8
def camA(t):
    """encuadre con aire arriba: la camara se queda quieta y el alien crece dentro del plano"""
    c=bpy.context.scene.camera;u=S(5.0,8.2,t);c.location=(0,-5.4+.80*u,1.12+.20*u);c.rotation_euler=(Vector((0,0,.98+.31*u))-c.location).to_track_quat('-Z','Y').to_euler()
if __name__=='__main__':
    modo=sys.argv[1];en,m=montar_h();s=bpy.context.scene;s.cycles.denoising_prefilter='FAST';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95;s.cycles.samples=10
    if modo=='x':
        import cv2;R=[];t0=time.time()
        for q,t in(('h',2.4),('h',9.5),('a',8.6),('a',9.0),('a',9.5),('a',10.6)):
            en(t)
            if q=='a':m.poner(S(E0,E1,t));camA(t)
            render(M+'x.jpg');R.append(cv2.imread(M+'x.jpg'));print(q,t,round(time.time()-t0,1),flush=True)
        cv2.imwrite(M+'v.jpg',np.vstack([np.hstack(R[:3]),np.hstack(R[3:])]));sys.exit()
    if modo=='scan':s.cycles.samples=6;s.cycles.use_denoising=False;s.cycles.max_bounces=1;idx=range(22,114);q='hum'
    elif modo=='rev':idx=range(114,224,2);q='hum'
    else:idx=range(114,264,2);q='ali'
    t0=time.time();k=0
    for i in idx:
        f=f'{M}fr/{q}_{i:04d}.jpg'
        if os.path.exists(f):continue
        t=i/FPS;en(t)
        if q=='ali':m.poner(S(E0,E1,t));camA(t)
        render(f+'.t.jpg');os.rename(f+'.t.jpg',f);k+=1
        if k==4:print(modo,'s/frame',round((time.time()-t0)/4,2),flush=True)
    print(modo,'fin',k,round(time.time()-t0),flush=True)
