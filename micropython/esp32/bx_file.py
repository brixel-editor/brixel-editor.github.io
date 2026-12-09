import os
import bx
def _name(n):
 n=str(n)
 return n[n.rfind('/')+1:]
def _read(n):
 try:
  with open(_name(n))as f:
   return f.read()
 except OSError:
  return None
def write_line(name,text):
 s=_read(name)or ''
 try:
  with open(_name(name),'w')as f:
   f.write(s+bx.text(text)+'\n')
 except OSError:
  pass
def content(name):
 s=_read(name)
 return s[:200]if s else ''
def last_line(name):
 s=_read(name)
 if not s:
  return ''
 for line in reversed(s.split('\n')):
  line=line.strip('\r')
  if line:
   return line[:200]
 return ''
def lines(name):
 s=_read(name)
 if not s:
  return 0
 return s.count('\n')+(0 if s.endswith('\n')else 1)
def size(name):
 try:
  return os.stat(_name(name))[6]
 except OSError:
  return 0
def exists(name):
 return _name(name)in os.listdir()
def remove(name):
 try:
  os.remove(_name(name))
 except OSError:
  pass
def make_dir(name):
 pass
