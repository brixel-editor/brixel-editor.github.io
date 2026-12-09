import utime
import bx
import bx_uart
_p=(bx.dp('ser')[1],bx.dp('ser')[0])
_part=b''
_lt=0
_q=[]
_last=''
_pk=[]
def pins(tx=bx.dp('ser')[0],rx=bx.dp('ser')[1]):
 global _p
 _p=(rx,tx)
def _str(v):
 if isinstance(v,float):
  if v!=v:
   return 'nan'
  s=('%.4f'%v).rstrip('0').rstrip('.')
  return '0'if s in('','-0')else s
 return str(v)
def connected():
 return True
def send(v):
 s=v if isinstance(v,str)else _str(v)
 s=s.rstrip('\r\n')
 bx_uart.use(_p[0],_p[1],9600)
 bx_uart.write(s.encode()+b'\n')
def pack(name,v):
 _pk.append(((name+':')if name else '')+(v if isinstance(v,str)else _str(v)))
def send_pack():
 s=','.join(_pk)
 del _pk[:]
 send(s)
def _dec(b):
 try:
  return str(b,'utf-8')
 except(ValueError,UnicodeError):
  return ''
def poll():
 global _part,_lt,_last
 bx_uart.use(_p[0],_p[1],9600)
 d=bx_uart.read()
 now=utime.ticks_ms()
 if d:
  _lt=now
  parts=(_part+d.replace(b'\r',b'\n')).split(b'\n')
  _part=parts[-1]if len(parts[-1])<256 else b''
  for p in parts[:-1]:
   if p:
    _q.append(p)
 if _part and utime.ticks_diff(now,_lt)>=30:
  _q.append(_part)
  _part=b''
 while len(_q)>8:
  del _q[0]
 if _q:
  _last=_dec(_q.pop(0))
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
def line_item(s,n):
 a=_pieces(s)
 return _name(a[n-1])[1]if 1<=n<=len(a)else ''
def line_value(s,name):
 for x in _pieces(s):
  k,v=_name(x)
  if k is not None and k.lower()==name.lower():
   return v
 return ''
def item(n):
 return line_item(_last,n)
def value(name):
 return line_value(_last,name)
def num(v):
 s=str(v).strip()
 if not s or s[0]not in '0123456789+-.':
  return 0
 for j in range(len(s),0,-1):
  try:
   return float(s[:j])
  except ValueError:
   pass
 return 0
