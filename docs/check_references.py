import json, urllib.request, concurrent.futures
from pathlib import Path
p=Path('docs/references/manifest.json'); items=json.loads(p.read_text())
def check(x):
 u=x['url']; name=u.replace('https://','').replace('/','_').replace('#','_')+'.html'
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=20) as r:
   data=r.read(); ct=r.headers.get('Content-Type','')
  dest=Path('docs/references')/name
  if 'pdf' not in ct: dest.write_bytes(data)
  x={'url':u,'status':'downloaded' if 'pdf' not in ct else 'verified PDF','file':str(dest) if 'pdf' not in ct else u.rsplit('/',1)[-1],'bytes':len(data)}
 except Exception as e: x={'url':u,'status':'unavailable','error':str(e)}
 return x
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: result=list(pool.map(check,items))
p.write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
