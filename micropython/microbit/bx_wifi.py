import utime
import bx_uart
_p=(2,1)
_ssid=None
_pass=''
_room=''
_ab=b''
_mq=b''
_got=b''
_mod=_wifi=_tcp=_mqok=False
_ip=''
_retry=None
_lo=0
_lp=0
_mine=[]
_q=[]
_last=''
def pins(tx=1,rx=2):
 global _p
 _p=(rx,tx)
def begin(ssid,password=''):
 global _ssid,_pass,_wifi,_tcp,_mqok
 if _ssid!=ssid or _pass!=password:
  _ssid=ssid
  _pass=password
  _wifi=_tcp=_mqok=False
def _drop():
 global _tcp,_mqok,_ab
 if _tcp:
  bx_uart.write(b'AT+CIPCLOSE\r\n')
  utime.sleep_ms(80)
  bx_uart.drain()
  _ab=b''
 _tcp=_mqok=False
def mqtt_room(room):
 global _room
 if room!=_room:
  _drop()
  _room=room
def _pull():
 global _ab,_mq,_tcp,_mqok,_wifi
 d=bx_uart.read()
 if d:
  _ab+=d
 while True:
  i=_ab.find(b'+IPD,')
  j=_ab.find(b':',i)if i>=0 else-1
  if j<0:
   break
  try:
   n=int(_ab[i+5:j])
  except ValueError:
   _ab=_ab[:i]+_ab[j+1:]
   continue
  if len(_ab)<j+1+n:
   break
  _mq+=_ab[j+1:j+1+n]
  _ab=_ab[:i]+_ab[j+1+n:]
 if b'CLOSED'in _ab:
  _ab=_ab.replace(b'CLOSED',b'')
  _tcp=_mqok=False
 if b'WIFI DISCONNECT'in _ab:
  _ab=_ab.replace(b'WIFI DISCONNECT',b'')
  _wifi=_tcp=_mqok=False
def _clr():
 global _ab
 i=_ab.find(b'+IPD,')
 _ab=b''if i<0 else _ab[i:]
def _wait(tok,ms):
 global _ab,_got
 t=utime.ticks_ms()
 while True:
  _pull()
  i=_ab.find(b'+IPD,')
  seg=_ab if i<0 else _ab[:i]
  k=seg.find(tok)
  if k>=0:
   _got=seg[:k]
   _ab=_ab[k+len(tok):]
   return True
  if b'ERROR'in seg or b'FAIL'in seg:
   _ab=_ab[len(seg):]
   return False
  if utime.ticks_diff(utime.ticks_ms(),t)>=ms:
   return None
  utime.sleep_ms(5)
def _cmd(c,ms=1000):
 _clr()
 bx_uart.write(c.encode()+b'\r\n')
 return _wait(b'OK',ms)is True
def _probe():
 bx_uart.use(_p[0],_p[1],9600)
 if _cmd('AT',300):
  return True
 bx_uart.use(_p[0],_p[1],115200)
 utime.sleep_ms(20)
 bx_uart.write(b'AT+UART_DEF=9600,8,1,0,0\r\n')
 utime.sleep_ms(80)
 bx_uart.write(b'AT+CIOBAUD=9600\r\n')
 utime.sleep_ms(80)
 bx_uart.use(_p[0],_p[1],9600)
 bx_uart.drain()
 return _cmd('AT',300)
def _rl(n):
 if n<128:
  return bytes((n,))
 return bytes(((n&127)|128,n>>7))
def _out(p):
 global _lo
 _clr()
 bx_uart.write(b'AT+CIPSEND='+str(len(p)).encode()+b'\r\n')
 if _wait(b'>',1000)is not True:
  _drop()
  return False
 bx_uart.write(p)
 if _wait(b'SEND OK',2000)is not True:
  _drop()
  return False
 _lo=utime.ticks_ms()
 return True
def _pre():
 return 'brixel/'+_room+'/'if _room else ''
def _parse():
 global _mq,_mqok,_last
 while len(_mq)>=2:
  h=_mq[0]
  rl=0
  m=1
  i=1
  while True:
   if i>=len(_mq):
    return
   b=_mq[i]
   i+=1
   rl+=(b&127)*m
   m*=128
   if not b&128:
    break
  if rl>300:
   _mq=b''
   return
  if len(_mq)<i+rl:
   return
  body=_mq[i:i+rl]
  _mq=_mq[i+rl:]
  t=h>>4
  if t==2:
   _mqok=len(body)>=2 and body[1]==0
  elif t==3 and len(body)>=2:
   tl=(body[0]<<8)|body[1]
   off=2+tl+(2 if(h>>1)&3 else 0)
   try:
    tp=str(body[2:2+tl],'utf-8')
    v=str(body[off:],'utf-8')
   except(ValueError,UnicodeError):
    continue
   pre=_pre()
   if pre:
    if not tp.startswith(pre):
     continue
    tp=tp[len(pre):]
   if tp in _mine:
    continue
   _q.append(tp+':'+v.replace('\n',' ').replace('\r',' '))
   while len(_q)>2:
    del _q[0]
