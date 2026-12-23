from sala3 import *
from mathutils.bvhtree import BVHTree
def curva(P,r,m,M4,cic=False,nom='cuerda'):
    cu=bpy.data.curves.new(nom,'CURVE');cu.dimensions='3D';sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(P)-1);sp.use_cyclic_u=cic
    for b,p in zip(sp.bezier_points,P):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    cu.bevel_depth=r;cu.bevel_resolution=3;cu.materials.append(m);o=bpy.data.objects.new(nom,cu);bpy.context.collection.objects.link(o);me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);o=bpy.data.objects.new(nom,me);o.matrix_world=M4;bpy.context.collection.objects.link(o);return o
CJ=((-.27,.02,.36,.62,.72,.72),(.30,-.02,.30,.52,.70,.60),(-.16,.05,.82,.56,.50,.20),(.31,.02,.70,.40,.46,.20))   # lo que hay debajo
def lona():
    """tela simulada una sola vez y guardada"""
    f=M+'lona.npz'
    if not os.path.exists(f):
        esc_=bpy.data.scenes.new('sim');bpy.context.window.scene=esc_;W,D,nx,ny=2.42,2.16,126,112
        for x,y,z,a,b,c in CJ:
            o=caja('col',(x,y,z),(a,b,c),mat('negro2',(.01,.012,.015),.6),.03);o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.012;o.collision.cloth_friction=12
        o=caja('col',(0,0,-.05),(6,6,.1),mat('negro2',(.01,.012,.015),.6),0);o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.01
        V=[(-W/2+W*i/nx,-D/2+D*j/ny,1.02) for j in range(ny+1) for i in range(nx+1)];F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx) if (abs((i+.5)/nx*2-1)**3.2+abs((j+.5)/ny*2-1)**3.2)<1.12]
        us=sorted({v for f_ in F for v in f_});ix={v:k for k,v in enumerate(us)};V=[V[v] for v in us];F=[tuple(ix[v] for v in f_) for f_ in F]
        me=bpy.data.meshes.new('lona');me.from_pydata(V,[],F);o=bpy.data.objects.new('lona',me);esc_.collection.objects.link(o);m=o.modifiers.new('t','CLOTH');q=m.settings;q.quality=7;q.mass=.35;q.tension_stiffness=q.compression_stiffness=25;q.shear_stiffness=12;q.bending_stiffness=1.2;q.air_damping=2;m.collision_settings.use_self_collision=True;m.collision_settings.self_distance_min=.008;m.collision_settings.distance_min=.008;m.point_cache.frame_end=80
        for k in range(1,76):esc_.frame_set(k)
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());P=np.array([v.co for v in e.data.vertices]);np.savez(f,V=P,F=np.array(F));print('LONA',P.min(0),P.max(0));raise SystemExit
    z=np.load(f);return z['V'],z['F']
