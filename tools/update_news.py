"""Adds a day to the news page of Personal Finance: site/news.json holds the news and the Nifty 50 and Sensex points. The page itself never changes.

python3 -I tools/update_news.py new.json            checks only
python3 -I tools/update_news.py new.json --write    also writes site/news.json and site/files.json

new.json: {"news":{"2026-12-30":[{"title","tag","summary","why","src","url"}]},
           "market":[{"d":"2026-12-30","nifty":[open,close],"sensex":[open,close],"src":[["name","https://..."],["name","https://..."]]}]}
tag is Markets, Rates, Rules or Scams. An opening that is not confirmed is null. A day that is there already is replaced for news; for market only with --fix."""
import sys,json,re,hashlib,datetime,pathlib
from urllib.parse import urlparse
R=pathlib.Path(__file__).resolve().parent.parent;S=R/'site'
A=[a for a in sys.argv[1:] if not a.startswith('--')];WRITE='--write' in sys.argv;FIX='--fix' in sys.argv
IST=datetime.timezone(datetime.timedelta(hours=5,minutes=30));NOW=datetime.datetime.now(IST);TODAY=NOW.date().isoformat()
def stop(x):sys.exit('STOPPED: '+x)
F=S/'news.json';cur=json.loads(F.read_text('utf8')) if F.exists() else {'news':{},'market':[]}
new=json.loads(pathlib.Path(A[0]).read_text('utf8'))
def day(d):
    try:x=datetime.date.fromisoformat(d)
    except Exception:stop(f'{d} is not a date')
    if d>TODAY:stop(f'{d} is in the future')
    return x
web=lambda u:isinstance(u,str) and re.fullmatch(r'https://[^\s"<>]+',u) is not None
for d,items in new.get('news',{}).items():
    day(d)
    if not 1<=len(items)<=6:stop(f'{d}: give 1 to 6 stories')
    seen={n[k] for q,l in cur['news'].items() if q!=d for n in l for k in('url','title')}
    for n in items:
        if set(n)!={'title','tag','summary','why','src','url'}:stop(f'{d}: a story has other fields: {sorted(n)}')
        for k,a,b in(('title',12,110),('summary',40,420),('why',30,320),('src',2,40)):
            if not isinstance(n[k],str) or not a<=len(n[k])<=b:stop(f'{d}: {k} has to be {a} to {b} characters: {n[k]!r}')
        if n['tag'] not in('Markets','Rates','Rules','Scams'):stop(f'{d}: tag {n["tag"]}')
        if not web(n['url']):stop(f'{d}: address {n["url"]}')
        if n['url'] in seen or n['title'] in seen:stop(f'{d}: this story is there already: {n["title"]}')
        seen|={n['url'],n['title']}
        if re.search(r'\b(you should (buy|sell)|buy now|sell now|guaranteed return)\b',n['summary']+n['why'],re.I):stop(f'{d}: this reads like advice to buy or sell: {n["title"]}')
    cur['news'][d]=items
rows={m['d']:m for m in cur['market']}
for m in sorted(new.get('market',[]),key=lambda m:m['d']):
    x=day(m['d'])
    if set(m)-{'prev'}!={'d','nifty','sensex','src'}:stop(f'{m["d"]}: market fields {sorted(m)}')
    if x.weekday()>4:stop(f'{m["d"]} is a weekend')
    if m['d']==TODAY and (NOW.hour,NOW.minute)<(15,45):stop('the market of today has not closed yet')
    if m['d'] in rows and not FIX:
        if [rows[m['d']][k] for k in('nifty','sensex')]==[m['nifty'],m['sensex']]:continue
        stop(f'{m["d"]} is there already with other numbers. Use --fix only when the old numbers are proven wrong')
    if len(m['src'])<2 or len({urlparse(u).hostname for _,u in m['src']})<2 or not all(web(u) for _,u in m['src']):stop(f'{m["d"]}: two different sources are needed')
    old=[r for r in rows.values() if r['d']<m['d']];last=max(old,key=lambda r:r['d']) if old else None
    if 'prev' not in m:
        if not last:stop('the first day needs prev')
        m['prev']=[last['nifty'][1],last['sensex'][1]]
    for i,k in enumerate(('nifty','sensex')):
        o,c=m[k];p=m['prev'][i]
        if not isinstance(c,(int,float)) or c<=0:stop(f'{m["d"]}: no closing point for {k}')
        for w,v in(('open',o),('close',c)):
            if v is not None and abs(v/p-1)>.06:stop(f'{m["d"]}: {k} {w} {v} is more than 6% away from the close before, {p}')
    a,b=(m[k][1]/m['prev'][i]-1 for i,k in enumerate(('nifty','sensex')))
    if abs(a-b)>.012:stop(f'{m["d"]}: Nifty moved {a:.2%} and Sensex {b:.2%}. They move together, so one number looks wrong')
    rows[m['d']]={k:m[k] for k in('d','nifty','sensex','prev','src')}
cur['news']={d:cur['news'][d] for d in sorted(cur['news'])[-120:]};cur['market']=[rows[d] for d in sorted(rows)[-60:]]
for d in new.get('news',{}):print(d,len(new['news'][d]),'stories')
for m in new.get('market',[]):print(m['d'],'Nifty',m['nifty'],'Sensex',m['sensex'])
if not WRITE:print('Checked. Nothing is written.');sys.exit(0)
raw=(json.dumps(cur,ensure_ascii=False,separators=(',',':'))+'\n').encode()
fmt=(S/'files.json').read_text('utf8');j=json.loads(fmt);e=j['files'].setdefault('news.json',{'size':0,'sha':'','type':'application/json; charset=utf-8','head':{'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"}})
e.update(size=len(raw),sha=hashlib.sha256(raw).hexdigest())
v=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d.%H%M')
if v<=j['v']:v=(datetime.datetime.strptime(j['v'],'%Y-%m-%d.%H%M')+datetime.timedelta(minutes=1)).strftime('%Y-%m-%d.%H%M')
j['v']=v;F.write_bytes(raw)
(S/'files.json').write_text(json.dumps(j,ensure_ascii=not re.search('[^\x00-\x7f]',fmt),indent=1)+('\n' if fmt.endswith('\n') else ''),'utf8')
print('Written, version',v)