def _esc(s):
 return s.replace('\\','\\\\').replace('"','\\"').replace(',','\\,')
def _str(v):
 if isinstance(v,float):
  if v!=v:
   return 'nan'
  s=('%.4f'%v).rstrip('0').rstrip('.')
  return '0'if s in('','-0')else s
 return str(v)
def _fail(ms):
 global _retry
 _retry=utime.ticks_add(utime.ticks_ms(),ms)
 return False
def _link():
 global _mod,_wifi,_tcp,_mqok,_ip,_lo
 if _ssid is None:
  return False
 bx_uart.use(_p[0],_p[1],9600)
 _pull()
 if _wifi and _tcp and _mqok:
  return True
 if _retry is not None and utime.ticks_diff(utime.ticks_ms(),_retry)<0:
  return False
 if not _mod:
  if not _probe():
   return _fail(2000)
  _cmd('ATE0',500)
  _cmd('AT+CWMODE=1')
  _cmd('AT+CIPMUX=0',500)
  _mod=True
 if not _wifi:
  _clr()
  bx_uart.write(b'AT+CWJAP="'+_esc(_ssid).encode()+b'","'+_esc(_pass).encode()+b'"\r\n')
  if _wait(b'OK',20000)is not True:
   return _fail(10000)
  _wifi=True
  if _cmd('AT+CIFSR',1000):
   i=_got.find(b'STAIP,"')
   if i>=0:
    _ip=str(_got[i+7:].split(b'"')[0],'utf-8')
 if not _tcp:
  _clr()
  bx_uart.write(b'AT+CIPSTART="TCP","broker.emqx.io",1883\r\n')
  if _wait(b'OK',4000)is not True:
   return _fail(5000)
  _tcp=True
  _mqok=False
  cid=('brixel-%08x'%(utime.ticks_us()&0xFFFFFFFF)).encode()
  r=12+len(cid)
  if not _out(b'\x10'+_rl(r)+b'\x00\x04MQTT\x04\x02\x00\x3c'+bytes((0,len(cid)))+cid):
   return _fail(5000)
  t=utime.ticks_ms()
  while not _mqok and utime.ticks_diff(utime.ticks_ms(),t)<5000:
   _pull()
   _parse()
   utime.sleep_ms(5)
  if not _mqok:
   _drop()
   return _fail(5000)
  f=(_pre()+'#').encode()
  _out(b'\x82'+_rl(5+len(f))+b'\x00\x01'+bytes((0,len(f)))+f+b'\x00')
  _lo=utime.ticks_ms()
 return _wifi and _tcp and _mqok
def connected():
 return _link()
def ip():
 return _ip if _wifi else '0.0.0.0'
def module_ok():
 return _mod
def _pub(name,v):
 global _lp
 w=100-utime.ticks_diff(utime.ticks_ms(),_lp)
 if 0<w<=100:
  utime.sleep_ms(w)
 _lp=utime.ticks_ms()
 tp=(_pre()+name).encode()
 p=v.encode()
 _out(b'\x30'+_rl(2+len(tp)+len(p))+bytes((len(tp)>>8,len(tp)&255))+tp+p)
def send(v):
 s=(v if isinstance(v,str)else _str(v)).strip()
 if not s or not _link():
  return False
 items=[]
 for x in s.split(','):
  i=x.find(':')
  n=x[:i].strip()if i>0 else ''
  if not n or n[0].isdigit()or not all(c.isalpha()or c.isdigit()or c in '_-'for c in n):
   items=None
   break
  items.append((n,x[i+1:].strip()))
 if items is None:
  items=[('board',s)]
 for n,val in items:
  if n not in _mine and len(_mine)<6:
   _mine.append(n)
  _pub(n,val)
  if not _tcp:
   return False
 return True
def poll():
 global _last
 if _link():
  now=utime.ticks_ms()
  _pull()
  _parse()
  if _tcp and utime.ticks_diff(now,_lo)>30000:
   _out(b'\xc0\x00')
 if _q:
  _last=_q.pop(0)
  return _last
 return None
def last():
 return _last
def _pieces(s):
 for sep in(',',';','\t'):
  if sep in s:
   break
 else:
  sep=' '
 a=s.split(sep)
 return[x for x in a if x]if sep==' 'else a
def _name(x):
 a=x.find(':')
 b=x.find('=')
 i=b if a<0 or(0<=b<a)else a
 if i>0:
  n=x[:i].strip(' \t"\'{}[]')
  if n and not(n[0].isdigit()or n[0]in '-+.'):
   return n,x[i+1:].strip(' \t"\'{}[]')
 return None,x.strip(' \t"\'{}[]')
def item(n):
 a=_pieces(_last)
 return _name(a[n-1])[1]if 1<=n<=len(a)else ''
def value(name):
 for x in _pieces(_last):
  k,v=_name(x)
  if k is not None and k.lower()==name.lower():
   return v
 return ''
