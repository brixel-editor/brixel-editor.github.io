import utime,machine
import bx
_MAP={0:2,1:3,2:4,3:31,4:28,5:14,6:37,7:11,8:10,9:9,10:30,11:23,12:12,13:17,14:1,15:13,16:34,19:26,20:32}
_N=2500
_pin=13
_kind=11
_f=False
_p=None
_g=None
_us=2.46
_at=-9999
_ok=False
_t=0
_h=-1
_hi=0
@micropython.asm_thumb
def _cap(r0,r1,r2,r3):
 label(loop)
 ldr(r4,[r2,0])
 and_(r4,r3)
 mov(r5,0)
 cmp(r4,0)
 beq(skip)
 mov(r5,1)
 label(skip)
 strb(r5,[r0,0])
 mov(r6,20)
 label(dly)
 sub(r6,1)
 bne(dly)
 add(r0,1)
 sub(r1,1)
 bne(loop)
def pins(pin=13,kind=11,fahrenheit=False):
 global _pin,_kind,_f,_p,_at
 _pin=pin
 _kind=kind
 _f=fahrenheit
 _p=None
 _at=-9999
def _read():
 global _p,_g,_us,_at,_ok
 now=utime.ticks_ms()
 if _p is not None and utime.ticks_diff(now,_at)<2000:
  return _ok
 b=bytearray(_N)
 if _p is None:
  _p=bx.pin(_pin)
  n=_MAP[_pin]
  _g=((0x50000810 if n>=32 else 0x50000510),1<<(n&31))
  _p.read_digital()
  _p.set_pull(_p.PULL_UP)
  s=machine.disable_irq()
  t=utime.ticks_us()
  _cap(b,_N,_g[0],_g[1])
  t=utime.ticks_diff(utime.ticks_us(),t)
  machine.enable_irq(s)
  _us=t/_N
  utime.sleep_ms(1000)
 _at=utime.ticks_ms()
 p=_p
 p.write_digital(0)
 utime.sleep_ms(20 if _kind==11 else 2)
 p.read_digital()
 p.set_pull(p.PULL_UP)
 s=machine.disable_irq()
 _cap(b,_N,_g[0],_g[1])
 machine.enable_irq(s)
 _ok=_decode(b)
 return _ok
def _decode(b):
 runs=[]
 n=0
 for v in b:
  if v:
   n+=1
  elif n:
   runs.append(n)
   n=0
 if len(runs)<40:
  return False
 runs=runs[-40:]
 cut=48/_us
 d=bytearray(5)
 for i in range(40):
  d[i>>3]=(d[i>>3]<<1)|(1 if runs[i]>cut else 0)
 if(d[0]+d[1]+d[2]+d[3])&0xFF!=d[4]:
  return False
 global _t,_h,_hi
 if _kind==11:
  h=d[0]+d[1]/10
  t=d[2]+(d[3]&0x7F)/10
  if d[3]&0x80:
   t=-t
 else:
  h=((d[0]<<8)|d[1])/10
  t=(((d[2]&0x7F)<<8)|d[3])/10
  if d[2]&0x80:
   t=-t
 if h>100:
  return False
 tf=t*9/5+32
 _t=bx.rnd(tf if _f else t,1)
 _h=bx.rnd(h,1)
 _hi=bx.rnd(_heat(tf,h)if _f else(_heat(tf,h)-32)*5/9,1)
 return True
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
