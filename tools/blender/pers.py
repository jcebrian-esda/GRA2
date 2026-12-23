from esc import *
CAB=('neck','head','jaw','special','levator','oculi','orbic','oris','temporalis','risorius','eye','tongue')
class C:
    def __init__(s,n):
        D=dict(np.load(M+f'm_{n}.npz'));s.V=D['V'];s.who=D['who'];s.N={};n0=len(s.V)
        # mallado fino del traje: los bordes de las placas salen limpios
        me=bpy.data.meshes.new('t');u,inv=np.unique(D['tights'],return_inverse=True);me.from_pydata(s.V[u].tolist(),[],[list(dict.fromkeys(f)) for f in inv.reshape(-1,4).tolist()]);o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o)
        x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=2;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        P=np.array([v.co[:] for v in e.vertices]);Q=np.array([list(p.vertices) for p in e.polygons if len(p.vertices)==4]);bpy.data.objects.remove(o)
        from scipy.spatial import cKDTree
        near=u[cKDTree(s.V[u]).query(P)[1]];s.V=np.r_[s.V,P];s.who=np.r_[s.who,s.who[near]];D['tights']=Q+n0;s.D=D
        for g in('body','tights'):
            F=D[g];N=np.zeros_like(s.V);n_=np.cross(s.V[F[:,2]]-s.V[F[:,0]],s.V[F[:,3]]-s.V[F[:,1]])
            for k in range(4):np.add.at(N,F[:,k],n_)
            s.N[g]=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    def J(s,b,e='h'):return s.D[f'J_{b}|{e}']
    def vm(s,pref):return np.array([w.startswith(tuple(pref)) for w in s.who])
    def tramo(s,g,pref,a,b,t0,t1):
        u=b-a;t=((s.V-a)@u)/(u@u);F=s.D[g];tc=t[F].mean(1);return F[(s.vm(pref)[F].mean(1)>=.5)&(tc>=t0)&(tc<=t1)&(s.V[F][:,:,0].mean(1)*np.sign(a[0])>0)]
    def placa(s,n,g,F,off,mt,gros=.012,bev=.004,sub=1):
        if len(F)==0:print('vacia',n);return
        P=s.V+s.N[g]*off;E=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]],1);U,k=np.unique(E,axis=0,return_counts=True);U=U[(k==1)&(U[:,0]!=U[:,1])]
        for _ in range(24):   # alisa solo el borde de la placa
            A=np.zeros_like(P);n_=np.zeros(len(P));np.add.at(A,U[:,0],P[U[:,1]]);np.add.at(A,U[:,1],P[U[:,0]]);np.add.at(n_,U.ravel(),1);q=n_==2;P[q]=.5*P[q]+.5*A[q]/2
        o=malla(n,P,F,mt,sub=0);x=o.modifiers.new('sm','SMOOTH');x.factor=.5;x.iterations=3
        if gros:x=o.modifiers.new('g','SOLIDIFY');x.thickness=gros;x.offset=1;x=o.modifiers.new('b','BEVEL');x.width=.003;x.segments=2;x.limit_method='ANGLE';x.angle_limit=1.0
        if False:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
        return o
def cil(a,b,r,m,n='cil',r2=None):
    a,b=Vector(T(a)),Vector(T(b));d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=28,radius1=r,radius2=r2 or r,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler());o=bpy.context.object;o.data.materials.append(m)
    x=o.modifiers.new('b','BEVEL');x.width=min(r*.18,.006);x.segments=2;x.limit_method='ANGLE';o.data.shade_smooth() if False else None;return o
def esf(p,r,m,esc=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=22,radius=r,location=T(p));o=bpy.context.object;o.scale=esc;o.rotation_euler=rot;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def eje(p,r,l,m):p=np.array(p);return cil(p-[l/2,0,0],p+[l/2,0,0],r,m)

