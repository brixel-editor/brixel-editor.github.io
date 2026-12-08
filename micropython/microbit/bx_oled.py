from microbit import i2c
import bx
_kind=0
_addr=0
_ready=False
_b=None
_dirty=0
_spots=[]
_scrolling=False
auto=True
ok=False
_X='°·±²µ÷≤≥←↑→↓♥☺'
_F=(b'\x00\x00\x00\x00\x00\x00\x00\x5f\x00\x00\x00\x07\x00\x07\x00\x14\x7f\x14\x7f\x14'b'\x24\x2a\x7f\x2a\x12\x23\x13\x08\x64\x62\x36\x49\x56\x20\x50\x00\x08\x07\x03\x00'b'\x00\x1c\x22\x41\x00\x00\x41\x22\x1c\x00\x2a\x1c\x7f\x1c\x2a\x08\x08\x3e\x08\x08'b'\x00\x80\x70\x30\x00\x08\x08\x08\x08\x08\x00\x00\x60\x60\x00\x20\x10\x08\x04\x02'b'\x3e\x51\x49\x45\x3e\x00\x42\x7f\x40\x00\x72\x49\x49\x49\x46\x21\x41\x49\x4d\x33'b'\x18\x14\x12\x7f\x10\x27\x45\x45\x45\x39\x3c\x4a\x49\x49\x31\x41\x21\x11\x09\x07'b'\x36\x49\x49\x49\x36\x46\x49\x49\x29\x1e\x00\x00\x14\x00\x00\x00\x40\x34\x00\x00'b'\x00\x08\x14\x22\x41\x14\x14\x14\x14\x14\x00\x41\x22\x14\x08\x02\x01\x59\x09\x06'b'\x3e\x41\x5d\x59\x4e\x7c\x12\x11\x12\x7c\x7f\x49\x49\x49\x36\x3e\x41\x41\x41\x22'b'\x7f\x41\x41\x41\x3e\x7f\x49\x49\x49\x41\x7f\x09\x09\x09\x01\x3e\x41\x41\x51\x73'b'\x7f\x08\x08\x08\x7f\x00\x41\x7f\x41\x00\x20\x40\x41\x3f\x01\x7f\x08\x14\x22\x41'b'\x7f\x40\x40\x40\x40\x7f\x02\x1c\x02\x7f\x7f\x04\x08\x10\x7f\x3e\x41\x41\x41\x3e'b'\x7f\x09\x09\x09\x06\x3e\x41\x51\x21\x5e\x7f\x09\x19\x29\x46\x26\x49\x49\x49\x32'b'\x03\x01\x7f\x01\x03\x3f\x40\x40\x40\x3f\x1f\x20\x40\x20\x1f\x3f\x40\x38\x40\x3f'b'\x63\x14\x08\x14\x63\x03\x04\x78\x04\x03\x61\x59\x49\x4d\x43\x00\x7f\x41\x41\x41'b'\x02\x04\x08\x10\x20\x00\x41\x41\x41\x7f\x04\x02\x01\x02\x04\x40\x40\x40\x40\x40'b'\x00\x03\x07\x08\x00\x20\x54\x54\x78\x40\x7f\x28\x44\x44\x38\x38\x44\x44\x44\x28'b'\x38\x44\x44\x28\x7f\x38\x54\x54\x54\x18\x00\x08\x7e\x09\x02\x18\xa4\xa4\x9c\x78'b'\x7f\x08\x04\x04\x78\x00\x44\x7d\x40\x00\x20\x40\x40\x3d\x00\x7f\x10\x28\x44\x00'b'\x00\x41\x7f\x40\x00\x7c\x04\x78\x04\x78\x7c\x08\x04\x04\x78\x38\x44\x44\x44\x38'b'\xfc\x18\x24\x24\x18\x18\x24\x24\x18\xfc\x7c\x08\x04\x04\x08\x48\x54\x54\x54\x24'b'\x04\x04\x3f\x44\x24\x3c\x40\x40\x20\x7c\x1c\x20\x40\x20\x1c\x3c\x40\x30\x40\x3c'b'\x44\x28\x10\x28\x44\x4c\x90\x90\x90\x7c\x44\x64\x54\x4c\x44\x00\x08\x36\x41\x00'b'\x00\x00\x77\x00\x00\x00\x41\x36\x08\x00\x02\x01\x02\x04\x02\x06\x0f\x09\x0f\x06'b'\x00\x00\x10\x10\x00\x44\x44\x5f\x44\x44\x00\x19\x1d\x17\x12\x40\x7e\x20\x1e\x20'b'\x08\x08\x6b\x6b\x08\x40\x44\x4a\x51\x40\x40\x51\x4a\x44\x40\x08\x1c\x2a\x08\x08'b'\x08\x04\x7e\x04\x08\x08\x08\x2a\x1c\x08\x10\x20\x7e\x20\x10\x1c\x3e\x7c\x3e\x1c'b'\x3e\x5b\x4f\x5b\x3e')
def setup(kind=0,addr=0):
 global _kind,_addr,_ready
 _kind=kind
 _addr=addr
 _ready=False
