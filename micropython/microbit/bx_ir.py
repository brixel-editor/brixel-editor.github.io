import utime,machine
import bx
ANY=999
_HOLD=300
_CODES=(0xFF6897,0,0xFF30CF,1,0xFF18E7,2,0xFF7A85,3,0xFF10EF,4,0xFF38C7,5,0xFF5AA5,6,0xFF42BD,7,0xFF4AB5,8,0xFF52AD,9,0xFFA25D,10,0xFF629D,11,0xFFE21D,12,0xFF22DD,20,0xFF02FD,21,0xFFC23D,22,0xFFE01F,30,0xFFA857,31,0xFF906F,32,0xFF9867,100,0xFFB04F,200)
_pin=16
_p=None
_pend=0
_cur=0
_at=0
_ask=None
def pins(pin=16):
 global _pin,_p
 _pin=pin
 _p=None
def button_of(code):
 for i in range(0,len(_CODES),2):
  if _CODES[i]==code:
   return _CODES[i+1]
 return-1
def code_of(b):
 for i in range(1,len(_CODES),2):
  if _CODES[i]==b:
   return _CODES[i-1]
 return 0
def _frame():
 global _pend
 p=_p
 t=machine.time_pulse_us
 if p.read_digital():
  return
 if t(p,0,12000)<0:
  return
 h=t(p,1,6000)
 if h<3500:
  return
 v=0
 for i in range(32):
  d=t(p,1,3000)
  if d<0:
   return
  v=(v<<1)|(1 if d>1000 else 0)
 if v and v!=0xFFFFFFFF:
  _pend=v
def _tick():
 try:
  _frame()
 except Exception:
  pass
def _begin():
 global _p
 _p=bx.pin(_pin)
 _p.read_digital()
 _p.set_pull(_p.PULL_UP)
 try:
  from microbit import run_every
  run_every(_tick,ms=3)
 except Exception:
  pass
def poll():
 if _p is None:
  _begin()
 _frame()
def new_round():
 global _cur,_ask
 _cur=_ask=0
def _update():
 global _cur,_pend,_at,_ask
 poll()
 now=utime.ticks_ms()
 if _ask is not None:
  if _ask and utime.ticks_diff(now,_at)<=200:
   return
  _ask=1
  _cur=0
  _at=now
 elif _cur and utime.ticks_diff(now,_at)>_HOLD:
  _cur=0
 if not _cur and _pend:
  _cur=_pend
  _pend=0
  _at=now
def pressed(b):
 _update()
 if not _cur:
  return False
 return b==ANY or button_of(_cur)==b
def button():
 _update()
 return button_of(_cur)if _cur else-1
def raw():
 _update()
 return _cur
_MAP={0:2,1:3,2:4,3:31,4:28,5:14,6:37,7:11,8:10,9:9,10:30,11:23,12:12,13:17,14:1,15:13,16:34,19:26,20:32}
def send_code(code,pin=0):
 import music
 p=bx.pin(pin)
 n=_MAP[pin]
 base=0x50000800 if n>=32 else 0x50000500
 b=1<<(n&31)
 m=machine.mem32
 s=base+0x18
 c=base+0x1C
 music.pitch(38000,-1,p,False)
 us=utime.sleep_us
 m[c]=b
 try:
  m[s]=b
  us(9000)
  m[c]=b
  us(4500)
  for i in range(31,-1,-1):
   m[s]=b
   us(560)
   m[c]=b
   us(1690 if(code>>i)&1 else 560)
  m[s]=b
  us(560)
  m[c]=b
 finally:
  music.stop(p)
  p.write_digital(0)
def send(b,pin=0):
 c=code_of(b)
 if c:
  send_code(c,pin)
