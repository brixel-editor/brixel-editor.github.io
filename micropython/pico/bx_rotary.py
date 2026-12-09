import utime
import bx
_clk=_dt=_sw=None
_old=1
_count=0
_dir=0
_at=0
_edge=0
def pins(clk=bx.dp('rot')[0],dt=bx.dp('rot')[1],sw=bx.dp('rot')[2]):
 global _clk,_dt,_sw,_old
 _clk=bx.pin(clk)
 _dt=bx.pin(dt)
 _sw=bx.pin(sw)if sw>=0 else None
 for p in(_clk,_dt,_sw):
  if p is not None:
   p.read_digital()
   p.set_pull(p.PULL_UP)
 _old=_dt.read_digital()
def poll():
 global _old,_count,_dir,_at,_edge
 if _dt is None:
  pins()
 d=_dt.read_digital()
 if _old==1 and d==0:
  us=utime.ticks_us()
  if utime.ticks_diff(us,_edge)>=1000:
   _edge=us
   _dir=1 if _clk.read_digital()else-1
   _count+=_dir
   _at=utime.ticks_ms()
 _old=d
def value():
 poll()
 return _count
def direction():
 poll()
 return _dir if _dir and utime.ticks_diff(utime.ticks_ms(),_at)<300 else 0
def pressed():
 if _dt is None:
  pins()
 return 1 if _sw is not None and _sw.read_digital()==0 else 0
def reset():
 global _count,_dir
 poll()
 _count=0
 _dir=0
