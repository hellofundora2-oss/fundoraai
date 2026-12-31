"""Puts the numbers of rates.json into the Family Budgeting planner (site/index.html) and lists the new file in site/files.json.
python3 -I tools/update_rates.py          check only: shows what would change
python3 -I tools/update_rates.py --write  changes the page
Big changes stop it. After a person has approved one: --allow "Pune, MH" (repeat for more)."""
import sys,re,json,hashlib,base64,datetime,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;S=R/'site'
A=sys.argv[1:];WRITE='--write' in A;ALLOW={A[i+1] for i,x in enumerate(A) if x=='--allow'}
def stop(*m):print('STOPPED, nothing was changed:\n  '+'\n  '.join(m));sys.exit(1)
def pairs(p):
    k=[a for a,_ in p]
    if len(set(k))!=len(k):stop('a name is in the list twice: '+', '.join(sorted({x for x in k if k.count(x)>1})))
    return dict(p)
new=json.loads((R/'rates.json').read_text('utf8'),object_pairs_hook=pairs)
old=page=(S/'index.html').read_bytes().decode()
def one(rx):
    m=list(re.finditer(rx,page))
    if len(m)!=1:stop(f'the page has changed, found {len(m)} times: {rx[:70]}')
    return m[0]
num=lambda x:float(x) if '.' in x else int(x)
# ---- what the page says now
RX={'rate':r"const RATE=\{([^}]*)\};",'est':r"const EST2=(\d+),EST3=(\d+),",'st':r"const ST=\{(.*?)\};",'mum':r"S\.stamp=v==='Mumbai\|MH'\?([\d.]+):",
 'edu':r"const EDU=\[.*?\n",'src':r"carpet area \(([^)]*)\)\.`",'s':r"const S=\{incA:[^\n]*",'inf':r"eInf:([\d.]+),"}
prices={k.replace('|',', '):int(v) for k,v in re.findall(r"'([^']+)':(\d+)",one(RX['rate'])[1])}
states=re.findall(r"(\w+):\['([^']+)',([\d.]+)\]",one(RX['st'])[1])
line=one(RX['edu'])[0];courses={a:int(b) for a,b in re.findall(r"\['([^']+)',(\d+)\]",line)}
s=one(RX['s'])[0];city=re.search(r"city:'([^']+)'",s)[1];area=int(re.search(r'area:(\d+)',s)[1]);e=one(RX['est'])
now={'flatPriceSource':one(RX['src'])[1],'flatPricePerSqFt':prices,'estimatePerSqFt':{'tier2':int(e[1]),'tier3':int(e[2])},
 'stampDutyPercent':{'Mumbai':num(one(RX['mum'])[1]),**{n:num(v) for _,n,v in states}},'courseCost':courses,'collegeFeeRisePercent':num(re.search(RX['inf'],s)[1])}
# ---- is the new file sound? (lowest, highest, biggest change that passes without a person)
LIM={'flatPricePerSqFt':(1500,150000,lambda a,b:abs(b/a-1)>.15,'15%'),'estimatePerSqFt':(1500,50000,lambda a,b:abs(b/a-1)>.15,'15%'),
 'stampDutyPercent':(0,15,lambda a,b:abs(b-a)>1,'1 point'),'courseCost':(20000,50000000,lambda a,b:abs(b/a-1)>.25,'25%')}
bad,chg=[],[]
isn=lambda v:isinstance(v,(int,float)) and not isinstance(v,bool)
if set(new)!=set(now)|{'note'}:stop('the parts of rates.json are not the usual ones: '+', '.join(sorted(set(new)^(set(now)|{'note'}))))
for g,(lo,hi,big,txt) in LIM.items():
    if not isinstance(new[g],dict) or set(new[g])!=set(now[g]):bad.append(f'{g}: the names must stay the same')
    else:
        for k,a in now[g].items():
            b=new[g][k]
            if not isn(b) or not lo<=b<=hi or g!='stampDutyPercent' and not isinstance(b,int):bad.append(f'{g}, {k}: {b!r} cannot be right');continue
            if a!=b:
                chg.append(f'{g}, {k}: {a} -> {b}')
                if big(a,b) and k not in ALLOW:bad.append(f'{k}: {a} -> {b} is more than {txt}, ask a person')
a,b=now['collegeFeeRisePercent'],new['collegeFeeRisePercent']
if not isn(b) or not 0<=b<=20:bad.append(f'collegeFeeRisePercent: {b!r} cannot be right')
elif a!=b:
    chg.append(f'collegeFeeRisePercent: {a} -> {b}')
    if abs(a-b)>2 and 'collegeFeeRisePercent' not in ALLOW:bad.append(f'collegeFeeRisePercent: {a} -> {b} is more than 2 points, ask a person')
