from sala2 import *
import bmesh
def engranaje(c,r,n,h,m,ej=(0,0,1),g=0):
    bm=bmesh.new();P=[]
    for i in range(n*4):
        a=2*math.pi*(i+.5)/(n*4)+g;q=r if i%4 in(1,2) else r*.86;P.append((q*math.cos(a),q*math.sin(a)))
    hu=[(r*.24*math.cos(2*math.pi*i/(n*4)+g),r*.24*math.sin(2*math.pi*i/(n*4)+g)) for i in range(n*4)]
    V=[[bm.verts.new((x,y,z)) for x,y in K] for K in(P,hu) for z in(-h/2,h/2)];N=n*4
    for i in range(N):
        j=(i+1)%N;bm.faces.new((V[0][i],V[0][j],V[1][j],V[1][i]));bm.faces.new((V[2][j],V[2][i],V[3][i],V[3][j]));bm.faces.new((V[1][i],V[1][j],V[3][j],V[3][i]));bm.faces.new((V[0][j],V[0][i],V[2][i],V[2][j]))
    me=bpy.data.meshes.new('eng');bm.to_mesh(me);bm.free();me.materials.append(m);o=bpy.data.objects.new('eng',me);bpy.context.collection.objects.link(o);o.location=c;o.rotation_euler=Vector(ej).to_track_quat('Z','Y').to_euler();x=o.modifiers.new('b','BEVEL');x.width=.0015;x.limit_method='ANGLE';return o
def plano_azul(p):
    W,H=1300,820;I=Image.new('RGB',(W,H),(22,62,122));d=ImageDraw.Draw(I);c=(206,226,246);t=(66,110,172)
    for x in range(0,W,50):d.line((x,0,x,H),fill=t if x%250 else (92,138,198),width=1)
    for y in range(0,H,50):d.line((0,y,W,y),fill=t if y%250 else (92,138,198),width=1)
    d.rectangle((24,24,W-24,H-24),outline=c,width=5)
    for cx,cy,r in((420,400,230),(815,300,130)):
        for q in(1,.84,.26):d.ellipse((cx-r*q,cy-r*q,cx+r*q,cy+r*q),outline=c,width=6)
        d.line((cx-r*1.2,cy,cx+r*1.2,cy),fill=c,width=3);d.line((cx,cy-r*1.2,cx,cy+r*1.2),fill=c,width=3)
    for k in range(12):   # mitad del dibujo solo a trazos: esta sin terminar
        a=k*30;d.arc((700,440,1180,920),180+a*.5,180+a*.5+8,fill=c,width=6)
    d.line((420,690,815,690),fill=c,width=4);d.line((420,670,420,710),fill=c,width=4);d.line((815,670,815,710),fill=c,width=4)
    I.save(p)
def placa(p):
    r=np.random.default_rng(8);I=Image.new('RGB',(700,480),(18,74,58));d=ImageDraw.Draw(I);c=(196,164,84)
    for _ in range(46):
        x,y=r.integers(20,680),r.integers(20,460);pts=[(x,y)]
        for k in range(4):
            if k%2:x=int(np.clip(x+r.integers(-170,170),14,686))
            else:y=int(np.clip(y+r.integers(-130,130),14,466))
            pts.append((x,y))
        d.line(pts,fill=(44,120,92),width=5);d.ellipse((x-7,y-7,x+7,y+7),fill=c)
    I.save(p)
