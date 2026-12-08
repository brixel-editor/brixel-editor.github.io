import utime,array,gc
import bx
_SYM=b'\x0d\x0e\x13\x15\x16\x19\x1a\x1c\x23\x25\x26\x29\x2a\x2c\x32\x34'
_START=b'\x00\x00\x00\x01\x01\x01\x00\x00\x01\x01\x00\x01'
_BIT=500
_HOLD=300
_MAP={0:2,1:3,2:4,3:31,4:28,5:14,6:37,7:11,8:10,9:9,10:30,11:23,12:12,13:17,14:1,15:13,16:34,19:26,20:32}
_txp=-1
_kind=0
_rxp=-1
_win=600
_buf=None
_g=None
_dly=1180
_spb=4.0
_msg=''
_pend=None
_cur=False
_polled=False
_rounds=False
_at=0
@micropython.asm_thumb
def _cap(r0,r1,r2,r3):
 ldr(r4,[r2,0])
 ldr(r5,[r2,4])
 label(loop)
 ldr(r6,[r4,0])
 and_(r6,r5)
 mov(r7,0)
 cmp(r6,0)
 beq(skip)
 mov(r7,1)
 label(skip)
 strb(r7,[r0,0])
 mov(r6,r3)
 label(dly)
 sub(r6,1)
 bne(dly)
 add(r0,1)
 sub(r1,1)
 bne(loop)
def tx(pin,kind=0):
 global _txp,_kind
 _txp=pin
 _kind=kind
 bx.pin(pin).write_digital(0)
def rx(pin,window=600):
 global _rxp,_win,_buf,_g,_dly,_spb
 _rxp=pin
 _win=min(max(int(window),100),1000)
 p=bx.pin(pin)
 p.read_digital()
 n=_MAP[pin]
 _g=array.array('I',[(0x50000810 if n>=32 else 0x50000510),1<<(n&31)])
 _buf=None
 gc.collect()
 b=bytearray(800)
 t=utime.ticks_us()
 _cap(b,800,_g,_dly)
 t=utime.ticks_diff(utime.ticks_us(),t)
 _dly=max(10,int(_dly*125*800/t))
 t=utime.ticks_us()
 _cap(b,800,_g,_dly)
 t=utime.ticks_diff(utime.ticks_us(),t)
 _spb=_BIT*800/t
 _buf=bytearray(int(_win*1000*_spb/_BIT))
def _crc(c,d):
 d=(d^c)&255
 d=(d^(d<<4))&255
 return(((d<<8)|(c>>8))^(d>>4)^(d<<3))&0xFFFF
def send(v):
 if _txp<0:
  return
 s=v if isinstance(v,str)else bx.text(v)
 d=s.encode()
 if _kind:
  d=b'\xff\xff\x00\x00'+d[:60]
 else:
  d=d[:27]
 body=bytes([len(d)+3])+d
 c=0xFFFF
 for x in body:
  c=_crc(c,x)
 c^=0xFFFF
 body+=bytes([c&255,c>>8])
 sy=bytearray(b'\x2a\x2a\x2a\x2a\x2a\x2a\x38\x2c')
 for x in body:
  sy.append(_SYM[x>>4])
  sy.append(_SYM[x&15])
 w=bx.pin(_txp).write_digital
 tu=utime.ticks_us
 td=utime.ticks_diff
 ta=utime.ticks_add
 t=tu()
 for x in sy:
  for k in range(6):
   w(x>>k&1)
   t=ta(t,_BIT)
   while td(t,tu())>0:
    pass
 w(0)
def _decode(b):
 bits=bytearray()
 spb=_spb
 prev=b[0]
 run=0
 for v in b:
  if v==prev:
   run+=1
  else:
   k=int(run/spb+0.5)
   if 0<k<8:
    for _ in range(k):
     bits.append(prev)
   elif k>=8:
    for _ in range(6):
     bits.append(prev)
    bits.append(2)
   else:
    bits.append(2)
   prev=v
   run=1
 bits=bytes(bits)
 found=None
 i=bits.find(_START)
 while i>=0:
  j=i+12
  out=bytearray()
  need=1
  while len(out)<need and j+12<=len(bits):
   nib=[]
   for h in(0,6):
    s=0
    for k in range(6):
     v=bits[j+h+k]
     if v>1:
      s=-1
      break
     s|=v<<k
    q=_SYM.find(bytes([s]))if s>=0 else-1
    nib.append(q)
   if nib[0]<0 or nib[1]<0:
    break
   out.append(nib[0]<<4|nib[1])
   if len(out)==1:
    need=out[0]
    if need<3 or need>70:
     break
   j+=12
  if len(out)==need and need>=3:
   c=0xFFFF
   for x in out:
    c=_crc(c,x)
   if c==0xF0B8:
    found=bytes(out[1:need-2])
  i=bits.find(_START,i+1)
 return found
def poll():
 global _pend,_polled
 _polled=True
 if _buf is None:
  if _rxp<0:
   return
  rx(_rxp,_win)
 _cap(_buf,len(_buf),_g,_dly)
 m=_decode(_buf)
 if m is None:
  return
 if len(m)>=4 and m[0]==0xFF and m[1]==0xFF:
  m=m[4:]
 try:
  _pend=str(m,'utf-8')
 except Exception:
  _pend=''.join(chr(x)if 31<x<127 else '?'for x in m)
def new_round():
 global _cur,_polled,_rounds
 _cur=False
 _polled=False
 _rounds=True
def _update():
 global _cur,_pend,_msg,_at
 if not _polled:
  poll()
 if _cur and utime.ticks_diff(utime.ticks_ms(),_at)>_HOLD:
  _cur=False
 if not _cur and _pend is not None:
  _msg=_pend
  _pend=None
  _cur=True
  _at=utime.ticks_ms()
def received():
 global _polled
 if _rxp<0:
  return False
 _update()
 r=_cur
 if not _rounds:
  _polled=False
 return r
def message():
 return _msg
