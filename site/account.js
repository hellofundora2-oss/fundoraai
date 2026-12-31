/* Fundora account: the Log in button at the top of every page, and saving Personal Finance in the account.
   The checking and saving code is the one of the earlier Fundora website, unchanged. While a PIN lock is on, nothing is sent: the entries are scrambled on this device only. */
(()=>{
if(self.FDACC)return;self.FDACC=1;
const LOCKED=false,VM=null,DEMO=null;let P={},DAYS={},GOALS={},localP=null,localDays=null,localGoals=null,sySt='ok',LM='in';
const VLT=()=>!!rawGet('fdr:vault'),$=id=>document.getElementById(id),oops=()=>{},toast=()=>{},ageGate=()=>{},syDraw=()=>{},outUI=()=>btn(),vBar=()=>btn(),syShow=t=>{sySt=t;btn()};
const vSave=()=>{};
/* a page of the planner takes over what came from the account, the same way as from a second tab */
const takeOver=k=>{if(k==='p')P=load(LS.get('p'));const v=rawGet('fundora:'+k);if(v)setTimeout(()=>dispatchEvent(new StorageEvent('storage',{key:'fundora:'+k,newValue:v})),0)};
/* the login page does the rest: it asks to log in again, or clears this browser when the account is gone */
const toLogin=()=>{SYX=true;try{sessionStorage.setItem('fdr:next',JSON.stringify(FDU.loc.search+FDU.loc.hash))}catch(e){}FDU.top.replace('/login')};
const leave=()=>{AU={...AU,st:'load'};auSave();toLogin()},emptied=leave,ended=()=>{if(syGone)return leave();const{uid,em,pv,vf}=AU;AU={uid,em,pv,vf,st:'out'};auSave();toLogin()};
const rup=n=>'₹'+Math.round(n||0).toLocaleString('en-IN');
let HIDE=false;
const inr=n=>HIDE?'₹•••':rup(n);
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ds(new Date());
const bare=o=>Object.assign(Object.create(null),o);
const CATS=[['food','Food & chai','#16A085'],['transport','Transport','var(--k-tr)'],['shopping','Shopping','#F4B544'],['bills','Bills & recharge','#2E86C1'],['education','Education','var(--k-ed)'],['fun','Fun & outings','#E45B64'],['health','Health','#22A06B'],['other','Other','#8FA3B8']];
const CAT=bare(Object.fromEntries(CATS.map(c=>[c[0],c])));
const DEF={name:'',age:0,pn:0,nt:0,ag:0,ns:[],chips:null,share:false,stage:'earner',income:30000,remind:'21:00',budget:null,now:null,sal:null,salPre:'std',city:null,bs:null,sf:null,
  em:{exp:15000,months:6,have:0,add:3000},hq:{emi:0,card:'none',sip:false,ins:false}};
const clone=o=>JSON.parse(JSON.stringify(o));
const jp=t=>{try{return JSON.parse(t)}catch(e){return null}};
const rawGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},rawDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
let sayFull=0;
const rawSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){if(Date.now()-sayFull>6e4){sayFull=Date.now();setTimeout(()=>{toast('This browser could not save your last change.');if(self.fdNote)fdNote('save',{code:'STORAGE_FULL'},'browser')},0)}return false}};
const VKEYS=['p','days','goals','own','ai','acc','sy','old','pic','tm'];
const LS={get(k){if(LOCKED)return null;if(VM)return VM[k]==null?null:clone(VM[k]);return jp(rawGet('fundora:'+k))},
  set(k,v){if(LOCKED)return;if(VM){VM[k]=clone(v);vSave()}else rawSet('fundora:'+k,JSON.stringify(v))},
  del(k){if(LOCKED)return;if(VM){delete VM[k];vSave()}else rawDel('fundora:'+k)}};
const b2u=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const merge=(a,b)=>{const o=clone(a);for(const k of Object.keys(b||{})){if(k==='__proto__')continue;if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&o[k]&&typeof o[k]==='object')o[k]=Object.assign(o[k],b[k]);else o[k]=b[k]}return o};
const load=b=>{const v=merge(DEF,b||{});if(!v.did||typeof v.did!=='object'){const q=v.hq,m=v.em;v.did={};if(+v.income>0&&+v.income!==DEF.income)v.did.inc=1;if(+m.exp!==DEF.em.exp)v.did.exp=1;if(+m.have>0||+m.exp!==DEF.em.exp||+q.emi>0||q.card!=='none'||q.sip||q.ins)v.did.hq=1}v.sf=okSf(v.sf);return planUp(v)};
function planUp(v){
  if(v.did.inc&&!v.did.src)v.did.src=2;if(v.pv===2)return v;v.pv=2;
  const K=['rent','groc','trav','fun','shop','subs','emf','sip','goal'],O={std:'30,12,8,15,10,5,8,9,3',home:'15,8,7,15,10,5,12,20,8',saver:'30,12,8,10,6,4,10,15,5'},s=v.sal,n=k=>+s[k]||0,own=!!s&&K.map(n).join()!==O[v.salPre];
  if(!own){v.sal=null;if(v.did.inc&&v.stage!=='student'&&v.salPre==='home'&&v.income<10000)v.stage='student';if(v.stage==='student')v.salPre='std'}
  else if(v.stage==='student'){if(Math.round(K.reduce((q,k)=>q+n(k),0))===100)v.pok={food:n('groc'),travel:n('trav'),phone:n('rent')+n('subs'),fun:n('fun'),shop:n('shop'),save:n('emf')+n('sip')+n('goal')};v.sal=null;v.salPre='std'}
  else v.sal={...s,ppf:n('ppf'),hs:n('hs'),hf:n('hf')};
  return v}