def humano(n='neutro',pelo='corto',piel=(.36,.22,.155),cab=(.02,.014,.01)):
    c=C(n);V=c.V;F=c.D['body'];mp=mat('piel',piel,.48,sss=.12);tr=mat('traje',(.07,.105,.17),.6);osc=mat('refuerzo',(.018,.025,.04),.42);cl=mat('claro',(.34,.38,.45),.5)
    malla('traje',V,c.D['tights'],tr)
    man=c.vm(('wrist','finger','metacarpal'));cb=c.vm(CAB)
    malla('manos',V,F[man[F].all(1)],osc,sub=1);malla('cabeza',V,F[cb[F].any(1)],mp,sub=1)
    for e in('eyeL','eyeR'):
        q=V[np.unique(c.D[e])];p=q.mean(0);rr=(q[:,0].max()-q[:,0].min())/2;esf(p,rr*.1*.99,mat('ojo',(.55,.54,.52),.12));esf(p+[0,0,rr*.80],rr*.047,mat('iris',(.030,.017,.010),.08),(1,.55,1))
        bx=np.abs(V[F].mean(1)-(p+[0,.27,0]));bf=(bx[:,0]<.25)&(bx[:,1]<.055)&(V[F].mean(1)[:,2]>p[2]);c.placa('ceja','body',F[bf],.015,mat('pelo',cab,.5),.0015)
    b='tights'
    for s in 'LR':
        k,a=c.J(f'lowerleg01.{s}'),c.J(f'foot.{s}');c.placa('bota',b,c.tramo(b,('lowerleg','foot','toe'),k,a,.52,3),.10,osc,.014)
        w,e=c.J(f'wrist.{s}'),c.J(f'lowerarm01.{s}');c.placa('puno',b,c.tramo(b,('lowerarm','wrist'),e,w,.66,1.1),.07,osc,.010)
        h=c.J(f'upperarm01.{s}');c.placa('hombro',b,c.tramo(b,('upperarm','shoulder','clavicle'),h,e,-.25,.34),.05,cl,.008)
    r=c.J('root');nk=c.J('neck01');ys=V[:,1];F2=c.D[b];tor=~c.vm(('upperarm','lowerarm','wrist','finger','metacarpal','shoulder'))
    y0=c.J('spine05')[1];m=tor&(ys>y0+.05)&(ys<y0+.75);c.placa('cinto',b,F2[m[F2].all(1)],.07,osc,.012)
    m=c.vm(('neck','spine01','clavicle'))&(ys>nk[1]-.25);c.placa('cuello',b,F2[m[F2].all(1)],.06,osc,.014)
    # pelo: casquete a partir del propio craneo
    hd=cb&~c.vm(('neck',));top=V[hd][:,1].max();ce=np.array([0,top-1.05,c.J('head','h')[2]-.05])
    frente=V[:,2]-ce[2];alto=V[:,1]-ce[1];lim=np.where(frente>.35,.50+.10*np.cos(V[:,0]*3.2),np.where(frente>-.1,.02,-.62))
    orej=(np.abs(V[:,0])>.74)&(alto<.25)&(alto>-.6)
    mh=hd&(alto>lim)&~orej;fc=F[mh[F].all(1)];gr=np.clip((alto-lim)/.5,0,1)**.6;X=V+c.N['body']*(.03+.17*gr)[:,None]
    o=malla('pelo',X,fc,mat('pelo',cab,.5),sub=1);x=o.modifiers.new('g','SOLIDIFY');x.thickness=.012;x.offset=-1
    return c
