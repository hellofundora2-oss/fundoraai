"""Saves a changed site/index.html: new fingerprints for its changed scripts, and the new file listed in site/files.json."""
import re,json,hashlib,base64,datetime
SC=re.compile(r'<script([^>]*)>([\s\S]*?)</script>')
sha=lambda t:'sha256-'+base64.b64encode(hashlib.sha256(t.encode()).digest()).decode()
go=lambda t:t.replace('/*FDGO*/0','1')
def scripts(t):
    r=[]
    for at,x in SC.findall(t):
        if 'text/plain' in at:r+=[y for q,y in SC.findall(x.replace('<@','<')) if y and 'src=' not in q]
        elif x and 'src=' not in at:r.append(x)
    return r
def save(S,old,page):
    # browsers refuse a changed script whose fingerprint is not on the page's own list
    x,y=scripts(old),scripts(page);assert len(x)==len(y);n=0
    for a,b in zip(x,y):
        if a==b:continue
        assert sha(a) in page,'a changed script is not on the list of the page'
        for p,q in {sha(a):sha(b),sha(go(a)):sha(go(b))}.items():
            if p in page:page=page.replace(p,q);n+=1
    assert n,'no fingerprint changed'
    raw=page.encode();fmt=(S/'files.json').read_text('utf8');j=json.loads(fmt)
    j['files']['index.html'].update(size=len(raw),sha=hashlib.sha256(raw).hexdigest())
    v=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d.%H%M')
    if v<=j['v']:v=(datetime.datetime.strptime(j['v'],'%Y-%m-%d.%H%M')+datetime.timedelta(minutes=1)).strftime('%Y-%m-%d.%H%M')
    j['v']=v;(S/'index.html').write_bytes(raw)
    (S/'files.json').write_text(json.dumps(j,ensure_ascii=not re.search('[^\x00-\x7f]',fmt),indent=1)+('\n' if fmt.endswith('\n') else ''),'utf8')
    return v
