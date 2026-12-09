from microbit import i2c,spi,sleep
import bx
_kind=0
_addr=0
_rot=0
_w=8
_bi=False
_cs=None
_ready=False
_r=bytearray(16)
_g=bytearray(16)
auto=True
ok=False
_X='°←↑→↓♥☺'
_F=(b'\x00\x00\x00\x00\x00\x00\x00\x5f\x00\x00\x00\x07\x00\x07\x00\x14\x7f\x14\x7f\x14'b'\x24\x2a\x7f\x2a\x12\x23\x13\x08\x64\x62\x36\x49\x56\x20\x50\x00\x08\x07\x03\x00'b'\x00\x1c\x22\x41\x00\x00\x41\x22\x1c\x00\x2a\x1c\x7f\x1c\x2a\x08\x08\x3e\x08\x08'b'\x00\x80\x70\x30\x00\x08\x08\x08\x08\x08\x00\x00\x60\x60\x00\x20\x10\x08\x04\x02'b'\x3e\x51\x49\x45\x3e\x00\x42\x7f\x40\x00\x72\x49\x49\x49\x46\x21\x41\x49\x4d\x33'b'\x18\x14\x12\x7f\x10\x27\x45\x45\x45\x39\x3c\x4a\x49\x49\x31\x41\x21\x11\x09\x07'b'\x36\x49\x49\x49\x36\x46\x49\x49\x29\x1e\x00\x00\x14\x00\x00\x00\x40\x34\x00\x00'b'\x00\x08\x14\x22\x41\x14\x14\x14\x14\x14\x00\x41\x22\x14\x08\x02\x01\x59\x09\x06'b'\x3e\x41\x5d\x59\x4e\x7c\x12\x11\x12\x7c\x7f\x49\x49\x49\x36\x3e\x41\x41\x41\x22'b'\x7f\x41\x41\x41\x3e\x7f\x49\x49\x49\x41\x7f\x09\x09\x09\x01\x3e\x41\x41\x51\x73'b'\x7f\x08\x08\x08\x7f\x00\x41\x7f\x41\x00\x20\x40\x41\x3f\x01\x7f\x08\x14\x22\x41'b'\x7f\x40\x40\x40\x40\x7f\x02\x1c\x02\x7f\x7f\x04\x08\x10\x7f\x3e\x41\x41\x41\x3e'b'\x7f\x09\x09\x09\x06\x3e\x41\x51\x21\x5e\x7f\x09\x19\x29\x46\x26\x49\x49\x49\x32'b'\x03\x01\x7f\x01\x03\x3f\x40\x40\x40\x3f\x1f\x20\x40\x20\x1f\x3f\x40\x38\x40\x3f'b'\x63\x14\x08\x14\x63\x03\x04\x78\x04\x03\x61\x59\x49\x4d\x43\x00\x7f\x41\x41\x41'b'\x02\x04\x08\x10\x20\x00\x41\x41\x41\x7f\x04\x02\x01\x02\x04\x40\x40\x40\x40\x40'b'\x00\x03\x07\x08\x00\x20\x54\x54\x78\x40\x7f\x28\x44\x44\x38\x38\x44\x44\x44\x28'b'\x38\x44\x44\x28\x7f\x38\x54\x54\x54\x18\x00\x08\x7e\x09\x02\x18\xa4\xa4\x9c\x78'b'\x7f\x08\x04\x04\x78\x00\x44\x7d\x40\x00\x20\x40\x40\x3d\x00\x7f\x10\x28\x44\x00'b'\x00\x41\x7f\x40\x00\x7c\x04\x78\x04\x78\x7c\x08\x04\x04\x78\x38\x44\x44\x44\x38'b'\xfc\x18\x24\x24\x18\x18\x24\x24\x18\xfc\x7c\x08\x04\x04\x08\x48\x54\x54\x54\x24'b'\x04\x04\x3f\x44\x24\x3c\x40\x40\x20\x7c\x1c\x20\x40\x20\x1c\x3c\x40\x30\x40\x3c'b'\x44\x28\x10\x28\x44\x4c\x90\x90\x90\x7c\x44\x64\x54\x4c\x44\x00\x08\x36\x41\x00'b'\x00\x00\x77\x00\x00\x00\x41\x36\x08\x00\x02\x01\x02\x04\x02\x06\x0f\x09\x0f\x06'b'\x08\x1c\x2a\x08\x08\x08\x04\x7e\x04\x08\x08\x08\x2a\x1c\x08\x10\x20\x7e\x20\x10'b'\x1c\x3e\x7c\x3e\x1c\x3e\x5b\x4f\x5b\x3e')
def setup(kind=0,addr=0,rot=0):
 global _kind,_addr,_rot,_w,_bi,_ready
 _kind=kind
 _addr=addr
 _rot=rot&3
 _w=8 if kind in(0,3)else 16
 _bi=kind==3
 _ready=False
