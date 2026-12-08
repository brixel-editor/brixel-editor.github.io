from microbit import i2c,sleep
import bx
import bx_store
_A=0x29
_on=False
_begun=False
_off=0
_prev=0
def _w(reg,v):
 bx.i2c_w(_A,(reg,v))
def _ensure():
 global _begun,_off
 bx_store.tick()
 if _begun:
  return
 _begun=True
 v=bx_store.load(15,0)
 if-200<=v<=200:
  _off=v
def _start():
 r=bx.i2c_r(_A,0x89,1)
 if r is None:
  return False
 _w(0x89,(r[0]&0xFE)|1)
 for reg,v in((0x88,0),(0x80,1),(0xFF,1),(0x00,0)):
  _w(reg,v)
 bx.i2c_r(_A,0x91,1)
 for reg,v in((0x91,0x3C),(0x00,1),(0xFF,0),(0x80,0),(0x09,1),(0x80,1),(0xFF,1),(0x00,0),(0x91,0x3C),(0x00,1),(0xFF,0),(0x80,0),(0x00,0x02)):
  _w(reg,v)
 return True
def _raw():
 global _on,_prev
 if not _on:
  c=bx.i2c_r(_A,0xC0,1)
  if c is None or c[0]!=0xEE:
   return-1
  if not _start():
   return-1
  sleep(50)
  _on=True
 d=bx.i2c_r(_A,0x14,12)
 if d is None:
  _on=False
  return-1
 v=(d[10]<<8)|d[11]
 if v==20:
  v=_prev
 else:
  _prev=v
 v=v/4
 if v<=0 or v>=2000:
  return 2000
 return v
def _read():
 _ensure()
 d=_raw()
 if d<0 or d>=2000:
  return d
 d+=_off
 if d<0:
  d=0
 return bx.rnd(d,0)
def mm():
 return _read()
def cm():
 v=_read()
 return-1 if v<0 else bx.rnd(v/10,1)
def calibrate(true_mm):
 global _off
 _ensure()
 if true_mm<0 or true_mm>1500:
  return
 s=0
 n=0
 for _ in range(5):
  d=_raw()
  if 0<d<2000:
   s+=d
   n+=1
  sleep(35)
 if n<3:
  return
 o=bx.rnd(true_mm-s/n,0)
 if o<-200 or o>200:
  return
 _off=o
 bx_store.save(15,o)
def reset_calibration():
 global _off
 _ensure()
 _off=0
 bx_store.forget(15)