const full=o=>o&&Object.keys(o).length?o:null;
let uid=null;
const BK={bank:['Bank balance','a',0,1],cash:['Cash at home','a',0],fd:['FD or RD','a',1,1],sip:['SIP or mutual funds','a',1,1],stock:['Shares','a',1,1],ppf:['PPF, EPF or NPS','a',1,1],gold:['Gold or silver','a',1],ins:['Insurance policy value','a',1],home:['House, flat or land','a',2],furn:['Furniture and home things','a',2,0,-10],veh:['Bike, scooter or car','a',2,0,-15],dev:['Phone or laptop','a',2,0,-30],dep:['Deposit for a flat or hostel','a',2],lent:['Money I lent','a',2,3],own:['Something else','a',2],
  card:['Credit card bill','l',0],later:['Pay later or app loan','l',0,2],due:['Fees, rent or bills due','l',0],tax:['Tax to pay','l',0],fam:['Borrowed from someone','l',0,2],hloan:['Home loan','l',1,2],gloan:['Gold loan','l',1,2],demi:['Phone or gadget EMI','l',1,2],edu:['Education loan','l',1,2],veml:['Bike or car loan','l',1,2],pers:['Personal loan','l',1,2],oloan:['Something else','l',1,2]};
const BMAX=40;
const BM=/^20\d\d-(0[1-9]|1[0-2])$/,bsObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),bsN=(v,hi,lo=0)=>typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v*100)/100)):0;
const bsHist=h=>{const o={};if(bsObj(h))Object.keys(h).filter(m=>BM.test(m)).sort().slice(-26).forEach(m=>o[m]=bsN(h[m],1e10));return o},bsName=v=>String(v??'').replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,30);
function okBs(v){
  if(!bsObj(v))return null;const o={i:{},f:{},g:bsHist(v.g),n:bsHist(v.n),x:v.x?1:0},ID=/^[A-Za-z0-9-]{1,40}$/;
  for(const k of Object.keys(bsObj(v.i)?v.i:{}).slice(0,BMAX)){const q=v.i[k];if(!ID.test(k)||!bsObj(q)||!Object.hasOwn(BK,q.k))continue;const h=bsHist(q.h);if(Object.keys(h).length)o.i[k]={n:bsName(q.n)||BK[q.k][0],k:q.k,h,m:bsN(q.m,1e9),r:bsN(q.r,100,-90),s:BM.test(q.s)?q.s:''}}
  for(const k of Object.keys(bsObj(v.f)?v.f:{}).slice(0,BMAX)){const q=v.f[k];if(ID.test(k)&&bsObj(q)&&BM.test(q.a)&&bsN(q.v,1e9)>0)o.f[k]={n:bsName(q.n)||(q.o?'Money out':'Money in'),o:q.o?1:0,v:bsN(q.v,1e9),e:[0,1,3,6,12].includes(q.e)?q.e:0,a:q.a,z:BM.test(q.z)?q.z:''}}
  return o}
const CNT={};
function put(id,v){if(!CNT[id])$(id).textContent=inr(v)}
const CTW={h:'With parents',s:'Shared flat or PG',a:'Alone'};
const clCity=v=>{const n=String(v||'').normalize('NFKC').replace(/[^\p{L}\p{M} .'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,30);return n.replace(/[^\p{L}]/gu,'').length<3?'':n.replace(/(^|[ -])\p{L}/gu,m=>m.toUpperCase())};
const okCity=v=>isO2(v)&&typeof v.n==='string'&&clCity(v.n)?{n:clCity(v.n),w:Object.hasOwn(CTW,v.w)?v.w:'s'}:null,isO2=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function okSf(v){
  if(!v||typeof v!=='object'||Array.isArray(v))return null;const n=x=>typeof x==='number'&&Number.isFinite(x)?Math.min(1e9,Math.max(0,Math.round(x*100)/100)):0;
  return typeof v.b==='number'&&Number.isFinite(v.b)&&typeof v.at==='number'&&v.at>1.6e12&&v.at<4.1e12&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v.pd)?{b:n(v.b),at:Math.round(v.at),pd:v.pd,bl:n(v.bl)}:null}
const FB={key:'AIzaSyCzzlyHu3duPl8eZgWSQHdmEBJa6y_pJJk',project:'fundoraai',client:'56243816808-89nfjb1j5rfv9f0lfqujr7jou6pn2p5v.apps.googleusercontent.com',homes:['https://my.fundora-app.workers.dev/']};
let AU=null;
const inside=()=>!!AU&&!AU.st,fail=c=>Object.assign(new Error(c),{code:c});
function auLoad(){const a=LOCKED?null:LS.get('acc');AU=a&&typeof a==='object'&&typeof a.uid==='string'&&a.uid?a:null;if(inside())FIRST=false}
function auSave(){AU?LS.set('acc',AU):LS.del('acc')}
const claims=t=>{try{return JSON.parse(new TextDecoder().decode(b2u(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))))||{}}catch(e){return {}}};
async function net(url,body,o={}){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),o.ms||20000),get=body==null;
  try{
    const r=await fetch(url,{method:get?'GET':'POST',headers:{...(get?{}:{'Content-Type':o.form?'application/x-www-form-urlencoded':'application/json'}),...(o.tok?{Authorization:'Bearer '+o.tok}:{})},body:get?undefined:o.form?body:JSON.stringify(body),signal:c.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'strict-origin',keepalive:!!o.keep}),j=await r.json().catch(()=>null);
    if(!r.ok){const e=(Array.isArray(j)?j[0]:j)?.error||{};throw fail((!o.tok&&/^[A-Z_]+/.exec(e.message||'')||[])[0]||e.status||'HTTP_'+r.status)}
    return j}
  catch(e){throw typeof e.code==='string'?e:fail('NET')}
  finally{clearTimeout(t)}}
