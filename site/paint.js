/* Samsung Internet's forced dark mode repaints every SVG drawing in dull colours, whatever the page asks for. It leaves canvas alone.
   So in that browser only, each drawing is painted on a canvas inside itself, straight from the live SVG: same shapes, colours and movement.
   The SVG stays where it is, unseen, so taps, sizes and the planners' own code work as before. Anything this can't draw is left to the browser.
   The light theme would still be turned dark. So there the page is painted in opposite colours (light text on dark, which that browser hardly touches) and the finished
   picture is turned round once: opposite of opposite is the light theme itself, whether the forced dark mode is on or off. Pictures, canvases and emoji are turned twice. */
(()=>{
const N=navigator,ua=N.userAgent,br=N.userAgentData&&N.userAgentData.brands||[];
if(!(/SamsungBrowser/i.test(ua)||br.some(b=>/samsung/i.test(b.brand))))return;
/* the planners replace the whole page inside one window: then this starts over */
if(self.FDPAINT){if(self.FDPAINT.root===document.documentElement)return;self.FDPAINT.stop()}
const NS='http://www.w3.org/2000/svg',D=document,H=D.documentElement,ALL=new Map(),SKIP=new WeakSet(),
 light=()=>H.dataset.fnd==='light'||H.dataset.theme==='light',num=(v,d=0)=>{const n=parseFloat(v);return isNaN(n)?d:n},
 BAD='image,foreignObject:not(.fdpf),use,mask,pattern,textPath,symbol,filter,video';
const css=D.createElement('style');css.textContent='svg.fdp>*:not(.fdpf){filter:opacity(0)!important}.fdpf,.fdpf canvas{pointer-events:none!important;animation:none!important;transition:none!important;transform:none!important;opacity:1!important;filter:none!important;overflow:visible!important}.fdpf canvas{display:block!important;position:static!important;margin:0!important;padding:0!important;border:0!important;max-width:none!important;max-height:none!important;background:none!important}';
(D.head||H).append(css);
/* ---- the light theme: opposite colours, turned round at the end ---- */
let INV=false;const FR=(()=>{try{return self.frameElement}catch(e){return null}})(),
 NAMES={white:'#000',black:'#fff',red:'#0ff'},two=n=>Math.round(255-n).toString(16).padStart(2,'0'),memo=new Map(),
 QUICK=/#[\da-f]{3}|rgb|\b(?:white|black|red)\b|light|dark|data:image\/svg|multiply|screen|(?:^|[;\s])color:/i;
const hexed=h=>{if(h.length<5){const v=[...h].map(x=>(15-parseInt(x,16)).toString(16));if(h.length===4)v[3]=h[3];return v.join('')}let o='';for(let i=0;i<6;i+=2)o+=two(parseInt(h.slice(i,i+2),16));return o+h.slice(6)};
const colours=v=>v.replace(/#([\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi,(m,h)=>'#'+hexed(h)).replace(/\brgba?\(\s*([\d.]+)([\s,]+)([\d.]+)([\s,]+)([\d.]+)/gi,(m,r,a,g,b,l)=>m.slice(0,m.indexOf('(')+1)+(255-r)+a+(255-g)+b+(255-l)).replace(/(?<![-\w#.%])(white|black|red)(?![-\w(])/gi,(m,n)=>NAMES[n.toLowerCase()]);
const svgUrl=u=>/^url\(["']?data:image\/svg\+xml[;,]/i.test(u)&&!/base64/i.test(u.slice(0,60))?u.replace(/(^|[^(])(%23|#)([\da-f]{8}|[\da-f]{6}|[\da-f]{3})(?![\w-])/gi,(m,p,k,h)=>p+k+hexed(h)).replace(/((?:fill|stroke)=(?:%22|\\?["']))(white|black)/gi,(m,p,n)=>p+(n.toLowerCase()==='white'?'%23000':'%23fff')):u;
const turn=v=>{if(!QUICK.test(v))return v;let r=memo.get(v);if(r===undefined){r=v.split(/(url\((?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^)]*)\))/).map((p,i)=>i%2?svgUrl(p):colours(p)).join('');if(memo.size>4000)memo.clear();memo.set(v,r)}return r};
/* text: that browser dims every text colour between dark and nearly white (seen: 0.68 became 0.52) and leaves nearly white alone. So medium text is lifted to nearly white:
   turned round, it is a little stronger than designed, and never pale */
const LIFT='clamp(0,(l - .6)*9999,1)*clamp(0,(.91 - l)*9999,1)',CAN=CSS.supports('color','oklab(from red calc(l + .1) a b / alpha)'),
 lift=v=>!CAN||/^\s*(inherit|initial|unset|revert|revert-layer|transparent|currentcolor)\s*$/i.test(v)||/from /.test(v)?v:`oklab(from ${v} calc(l + ${LIFT}*(.91 - l)) calc(a*(1 - .6*${LIFT})) calc(b*(1 - .6*${LIFT})) / alpha)`;
/* style sheets: every rule keeps its place, only its colours change */
const RULES=new Map(),DONE=new WeakSet(),VAL=CSSStyleDeclaration.prototype.getPropertyValue;
const rules=L=>{for(const r of L){if(r.style&&!(r instanceof CSSFontFaceRule)&&!RULES.has(r)){const o=r.style.cssText;let n=turn(o).replace(/(color-scheme:\s*)(only light|light only|light)/g,'$1dark').replace(/((?:blend-mode|--gb):\s*)(multiply|screen)/g,(m,p,b)=>p+(b==='multiply'?'screen':'multiply'));n=n.replace(/((?:^|;)\s*color:\s*)([^;]+?)(\s*!important)?(?=;|$)/g,(m,p,v,i)=>p+lift(v)+(i||''));if(n!==o){RULES.set(r,o);r.style.cssText=n}}if(r.cssRules&&r.cssRules.length)rules(r.cssRules)}};
const sheets=()=>{for(const s of[...D.styleSheets,...D.adoptedStyleSheets]){if(DONE.has(s)||s.ownerNode===css||s.ownerNode===flip)continue;let l;try{l=s.cssRules}catch(e){continue}if(!l.length)continue;DONE.add(s);rules(l)}};
/* colours written on the elements themselves */
const OWN=new Map(),AT=['fill','stroke','stop-color','flood-color','color','bgcolor'];
const own=e=>{if(!e.attributes||!e.attributes.length)return;let r=OWN.get(e);const put=(k,v,n,set,get)=>{if(!r)OWN.set(e,r={});set(n);r[k]={o:v,w:get()}};
 for(const a of AT){const v=e.getAttribute(a);if(!v||r&&r[a]&&r[a].w===v)continue;const n=turn(v);if(n!==v)put(a,v,n,x=>e.setAttribute(a,x),()=>e.getAttribute(a))}
 const s=e.style;if(!s||!s.length||!QUICK.test(s.cssText))return;/* a shorthand only counts when it holds a var(): then its parts are empty */
 const P=[...s];for(const[p,q]of[['background','background-color'],['border','border-top-color'],['border-color','border-top-color'],['outline','outline-color']])if(s.length&&P.includes(q)&&!VAL.call(s,q)&&VAL.call(s,p)&&!(p==='border-color'&&P.includes('border')))P.push(p)
 for(const p of P){const v=VAL.call(s,p),k='s:'+p;if(!v||r&&r[k]&&r[k].w===v)continue;let n=turn(v);if(p==='color')n=lift(n);if(n!==v)put(k,v,n,x=>s.setProperty(p,x,s.getPropertyPriority(p)),()=>VAL.call(s,p))}};
/* emoji have colours of their own: each is turned once more */
const EM=/(?:\p{RI}\p{RI}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\p{EMod}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{EMod}?)*)+/gu;
const emoji=t=>{const p=t.parentElement,s=t.data;if(!p||!s||s.length>4000||!EM.test(s)){EM.lastIndex=0;return}EM.lastIndex=0;if(p.closest('svg,option,select,textarea,script,style,title,.fdem,[contenteditable]'))return;
 const f=D.createDocumentFragment();let i=0;for(const m of s.matchAll(EM)){if(m.index>i)f.append(s.slice(i,m.index));const b=D.createElement('span');b.className='fdem';b.append(m[0]);f.append(b);i=m.index+m[0].length}if(i<s.length)f.append(s.slice(i));
 if(f.childNodes.length>1&&/flex|grid/.test(getComputedStyle(p).display)){const w=D.createElement('span');w.className='fdem-w';w.append(f);t.replaceWith(w)}else t.replaceWith(f)};
const texts=n=>{if(n.nodeType===3)return emoji(n);if(n.nodeType!==1)return;const w=D.createTreeWalker(n,4),l=[];while(w.nextNode())if(/[\u200D\uFE0F\u2300-\u2BFF]|[\uD83C-\uD83E]/.test(w.currentNode.data))l.push(w.currentNode);l.forEach(emoji)};
const fresh=n=>{if(n.nodeType===1){if(n.closest('.fdpf'))return;if(n.localName==='style'||n.localName==='link'||n.querySelector('style'))sheets();own(n);for(const e of n.querySelectorAll('*'))own(e)}if(D.body&&D.body.contains(n))texts(n)};
const flip=D.createElement('style'),ROOT=!FR;flip.textContent=(ROOT?'html,dialog:modal,[popover]:popover-open,dialog::backdrop{filter:invert(1)}':'')+':where(dialog)::backdrop{background:rgba(255,255,255,.1)}html{fill:#fff}img,video,iframe,canvas:not(.fdpf canvas),.fdem{filter:invert(1)!important}.fdpf canvas{filter:none!important}';
const still=()=>{const s=D.createElement('style');s.textContent='*,*::before,*::after{transition:none!important}';(D.head||H).append(s);setTimeout(()=>s.remove(),120)};
CSSStyleDeclaration.prototype.getPropertyValue=function(k){const v=VAL.call(this,k);return INV&&typeof k==='string'&&k.startsWith('--')?turn(v):v};/* the planners' own canvases ask for their colours by name */
const theme=()=>{const L=light()&&!!D.body&&(!!FR||self===top);if(L===INV)return;still();INV=L;
 if(L){(D.head||H).append(flip);sheets();fresh(H);texts(D.body);if(FR)FR.style.filter='invert(1)'}
 else{flip.remove();if(FR)FR.style.filter='';for(const[r,o]of RULES)r.style.cssText=o;RULES.clear();for(const s of[...D.styleSheets,...D.adoptedStyleSheets])DONE.delete(s);
  for(const[e,r]of OWN)for(const k in r){if(k[1]===':'){if(VAL.call(e.style,k.slice(2))===r[k].w)e.style.setProperty(k.slice(2),r[k].o,e.style.getPropertyPriority(k.slice(2)))}else if(e.getAttribute(k)===r[k].w)e.setAttribute(k,r[k].o)}OWN.clear();
  for(const w of D.querySelectorAll('.fdem,.fdem-w')){const p=w.parentNode;w.replaceWith(...w.childNodes);p.normalize()}}
 all()};
const rel=(b,e)=>{const m=e.getScreenCTM();return m?b.multiply(m):null},set=(c,k,m)=>c.setTransform(k.multiply(m));
/* the outline of one shape, in its own units */
const shape=(e,cs)=>{const p=new Path2D(),t=e.localName;
 if(t==='path'){const d=/^path\(/.test(cs.d||'')?cs.d.replace(/^path\((?:evenodd,\s*)?["']?|["']?\)$/g,''):e.getAttribute('d');return d?new Path2D(d):null}
 if(t==='rect'){const b=e.getBBox();if(!b.width||!b.height)return null;let rx=/%/.test(cs.rx)?num(cs.rx)*b.width/100:num(cs.rx,-1),ry=/%/.test(cs.ry)?num(cs.ry)*b.height/100:num(cs.ry,-1);if(rx<0)rx=ry;if(ry<0)ry=rx;
  rx=Math.max(0,Math.min(rx,b.width/2));ry=Math.max(0,Math.min(ry,b.height/2));rx&&ry?p.roundRect(b.x,b.y,b.width,b.height,{x:rx,y:ry}):p.rect(b.x,b.y,b.width,b.height);return p}
 if(t==='circle'||t==='ellipse'){const b=e.getBBox();if(!b.width||!b.height)return null;p.ellipse(b.x+b.width/2,b.y+b.height/2,b.width/2,b.height/2,0,0,7);p.closePath();return p}
 if(t==='line'){p.moveTo(e.x1.baseVal.value,e.y1.baseVal.value);p.lineTo(e.x2.baseVal.value,e.y2.baseVal.value);return p}
 if(t==='polyline'||t==='polygon'){const l=e.points;for(let i=0;i<l.numberOfItems;i++){const q=l.getItem(i);i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y)}if(t==='polygon')p.closePath();return p}
 return null};
const byId=(e,u)=>{const m=/url\(["']?[^"'#)]*#([^"')]+)/.exec(u);return m&&e.ownerDocument.getElementById(m[1])};
const len=(a,w)=>{const v=a.baseVal;return v.unitType===2?v.valueInSpecifiedUnits/100*w:v.value};
/* a colour, or a gradient with the matrix it lives in */
const ink=(c,e,v,al)=>{if(!v||v==='none')return null;if(!/^url/.test(v))return{s:v,a:al};
 let g=byId(e,v);if(!g||!/Gradient$/.test(g.localName))return null;let st=g;for(let i=0;i<4&&st&&!st.querySelector('stop');i++)st=D.getElementById((st.getAttribute('href')||st.getAttribute('xlink:href')||'').slice(1));if(!st)return null;
 const ob=g.gradientUnits.baseVal!==1,W=ob?1:num(e.ownerSVGElement?.viewBox.baseVal?.width,1),HH=ob?1:num(e.ownerSVGElement?.viewBox.baseVal?.height,1),u=(a,w)=>ob&&a.baseVal.unitType!==2?a.baseVal.valueInSpecifiedUnits:len(a,w);
 const G=g.localName==='linearGradient'?c.createLinearGradient(u(g.x1,W),u(g.y1,HH),u(g.x2,W),u(g.y2,HH)):c.createRadialGradient(u(g.fx,W),u(g.fy,HH),0,u(g.cx,W),u(g.cy,HH),u(g.r,W));
 let o0=0;for(const s of st.querySelectorAll('stop')){const q=getComputedStyle(s),o=Math.max(o0,Math.min(1,s.offset.baseVal)),a=num(q.stopOpacity,1);o0=o;G.addColorStop(o,a<1?`color-mix(in srgb,${q.stopColor} ${a*100}%,transparent)`:q.stopColor)}
 const m=new DOMMatrix();if(ob){const b=e.getBBox();if(!b.width||!b.height)return null;m.multiplySelf(new DOMMatrix([b.width,0,0,b.height,b.x,b.y]))}
 const T=g.gradientTransform.baseVal.consolidate();if(T)m.multiplySelf(DOMMatrix.fromMatrix(T.matrix));return{s:G,a:al,m}};
const under=(p,m)=>{const q=new Path2D();q.addPath(p,m);return q};
const wrap=(c,k,m,a,f)=>{c.save();set(c,k,m);c.globalAlpha=a;f();c.restore()};
const fill=(c,k,m,p,i,al,rule)=>wrap(c,k,m,al*i.a,()=>{c.fillStyle=i.s;if(i.m){c.transform(i.m.a,i.m.b,i.m.c,i.m.d,i.m.e,i.m.f);p=under(p,i.m.inverse())}c.fill(p,rule)});
const line=(c,k,m,p,i,al,e,cs)=>wrap(c,k,m,al*i.a,()=>{let w=num(cs.strokeWidth,1),q=1;if(!w)return;
 if(i.m){const g=i.s;if(i.m.isIdentity)c.strokeStyle=g;else{const t=D.createElement('canvas').getContext('2d');c.strokeStyle=g;/* patterns can carry a matrix, gradients can't: outline in gradient units when it is even */if(Math.abs(i.m.a-i.m.d)<1e-3&&!i.m.b&&!i.m.c){c.transform(i.m.a,0,0,i.m.d,i.m.e,i.m.f);p=under(p,i.m.inverse());q=1/i.m.a}else c.strokeStyle=getComputedStyle(byId(e,cs.stroke).querySelector('stop')||e).stopColor||'#888'}}else c.strokeStyle=i.s;
 if(cs.vectorEffect==='non-scaling-stroke'){const M=k.multiply(m);p=under(p,M);c.setTransform(1,0,0,1,0,0);q=c.canvas.fdr||1}
 c.lineWidth=w*q;c.lineCap=cs.strokeLinecap;c.lineJoin=cs.strokeLinejoin;c.miterLimit=num(cs.strokeMiterlimit,4);
 if(cs.strokeDasharray!=='none'){const pl=e.pathLength&&e.pathLength.baseVal>0?e.getTotalLength()/e.pathLength.baseVal:1,z=q*pl;c.setLineDash(cs.strokeDasharray.split(/[\s,]+/).map(x=>num(x)*z));c.lineDashOffset=num(cs.strokeDashoffset)*z}
 c.stroke(p)});
const words=(c,k,m,t,al)=>{let at=0;const n=t.getNumberOfChars();if(!n)return;let sp=true;
 const go=(e,al)=>{const cs=getComputedStyle(e);for(const x of e.childNodes){if(x.nodeType===1){const q=getComputedStyle(x);if(q.display!=='none')go(x,al*num(q.opacity,1));continue}if(x.nodeType!==3)continue;
  let s=x.data.replace(/\s+/g,' ');if(sp)s=s.replace(/^ /,'');if(!s)continue;sp=/ $/.test(s);if(at>=n)return;s=s.slice(0,n-at);if(cs.visibility!=='visible'){at+=s.length;continue}
  const o=t.getStartPositionOfChar(at);at+=s.length;const T=cs.textTransform;s=T==='uppercase'?s.toUpperCase():T==='lowercase'?s.toLowerCase():s;
  c.save();set(c,k,m);c.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;c.textAlign='left';c.textBaseline='alphabetic';if('letterSpacing'in c)c.letterSpacing=cs.letterSpacing==='normal'?'0px':cs.letterSpacing;
  const S=()=>{if(cs.stroke!=='none'&&!/^url/.test(cs.stroke)&&num(cs.strokeWidth)){c.globalAlpha=al*num(cs.strokeOpacity,1);c.strokeStyle=cs.stroke;c.lineWidth=num(cs.strokeWidth);c.lineJoin=cs.strokeLinejoin;c.strokeText(s,o.x,o.y)}},
   F=()=>{const i=ink(c,t,cs.fill,num(cs.fillOpacity,1));if(i&&!i.m){c.globalAlpha=al*i.a;c.fillStyle=i.s;if(INV&&EM.test(s))c.filter='invert(1)';EM.lastIndex=0;c.fillText(s,o.x,o.y);c.filter='none'}};
  /^stroke/.test(cs.paintOrder)?(S(),F()):(F(),S());c.restore()}};go(t,al)};
const clip=(c,k,B,e,m,v)=>{const q=new Path2D();
 if(/^inset/.test(v)){const b=e.getBBox(),a=v.slice(6,-1).split(' round')[0].trim().split(/\s+/),g=(s,w)=>/%/.test(s)?num(s)*w/100:num(s),t=g(a[0],b.height),r=g(a[1]??a[0],b.width),d=g(a[2]??a[0],b.height),l=g(a[3]??a[1]??a[0],b.width);q.rect(b.x+l,b.y+t,Math.max(0,b.width-l-r),Math.max(0,b.height-t-d))}
 else{const x=byId(e,v);if(!x)return;const ob=x.clipPathUnits.baseVal===2,b=ob&&e.getBBox();for(const h of x.children){const cs=getComputedStyle(h),p=shape(h,cs);if(!p)continue;const T=h.transform?.baseVal.consolidate(),M=ob?new DOMMatrix([b.width,0,0,b.height,b.x,b.y]):new DOMMatrix();if(T)M.multiplySelf(DOMMatrix.fromMatrix(T.matrix));q.addPath(p,M)}}
 set(c,k,m);c.clip(q)};
const walk=(c,k,B,e,al,top)=>{const t=e.localName;if(e.nodeType!==1||/^(defs|clipPath|style|title|desc|metadata|script|linearGradient|radialGradient|animate|animateTransform|animateMotion|set|stop|foreignObject)$/.test(t))return;
 const cs=getComputedStyle(e);if(cs.display==='none')return;let o=num(cs.opacity,1);if(o<=.003)return;
 const m=rel(B,e);if(!m)return;const fl=!top&&cs.filter!=='none'&&!/url/.test(cs.filter)?cs.filter:'',cp=cs.clipPath,g=t==='g'||t==='a'||t==='svg'||t==='switch';
 let C=c,L=null;if(g&&e.childElementCount>1&&o<.997||fl){L=D.createElement('canvas');L.width=c.canvas.width;L.height=c.canvas.height;L.fdr=c.canvas.fdr;C=L.getContext('2d')}
 C.save();if(cp&&cp!=='none')clip(C,k,B,e,m,cp);const A=L?1:al*o;
 if(t==='svg'&&cs.overflow!=='visible'){const q=new Path2D(),v=e.viewBox.baseVal;if(v&&v.width&&/none/.test(e.getAttribute('preserveAspectRatio')||'')){q.rect(v.x,v.y,v.width,v.height);set(C,k,m);C.clip(q)}}
 if(g)for(const x of e.children)walk(C,k,B,x,A);
 else if(cs.visibility==='visible'){if(t==='text')words(C,k,m,e,A);else{const p=shape(e,cs);if(p){const f=t==='line'?null:ink(C,e,cs.fill,num(cs.fillOpacity,1)),s=ink(C,e,cs.stroke,num(cs.strokeOpacity,1)),F=()=>f&&fill(C,k,m,p,f,A,cs.fillRule),S=()=>s&&line(C,k,m,p,s,A,e,cs);/^stroke/.test(cs.paintOrder)?(S(),F()):(F(),S())}}}
 C.restore();if(L){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=al*o;if(fl)c.filter=fl;c.drawImage(L,0,0);c.restore()}};
const drop=s=>{const r=ALL.get(s);if(r){r.f.remove();IO.unobserve(s);ALL.delete(s)}s.classList.remove('fdp')};
const paint=s=>{const r=ALL.get(s);if(!r||!s.isConnected)return;r.dirty=false;const b=s.getBoundingClientRect(),M=s.getScreenCTM();if(!b.width||!b.height||!M||!(M.a*M.d-M.b*M.c))return;
 const t0=performance.now(),cs=getComputedStyle(s),B=M.inverse(),vis=cs.overflow==='visible',ux=s.clientWidth||b.width,sc=Math.sqrt(Math.abs(M.a*M.d-M.b*M.c)),vb=s.viewBox.baseVal;
 /* the part to draw, in the drawing's own units: its frame, and a margin where it may stick out */
 const q=[[b.left,b.top],[b.right,b.top],[b.left,b.bottom],[b.right,b.bottom]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(B));let x=Math.min(...q.map(p=>p.x)),y=Math.min(...q.map(p=>p.y)),w=Math.max(...q.map(p=>p.x))-x,h=Math.max(...q.map(p=>p.y))-y;
 if(vis){const n=r.box||(r.box=(()=>{let X=x,Y=y,R=x+w,T=y+h;for(const e of s.children){if(e===r.f||!e.getBBox||/^(defs|style|title|desc)$/.test(e.localName))continue;try{const g=e.getBBox(),m=rel(B,e);if(!m||!g.width&&!g.height)continue;for(const[u,v]of[[g.x,g.y],[g.x+g.width,g.y],[g.x,g.y+g.height],[g.x+g.width,g.y+g.height]]){const z=new DOMPoint(u,v).matrixTransform(m);X=Math.min(X,z.x);Y=Math.min(Y,z.y);R=Math.max(R,z.x);T=Math.max(T,z.y)}}catch(_){}}
   const cap=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),mx=Math.min(w*.12,40/sc),my=Math.min(h*.12,40/sc);return[cap(X-x,-w,0)-mx,cap(Y-y,-h,0)-my,cap(R-x-w,0,w)+mx,cap(T-y-h,0,h)+my]})());x+=n[0];y+=n[1];w+=n[2]-n[0];h+=n[3]-n[1]}
 let d=Math.min(devicePixelRatio||1,3)*sc;d=Math.min(d,Math.sqrt(3.2e6/(w*h)));const W=Math.max(1,Math.round(w*d)),HH=Math.max(1,Math.round(h*d)),c=r.c,F=r.f;
 if(c.width!==W||c.height!==HH){c.width=W;c.height=HH}else r.x.clearRect(0,0,W,HH);c.fdr=d/sc;
 const key=[x,y,w,h].map(v=>v.toFixed(2)).join();if(r.key!==key){r.key=key;for(const[a,v]of[['x',x],['y',y],['width',w],['height',h]])F.setAttribute(a,v);c.style.cssText=`width:${w}px!important;height:${h}px!important`}
 const k=new DOMMatrix([W/w,0,0,HH/h,-x*W/w,-y*HH/h]);
 try{for(const e of s.children)if(e!==F)walk(r.x,k,B,e,1,true)}catch(e){SKIP.add(s);drop(s);return}
 s.classList.add('fdp');r.cost=performance.now()-t0;r.at=performance.now()};
/* which ones move: while an animation runs, the drawing is painted again, less often on a slow phone */
let raf=0,hot=0;const live=r=>{const n=performance.now();if(n-(r.la||0)>400){r.la=n;r.mv=r.s.getAnimations({subtree:true}).some(a=>a.playState==='running'&&!r.f.contains(a.effect?.target))}return r.mv};
const tick=()=>{raf=0;if(D.hidden)return;let more=false;const n=performance.now();let left=14;
 for(const r of[...ALL.values()].sort((a,b)=>(a.at||0)-(b.at||0))){if(!r.on)continue;const mv=live(r)||n<hot;if(mv)more=true;if((r.dirty||mv&&n-(r.at||0)>Math.max(30,(r.cost||0)*7))){if(left<=0){r.dirty=true;more=true;continue}paint(r.s);left-=r.cost||1}}
 if(more)wake()},wake=()=>{raf||(raf=requestAnimationFrame(tick))},all=(ms=0)=>{for(const r of ALL.values()){r.dirty=true;r.la=0;r.box=null}if(ms)hot=Math.max(hot,performance.now()+ms);wake()};
const IO=new IntersectionObserver(L=>{for(const x of L){const r=ALL.get(x.target);if(!r)continue;r.on=x.isIntersecting;if(r.on){r.dirty=true;r.la=0}else if(r.c.width>1){r.c.width=r.c.height=1}}wake()},{rootMargin:'250px 120px'});
const take=s=>{if(ALL.has(s)||SKIP.has(s)||s.parentNode?.closest?.('svg'))return;
 for(const f of s.querySelectorAll('.fdpf'))f.remove();s.classList.remove('fdp');/* a copy of a painted one starts anew */
 if(!s.childElementCount)return;if(s.querySelector(BAD)&&!okDefs(s)){SKIP.add(s);return}
 const f=D.createElementNS(NS,'foreignObject'),c=D.createElement('canvas');f.setAttribute('class','fdpf');f.setAttribute('aria-hidden','true');c.width=c.height=1;f.append(c);const r={s,f,c,x:c.getContext('2d'),dirty:true,on:false};ALL.set(s,r);s.append(f);IO.observe(s)};
/* a mask or pattern that nothing uses does no harm */
const okDefs=s=>![...s.querySelectorAll(BAD)].some(e=>!/^(symbol|mask|pattern|filter)$/.test(e.localName)||s.querySelector(`[mask*="#${CSS.escape(e.id)}"],[fill*="#${CSS.escape(e.id)}"],[filter*="#${CSS.escape(e.id)}"],[style*="#${CSS.escape(e.id)}"]`));
const scan=()=>{theme();if(INV){sheets();for(const e of OWN.keys())if(!e.isConnected)OWN.delete(e)}for(const s of[...ALL.keys()])if(!s.isConnected)drop(s);else if(!ALL.get(s).f.isConnected)drop(s);for(const s of D.querySelectorAll('svg'))take(s)};
let due=0;const soon=()=>{due||(due=requestAnimationFrame(()=>{due=0;scan()}))};
const seen=L=>{let sc=false;for(const m of L){const t=m.target;if(t.nodeType===1&&t.closest('.fdpf'))continue;if(t===H&&m.type==='attributes')theme();if(INV){if(m.type==='attributes')own(t);else if(m.type==='characterData')emoji(t);else for(const n of m.addedNodes)if(n.isConnected)fresh(n)}const s=(t.nodeType===1?t:t.parentElement)?.closest?.('svg');
 if(m.type==='childList'){if([...m.addedNodes,...m.removedNodes].every(n=>n.classList?.contains('fdpf')&&m.addedNodes.length))continue;sc=true;if(s)SKIP.delete(s)}
 let o=s;while(o?.parentNode?.closest?.('svg'))o=o.parentNode.closest('svg');const r=o&&ALL.get(o);
 if(r){if(m.type==='attributes'&&t===o&&m.attributeName==='class'&&(m.oldValue||'').replace(/\bfdp\b/,'').trim()===(o.getAttribute('class')||'').replace(/\bfdp\b/,'').trim()){if(!o.classList.contains('fdp'))o.classList.add('fdp');continue}r.dirty=true;r.la=0;wake()}
 else if(m.type==='attributes'){if(t===H)sc=true;if(m.attributeName!=='style')for(const q of ALL.values())if(q.on&&t.contains(q.s)){q.dirty=true;q.la=0;wake()}else;else if(t.childElementCount<40)for(const q of t.querySelectorAll?.('svg')||[]){const z=ALL.get(q);if(z&&z.on){z.dirty=true;wake()}}}}
 if(sc)soon()};
const MO=new MutationObserver(seen);MO.observe(H,{subtree:true,childList:true,attributes:true,attributeOldValue:true,characterData:true});
for(const e of['animationstart','transitionrun'])D.addEventListener(e,x=>{const s=x.target.closest?.('svg');for(const r of ALL.values())if(r.on&&(r.s===s||r.s.contains(x.target)||x.target.contains?.(r.s))){r.la=0;r.dirty=true}wake()},true);
for(const e of['animationend','transitionend'])D.addEventListener(e,x=>{for(const r of ALL.values())if(r.on&&(r.s.contains(x.target)||x.target.contains?.(r.s)))r.dirty=true;wake()},true);
for(const e of['pointerdown','pointerup'])D.addEventListener(e,()=>{for(const r of ALL.values())if(r.on){r.dirty=true;r.la=0}wake()},{capture:true,passive:true});
addEventListener('resize',()=>all());D.addEventListener('visibilitychange',()=>all());D.fonts?.ready.then(()=>all());
self.FDPAINT={root:H,mo:MO,get inv(){return INV},stop(){INV=false;CSSStyleDeclaration.prototype.getPropertyValue=VAL;MO.disconnect();IO.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(due);raf=due=1;ALL.clear()},all:ALL,paint,skip:()=>[...D.querySelectorAll('svg')].filter(s=>SKIP.has(s))};
if(D.body&&D.readyState!=='loading')scan();else soon();D.addEventListener('DOMContentLoaded',scan);addEventListener('load',soon)
})();