def bulto(px,py,g):
    V,F=lona();T4=Matrix.Translation((px,py,0))@Matrix.Rotation(math.radians(g),4,'Z');O=[]
    me=bpy.data.meshes.new('lona');me.from_pydata(V.tolist(),[],F.tolist());me.shade_smooth();t=bpy.data.objects.new('lona',me);bpy.context.collection.objects.link(t);t.matrix_world=T4
    m=mat('lona',(.145,.165,.085),.78);nt=m.node_tree
    if 'Noise Texture' not in nt.nodes:
        n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=260;b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.10;nt.links.new(n.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
    me.materials.append(m);x=t.modifiers.new('g','SOLIDIFY');x.thickness=.006;x=t.modifiers.new('s','SUBSURF');x.levels=x.render_levels=1;O.append(t)
    bv=BVHTree.FromPolygons([Vector(v) for v in V],F.tolist());cu=mat('cuerda',(.62,.52,.36),.85);cn=mat('cuerdaN',(.95,.32,.04),.7)
    def ray(o_,d):
        h=bv.ray_cast(Vector(o_)+Vector(d)*3,-Vector(d));return h[0] if h[0] else None
    def aro(fn,ang,r):
        P=[]
        for a in ang:
            c,d=fn(math.radians(a));p=ray(c,d)
            if p is not None:P.append(p+Vector(d)*r*.8)
        return P
    vert=lambda x:(lambda a:(Vector((x,0,.35)),Vector((0,-math.cos(a),math.sin(a)))));R1,R2=.013,.015
    a_,b_=vert(-.30),vert(.34);O.append(curva(aro(a_,range(-24,206,7),R1),R1,cu,T4));O.append(curva(aro(b_,range(-24,206,7),R2),R2,cn,T4))
    ho=lambda a:(Vector((0,0,.52)),Vector((math.cos(a),math.sin(a),0)));O.append(curva(aro(ho,range(0,360,8),R1),R1,cu,T4,True))
    # nudo de origen, apretado, y nudo nuevo: lazada grande de otra cuerda
    n=ray((-.30,0,.52),(0,-1,0))+Vector((0,-.022,0))
    for k in range(3):bpy.ops.mesh.primitive_torus_add(major_radius=.026,minor_radius=R1,location=T4@(n+Vector(((k-1)*.012,-.006*k,0))),rotation=(.6+k*.9,.5*k,.7*k));o=bpy.context.object;o.data.materials.append(cu);O.append(o)
    O.append(curva([n,n+Vector((-.03,-.02,-.06)),n+Vector((-.045,-.01,-.13))],R1,cu,T4))
    n=ray((.34,0,.60),(0,-1,0))+Vector((0,-.03,0))
    for k in range(3):bpy.ops.mesh.primitive_torus_add(major_radius=.028,minor_radius=R2*1.1,location=T4@(n+Vector((0,-.006*k,(k-1)*.012))),rotation=(1.2+k*.5,.8*k,.4*k));o=bpy.context.object;o.data.materials.append(cn);O.append(o)
    for s in(-1,1):
        O.append(curva([n,n+Vector((s*.07,-.05,.06)),n+Vector((s*.155,-.045,.025)),n+Vector((s*.14,-.035,-.045)),n+Vector((s*.05,-.03,-.03)),n],R2,cn,T4));O.append(curva([n,n+Vector((s*.03,-.045,-.07)),n+Vector((s*.075,-.03,-.16)),n+Vector((s*.06,-.035,-.25))],R2,cn,T4))
    # etiqueta con el nombre, ilegible
    I=Image.new('RGB',(520,320),(214,204,176));d=ImageDraw.Draw(I);d.rectangle((10,10,509,309),outline=(120,50,40),width=8);d.ellipse((24,136,68,180),fill=(60,56,50));r=np.random.default_rng(4)
    for k,(y,L) in enumerate(((105,360),(185,300),(255,210))):
        x=96;P=[(x,y)]
        while x<96+L:x+=int(r.integers(7,15));P.append((x,y+int(r.integers(-26,16) if k<2 else r.integers(-14,9))))
        d.line(P,fill=(46,44,62),width=7,joint='curve')
    I.save(M+'etiq.png');p=ray((-.02,0,.42),(0,-1,0));y=min(ray((u,0,w),(0,-1,0)).y for u in(-.14,0,.12) for w in(.28,.32,.36,.42,.48))-.05;w,h=.27,.166;q=[(-.15,y-.01,.46-h),(-.15+w,y-.012,.44-h),(-.15+w,y,.44),(-.15,y,.46)]
    O.append(pantalla('etiq',[T4@Vector(v) for v in q],M+'etiq.png',.75));O.append(curva([(-.135,y-.002,.385),(-.18,y,.45),(-.20,y+.01,.52)],.005,cu,T4));return O
def capsulas(cx,y,z0,W,H):
    """hueco en la pared, cristal y doce capsulas en dos filas de seis; la 12 esta abierta"""
    gr=mat('gris',(.12,.14,.17),.35,.8);bl=mat('blanco',(.75,.78,.82),.4,.1);tb=mat('tablero',(.30,.33,.37),.42,.2);ng=mat('negro3',(.012,.013,.016),.4);v=emis('verde2',(.02,.85,.12),1.7);am=emis('ambar2',(1.,.33,.03),2.2)
    fr=mat('escarcha',(.32,.50,.62),.55,0,em=(.16,.42,.60),es=.55);O=[];b=.09
    for c,dm in(((cx,y,z0-b/2),(W+2*b,.30,b)),((cx,y,z0+H+b/2),(W+2*b,.30,b)),((cx-W/2-b/2,y,z0+H/2),(b,.30,H)),((cx+W/2+b/2,y,z0+H/2),(b,.30,H))):O.append(caja('marco',c,dm,gr,.02))
    caja('camfondo',(cx,y+1.25,z0+H/2),(W+1.6,.06,H+1.4),mat('camp',(.05,.07,.10),.5,.3),0);caja('camsuelo',(cx,y+.7,z0-.32),(W+1.6,1.2,.06),gr,0);caja('camtecho',(cx,y+.7,z0+H+.34),(W+1.6,1.2,.06),gr,0)
    for s in(-1,1):caja('camlat',(cx+s*(W/2+.55),y+.7,z0+H/2),(.06,1.2,H+1.4),gr,0)
    area('luzcam',(cx,y+.28,z0+H+.15),(cx,y+.95,z0+H*.4),W,42,(.72,.90,1.),.25).visible_glossy=False
    cr=bpy.data.materials.get('cristal')
    if not cr:cr=mat('cristal',(.8,.9,1.),.06);cr.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.07
    caja('cristal',(cx,y-.04,z0+H/2),(W,.01,H),cr,0)
    yy=y+.75;kx=1.025;pw=W*kx/6;ph=(H+.06)/2
    for i in range(12):
        f,c=divmod(i,6);x=cx*1.068-W*kx/2+pw*(c+.5);z=z0-.03+ph*(1.5-f);w,h=pw*.86,ph*.88
        if i<11:
            caja('cuerpo',(x,yy,z),(w,.34,h),bl,.07);caja('tapa',(x,yy-.17,z-.02),(w*.70,.05,h*.66),fr,.055);caja('junta',(x,yy-.165,z-.02),(w*.80,.03,h*.72),ng,.06)
            caja('luzv',(x,yy-.185,z+h*.415),(w*.52,.02,h*.055),v,.008)
        else:
            # la abierta: hueco vacio acolchado y tapa girada
            for s in(-1,1):caja('cuerpo',(x+s*w*.45,yy,z),(w*.10,.34,h),bl,.02)
            for s in(-1,1):caja('cuerpo',(x,yy,z+s*h*.45),(w,.34,h*.10),bl,.02)
            caja('acol',(x,yy+.14,z),(w*.84,.05,h*.84),mat('acolchado',(.62,.55,.44),.8),.03)
            for k in range(4):caja('acol2',(x,yy+.10,z-h*.30+k*h*.18),(w*.70,.05,h*.15),mat('acolchado',(.62,.55,.44),.8),.03)
            punto((x,yy-.08,z+h*.22),1.6,(1.,.80,.55))
            o=caja('tapaA',(0,0,0),(w*.74,.05,h*.76),fr,.055);o.matrix_world=Matrix.Translation((x+w*.47,yy-.34,z))@Matrix.Rotation(math.radians(84),4,'Z')
            caja('luza',(x,yy-.185,z+h*.45),(w*.52,.02,h*.055),am,.008)
    B=bpy.data.objects.new('zc',bpy.data.meshes.new('zc'));B.data.from_pydata([(cx-W/2-b,y-.15,z0-b),(cx+W/2+b,y-.15,z0-b),(cx+W/2+b,y-.15,z0+H+b),(cx-W/2-b,y-.15,z0+H+b)],[],[]);bpy.context.collection.objects.link(B);return [B]
def hueco(o,x0,x1,z0,z1):
    """abre un rectangulo en la pared, en coordenadas del mundo"""
    bpy.context.view_layer.update();me=o.data.copy();o.data=me;bm=bmesh.new();bm.from_mesh(me);W4=o.matrix_world;bm.transform(W4)
    for p,n in(((x0,0,0),(1,0,0)),((x1,0,0),(1,0,0)),((0,0,z0),(0,0,1)),((0,0,z1),(0,0,1))):bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=p,plane_no=n,dist=1e-5)
    q=[f for f in bm.faces if x0<f.calc_center_median().x<x1 and z0<f.calc_center_median().z<z1];bmesh.ops.delete(bm,geom=q,context='FACES');bm.transform(W4.inverted());bm.to_mesh(me);bm.free()