def use_max7219(cs=16,modules=1,rot=0):
 global _kind,_cs,_rot,_w,_bi,_ready
 _kind=4
 _cs=bx.pin(cs)
 _rot=rot&3
 _w=16 if modules>1 else 8
 _bi=False
 _ready=False
def _dst(x,y):
 k=_kind
 r=_rot
 if k==2:
  if r&2:
   x=15-x
  else:
   y=7-y
  if x>=8:
   x-=8
   y+=8
  return x,y
 if k==1 or _w>8:
  if r&2:
   x=_w-1-x
   y=7-y
  return y,x
 if r&1:
  x,y=y,x
 if r==1:
  x=7-x
 elif r==2:
  x=7-x
  y=7-y
 elif r==3:
  y=7-y
 if k==0:
  x=(x+7)%8
 return y,x
def _w16(buf):
 global ok
 ok=bx.i2c_w(_addr,buf)
def _init():
 global _ready,_addr,ok
 if _ready:
  return
 _ready=True
 if _kind==4:
  try:
   spi.write(b'')
  except ValueError:
   spi.init(1000000)
  for a,d in((9,0),(10,8),(11,7),(15,0),(12,1)):
   _max(a,d)
  ok=True
 else:
  if not _addr:
   _addr=0x70
   for t in range(0x70,0x78):
    if bx.i2c_w(t,(0x21,)):
     _addr=t
     break
  _w16((0x21,))
  _w16((0x81,))
  _w16((0xEF,))
 show()
def _max(a,d):
 _cs.write_digital(0)
 spi.write(bytes((a,d))*(_w>>3))
 _cs.write_digital(1)
def show():
 _init()
 if _kind==4:
  rows=[bytearray(_w>>3)for _ in range(8)]
  for x in range(_w):
   for y in range(8):
    if _r[x]>>y&1:
     i,t=_dst(x,y)
     rows[i][t>>3]|=0x80>>(t&7)
  for n in range(8):
   d=bytearray()
   for m in range(len(rows[n])-1,-1,-1):
    d.append(n+1)
    d.append(rows[n][m])
   _cs.write_digital(0)
   spi.write(d)
   _cs.write_digital(1)
  return
 w=[0]*8
 for x in range(_w):
  a=_r[x]
  b=_g[x]
  for y in range(8):
   if(a|b)>>y&1:
    i,t=_dst(x,y)
    if _bi:
     if b>>y&1:
      w[i]|=1<<t
     if a>>y&1:
      w[i]|=1<<(t+8)
    else:
     w[i]|=1<<t
 d=bytearray(17)
 for i in range(8):
  d[1+2*i]=w[i]&255
  d[2+2*i]=w[i]>>8
 _w16(d)
def _f():
 if auto:
  show()
def _p(x,y,c):
 if 0<=x<_w and 0<=y<8:
  m=1<<y
  if(c&1)if _bi else c:
   _r[x]|=m
  else:
   _r[x]&=255^m
  if _bi:
   if c&2:
    _g[x]|=m
   else:
    _g[x]&=255^m
