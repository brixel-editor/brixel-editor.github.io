from machine import Pin,ADC,PWM,I2C,UART,SPI
import time
import os
_m=os.uname().machine
CHIP='rp2350'if '2350'in _m else 'rp2040'
W=' W 'in _m+' '
_T=dict(x=28,b=(23,24,29)+((25,)if W else()),i=(4,5),u=(4,5),s=(2,3,0),ser=(5,4),son=(7,8),rot=(2,3,4),hx=(2,3),dc=(16,17),stp=(18,19,20,21),a0=26,a1=27,dht=7,wt=26,bz=7,ir=(11,12),sd=(3,0,2,1))
_BAD=_T['b']
_P={}
_U_TX={0:0,12:0,16:0,28:0,4:1,8:1,20:1,24:1}
_U_RX={1:0,13:0,17:0,29:0,5:1,9:1,21:1,25:1}
def dp(k):
 return _T[k]
def sleep(ms):
 time.sleep_ms(int(ms))
def running_time():
 return time.ticks_ms()
def _n(o):
 return o.n if hasattr(o,'n')else o
class _Pin:
 NO_PULL=0
 PULL_UP=1
 PULL_DOWN=2
 def __init__(s,n):
  s.n=n
  s.p=Pin(n)
  s.m=None
  s.pu=None
  s.adc=None
  s.pwm=None
  s.f=1000
 def _to(s,m):
  if s.m==m:
   return
  if s.pwm:
   s.pwm.deinit()
   s.pwm=None
  s.adc=None
  if m=='O':
   s.p.init(Pin.OUT)
  elif m=='I':
   s.p.init(Pin.IN,s.pu)
  s.m=m
 def write_digital(s,v):
  s._to('O')
  s.p.value(1 if v else 0)
 def read_digital(s):
  s._to('I')
  return s.p.value()
 def set_pull(s,v):
  s.pu=(None,Pin.PULL_UP,Pin.PULL_DOWN)[v]
  s.m=None
  s._to('I')
 def _adc(s):
  if s.m!='A':
   if s.n not in(26,27,28):
    raise ValueError('analog pin %d (26 27 28)'%s.n)
   s._to('A')
   s.adc=ADC(s.p)
  return s.adc
 def read_analog(s):
  return s._adc().read_u16()>>6
 def read_adc(s):
  return s.read_analog()
 def write_analog(s,v):
  v=0 if v<0 else(1023 if v>1023 else int(v))
  d=v*65535//1023
  if s.m!='P':
   s._to('P')
   s.pwm=PWM(s.p)
   s.pwm.freq(s.f)
  s.pwm.duty_u16(d)
 def set_analog_period(s,ms):
  s.set_analog_period_microseconds(int(ms)*1000)
 def set_analog_period_microseconds(s,us):
  f=1000000//max(1,int(us))
  if f!=s.f:
   s.f=f
   if s.pwm:
    s.pwm.freq(f)
def pin(p):
 if isinstance(p,int):
  o=_P.get(p)
  if o is None:
   if not 0<=p<=_T['x']or p in _BAD:
    raise ValueError('pin %d'%p)
   o=_P[p]=_Pin(p)
  return o
 return p
def adc(p):
 return pin(p).read_adc()
def text(v):
 if isinstance(v,float):
  if v!=v:
   return 'nan'
  if v==int(v)and-1e9<v<1e9:
   return str(int(v))
  s=('%.2f'%v).rstrip('0').rstrip('.')
  return '0'if s=='-0'else s
 return str(v)
def rnd(v,digits=0):
 m=10**digits
 r=int(abs(v)*m+0.5)/m
 r=-r if v<0 else r
 return int(r)if digits==0 else r
class _I2C:
 def __init__(s):
  s.b=None
  s.f=100000
  s.sda,s.scl=_T['i']
 def init(s,freq=100000,sda=None,scl=None):
  s.f=freq
  if sda is not None:
   s.sda=_n(sda)
  if scl is not None:
   s.scl=_n(scl)
  s.b=None
 def _bus(s):
  if s.b is None:
   k=(s.sda>>1)&1
   if s.sda%2 or s.scl!=s.sda+1:
    raise ValueError('I2C SDA %d SCL %d (SDA 4 SCL 5)'%(s.sda,s.scl))
   s.b=I2C(k,scl=Pin(s.scl),sda=Pin(s.sda),freq=s.f)
  return s.b
 def write(s,a,d,repeat=False):
  b=s._bus()
  if not d:
   try:
    b.writeto(a,b'')
    return
   except OSError:
    raise
   except Exception:
    if a not in b.scan():
     raise OSError(19)
    return
  b.writeto(a,d,not repeat)
 def read(s,a,n,repeat=False):
  return s._bus().readfrom(a,n,not repeat)
 def scan(s):
  return s._bus().scan()
i2c=_I2C()
class _UART:
 def __init__(s):
  s.u=None
 def init(s,baudrate=9600,bits=8,parity=None,stop=1,tx=None,rx=None):
  if s.u:
   s.u.deinit()
   s.u=None
  if tx is None and rx is None:
   return
  dt,dr=_T['u']
  t=dt if tx is None else _n(tx)
  r=dr if rx is None else _n(rx)
  k=_U_TX.get(t)
  if k is None or _U_RX.get(r)!=k:
   raise ValueError('UART TX %d RX %d (TX 4 RX 5 / TX 8 RX 9 / TX 0 RX 1)'%(t,r))
  s.u=UART(k,baudrate=baudrate,bits=bits,parity=parity,stop=stop,tx=Pin(t),rx=Pin(r))
 def write(s,b):
  if s.u:
   s.u.write(b)
 def any(s):
  return s.u.any()if s.u else 0
 def read(s,n=None):
  if not s.u:
   return None
  return s.u.read(n)if n else s.u.read()
 def readline(s):
  return s.u.readline()if s.u else None
uart=_UART()
class _SPI:
 def __init__(s):
  s.b=None
 def init(s,baudrate=1000000,bits=8,mode=0,sclk=None,mosi=None,miso=None):
  g=lambda o,d:d if o is None else _n(o)
  ck,mo,mi=_T['s']
  ck,mo,mi=g(sclk,ck),g(mosi,mo),g(miso,mi)
  k=(ck>>3)&1
  s.b=SPI(k,baudrate=baudrate,bits=bits,polarity=mode>>1,phase=mode&1,sck=Pin(ck),mosi=Pin(mo),miso=Pin(mi))
 def _bus(s):
  if s.b is None:
   s.init()
  return s.b
 def write(s,b):
  s._bus().write(b)
 def read(s,n,out=0):
  return s._bus().read(n,out)
 def write_readinto(s,o,i):
  s._bus().write_readinto(o,i)
spi=_SPI()
def i2c_has(addr):
 try:
  i2c.write(addr,b'')
  return True
 except OSError:
  return False
def i2c_find(*addrs):
 for a in addrs:
  if i2c_has(a):
   return a
 return 0
def i2c_w(addr,data):
 try:
  i2c.write(addr,bytes(data))
  return True
 except OSError:
  return False
def i2c_r(addr,reg,n):
 try:
  i2c.write(addr,bytes((reg,)),True)
  return i2c.read(addr,n)
 except OSError:
  return None
def pwm(o,ms,v,lock=False):
 o.set_analog_period(ms)
 o.write_analog(v)
