import math
import utime
import bx
import bx_store
_LN10=2.302585093
def _avg(p,n):
 s=0
 for _ in range(n):
  s+=p.read_analog()
 return s/n
_tp=None
_toff=0.0
_tlast=0.0
def thermistor_pins(pin=bx.dp('a0')):
 global _tp,_toff
 _tp=bx.pin(pin)
 _toff=bx_store.load(0,0.0)
def _tmeasure():
 if _tp is None:
  thermistor_pins()
 bx_store.tick()
 r=_avg(_tp,5)/1023
 if r<=0.002 or r>=0.998:
  return None
 ohm=10000*r/(1-r)
 return 1/(1/298.15+math.log(ohm/9620)/3750)-273.15
def thermistor_celsius():
 global _tlast
 t=_tmeasure()
 if t is not None:
  _tlast=bx.rnd(t+_toff,1)
 return _tlast
def thermistor_fahrenheit():
 return bx.rnd(thermistor_celsius()*9/5+32,1)
def thermistor_raw():
 if _tp is None:
  thermistor_pins()
 return _tp.read_analog()
def thermistor_calibrate(actual):
 global _toff
 t=_tmeasure()
 if t is None:
  return
 _toff=actual-t
 bx_store.save(0,_toff)
def thermistor_reset_calibration():
 global _toff
 if _tp is None:
  thermistor_pins()
 _toff=0.0
 bx_store.forget(0)
_up=None
_udark=0.0
def uv_pins(pin=bx.dp('a0')):
 global _up,_udark
 _up=bx.pin(pin)
 v=bx_store.load(5,0.0)
 _udark=v if 0<=v<1000 else 0.0
def uv_millivolts():
 if _up is None:
  uv_pins()
 bx_store.tick()
 m=_avg(_up,10)*3300/1023-_udark
 return bx.rnd(m if m>0 else 0,0)
def uv_index():
 return bx.rnd(uv_millivolts()/100,1)
def uv_raw():
 if _up is None:
  uv_pins()
 return _up.read_analog()
def uv_calibrate_dark():
 global _udark
 if _up is None:
  uv_pins()
 _udark=_avg(_up,20)*3300/1023
 bx_store.save(5,_udark)
def uv_reset_calibration():
 global _udark
 if _up is None:
  uv_pins()
 _udark=0.0
 bx_store.forget(5)
_sp=None
_soff=96.1
_srms=0.0
_sp2p=0
_st=None
def sound_pins(pin=bx.dp('a0')):
 global _sp,_soff,_st
 _sp=bx.pin(pin)
 v=bx_store.load(6,96.1)
 _soff=v if 0<v<200 else 96.1
 _st=None
def _smeasure():
 global _srms,_sp2p,_st
 if _sp is None:
  sound_pins()
 bx_store.tick()
 if _st is not None and utime.ticks_diff(utime.ticks_ms(),_st)<20:
  return
 lo=32767
 hi=-1
 n=0
 s=0
 q=0
 t0=utime.ticks_ms()
 rd=_sp.read_analog
 while utime.ticks_diff(utime.ticks_ms(),t0)<50:
  v=rd()
  if v<lo:
   lo=v
  if v>hi:
   hi=v
  s+=v
  q+=v*v
  n+=1
 _sp2p=hi-lo if hi>=lo else 0
 m=s/n
 var=q/n-m*m
 _srms=math.sqrt(var if var>0 else 0)*3.3/1023
 _st=utime.ticks_ms()
def _sfloor():
 f=0.29*3.3/1023
 return _srms if _srms>f else f
def sound_level():
 _smeasure()
 v=(_sp2p*100+511)//1023
 return 100 if v>100 else v
def sound_decibels():
 _smeasure()
 return bx.rnd(20*math.log(_sfloor())/_LN10+_soff,1)
def sound_amplitude():
 _smeasure()
 return _sp2p
def sound_raw():
 if _sp is None:
  sound_pins()
 return _sp.read_analog()
def sound_calibrate(db):
 global _soff,_st
 _st=None
 _smeasure()
 _soff=db-20*math.log(_sfloor())/_LN10
 bx_store.save(6,_soff)
def sound_reset_calibration():
 global _soff
 if _sp is None:
  sound_pins()
 _soff=96.1
 bx_store.forget(6)
