from sala1 import *
def estrellas(p):
    from PIL import ImageFilter
    r=np.random.default_rng(5);W,H=1500,760;A=np.zeros((H,W,3),np.float32)+np.array((3,6,14))
    y,x=np.mgrid[0:H,0:W];b=np.exp(-((y-H*.62+(x-W/2)*.22)/150.)**2);A+=b[...,None]*np.array((13,15,26))
    I=Image.fromarray(A.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(I)
    for _ in range(900):
        X,Y=r.uniform(0,W),r.uniform(0,H);m=r.pareto(1.7);s=min(3.2,.7+.45*m);c=int(min(255,90+60*m));t=r.choice(3);col=((c,c,c),(int(c*.82),int(c*.92),c),(c,int(c*.9),int(c*.76)))[t];d.ellipse((X-s,Y-s,X+s,Y+s),fill=col)
    I.save(p)
def sonda(c,k,giro):
    """replica de sonda con la antena sujeta con cinta"""
    c=Vector(c);gr=mat('gris',(.12,.14,.17),.35,.8);bl=mat('blanco',(.75,.78,.82),.4,.1);oro=mat('oro',(.72,.46,.13),.28,.9);ci=mat('cintaA',(.86,.66,.10),.55);Q=Matrix.Translation(c+Vector((0,0,.36*k)))@Matrix.Rotation(math.radians(giro),4,'Z');w=lambda v:Q@Vector([x*k for x in v]);O=[]
    O.append(cilm(w((0,0,-.07)),w((0,0,.07)),.17*k,oro,v=8));O.append(cilm(w((0,0,.07)),w((0,0,.085)),.175*k,gr,v=8));O.append(cilm(w((0,0,-.085)),w((0,0,-.07)),.175*k,gr,v=8))
    O.append(cilm(w((0,0,-.34)),w((0,0,-.08)),.014*k,gr));O.append(cilm(w((0,0,-.36)),w((0,0,-.335)),.13*k,gr,.11*k))
    # plato algo torcido y mastil con tres vueltas de cinta
    a,b=(0,0,.08),(.045,-.02,.34);O.append(cilm(w(a),w(b),.017*k,gr));q0,q1,q2=(.045,-.02,.33),(.125,-.075,.41),(.175,-.11,.46);O.append(cilm(w(q0),w(q1),.035*k,bl,.225*k,64));O.append(cilm(w(q1),w(q2),.006*k,gr));O.append(cilm(w(q2),w((.183,-.116,.468)),.018*k,gr))
    f=lambda t:tuple(p+(q-p)*t for p,q in zip(a,b))
    for t in(.40,.56,.72):O.append(cilm(w(f(t)),w(f(t+.125)),(.031 if t<.5 else .035)*k,ci))
    for p,q in(((.060,-.045,.285),(.070,-.075,.375)),((.000,-.040,.27),(-.010,-.075,.40))):O.append(cilm(w(p),w(q),.013*k,ci))
    for s in(-1,1):
        O.append(cilm(w((s*.16,0,0)),w((s*.27,.02,.01 if s>0 else -.02)),.010*k,bl))
    O.append(cilm(w((.26,.02,.01)),w((.32,.02,.012)),.034*k,gr));O.append(cilm(w((-.26,.02,-.02)),w((-.31,.02,-.022)),.024*k,oro));return O
def nombre_asa(p,g,k):
    '''cinta de tela en el asa con un nombre que ya no se lee entero'''
    r=np.random.default_rng(3);I=Image.new('RGB',(560,150),(196,184,154));d=ImageDraw.Draw(I);d.text((280,78),'M RT N',font=fuente(120,1),fill=(74,66,58),anchor='mm');A=np.array(I).astype(np.float32);import cv2
    n=cv2.GaussianBlur(r.random((150,560)).astype(np.float32),(0,0),9);n=(n-n.min())/(n.max()-n.min());n=np.clip((n-.30)*5,0,1)[...,None];A=A*(1-n*.86)+np.array((196,184,154))*n*.86;Image.fromarray(A.astype(np.uint8)).transpose(Image.ROTATE_90).save(M+'asa.png')
    R=Matrix.Rotation(math.radians(g),3,'Z');f=lambda x,y,z:tuple(Vector(p)+R@(Vector((x,y,z))*k));x0,x1,y0,z0,z1=.0985,.1165,-.0128,.058,.118;tl=mat('tela',(.55,.50,.38),.9)
    o=caja('cinta_asa',(0,0,0),((x1-x0+.002)*k,.0246*k,(z1-z0)*k),tl,.001);o.matrix_world=Matrix.Translation(Vector(f((x0+x1)/2,0,(z0+z1)/2)))@Matrix.Rotation(math.radians(g),4,'Z')
    return [o,pantalla('asa',[f(x0,y0,z0),f(x1,y0,z0),f(x1,y0,z1),f(x0,y0,z1)],M+'asa.png',.6)]
def objetos2(dy):
    G={}
    # ventana: cristal quitado, estrellas detras
    v=pieza('Walls/WallAstra_Straight_Window',(-3.6,dy,0),-90,nom='ventana2');v[0].scale=(1,.8,1)
    me=v[0].data.copy();v[0].data=me;ig=[i for i,m in enumerate(me.materials) if m.name.startswith('M_Glass')][0]
    import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==ig],context='FACES');bm.to_mesh(me);bm.free()
    if not os.path.exists(M+'estrellas.png'):estrellas(M+'estrellas.png')
    e=pantalla('estrellas',[(-5.1,dy+2.47,1.0),(-2.1,dy+2.47,1.0),(-2.1,dy+2.47,2.7),(-5.1,dy+2.47,2.7)],M+'estrellas.png',2.4)
    gl=bpy.data.materials.get('cristal')
    if not gl:gl=mat('cristal',(.8,.9,1.),.06);p=gl.node_tree.nodes['Principled BSDF'];p.inputs['Alpha'].default_value=.07
    caja('cristal',(-3.6,dy+2.33,1.83),(2.5,.01,1.45),gl,0)
    B=[bpy.data.objects.new('zv',bpy.data.meshes.new('zv'))];B[0].data.from_pydata([(-4.86,dy+2.05,1.16),(-2.34,dy+2.05,1.16),(-2.34,dy+2.05,2.55),(-4.86,dy+2.05,2.55)],[],[]);bpy.context.collection.objects.link(B[0]);G['Ventana']=B
    # taza sobre su mesa
    x,y=-1.92,dy-1.35;gr=mat('gris',(.12,.14,.17),.35,.8);tb=mat('tablero',(.30,.33,.37),.42,.2)
    T_=[cilm((x,y,.80),(x,y,.85),.40,tb,v=64),cilm((x,y,.785),(x,y,.80),.38,gr,v=64),cilm((x,y,.03),(x,y,.79),.055,gr),cilm((x,y,0),(x,y,.035),.27,gr,.24,48)]
    t=pieza('Prop_Mug',(x-.03,y-.08,.85),-28,1.5,base=ES);G['Taza']=T_+t
    t+=nombre_asa((x-.03,y-.08,.85),-28,1.5)
    pieza('Prop_Chair',(x+.20,y+1.85,0),30,.86,base=ES)
    # maqueta sobre pedestal
    x,y=1.37,dy-1.0;P=[caja('pedestal',(x,y,.44),(.46,.46,.88),tb,.03),caja('pedestal2',(x,y,.90),(.56,.56,.05),gr,.015),caja('zoc',(x,y,.03),(.56,.56,.06),gr,.015)];G['Maqueta']=P+sonda((x-.02,y,.925),.90,-22)
    # arcon con iniciales
    ax,ay,ag=2.90,dy-.30,-24;A=pieza('Props/Prop_Chest',(ax,ay,0),ag,.77);R=Matrix.Rotation(math.radians(ag),3,'Z');f=lambda u,v,w:tuple(Vector((ax,ay,0))+R@(Vector((u,v,w))*.77))
    I=Image.new('RGB',(720,170),(150,120,62));d=ImageDraw.Draw(I);d.rectangle((8,8,711,161),outline=(70,52,24),width=5);d.text((360,88),INI,font=fuente(126,1),fill=(38,28,14),anchor='mm');I.save(M+'ini.png')
    q=[(-.30,-.402,.20),(.30,-.402,.20),(.30,-.402,.342),(-.30,-.402,.342)];o=pantalla('placa',[f(*p) for p in q],M+'ini.png',.55);G['Arcón']=A+[o]
    # registro, igual que en la sala 1
    rx,ry,k=3.62,dy+1.30,1.95;zz=1.72-1.345*k;D=pieza('Props/Prop_AccessPoint',(rx,ry,zz),-27,k);R=Matrix.Rotation(math.radians(-27),3,'Z');f=lambda u,v,w:Vector((rx,ry,zz))+R@(Vector((u,v,w))*k);n=Vector((0,-.72,.69))*.012
    img_registro(M+'g.png');q=[(-.135,-.548,1.176),(.135,-.548,1.176),(.135,-.234,1.490),(-.135,-.234,1.490)];G['Registro']=D+[pantalla('pr',[f(*(Vector(p)+n)) for p in q],M+'g.png',1.9)]
    foco((-1.4,dy-3.0,2.85),(-1.92,dy-1.4,1.0),210,(1.,.90,.74),30);foco((1.0,dy-3.0,2.85),(1.42,dy-1.0,1.15),200,(.85,.94,1.),32);foco((2.2,dy-2.8,2.85),(3.0,dy-.65,.4),190,(1.,.92,.78),34);foco((2.9,dy-1.0,2.85),(rx,ry-.8,1.6),150,(.75,.92,1.),34);foco((0,dy-.6,2.85),(0,dy+2,1.2),130,(1.,.78,.5),60)
    return G
