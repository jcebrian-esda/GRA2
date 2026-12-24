"""la nave en planta: la sala 2 es el centro, la 3 a su izquierda y la 4 a su derecha"""
import sys
from sala4 import *
A15=math.radians(15);CX,CY=3.877,2.60          # centro de las puertas laterales de la sala 2
def colocar(T,f,*a):
    b=set(bpy.data.objects);r=f(*a);bpy.context.view_layer.update();n=[o for o in bpy.data.objects if o not in b]
    for o in n:o.matrix_world=T@o.matrix_world
    return r,n
R_=lambda g:Matrix.Rotation(math.radians(g),4,'Z');T_=lambda x,y,z=0:Matrix.Translation((x,y,z))
# marco de cada puerta lateral: en el, la puerta esta en y=2 y se sale hacia +y
DL=T_(-CX,CY)@R_(75)@T_(0,-2);DR=T_(CX,CY)@R_(-75)@T_(0,-2)
T3=DL@T_(0,6)@R_(180)@T_(0,-2)                 # el laboratorio, con su puerta mirando al pasillo
T4=DR@T_(0,16)                                 # el camarote, como en los cruces anteriores
def rotulo(txt,y,x=0,zc=2.07,h=.29,tope=1.62):
    """rotulo encendido; admite dos lineas y nunca llega al marco de luz"""
    L=txt.split('\n');n=max(map(len,L));W=int(92*n+56);H=128*len(L)+22;I=Image.new('RGB',(W,H),(9,10,12));d=ImageDraw.Draw(I)
    for i,t in enumerate(L):d.text((W/2,11+128*i+66),t,font=fuente(140,1),fill=(255,178,92),anchor='mm')
    f=M+'rot_%s.png'%''.join(c for c in txt.lower() if c.isalpha());I.save(f)
    hh=h*H/150;w=hh*W/H
    if w>tope:hh*=tope/w;w=tope
    q=caja('luzhoja_rotc',(x,y+.075,zc),(w,.145,hh),mat('negro3',(.008,.009,.011),.9),0)
    return [q,pantalla('luzhoja_rot',[(x-w/2,y,zc-hh/2),(x+w/2,y,zc-hh/2),(x+w/2,y,zc+hh/2),(x-w/2,y,zc+hh/2)],f,1.5)]
def puerta(txt=None,pasillo=False):
    """puerta en y=2 con su luz y su rotulo; devuelve las hojas"""
    pieza('Platforms/Door_Frame_SquareTall',(0,2,0));b=set(bpy.data.objects)
    pieza('Platforms/Door_DarkMetal',(0,2,0));pieza('Platforms/Door_DarkMetal',(2.11,2,0));luz_puerta(2)
    if txt:rotulo(txt,1.80)
    h=[o for o in bpy.data.objects if o not in b]
    if pasillo:corredor()
    return h
def corredor():
    pieza('Platforms/Platform_Simple2',(0,4,0));pieza('Platforms/Platform_Metal2',(0,4,3),volteo=True);pieza('Walls/WallAstra_Straight_Divided',(0,4,0));pieza('Walls/WallAstra_Straight',(0,4,0),180)
    pieza('Platforms/Door_Frame_SquareTall',(0,6,0));punto((0,4,2.6),46,(.62,.80,1.));caja('pl',(0,4,2.93),(1.1,.16,.04),emis('plafon',(.7,.88,1.),4),0)
def cristal_():
    g=bpy.data.materials.get('cristal')
    if not g:g=mat('cristal',(.8,.9,1.),.06);g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.07
    return g
def hub():
    """suelo, techo y paredes de la sala 2"""
    gr=mat('gris',(.12,.14,.17),.35,.8)
    for x in(-4,0,4):
        for y in(4,0,-4,-8):pieza('Platforms/Platform_Simple2',(x,y,0));pieza('Platforms/Platform_Metal2',(x,y,3),volteo=True)
    for y in(-4,-8):pieza('Walls/WallAstra_Straight_Divided',(-4,y,0));pieza('Walls/WallAstra_Straight',(4,y,0),180)
    for s in(-1,1):
        pieza('Walls/WallAstra_Straight_Flat',(s*4.45,2,0),-90)
        caja('esquina',(s*3.50,3.93,1.5),(.26,.34,3.0),gr,.05)
        # lo que va de la puerta lateral a la pared larga
        o=caja('esquina',(s*4.62,.02,1.5),(.40,.40,3.0),gr,.06);pieza('Walls/WallAstra_Straight_Flat',(s*6.70,-1.95,0),-90)
        caja('esquina',(s*6.05,-1.0,1.5),(.22,2.3,3.0),gr,.03);caja('esquina',(s*5.86,-2.02,1.5),(.34,.30,3.0),gr,.05)
    caja('cierre',(0,5.4,1.6),(12,.05,3.4),mat('negro',(.004,.004,.005),.8),0)
    for x in(-2.6,0,2.6):
        for y in(-7.4,-3.4,.9):punto((x,y,2.7),36,(.80,.86,.95))
    for x,y in((-2.0,-.2),(2.0,-.2)):caja('plaf',(x,y,2.93),(1.1,.16,.04),emis('plafon',(.7,.88,1.),4),0)
