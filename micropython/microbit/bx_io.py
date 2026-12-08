import utime
import bx
_st={}
def set(p,v):
 v=1 if v else 0
 bx.pin(p).write_digital(v)
 _st[p]=v
def on(p):
 set(p,1)
def off(p):
 set(p,0)
def toggle(p):
 set(p,0 if _st.get(p)else 1)
def pwm(p,v):
 o=bx.pin(p)
 v=0 if v<0 else(255 if v>255 else int(v))
 bx.pwm(o,2,(v*1023+127)//255)
 _st[p]=1 if v else 0
def _rgb(c):
 if isinstance(c,(tuple,list)):
  return c[0],c[1],c[2]
 if isinstance(c,str):
  c=int(c.lstrip('#'),16)
 return(c>>16)&255,(c>>8)&255,c&255
def rgb(r_pin,g_pin,b_pin,color):
 r,g,b=_rgb(color)
 pwm(r_pin,r)
 pwm(g_pin,g)
 pwm(b_pin,b)
def traffic(r_pin,y_pin,g_pin,color=None):
 c=str(color)[:1].lower()
 set(r_pin,c=='r')
 set(y_pin,c=='y')
 set(g_pin,c=='g')
def read(p,pull=None):
 o=bx.pin(p)
 u=o.PULL_UP if pull=='up'else o.PULL_DOWN if pull=='down'else o.NO_PULL
 try:
  o.set_pull(u)
 except ValueError:
  o.read_digital()
  o.set_pull(u)
 return o.read_digital()
def analog(p,n=1):
 o=bx.pin(p)
 if n<=1:
  return o.read_analog()
 s=0
 for _ in range(n):
  s+=o.read_analog()
  utime.sleep_us(100)
 return s/n
def percent(p,lo=0,hi=1023):
 if hi==lo:
  return 0
 v=(analog(p)-lo)*100/(hi-lo)
 return bx.rnd(0 if v<0 else(100 if v>100 else v),1)
def touch_key(p):
 a=analog(p)
 for i,c in enumerate((203,409,614,820)):
  if abs(a-c)<60:
   return i+1
 return 0
def joystick(x_pin,y_pin):
 return analog(x_pin),analog(y_pin)
def joystick_dir(x_pin,y_pin,dead=150):
 x,y=joystick(x_pin,y_pin)
 dx=x-512
 dy=y-512
 if abs(dx)<dead and abs(dy)<dead:
  return 'center'
 if abs(dx)>=abs(dy):
  return 'right'if dx>0 else 'left'
 return 'up'if dy>0 else 'down'
_cz={}
def current_zero(p):
 _cz[p]=analog(p,16)
def current(p):
 z=_cz.get(p,520)
 return bx.rnd((analog(p,16)-z)*3300/1023/20.5,1)
_MQ={2:(574.25,-2.222,9.83),3:(0.3934,-1.504,60),4:(1012.7,-2.786,4.4),5:(80.897,-2.431,6.5),6:(2127.2,-2.526,10),7:(99.042,-1.518,27.5),8:(976.97,-0.688,70),9:(1000.5,-2.186,9.6),135:(110.47,-2.862,3.6)}
_r0={}
def mq_raw(p):
 return analog(p,16)
def mq_ratio(p):
 a=analog(p,16)
 return(1023-a)/(a if a>1 else 1)
def mq_calibrate(model,p):
 m=_MQ.get(model)
 if m is None:
  return-1
 s=0
 for _ in range(20):
  s+=mq_ratio(p)
  utime.sleep_ms(50)
 _r0[model]=s/20/m[2]
 return bx.rnd(_r0[model],2)
def mq_ppm(model,p):
 m=_MQ.get(model)
 r0=_r0.get(model)
 if m is None or not r0:
  return-1
 r=mq_ratio(p)/r0
 if r<=0:
  return-1
 return bx.rnd(m[0]*(r**m[1]),1)
