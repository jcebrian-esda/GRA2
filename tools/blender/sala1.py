from sala import *
from PIL import Image,ImageDraw,ImageFont
W0,H0=1280,720
def emis(n,c,f):return mat(n,(0,0,0),em=c,es=f)
def fuente(s,b=False):return ImageFont.truetype('/home/claude/gra2/assets/fuentes/jetbrains-mono-%d.woff2'%(700 if b else 400),s)
def pantalla(nom,esq,img,f=2.2):
    """esq: 4 esquinas (abajo-izq, abajo-der, arriba-der, arriba-izq)"""
    me=bpy.data.meshes.new(nom);me.from_pydata([tuple(p) for p in esq],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',u) for i,u in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o);m=bpy.data.materials.new(nom);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();a=nt.nodes.new('ShaderNodeOutputMaterial');e=nt.nodes.new('ShaderNodeEmission');t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);e.inputs[1].default_value=f;nt.links.new(t.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],a.inputs[0]);me.materials.append(m);return o
def img_terminal(p):
    I=Image.new('RGB',(674,440),(4,20,30));d=ImageDraw.Draw(I);c=(95,225,245);d.rectangle((14,14,660,426),outline=c,width=5);d.text((40,34),'EXPEDIENTE',font=fuente(50,1),fill=c)
    for i in range(4):y=125+i*70;d.rectangle((40,y,250,y+26),fill=(38,105,125));d.rectangle((280,y-6,630,y+36),outline=c,width=3)
    I.save(p)
def img_registro(p):
    I=Image.new('RGB',(300,470),(4,20,30));d=ImageDraw.Draw(I);c=(95,225,245);d.rectangle((8,8,292,462),outline=c,width=5);d.text((150,56),'REGISTRO',font=fuente(46,1),fill=c,anchor='mm')
    for i,w in enumerate((230,210,240,160,0,225,240,190,120)):
        if w:d.rectangle((30,104+i*38,30+w,120+i*38),fill=(60,150,175))
    I.save(p)
def foco(loc,tgt,e,c=(.55,.85,1.),ang=38,r=.15):
    l=bpy.data.lights.new('foco','SPOT');l.energy=e;l.color=c;l.spot_size=math.radians(ang);l.spot_blend=.6;l.shadow_soft_size=r;o=bpy.data.objects.new('foco',l);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
def punto(loc,e,c):
    l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=c;l.shadow_soft_size=.18;o=bpy.data.objects.new('p',l);o.location=loc;bpy.context.collection.objects.link(o)
GEO=M+'geo/'
def mat_img(n,f,rough=.5,emi=0):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;p=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(GEO+f);nt.links.new(t.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=rough
    if emi:nt.links.new(t.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=emi
    return m
def cilm(a,b,r,m,r2=None,v=32):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler());o=bpy.context.object;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return o
def globo(c,r,tex,giro,metal):
    """globo inclinado 23,4 grados con meridiano y peana; c = punto de apoyo"""
    c=Vector(c);z=c+Vector((0,0,r*1.62));bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=r,location=z);g=bpy.context.object;g.data.materials.append(mat_img(tex,tex,.32));bpy.ops.object.shade_smooth();g.rotation_euler=(0,math.radians(23.4),0);g.rotation_mode='QUATERNION';g.rotation_quaternion=Matrix.Rotation(math.radians(23.4),4,'Y').to_quaternion()@Matrix.Rotation(math.radians(giro),4,'Z').to_quaternion()
    bpy.ops.mesh.primitive_torus_add(major_radius=r*1.10,minor_radius=r*.035,major_segments=80,location=z,rotation=(math.pi/2,0,0));t=bpy.context.object;t.data.materials.append(metal);bpy.ops.object.shade_smooth()
    e=Vector((math.sin(math.radians(23.4)),0,math.cos(math.radians(23.4))))
    return [g,t,cilm(z+e*r*.97,z+e*r*1.16,r*.035,metal),cilm(z-e*r*1.16,z-e*r*.97,r*.035,metal),cilm(c+Vector((0,0,.02)),z-Vector((0,0,r*1.08)),r*.075,metal),cilm(c,c+Vector((0,0,.028)),r*.55,metal,r*.46)]
def satelite(c,k,giro,metal):
    c=Vector(c);O=[];oro=mat('oro',(.72,.46,.13),.28,.9);pan=mat('panel',(.02,.05,.16),.18,.4);bl=mat('blanco',(.75,.78,.82),.4,.1);u=c+Vector((0,0,.40*k));Q=Matrix.Rotation(math.radians(giro),4,'Z')@Matrix.Rotation(math.radians(-14),4,'Y');T_=Matrix.Translation(u)@Q
    def w(v):return T_@Vector([x*k for x in v])
    def cj(v,dm,m):
        o=caja('sat',(0,0,0),[x*k for x in dm],m,.004);o.matrix_world=T_@Matrix.Translation(Vector([x*k for x in v]));O.append(o)
    cj((0,0,0),(.15,.15,.21),oro);cj((0,0,.115),(.12,.12,.02),bl)
    for s in(-1,1):
        O.append(cilm(w((s*.07,0,0)),w((s*.15,0,0)),.008*k,metal))
        for j in range(3):cj((s*(.215+j*.128),0,0),(.12,.012,.17),pan);[cj((s*(.215+j*.128),-.0075,z_),(.118,.002,.004),bl) for z_ in(-.045,.0,.045)]
    O.append(cilm(w((0,0,.125)),w((0,-.02,.20)),.009*k,metal));O.append(cilm(w((0,-.02,.19)),w((0,-.055,.255)),.02*k,bl,.085*k))
    O.append(cilm(c+Vector((0,0,.02)),u-Vector((0,0,.10*k)),.009*k,metal));O.append(cilm(c,c+Vector((0,0,.022)),.09*k,metal,.075*k));return O
def luz_puerta(y):
    """la luz va en las hojas: sube con ellas y no deja marco suelto en el hueco"""
    am=emis('ambar',(1.,.55,.12),4);n='luzhoja%d'%round(y)
    for x in(-1.24,1.24):caja(n,(x,y-.108,1.36),(.045,.02,2.72),am,0)
    caja(n,(0,y-.108,2.72),(2.525,.02,.045),am,0)
def mesa_mapas(mx,my,g):
    I=pieza('Prop_Desk_Small',(mx,my,0),g,base=ES);R=Matrix.Rotation(math.radians(g),3,'Z');metal=mat('laton',(.55,.42,.22),.3,.95);gris=mat('gris',(.12,.14,.17),.35,.8)
    en=lambda x,y,z=0.:tuple(Vector((mx,my,.945))+R@Vector((x,y,0))+Vector((0,0,z)))
    # mapa de pantalla, de pie al fondo de la mesa
    w,h=1.16,.62;y=.34;I+=[pantalla('mapa',[en(-w/2+.02,y,.09),en(w/2+.02,y,.09),en(w/2+.02,y+.05,.09+h),en(-w/2+.02,y+.05,.09+h)],GEO+'mapa_pantalla.png',1.25)]
    o=caja('marco_mapa',en(.02,y+.045,.09+h/2),(w+.05,.03,h+.05),gris,.01);o.rotation_euler=(-.08,0,math.radians(g));I.append(o);I.append(cilm(en(-.3,y+.05,0),en(-.3,y+.05,.12),.018,gris));I.append(cilm(en(.34,y+.05,0),en(.34,y+.05,.12),.018,gris))
    I+=globo(en(-.74,-.02),.205,'globo_a.png',-100,metal);I+=globo(en(-.34,-.16),.115,'globo_b.png',-150,metal)
    I+=satelite(en(.64,-.04),.80,g-20,gris)
    # mapa de papel que cae por el borde y rollos
    P=[];nx=14;ny=22
    for j in range(ny+1):
        v=j/ny;s=v*.62
        for i in range(nx+1):
            x=.02+(i/nx)*.62-.10;yy=-.02-s if s<.44 else -.46-.03*math.sin(min(1,(s-.44)/.05)*1.57);zz=.006 if s<.44 else .006-(s-.44)*.96;P.append(en(x,yy,zz+.002*math.sin(i*.9+j*.5)))
    me=bpy.data.meshes.new('papel');me.from_pydata(P,[],[(j*(nx+1)+i,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1,j*(nx+1)+i+1) for j in range(ny) for i in range(nx)]);uv=me.uv_layers.new()
    for l in me.loops:i=l.vertex_index;uv.data[l.index].uv=((i%(nx+1))/nx,1-(i//(nx+1))/ny)
    me.shade_smooth();o=bpy.data.objects.new('papel',me);bpy.context.collection.objects.link(o);me.materials.append(mat_img('papel','mapa_papel.png',.8));I.append(o)
    pap=mat('rollo',(.72,.64,.48),.8)
    for x0,y0,z0,l,a in((.30,.12,.034,.52,8),(.33,.20,.034,.46,-5),(.31,.16,.092,.48,3)):
        c=Vector(en(x0,y0,z0));dv=R@Vector((math.cos(math.radians(a)),math.sin(math.radians(a)),0))*l/2;I.append(cilm(c-dv,c+dv,.032,pap));I.append(cilm(c-dv*.08,c+dv*.08,.034,mat('cinta',(.45,.10,.07),.6)))
    return I
def cam_sala(dy):
    c=camara((W0,H0));c.data.lens=27;c.location=(0,-5.7+dy,1.72);c.rotation_euler=(Vector((0,dy,1.22))-c.location).to_track_quat('-Z','Y').to_euler();return c
def montar():
    reset();s=bpy.context.scene;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.075,.12,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    for x in(-4,0,4):
        for y in(0,-4,-8):pieza('Platforms/Platform_Simple2',(x,y,0));pieza('Platforms/Platform_Metal2',(x,y,3),volteo=True)
    for y in(0,-4):pieza('Walls/WallAstra_Straight_Divided',(-4,y,0));pieza('Walls/WallAstra_Straight',(4,y,0),180)
    for x in(-4,4):pieza('Walls/WallAstra_Straight_Flat',(x,0,0),-90)
    pieza('Platforms/Door_Frame_SquareTall',(0,2,0))
    G={'Puerta':pieza('Platforms/Door_DarkMetal',(0,2,0))+pieza('Platforms/Door_DarkMetal',(2.11,2,0))}
    # luz de la puerta: franja vertical en la junta y dintel
    luz_puerta(2)
    mx,my=-2.30,.05;G['Mapas']=mesa_mapas(mx,my,14)
    # terminal: de frente, con su pantalla mirando al jugador
    tx,ty,tg=1.36,-1.0,-16;T_=pieza('Props/Prop_Computer',(tx,ty,0),tg,1.);R=Matrix.Rotation(math.radians(tg),3,'Z');f=lambda x,y,z:Vector((tx,ty,0))+R@Vector((x,y,z))
    n=Vector((0,-.72,.69))*.012;img_terminal(M+'t.png');q=[(-.315,-.205,1.300),(.315,-.205,1.300),(.315,.060,1.568),(-.315,.060,1.568)];G['Terminal']=T_+[pantalla('pt',[f(*(Vector(p)+n)) for p in q],M+'t.png',1.6)]
    # registro: panel de pared, con la pantalla mirando al jugador
    rx,ry,k=3.62,1.30,1.95;zz=1.62-1.345*k;D=pieza('Props/Prop_AccessPoint',(rx,ry,zz),-27,k);R=Matrix.Rotation(math.radians(-27),3,'Z');f=lambda x,y,z:Vector((rx,ry,zz))+R@(Vector((x,y,z))*k)
    img_registro(M+'g.png');q=[(-.135,-.548,1.176),(.135,-.548,1.176),(.135,-.234,1.490),(-.135,-.234,1.490)];G['Registro']=D+[pantalla('pr',[f(*(Vector(p)+n*1.0)) for p in q],M+'g.png',1.9)]
    # luz general y un foco por objeto
    for x in(-3.2,0,3.2):
        for y in(-3.4,.4):punto((x,y,2.7),34,(.62,.80,1.));
    for x,y in((-2.4,-.2),(1.9,-.9)):caja('plaf',(x,y,2.93),(1.1,.16,.04),emis('plafon',(.7,.88,1.),4),0)
    foco((-1.9,-2.0,2.85),(mx,my,.95),260,(.8,.93,1.),44);foco((1.0,-3.0,2.85),(tx,ty,1.0),190,(.75,.92,1.),34);foco((2.9,-1.0,2.85),(rx,ry-.8,1.6),150,(.75,.92,1.),34);foco((0,-.6,2.85),(0,2,1.2),130,(1.,.78,.5),60)
    punto((-4.6,1.0,2.3),36,(1.,.55,.13))
    return G,cam_sala(0)
if __name__=='__main__':
    G,c=montar();B={k:caja2d(v,c) for k,v in G.items()};
    B['Puerta']=caja2d([o for o in bpy.data.objects if o.name.startswith(('luzhoja',))],c);json.dump(B,open(M+'sala1.json','w'))
    for k,b in B.items():print('CAJA',k,[round(x,3) for x in b])
    s=bpy.context.scene;s.cycles.use_light_tree=True;s.cycles.max_bounces=3;p=sys.argv[1]
    if p=='x':s.cycles.samples=8
    else:s.cycles.samples=40
    render(M+'sala1.png')