const idt=(m,b)=>net('https://identitytoolkit.googleapis.com/v1/accounts:'+m+'?key='+FB.key,b);
let tkP=null;
function tok(fresh){
  if(!AU||!AU.rt)return Promise.reject(fail('OUT'));if(!fresh&&AU.it&&AU.ex-Date.now()>9e4)return Promise.resolve(AU.it);
  return tkP=tkP||(async()=>{const u=AU.uid;
    try{const j=await net('https://securetoken.googleapis.com/v1/token?key='+FB.key,'grant_type=refresh_token&refresh_token='+encodeURIComponent(AU.rt),{form:1});if(!AU||AU.uid!==u||!j||!j.id_token)throw fail('OUT');
      AU.it=j.id_token;AU.rt=j.refresh_token||AU.rt;AU.ex=Date.now()+(+j.expires_in||3600)*1000;if(claims(j.id_token).email_verified===true)AU.vf=true;auSave();return AU.it}
    catch(e){if(/^(TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|MISSING_REFRESH_TOKEN|USER_DISABLED|USER_NOT_FOUND)$/.test(e.code)&&AU&&AU.uid===u)ended(e.code);throw e}
    finally{tkP=null}})()}
const FN='projects/'+FB.project+'/databases/(default)/documents',FS='https://firestore.googleapis.com/v1/'+FN,DRE=/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,IDR=/^[A-Za-z0-9-]{1,40}$/;
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),srt=v=>Array.isArray(v)?v.map(srt):isObj(v)?Object.keys(v).filter(k=>k!=='__proto__').sort().reduce((o,k)=>(o[k]=srt(v[k]),o),{}):v,canon=v=>JSON.stringify(srt(v));
const PNV=5;
let clAt='',clOff=false;
let SYX=false,syGone=false,syQ=false,syOn=false,syT=null,syPl=true,syAt=0,syBack=0;
const syBad=new Set();
const syGet=()=>{const s=LS.get('sy');return isObj(s)&&isObj(s.t)&&isObj(s.b)&&isObj(s.f)?s:{t:{},b:{},f:{},s:''}},syPut=s=>LS.set('sy',s),syIds=()=>Object.keys(syGet().b).filter(k=>!syBad.has(k));
const monthOf=(days,m)=>{const o={};for(const d of Object.keys(days||{}))if(d.slice(0,7)===m&&DRE.test(d)&&Array.isArray(days[d])&&days[d].length)o[d]=days[d];return o};
const here=id=>id==='core'?{p:LS.get('p')||{},g:LS.get('goals')||{}}:monthOf(LS.get('days'),id);
function syNote(k,v){
  if(syQ||!AU||AU.st==='out')return;const s=syGet();let c=false;const mark=(id,t)=>{syBad.delete(id);if(!(id in s.b)){s.b[id]=t;c=true}};
  if(k==='days'){const o=LS.get('days')||{},n=v||{},M=new Set();for(const d of new Set([...Object.keys(o),...Object.keys(n)]))if(DRE.test(d)&&JSON.stringify(o[d]||[])!==JSON.stringify(n[d]||[]))M.add(d.slice(0,7));M.forEach(m=>mark(m,canon(monthOf(o,m))))}
  else{const o=here('core'),t=canon(o);if(t!==canon({...o,[k==='p'?'p':'g']:v||{}}))mark('core',t)}
  if(c)syPut(s);if(c||Object.keys(s.b).length)sySoon()}
