import utime
from machine import time_pulse_us
import bx
_echo=_trig=None
_mm=False
_us=0
_at=None
def pins(echo=bx.dp('son')[0],trig=bx.dp('son')[1],mm=False):
 global _echo,_trig,_mm,_at
 _echo=bx.pin(echo)
 _trig=bx.pin(trig)
 _mm=mm
 _trig.write_digital(0)
 _at=None
def _measure():
 global _us,_at
 if _echo is None:
  pins()
 if _at is not None and utime.ticks_diff(utime.ticks_ms(),_at)<50:
  return _us
 _trig.write_digital(0)
 utime.sleep_us(2)
 _trig.write_digital(1)
 utime.sleep_us(10)
 _trig.write_digital(0)
 _echo.read_digital()
 t=time_pulse_us(_echo.p,1,30000)
 _us=t if t>0 else 0
 _at=utime.ticks_ms()
 return _us
def cm():
 t=_measure()
 return-1 if t<=0 else bx.rnd(t*0.0343/2,1)
def mm():
 t=_measure()
 return-1 if t<=0 else bx.rnd(t*0.343/2,0)
def distance():
 return mm()if _mm else cm()
