import neopixel,random
from bx import sleep
import bx
_np=None
_n=0
_order='GRB'
_raw=[]
_bright=77
_oi=(1,0,2)
_G=None
def pins(pin,count,kind='GRB'):
 global _np,_n,_order,_raw,_oi
 _n=int(count)
 _order=kind
 _np=neopixel.NeoPixel(bx.pin(pin).p,_n,bpp=4 if 'W'in kind else 3)
 _raw=[0]*_n
 o=kind
 _oi=tuple('RGBW'.index(x)for x in((o[1],o[0],o[2])if len(o)==3 else(o[1],o[0],o[2],o[3])))
def _color(c):
 if isinstance(c,str):
  h=c[1:]if c[:1]=='#'else c
  try:
   c=int(h,16)if len(h)==6 else 0
  except ValueError:
   c=0
 c=int(c)
 if 'W'in _order and not c>>24:
  r,g,b=c>>16&255,c>>8&255,c&255
  w=min(r,g,b)
  c=w<<24|(r-w)<<16|(g-w)<<8|(b-w)
 return c
def _put(i,c):
 k=_bright+1
 v=((c>>16&255)*k>>8,(c>>8&255)*k>>8,(c&255)*k>>8,(c>>24&255)*k>>8)
 o=_oi
 _np[i]=(v[o[0]],v[o[1]],v[o[2]])if len(o)==3 else(v[o[0]],v[o[1]],v[o[2]],v[o[3]])
def _show():
 if _np is None:
  raise RuntimeError('neo.pins(pin, count) first')
 for i in range(_n):
  _put(i,_raw[i])
 _np.write()
def led(n,color):
 if 1<=n<=_n:
  _raw[int(n)-1]=_color(color)
 _show()
def all(color):
 c=_color(color)
 for i in range(_n):
  _raw[i]=c
 _show()
def off():
 for i in range(_n):
  _raw[i]=0
 _show()
def rotate(direction):
 if _n>1:
  if direction>=0:
   _raw.insert(0,_raw.pop())
  else:
   _raw.append(_raw.pop(0))
 _show()
def level(percent):
 global _bright
 p=0 if percent<0 else 100 if percent>100 else int(percent)
 _bright=(p*255+50)//100
 _show()
def _hsv(h):
 h=(h%65536*1530+32768)//65536
 if h<510:
  r,g,b=(255,h,0)if h<255 else(510-h,255,0)
 elif h<1020:
  h-=510
  r,g,b=(0,255,h)if h<255 else(0,510-h,255)
 elif h<1530:
  h-=1020
  r,g,b=(h,0,255)if h<255 else(255,0,510-h)
 else:
  r,g,b=255,0,0
 global _G
 if _G is None:
  _G=bytes(int((x/255)**2.6*255+0.5)for x in range(256))
 return _G[r]<<16|_G[g]<<8|_G[b]
def effect(kind,color='#00FF00',wait=100,times=1):
 n=_n
 if n<=0:
  return
 on=_color(color)
 wait=max(0,int(wait))
 def frame(i=None,c=0,fill=None):
  if fill is not None:
   for k in range(n):
    _raw[k]=fill
  if i is not None:
   _raw[i]=c
  _show()
  sleep(wait)
 for _ in range(max(1,int(times))):
  if kind==0:
   off()
   for i in range(n):
    frame(i,on)
  elif kind==1:
   frame(fill=on)
   for i in range(n):
    frame(i,0)
  elif kind in(2,3,4):
   seq=list(range(n))if kind!=3 else list(range(n-1,-1,-1))
   if kind==4:
    seq+=list(range(n-2,0,-1))
   for i in seq:
    frame(i,on,0)
   off()
  elif kind in(5,6):
   light=kind==5
   frame(fill=0 if light else on)
   left=[i for i in range(n)]
   while left:
    i=left.pop(random.randrange(len(left)))
    frame(i,on if light else 0)
  elif kind==7:
   frame(random.randrange(n),on,0)
   frame(fill=0)
  elif kind==8:
   for j in range(64):
    for i in range(n):
     _raw[i]=_hsv(j*1024+i*65536//n)
    _show()
    sleep(wait)
  elif kind==9:
   w,r,g,b=on>>24&255,on>>16&255,on>>8&255,on&255
   for s in range(41):
    k=s if s<=20 else 40-s
    frame(fill=(w*k//20)<<24|(r*k//20)<<16|(g*k//20)<<8|b*k//20)
  elif kind in(10,11):
   for _ in range(n):
    rotate(1 if kind==10 else-1)
    sleep(wait)