def fondo_hub():
    """la pared de la puerta por la que se llego: solo se ve al volver a cruzar la sala"""
    for x in(-4,4):pieza('Walls/WallAstra_Straight',(x,-8,0),90)
    for s in(-1,1):caja('esquina',(s*5.85,-9.80,1.5),(.80,.70,3.0),mat('gris',(.12,.14,.17),.35,.8),.06)
    colocar(T_(0,-8)@R_(180),lambda:apagar(puerta()))
def objetos2b():
    G={};gr=mat('gris',(.12,.14,.17),.35,.8);tb=mat('tablero',(.30,.33,.37),.42,.2)
    # ventana, ahora en el centro de la pared del fondo
    v=pieza('Walls/WallAstra_Straight_Window',(0,2,0),-90,nom='ventana2');v[0].scale=(1,1.25,1);me=v[0].data.copy();v[0].data=me;ig=[i for i,m in enumerate(me.materials) if m.name.startswith('M_Glass')][0]
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==ig],context='FACES');bm.to_mesh(me);bm.free()
    if not os.path.exists(M+'estrellas.png'):estrellas(M+'estrellas.png')
    pantalla('estrellas',[(-2.35,4.47,.95),(2.35,4.47,.95),(2.35,4.47,2.85),(-2.35,4.47,2.85)],M+'estrellas.png',2.4);caja('cristal',(0,4.33,1.83),(3.9,.01,1.45),cristal_(),0)
    B=bpy.data.objects.new('zv',bpy.data.meshes.new('zv'));B.data.from_pydata([(-1.86,4.05,1.18),(1.86,4.05,1.18),(1.86,4.05,2.55),(-1.86,4.05,2.55)],[],[]);bpy.context.collection.objects.link(B);G['Ventana']=[B]
    # taza
    x,y=-1.125,-.95;Q=[cilm((x,y,.80),(x,y,.85),.40,tb,v=64),cilm((x,y,.785),(x,y,.80),.38,gr,v=64),cilm((x,y,.03),(x,y,.79),.055,gr),cilm((x,y,0),(x,y,.035),.27,gr,.24,48)]
    t=pieza('Prop_Mug',(x-.03,y-.08,.85),-28,1.5,base=ES);G['Taza']=Q+t;nombre_asa((x-.03,y-.08,.85),-28,1.5)
    # maqueta sobre un zocalo bajo
    x,y=1.155,-.75;P=[caja('pedestal',(x,y,.16),(.60,.60,.26),tb,.03),caja('pedestal2',(x,y,.31),(.70,.70,.05),gr,.015),caja('zoc',(x,y,.03),(.70,.70,.06),gr,.015)];G['Maqueta']=P+sonda((x-.02,y,.335),.86,-22)
    # arcon, en el centro
    ax,ay,ag=.03,-.10,-10;ka=.72;A=pieza('Props/Prop_Chest',(ax,ay,0),ag,ka);R=Matrix.Rotation(math.radians(ag),3,'Z');f=lambda u,v,w:tuple(Vector((ax,ay,0))+R@(Vector((u,v,w))*ka))
    I=Image.new('RGB',(720,170),(150,120,62));d=ImageDraw.Draw(I);d.rectangle((8,8,711,161),outline=(70,52,24),width=5);d.text((360,88),INI,font=fuente(126,1),fill=(38,28,14),anchor='mm');I.save(M+'ini.png')
    G['Arcón']=A+[pantalla('placa',[f(*p) for p in((-.30,-.402,.20),(.30,-.402,.20),(.30,-.402,.342),(-.30,-.402,.342))],M+'ini.png',.55)]
    # registro, en la pared del fondo
    rx,ry,k=2.765,4.28,1.86;zz=1.93-1.345*k;g=-15;D=pieza('Props/Prop_AccessPoint',(rx,ry,zz),g,k);R=Matrix.Rotation(math.radians(g),3,'Z');f=lambda u,v,w:Vector((rx,ry,zz))+R@(Vector((u,v,w))*k);n=Vector((0,-.72,.69))*.012
    img_registro(M+'g.png');G['Registro']=D+[pantalla('pr',[f(*(Vector(p)+n)) for p in((-.135,-.548,1.176),(.135,-.548,1.176),(.135,-.234,1.490),(-.135,-.234,1.490))],M+'g.png',1.9)]
    foco((-.75,-3.1,2.85),(-1.05,-.95,.9),210,(1.,.90,.74),30);foco((1.0,-3.1,2.85),(1.30,-.75,.7),200,(.85,.94,1.),32);foco((.2,-2.9,2.85),(.13,-.35,.3),170,(1.,.92,.78),32);foco((2.4,1.0,2.85),(rx,ry-.8,1.8),130,(.75,.92,1.),34)
    for s in(-1,1):foco((s*2.0,.6,2.85),(s*CX,CY,1.2),150,(1.,.78,.5),58)
    return G