def _buf():
 b=bytearray(1032)
 for p in range(8):
  b[p*129]=0x40
 return b
def _cmd(*c):
 global ok
 ok=bx.i2c_w(_addr,(0,)+c)
def _init():
 global _ready,_addr,_b,_dirty
 if _ready:
  return
 _ready=True
 _b=_buf()
 if not _addr:
  _addr=0x3C
  if not bx.i2c_w(0x3C,(0,))and bx.i2c_w(0x3D,(0,)):
   _addr=0x3D
 _cmd(0xAE,0xD5,0x80,0xA8,0x3F,0xD3,0,0x40,0xA1,0xC8,0xDA,0x12,0x81,0xCF,0xD9,0xF1,0xDB,0x40,0xA4,0xA6)
 if _kind:
  _cmd(0xAD,0x8B)
 else:
  _cmd(0x8D,0x14,0x20,0x02)
 _cmd(0xAF)
 _dirty=255
 show()
def show():
 global _dirty,_scrolling,ok
 _init()
 if _scrolling:
  _cmd(0x2E)
  _scrolling=False
 lo=2 if _kind else 0
 for p in range(8):
  if _dirty>>p&1:
   if not bx.i2c_w(_addr,(0,0xB0|p,lo&15,0x10|(lo>>4))):
    ok=False
    break
   try:
    i2c.write(_addr,memoryview(_b)[p*129:p*129+129])
    ok=True
   except OSError:
    ok=False
 _dirty=0
display=show
def _f():
 if auto:
  show()
def _p(x,y,c=1):
 global _dirty
 if 0<=x<128 and 0<=y<64:
  i=(y>>3)*129+1+x
  if c:
   _b[i]|=1<<(y&7)
  else:
   _b[i]&=255^(1<<(y&7))
  _dirty|=1<<(y>>3)
def _fill(x1,y1,x2,y2,c):
 global _dirty
 x1=max(x1,0)
 x2=min(x2,127)
 y1=max(y1,0)
 y2=min(y2,63)
 for p in range(y1>>3,(y2>>3)+1):
  lo=max(y1,p*8)-p*8
  hi=min(y2,p*8+7)-p*8
  m=((2<<hi)-1)^((1<<lo)-1)
  for x in range(x1,x2+1):
   if c:
    _b[p*129+1+x]|=m
   else:
    _b[p*129+1+x]&=255^m
  _dirty|=1<<p
def _sort(x1,y1,x2,y2):
 return min(x1,x2),min(y1,y2),max(x1,x2),max(y1,y2)
def print_at(x,y,value,size=1):
 global _dirty
 _init()
 size=min(max(int(size),1),8)
 x=int(x)
 y=int(y)
 t=bx.text(value)
 for s in _spots:
  if s[0]==x and s[1]==y:
   _fill(x,y,x+s[2]-1,y+s[3]-1,0)
   _spots.remove(s)
   break
 n=0
 fast=size==1 and y&7==0 and 0<=y<64
 cx=x
 if not fast:
  _fill(x,y,x+len(t)*6*size-1,y+8*size-1,0)
 for ch in t:
  u=ord(ch)
  if u<32:
   continue
  if u<127:
   g=(u-32)*5
  else:
   k=_X.find(ch)
   g=(95+k)*5 if k>=0 else 31*5
  n+=1
  for c in range(5):
   col=_F[g+c]
   if fast:
    if 0<=cx<128:
     _b[(y>>3)*129+1+cx]=col
   else:
    for r in range(8):
     if col>>r&1:
      _fill(cx,y+r*size,cx+size-1,y+r*size+size-1,1)
   cx+=size
  if fast and 0<=cx<128:
   _b[(y>>3)*129+1+cx]=0
  cx+=size
 if fast:
  _dirty|=1<<(y>>3)
 _spots.append([x,y,n*6*size,8*size])
 if len(_spots)>8:
  _spots.pop(0)
 _f()
def dot(x,y):
 _init()
 _p(x,y)
 _f()
def _ln(x1,y1,x2,y2):
 dx=abs(x2-x1)
 dy=-abs(y2-y1)
 sx=1 if x1<x2 else-1
 sy=1 if y1<y2 else-1
 e=dx+dy
 while True:
  _p(x1,y1)
  if x1==x2 and y1==y2:
   break
  e2=2*e
  if e2>=dy:
   e+=dy
   x1+=sx
  if e2<=dx:
   e+=dx
   y1+=sy
