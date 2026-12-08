import utime
from microbit import i2c,uart
import bx
FACE=0
TRACK=1
OBJECT=2
LINE=3
COLOR=4
TAG=5
CLASSIFY=6
QR=7
BARCODE=8
_uart=False
_up=False
_rx=b''
_info=(0,0,0)
_obj=[]
_BP=('xCenter','yCenter','width','height','ID')
_AP=('xOrigin','yOrigin','xTarget','yTarget','ID')
def _tx(cmd,data=b''):
 f=bytes((0x55,0xAA,0x11,len(data),cmd))+data
 f+=bytes((sum(f)&0xFF,))
 try:
  if _uart:
   uart.write(f)
  else:
   i2c.write(0x32,f)
  return True
 except OSError:
  return False
def _frame():
 global _rx
 while True:
  i=_rx.find(b'\x55\xaa')
  if i<0:
   _rx=_rx[-1:]
   return None
  if i>0:
   _rx=_rx[i:]
  if len(_rx)<6:
   return None
  n=_rx[3]
  if len(_rx)<6+n:
   return None
  f=_rx[:6+n]
  _rx=_rx[6+n:]
  if(sum(f[:-1])&0xFF)==f[-1]:
   return(f[4],f[5:5+n])
def _wait(cmd=0,tmo=5000):
 global _rx
 t=utime.ticks_ms()
 while utime.ticks_diff(utime.ticks_ms(),t)<tmo:
  f=_frame()
  if f is None:
   try:
    if _uart:
     b=uart.read(16)
    else:
     b=i2c.read(0x32,16)
   except OSError:
    return None
   if b:
    _rx=_rx+b
   continue
  if cmd==0 or f[0]==cmd:
   return f
 return None
def _i16(d,i):
 v=d[i]|(d[i+1]<<8)
 return v-65536 if v>=32768 else v
def _w16(v):
 return bytes((v&0xFF,(v>>8)&0xFF))
def _ok(cmd,data=b''):
 return _tx(cmd,data)and _wait(0x2E)is not None
def begin():
 global _up,_rx
 _rx=b''
 for _ in range(5):
  if _tx(0x2C)and _wait(0x2E)is not None:
   _ok(0x3C,b'\x050.5.1')
   _up=True
   return True
 _up=False
 return False
def setup_i2c():
 global _uart
 _uart=False
 while not begin():
  utime.sleep_ms(100)
def setup_serial(rx,tx):
 global _uart
 uart.init(9600,tx=bx.pin(tx),rx=bx.pin(rx))
 _uart=True
 while not begin():
  utime.sleep_ms(100)
def _ensure():
 return _up or begin()
def set_algorithm(n):
 return _ensure()and _ok(0x2D,_w16(n))
def _req(cmd,data=b''):
 global _info,_obj
 if not _ensure()or not _tx(cmd,data):
  return False
 f=_wait(0x29)
 if f is None or len(f[1])<6:
  return False
 d=f[1]
 _info=(_i16(d,0),_i16(d,2),_i16(d,4))
 obj=[]
 for _ in range(_info[0]):
  f=_wait()
  if f is None or f[0]not in(0x2A,0x2B)or len(f[1])<10:
   _obj=obj
   return False
  d=f[1]
  obj.append((f[0],_i16(d,0),_i16(d,2),_i16(d,4),_i16(d,6),_i16(d,8)))
 _obj=obj
 return True
def request():
 return _req(0x20)
def request_by_id(i):
 return _req(0x26,_w16(i))
def available():
 return _info[0]>0
def is_learned(i):
 return 0<i<=_info[1]
def count_learned_ids():
 return _info[1]
def _n(k):
 c=0
 for o in _obj:
  if o[0]==k:
   c+=1
 return c
def count_blocks():
 return _n(0x2A)
def count_arrows():
 return _n(0x2B)
def _center(k):
 best=None
 bd=0
 for o in _obj:
  if o[0]!=k:
   continue
  if k==0x2A:
   x=o[1]
   y=o[2]
  else:
   x=(o[1]+o[3])//2
   y=(o[2]+o[4])//2
  dd=(x-160)**2+(y-120)**2
  if best is None or dd<bd:
   best=o
   bd=dd
 return best
def _get(o,props,p,none):
 if o is None:
  return none
 return o[1+props.index(p)]
def block_info(p):
 return _get(_center(0x2A),_BP,p,0)
def arrow_info(p):
 return _get(_center(0x2B),_AP,p,0)
def _by_id(k,i):
 for o in _obj:
  if o[0]==k and o[5]==i:
   return o
 return None
def block_info_by_id(i,p):
 return _get(_by_id(0x2A,i),_BP,p,-1)
def arrow_info_by_id(i,p):
 return _get(_by_id(0x2B,i),_AP,p,-1)
def learn_once(i):
 return _ensure()and _ok(0x36,_w16(i))
def forget():
 return _ensure()and _ok(0x37)
def write_osd(t,x,y):
 if not _ensure():
  return False
 b=bx.text(t).encode()
 return _ok(0x34,bytes((len(b),0xFF if x>255 else 0,x&0xFF,y&0xFF))+b)
def clear_osd():
 return _ensure()and _ok(0x35)
def screenshot():
 return _ensure()and _ok(0x39)
def save_model(i):
 return _ensure()and _ok(0x32,_w16(i))
def load_model(i):
 return _ensure()and _ok(0x33,_w16(i))
