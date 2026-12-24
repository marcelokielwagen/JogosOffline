# Ícone do app em 3D.  blender -b --python icone-blender.py -- <pecas|controle|alavanca|dado|carta|play> saida.png <tamanho> <amostras> [afastamento 1.28 = versão Android]
import bpy,sys,math
from mathutils import Vector
nome,saida,tam,am=sys.argv[sys.argv.index('--')+1:][:4]; tam=int(tam); am=int(am)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context.collection
def cor(h):
    h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(h,r=.28,metal=0,trans=0,coat=.5,emi=0,ior=1.45):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=cor(h); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.06; b.inputs['IOR'].default_value=ior
    if emi: b.inputs['Emission Color'].default_value=cor(h); b.inputs['Emission Strength'].default_value=emi
    return m
def degrade(a,b,forca=.35):  # fundo em degrade vertical (a em cima, b embaixo)
    m=mat(a,.7,coat=0); nt=m.node_tree; P=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); mr=nt.nodes.new('ShaderNodeMapRange'); r=nt.nodes.new('ShaderNodeValToRGB')
    mr.inputs[1].default_value=-2.2; mr.inputs[2].default_value=2.2
    r.color_ramp.elements[0].color=cor(b); r.color_ramp.elements[1].color=cor(a)
    nt.links.new(tc.outputs['Object'],sp.inputs[0]); nt.links.new(sp.outputs['Y'],mr.inputs[0]); nt.links.new(mr.outputs[0],r.inputs[0])
    nt.links.new(r.outputs[0],P.inputs['Base Color']); nt.links.new(r.outputs[0],P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value=forca
    return m
def fim(o,m,pai=None):
    o.data.materials.append(m)
    if pai: o.parent=pai
    if o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    return o
def vazio(rot=(0,0,0),loc=(0,0,0),e=1):
    o=bpy.data.objects.new('v',None); C.objects.link(o); o.rotation_euler=[math.radians(a) for a in rot]; o.location=loc; o.scale=(e,)*3; return o
def caixa(d,loc,m,bev=.15,pai=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=[math.radians(a) for a in rot]); o=bpy.context.object; o.scale=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=10; b.limit_method='NONE'; return fim(o,m,pai)
def bola(r,loc,m,pai=None,esc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=96,ring_count=48); o=bpy.context.object; o.scale=esc; return fim(o,m,pai)
def cil(r,h,loc,m,pai=None,bev=.05,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,vertices=128,rotation=[math.radians(a) for a in rot]); o=bpy.context.object
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=8; b.angle_limit=math.radians(50); return fim(o,m,pai)
def forma(pts,h,bev,loc,m,pai=None,suave=False,esc=1,rot=(0,0,0)):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=h; c.bevel_depth=bev; c.bevel_resolution=8; c.resolution_u=24
    if suave:
        s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts): p.co=(q[0]*esc,q[1]*esc,0); p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts): p.co=(q[0]*esc,q[1]*esc,0,1)
    s.use_cyclic_u=True; o=bpy.data.objects.new('f',c); C.objects.link(o); o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]
    o.data.materials.append(m); o.parent=pai; return o
def arred(pts,r,n=10):  # poligono com cantos arredondados
    out=[];k=len(pts)
    for i in range(k):
        p=Vector(pts[i]);a=(Vector(pts[i-1])-p).normalized();b=(Vector(pts[(i+1)%k])-p).normalized();A=p+a*r;B=p+b*r
        for j in range(n+1):
            t=j/n; out.append(tuple((1-t)**2*A+2*t*(1-t)*p+t*t*B))
    return out
def coracao(e=1,n=120):
    return [(e*16*math.sin(t)**3/16, e*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2)/16) for t in [.42+(2.36)*i/14 for i in range(15)]+[2*math.pi-.42-(2.36)*(14-i)/14 for i in range(15)]]
def estrela(R=1,r=.52): return arred([((R if i%2==0 else r)*math.cos(math.pi/2+i*math.pi/5),(R if i%2==0 else r)*math.sin(math.pi/2+i*math.pi/5)) for i in range(10)],.14)
def gota(n=24): return [(.72*math.sin(t)*math.sin(t/2)**1.3, .92*math.cos(t)) for t in [.5+(2*math.pi-1)*i/n for i in range(n+1)]]
tri=lambda s:arred([(-.62*s,.8*s),(-.62*s,-.8*s),(.82*s,0)],.26*s)
mais=lambda a,b:arred([(-a,b),(-a,a),(-b,a),(-b,-a),(-a,-a),(-a,-b),(a,-b),(a,-a),(b,-a),(b,a),(a,a),(a,b)][:0] or [(-a,b),(a,b),(a,a),(b,a),(b,-a),(a,-a),(a,-b),(-a,-b),(-a,-a),(-b,-a),(-b,a),(-a,a)],.07)
def fundo(a,b,f=.35):
    bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,-.75)); return fim(bpy.context.object,degrade(a,b,f))