a,b=now['flatPriceSource'],new['flatPriceSource']
if not isinstance(b,str) or not re.fullmatch(r"[\w ,.–-]{5,60}",b):bad.append('flatPriceSource: plain words only')
elif a!=b:chg.append(f'flatPriceSource: {a} -> {b}')
if not bad and new['flatPricePerSqFt']!=prices and a==b:bad.append('flat prices changed but flatPriceSource still names the old quarter')
if bad:stop(*bad)
print('\n'.join(chg) or 'The page already has these numbers.')
if not chg or not WRITE:sys.exit(0)
# ---- into the page
def put(rx,f):
    global page
    m=one(rx);page=page[:m.start()]+f(m)+page[m.end():]
P,D,C=new['flatPricePerSqFt'],new['stampDutyPercent'],new['courseCost'];E=new['estimatePerSqFt']
put(RX['rate'],lambda m:'const RATE={'+','.join(f"'{k.replace(', ','|')}':{v}" for k,v in P.items())+'};')
put(RX['est'],lambda m:f"const EST2={E['tier2']},EST3={E['tier3']},")
put(RX['st'],lambda m:'const ST={'+','.join(f"{c}:['{n}',{D[n]}]" for c,n,_ in states)+'};')
put(RX['mum'],lambda m:f"S.stamp=v==='Mumbai|MH'?{D['Mumbai']}:")
put(RX['src'],lambda m:f"carpet area ({new['flatPriceSource']}).`")
def edu(m):
    t=re.sub(r"\['([^']+)',(\d+)\]",lambda x:f"['{x[1]}',{C[x[1]]}]",m[0])
    # the amount a planner starts with is one of its own courses
    return re.sub(r"c:(\d+),o:\[(.*?)\]\]",lambda x:x[0].replace('c:'+x[1],'c:'+str(C[next(k for k,v in courses.items() if v==int(x[1]) and f"['{k}'," in x[0])]),1),t)
put(RX['edu'],edu)
def start(m):
    ck=city.replace('|',', ');n=next(n for c,n,_ in states if c==city.split('|')[1]);psf=P[ck];t=m[0]
    for k,v in {'price':psf*area,'psf':psf,'stamp':D['Mumbai'] if city=='Mumbai|MH' else D[n],'eInf':new['collegeFeeRisePercent']}.items():
        t,q=re.subn(rf'(?<=[{{,]){k}:[\d.]+',f'{k}:{v}',t);assert q==1,k
    return t
put(RX['s'],start)
# ---- the page lists a fingerprint for each of its scripts; a changed script needs a new one or browsers refuse it
SC=re.compile(r'<script([^>]*)>([\s\S]*?)</script>');sha=lambda t:'sha256-'+base64.b64encode(hashlib.sha256(t.encode()).digest()).decode();go=lambda t:t.replace('/*FDGO*/0','1')
def scripts(t):
    r=[]
    for at,x in SC.findall(t):
        if 'text/plain' in at:r+=[y for q,y in SC.findall(x.replace('<@','<')) if y and 'src=' not in q]
        elif x and 'src=' not in at:r.append(x)
    return r
x,y=scripts(old),scripts(page);assert len(x)==len(y);n=0
for a,b in zip(x,y):
    if a==b:continue
    for g in {sha(a):sha(b),sha(go(a)):sha(go(b))}.items():
        if g[0] in page:page=page.replace(*g);n+=1
        elif g[0]==sha(a):stop('a changed script is not on the page\'s list')
assert n,'no fingerprint changed'
raw=page.encode();j=json.loads((S/'files.json').read_text('utf8'))
fmt=(S/'files.json').read_text('utf8')
j['files']['index.html'].update(size=len(raw),sha=hashlib.sha256(raw).hexdigest())
t=datetime.datetime.now(datetime.timezone.utc);v=t.strftime('%Y-%m-%d.%H%M')
if v<=j['v']:v=(datetime.datetime.strptime(j['v'],'%Y-%m-%d.%H%M')+datetime.timedelta(minutes=1)).strftime('%Y-%m-%d.%H%M')
j['v']=v;(S/'index.html').write_bytes(raw)
(S/'files.json').write_text(json.dumps(j,ensure_ascii=not re.search('[^\x00-\x7f]',fmt),indent=1)+('\n' if fmt.endswith('\n') else ''),'utf8')
print('Page written, version',v)