def taquilla(x,y,g):
    gr=mat('gris',(.12,.14,.17),.35,.8);bl=mat('blanco',(.75,.78,.82),.4,.1);tb=mat('tablero',(.30,.33,.37),.42,.2);az=mat('chapa',(.13,.20,.27),.42,.35);ng=mat('negro3',(.012,.013,.016),.4);O=[];T4=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(g),4,'Z');K=lambda n,c,dm,m,b=.006:O.append(cajap(n,c,dm,m,b,g,T4))
    W,D,H=.67,.52,2.05;K('t',(0,D/2-.015,H/2),(W,.03,H),az)
    for s in(-1,1):K('t',(s*(W/2-.02),0,H/2),(.04,D,H),az)
    K('t',(0,0,H-.03),(W+.03,D+.03,.06),gr,.01);K('t',(0,0,.05),(W+.03,D+.03,.10),gr,.01)
    y0=-D/2-.012;ww,wz0,wz1=.46,.62,1.72   # puerta cerrada con cristal
    for s in(-1,1):K('p',(s*(ww/2+(W-.03-ww)/4),y0,H/2+.02),((W-.03-ww)/2,.035,H-.18),az,.008)
    K('p',(0,y0,(.11+wz0)/2),(ww+.01,.035,wz0-.11),az,.008);K('p',(0,y0,(wz1+H-.07)/2),(ww+.01,.035,H-.07-wz1),az,.008)
    for z in(.24,.30,.36):K('rej',(0,y0-.019,z),(.30,.004,.018),ng,0)
    for s in(-1,1):K('jn',(s*ww/2,y0-.018,(wz0+wz1)/2),(.018,.012,wz1-wz0+.018),ng,.003)
    for z in(wz0,wz1):K('jn',(0,y0-.018,z),(ww+.018,.012,.018),ng,.003)
    cr=bpy.data.materials.get('cristal');K('vid',(0,y0,(wz0+wz1)/2),(ww,.006,wz1-wz0),cr,0)
    K('tir',(.280,y0-.045,1.12),(.03,.03,.26),bl,.008);K('cer',(.280,y0-.022,.90),(.06,.02,.10),ng,.006);K('cerl',(.280,y0-.034,.925),(.03,.006,.014),emis('rojo',(1.,.10,.05),5),0)
    I=Image.new('RGB',(300,170),(214,218,222));d=ImageDraw.Draw(I);d.text((150,88),'12',font=fuente(150,1),fill=(18,24,32),anchor='mm');I.save(M+'n12.png');q=[(-.10,1.80),(.10,1.80),(.10,1.913),(-.10,1.913)];O.append(pantalla('n12',[T4@Vector((u,y0-.021,w)) for u,w in q],M+'n12.png',.8))
    for z in(.60,.98,1.36):K('bal',(0,.02,z),(W-.09,D-.10,.02),tb,.003)
    K('lz',(0,-.17,1.735),(.46,.03,.012),emis('luztaq',(1.,.86,.62),14),0)
    # lo poco que guardo: manta, libreta y caja, botas, cantimplora
    ma=mat('manta',(.50,.17,.10),.95);mb=mat('manta2',(.64,.52,.34),.95)
    for k in range(4):K('man',(-.06,.0,1.40+.045*k),(.38-.01*(k%2),.28,.042),ma if k%2==0 else mb,.018)
    K('caj',(-.12,.0,1.055),(.24,.20,.13),mat('lata',(.20,.36,.30),.35,.6),.012);K('caj',(-.12,-.0,1.125),(.25,.21,.02),mat('lata2',(.55,.50,.36),.35,.7),.006)
    for k,(a,c_) in enumerate(((.022,(.36,.10,.07)),(.030,(.10,.16,.30)))):K('lib',(.135+.045*k,.0,1.085),(a,.17,.19),mat('lib%d'%k,c_,.7),.004)
    bo=mat('bota',(.075,.050,.032),.6)
    for s in(-1,1):K('bot',(s*.09,-.02,.655),(.10,.27,.09),bo,.03);K('bot',(s*.09,.06,.77),(.10,.12,.22),bo,.035);K('sue',(s*.09,-.02,.618),(.108,.28,.018),ng,.006)
    f=lambda a,b,c:tuple(T4@Vector((a,b,c)));O.append(cilm(f(.215,.03,.612),f(.215,.03,.80),.042,mat('cantim',(.62,.66,.70),.3,.9)));O.append(cilm(f(.215,.03,.80),f(.215,.03,.84),.022,ng));return O
