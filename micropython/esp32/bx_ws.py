import socket
import select
import utime
import binascii
import hashlib
import bx_wifi
from bx_bt import _str,line_item,line_value,num
_port=8080
_srv=None
_pl=None
_cl=[]
_q=[]
_last=''
def port(p=8080):
 global _port
 p=int(p)
 if p!=_port:
  _port=p
  _stop()
def _stop():
 global _srv
 for c in _cl[:]:
  _close(c)
 if _srv is not None:
  try:
   _pl.unregister(_srv)
   _srv.close()
  except OSError:
   pass
 _srv=None
def _start():
 global _srv,_pl
 if _srv is not None or not bx_wifi.wifi_ok():
  return
 try:
  s=socket.socket()
  s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1)
  s.bind(('0.0.0.0',_port))
  s.listen(2)
  s.setblocking(False)
 except OSError:
  return
 _srv=s
 _pl=select.poll()
 _pl.register(s,select.POLLIN)
def _close(c):
 try:
  _pl.unregister(c[0])
 except Exception:
  pass
 try:
  c[0].close()
 except OSError:
  pass
 if c in _cl:
  _cl.remove(c)
def _hello(c):
 h=c[1]
 e=h.find(b'\r\n\r\n')
 if e<0:
  if len(h)>2048:
   _close(c)
  return
 c[1]=h[e+4:]
 key=None
 for ln in h[:e].split(b'\r\n'):
  i=ln.find(b':')
  if i>0 and ln[:i].strip().lower()==b'sec-websocket-key':
   key=ln[i+1:].strip()
 if not key:
  try:
   c[0].send(b'HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\n\r\n')
  except OSError:
   pass
  _close(c)
  return
 acc=binascii.b2a_base64(hashlib.sha1(key+b'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest()).strip()
 try:
  c[0].send(b'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+b'\r\n\r\n')
  c[2]=True
 except OSError:
  _close(c)
def _frames(c):
 b=c[1]
 while len(b)>=2:
  op=b[0]&15
  n=b[1]&127
  i=2
  if n==126:
   if len(b)<4:
    break
   n=(b[2]<<8)|b[3]
   i=4
  elif n==127:
   if len(b)<10:
    break
   n=int.from_bytes(b[2:10],'big')
   i=10
  mk=b[i:i+4]if b[1]&128 else None
  if mk is not None:
   i+=4
  if n>4096:
   _close(c)
   return
  if len(b)<i+n:
   break
  p=bytearray(b[i:i+n])
  b=b[i+n:]
  if mk is not None:
   for k in range(n):
    p[k]^=mk[k&3]
  if op in(1,2):
   for x in bytes(p).replace(b'\r',b'\n').split(b'\n'):
    if x:
     _q.append(bytes(x))
   while len(_q)>8:
    del _q[0]
  elif op==8:
   _close(c)
   return
  elif op==9:
   _put(c,0x8A,bytes(p))
 c[1]=b
def _put(c,op,p):
 n=len(p)
 h=bytes((op,n))if n<126 else bytes((op,126,n>>8,n&255))
 try:
  c[0].send(h+p)
  return True
 except OSError:
  _close(c)
  return False
def service():
 bx_wifi.keep()
 if not bx_wifi.wifi_ok():
  if _srv is not None:
   _stop()
  return
 _start()
 if _srv is None:
  return
 for o,ev in _pl.poll(0):
  if o is _srv or o==_srv:
   try:
    s,_=_srv.accept()
   except OSError:
    continue
   if len(_cl)>=4:
    s.close()
    continue
   s.settimeout(1)
   _cl.append([s,b'',False])
   _pl.register(s,select.POLLIN)
   continue
  c=None
  for x in _cl:
   if x[0]is o or x[0]==o:
    c=x
  if c is None:
   continue
  try:
   d=o.recv(1024)
  except OSError:
   d=b''
  if not d:
   _close(c)
   continue
  c[1]+=d
  if not c[2]:
   _hello(c)
  if c in _cl and c[2]:
   _frames(c)
def connected():
 service()
 return any(c[2]for c in _cl)
def send(v):
 service()
 p=((v if isinstance(v,str)else _str(v)).rstrip('\r\n')+'\n').encode()
 ok=False
 for c in _cl[:]:
  if c[2]and _put(c,0x81,p):
   ok=True
 return ok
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