def hoja_de(o,ancho,x0,y0,largo,cae,img,en,nom):
    P=[];nx,ny=14,24
    for j in range(ny+1):
        s=j/ny*largo
        for i in range(nx+1):
            x=x0+(i/nx)*ancho;t=largo-cae;yy=y0-s if s<t else y0-t-.02*math.sin(min(1,(s-t)/.05)*1.57);zz=.006 if s<t else .006-(s-t)*.96;P.append(en(x,yy,zz+.002*math.sin(i*.9+j*.5)))
    me=bpy.data.meshes.new(nom);me.from_pydata(P,[],[(j*(nx+1)+i,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1,j*(nx+1)+i+1) for j in range(ny) for i in range(nx)]);uv=me.uv_layers.new()
    for l in me.loops:i=l.vertex_index;uv.data[l.index].uv=((i%(nx+1))/nx,1-(i//(nx+1))/ny)
    me.shade_smooth();q=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(q);me.materials.append(mat_img(nom,'../'+img,.75));return q
def planta(c,h,r,ve,ta,O):
    c=Vector(c);la=Vector((r.uniform(-.12,.12),r.uniform(-.12,.12),1)).normalized();pt=c+la*h;O.append(cilm(c,pt,.0045,ta,.0025,10));n=max(3,int(h/.045));bm=bmesh.new()
    for k in range(n):
        t=.28+.72*k/(n-1);b=c+la*h*t;a=k*2.4+r.uniform(0,.6);L=(.085 if h>.16 else .055)*(1.15-.55*t)*r.uniform(.85,1.15);dr=Vector((math.cos(a),math.sin(a),.62 if t<.95 else 1.6)).normalized();sd=dr.cross(Vector((0,0,1))).normalized()*L*.30;up=dr.cross(sd).normalized()*-L*.05
        q=[b,b+dr*L*.35+sd,b+dr*L*.72+sd*.72-Vector((0,0,L*.06)),b+dr*L-Vector((0,0,L*.20)),b+dr*L*.72-sd*.72-Vector((0,0,L*.06)),b+dr*L*.35-sd,b+dr*L*.45+up];v=[bm.verts.new(x) for x in q]
        for i in range(6):bm.faces.new((v[i],v[(i+1)%6],v[6]))
    me=bpy.data.meshes.new('hojas');bm.to_mesh(me);bm.free();me.materials.append(ve);o=bpy.data.objects.new('hojas',me);bpy.context.collection.objects.link(o);O.append(o)
def cajap(n,c,dm,m,bev,g,M4):
    o=caja(n,(0,0,0),dm,m,bev);o.matrix_world=M4@Matrix.Translation(Vector(c));return o
def objetos3(dy):
    G={};gr=mat('gris',(.12,.14,.17),.35,.8);tb=mat('tablero',(.30,.33,.37),.42,.2);bl=mat('blanco',(.75,.78,.82),.4,.1);oro=mat('laton',(.55,.42,.22),.3,.95);r=np.random.default_rng(12)
    # contenedor sellado: tierra, esquejes y cajones de semillas
    cx,cy,g=-2.42,dy+.10,14;T4=Matrix.Translation((cx,cy,0))@Matrix.Rotation(math.radians(g),4,'Z');O=[];K=lambda n,c,dm,m,b=.01:O.append(cajap(n,c,dm,m,b,g,T4))
    W,D=1.72,.66;K('base',(0,0,.31),(W,D,.50),gr,.03);K('zoc',(0,.02,.03),(W-.12,D-.1,.06),mat('negro2',(.01,.012,.015),.6));K('bandeja',(0,0,.60),(W-.04,D-.04,.09),bl,.015)
    ti=mat('tierra',(.050,.026,.013),.95);K('tierra',(0,0,.665),(W-.10,D-.10,.07),ti,.01)
    for _ in range(150):
        x,y=r.uniform(-W/2+.09,W/2-.09),r.uniform(-D/2+.08,D/2-.08);s=r.uniform(.008,.022);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s,location=T4@Vector((x,y,.70)));o=bpy.context.object;o.data.materials.append(ti);O.append(o)
    ta=mat('tallo',(.16,.30,.08),.6);vs=[mat('hojaA',(.10,.36,.07),.5),mat('hojaB',(.19,.46,.10),.5),mat('hojaC',(.06,.26,.10),.5)]
    for i in range(9):
        for j in range(3):
            if r.random()<.12:continue
            h=(.34 if i in(6,7,8) else .22 if i in(3,4,5) else .10)*r.uniform(.75,1.2);planta(T4@Vector((-W/2+.17+i*(W-.34)/8+r.uniform(-.02,.02),-.20+j*.20+r.uniform(-.02,.02),.70)),h,r,vs[(i//3+j)%3],ta,O)
    for x in(-1,1):
        for y in(-1,1):K('mont',(x*(W/2-.03),y*(D/2-.03),.96),(.035,.035,.66),gr,.006)
    K('tapa',(0,0,1.325),(W,D,.09),gr,.02);K('luzc',(0,0,1.276),(W-.2,.10,.012),emis('luzcultivo',(1.,.93,.78),16),0)
    cr=bpy.data.materials.get('cristal')
    if not cr:cr=mat('cristal',(.8,.9,1.),.06);cr.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.07
    K('vid',(0,-D/2+.02,.96),(W-.09,.006,.62),cr,0);K('vid',(-W/2+.02,0,.96),(.006,D-.09,.62),cr,0)
    for i in range(5):
        x=-.64+i*.32;K('cajon',(x,-D/2-.006,.33),(.29,.02,.30),tb,.008);K('tirador',(x,-D/2-.026,.40),(.12,.018,.018),bl,.004);K('piloto',(x,-D/2-.018,.245),(.05,.006,.014),emis('verde',(.15,1.,.35),4),0)
    G['Muestras']=O
    # banco de trabajo con proyectos a medias
    bx,by,g=2.135,dy-.34,-13;Bn=pieza('Prop_Desk_Small',(bx,by,0),g,.98,base=ES);R=Matrix.Rotation(math.radians(g),3,'Z');en=lambda x,y,z=0.:tuple(Vector((bx,by,.927))+R@Vector((x,y,0))+Vector((0,0,z)));B4=Matrix.Translation((bx,by,.927))@Matrix.Rotation(math.radians(g),4,'Z');O=[];K=lambda n,c,dm,m,b=.004:O.append(cajap(n,c,dm,m,b,g,B4))
    plano_azul(M+'plano.png');placa(M+'placa.png');O.append(hoja_de(None,.66,-.26,.06,.70,.18,'plano.png',en,'plano'))
    # mecanismo a medio montar: soporte, dos ruedas puestas y una fuera
    K('sop',(-.66,.06,.012),(.40,.24,.024),gr);K('sop',(-.80,.12,.13),(.03,.03,.24),gr);K('sop',(-.54,.12,.10),(.03,.03,.18),gr);fr=tuple(R@Vector((0,-1,0)))
    O.append(engranaje(en(-.80,.05,.175),.105,14,.028,oro,fr,.1));O.append(cilm(en(-.80,.02,.175),en(-.80,.14,.175),.012,bl));O.append(engranaje(en(-.622,.05,.118),.078,10,.028,tb,fr,.05));O.append(cilm(en(-.622,.02,.118),en(-.622,.14,.118),.011,bl));O.append(engranaje(en(-.47,-.16,.016),.07,9,.026,oro,(0,0,1),0))
    # placa electronica abierta con cables sueltos
    q=[(.50,.02,.045),(.86,.02,.045),(.86,.17,.245),(.50,.17,.245)];O.append(pantalla('placa',[en(*p) for p in q],M+'placa.png',.55));K('atril',(.68,.17,.09),(.30,.02,.18),gr)
    n=Vector((0,-.80,.60))
    for u,v,a,b,m in((.22,.30,.09,.07,'negro3'),(.62,.62,.13,.10,'negro3'),(.72,.24,.06,.05,'blanco'),(.32,.74,.05,.05,'laton'),(.45,.40,.04,.09,'negro3')):
        x=.50+.36*u;y=.02+.15*v;z=.045+.20*v;o=caja('chip',(0,0,0),(a,b*.9,.022),mat('negro3',(.012,.013,.016),.4) if m=='negro3' else (bl if m=='blanco' else oro),.003);o.matrix_world=B4@Matrix.Translation(Vector((x,y,z))+n*.010)@Matrix.Rotation(math.radians(53),4,'X');O.append(o)
    for i,c_ in enumerate(((.80,.10,.05),(.95,.62,.08),(.12,.30,.75))):
        a=Vector((.56+.09*i,.05,.10));P=[a,a+Vector((.01,-.09,.05)),a+Vector((-.05+.05*i,-.17,.0)),Vector((.50+.11*i,-.22-.03*i,.008))];cu=bpy.data.curves.new('cable','CURVE');cu.dimensions='3D';sp=cu.splines.new('BEZIER');sp.bezier_points.add(3)
        for bp_,p in zip(sp.bezier_points,P):bp_.co=p;bp_.handle_left_type=bp_.handle_right_type='AUTO'
        cu.bevel_depth=.0055;cu.materials.append(mat('cable%d'%i,c_,.5));o=bpy.data.objects.new('cable',cu);bpy.context.collection.objects.link(o);o.matrix_world=B4;dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));mo=bpy.data.objects.new('cable',me);mo.matrix_world=B4;bpy.context.collection.objects.link(mo);bpy.data.objects.remove(o);O.append(mo)
    # herramientas
    for x,y,a,c_ in((.17,.30,12,(.80,.16,.05)),(.20,.23,4,(.90,.62,.08))):
        u=Vector((math.cos(math.radians(a)),math.sin(math.radians(a)),0));p=Vector((x,y,.018));O.append(cilm(en(*(p-u*.13)),en(*(p-u*.02)),.016,mat('mango%d'%int(c_[1]*100),c_,.4)));O.append(cilm(en(*(p-u*.02)),en(*(p+u*.13)),.005,bl))
    K('llave',(-.10,.27,.010),(.24,.028,.012),bl);K('llave',(-.235,.27,.010),(.05,.062,.012),bl);G['Banco']=Bn+O
    # registro, en el mismo sitio que en las otras salas
    rx,ry,k=3.62,dy+1.30,1.95;zz=1.86-1.345*k;Dd=pieza('Props/Prop_AccessPoint',(rx,ry,zz),-27,k);R=Matrix.Rotation(math.radians(-27),3,'Z');f=lambda u,v,w:Vector((rx,ry,zz))+R@(Vector((u,v,w))*k);nn=Vector((0,-.72,.69))*.012
    img_registro(M+'g.png');q=[(-.135,-.548,1.176),(.135,-.548,1.176),(.135,-.234,1.490),(-.135,-.234,1.490)];G['Registro']=Dd+[pantalla('pr',[f(*(Vector(p)+nn)) for p in q],M+'g.png',1.9)]
    foco((-1.7,dy-2.8,2.85),(cx,cy,.85),330,(.95,1.,.94),42);foco((1.5,dy-3.0,2.85),(bx,by,1.0),270,(1.,.96,.88),38);foco((2.9,dy-1.0,2.85),(rx,ry-.8,1.7),150,(.75,.92,1.),34);foco((0,dy-.6,2.85),(0,dy+2,1.2),130,(1.,.78,.5),60)
    return G
def montar_s3(dy=0):
    reset();cache.clear();s=bpy.context.scene;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.075,.12,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    casco2(dy);pieza('Walls/WallAstra_Straight_Flat',(-4,dy,0),-90);G=objetos3(dy);G['Puerta']=[o for o in bpy.data.objects if o.name.startswith('luzhoja')];return G,cam_sala(dy)
if __name__=='__main__':
    G,c=montar_s3();B={k:caja2d(v,c) for k,v in G.items()};json.dump(B,open(M+'sala3.json','w'));s=bpy.context.scene;s.cycles.max_bounces=5;s.cycles.samples=10 if sys.argv[1]=='x' else 44;render(M+'sala3.png')