def picture(bits):
 _init()
 bits=str(bits)
 n=len(bits)
 s=16 if n>=128 else 8
 for y in range(8):
  for x in range(min(_w,16)):
   i=y*s+x
   v=0
   if x<s and i<n and '0'<=bits[i]<='3':
    v=ord(bits[i])-48
   _p(x,y,v)
 _f()
def dot(x,y,color=1):
 _init()
 _p(x,y,color)
 _f()
def _ln(x1,y1,x2,y2,c):
 dx=abs(x2-x1)
 dy=-abs(y2-y1)
 sx=1 if x1<x2 else-1
 sy=1 if y1<y2 else-1
 e=dx+dy
 while True:
  _p(x1,y1,c)
  if x1==x2 and y1==y2:
   break
  e2=2*e
  if e2>=dy:
   e+=dy
   x1+=sx
  if e2<=dx:
   e+=dx
   y1+=sy
def line(x1,y1,x2,y2,color=1):
 _init()
 _ln(x1,y1,x2,y2,color)
 _f()
def _rect(x1,y1,x2,y2,c,fill):
 _init()
 if x2<x1:
  x1,x2=x2,x1
 if y2<y1:
  y1,y2=y2,y1
 for y in range(max(y1,0),min(y2,7)+1):
  for x in range(max(x1,0),min(x2,_w-1)+1):
   if fill or x==x1 or x==x2 or y==y1 or y==y2:
    _p(x,y,c)
 _f()
def box(x1,y1,x2,y2,color=1):
 _rect(x1,y1,x2,y2,color,False)
def filled_box(x1,y1,x2,y2,color=1):
 _rect(x1,y1,x2,y2,color,True)
def _circle(cx,cy,ex,ey,c,fill):
 _init()
 x=int(((ex-cx)**2+(ey-cy)**2)**0.5+0.5)
 y=0
 d=1-x
 while x>=y:
  for a,b in((x,y),(y,x)):
   if fill:
    for i in range(cx-a,cx+a+1):
     _p(i,cy+b,c)
     _p(i,cy-b,c)
   else:
    _p(cx+a,cy+b,c)
    _p(cx-a,cy+b,c)
    _p(cx+a,cy-b,c)
    _p(cx-a,cy-b,c)
  y+=1
  if d<0:
   d+=2*y+1
  else:
   x-=1
   d+=2*(y-x)+1
 _f()
def circle(cx,cy,ex,ey,color=1):
 _circle(cx,cy,ex,ey,color,False)
def filled_circle(cx,cy,ex,ey,color=1):
 _circle(cx,cy,ex,ey,color,True)
def scroll_text(value,ms=100,color=1):
 global _r,_g
 _init()
 t=bx.text(value)
 cols=bytearray()
 for ch in t:
  u=ord(ch)
  if u<32:
   continue
  if u<127:
   g=(u-32)*5
  else:
   k=_X.find(ch)
   g=(95+k)*5 if k>=0 else 31*5
  cols.extend(_F[g:g+5])
  cols.append(0)
 on=(color&1)if _bi else color
 for x in range(_w,-len(cols),-1):
  _r=bytearray(16)
  _g=bytearray(16)
  for i in range(max(0,-x),min(len(cols),_w-x)):
   if on:
    _r[x+i]=cols[i]
   if _bi and color&2:
    _g[x+i]=cols[i]
  show()
  sleep(ms)
def clear():
 global _r,_g
 _init()
 _r=bytearray(16)
 _g=bytearray(16)
 _f()
def level(percent):
 _init()
 v=(min(max(int(percent),0),100)*15+50)//100
 if _kind==4:
  _max(10,v)
 else:
  _w16(bytes((0xE0|v,)))
def blink(mode):
 _init()
 if _kind!=4:
  _w16(bytes((0x81|((mode if 0<=mode<=3 else 0)<<1),)))
def address():
 _init()
 return _addr