def line(x1,y1,x2,y2):
 _init()
 _ln(x1,y1,x2,y2)
 _f()
def _rect(x1,y1,x2,y2,mode):
 _init()
 x1,y1,x2,y2=_sort(x1,y1,x2,y2)
 if mode:
  _fill(x1,y1,x2,y2,mode==1)
 else:
  _fill(x1,y1,x2,y1,1)
  _fill(x1,y2,x2,y2,1)
  _fill(x1,y1,x1,y2,1)
  _fill(x2,y1,x2,y2,1)
 _f()
def box(x1,y1,x2,y2):
 _rect(x1,y1,x2,y2,0)
def filled_box(x1,y1,x2,y2):
 _rect(x1,y1,x2,y2,1)
def erase(x1,y1,x2,y2):
 _rect(x1,y1,x2,y2,2)
def _circle(cx,cy,ex,ey,fill):
 _init()
 r=int(((ex-cx)**2+(ey-cy)**2)**0.5+0.5)
 x=r
 y=0
 d=1-r
 while x>=y:
  if fill:
   _fill(cx-x,cy+y,cx+x,cy+y,1)
   _fill(cx-x,cy-y,cx+x,cy-y,1)
   _fill(cx-y,cy+x,cx+y,cy+x,1)
   _fill(cx-y,cy-x,cx+y,cy-x,1)
  else:
   for a,b in((x,y),(y,x)):
    _p(cx+a,cy+b)
    _p(cx-a,cy+b)
    _p(cx+a,cy-b)
    _p(cx-a,cy-b)
  y+=1
  if d<0:
   d+=2*y+1
  else:
   x-=1
   d+=2*(y-x)+1
 _f()
def circle(cx,cy,ex,ey):
 _circle(cx,cy,ex,ey,False)
def filled_circle(cx,cy,ex,ey):
 _circle(cx,cy,ex,ey,True)
def triangle(x1,y1,x2,y2,x3,y3):
 _init()
 _ln(x1,y1,x2,y2)
 _ln(x2,y2,x3,y3)
 _ln(x3,y3,x1,y1)
 _f()
def filled_triangle(x1,y1,x2,y2,x3,y3):
 _init()
 v=((x1,y1),(x2,y2),(x3,y3))
 for y in range(min(y1,y2,y3),max(y1,y2,y3)+1):
  a=999
  b=-999
  for i in range(3):
   xa,ya=v[i]
   xb,yb=v[(i+1)%3]
   if ya==yb:
    if ya==y:
     a=min(a,xa,xb)
     b=max(b,xa,xb)
   elif min(ya,yb)<=y<=max(ya,yb):
    x=xa+(xb-xa)*(y-ya)//(yb-ya)
    a=min(a,x)
    b=max(b,x)
  if a<=b:
   _fill(a,y,b,y,1)
 _f()
def image(bmp,x=0,y=0,w=128,h=64):
 _init()
 r=(w+7)>>3
 for j in range(h):
  for i in range(w):
   _p(x+i,y+j,bmp[j*r+(i>>3)]>>(7-(i&7))&1)
 _f()
def draw(s):
 global auto
 a=auto
 auto=False
 try:
  for it in s.split(';'):
   if not it:
    continue
   k=it[0]
   if k!='D'and k not in _D:
    continue
   v=[int(n)for n in it[1:].split(',')if n]
   if k=='D':
    if len(v)==2:
     dot(v[0],v[1])
    for i in range(0,len(v)-3,2):
     line(v[i],v[i+1],v[i+2],v[i+3])
   else:
    _D[k](*v)
 finally:
  auto=a
 _f()
_D={'P':dot,'L':line,'R':box,'F':filled_box,'E':erase,'C':circle,'O':filled_circle,'T':triangle,'U':filled_triangle}
def clear():
 global _b,_dirty
 _init()
 _b=_buf()
 del _spots[:]
 _dirty=255
 _f()
def invert(on=True):
 _init()
 _cmd(0xA7 if on else 0xA6)
def power(on=True):
 _init()
 _cmd(0xAF if on else 0xAE)
def level(percent):
 _init()
 _cmd(0x81,min(max(int(percent),0),100)*255//100)
def scroll(direction):
 global _scrolling
 _init()
 show()
 if _kind or not direction:
  return
 _cmd(0x26 if direction>0 else 0x27,0,0,0,7,0,0xFF,0x2F)
 _scrolling=True
def address():
 _init()
 return _addr
