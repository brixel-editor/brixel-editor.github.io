import utime
_F='bx_cal.txt'
_vals=None
_dirty=False
_last=None
def _read():
 global _vals
 if _vals is None:
  _vals={}
  try:
   with open(_F)as f:
    for ln in f.read().split('\n'):
     if '='in ln:
      k,v=ln.split('=')
      _vals[int(k)]=float(v)
  except OSError:
   pass
def _flush(force=False):
 global _dirty,_last
 if not _dirty:
  return
 now=utime.ticks_ms()
 if not force and _last is not None and utime.ticks_diff(now,_last)<10000:
  return
 try:
  with open(_F,'w')as f:
   f.write('\n'.join('%d=%r'%(k,_vals[k])for k in _vals))
 except OSError:
  pass
 _dirty=False
 _last=now
def load(slot,default):
 _read()
 _flush()
 return _vals.get(slot,default)
def save(slot,value):
 global _dirty
 _read()
 if _vals.get(slot)!=value:
  _vals[slot]=float(value)
  _dirty=True
 _flush()
def forget(slot):
 global _dirty
 _read()
 if slot in _vals:
  del _vals[slot]
  _dirty=True
 _flush()
def tick():
 if _dirty:
  _flush()
