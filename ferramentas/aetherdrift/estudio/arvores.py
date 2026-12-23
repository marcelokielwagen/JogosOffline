# blender -b --factory-startup -P arvores.py -- <pasta> especie...   fotografa cada árvore de 5 alturas (cor e direção da superfície)
import sys,os;sys.path.insert(0,os.path.dirname(__file__));from base import *
P,*ESP=sys.argv[sys.argv.index('--')+1:];W,H=256,384;ANG=[0,22,45,67,88]
def galhada(mod,fator,forma,n,esc,rn,tronco,alt,miolo=None):
    """copa feita de ramos de verdade (arbusto fotografado) espalhados num volume; tronco com casca"""
    ms=importar(mod);ms.sort(key=lambda q:-len(q[1].polygons));ms=[m for _,m in ms[:4]]
    for m in ms:
        a,b=limites(m);m.transform(Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]-(b[2]-a[2])*.35)));m.transform(Matrix.Scale(1/max(b-a),4))
    for i in range(n):
        d=Vector((rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1))).normalized();p=forma(d,rn);kk=(1.15-p.z/11.5) if mod=='fir_sapling' else 1;z=Vector((d.x,d.y,d.z*.6+.45)).to_track_quat('Z','Y').to_matrix().to_4x4()
        por(rn.choice(ms),Matrix.Translation(p)@z@Matrix.Rotation(rn.uniform(0,6.28),4,'Z')@Matrix.Scale(kk*esc*rn.uniform(.75,1.25),4))
    if miolo:   # escuro por dentro: não se vê através da copa
        mt=bpy.data.materials.new('miolo');mt.use_nodes=True;mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.02,.03,.012,1)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);o=bpy.context.object;o.matrix_world=Matrix.Translation((0,0,miolo[2]))@Matrix.Diagonal((miolo[0],miolo[0],miolo[1],1));o.data.materials.append(mt)
    if tronco:tronco_galhos(rn,tronco,alt)
def tronco_galhos(rn,tronco,alt,galhos=8):
    casca=bpy.data.materials.new('casca');casca.use_nodes=True;casca.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.085,.066,.05,1)
    def tubo(a,b,r1,r2):
        bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r1,radius2=r2,depth=(b-a).length);o=bpy.context.object;o.matrix_world=Matrix.Translation((a+b)/2)@(b-a).to_track_quat('Z','Y').to_matrix().to_4x4();o.data.materials.append(casca)
    tubo(Vector((0,0,0)),Vector((0,0,alt*.55)),tronco,tronco*.5)
    for i in range(galhos):
        a=i*2.4;h=alt*rn.uniform(.22,.45);tubo(Vector((0,0,h)),Vector((math.cos(a)*alt*.2,math.sin(a)*alt*.2,h+alt*.24)),tronco*.42,tronco*.1)