def img_turnos(p):
    W,H=1040,640;I=Image.new('RGB',(W,H),(4,20,30));d=ImageDraw.Draw(I);c=(95,225,245);d.rectangle((12,12,W-13,H-13),outline=c,width=7);d.text((48,72),'TURNOS',font=fuente(86,1),fill=c,anchor='lm')
    x0,y0,cw,ch=48,206,135,78
    for i,t in enumerate('LMXJVSD'):d.text((x0+i*cw+cw/2,y0-34),t,font=fuente(46,1),fill=(70,165,190),anchor='mm')
    B=((0,1,2),(1,2,3),(3,4,5),(4,5,6),(0,2,6))
    for r in range(5):
        for i in range(7):
            k=i in B[r];x,y=x0+i*cw,y0+r*ch;d.rectangle((x+6,y+7,x+cw-7,y+ch-8),fill=(52,158,184) if k else (10,42,56))
    I.save(p)
def litera(x,y):
    gr=mat('gris',(.12,.14,.17),.35,.8);bl=mat('blanco',(.75,.78,.82),.4,.1);caja('lit',(x,y,.20),(2.05,.86,.30),gr,.03);caja('col',(x,y,.42),(1.96,.80,.17),mat('colchon',(.46,.48,.50),.9),.06);caja('mant',(x-.28,y-.01,.455),(1.34,.86,.14),mat('mantacama',(.10,.19,.27),.95),.05);caja('dob',(x+.42,y-.01,.505),(.20,.87,.06),bl,.025);caja('alm',(x+.72,y,.545),(.36,.58,.12),mat('almohada',(.78,.78,.76),.95),.055)
