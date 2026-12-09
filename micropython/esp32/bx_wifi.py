import network
import socket
import select
import utime
from bx_bt import _str,line_item,line_value,num
_w=None
_ssid=None
_pw=''
_try=0
_room=''
_host='broker.emqx.io'
_port=1883
_s=None
_pl=None
_st=0
_tries=0
_next=0
_stat=_lin=_lout=0
_ib=b''
_slot={}
_order=[]
_mine=[]
_tok=3.0
_tt=0
_q=[]
_last=''
def begin(ssid,password=''):
 global _w,_ssid,_pw
 ssid=str(ssid)
 password=str(password)
 if _w is not None and ssid==_ssid and password==_pw:
  return
 _ssid,_pw=ssid,password
 if _w is None:
  _w=network.WLAN(network.STA_IF)
  _w.active(True)
 _connect()
def _connect():
 global _try
 _try=utime.ticks_ms()
 try:
  _w.disconnect()
 except OSError:
  pass
 try:
  _w.connect(_ssid,_pw)
 except OSError:
  pass
def wifi_ok():
 return _w is not None and _w.isconnected()
def ip():
 return _w.ifconfig()[0]if wifi_ok()else '0.0.0.0'
def module_ok():
 return True
def keep():
 if _w is not None and not _w.isconnected()and utime.ticks_diff(utime.ticks_ms(),_try)>10000:
  _connect()
def mqtt_room(room):
 global _room
 room=str(room).strip()
 if room!=_room:
  _room=room
  if _st:
   _drop()
   _next_now()
def _next_now():
 global _next,_tries
 _next=utime.ticks_ms()
 _tries=0
def _pre():
 return 'brixel/'+_room+'/'if _room else ''
def _rl(n):
 b=b''
 while True:
  d=n%128
  n//=128
  b+=bytes((d|128 if n else d,))
  if not n:
   return b
def _out(p):
 global _lout
 try:
  _s.send(p)
  _lout=utime.ticks_ms()
  return True
 except OSError:
  _drop()
  return False
def _drop():
 global _s,_st,_ib,_next,_tries
 if _s is not None:
  try:
   _s.close()
  except OSError:
   pass
 _s=None
 _st=0
 _ib=b''
 _next=utime.ticks_add(utime.ticks_ms(),min(60000,5000<<min(_tries,4)))
 _tries+=1
def _open():
 global _s,_pl,_st,_stat,_lin
 try:
  a=socket.getaddrinfo(_host,_port)[0][-1]
  s=socket.socket()
  s.settimeout(1.5)
  s.connect(a)
 except OSError:
  try:
   s.close()
  except Exception:
   pass
  _drop()
  return
 _s=s
 _pl=select.poll()
 _pl.register(s,select.POLLIN)
 cid=('brixel-%08x'%(utime.ticks_us()^(utime.ticks_ms()<<12)&0x7fffffff)).encode()
 vh=b'\x00\x04MQTT\x04\x02\x00\x3c'
 if _out(b'\x10'+_rl(10+2+len(cid))+vh+bytes((0,len(cid)))+cid):
  _st=1
  _stat=_lin=utime.ticks_ms()
def _sub():
 f=(_pre()+'#').encode()
 _out(b'\x82'+_rl(2+2+len(f)+1)+b'\x00\x01'+bytes((len(f)>>8,len(f)&255))+f+b'\x00')
def _read():
 global _ib,_lin
 while _s is not None and _pl.poll(0):
  try:
   d=_s.recv(512)
  except OSError:
   d=None
  if not d:
   _drop()
   return
  _ib+=d
  _lin=utime.ticks_ms()
 while len(_ib)>=2:
  n=m=0
  i=1
  while True:
   if i>=len(_ib):
    return
   c=_ib[i]
   n+=(c&127)<<m
   m+=7
   i+=1
   if not c&128:
    break
  if len(_ib)<i+n:
   return
  h=_ib[0]
  body=_ib[i:i+n]
  _ib=_ib[i+n:]
  _packet(h,body)
  if _s is None:
   return
def _packet(h,b):
 global _st,_tries
 t=h>>4
 if t==2:
  if len(b)>=2 and b[1]==0:
   _st=3
   _tries=0
   _sub()
  else:
   _drop()
 elif t==3 and len(b)>=2:
  tl=(b[0]<<8)|b[1]
  off=2+tl+(2 if(h>>1)&3 else 0)
  if off>len(b):
   return
  try:
   tp=str(b[2:2+tl],'utf-8')
   v=str(b[off:],'utf-8')
  except(ValueError,UnicodeError):
   return
  pre=_pre()
  if pre:
   if not tp.startswith(pre):
    return
   tp=tp[len(pre):]
  if tp in _mine:
   return
  _q.append(tp+':'+v.replace('\r',' ').replace('\n',' '))
  while len(_q)>8:
   del _q[0]
def _pump():
 global _tok,_tt
 now=utime.ticks_ms()
 _tok=min(3.0,_tok+utime.ticks_diff(now,_tt)/100)
 _tt=now
 while _order and _tok>=1 and _st==3:
  n=_order.pop(0)
  v=_slot.pop(n)
  tp=(_pre()+n).encode()
  p=v.encode()
  if not _out(b'\x30'+_rl(2+len(tp)+len(p))+bytes((len(tp)>>8,len(tp)&255))+tp+p):
   _slot[n]=v
   _order.insert(0,n)
   return
  _tok-=1
def service():
 keep()
 if not wifi_ok():
  if _s is not None:
   _drop()
  return
 now=utime.ticks_ms()
 if _st==0:
  if utime.ticks_diff(now,_next)>=0:
   _open()
  return
 _read()
 if _s is None:
  return
 now=utime.ticks_ms()
 if _st==1 and utime.ticks_diff(now,_stat)>5000:
  _drop()
  return
 if _st==3:
  if utime.ticks_diff(now,_lout)>30000:
   _out(b'\xc0\x00')
  if utime.ticks_diff(now,_lin)>75000:
   _drop()
   return
  _pump()
def connected():
 service()
 return _st==3
def _name_ok(n):
 return n and not n[0].isdigit()and all(c.isalpha()or c.isdigit()or c in '_-'for c in n)
def send(v):
 s=(v if isinstance(v,str)else _str(v)).strip()
 if not s:
  return False
 items=[]
 for x in s.split(','):
  i=x.find(':')
  n=x[:i].strip()if i>0 else ''
  if not _name_ok(n):
   items=[('board',s)]
   break
  items.append((n[:23],x[i+1:].strip()))
 for n,val in items:
  if n not in _slot:
   if len(_order)>=8:
    _slot.pop(_order.pop(0))
   _order.append(n)
  _slot[n]=val[:95]
  if n not in _mine and len(_mine)<8:
   _mine.append(n)
 service()
 return _st==3
def poll():
 global _last
 service()
 if _q:
  _last=_q.pop(0)
  return _last
 return None
def last():
 return _last
def item(n):
 return line_item(_last,n)
def value(nm):
 return line_value(_last,nm)
