# AetherDrift — estúdio (Blender): peças comuns. Usa os modelos/texturas Poly Haven (CC0) guardados no AcheMe-Estudio (fora do repositório).
import bpy,sys,os,math,random
import numpy as np
from mathutils import Vector,Matrix
R='C:/Users/Minhoca/Projetos/AcheMe-Estudio/'
def zerar(amostras=48):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
    for d in p.devices:d.use=d.type=='OPTIX'
    s.cycles.device='GPU';s.cycles.samples=amostras;s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.render.film_transparent=True;s.render.use_persistent_data=True
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='8';s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);return s
def importar(m):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=R+f'modelos/{m}/{m}.gltf');n=[o for o in bpy.data.objects if o not in a];r=[]
    bpy.context.view_layer.update()
    for o in n:
        if o.type!='MESH':continue
        me=o.data.copy();me.transform(o.matrix_world);r.append((o.name,me))
    for o in n:bpy.data.objects.remove(o)
    return r
def limites(me):
    v=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);return v.min(0),v.max(0)
def mat_tex(id,m,tinta=(1,1,1)):
    mt=bpy.data.materials.new(id);mt.use_nodes=True;N=mt.node_tree.nodes;L=mt.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.9
    tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/m,)*3;L.new(tc.outputs['Object'],mp.inputs[0])
    n=N.new('ShaderNodeTexImage');n.image=bpy.data.images.load(R+f'texturas/{id}/cor.jpg');n.projection='BOX';L.new(mp.outputs[0],n.inputs[0]);L.new(n.outputs[0],b.inputs['Base Color']);return mt
def mat_normal(centro=None,vol=.0,eixo=1.):
    """material que pinta a direção da superfície vista pela câmera; vol = quanto a direção segue o volume da copa"""
    mt=bpy.data.materials.new('normal');mt.use_nodes=True;N=mt.node_tree.nodes;L=mt.node_tree.links;N.clear()
    g=N.new('ShaderNodeNewGeometry');v=g.outputs['Normal']
    if centro is not None:
        s=N.new('ShaderNodeVectorMath');s.operation='SUBTRACT';L.new(g.outputs['Position'],s.inputs[0]);s.inputs[1].default_value=centro
        k=N.new('ShaderNodeVectorMath');k.operation='MULTIPLY';L.new(s.outputs[0],k.inputs[0]);k.inputs[1].default_value=(1,1,eixo)
        n=N.new('ShaderNodeVectorMath');n.operation='NORMALIZE';L.new(k.outputs[0],n.inputs[0])
        e=N.new('ShaderNodeVectorMath');e.operation='SCALE';L.new(n.outputs[0],e.inputs[0]);e.inputs['Scale'].default_value=vol
        a=N.new('ShaderNodeVectorMath');a.operation='SCALE';L.new(v,a.inputs[0]);a.inputs['Scale'].default_value=1-vol
        q=N.new('ShaderNodeVectorMath');q.operation='ADD';L.new(e.outputs[0],q.inputs[0]);L.new(a.outputs[0],q.inputs[1]);z=N.new('ShaderNodeVectorMath');z.operation='NORMALIZE';L.new(q.outputs[0],z.inputs[0]);v=z.outputs[0]
    t=N.new('ShaderNodeVectorTransform');t.vector_type='NORMAL';t.convert_from='WORLD';t.convert_to='CAMERA';L.new(v,t.inputs[0])
    m=N.new('ShaderNodeVectorMath');m.operation='MULTIPLY_ADD';L.new(t.outputs[0],m.inputs[0]);m.inputs[1].default_value=(.5,.5,-.5);m.inputs[2].default_value=(.5,.5,.5)
    em=N.new('ShaderNodeEmission');L.new(m.outputs[0],em.inputs[0]);o=N.new('ShaderNodeOutputMaterial');L.new(em.outputs[0],o.inputs[0]);return mt
def camera():
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.clip_end=1000;o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o;return o
def foto(arq,w,h,normal=None):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.render.filepath=arq;bpy.context.view_layer.material_override=normal
    s.view_settings.view_transform='Raw' if normal else 'Standard';bpy.ops.render.render(write_still=True)
def por(me,mat):
    o=bpy.data.objects.new('o',me);o.matrix_world=mat;bpy.context.scene.collection.objects.link(o);return o
