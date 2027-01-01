import zipfile,xml.etree.ElementTree as ET,re,json,sys
from pathlib import Path
# Usage: python3 scripts/extract-bible-fallback.py EPUB_DIRECTORY OUTPUT_DIRECTORY
# Input files are ko.epub, en.epub and ru.epub from the official JW library.
source=Path(sys.argv[1]);dest=Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
def tag(n):return n.tag.rsplit('}',1)[-1]
def text(n):return ''.join(n.itertext()).strip()
for lang in ['ko','en','ru']:
 z=zipfile.ZipFile(source/(lang+'.epub'));names=set(z.namelist())
 nav=ET.fromstring(z.read('OEBPS/biblebooknav.xhtml'))
 links=[next(a.get('href') for a in n.iter() if tag(a)=='a') for n in nav.iter() if tag(n)=='td' and 'w_bibleBook' in n.get('class','').split()]
 assert len(links)==66
 issues=[];total=0
 for book,link in enumerate(links,1):
  if link.startswith('biblechapternav'):
   nav=ET.fromstring(z.read('OEBPS/'+link))
   first=next(a.get('href') for a in nav.iter() if tag(a)=='a' and text(a)=='1')
  else:first=link
  base=re.sub(r'(?:-split\d+)?\.xhtml$','',first)
  files=[n for n in names if re.fullmatch(r'OEBPS/'+re.escape(base)+r'(?:-split\d+)?\.xhtml',n)]
  files.sort(key=lambda n:int(re.search(r'-split(\d+)',n)[1]) if '-split' in n else 1)
  chapters={};current=None;chapter=None;para=0
  def visit(n,skip=False):
   global current,chapter
   cls=n.get('class','').split();tg=tag(n);ident=n.get('id','')
   m=re.fullmatch(r'chapter(\d+)_verse(\d+)',ident)
   if m:
    chapter=int(m[1]);current=int(m[2]);chapters.setdefault(chapter,{}).setdefault(current,{'num':current,'paragraph':para,'text':''})
   typ=n.get('{http://www.idpf.org/2007/ops}type','')
   skip=skip or tg in ('sup','script','style') or 'pageNum' in cls or 'w_ch' in cls or typ=='noteref' or ident.startswith('footnotesource') or (tg=='a' and ('footnote' in n.get('href','') or 'xref' in cls))
   if not skip and current and chapter and n.text:chapters[chapter][current]['text']+=n.text
   for child in n:
    visit(child,skip)
    if not skip and current and chapter and child.tail:chapters[chapter][current]['text']+=child.tail
  for file in files:
   root=ET.fromstring(z.read(file))
   for n in root.iter():
    if tag(n)!='p' or 'w_navigation' in n.get('class','').split():continue
    marked=any(re.fullmatch(r'chapter\d+_verse\d+',x.get('id','')) for x in n.iter())
    continuation=current is not None and bool(set(n.get('class','').split()) & {'sz','sb','sl'})
    if not marked and not continuation:continue
    para+=1
    if continuation and not marked:chapters[chapter][current]['text']+=' '
    visit(n)
  out={}
  for ch,vs in chapters.items():
   arr=[]
   for v in vs.values():
    v['text']=' '.join(v['text'].split())
    if len(v['text'])>1:arr.append(v)
   arr.sort(key=lambda v:v['num'])
   if not arr or arr[0]['num']!=1:issues.append((book,ch,'first'))
   out[str(ch)]=arr
  total+=len(out)
  (dest/(lang+'-'+str(book)+'.json')).write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
 print(lang,total,'issues',issues[:20],len(issues))
