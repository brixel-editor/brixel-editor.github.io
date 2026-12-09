from machine import Pin,ADC,PWM,I2C,UART,SPI
import time
_BAD=(1,3,6,7,8,9,10,11,20,24,28,29,30,31)
_P={}
def sleep(ms):
 time.sleep_ms(int(ms))
def running_time():
 return time.ticks_ms()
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
   s._to('A')
   try:
    s.adc=ADC(s.p,atten=ADC.ATTN_11DB)
   except TypeError:
    s.adc=ADC(s.p)
    s.adc.atten(ADC.ATTN_11DB)
  return s.adc
 def read_analog(s):
  return s._adc().read_u16()>>6
 def read_adc(s):
  return s._adc().read_u16()>>4
 def write_analog(s,v):
  v=0 if v<0 else(1023 if v>1023 else int(v))
  d=v*65535//1023
  if s.m!='P':
   s._to('P')
   s.pwm=PWM(s.p,freq=s.f,duty_u16=d)
  else:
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
   if not 0<=p<=39 or p in _BAD:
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
  s.sda=21
  s.scl=22
 def init(s,freq=100000,sda=None,scl=None):
  s.f=freq
  if sda is not None:
   s.sda=sda.n if hasattr(sda,'n')else sda
  if scl is not None:
   s.scl=scl.n if hasattr(scl,'n')else scl
  s.b=None
 def _bus(s):
  if s.b is None:
   s.b=I2C(0,scl=Pin(s.scl),sda=Pin(s.sda),freq=s.f)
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
  t=tx.n if hasattr(tx,'n')else(17 if tx is None else tx)
  r=rx.n if hasattr(rx,'n')else(16 if rx is None else rx)
  s.u=UART(2,baudrate=baudrate,bits=bits,parity=parity,stop=stop,tx=t,rx=r)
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
  g=lambda o,d:d if o is None else(o.n if hasattr(o,'n')else o)
  s.b=SPI(2,baudrate=baudrate,bits=bits,polarity=mode>>1,phase=mode&1,sck=Pin(g(sclk,18)),mosi=Pin(g(mosi,23)),miso=Pin(g(miso,19)))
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
