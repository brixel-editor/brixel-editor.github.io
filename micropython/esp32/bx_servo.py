import bx
STD=0
GEEK360=1
WHEEL=2
_P=(500,990,1510,2020,2500)
_s={}
def _go(p,us,deg):
 bx.pwm(bx.pin(p),20,int(us*1023/20000+0.5),True)
 _s[p]=[deg,us,1]
def _cl(v,lo,hi):
 return lo if v<lo else(hi if v>hi else v)
def angle(p,deg,kind=STD):
 if kind==GEEK360:
  deg=_cl(deg,0,360)
  i=int(deg//90)
  if i>3:
   i=3
  us=_P[i]+int((deg-i*90)*(_P[i+1]-_P[i])/90+0.5)
 elif kind==WHEEL:
  deg=_cl(deg,0,180)
  us=500+int(deg*2000/180+0.5)
 else:
  deg=_cl(deg,0,180)
  us=544+int(deg*1856/180+0.5)
 _go(p,us,deg)
def pulse(p,us,kind=STD):
 us=int(_cl(us,500,5000 if kind==GEEK360 else 2500))
 deg=_s[p][0]if p in _s else 0
 if kind==STD:
  deg=_cl((us-544)*180/1856,0,180)
 _go(p,us,deg)
def wheel(p,d,speed,kind=WHEEL):
 if speed<0:
  speed=-speed
  d=0 if d else 1
 if speed>100:
  speed=100
 c=1500
 span=500
 if kind==GEEK360:
  c=4000
  span=1000
 elif kind==WHEEL:
  span=1000
 x=int(speed*span/100+0.5)
 _go(p,c-x if d else c+x,_s[p][0]if p in _s else 0)
def release(p):
 bx.pin(p).write_digital(0)
 if p in _s:
  _s[p][2]=0
def value(p,what=0):
 s=_s.get(p)
 if s is None:
  return 0
 return s[what]
def geek360(p,deg):
 angle(p,deg,GEEK360)
def geek5kg(p,d,speed):
 wheel(p,d,speed,GEEK360)
def green(p,d,speed):
 wheel(p,d,speed,WHEEL)
def drive(kind,move,pin_l,speed_l,pin_r,speed_r):
 k=GEEK360 if str(kind).upper()in('5KG','GEEK5KG')else WHEEL
 m=str(move).upper()
 if m=='STOP':
  wheel(pin_l,0,0,k)
  wheel(pin_r,0,0,k)
  return
 t={'FWD':(0,1),'BACK':(1,0),'LEFT':(1,1),'RIGHT':(0,0)}.get(m,(0,1))
 dl=t[0]
 dr=t[1]
 if k==GEEK360:
  dl=1-dl
  dr=1-dr
 wheel(pin_l,dl,speed_l,k)
 wheel(pin_r,dr,speed_r,k)
def drv_config(addr=0x40):
 import bx_pca9685 as p
 p.config(addr)
def drv_pulse(ch,us):
 import bx_pca9685 as p
 p.pulse(ch,us)
def drv_angle(ch,deg):
 import bx_pca9685 as p
 p.angle(ch,deg)
def drv_release(ch):
 import bx_pca9685 as p
 p.release(ch)
