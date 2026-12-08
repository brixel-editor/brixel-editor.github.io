import utime
import bx
_stamp=None
_done=False
_snap=None
_at=0
def set(y,mo,d,h,mi,s):
 global _stamp,_done
 _stamp=(y,mo,d,h,mi,s)
 _done=False
def _bcd(v):
 return((v//10)<<4)|(v%10)
def _week(y,m,d):
 t=(0,3,2,5,0,3,5,1,4,6,2,4)
 if m<3:
  y-=1
 w=(y+y//4-y//100+y//400+t[m-1]+d)%7
 return 7 if w==0 else w
def _mark(y,mo,d,h,mi,s):
 b=((((y-2000)&0x3F)<<2)|(mo>>2),((mo&3)<<6)|(d<<1)|(h>>4),((h&15)<<4)|(mi>>2),((mi&3)<<6)|s)
 return b+(0xB5^b[0]^b[1]^b[2]^b[3],)
def _ensure():
 global _done
 if _done:
  return True
 if not bx.i2c_has(0x68):
  return False
 w=bx.i2c_r(0x68,0x75,1)
 if w and w[0]in(0x68,0x70,0x71,0x73):
  return False
 if _stamp:
  y,mo,d,h,mi,s=_stamp
  m=_mark(y,mo,d,h,mi,s)
  cur=bx.i2c_r(0x68,0x38,5)
  if cur and tuple(cur)==m:
   r=bx.i2c_r(0x68,0x00,1)
   if r and r[0]&0x80:
    bx.i2c_w(0x68,(0x00,r[0]&0x7F))
  else:
   bx.i2c_w(0x68,(0,_bcd(s),_bcd(mi),_bcd(h),_week(y,mo,d),_bcd(d),_bcd(mo),_bcd(y-2000)))
   bx.i2c_w(0x68,(0x38,)+m)
 _done=True
 return True
def _get(i):
 global _snap,_at
 if not _ensure():
  return-1
 now=utime.ticks_ms()
 if _snap is None or utime.ticks_diff(now,_at)>=20:
  d=bx.i2c_r(0x68,0,7)or bx.i2c_r(0x68,0,7)
  if not d:
   _snap=None
   return-1
  _snap=d
  _at=now
 r=_snap
 if i==0:
  return 10*((r[0]&0x70)>>4)+(r[0]&15)
 if i==1:
  return 10*((r[1]&0x70)>>4)+(r[1]&15)
 if i==2:
  if r[2]&0x40:
   h=10*((r[2]&0x10)>>4)+(r[2]&15)
   if h==12:
    h=0
   return h+12 if r[2]&0x20 else h
  return 10*((r[2]&0x30)>>4)+(r[2]&15)
 if i==3:
  return r[3]&7
 if i==4:
  return 10*((r[4]&0x30)>>4)+(r[4]&15)
 if i==5:
  return 10*((r[5]&0x10)>>4)+(r[5]&15)
 return 2000+10*((r[6]&0xF0)>>4)+(r[6]&15)
def year():
 return _get(6)
def month():
 return _get(5)
def day():
 return _get(4)
def weekday():
 return _get(3)
def hour():
 return _get(2)
def minute():
 return _get(1)
def second():
 return _get(0)
def _two(v):
 return '0'+str(v)if v<10 else str(v)
def time():
 h,m,s=hour(),minute(),second()
 if h<0 or m<0 or s<0:
  return '--:--:--'
 return _two(h)+':'+_two(m)+':'+_two(s)
def date():
 y,mo,d=year(),month(),day()
 if y<0 or mo<0 or d<0:
  return '----------'
 return str(y)+'-'+_two(mo)+'-'+_two(d)
def date_time():
 d=date()
 return '---------- --:--:--'if d[0]=='-'else d+' '+time()