const num=(v,lo,hi,d)=>typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d;
function okMonth(v,m){const o={};if(isObj(v))for(const d of Object.keys(v))if(d.slice(0,7)===m&&DRE.test(d)&&Array.isArray(v[d])){const l=v[d].filter(x=>isObj(x)&&IDR.test(x.id)&&typeof x.amt==='number'&&Number.isFinite(x.amt)).map(x=>({...x,id:String(x.id),amt:num(x.amt,0,1e9,0),cat:Object.hasOwn(CAT,x.cat)?x.cat:'other',note:String(x.note??'').slice(0,60),t:/^\d\d:\d\d$/.test(x.t)?x.t:''}));if(l.length)o[d]=l}return o}
function okGoals(v){const o={};if(isObj(v))for(const k of Object.keys(v)){const g=v[k];if(IDR.test(k)&&isObj(g)&&g.name&&DRE.test(g.date))o[k]={...g,name:String(g.name).slice(0,40),target:num(g.target,1,1e10,1),saved:num(g.saved,0,1e10,0),pr:num(g.pr,1,3,2)}}return o}
function okP(v){
  const p=load(isObj(v)?v:null),same=(a,b)=>typeof a===typeof b&&Array.isArray(a)===Array.isArray(b);
  for(const k in DEF)if(DEF[k]!==null&&(p[k]===null||!same(p[k],DEF[k])))p[k]=clone(DEF[k]);for(const k of['em','hq'])for(const q in DEF[k])if(!same(p[k][q],DEF[k][q]))p[k][q]=DEF[k][q];
  for(const k of['budget','sal','pok'])if(p[k]!=null&&!isObj(p[k]))p[k]=null;p.city=okCity(p.city);p.bs=okBs(p.bs);p.sf=okSf(p.sf);if(p.chips!=null&&!Array.isArray(p.chips))p.chips=null;p.ns=p.ns.filter(d=>typeof d==='string'&&DRE.test(d));return p}
function fromDoc(d){const id=d.name.slice(d.name.lastIndexOf('/')+1),f=d.fields||{},S=k=>f[k]?.stringValue??'',u=f.u?.timestampValue||'',at=d.updateTime;return/\/m\/[^/]+$/.test(d.name)?{id,at,u,v:okMonth(jp(S('j')),id)}:{id:'core',at,u,v:{p:okP(jp(S('p'))),g:okGoals(jp(S('g')))}}}
function join3(b,l,r,deep=0,whole=[]){
  const o={},c=(q,k)=>Object.hasOwn(q,k)?canon(q[k]):null;
  for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const B=c(b,k),L=c(l,k),R=c(r,k);
    if(L===R||L===B){if(R!==null)o[k]=r[k]}else if(R===B){if(L!==null)o[k]=l[k]}
    else o[k]=L===null?r[k]:R===null||!deep||whole.includes(k)||!isObj(l[k])||!isObj(r[k])?l[k]:join3(isObj(b[k])?b[k]:{},l[k],r[k],deep-1)}
  return o}
const bag=a=>Object.fromEntries((a||[]).map(x=>[x.id,x])),nsBag=p=>({...p,ns:Object.fromEntries((p.ns||[]).map(d=>[d,1]))});
const joinMonth=(b,l,r)=>{const o={};for(const d of[...new Set([...Object.keys(r),...Object.keys(l)])].sort()){const q=Object.values(join3(bag(b[d]),bag(l[d]),bag(r[d])));if(q.length)o[d]=q}return o};
const joinCore=(b,l,r)=>{const p=join3(nsBag(b.p&&Object.keys(b.p).length?b.p:load(null)),nsBag(l.p||{}),nsBag(r.p||{}),2,['sal','pok','chips','city','sf']);p.ns=Object.keys(p.ns||{}).sort();return{p,g:join3(b.g||{},l.g||{},r.g||{},1)}};
function syTake(put){
  if(VLT())throw fail('PIN');
  const ids=Object.keys(put);if(!ids.length)return;syQ=true;
  try{if(put.core){LS.set('p',put.core.p);LS.set('goals',put.core.g)}
    const M=ids.filter(k=>k!=='core');if(M.length){const n={},o=LS.get('days')||{};for(const d of Object.keys(o))if(!M.includes(d.slice(0,7)))n[d]=o[d];M.forEach(m=>Object.assign(n,put[m]));LS.set('days',n)}}
  finally{syQ=false}
  if(put.core){takeOver('p',LS.get('p'));takeOver('goals',LS.get('goals'))}if(ids.some(k=>k!=='core'))takeOver('days',LS.get('days'));
  localP=LS.get('p');localDays=full(LS.get('days'));localGoals=full(LS.get('goals'))}
