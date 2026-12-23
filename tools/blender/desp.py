from sala1 import *
import time
FPS=24;N=240      # 10 s
S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
# tiempos: cierre suelta 4.0, tapa 4.4-6.9, avance 6.2-9.3
T0,T1,A0,A1=4.4,7.0,6.1,9.3
E0=Vector((0,-6.30,1.52));INC=math.radians(17)       # reclinado
F0=Vector((0,-5.7,1.72));PF=-math.atan2(.50,5.7)     # plano fijo de la sala 1
BIS=Matrix.Translation(E0)@Matrix.Rotation(INC,4,'X')  # y local = mirada, z local = arriba
def capsula():
    ac=mat('acolchado',(.62,.55,.44),.8);bl=mat('blanco',(.75,.78,.82),.4,.1);ng=mat('negro3',(.012,.013,.016),.4);O=[];D=.60;W,Z0,Z1=.86,-1.15,.62;H=Z1-Z0;zc=(Z0+Z1)/2
    def K(n,c,dm,m,b=.02):o=caja(n,(0,0,0),dm,m,b);o.matrix_world=BIS@Matrix.Translation(Vector(c));O.append(o);return o
    # paredes acolchadas por gajos y marco
    for s in(-1,1):
        for k in range(8):K('gajo',(s*(W/2+.045),D-.05-k*.095,zc),(.09,.088,H),ac,.03)
        K('marco',(s*(W/2+.03),D+.02,zc),(.10,.07,H+.12),bl,.02);K('goma',(s*(W/2-.012),D+.0,zc),(.022,.05,H),ng,.006)
    for k in range(8):K('gajo',(0,D-.05-k*.095,Z1+.045),(W,.088,.09),ac,.03)
    K('marco',(0,D+.02,Z1+.04),(W+.16,.07,.10),bl,.02);K('goma',(0,D,Z1-.012),(W,.05,.022),ng,.006);K('marco',(0,D+.02,Z0-.04),(W+.16,.07,.10),bl,.02)
    K('luzc',(0,D-.10,Z1-.006),(.34,.03,.012),emis('ambarc',(1.,.55,.18),3.0),.003)
    # tapa: marco y cristal empañado, con bisagra arriba
    L=[]
    def Q(c,dm,m,b=.012):o=caja('tapa',(0,0,0),dm,m,b);L.append((o,Matrix.Translation(Vector(c))))
    w,h=W-.05,H-.05;b=.055
    for s in(-1,1):Q((s*(w/2-b/2),0,-h/2),(b,.045,h),bl)
    Q((0,0,-b/2),(w,.045,b),bl);Q((0,0,-h+b/2),(w,.045,b),bl)
    m=bpy.data.materials.new('vaho');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();A=nt.nodes.new;out=A('ShaderNodeOutputMaterial');mx=A('ShaderNodeMixShader');tr=A('ShaderNodeBsdfTransparent');ad=A('ShaderNodeAddShader');tl=A('ShaderNodeBsdfTranslucent');em=A('ShaderNodeEmission');tx=A('ShaderNodeTexImage');tx.image=bpy.data.images.load(M+'vaho.png');tx.image.colorspace_settings.name='Non-Color'
    tl.inputs[0].default_value=(.80,.90,1.,1);em.inputs[0].default_value=(.42,.60,.74,1);em.inputs[1].default_value=.10
    k=nt.links.new;k(tl.outputs[0],ad.inputs[0]);k(em.outputs[0],ad.inputs[1]);k(tx.outputs[0],mx.inputs[0]);k(tr.outputs[0],mx.inputs[1]);k(ad.outputs[0],mx.inputs[2]);k(mx.outputs[0],out.inputs[0])
    me=bpy.data.meshes.new('vaho');x,z0,z1=w/2-b,-h+b,-b;me.from_pydata([(-x,0,z0),(x,0,z0),(x,0,z1),(-x,0,z1)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',u) for i,u in enumerate(((0,0),(1,0),(1,1),(0,1)))];me.materials.append(m);o=bpy.data.objects.new('vaho',me);bpy.context.collection.objects.link(o);L.append((o,Matrix.Identity(4)))
    l=bpy.data.lights.new('int','AREA');l.energy=1.6;l.size=.3;l.color=(1.,.72,.44);o=bpy.data.objects.new('int',l);bpy.context.collection.objects.link(o);o.matrix_world=BIS@Matrix.Translation((0,D-.18,Z1-.03));o.visible_camera=False
    return L,BIS@Matrix.Translation((0,D-.01,Z1-.025))
def vaho():
    import cv2
    r=np.random.default_rng(6);W_,H_=700,1500;a=np.zeros((H_,W_),np.float32)
    for s,k in((90,.55),(35,.28),(12,.12),(4,.05)):
        n=cv2.GaussianBlur(r.standard_normal((H_,W_)).astype(np.float32),(0,0),s);a+=k*n/n.std()
    a=.875+.055*a;y,x=np.mgrid[0:H_,0:W_];d=np.minimum(np.minimum(x,W_-x)/60.,np.minimum(y,H_-y)/60.).clip(0,1);a=a*(.88+.12*d)+.12*(1-d)
    # gotas y dos regueros por donde se ve algo mas claro
    for _ in range(520):
        X,Y,q=r.uniform(0,W_),r.uniform(0,H_),r.uniform(1.5,4.5);cv2.circle(a,(int(X),int(Y)),int(q),float(r.uniform(.62,.80)),-1,cv2.LINE_AA)
    cv2.imwrite(M+'vaho.png',(cv2.GaussianBlur(a,(0,0),2.2).clip(.3,.985)*255).astype(np.uint8))
def poner(t,c,L,B):
    a=math.radians(-104)*(.03*S(4.0,4.25,t)+.97*S(T0,T1,t))
    for o,m in L:o.matrix_world=B@Matrix.Rotation(-a,4,'X')@m
    u=S(A0,A1,t);c.location=E0.lerp(F0,u);p=INC*(1-S(A0-.5,A1-.2,t))+PF*S(A0-.5,A1-.2,t);c.rotation_euler=(math.pi/2+p,0,0)
def prepara(w,h,sm_):
    if not os.path.exists(M+'vaho.png'):vaho()
    G,c=montar();L,B=capsula();s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=w,h;s.render.use_persistent_data=True;s.cycles.samples=sm_
    s.cycles.max_bounces=3;s.cycles.diffuse_bounces=1;s.cycles.glossy_bounces=1;s.cycles.transparent_max_bounces=8;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False;s.cycles.denoising_prefilter='FAST';s.cycles.adaptive_threshold=.05;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
    return c,L,B
if __name__=='__main__':
    if sys.argv[1]=='x':
        import cv2;c,L,B=prepara(640,360,7);R=[]
        for t in(2.,4.3,5.0,5.7,6.6,7.4,8.2,10.):t0=time.time();poner(t,c,L,B);render(M+'x.jpg');R.append(cv2.imread(M+'x.jpg'));print('T',t,round(time.time()-t0,1),flush=True)
        cv2.imwrite(M+'v.jpg',np.vstack([np.hstack(R[i:i+2]) for i in range(0,8,2)]))
    else:
        c,L,B=prepara(800,450,8);os.makedirs(M+'dp',exist_ok=True)
        for i in range(N):
            f=f'{M}dp/{i:04d}.jpg';t=i/FPS
            if os.path.exists(f) or t>A1+.06 or (t<3.95 and i!=30):continue
            poner(t,c,L,B);render(f+'.t.jpg');os.rename(f+'.t.jpg',f)
        print('FIN',flush=True)