creme='#fff3df'
if nome=='controle':
    fundo('#ff8a5c','#f0425c'); v=vazio((-20,-12,-12),(0,.06,.2),.99)
    m=mat(creme,.25); esc=mat('#3a2b33',.35)
    P=[(0,.62),(.75,.72),(1.28,.55),(1.58,-.05),(1.62,-.78),(1.22,-.98),(.82,-.62),(.45,-.36),(0,-.33)]
    P=P+[(-x,y) for x,y in P[-2:0:-1]]
    forma(P,.12,.24,(0,0,0),m,v,True)
    forma(mais(.13,.4),.05,.04,(-.86,.18,.38),esc,v)
    for (x,y),h in zip([(0,.27),(.27,0),(0,-.27),(-.27,0)],['#ffc53d','#ff5470','#2fbf9b','#4aa8ff']): cil(.15,.16,(.88+x,.18+y,.42),mat(h,.2),v,.05)
    for x in(-.4,.4): cil(.25,.08,(x,-.2,.37),esc,v,.04); cil(.19,.2,(x,-.2,.46),mat('#5a4650',.3),v,.07)
    forma(tri(.17),.03,.02,(0,.3,.39),mat('#ff5470',.3),v)
if nome=='pecas':
    fundo('#ffe9c4','#ffc98a',.2); v=vazio((-14,12,-7),(0,.03,.1),1.2); b=mat('#fffaf0',.25)
    G=gota();K=coracao();SU=[G,K]
    for x,y,h,f,e in[(-1,1,'#1fa58a',G,.44),(1,1,'#ff5a4e',K,.42),(-1,-1,'#ffb11f',estrela(),.52),(1,-1,'#3f7ff0',tri(1),.46)]:
        caixa((1.42,1.42,.6),(x*.8,y*.8,0),mat(h,.2,coat=.9),.27,v); forma(f,.05,.05,(x*.8,y*.8-(.03 if f is not None else 0),.32),b,v,esc=e,suave=f in SU)
if nome=='alavanca':
    fundo('#38c7b4','#0e8f8a'); v=vazio((-52,0,-12),(-.12,-.72,.3),.93)
    caixa((2.5,2.1,.62),(0,0,0),mat(creme,.25),.24,v)
    cil(.62,.12,(-.15,.1,.36),mat('#3a2b33',.35),v,.05); bola(.42,(-.15,.1,.36),mat('#3a2b33',.3),v,(1,1,.55))
    cil(.13,1.6,(-.15,.1,1.15),mat('#e8ecef',.12,metal=1),v,.02); bola(.66,(-.15,.1,2.15),mat('#f0303f',.12,coat=1),v)
    for x,y,h in[(.88,.35,'#ffc02e'),(.88,-.5,'#ff7a2e')]: cil(.24,.2,(x,y,.38),mat(h,.18),v,.08)
if nome=='dado':
    fundo('#ffc94a','#ff8f2b'); v=vazio((-32,32,-9),(0,0,.4),1.14); L=1.95; h=L/2
    caixa((L,L,L),(0,0,0),mat('#fffaf2',.18,coat=.9),.36,v); k=mat('#ff4a5c',.25); e=mat('#40303a',.3)
    forma(tri(.62),.03,.05,(.02,0,h),k,v)
    for x,y in[(-.42,.42),(.42,-.42),(0,0)]: bola(.19,(-h,x,y),e,v,(.3,1,1))
    for x in(-.42,.42):
        for y in(-.42,.42): bola(.19,(x,h,y),e,v,(1,.3,1)); bola(.19,(x,-h,y),e,v,(1,.3,1))
if nome=='carta':
    fundo('#2fa36b','#13693f'); 
    for a,x,z in[(17,-.62,-.25),(-1,-.12,0)]:
        v=vazio((-8,8,a),(x,.0,z)); caixa((1.9,2.65,.1),(0,0,0),mat('#fffaf0',.3),.045,v) if 0 else forma(arred([(-.98,1.36),(-.98,-1.36),(.98,-1.36),(.98,1.36)],.24),.03,.02,(0,0,0),mat('#fffaf0',.3),v)
        if a<0 : forma(coracao(),.05,.07,(0,.06,.09),mat('#ee2f46',.15,coat=1),v,esc=.62,suave=True)
        else: forma(coracao(),.02,.01,(-.66,.98,.05),mat('#ee2f46',.3),v,esc=.2,suave=True)
    bola(.66,(.98,-.88,.5),mat('#ffb81f',.16,metal=.55,coat=1),None)
if nome=='play':
    fundo('#ffe6d2','#ffbfae',.2); v=vazio((-12,-20,0),(-.2,0,.35),1.22)
    cs=[('#ffb52e',-.42,-.5),('#ff5b58',0,0),('#22d3b6',.42,.5)]
    for h,x,z in cs: forma(tri(1.36),.05,.13,(x,0,z),mat(h,.06,trans=.3,coat=1,ior=1.25),v)
def luz(loc,t,e,c='#ffffff'):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.size=t; d.color=cor(c)[:3]; o=bpy.data.objects.new('l',d); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
luz((-3.5,5,6),3.2,430,'#fff4e4'); luz((5,1,5),4,130,'#eaf3ff'); luz((0,-6,3),3,60,'#ffe3d0')
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.94,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
c=bpy.data.cameras.new('c'); c.lens=70; o=bpy.data.objects.new('c',c); C.objects.link(o); o.location=(0,0,9.2*(float(sys.argv[-1]) if sys.argv[-1].startswith("1.") else 1)); S.camera=o
S.render.engine='CYCLES'; S.cycles.samples=am; S.cycles.use_denoising=True; S.view_settings.view_transform='Standard'
p=bpy.context.preferences.addons['cycles'].preferences
try:
    p.compute_device_type='OPTIX'; p.get_devices(); [setattr(d,'use',d.type=='OPTIX') for d in p.devices]; S.cycles.device='GPU'
except Exception as e: print('cpu',e)
S.render.resolution_x=S.render.resolution_y=tam; S.render.filepath=saida; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGB'
bpy.ops.render.render(write_still=True)
