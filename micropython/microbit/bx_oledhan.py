from microbit import i2c
import bx
_kind=0
_addr=0
_ready=False
_f=None
_s=[]
_n=0
ok=False
_C1=b'\x00\x00\x00\x00\x00\x00\x00\x00\x00\x01\x03\x03\x03\x01\x02\x04\x04\x04\x02\x01\x03\x00'
_C2=b'\x00\x05\x05\x05\x05\x05\x05\x05\x05\x06\x07\x07\x07\x06\x06\x07\x07\x07\x06\x06\x07\x05'
_J=b'\x00\x00\x02\x00\x02\x01\x02\x01\x02\x03\x00\x02\x01\x03\x03\x01\x02\x01\x03\x03\x01\x01'
_D=bytes([sum(3<<2*i for i in range(4)if n>>i&1)for n in range(16)])
def setup(kind=0,addr=0):
 global _kind,_addr,_ready
 _kind=kind
 _addr=addr
 _ready=False
def _cmd(*c):
 global ok
 ok=bx.i2c_w(_addr,(0,)+c)
def _init():
 global _ready,_addr,_f
 if _ready:
  return
 _ready=True
 if _f is None:
  with open('bx_hfont.bin','rb')as f:
   _f=f.read()
 if not _addr:
  _addr=0x3C
  if not bx.i2c_w(0x3C,(0,))and bx.i2c_w(0x3D,(0,)):
   _addr=0x3D
 _cmd(0xAE,0xD5,0x80,0xA8,0x3F,0xD3,0,0x40,0xA1,0xC8,0xDA,0x12,0x81,0xCF,0xD9,0xF1,0xDB,0x40,0xA4,0xA6)
 if _kind:
  _cmd(0xAD,0x8B)
 else:
  _cmd(0x8D,0x14,0x20,0x02)
 _wipe()
 _cmd(0xAF)
 del _s[:]
def _put(col,page,d,n,inv):
 global ok
 if page>7 or n<=0:
  return
 i=0
 if col<0:
  if-col>=n:
   return
  i=-col
  col=0
 if col>=128:
  return
 if col+n-i>128:
  n=i+128-col
 c=col+(2 if _kind else 0)
 _cmd(0xB0|page,c&15,0x10|c>>4)
 b=bytearray(n-i+1)
 b[0]=0x40
 x=255 if inv else 0
 k=1
 while i<n:
  b[k]=(d[i]if d else 0)^x
  i+=1
  k+=1
 try:
  i2c.write(_addr,b)
 except OSError:
  ok=False
def _wipe():
 for p in range(8):
  _put(0,p,None,128,False)
def _g(i,w,rows):
 f=_f
 q=f[2*i]|f[2*i+1]<<8
 out=bytearray(w*rows)
 for r in range(rows):
  if w<17:
   m=f[q]
   q+=1
   if m==255:
    continue
   a=m>>4
   n=(m&15)-a+1
  else:
   a=f[q]
   n=f[q+1]
   q+=2
   if not n:
    continue
  o=r*w+a
  for j in range(n):
   out[o+j]=f[q+j]
  q+=n
 return out
def _kor(u):
 u-=0xAC00
 last=u%28
 u//=28
 first=u//21+1
 mid=u%21+1
 if last:
  ft=_C2[mid]
  mt=2 if first in(1,24)else 3
 else:
  ft=_C1[mid]
  mt=0 if first in(1,24)else 1
 b=_g(ft*20+first,16,2)
 parts=[160+mt*22+mid]
 if last:
  parts.append(248+_J[mid]*28+last)
 for i in parts:
  m=_g(i,16,2)
  for j in range(32):
   b[j]|=m[j]
 return b
def _glyph(col,page,g,w,inv,scale):
 if scale<2:
  _put(col,page,g,w,inv)
  _put(col,page+1,g[w:],w,inv)
  return
 out=bytearray(2*w)
 for p in range(4):
  o=(p>>1)*w
  for c in range(w):
   v=g[o+c]
   v=_D[v>>4 if p&1 else v&15]
   out[2*c]=v
   out[2*c+1]=v
  _put(col,page+p,out,2*w,inv)
def _pad(x,page,w,pages):
 global _n
 for e in _s:
  if e[0]==x and e[1]==page:
   if e[2]>w:
    for p in range(e[3]):
     _put(x+w,page+p,None,e[2]-w,False)
   if e[3]>pages and w:
    for p in range(pages,e[3]):
     _put(x,page+p,None,w,False)
   e[2]=w or 1
   e[3]=pages
   return
 if not w:
  return
 if len(_s)<8:
  _s.append([x,page,w,pages])
 else:
  _s[_n]=[x,page,w,pages]
  _n=(_n+1)%8
def _text(x,y,s,inv,scale):
 _init()
 if not isinstance(s,str):
  s=bx.text(s)
 pages=2 if scale<2 else 4
 page=min(max(y,0)//8,8-pages)
 col=x
 for ch in s:
  o=ord(ch)
  if o<0x20:
   continue
  if o<0x7F:
   _glyph(col,page,_g(328+o,8,2),8,inv,scale)
   col+=8*scale
  elif 0xAC00<=o<=0xD7A3:
   _glyph(col,page,_kor(o),16,inv,scale)
   col+=16*scale
  else:
   _glyph(col,page,_g(391,8,2),8,inv,scale)
   _glyph(col+8*scale,page,bytearray(16),8,inv,scale)
   col+=16*scale
 w=col-x
 _pad(x,page,min(w,255),pages)
 return w//(8*scale)
def print_at(x,y,text,inverse=False):
 return _text(x,y,text,inverse,1)
def print_big_at(x,y,text,inverse=False):
 return _text(x,y,text,inverse,2)
def digits_at(x,y,text,inverse=False):
 _init()
 if not isinstance(text,str):
  text=bx.text(text)
 page=min(max(y,0)//8,4)
 col=x
 n=0
 for ch in text:
  if '0'<=ch<='9'or ch=='°':
   g=_g(465 if ch=='°'else 455+ord(ch)-48,28,4)
   w=28
  elif ch==' ':
   g=None
   w=28
  elif ch in '-:.':
   w=20 if ch=='-'else 8
   g=bytearray(4*w)
   for c in range(2,18 if ch=='-'else 6):
    if ch=='-':
     g[w+c]=0xC0
     g[2*w+c]=0x03
    elif ch==':':
     g[w+c]=0x1E
     g[2*w+c]=0x78
    else:
     g[3*w+c]=0x3C
  else:
   continue
  for p in range(4):
   _put(col,page+p,g[p*w:]if g else None,w,inverse)
  col+=w
  n+=1
 _pad(x,page,min(col-x,255),4)
 return n
def bar(x,y,percent):
 _init()
 x=max(x,0)
 if x>124:
  return
 page=min(max(y,0)//8,7)
 p=min(max(int(percent),0),100)
 w=128-x
 fill=(w-2)*p//100
 b=bytearray(w)
 for c in range(w):
  b[c]=0x7E if c==0 or c==w-1 or c-1<fill else 0x42
 _put(x,page,b,w,False)
def clear():
 _init()
 _wipe()
 del _s[:]
def invert(on=True):
 _init()
 _cmd(0xA7 if on else 0xA6)
def power(on=True):
 _init()
 _cmd(0xAF if on else 0xAE)
def level(percent):
 _init()
 _cmd(0x81,min(max(int(percent),0),100)*255//100)
def address():
 _init()
 return _addr
