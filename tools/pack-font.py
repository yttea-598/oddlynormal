"""Refresh the web font after adding text (python -m pip install fonttools brotli)."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
from hashlib import sha256
import json
root=Path(__file__).resolve().parent
folder=root/'web-media'
ttf=root.parent/'public/seaside/qiu.ttf'
text=''.join((root.parent/'public'/p).read_text() for p in ('index.html','oddly-start.js','oddly-start.css'))
font=TTFont(ttf,recalcTimestamp=False)
full=set(font.getBestCmap())
orig=set(TTFont(root.parent/'public/seaside/qiu.woff2').getBestCmap())
common=orig | (set(map(ord,text)) & full) | set(range(32,127))
def writeFont(name,chars):
 f=TTFont(ttf,recalcTimestamp=False)
 sub=subset.Subsetter();sub.populate(unicodes=chars);sub.subset(f)
 f.flavor='woff2';f.save(folder/name)
 return set(TTFont(folder/name).getBestCmap())
def ranges(codes):
 pairs=[]
 for c in sorted(codes):
  if pairs and pairs[-1][1]+1==c:pairs[-1][1]=c
  else:pairs.append([c,c])
 return ','.join('U+%X'%a if a==b else 'U+%X-%X'%(a,b) for a,b in pairs)
writeFont('menu.woff2',set(map(ord,'开始游戏继续游戏读取存档结局回顾设置历史回顾载入中…oddlynormal')))
normal=writeFont('common.woff2',common)
assert orig.issubset(normal)
rest=writeFont('extra.woff2',full-normal)
assert normal|rest==full
(folder/'font.json').write_text(json.dumps({'ttf':sha256(ttf.read_bytes()).hexdigest(),'rest':ranges(rest)},indent=1)+'\n')
print('Common glyphs',len(normal),'Extra glyphs',len(rest))
