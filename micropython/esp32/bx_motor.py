import bx
A=0
B=1
AB=2
_dc={}
def dc_pins(n,ina=bx.dp('dc')[0],inb=bx.dp('dc')[1]):
 _dc[n]=(ina,inb)
def dc_run(n,d,pct):
 t=_dc.get(n)or((13,14)if n==1 else None)
 if t is None:
  return
 a=bx.pin(t[0])
 b=bx.pin(t[1])
 if pct<0:
  pct=-pct
  d=0 if d else 1
 if pct>100:
  pct=100
 v=int(pct*1023/100+0.5)
 if d:
  bx.pwm(a,2,0)
  bx.pwm(b,2,v)
 else:
  bx.pwm(b,2,0)
  bx.pwm(a,2,v)
def dc_stop(n,brake=True):
 t=_dc.get(n)or((13,14)if n==1 else None)
 if t is None:
  return
 v=1023 if brake else 0
 bx.pwm(bx.pin(t[0]),2,v)
 bx.pwm(bx.pin(t[1]),2,v)
_addr=0x40
def pca_start(addr,hz):
 import bx_pca9685 as p
 return p.start(addr,hz)
def pca_pwm(addr,ch,on,off):
 import bx_pca9685 as p
 p.pwm(addr,ch,on,off)
def pca_pin(addr,ch,v):
 import bx_pca9685 as p
 p.pin(addr,ch,v)
def pca_us(addr,ch,us):
 import bx_pca9685 as p
 p.us(addr,ch,us)
def driver(addr=0x40):
 global _addr
 _addr=addr
def _drive(base,d,sp):
 pca_pin(_addr,base,0 if d else 4095)
 pca_pin(_addr,base+1,sp)
 pca_pin(_addr,base+2,4095 if d else 0)
def driver_run(which,d,pct):
 if not pca_start(_addr,1000):
  return
 if pct<0:
  pct=-pct
  d=0 if d else 1
 if pct>100:
  pct=100
 sp=int(pct*4095/100+0.5)
 if which!=B:
  _drive(0,d,sp)
 if which!=A:
  _drive(3,0 if d else 1,sp)
def driver_stop(which,brake=True):
 if not pca_start(_addr,1000):
  return
 v=4095 if brake else 0
 if which!=B:
  for c in(0,1,2):
   pca_pin(_addr,c,v)
 if which!=A:
  for c in(3,4,5):
   pca_pin(_addr,c,v)