def montar(e,rn):
    if e in('abeto','pinheiro'):   # árvore adulta: mudas de verdade empilhadas em andares, cada vez menores
        l=[m for _,m in importar('fir_sapling' if e=='abeto' else 'pine_sapling_small')]
        for m in l:   # centro = pé do tronco
            a,b=limites(m);v=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',v);v=v.reshape(-1,3);c=v[v[:,2]<a[2]+.03*(b[2]-a[2])].mean(0)
            m.transform(Matrix.Translation((-c[0],-c[1],-a[2])));m.transform(Matrix.Scale(1/(b[2]-a[2]),4))
        if e=='abeto':
            tronco_galhos(rn,.16,10,0);n=26
            for i in range(n):
                t=i/(n-1);z=.5+8.2*t;k=(1-t)**.8*3.5+1.15
                por(l[i%3],Matrix.Translation((0,0,z-k*.22))@Matrix.Rotation(i*2.4,4,'Z')@Matrix.Diagonal((k*1.12,k*1.12,k*.8,1)))
            return .72,.45
        tronco_galhos(rn,.2,10,4)
        for i in range(24):
            t=i/23;a=i*2.4;z=3.6+4.9*t;r=1.35*math.sin(math.pi*min(1,.25+t*.75));k=rn.uniform(2.1,2.9)
            por(l[i%3],Matrix.Translation((math.cos(a)*r,math.sin(a)*r,z-.4))@Matrix.Rotation(.5*r/1.35,4,Vector((-math.sin(a),math.cos(a),0)))@Matrix.Rotation(i*1.7,4,'Z')@Matrix.Diagonal((k*1.15,k*1.15,k*.75,1)))
        return .72,.7
    if e=='folhosa':
        def f(d,rn):
            # copa de verdade: grupos de folhas em volta dos galhos, com vãos entre eles
            i=int(rn.random()*17);a=i*2.4;t=(i+.5)/17;z=3.5+5.6*t;R=2.7*math.sin(math.pi*(.2+.74*t))**.8*(.72+.5*((i*7)%5)/4);k=(1.5-.5*t)*(.75+.4*((i*3)%4)/3)*rn.uniform(.55,1)**.5
            return Vector((math.cos(a)*R+d.x*k,math.sin(a)*R+d.y*k,z+d.z*k*.72))
        galhada('shrub_01',1,f,1500,1.45,rn,.28,8,(2.1,2.1,5.5));return .72,.8
    if e=='oliveira':
        def f(d,rn):
            i=int(rn.random()*13);a=i*2.4;t=(i+.5)/13;R=2.2*math.sin(math.pi*(.22+.72*t))*(.75+.45*((i*7)%5)/4);k=(.8+.45*((i*3)%4)/3)*rn.uniform(.5,1)**.5
            return Vector((math.cos(a)*R+d.x*k,math.sin(a)*R+d.y*k,2.5+2.9*t+d.z*k*.62))
        galhada('shrub_02',1,f,900,1.1,rn,.34,5,(1.6,1.1,3.7));return .68,.8
    if e=='cipreste':
        def f(d,rn):
            z=rn.random()**1.15;r=(1-z)**.8*min(1,z*7+.3)*1.05*rn.uniform(.7,1.05);a=rn.uniform(0,6.283);return Vector((math.cos(a)*r,math.sin(a)*r,.4+z*10.4))
        galhada('fir_sapling',1,f,420,1.0,rn,0,8,(.42,3.6,4.2));return .7,.12
for e in ESP:
    s=zerar(28);rn=random.Random(5);vol,eixo=montar(e,rn);bpy.context.view_layer.update()
    v=[]
    for o in s.objects:
        if o.type=='MESH':a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3)[::max(1,len(o.data.vertices)//4000)];M=np.array(o.matrix_world);v.append(a@M[:3,:3].T+M[:3,3])
    v=np.concatenate(v);alt=float(np.percentile(v[:,2],99.95))+.02;r=float(np.percentile(np.hypot(v[:,0],v[:,1]),99.7));print('ARVORE',e,'altura',round(alt,3),'raio',round(r,3),'razao',round(r/alt,3))
    nm=mat_normal((0,0,alt*(.55 if e in('folhosa','oliveira') else .3)),vol,eixo);cam=camera()
    for i,g in enumerate(ANG):
        g=math.radians(g);h=alt*math.cos(g)+2*r*math.sin(g);larg=2*r;d=Vector((0,-math.cos(g),math.sin(g)));cam.matrix_world=Matrix.Translation(Vector((0,0,alt/2))+d*50)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
        # quadro sempre W x H: o pixel não quadrado compensa a proporção
        s.render.pixel_aspect_x=1;s.render.pixel_aspect_y=1;k=(h/H)/(larg/W)
        if k>=1:s.render.pixel_aspect_y=k
        else:s.render.pixel_aspect_x=1/k
        cam.data.sensor_fit='HORIZONTAL';cam.data.ortho_scale=larg
        foto(f'{P}/{e}_{i}_c.png',W,H);foto(f'{P}/{e}_{i}_n.png',W,H,nm)