const fs=async(p,body,o)=>{try{return await net(FS+p,body,{...o,tok:await tok()})}catch(e){if(e.code!=='UNAUTHENTICATED')throw e;return net(FS+p,body,{...o,tok:await tok(true)})}};
async function syPull(){
  const u=AU.uid,s0=syGet(),q={from:[{collectionId:'m'}],orderBy:[{field:{fieldPath:'u'},direction:'ASCENDING'}],limit:600};
  if(s0.s)q.where={fieldFilter:{field:{fieldPath:'u'},op:'GREATER_THAN',value:{timestampValue:new Date(Date.parse(s0.s)-12e4).toISOString()}}};
  const[c,rows]=await Promise.all([fs('/users/'+u).catch(e=>{if(e.code==='NOT_FOUND')return null;throw e}),fs('/users/'+u+':runQuery',{structuredQuery:q})]);if(!AU||AU.uid!==u)throw fail('OUT');
  syAt=Date.now();if(!c){if(s0.t.core){syGone=true;try{await tok(true)}finally{syGone=false}if(!AU)throw fail('OUT');
    /* the team deleted this person's data: the copy on this device goes too. Without that sign the records are missing by mistake, and the copy stays */
    if(await fs('/bye/'+u).catch(e=>{if(e.code==='NOT_FOUND')return null;throw e}))leave('team');else emptied();throw fail('OUT')}return 'new'}
  clAt=c.fields?.at?.timestampValue||clAt;
  const s=syGet(),put={};
  for(const d of[c,...(rows||[]).filter(x=>x.document).map(x=>x.document)].map(fromDoc)){
    if(d.u>s.s)s.s=d.u;if(s.t[d.id]===d.at)continue;const R=canon(d.v);
    if(d.id in s.b){const L=here(d.id),mine=(s.f[d.id]||[]).includes(R)||canon(L)===R,J=mine?L:(d.id==='core'?joinCore:joinMonth)(jp(s.b[d.id])||{},L,d.v);if(canon(J)!==canon(L))put[d.id]=J;if(canon(J)===R)delete s.b[d.id];else s.b[d.id]=R}
    else if(canon(here(d.id))!==R)put[d.id]=d.v;
    delete s.f[d.id];s.t[d.id]=d.at}
  syTake(put);syPut(s);syDraw(put);return 'ok'}
function syWrite(id,v,t){
  const core=id==='core',p=core?v.p:0,f=core?{name:{stringValue:String(p.name||'').trim().slice(0,60)||'-'},age:{integerValue:String(Math.round(+p.age||0))},p:{stringValue:canon(p)},g:{stringValue:canon(v.g)},v:{integerValue:'1'}}:{j:{stringValue:canon(v)}},tr=[{fieldPath:'u',setToServerValue:'REQUEST_TIME'}];
  if(core&&!t)tr.push({fieldPath:'at',setToServerValue:'REQUEST_TIME'});
  return{update:{name:FN+'/users/'+AU.uid+(core?'':'/m/'+id),fields:f},updateMask:{fieldPaths:core?[...Object.keys(f),'guardian']:Object.keys(f)},updateTransforms:tr,currentDocument:t?{updateTime:t}:{exists:false}}}
async function syPush(ids,keep){
  if(VLT()||!LS.get('p'))throw fail('PIN');
  const s=syGet(),L=ids.map(id=>{const v=here(id);return{id,v,x:canon(v)}});L.forEach(q=>{const a=s.f[q.id]||[];q.old=a.includes(q.x);if(!q.old)s.f[q.id]=[...a.slice(-2),q.x]});syPut(s);const W=L.map(q=>syWrite(q.id,q.v,s.t[q.id]));
  /* sy.f: what we sent without getting an answer. The next time we fetch, we then know our own words again */
  let r;try{r=await fs(':commit',{writes:W},{keep:keep&&JSON.stringify(W).length<5e4})}catch(e){if(/^(FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND|PERMISSION_DENIED|INVALID_ARGUMENT|UNAUTHENTICATED|RESOURCE_EXHAUSTED)$/.test(e.code)){const z=syGet();L.forEach(q=>{if(q.old||!z.f[q.id])return;z.f[q.id]=z.f[q.id].filter(x=>x!==q.x);if(!z.f[q.id].length)delete z.f[q.id]});syPut(z)}throw e}
  const z=syGet();
  L.forEach((q,i)=>{const w=r.writeResults[i];if(q.id==='core'&&w.transformResults?.[1])clAt=w.transformResults[1].timestampValue||clAt;z.t[q.id]=w.updateTime||r.commitTime;delete z.f[q.id];const u=w.transformResults?.[0]?.timestampValue||'';if(u>z.s)z.s=u;if(canon(here(q.id))===q.x)delete z.b[q.id];else z.b[q.id]=q.x});syPut(z)}