def robotA():
    c=C('neutro');V=c.V;b='tights';bl=mat('chapa',(.62,.66,.72),.28,.25,coat=.3);os_=mat('goma',(.012,.015,.022),.38,.5);me=mat('metal',(.33,.36,.41),.25,1.);luz=mat('luz',(0,0,0),em=(.30,.70,1.),es=5)
    F=c.D['body'];cb=c.vm(CAB);no=~c.vm([p for p in CAB if p!='neck'])
    I=c.D[b];malla('interior',V-c.N[b]*.30,I,os_)
    m=c.vm(('wrist','finger','metacarpal'));malla('manos',V-c.N['body']*.02,F[m[F].all(1)],os_,sub=1)
    for s in 'LR':
        sh,el,wr=c.J(f'upperarm01.{s}'),c.J(f'lowerarm01.{s}'),c.J(f'wrist.{s}');hi,kn,an=c.J(f'upperleg01.{s}'),c.J(f'lowerleg01.{s}'),c.J(f'foot.{s}')
        A=('upperarm','shoulder','clavicle');c.placa('br',b,c.tramo(b,A,sh,el,.42,.84),.03,bl);fh=c.tramo(b,A,sh,el,-.5,.32);c.placa('hom',b,fh[(np.abs(V[fh][:,:,0])>1.60).all(1)],.12,bl)
        c.placa('ante',b,c.tramo(b,('lowerarm','wrist'),el,wr,.20,.90),.05,bl)
        c.placa('mus',b,c.tramo(b,('upperleg','pelvis'),hi,kn,.20,.84),.05,bl);c.placa('esp',b,c.tramo(b,('lowerleg','foot'),kn,an,.16,.84),.06,bl)
        c.placa('pie',b,c.tramo(b,('foot','toe','lowerleg'),kn,an,.985,3),.08,bl)
        eje(el,.036,.92,me);eje(el,.022,1.02,luz);eje(kn+[0,0,.05],.050,1.16,me);eje(kn+[0,0,.05],.028,1.24,luz);eje(an,.034,.95,me)
        sg=1 if sh[0]>0 else -1;eje(sh+[sg*.30,.05,0],.05,.9,me)
        # nudillos y falanges
        for f in range(2,6):
            for q in(1,2,3):esf(c.J(f'finger{f}-{q}.{s}'),.0105,me)
    ys=V[:,1];to=~c.vm(('lowerarm','wrist','finger','metacarpal','head','jaw'))&(np.abs(V[:,0])<1.60);y3=c.J('spine03')[1];y5=c.J('spine05')[1];nk=c.J('neck01')
    m=to&(ys>y3+.12)&(ys<nk[1]-.05);f=I[m[I].all(1)];c.placa('pecho',b,f,.09,bl,.016)
    m=to&(ys<y5+.10)&(ys>c.J('upperleg01.L')[1]-.45);f=I[m[I].all(1)];c.placa('pelvis',b,f,.05,bl,.014)
    for k in range(5):
        y=y5+.32+k*(y3-y5-.35)/4.5;m_=to&(np.abs(ys-y)<.12)
        bpy.ops.mesh.primitive_torus_add(major_radius=.112,minor_radius=.011,location=T([0,y,V[to&(np.abs(ys-y)<.3)][:,2].mean()]));o=bpy.context.object;o.scale=(1,.72,1);o.data.materials.append(me)
    # nucleo
    pz=V[to&(np.abs(ys-(y3+1.45))<.25)&(np.abs(V[:,0])<.3)][:,2].max();p=np.array([0,y3+1.45,pz+.17])
    cil(p-[0,0,.12],p+[0,0,.10],.052,me);cil(p,p+[0,0,.14],.036,luz)
    cabeza_robot(c,bl,os_,me,luz);return c
