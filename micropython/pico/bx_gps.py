import math
import utime
import bx
import bx_uart
_p=(bx.dp('ser')[1],bx.dp('ser')[0])
_ln=b''
_la=_lo=0
_at=None
_sp=_al=_co=0
_sat=0
_t=None
_d=(0,0,0)
def pins(tx=bx.dp('ser')[0],rx=bx.dp('ser')[1]):
 global _p
 _p=(rx,tx)
def _e6(v,hemi):
 i=v.find('.')
 if i<3:
  return 0
 deg=int(v[:i-2])
 mn=int(v[i-2:i])*10000+int((v[i+1:]+'0000')[:4])
 r=deg*1000000+mn*5//3
 return-r if hemi in('S','W')else r
def _f(s):
 try:
  return float(s)
 except ValueError:
  return 0
def _line(b):
 try:
  _parse(b)
 except Exception:
  pass
def _parse(b):
 global _la,_lo,_at,_sp,_co,_t,_d,_al,_sat
 s=str(b,'utf-8')
 i=s.rfind('*')
 if s[:1]!='$'or i<0:
  return
 body=s[1:i]
 cs=s[i+1:]
 x=0
 for c in body:
  x^=ord(c)
 if cs[:2].upper()!='%02X'%x:
  return
 a=body.split(',')
 k=a[0][2:]
 if k=='RMC'and len(a)>9:
  if len(a[1])>=6 and len(a[9])==6:
   _t=(int(a[1][:2]),int(a[1][2:4]),int(a[1][4:6]))
   _d=(int(a[9][4:6])+2000,int(a[9][2:4]),int(a[9][:2]))
  if a[2]=='A':
   _la=_e6(a[3],a[4])
   _lo=_e6(a[5],a[6])
   _sp=_f(a[7])*1.852
   _co=_f(a[8])
   _at=utime.ticks_ms()
 elif k=='GGA'and len(a)>9:
  _sat=int(_f(a[7]))
  _al=_f(a[9])
def poll():
 global _ln
 bx_uart.use(_p[0],_p[1],9600)
 d=bx_uart.read()
 if not d:
  return
 parts=(_ln+d).split(b'\n')
 _ln=parts[-1]if len(parts[-1])<100 else b''
 for p in parts[:-1]:
  _line(p.strip())
def wait(ms):
 t=utime.ticks_ms()
 while utime.ticks_diff(utime.ticks_ms(),t)<ms:
  poll()
  utime.sleep_ms(20)
def found():
 poll()
 return _at is not None and utime.ticks_diff(utime.ticks_ms(),_at)<3000
def lat():
 poll()
 return _la/1000000
def lng():
 poll()
 return _lo/1000000
def _fmt(v):
 return('-'if v<0 else '')+'%d.%06d'%(abs(v)//1000000,abs(v)%1000000)
def text():
 poll()
 return _fmt(_la)+','+_fmt(_lo)
def speed():
 poll()
 return _sp
def altitude():
 poll()
 return _al
def course():
 poll()
 return _co
def satellites():
 poll()
 return _sat
def _dim(y,m):
 if m==2:
  return 29 if(y%4==0 and y%100!=0)or y%400==0 else 28
 return 30 if m in(4,6,9,11)else 31
def _kst():
 poll()
 if _t is None:
  return 0,0,0,0,0,0
 y,mo,d=_d
 h,mi,se=_t
 h+=9
 if h>=24:
  h-=24
  if y>2000:
   d+=1
   if d>_dim(y,mo):
    d=1
    mo+=1
    if mo>12:
     mo=1
     y+=1
 return y,mo,d,h,mi,se
def year():
 return _kst()[0]
def month():
 return _kst()[1]
def day():
 return _kst()[2]
def hour():
 return _kst()[3]
def minute():
 return _kst()[4]
def second():
 return _kst()[5]
def distance(la1,lo1,la2,lo2):
 a=math.radians(la1)
 b=math.radians(la2)
 dl=math.radians(lo2-lo1)
 x=math.sin(math.radians(la2-la1)/2)**2+math.cos(a)*math.cos(b)*math.sin(dl/2)**2
 return 2*6372795*math.asin(min(1,math.sqrt(x)))
def course_to(la1,lo1,la2,lo2):
 a=math.radians(la1)
 b=math.radians(la2)
 dl=math.radians(lo2-lo1)
 y=math.sin(dl)*math.cos(b)
 x=math.cos(a)*math.sin(b)-math.sin(a)*math.cos(b)*math.cos(dl)
 r=math.degrees(math.atan2(y,x))
 return r+360 if r<0 else r
_N=('N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW')
def direction(la1,lo1,la2,lo2):
 return _N[int((course_to(la1,lo1,la2,lo2)+11.25)/22.5)%16]