def objetos4(dy):
    G={};bx,by=-1.98,dy-1.12;G['Cápsulas']=capsulas(-3.74,dy+2.02,1.08,2.30,1.56);G['Pertenencias']=bulto(bx,by,16)
    tx,ty=1.345,dy-1.0;G['Taquilla']=taquilla(tx,ty,-12)
    # turnos: pantalla de pared
    rx,ry,g=3.80,dy+1.45,-20;w,h=1.36,.88;zc=1.90;R=Matrix.Rotation(math.radians(g),3,'Z');T4=Matrix.Translation((rx,ry,zc))@Matrix.Rotation(math.radians(g),4,'Z');gr=mat('gris',(.12,.14,.17),.35,.8);bl=mat('blanco',(.75,.78,.82),.4,.1);O=[]
    O.append(cajap('mt',(0,.05,0),(w+.16,.09,h+.16),bl,.05,g,T4));O.append(cajap('mt',(0,.02,0),(w+.05,.09,h+.05),gr,.02,g,T4));O.append(cajap('mt',(0,.32,-.1),(.5,.5,.5),gr,.02,g,T4))
    img_turnos(M+'tu.png');O.append(pantalla('ptu',[T4@Vector(v) for v in((-w/2,-.032,-h/2),(w/2,-.032,-h/2),(w/2,-.032,h/2),(-w/2,-.032,h/2))],M+'tu.png',1.5));G['Turnos']=O
    litera(3.42,dy+.98)
    I=Image.new('RGBA',(640,150),(0,0,0,0));d=ImageDraw.Draw(I);d.text((320,78),'SALIDA',font=fuente(150,1),fill=(255,178,92,255),anchor='mm');I2=Image.new('RGB',I.size,(9,10,12));I2.paste(I,mask=I.split()[3]);I2.save(M+'sal.png');n='luzhoja_rot';pantalla(n,[(-.62,dy+1.80,1.93),(.62,dy+1.80,1.93),(.62,dy+1.80,2.22),(-.62,dy+1.80,2.22)],M+'sal.png',1.5)
    foco((-1.5,dy-3.2,2.85),(bx,by,.5),250,(1.,.92,.78),40);foco((1.0,dy-3.3,2.85),(tx,ty,1.0),230,(1.,.95,.86),36);foco((2.6,dy-1.6,2.85),(3.4,dy+.9,.4),110,(1.,.84,.64),40);foco((0,dy-.6,2.85),(0,dy+2,1.2),130,(1.,.78,.5),60)
    return G
def montar_s4(dy=0):
    reset();cache.clear();s=bpy.context.scene;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.075,.12,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.5
    if not os.path.exists(M+'lona.npz'):lona()
    casco2(dy);cr=mat('cristal',(.8,.9,1.),.06);cr.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.07
    p=pieza('Walls/WallAstra_Straight_Flat',(-4,dy,0),-90)
    for o in p:hueco(o,-3.74-1.15,-3.74+1.15,1.08,1.08+1.56)
    G=objetos4(dy);G['Puerta']=[o for o in bpy.data.objects if o.name.startswith('luzhoja') and 'rot' not in o.name];return G,cam_sala(dy)
if __name__=='__main__':
    G,c=montar_s4();B={k:caja2d(v,c) for k,v in G.items()};json.dump(B,open(M+'sala4.json','w'));s=bpy.context.scene;s.cycles.max_bounces=5;s.cycles.samples=10 if sys.argv[1]=='x' else 44;render(M+'sala4.png')
