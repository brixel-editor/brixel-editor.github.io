from microbit import spi,running_time
import bx
_P=(15,14,13,16)
_ok=False
_at=None
_cs=None
_hc=0
_FF=b'\xff'*512
_b=bytearray(512)
_lba=-1
_r=bytearray(1)
_t=bytearray(1)
def pins(si,so,sck,cs):
 global _P,_ok,_at
 _P=(si,so,sck,cs)
 _ok=False
 _at=None
def _g(b,o,n=4):
 v=0
 for i in range(n-1,-1,-1):
  v=v<<8|b[o+i]
 return v
def _p(b,o,v,n=4):
 for i in range(n):
  b[o+i]=v>>8*i&255
def _x(v=255):
 _t[0]=v
 spi.write_readinto(_t,_r)
 return _r[0]
def _wait(ms,want):
 t=running_time()
 while True:
  r=_x()
  if r==want or running_time()-t>ms:
   return r
def _des():
 _cs.write_digital(1)
 _x()
def _cmd(c,a,crc=1):
 _des()
 _cs.write_digital(0)
 if c:
  _wait(300,255)
 spi.write(bytes((0x40|c,a>>24&255,a>>16&255,a>>8&255,a&255,crc)))
 for _ in range(16):
  r=_x()
  if not r&0x80:
   return r
 return 255
def _spi(baud,sck,mosi,miso):
 if not hasattr(spi,'b'):
  try:
   spi.write(b'')
   return
  except ValueError:
   pass
 spi.init(baudrate=baud,sclk=sck,mosi=mosi,miso=miso)
def _rd(n):
 global _lba
 if n==_lba:
  return _b
 _lba=-1
 if _cmd(17,n if _hc else n*512)or _wait(300,0xFE)!=0xFE:
  raise OSError(5)
 spi.write_readinto(_FF,_b)
 _x()
 _x()
 _des()
 _lba=n
 return _b
def _wr(n):
 global _lba
 _lba=-1
 if _cmd(24,n if _hc else n*512):
  raise OSError(5)
 _x()
 _x(0xFE)
 spi.write(_b)
 _x()
 _x()
 if _x()&0x1F!=5 or _wait(600,255)!=255:
  raise OSError(5)
 _des()
 _lba=n
def _init():
 global _cs,_hc
 si,so,sck,cs=_P
 _cs=bx.pin(cs)
 _cs.write_digital(1)
 _spi(1000000,bx.pin(sck),bx.pin(si),bx.pin(so))
 spi.write(_FF[:10])
 for _ in range(5):
  if _cmd(0,0,0x95)==1:
   break
 else:
  return False
 _cmd(59,0,0x91)
 v2=_cmd(8,0x1AA,0x87)==1
 if v2:
  for _ in range(4):
   _x()
 t=running_time()
 while True:
  _cmd(55,0)
  if _cmd(41,0x40000000 if v2 else 0)==0:
   break
  if running_time()-t>1500:
   return False
 _hc=0
 if v2 and _cmd(58,0)==0:
  _hc=_x()&0x40
  for _ in range(3):
   _x()
 if not _hc:
  _cmd(16,512)
 _des()
 return _mount()
def _mount():
 global _spc,_nf,_fz,_fat,_root,_rsec,_data,_nc,_f32,_rc,_fsi,_nx
 b=_rd(0)
 s=0
 if not(_g(b,11,2)==512 and b[13]and b[16]in(1,2)):
  s=_g(b,454)
  b=_rd(s)
 if b[510]!=0x55 or b[511]!=0xAA or _g(b,11,2)!=512:
  return False
 _spc=b[13]
 _nf=b[16]
 _fz=_g(b,22,2)or _g(b,36)
 ts=_g(b,19,2)or _g(b,32)
 _fat=s+_g(b,14,2)
 _root=_fat+_nf*_fz
 _rsec=(_g(b,17,2)*32+511)//512
 _data=_root+_rsec
 _nc=(ts-(_data-s))//_spc
 if _nc<4085:
  return False
 _f32=_nc>=65525
 _rc=_g(b,44)if _f32 else 0
 _fsi=s+_g(b,48,2)if _f32 else 0
 _nx=2
 return True