def cabeza_robot(c,bl,os_,me,luz):
    V=c.V;hd=c.vm(('head','jaw','special','temporalis'));top=V[hd][:,1].max();x0=V[hd][:,2].mean();ce=np.array([0,top-1.12,x0+.12])
    for k in range(4):
        y=c.J('neck01')[1]+.1+k*.23;bpy.ops.mesh.primitive_torus_add(major_radius=.052,minor_radius=.010,location=T([0,y,c.J('neck02')[2]+.02]));bpy.context.object.data.materials.append(me)
    cil(c.J('neck01')-[0,.2,0],ce-[0,.4,0],.044,os_)
    esf(ce+[0,.02,0],.1,bl,(.80,1.10,1.02))
    vis=mat('visor',(.006,.008,.012),.08,coat=1.)
    def gajo(n,k,cond,m,g):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=.1,location=T(ce+[0,.02,0]));o=bpy.context.object;o.name=n
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data)
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if not cond(f.calc_center_median()*10)],context='FACES');bm.to_mesh(o.data);bm.free()
        o.scale=(.80*k,1.10*k,1.02*k);o.data.materials.append(m);bpy.ops.object.shade_smooth();x=o.modifiers.new('g','SOLIDIFY');x.thickness=g;x.offset=1;x=o.modifiers.new('b','BEVEL');x.width=.002
    gajo('visor',1.012,lambda p:p.y<-.30 and abs(p.x)**4/.80**4+(p.z-.10)**4/.34**4<1,vis,.007)
    gajo('menton',1.015,lambda p:p.y<-.25 and p.z<-.42 and abs(p.x)<.42,me,.007)
    for s in(-1,1):
        esf(ce+[s*.30,.12,1.035],.0125,mat('ojoR',(0,0,0),em=(.35,.75,1.),es=5),(1.25,.4,1.25));cil(ce+[s*.74,-.02,0],ce+[s*.90,-.02,0],.034,me)
