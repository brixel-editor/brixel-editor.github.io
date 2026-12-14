import time,machine
import bx
ANY=999
_HOLD=300
_CODES=(0xFF6897,0,0xFF30CF,1,0xFF18E7,2,0xFF7A85,3,0xFF10EF,4,0xFF38C7,5,0xFF5AA5,6,0xFF42BD,7,0xFF4AB5,8,0xFF52AD,9,0xFFA25D,10,0xFF629D,11,0xFFE21D,12,0xFF22DD,20,0xFF02FD,21,0xFFC23D,22,0xFFE01F,30,0xFFA857,31,0xFF906F,32,0xFF9867,100,0xFFB04F,200)
_pin=None
_p=None
_pend=0
_cur=0
_at=0
_ask=None
_tx=None
_txn=-1
_sent=None
_bad=0
_badt=0
_deaf=False
def _watch(on):
 global _bad,_deaf
 _bad=0
 _deaf=False
 if _p:
  _p.irq(handler=_edge if on else None,trigger=machine.Pin.IRQ_FALLING)
def pins(pin=None):
 global _pin,_p,_pend,_cur
 _watch(False)
 _pin=bx.dp('ir')[0]if pin is None else pin
 _pend=_cur=0
 o=bx.pin(_pin)
 o.set_pull(o.NO_PULL if bx.CHIP in('esp32','cam')and o.n>=34 else o.PULL_UP)
 _p=o.p
 _watch(True)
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
def _edge(p):
 global _bad,_badt,_deaf
 if _deaf:
  return
 now=time.ticks_ms()
 if _read(p):
  _bad=0
  return
 if not _bad or time.ticks_diff(now,_badt)>200:
  _bad=0
  _badt=now
 _bad+=1+time.ticks_diff(time.ticks_ms(),now)//2
 if _bad>60:
  _deaf=True
  p.irq(handler=None)
def _read(p):
 global _pend
 if p.value():
  return
 t=machine.time_pulse_us
 if t(p,0,12000)<400:
  return
 if t(p,1,6000)<3500:
  return
 h=w=0
 for k in(0,1):
  h=w
  w=0
  for i in range(16):
   d=t(p,1,3000)
   if d<0:
    return
   w=w<<1|(d>1100)
 if(w>>8)^(w&255)==255:
  _pend=h<<16|w
  return True
def _ready():
 if _p is None:
  pins(_pin)
 elif _deaf and time.ticks_diff(time.ticks_ms(),_badt)>500:
  _watch(True)
def new_round():
 global _cur,_ask
 _ready()
 _cur=_ask=0
def _update():
 global _cur,_pend,_at,_ask
 _ready()
 now=time.ticks_ms()
 if _ask is not None:
  if _ask and time.ticks_diff(now,_at)<=200:
   return
  _ask=1
  _cur=0
  _at=now
 elif _cur and time.ticks_diff(now,_at)>_HOLD:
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
def _open(n):
 global _tx,_txn
 if _tx and _txn==n:
  return
 if _tx:
  _tx.deinit()
  _tx=None
 p=machine.Pin(n,machine.Pin.OUT,value=0)
 if bx.CHIP[:2]=='rp':
  _tx=machine.PWM(p)
  _tx.freq(38000)
  _tx.duty_u16(0)
 else:
  from esp32 import RMT
  _tx=RMT(0,pin=p,resolution_hz=1000000,tx_carrier=(38000,33,1))
 _txn=n
def send_code(code,pin=None):
 global _sent
 n=bx.pin(bx.dp('ir')[1]if pin is None else pin).n
 d=[9000,4500]
 for i in range(31,-1,-1):
  d.append(562)
  d.append(1687 if code>>i&1 else 562)
 d.append(562)
 _watch(False)
 try:
  _open(n)
  if _sent is not None:
   g=40-time.ticks_diff(time.ticks_ms(),_sent)
   if 0<g<=40:
    time.sleep_ms(g)
  if bx.CHIP[:2]=='rp':
   us=time.ticks_us
   on=21845
   e=us()
   try:
    for x in d:
     _tx.duty_u16(on)
     on=21845-on
     e=time.ticks_add(e,x)
     while time.ticks_diff(e,us())>0:
      pass
   finally:
    _tx.duty_u16(0)
  else:
   _tx.write_pulses(d,True)
   for i in range(150):
    if _tx.wait_done():
     break
    time.sleep_ms(1)
  _sent=time.ticks_ms()
 finally:
  _watch(True)
def send(b,pin=None):
 c=code_of(b)
 if c:
  send_code(c,pin)
