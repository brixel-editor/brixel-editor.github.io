import bluetooth
import utime
from bx_bt import _str,line_item,line_value,num
_NUS=bluetooth.UUID('6E400001-B5A3-F393-E0A9-E50E24DCCA9E')
_RXU=bluetooth.UUID('6E400002-B5A3-F393-E0A9-E50E24DCCA9E')
_TXU=bluetooth.UUID('6E400003-B5A3-F393-E0A9-E50E24DCCA9E')
_b=None
_nm=''
_conn=None
_tx=_rx=None
_mtu=23
_adv=0
_part=b''
_q=[]
_last=''
def _code(s):
 s=str(s).strip().upper()
 if s.startswith('BRX-'):
  s=s[4:]
 return 'BRX-'+s if s else ''
def name(code=''):
 global _nm
 _nm=_code(code)
 if _b is None:
  _start()
 else:
  _b.config(gap_name=_nm or _auto())
  if _conn is None:
   _advertise()
def _auto():
 m=_b.config('mac')[1]
 return 'BRX-%02X%02X'%(m[4],m[5])
def _start():
 global _b,_tx,_rx
 if _b is not None:
  return
 _b=bluetooth.BLE()
 _b.active(False)
 _b.active(True)
 _b.config(gap_name=_nm or _auto())
 _b.irq(_irq)
 ((_tx,_rx),)=_b.gatts_register_services(((_NUS,((_TXU,bluetooth.FLAG_NOTIFY),(_RXU,bluetooth.FLAG_WRITE|bluetooth.FLAG_WRITE_NO_RESPONSE))),))
 _b.gatts_set_buffer(_rx,200)
 _advertise()
def _advertise():
 global _adv
 _adv=utime.ticks_ms()
 n=(_nm or _auto()).encode()
 u=bytes(_NUS)
 adv=b'\x02\x01\x06'+bytes((len(u)+1,0x07))+u
 nm=bytes((len(n)+1,0x09))+n
 try:
  if len(adv)+len(nm)<=31:
   _b.gap_advertise(100000,adv+nm)
  else:
   _b.gap_advertise(100000,adv,resp_data=nm[:31])
 except OSError:
  pass
def _feed(v):
 global _part
 n=len(v)
 d=_part+bytes(v).replace(b'\r',b'\n')
 if n and n<20 and v[-1]not in(10,13):
  d+=b'\n'
 a=d.split(b'\n')
 _part=a[-1]if len(a[-1])<256 else b''
 for x in a[:-1]:
  if x:
   _q.append(x)
 while len(_q)>8:
  del _q[0]
def _irq(ev,data):
 global _conn,_mtu
 if ev==1:
  _conn=data[0]
  _mtu=23
 elif ev==2:
  _conn=None
  _advertise()
 elif ev==3 and data[1]==_rx:
  _feed(_b.gatts_read(_rx))
 elif ev==21:
  _mtu=data[1]
def service():
 _start()
 if _conn is None and utime.ticks_diff(utime.ticks_ms(),_adv)>5000:
  _advertise()
def connected():
 _start()
 return _conn is not None
def send(v):
 service()
 c=_conn
 if c is None:
  return False
 s=((v if isinstance(v,str)else _str(v)).rstrip('\r\n')+'\n').encode()
 k=max(20,min(_mtu-3,180))
 i=0
 while i<len(s):
  j=min(i+k,len(s))
  while j<len(s)and j>i+1 and s[j]&0xC0==0x80:
   j-=1
  for t in range(3):
   try:
    _b.gatts_notify(c,_tx,s[i:j])
    break
   except OSError:
    if t==2 or _conn is None:
     return False
    utime.sleep_ms(10)
  i=j
 return True
def poll():
 global _last
 service()
 if _q:
  try:
   _last=str(_q.pop(0),'utf-8')
  except(ValueError,UnicodeError):
   _last=''
  return _last
 return None
def last():
 return _last
def item(n):
 return line_item(_last,n)
def value(nm):
 return line_value(_last,nm)
