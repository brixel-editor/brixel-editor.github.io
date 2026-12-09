import utime
import onewire,ds18x20
import bx
_MAX=8
_pin=bx.dp('wt')
_f=False
_d=None
_addr=[]
_c=[0.0]*_MAX
_at=0
def pins(pin=bx.dp('wt'),fahrenheit=False):
 global _pin,_f,_d
 _pin=pin
 _f=fahrenheit
 _d=None
def _scan():
 global _addr
 try:
  _addr=_d.scan()[:_MAX]
 except Exception:
  _addr=[]
def _convert():
 try:
  _d.convert_temp()
 except Exception:
  pass
def _take():
 for k in range(len(_addr)):
  try:
   v=_d.read_temp(_addr[k])
  except Exception:
   v=None
  if v is not None:
   _c[k]=bx.rnd(v,1)
def temperature(index=0):
 global _d,_at
 if _d is None:
  _d=ds18x20.DS18X20(onewire.OneWire(bx.pin(_pin).p))
  _scan()
  _convert()
  utime.sleep_ms(750)
  _take()
  _convert()
  _at=utime.ticks_ms()
 elif utime.ticks_diff(utime.ticks_ms(),_at)>=750:
  _take()
  if not _addr:
   _scan()
  _convert()
  _at=utime.ticks_ms()
 if index<0 or index>=_MAX:
  return 0
 c=_c[index]
 return bx.rnd(c*9/5+32,1)if _f else c