def apagar(h,f=.10):
    """la puerta que todavia no toca: marco y rotulo casi sin luz"""
    for o in h:
        if not o.name.startswith('luzhoja'):continue
        me=o.data.copy();o.data=me
        for i,m in enumerate(me.materials):
            if 'rotc' in o.name or not m:continue
            q=m.copy();me.materials[i]=q
            for n in q.node_tree.nodes:
                if n.type=='EMISSION':n.inputs[1].default_value*=f*2.2
                elif n.type=='BSDF_PRINCIPLED':n.inputs['Emission Strength'].default_value*=f
def sala2b(pasillos=False,apagada=True):
    hub();G=objetos2b();(hl,_)=colocar(DL,puerta,None,pasillos);(hr,_)=colocar(DR,puerta,None,pasillos)
    if apagada:apagar(hr)
    return G,hl,hr
def lab():
    b=set(bpy.data.objects);casco2(0);h=[o for o in bpy.data.objects if o not in b and o.name.startswith(('Platforms/Door_DarkMetal','luzhoja'))]
    pieza('Walls/WallAstra_Straight_Flat',(-4,0,0),-90);G=objetos3(0);return G,h
def fondo_lab():
    """la pared que el jugador ve al entrar, antes de girarse"""
    for x in(-4,0,4):pieza('Walls/WallAstra_Straight',(x,-8,0),90)
    for s in(-1,1):caja('esquina',(s*5.85,-9.80,1.5),(.80,.70,3.0),mat('gris',(.12,.14,.17),.35,.8),.06)
def camarote():
    b=set(bpy.data.objects);casco2(0);h=[o for o in bpy.data.objects if o not in b and o.name.startswith(('Platforms/Door_DarkMetal','luzhoja'))]
    for o in pieza('Walls/WallAstra_Straight_Flat',(-4,0,0),-90):hueco(o,-3.74-1.15,-3.74+1.15,1.08,1.08+1.56)
    G=objetos4(0)
    for o in [o for o in bpy.data.objects if o.name.startswith('luzhoja_rot') and o not in b]:bpy.data.objects.remove(o)
    return G,h
def limpio(w=.52):
    reset();cache.clear();s=bpy.context.scene;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.075,.12,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=w;cristal_()
    try:s.world.cycles_visibility.camera=False
    except Exception as e:print('mundo',e)
if __name__=='__main__':
    q,modo=sys.argv[1],sys.argv[2];limpio(.55 if q=='2' else .5)
    if q=='2':
        G,hl,hr=sala2b();G['Laboratorio']=[o for o in hl if o.name.startswith('luzhoja') and 'rot' not in o.name];G['Camarote']=[o for o in hr if o.name.startswith('luzhoja') and 'rot' not in o.name]
    else:
        G,h=camarote() if q=='4' else lab();G['Puerta']=[o for o in h if o.name.startswith('luzhoja') and 'rot' not in o.name]
    c=cam_sala(0);B={k:caja2d(v,c) for k,v in G.items()};n='sala%sb'%q;json.dump(B,open(M+n+'.json','w'));s=bpy.context.scene;s.cycles.max_bounces=5;s.cycles.samples=10 if modo=='x' else 44;render(M+n+'.png')
