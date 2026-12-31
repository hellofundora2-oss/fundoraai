/* Clean addresses: /personal-finance/home, /family-budgeting/welcome, /travel-budgeting/discover, without ? or #.
   Inside, the planners still name their pages the way they always did (?personal#home). This file stands between the two: the planners read and write
   FDU.loc and FDU.his in place of location and history, and the address bar only ever shows the clean name. Old addresses with ? and # keep working. */
(()=>{
if(!self.FDU){
const P={welcome:'welcome',home:'home',start:'start',salary:'dashboard',budget:'dashboard/expenses',goals:'dashboard/goals',track:'daily-tracker',health:'health-score',sheet:'balance-sheet',news:'news'},
  F='welcome play features payday fair-split balance-sheet chapters flat-planner baby-runway child-education family-protection roadmap pricing questions'.split(' '),
  T='welcome discover discover/my-budget discover/best-this-month discover/long-weekends discover/tirthyatra discover/must-do discover/festivals discover/saved plan wallets track group'.split(' '),
  C='money deals barter invoice studio more check-an-offer deal invoice-template who-owes-me how-money-moves pay-day time-machine client-grades tax papers story-card'.split(' '),
  I={about:'about-us aboutus',support:'contact contact-us help customer-support',faq:'questions',disclaimer:'diclaimer diclimer disclimer',privacy:'privacy-policy dpdp',terms:'terms-of-use terms-and-conditions',cookies:'cookie-policy cookie',consent:'',refunds:'refund refund-policy cancellation','delete-my-data':'delete-account account-deletion delete',accessibility:'',credits:'licences licenses'};
const info=x=>Object.keys(I).find(k=>k===x||I[k].split(' ').includes(x)),R=location,H=history;
/* which planner an inside address belongs to: the same rule as in the page itself */
const svc=(s,h)=>{const a=/^\?([\w-]+)/.exec(s),b=/^#\/([\w-]+)$/.exec(h);if(a&&info(a[1])||!/^\?(home|personal|family|travel|creators)\b/.test(s)&&b&&info(b[1]))return 'info';
  if(/^#\/personal-finance/.test(h))return /^#\/personal-finance\/creators\b/.test(h)?'creators':'personal';const q=/^\?(home|personal|family|travel|creators)\b/.exec(s);
  return q?q[1]:/^#(join=|\/travel-budgeting)/.test(h)?'travel':/^#\//.test(h)?'family':h.length>1||s?'personal':'home'};
const ROOT={home:'/',personal:'/personal-finance',creators:'/personal-finance/creators/money',family:'/family-budgeting',travel:'/travel-budgeting'};
/* inside address to clean one. null: a place on the page or something unknown, the address stays as it is */
const path=(s,h)=>{const v=svc(s,h),x=decodeURIComponent(h.slice(1));
  if(v==='info')return '/'+info((/^\?([\w-]+)/.exec(s)||/^#\/([\w-]+)/.exec(h))[1]);if(v==='home')return h?null:'/';
  if(v==='creators'){const k=x.split('/')[3]||'money';return '/personal-finance/creators/'+(C.includes(k)?k:'money')}
  if(!x)return ROOT[v];if(v==='personal')return Object.hasOwn(P,x)?ROOT.personal+'/'+P[x]:null;
  if(v==='family'){const k=x.replace(/^\//,'').replace(/\/$/,'').replace('what-you-pay-for','pricing');return x[0]==='/'&&F.includes(k)?ROOT.family+'/'+k:null}
  const k=x.replace(/^\/travel-budgeting\/?/,'').replace(/\/$/,'');return x[0]!=='/'?null:!k?ROOT.travel:T.includes(k)?ROOT.travel+'/'+k:null};
/* clean address to inside one */
const back=p=>{let q=p;try{q=decodeURIComponent(p)}catch(e){}q=q.toLowerCase().replace(/[\s_]+/g,'-').replace(/^\/+|\/+$|\/?index\.html$/g,'');const i=q.indexOf('/'),a=i<0?q:q.slice(0,i),b=i<0?'':q.slice(i+1);
  if(a==='personal-finance'){if(/^creators\b/.test(b))return['?creators','#/personal-finance/'+(b==='creators'?'creators/money':b)];const k=Object.keys(P).find(k=>P[k]===b);return['?personal',k?'#'+k:'']}
  if(a==='family-budgeting')return['?family',F.includes(b)?'#/'+b:''];if(a==='travel-budgeting')return['?travel',T.includes(b)?'#/travel-budgeting/'+b:''];return['','']};
let S='',N='';
const start=()=>{const st=H.state&&H.state.fdu;[S,N]=back(R.pathname);
  if(R.search||R.hash){if(/^\?(home|personal|family|travel|creators)\b/.test(R.search)||/^\?([\w-]+)/.test(R.search)&&info(/^\?([\w-]+)/.exec(R.search)[1]))S=R.search,N=R.hash;
    else if(R.hash)N=R.hash;if(/^\?home\b/.test(S))S=''}
  else if(Array.isArray(st)&&path(st[0],st[1])===R.pathname)[S,N]=st},
 seen=()=>path(S,N)||(svc(...back(R.pathname))===svc(S,N)&&!R.search&&!/^#/.test(R.hash)?R.pathname:ROOT[svc(S,N)]||'/'),
 put=(how,st)=>{const u=seen();H[how]({...(st&&typeof st==='object'?st:{}),fdu:[S,N]},'',u)};
start();
if(svc(S,N)==='info'){self.FDX=1;R.replace(path(S,N))}
else if(!/[#&](state|v|pw)=/.test(R.hash))put('replaceState');
/* an address as the planners write it: ?family#/play, #goals, about */
const parse=u=>{const a=new URL(u,'https://fundora.invalid/'+S+N);return a.origin==='https://fundora.invalid'||a.origin===R.origin?a:null};
const clean=u=>{const a=parse(u);if(!a)return u;if(a.pathname!=='/')return a.pathname+a.search+a.hash;const p=path(a.search,a.hash);return p!=null&&!(svc(a.search,a.hash)==='home'&&a.hash)?p:'/'+a.search+a.hash};
const tell=()=>setTimeout(()=>{dispatchEvent(new PopStateEvent('popstate',{state:H.state}));dispatchEvent(new HashChangeEvent('hashchange'))},0);
const spot=()=>{const id=decodeURIComponent(N.slice(1));if(!id)return;document.getElementById(id)?.scrollIntoView()};
const setHash=(x,how='pushState')=>{const h=String(x).replace(/^[^#]*#?/,m=>'').replace(/^#/,''),n=h?'#'+h:'';if(n===N)return spot();N=n;put(how);spot();tell()};
const loc={get hash(){return N},set hash(x){setHash('#'+String(x).replace(/^#/,''))},get search(){return S},get pathname(){return '/'},get origin(){return R.origin},get protocol(){return R.protocol},get host(){return R.host},get hostname(){return R.hostname},get port(){return R.port},
  get href(){return R.origin+'/'+S+N},set href(u){loc.assign(u)},assign(u){u=String(u);u[0]==='#'?setHash(u):R.assign(clean(u))},replace(u){u=String(u);u[0]==='#'?setHash(u,'replaceState'):R.replace(clean(u))},reload(){R.reload()},toString(){return loc.href}};
const his={get state(){return H.state},get length(){return H.length},back(){H.back()},forward(){H.forward()},go(n){H.go(n)}};
for(const k of['pushState','replaceState'])his[k]=(st,t,u)=>{if(u!=null){const a=parse(u);if(!a)throw new Error('another website');S=/^\?home\b/.test(a.search)?'':a.search;N=a.hash}put(k,st)};
/* the browser's own back and forward, and an old address typed over an open page */
const onPop=e=>{if(!e.isTrusted||R.hash)return;const was=svc(S,N),st=e.state&&e.state.fdu;[S,N]=Array.isArray(st)?st:back(R.pathname);if(svc(S,N)!==was){e.stopImmediatePropagation();return R.reload()}setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')),0)};
const onHash=e=>{if(!e.isTrusted)return;e.stopImmediatePropagation();if(!R.hash)return;if(/[#&](state|v|pw)=/.test(R.hash))return R.reload();const h=R.hash,was=svc(S,N);N=h;H.replaceState(null,'',R.pathname);put('replaceState');svc(S,N)!==was?R.reload():(spot(),tell())};
const tidy=()=>{for(const a of document.querySelectorAll('a[href^="?"]'))a.setAttribute('href',clean(a.getAttribute('href')))};
/* links: after everything on the page had its turn */
const onClick=e=>{if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download')||a.target&&a.target!=='_self')return;const u=a.getAttribute('href');
  if(/^[a-z][a-z0-9+.-]*:|^\/\//i.test(u))return;e.preventDefault();u[0]==='#'?setHash(u):R.assign(clean(u))};
/* Personal Finance chooses its first page itself: its name goes into the address too */
const first=()=>{tidy();if(N||svc(S,N)!=='personal')return;const v=document.querySelector('.view.on');if(v&&Object.hasOwn(P,v.id.slice(2))){N='#'+v.id.slice(2);put('replaceState')}};
self.FDU={loc,his,clean,on(){addEventListener('popstate',onPop);addEventListener('hashchange',onHash);addEventListener('click',onClick);document.addEventListener('pointerover',tidy);document.addEventListener('DOMContentLoaded',()=>setTimeout(first,0))}};
}
FDU.on()})();
