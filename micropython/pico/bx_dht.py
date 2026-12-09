import utime
import dht as _dht
import bx
_pin=bx.dp('dht')
_kind=11
_f=False
_s=None
_at=-9999
_ok=False
_t=0
_h=-1
_hi=0
def pins(pin=bx.dp('dht'),kind=11,fahrenheit=False):
 global _pin,_kind,_f,_s,_at
 _pin=pin
 _kind=kind
 _f=fahrenheit
 _s=None
 _at=-9999
def _read():
 global _s,_at,_ok,_t,_h,_hi
 if _s is not None and utime.ticks_diff(utime.ticks_ms(),_at)<2000:
  return _ok
 if _s is None:
  p=bx.pin(_pin).p
  _s=_dht.DHT11(p)if _kind==11 else _dht.DHT22(p)
  utime.sleep_ms(1000)
 _at=utime.ticks_ms()
 try:
  _s.measure()
  t=_s.temperature()
  h=_s.humidity()
  _ok=0<=h<=100
 except Exception:
  _ok=False
 if _ok:
  tf=t*9/5+32
  _t=bx.rnd(tf if _f else t,1)
  _h=bx.rnd(h,1)
  _hi=bx.rnd(_heat(tf,h)if _f else(_heat(tf,h)-32)*5/9,1)
 return _ok
def _heat(tf,h):
 hi=0.5*(tf+61.0+(tf-68.0)*1.2+h*0.094)
 if hi>79:
  hi=(-42.379+2.04901523*tf+10.14333127*h-0.22475541*tf*h-0.00683783*tf*tf-0.05481717*h*h+0.00122874*tf*tf*h+0.00085282*tf*h*h-0.00000199*tf*tf*h*h)
  if h<13 and 80<=tf<=112:
   hi-=((13-h)*0.25)*((17-abs(tf-95))/17)**0.5
  elif h>85 and 80<=tf<=87:
   hi+=((h-85)*0.1)*((87-tf)*0.2)
 return hi
def temperature():
 _read()
 return _t
def humidity():
 return _h if _read()else-1
def heat_index():
 _read()
 return _hi
