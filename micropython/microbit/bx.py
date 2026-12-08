from microbit import(pin0,pin1,pin2,pin3,pin4,pin5,pin6,pin7,pin8,pin9,pin10,pin11,pin12,pin13,pin14,pin15,pin16,pin19,pin20,i2c)
_PINS=(pin0,pin1,pin2,pin3,pin4,pin5,pin6,pin7,pin8,pin9,pin10,pin11,pin12,pin13,pin14,pin15,pin16,None,None,pin19,pin20)
def pin(p):
 if isinstance(p,int):
  o=_PINS[p]if 0<=p<21 else None
  if o is None:
   raise ValueError('pin %d'%p)
  if p in(3,4,6,7,9,10):
   from microbit import display
   display.off()
  return o
 return p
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
_per=0
_lock=False
def pwm(o,ms,v,lock=False):
 global _per,_lock
 if lock:
  _lock=True
 elif _lock:
  ms=20
 if ms!=_per:
  o.set_analog_period(ms)
  _per=ms
 o.write_analog(v)