def _begin():
 global _ok,_at
 if _ok:
  return True
 if _at is not None and running_time()-_at<10000:
  return False
 try:
  _ok=_init()
 except Exception:
  _ok=False
 if not _ok:
  _off()
 _at=running_time()
 return _ok
def _off():
 global _lba
 _lba=-1
 try:
  _des()
 except Exception:
  pass
def _run(f,*a):
 global _ok,_at
 if not _begin():
  return None
 try:
  return f(*a)
 except Exception:
  _ok=False
  _at=running_time()
  _off()
  return None
def _end(c):
 return c<2 or c>=(0x0FFFFFF8 if _f32 else 0xFFF8)
def _sec(c):
 return _data+(c-2)*_spc
def _get(c):
 o=c*(4 if _f32 else 2)
 b=_rd(_fat+o//512)
 return _g(b,o%512,4)&0x0FFFFFFF if _f32 else _g(b,o%512,2)
def _set(c,v):
 o=c*(4 if _f32 else 2)
 for i in range(_nf):
  n=_fat+i*_fz+o//512
  b=_rd(n)
  if _f32:
   _p(b,o%512,_g(b,o%512)&0xF0000000|v)
  else:
   _p(b,o%512,v,2)
  _wr(n)
def _alloc(prev):
 global _nx,_fsi
 c=_nx
 for _ in range(_nc):
  if c>=_nc+2:
   c=2
  if _get(c)==0:
   _set(c,0x0FFFFFFF if _f32 else 0xFFFF)
   if prev:
    _set(prev,c)
   _nx=c+1
   if _fsi:
    b=_rd(_fsi)
    if _g(b,484)==0x61417272:
     _p(b,488,0xFFFFFFFF)
     _p(b,492,0xFFFFFFFF)
     _wr(_fsi)
    _fsi=0
   return c
  c+=1
 raise OSError(28)
def _zero(c):
 global _b
 _b=bytearray(512)
 for i in range(_spc):
  _wr(_sec(c)+i)
def _secs(d):
 if d==0 and not _f32:
  for i in range(_rsec):
   yield _root+i
 else:
  c=d or _rc
  while not _end(c):
   for i in range(_spc):
    yield _sec(c)+i
   c=_get(c)
def _nm(x):
 i=x.rfind('.')
 a,e=(x[:i],x[i+1:])if i>0 else(x,'')
 return((a.upper()+'        ')[:8]+(e.upper()+'   ')[:3]).encode()
def _find(d,nm):
 for n in _secs(d):
  b=_rd(n)
  for o in range(0,512,32):
   if b[o]==0:
    return None
   if b[o]!=0xE5 and not b[o+11]&8 and b[o:o+11]==nm:
    return n,o
 return None
def _info(e):
 b=_rd(e[0])
 o=e[1]
 return b[o+11],_g(b,o+26,2)|(_g(b,o+20,2)<<16 if _f32 else 0),_g(b,o+28)
def _path(p):
 q=[x for x in str(p).replace('\\','/').split('/')if x]
 if not q:
  return None
 d=0
 for x in q[:-1]:
  e=_find(d,_nm(x))
  if not e:
   return None
  a,d,_=_info(e)
  if not a&0x10:
   return None
 x=q[-1]
 i=x.rfind('.')
 a,e=(x[:i],x[i+1:])if i>0 else(x,'')
 lo=(8 if a==a.lower()and a!=a.upper()else 0)|(16 if e==e.lower()and e!=e.upper()else 0)
 return d,_nm(x),lo
def _entry(name):
 r=_path(name)
 return _find(r[0],r[1])if r else None
def _put(b,o,nm,attr,cl,lo):
 for i in range(32):
  b[o+i]=nm[i]if i<11 else 0
 b[o+11]=attr
 b[o+12]=lo
 for k in(16,18,24):
  b[o+k]=0x21
 _p(b,o+26,cl&0xFFFF,2)
 _p(b,o+20,cl>>16,2)
def _new(d,nm,attr,cl,lo):
 for n in _secs(d):
  b=_rd(n)
  for o in range(0,512,32):
   if b[o]in(0,0xE5):
    _put(b,o,nm,attr,cl,lo)
    _wr(n)
    return n,o
 if d==0 and not _f32:
  raise OSError(28)
 c=d or _rc
 while not _end(_get(c)):
  c=_get(c)
 c=_alloc(c)
 _zero(c)
 n=_sec(c)
 _put(_b,0,nm,attr,cl,lo)
 _wr(n)
 return n,0
def _walk(cl,sz,pos):
 cb=_spc*512
 c=cl
 for _ in range(pos//cb):
  c=_get(c)
 p=pos//cb*cb
 while p<sz and not _end(c):
  for i in range(_spc):
   a=max(pos-p,0)
   e=min(sz-p,512)
   if a<e:
    yield _sec(c)+i,a,e
   p+=512
   if p>=sz:
    return
  c=_get(c)
def _read(name,back,n):
 e=_entry(name)
 if not e:
  return None
 a,cl,sz=_info(e)
 if a&0x10:
  return None
 pos=max(sz-n,0)if back else 0
 out=b''
 for s,i,j in _walk(cl,sz,pos):
  out+=bytes(_rd(s)[i:j])
  if len(out)>=n:
   break
 return out[:n],pos
def _s(b):
 for k in range(4):
  try:
   return str(b[:len(b)-k],'utf-8')
  except Exception:
   pass
 return ''
def _append(name,data):
 r=_path(name)
 if not r:
  return
 d,nm,lo=r
 e=_find(d,nm)or _new(d,nm,0x20,0,lo)
 a,cl,sz=_info(e)
 if a&0x10:
  return
 cb=_spc*512
 if not cl:
  c=cl=_alloc(0)
 else:
  c=cl
  for _ in range((sz-1)//cb if sz else 0):
   c=_get(c)
 pos=sz
 i=0
 while i<len(data):
  off=pos%cb
  if off==0 and pos:
   c=_alloc(c)
  n=_sec(c)+off//512
  o=off%512
  k=min(512-o,len(data)-i)
  b=_rd(n)
  for j in range(k):
   b[o+j]=data[i+j]
  _wr(n)
  i+=k
  pos+=k
 b=_rd(e[0])
 o=e[1]
 _p(b,o+26,cl&0xFFFF,2)
 _p(b,o+20,cl>>16,2)
 _p(b,o+28,pos)
 _wr(e[0])
 return True
def _free(c):
 while not _end(c):
  n=_get(c)
  _set(c,0)
  c=n
def _remove(name):
 e=_entry(name)
 if not e:
  return
 a,cl,sz=_info(e)
 if a&0x10:
  return
 b=_rd(e[0])
 o=e[1]
 while True:
  b[o]=0xE5
  o-=32
  if o<0 or b[o+11]!=0x0F:
   break
 _wr(e[0])
 _free(cl)
def _mkdir(name):
 r=_path(name)
 if not r or _find(r[0],r[1]):
  return
 d,nm,lo=r
 c=_alloc(0)
 _zero(c)
 _put(_b,0,b'.          ',0x10,c,0)
 _put(_b,32,b'..         ',0x10,d,0)
 _wr(_sec(c))
 _new(d,nm,0x10,c,lo)
def write_line(name,text):
 _run(_append,name,(bx.text(text)+'\r\n').encode())
def content(name):
 r=_run(_read,name,0,200)
 return _s(r[0])if r else ''
def last_line(name):
 r=_run(_read,name,1,600)
 if not r:
  return ''
 b=r[0]
 if r[1]:
  i=b.find(b'\n')
  b=b[i+1:]if i>=0 else b''
 for x in reversed(_s(b).split('\n')):
  x=x.strip('\r')
  if x:
   return x[:200]
 return ''
def _lines(name):
 e=_entry(name)
 if not e:
  return 0
 a,cl,sz=_info(e)
 n=0
 last=10
 for s,i,j in _walk(cl,sz,0):
  b=bytes(_rd(s)[i:j])
  n+=b.count(b'\n')
  last=b[-1]
 return n+(last!=10)
def lines(name):
 r=_run(_lines,name)
 return-1 if r is None else r
def _size(name):
 e=_entry(name)
 return _info(e)[2]if e else 0
def size(name):
 r=_run(_size,name)
 return-1 if r is None else r
def exists(name):
 return bool(_run(lambda:_entry(name)is not None))
def remove(name):
 _run(_remove,name)
def make_dir(name):
 _run(_mkdir,name)
