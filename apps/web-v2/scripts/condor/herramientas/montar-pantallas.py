# Monta capturas reales en las pantallas verdes de una foto. uso: montar.py foto salida captura1 [captura2…] (de izquierda a derecha)
import sys,numpy as np
from PIL import Image,ImageFilter
src,out,*caps=sys.argv[1:]
im=Image.open(src).convert('RGB'); im=im.resize((2560,round(im.height*2560/im.width)),Image.LANCZOS); a=np.asarray(im).astype(np.float32); H,W,_=a.shape
r,g,b=a[...,0],a[...,1],a[...,2]; ex=g-np.maximum(r,b); m=(ex>90)&(g>120)
s=4; sm=m[::s,::s]; h,w=sm.shape; lab=np.zeros((h,w),int); n=0; comps=[]
for y,x in zip(*np.nonzero(sm)):
  if lab[y,x]: continue
  n+=1; st=[(y,x)]; lab[y,x]=n; c=0
  while st:
    p,q=st.pop(); c+=1
    for u,v in((p+1,q),(p-1,q),(p,q+1),(p,q-1)):
      if 0<=u<h and 0<=v<w and sm[u,v] and not lab[u,v]: lab[u,v]=n; st.append((u,v))
  comps.append((c,n))
comps=[k for c,k in sorted(comps,reverse=True) if c>h*w*.004][:len(caps)]
comps.sort(key=lambda k:np.nonzero(lab==k)[1].mean()); print(src,'pantallas',len(comps),'tamaño',W,H)
def line(p):  # ajuste robusto x=ay+b o y=ax+b
  p=np.array(p,float)
  for _ in range(4):
    k=np.polyfit(p[:,0],p[:,1],1); e=abs(np.polyval(k,p[:,0])-p[:,1]); p=p[e<=max(1.5,np.percentile(e,80))]
  return k
res=a.copy()
for k,cap in zip(comps,caps):
  mk=np.kron(lab==k,np.ones((s,s),bool))[:H,:W]; mk=np.pad(mk,((0,H-mk.shape[0]),(0,W-mk.shape[1])))
  gm=np.asarray(Image.fromarray((mk*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)))>0
  f=m&gm; ys,xs=np.nonzero(f); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); dy,dx=y1-y0,x1-x0
  L,R,T,B=[],[],[],[]
  for y in range(int(y0+dy*.2),int(y1-dy*.2),3):
    q=np.nonzero(f[y])[0]; L.append((y,q.min())); R.append((y,q.max()+1))
  for x in range(int(x0+dx*.2),int(x1-dx*.2),3):
    q=np.nonzero(f[:,x])[0]; T.append((x,q.min())); B.append((x,q.max()+1))
  L,R,T,B=map(line,(L,R,T,B))
  def cr(v,hz):  # x=v0*y+v1 ; y=h0*x+h1
    y=(hz[0]*v[1]+hz[1])/(1-hz[0]*v[0]); return (v[0]*y+v[1],y)
  Q=[cr(L,T),cr(R,T),cr(R,B),cr(L,B)]; print(' esquinas',[(round(x),round(y)) for x,y in Q],'proporción',round(np.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])/np.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1]),3))
  c=Image.open(cap).convert('RGB'); ar=np.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])/np.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1])
  cw,ch=c.size
  if cw/ch<ar: c=c.crop((0,0,cw,int(cw/ar)))      # sobra alto: se corta abajo
  elif cw/ch>ar*1.1: d=int((cw-ch*ar)/2); c=c.crop((d,0,cw-d,ch))
  # achica antes de deformar para que no se dentee
  tw=int(np.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])*1.6); 
  if c.width>tw: c=c.resize((tw,int(c.height*tw/c.width)),Image.LANCZOS)
  cw,ch=c.size; S=[(0,0),(cw,0),(cw,ch),(0,ch)]; A=[];v=[]
  for (X,Y),(u,t) in zip(Q,S): A+=[[X,Y,1,0,0,0,-u*X,-u*Y],[0,0,0,X,Y,1,-t*X,-t*Y]]; v+=[u,t]
  co=np.linalg.solve(np.array(A),np.array(v))
  pad=c.transform((W,H),Image.PERSPECTIVE,co,Image.BICUBIC); wp=np.asarray(pad).astype(np.float32)*np.array([.955,.965,.98])
  # bordes: fuera de la captura se repite el color del borde
  zona=np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0
  al=np.clip((ex-14)/110,0,1)*zona; al=np.where(f,1,al); lim=np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
  al=np.clip(lim*2-1,0,1)[...,None]
  base=res.copy(); base[...,1]=np.where(f,base[...,2]*0+14,base[...,1]); base[...,0]=np.where(f,14,base[...,0]); base[...,2]=np.where(f,16,base[...,2]); base[...,1]=np.where(zona,np.minimum(base[...,1],np.maximum(base[...,0],base[...,2])),base[...,1])
  res=base*(1-al)+wp*al
# quita reflejos verdes que quedaron cerca
r,g,b=res[...,0],res[...,1],res[...,2]; q=(ex>40)&~m; res[...,1]=np.where(q,np.minimum(g,np.maximum(r,b)*1.04),g)
Image.fromarray(np.clip(res,0,255).astype('uint8')).save(out,quality=93)
