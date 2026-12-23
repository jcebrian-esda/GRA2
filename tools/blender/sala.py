import sys;sys.path.insert(0,'/home/claude/m')
from esc import *
import json
from bpy_extras.object_utils import world_to_camera_view
K0='/home/claude/m/uni/_formatos_no_usados/';MG=K0+'MegaKit/glTF/';ES=K0+'EssentialsKit/glTF/'
cache={}
def pieza(f,pos,giro=0,esc=1.,nom=None,base=MG,volteo=False):
    """pos en metros, Z arriba, mirando desde -Y. giro 0 = frente del modelo hacia la camara"""
    k=base+f
    if k not in cache:
        b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=k+'.gltf');n=[o for o in bpy.data.objects if o not in b];P=bpy.data.objects.new('p_'+f,None)
        ms=[]
        for o in n:
            if o.type=='MESH' and not o.name.startswith('Icosphere'):
                o.data.transform(o.matrix_world);ms.append((o.data))
        for o in n:bpy.data.objects.remove(o)
        bpy.data.objects.remove(P);cache[k]=ms
    R=[]
    for me in cache[k]:
        o=bpy.data.objects.new(nom or f,me);bpy.context.collection.objects.link(o);o.rotation_euler=(math.pi if volteo else 0,0,math.radians(giro));o.location=pos;o.scale=(esc,)*3;R.append(o)
    return R
def caja2d(obs,cam):
    s=bpy.context.scene;bpy.context.view_layer.update();P=[world_to_camera_view(s,cam,o.matrix_world@v.co) for o in obs for v in o.data.vertices];x=[p.x for p in P];y=[1-p.y for p in P];return min(x),min(y),max(x),max(y)
def dim(f,base=MG):
    o=pieza(f,(0,0,0),0,base=base);bpy.context.view_layer.update();P=np.array([o_.matrix_world@v.co for o_ in o for v in o_.data.vertices]);[bpy.data.objects.remove(q) for q in o];return P.min(0).round(2),P.max(0).round(2)
if __name__=='__main__' and sys.argv[1]=='dim':
    reset()
    for b,f in((MG,'Props/Prop_Computer'),(MG,'Props/Prop_AccessPoint'),(ES,'Prop_Desk_Medium'),(ES,'Prop_Desk_L'),(ES,'Prop_Desk_Small'),(ES,'Prop_Syringe'),(ES,'Prop_HealthPack_Tube'),(ES,'Prop_HealthPack'),(ES,'Prop_KeyCard'),(MG,'Props/Prop_ItemHolder'),(MG,'Props/Prop_Light_Small'),(MG,'Props/Prop_Light_Floor'),(MG,'Platforms/Door_Frame_SquareTall'),(MG,'Platforms/Door_DarkMetal'),(MG,'Walls/WallAstra_Straight'),(MG,'Walls/WallAstra_Straight_Flat'),(MG,'Walls/WallAstra_Straight_Divided'),(MG,'Platforms/Platform_Simple2'),(MG,'Platforms/Platform_Metal2'),(MG,'Props/Prop_Light_Wide'),(ES,'Prop_Barrel2_Open'),(MG,'Walls/BottomMetal_Straight'),(ES,'Prop_Shelves_ThinShort')):
        print(f,*dim(f,b))