const sySoon=(ms=2000)=>{if(SYX||!inside())return;clearTimeout(syT);syT=setTimeout(syRun,ms)};
async function syRun(keep){
  if(VLT())return syShow('ok');
  clearTimeout(syT);if(!inside()||LOCKED||SYX||tooYoung())return;if(syOn)return sySoon(1500);if(!AU.vf)return syShow('mail');if(navigator.onLine===false)return syShow('off');
  syOn=true;if(syIds().length)syShow('busy');let st='ok';
  const work=async()=>{for(let i=0;i<12&&inside()&&!SYX;i++){
    if(syPl){await syPull();syPl=false}const ids=syIds().slice(0,20);if(!ids.length)return;
    try{await syPush(ids,keep===true)}catch(e){
      if(/^(FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND)$/.test(e.code)){syPl=true;await new Promise(r=>setTimeout(r,150+Math.random()*300*i));continue}
      if(!/^(PERMISSION_DENIED|INVALID_ARGUMENT)$/.test(e.code))throw e;
      if(claims(AU.it).email_verified!==true){await tok(true);if(claims(AU.it).email_verified!==true){AU.vf=false;auSave();vBar();return}continue}
      if(ids.length===1){syBad.add(ids[0]);oops('save',{code:'REFUSED'},'entry');continue}for(const id of ids)try{await syPush([id])}catch(x){if(!/^(PERMISSION_DENIED|INVALID_ARGUMENT)$/.test(x.code))throw x;syBad.add(id);oops('save',{code:'REFUSED'},'entry')}}}};
  try{await(navigator.locks?navigator.locks.request('fundora-save',work):work());syBack=0;if(syBad.size)st='part';await syLine(keep)}
  catch(e){st=e.code==='NET'?'off':'err';if(inside())oops('save',e,'sync');syBack=Math.min(3e5,(syBack||4e3)*2)}
  finally{syOn=false}
  if(!inside()||SYX)return;if(!AU.vf)return syShow('mail');syShow(st);if(syIds().length)sySoon(syBack||400);else if(st==='ok')setTimeout(askNote,700)}
const tooYoung=()=>inside()&&!DEMO&&P.age>0&&P.age<18;
async function vCheck(){
  if(!AU||AU.st)return false;if(AU.vf)return true;const j=await tok().then(t=>idt('lookup',{idToken:t})).catch(()=>null);if(!AU||!j?.users?.[0]?.emailVerified)return false;
  try{await tok(true)}catch(e){return false}AU.vf=true;auSave();vBar();toast('Your email is confirmed.');if(LM==='mail'&&$('v-login').classList.contains('on'))lights();else syRun();return true}
const grown=()=>Math.round(+P.age||0)>=18,tmOn=()=>inside()&&AU.vf&&!DEMO&&!LOCKED&&!SYX&&grown()&&P.pn>=3&&!P.nt;
let tmU=Date.now(),tmT=performance.now(),tmS=0,tmB=null;
const tmGet=()=>{const v=LS.get('tm');return isObj(v)&&AU&&v.u===AU.uid&&isObj(v.d)?v:{u:AU?AU.uid:'',d:{}}},tmSum=d=>Object.values(d).reduce((a,b)=>a+b,0);
const tmDays=v=>{const o={};if(isObj(v))for(const k of Object.keys(v).sort().slice(-31))if(DRE.test(k)&&num(v[k],0,86400,0)>0)o[k]=Math.round(num(v[k],0,86400,0));return o};
function tmTick(){const n=performance.now(),s=(n-tmT)/1000;tmT=n;if(!document.hidden&&Date.now()-tmU<12e4&&tmOn())tmS+=Math.min(20,s)}
function tmKeep(){tmTick();const s=Math.floor(tmS);if(s<1||!tmOn())return;tmS-=s;const v=tmGet();v.d[today()]=(v.d[today()]||0)+s;LS.set('tm',v)}
function tmLess(d){const v=tmGet();for(const k in d)if(!((v.d[k]=(v.d[k]||0)-d[k])>0))delete v.d[k];delete v.w;LS.set('tm',v)}
async function tmLoad(){
  let d=null;try{d=await fs('/clients/'+AU.uid)}catch(e){if(e.code!=='NOT_FOUND')throw e}const s=jp(d?.fields?.s?.stringValue||''),t=isObj(s)&&isObj(s.tu)?s.tu:{},w=tmGet().w;
  tmB={at:d?d.updateTime:'',a:num(t.a,0,1e10,0),d:tmDays(t.d)};if(isObj(w)&&w.a===tmB.a)tmLess(w.d)}
