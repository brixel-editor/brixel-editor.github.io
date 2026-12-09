import utime
import bx
import bx_store
_d=_c=None
_scale=1.0
_off=0.0
_last=0
_begun=False
def pins(dout=bx.dp('hx')[0],clk=bx.dp('hx')[1]):
 global _d,_c,_begun
 _d=bx.pin(dout)
 _c=bx.pin(clk)
 _c.write_digital(0)
 _begun=False
def _read():
 global _last
 t0=utime.ticks_ms()
 while _d.read_digital():
  if utime.ticks_diff(utime.ticks_ms(),t0)>1000:
   return _last
 rd=_d.read_digital
 hi=_c.write_digital
 v=0
 for _ in range(24):
  hi(1)
  hi(0)
  v=(v<<1)|rd()
 hi(1)
 hi(0)
 if v&0x800000:
  v-=0x1000000
 _last=v
 return v
def _avg(n):
 s=0
 for _ in range(n):
  s+=_read()
 return s/n
def _ensure():
 global _begun,_scale,_off
 if _d is None:
  pins()
 bx_store.tick()
 if _begun:
  return
 _begun=True
 s=bx_store.load(7,0)
 if s!=0 and s==s:
  _scale=s
 o=bx_store.load(8,None)
 if o is not None and o==o:
  _off=o
 else:
  _off=_avg(10)
def weight():
 _ensure()
 return bx.rnd((_read()-_off)/_scale,1)
def raw():
 _ensure()
 return _read()
def tare():
 global _off
 _ensure()
 _off=_avg(10)
 bx_store.save(8,_off)
def calibrate(grams):
 global _scale
 _ensure()
 if grams<=0:
  return
 v=_avg(10)-_off
 if abs(v)<10:
  return
 _scale=v/grams
 bx_store.save(7,_scale)
def reset_calibration():
 global _scale,_off
 _ensure()
 _scale=1.0
 bx_store.forget(7)
 bx_store.forget(8)
 _off=_avg(10)
