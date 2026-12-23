# blender -b --factory-startup -P chao.py -- <pasta> rocha    ladrilhos que se repetem sem emenda, vistos de cima
import sys,os;sys.path.insert(0,os.path.dirname(__file__));from base import *
P,*T=sys.argv[sys.argv.index('--')+1:]
for t in T:
    s=zerar(48);rn=random.Random(3);L=8.
    def espalha(ms,n,emin,emax,z,inclina,L=L,ry=0):
        for i in range(n):
            x,y=rn.uniform(0,L),rn.uniform(0,L);m=rn.choice(ms);k=rn.uniform(emin,emax);g=Matrix.Rotation(rn.uniform(-inclina,inclina),4,'X')@Matrix.Rotation(rn.uniform(-inclina,inclina),4,'Y')@Matrix.Rotation(rn.choice((0,math.pi)) + rn.uniform(-.35,.35) if ry else rn.uniform(0,6.28),4,'Z')
            zz=z+rn.uniform(-.3,.3) if ry else z
            for dx in(-L,0,L):
                for dy in(-L,0,L):
                    if -2.5*k<x+dx<L+2.5*k and -2.5*k<y+dy<L+2.5*k:por(m,Matrix.Translation((x+dx,y+dy,zz))@g@Matrix.Scale(k,4))
    if t=='rocha':
        ms=[]
        for q in('rock_face_01','rock_face_02'):
            for n,m in importar(q):
                a,b=limites(m);d=b-a;print('ROCHA',n,[round(float(x),2) for x in d],len(m.polygons));c=(a+b)/2;m.transform(Matrix.Translation(-Vector(c)))
                if d[1]<d[2]:m.transform(Matrix.Rotation(-math.pi/2,4,'X'))   # parede em pé -> deitada, virada para a câmera
                m.transform(Matrix.Scale(1/max(d),4));ms.append(m)
        espalha(ms,46,3.2,5.4,0,.22,ry=1)
        bpy.ops.mesh.primitive_plane_add(size=40,location=(4,4,-1.2));bpy.context.object.data.materials.append(mat_tex('rocks_ground_02',4))
    cam=camera();cam.location=(L/2,L/2,30);cam.data.ortho_scale=L;s.render.film_transparent=False
    foto(f'{P}/{t}_c.png',768,768);foto(f'{P}/{t}_n.png',768,768,mat_normal())