const PC_=matchMedia('(hover:hover) and (pointer:fine)');
let tmBye=false,lnUp=false,lnAt=-1e9;
const tmHere=()=>!tmBye&&Date.now()-tmU<18e5&&(!document.hidden||PC_.matches);
let lnOn=false,lnMore=false;
async function syLine(keep){
  if(clOff||!clAt||DEMO||LOCKED||SYX||!inside()||!AU.vf||!grown()||!(P.pn>=2)||syIds().length)return;if(lnOn){lnMore=true;return}const uid=AU.uid,on=tmOn(),me=()=>AU&&AU.uid===uid&&!SYX,last=keep===true||keep==='bye';tmKeep();lnOn=true;
  const work=async()=>{
    const em=claims(await tok()).email||'',age=Math.round(+P.age||0),s={...(P.nt?{nt:1}:{}),...(on?{on:keep==='bye'||!tmHere()?0:1}:{})},f={name:{stringValue:String(P.name||'').trim().slice(0,60)||'-'},email:{stringValue:em},age:{integerValue:String(age)},at:{timestampValue:clAt},c:{integerValue:String(Math.min(PNV,P.pn))}},t=JSON.stringify([f,s]);
    for(let i=0;me();i++){
      if(on&&!tmB){await tmLoad();if(!me())return}
      const un=on?tmGet().d:{},n=tmSum(un);if(syGet().l===t&&keep!=='beat'&&n<(last?30:290))return;
      /* the time is added to what the account holds now. If another phone wrote meanwhile, the account says no, and we look again */
      let tu=null;if(on){const d={...tmB.d};for(const k in un)d[k]=(d[k]||0)+un[k];tu={a:tmB.a+n,d:tmDays(d)};if(n)LS.set('tm',{u:uid,d:un,w:{a:tu.a,d:un}})}
      let r;try{r=await fs(':commit',{writes:[{update:{name:FN+'/clients/'+uid,fields:{...f,s:{stringValue:canon(tu?{...s,tu}:s)}}},updateTransforms:[{fieldPath:'u',setToServerValue:'REQUEST_TIME'}],...(on?{currentDocument:tmB.at?{updateTime:tmB.at}:{exists:false}}:{})}]},{keep:last})}
      catch(e){if(on&&i<3&&/^(FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED)$/.test(e.code)&&me()){const v=tmGet();delete v.w;LS.set('tm',v);tmB=null;continue}/* maybe it did arrive, and only the answer is lost: next time we look first (tmLoad) */tmB=null;throw e}
      if(!me())return;const z=syGet();z.l=t;syPut(z);lnAt=performance.now();lnUp=s.on===1;if(on){tmB={at:r.writeResults[0].updateTime||r.commitTime,...tu};tmLess(un)}return}};
  /* one tab at a time. When the page is closing there is no time to wait for that */
  try{await(!last&&navigator.locks?navigator.locks.request('fundora-line',work):work())}
  catch(e){if(/^(PERMISSION_DENIED|INVALID_ARGUMENT)$/.test(e.code)){clOff=true;oops('save',e,'line')}}finally{lnOn=false;if(lnMore){lnMore=false;syLine()}}}
/* ---------- ask again about team access ----------
   Until 31 December 2026, 11:11 in India, the privacy policy wrongly said that entries stay in the browser. Whoever agreed before that is asked once more.
   Yes: the date of the agreement is new. No: the same as "Make my entries private". Closed with Esc: nothing changes, and the question comes back on the next visit */
const AGAIN=1798695660000;
function askNote(){
  const open=()=>inside()&&AU.vf&&!VLT()&&!SYX&&P.pn>=5&&P.ag!==-1&&!(P.ag>=AGAIN);
  if(!open()||$('fd-ask')||sessionStorage.getItem('fdr:asked'))return;
  if(document.getElementById('intro')||document.querySelector('dialog[open]'))return void setTimeout(askNote,1500);
  const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;e.style.cssText=c||'';return e},
    d=el('dialog','','box-sizing:border-box;margin:auto;width:min(480px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:26px;border:1px solid #30486B;border-radius:22px;background:#13203A;color:#E6EDF5;font:400 16px/1.5 Inter,system-ui,sans-serif;text-align:left'),
    h=el('h2','May the Fundora team see your entries?','margin:0 0 12px;font:700 22px/1.25 Inter,system-ui,sans-serif;letter-spacing:-.01em;color:#fff'),p='margin:0 0 12px;color:inherit;font:inherit;max-width:none',
    w=el('div','','display:flex;flex-wrap:wrap;gap:10px;margin-top:18px'),b='flex:1 1 190px;min-height:46px;padding:8px 16px;border-radius:999px;border:1px solid #0B7F69;background:#0B7F69;color:#fff;font:600 16px/1.2 Inter,system-ui,sans-serif;cursor:pointer',
    y=el('button','I agree',b),n=el('button','Keep my entries private',b),l=el('p','',p),a=el('a','Read the privacy policy','color:#5FE0C3;text-decoration:underline');
  d.id='fd-ask';h.id='fd-ask-h';d.setAttribute('aria-labelledby',h.id);y.type=n.type='button';a.href='/privacy';a.target='_blank';a.rel='noopener';l.append(a);
  const say=ok=>{
    /* the newest entries of this browser, with only the answer changed. The planner on this page takes it over */
    const v=load(LS.get('p'));v.ag=ok?Date.now():-1;v.pn=ok?5:4;localStorage.setItem('fundora:p',JSON.stringify(v));P=v;takeOver('p');d.close()};
  y.onclick=()=>say(true);n.onclick=()=>say(false);
  d.addEventListener('close',()=>{try{sessionStorage.setItem('fdr:asked','1')}catch(e){}d.remove()});
  w.append(y,n);d.append(h,el('p','You agreed to this before. But for a time our privacy policy wrongly said that your entries stay in your browser. Personal Finance is saved in your account, so we ask you again.',p),
    el('p','If you agree, people whom the owner of Fundora allows can open what you enter in Personal Finance, to help you: income, expenses, goals, balance sheet and city. If not, everything still works the same. You can change your answer in your account.',p),l,w);
  document.body.append(d);d.showModal();y.blur()}