def robotB():   # armazon al descubierto
    c=C('neutro');me=mat('metal',(.42,.45,.50),.24,1.);os_=mat('goma',(.012,.015,.022),.38,.5);luz=mat('luz',(0,0,0),em=(.30,.70,1.),es=5);bl=mat('chapa',(.62,.66,.72),.28,.25,coat=.3);J=c.J
    for s in 'LR':
        sh,el,wr=J(f'upperarm01.{s}'),J(f'lowerarm01.{s}'),J(f'wrist.{s}');hi,kn,an=J(f'upperleg01.{s}'),J(f'lowerleg01.{s}'),J(f'foot.{s}');sg=1 if sh[0]>0 else -1
        for a,b_,r in((sh,el,.024),(el,wr,.020),(hi,kn,.032),(kn,an,.026)):
            d=(b_-a);cil(a,b_,r*.8,me);o=np.array([0,0,.32]);cil(a+d*.12+o*.6,a+d*.62+o*.8,r*.72,os_);cil(a+d*.55+o*.7,b_-d*.06+o*.3,r*.34,me)
            cil(a+d*.16-o*.5,b_-d*.14-o*.5,r*.30,me)
        for p,r in((sh,.055),(el,.040),(wr,.028),(hi,.060),(kn,.052),(an,.036)):esf(p,r,os_);eje(p,r*.62,r*24,me);eje(p,r*.32,r*26,luz)
        toe=an+np.array([sg*.06,-.52,1.35]);he=an+np.array([0,-.52,-.45]);cil(an,toe,.022,me);cil(an,he,.020,me);caja('pie',T((toe+he)/2-[0,.02,0]),(.085,.21,.026),bl,.01)
        for f in range(1,6):
            for q in(1,2,3):a,b_=J(f'finger{f}-{q}.{s}'),J(f'finger{f}-{q}.{s}','t');cil(a,b_,.0075,me);esf(a,.0105,os_)
            cil(wr,J(f'finger{f}-1.{s}'),.007,me)
        cil(J('spine01')+[0,.1,0],sh,.022,me);cil(J('root'),hi,.030,me)
    ys=[J(b_) for b_ in('root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head')]
    P=[ys[0]+(0)];
    for a,b_ in zip(ys,ys[1:]):
        for t in(0,.5):p=a+(b_-a)*t;cil(p-[0,.10,0],p+[0,.10,0],.034,me)
        cil(a,b_,.018,os_)
    y0,y1=J('spine03')[1],J('spine01')[1]+.5
    for k in range(6):
        y=y0+(y1-y0)*k/5;w=.135+.030*math.sin(k/5*math.pi)
        bpy.ops.mesh.primitive_torus_add(major_radius=w,minor_radius=.0085,location=T([0,y,J('spine02')[2]+.45]),rotation=(.18,0,0));o=bpy.context.object;o.scale=(1.05,.72,1);o.data.materials.append(me)
    p=np.array([0,(y0+y1)/2+.1,J('spine02')[2]+.55]);esf(p,.052,luz);bpy.ops.mesh.primitive_torus_add(major_radius=.062,minor_radius=.008,location=T(p),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(me)
    esf(J('root')+[0,-.05,.1],.1,bl,(1.15,.75,.62));cabeza_robot(c,bl,os_,me,luz);return c
def alien(n='alienA',col=(.085,.13,.135),cuatro=False):
    c=C(n);V=c.V;F=c.D['body'];m=mat('pielA',col,.46,coat=.18,sss=.08);ex=c.vm(CAB+('wrist','finger','metacarpal'))
    malla('cuerpo',V,c.D['tights'],m);malla('extremos',V,F[ex[F].any(1)],m,sub=1)
    for e in('eyeL','eyeR'):
        q=V[np.unique(c.D[e])];p=(q.max(0)+q.min(0))/2;d=(q.max(0)-q.min(0))/2;esf(p+[0,0,.03],.1,mat('ojoA',(.002,.004,.006),.03,coat=1.),(d[0]*1.02,d[2]*1.02,d[1]*1.02))
    if cuatro:
        mk=c.vm(('upperarm','lowerarm','wrist','finger','metacarpal','shoulder','clavicle'));X=V.copy();sh=(c.J('upperarm01.L')+c.J('upperarm01.R'))/2
        X=(X-sh)*[.76,.80,.80]+sh+[0,-1.70,.05];a=math.radians(0);malla('brazos2',X,F[mk[F].any(1)],m,sub=1)
    return c
def glb(f,alto,mats=None,rotz=0):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);n=[o for o in bpy.data.objects if o not in b]
    for o in n:
        if o.animation_data:o.animation_data_clear()
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[]
    for o in n:
        if o.type=='MESH':e=o.evaluated_get(dg);P+=[e.matrix_world@v.co for v in e.data.vertices]
    P=np.array(P);mi,ma=P.min(0),P.max(0);k=alto/(ma[2]-mi[2]);e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
    for o in n:
        if o.parent is None:o.parent=e
    ce=(mi+ma)/2;e.scale=(k,k,k);e.rotation_euler=(0,0,rotz);R=Matrix.Rotation(rotz,3,'Z');v=R@Vector((ce[0]*k,ce[1]*k,0));e.location=(-v.x,-v.y,-mi[2]*k);return n
PEL={'neutro':dict(piel=(.36,.22,.155)),'mujer':dict(piel=(.20,.105,.065),cab=(.010,.008,.007)),'hombre':dict(piel=(.47,.30,.22),cab=(.05,.03,.017))}
K='/home/claude/m/uni/_formatos_no_usados/MegaKit/glTF/Aliens/'
def hacer(q):
    if q in('neutro','mujer','hombre'):humano(q,**PEL[q])
    elif q=='robotA':robotA()
    elif q=='robotB':robotB()
    elif q=='robotC':glb(M+'three/examples/models/gltf/RobotExpressive/RobotExpressive.glb',1.7)
    elif q=='alienA':alien('alienA')
    elif q=='alienB':alien('alienB',cuatro=True)
    else:glb(K+q+'.gltf',1.9)
if __name__=='__main__':
    import cv2
    a=sys.argv[1:];modos=a[0].split(',');W=[]
    for q in a[1:]:
        for m in modos:
            reset();decorado(m[:3]);hacer(q);camara(cerca='cerca' in m);render(f'{M}r_{q}_{m}.png')