INI='VASSIP'
def casco2(dy):
    """suelo, techo, paredes y puerta de la sala 2"""
    for x in(-4,0,4):
        for y in(0,-4,-8):pieza('Platforms/Platform_Simple2',(x,y+dy,0));pieza('Platforms/Platform_Metal2',(x,y+dy,3),volteo=True)
    for y in(0,-4,-8):pieza('Walls/WallAstra_Straight_Divided',(-4,y+dy,0));pieza('Walls/WallAstra_Straight',(4,y+dy,0),180)
    pieza('Walls/WallAstra_Straight_Flat',(4,dy,0),-90)
    caja('esquina',(-5.80,dy+1.95,1.5),(1.22,.5,3.0),mat('gris',(.12,.14,.17),.35,.8),.05);caja('esquina',(5.97,dy+2.0,1.5),(.5,.5,3.0),mat('gris',(.12,.14,.17),.35,.8),.05)
    for x in(-6.75,6.75):caja('cierre',(x,dy-3,1.6),(.5,11.5,3.4),mat('gris',(.12,.14,.17),.35,.8),0)
    caja('cierre',(0,dy+2.75,1.6),(4.6,.05,3.3),mat('negro',(.004,.004,.005),.8),0) if dy else None
    pieza('Platforms/Door_Frame_SquareTall',(0,dy+2,0));P=pieza('Platforms/Door_DarkMetal',(0,dy+2,0))+pieza('Platforms/Door_DarkMetal',(2.11,dy+2,0));luz_puerta(dy+2)
    for x in(-3.2,0,3.2):
        for y in(-7.4,-3.4,.4):punto((x,dy+y,2.7),34,(.80,.86,.95))
    for x,y in((-2.4,-.2),(1.9,-.9)):caja('plaf',(x,dy+y,2.93),(1.1,.16,.04),emis('plafon',(.7,.88,1.),4),0)
    return P
def montar_s2(dy=0):
    reset();s=bpy.context.scene;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.075,.12,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    casco2(dy);G=objetos2(dy);G['Puerta']=[o for o in bpy.data.objects if o.name.startswith('luzhoja')];return G,cam_sala(dy)
if __name__=='__main__':
    G,c=montar_s2();B={k:caja2d(v,c) for k,v in G.items()};json.dump(B,open(M+'sala2.json','w'))
    s=bpy.context.scene;s.cycles.max_bounces=4;s.cycles.samples=8 if sys.argv[1]=='x' else 40;render(M+'sala2.png')