/* ---------- what the planner writes in this browser is noted for the account just before it is written ---------- */
const SK={'fundora:p':'p','fundora:days':'days','fundora:goals':'goals'},S0=Storage.prototype.setItem,R0=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){
  if(this===localStorage){
    if(SK[k]&&!syQ&&AU&&!VLT())try{const n=jp(v);if(n&&rawGet(k)!==String(v)){if(k==='fundora:p')P=load(n);syNote(SK[k],n)}}catch(e){}
    if(k==='fdr:erased'&&AU){try{S0.call(sessionStorage,'fdr:bye','"dev"')}catch(e){}SYX=true;setTimeout(()=>FDU.top.reload(),300)}
    if(k==='fdr:vault'&&AU&&!rawGet('fdr:vown'))S0.call(this,'fdr:vown',AU.uid)}
  return S0.call(this,k,v)};
/* the PIN lock was switched off: what was entered meanwhile goes to the account now */
Storage.prototype.removeItem=function(k){
  const was=this===localStorage&&k==='fdr:vault'&&VLT(),r=R0.call(this,k);
  if(was)setTimeout(()=>{if(!AU||VLT()||!LS.get('acc')||!LS.get('p'))return;R0.call(localStorage,'fdr:vown');P=load(LS.get('p'));const s=syGet();if(!('core' in s.b))s.b.core=canon({p:{},g:{}});for(const d of Object.keys(LS.get('days')||{}))if(DRE.test(d)&&!(d.slice(0,7) in s.b))s.b[d.slice(0,7)]=canon({});syPut(s);syPl=true;sySoon(500)},0);
  return r};
/* ---------- the button at the top ---------- */
function btn(){
  const T=document.querySelector('header.cp .top');if(!T)return;let a=$('fd-acc');if(!a){a=document.createElement('a');a.id='fd-acc';T.append(a);addEventListener('resize',place);/* Creators has one button more: on a phone all of them still fit in one line */if(T.querySelector('[data-a="add"]')){const c=document.createElement('style');c.textContent='@media(max-width:480px){header.cp .top{column-gap:8px!important}header.cp .top .btn.go{font-size:14px;padding-inline:12px}header.cp .top #fd-acc{margin-left:0!important}}';document.head.append(c)}}
  setTimeout(place,0);
  const on=inside(),s=a.style;a.href=on?'/account':'/login';a.replaceChildren();
  s.cssText='flex:none;position:relative;display:grid;place-items:center;margin-left:10px;height:40px;border-radius:999px;background:#0B7F69;color:#fff;font:600 15px/1 Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;'+(on?'width:40px;font-size:16px':'padding:0 18px');
  if(!on){a.textContent='Log in';a.removeAttribute('aria-label');return}
  const n=String((LS.get('p')||{}).name||AU.em||'?').trim(),pic=LS.get('pic'),t=VLT()?'PIN lock is on. Entries stay on this device':({off:'No internet. Saved on this device',mail:'Confirm your email to save online',err:'Saved on this device. Trying again',part:'Some entries are only on this device'})[sySt]||'';
  a.textContent=([...n][0]||'?').toUpperCase();a.title=t||'Your account: '+AU.em;a.setAttribute('aria-label','Your account'+(t?'. '+t:''));
  if(typeof pic==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(pic)){const i=new Image();i.alt='';i.src=pic;i.style.cssText='position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover';a.append(i)}
  if(t){const d=document.createElement('i');d.style.cssText='position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#F5B83D;border:2px solid #0E1829';a.append(d)}}
/* it stands right after the day and night button, also where the page puts its parts in another order */
function place(){const a=$('fd-acc'),q=document.querySelector('header.cp .top :is([data-thm],#theme,#thm)')||[...document.querySelectorAll('header.cp .top>button')].pop();if(!a)return;a.style.order=q?getComputedStyle(q).order:0;if(q&&q.nextElementSibling!==a&&q.parentElement.matches('.top'))q.after(a)}
/* ---------- start ---------- */
auLoad();if(inside()){P=load(LS.get('p'));if(VLT()&&!rawGet('fdr:vown'))S0.call(localStorage,'fdr:vown',AU.uid)}
const start=()=>{btn();if(!inside())return;syShow(AU.vf?'busy':'mail');if(AU.vf)sySoon(300);else vCheck()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
addEventListener('online',()=>{syPl=true;sySoon(300)});addEventListener('offline',()=>{if(inside()&&AU.vf)syShow('off')});
document.addEventListener('visibilitychange',()=>{if(!inside())return;if(document.hidden){if(AU.vf&&!VLT()&&syIds().length)syRun(true)}else{if(!AU.vf)vCheck();if(Date.now()-syAt>2e4){syPl=true;sySoon(200)}}});
addEventListener('pagehide',()=>{if(inside()&&AU.vf&&!VLT()&&syIds().length)syRun(true)});
/* logged in or out in another tab */
addEventListener('storage',e=>{if(!e.isTrusted)return;if(e.key==='fundora:acc'){const n=jp(e.newValue);if(!!n!==!!AU||n&&(n.uid!==AU.uid||(n.st||'')!==(AU.st||'')))return FDU.top.reload();if(n){AU=n;btn()}}else if(e.key==='fundora:p'&&e.newValue)P=load(jp(e.newValue))});
})();
