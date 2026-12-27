/* Shared motion for every page. Loaded in the head; no dependencies. */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)'),root=document.documentElement,IN='cubic-bezier(.22,1,.36,1)';
function lim(x,a,b){return x<a?a:x>b?b:x}
function $(s,r){return [].slice.call((r||document).querySelectorAll(s))}
/* the menu holds still while one page hands over to the next */
function nav(e){if(!e.viewTransition)return;var b=document.querySelector('.topbar');if(!b)return;b.style.viewTransitionName='mo-nav';e.viewTransition.finished.finally(function(){b.style.viewTransitionName=''})}
addEventListener('pageswap',nav);addEventListener('pagereveal',nav);
if(calm.matches||!window.IntersectionObserver||!Element.prototype.animate)return;
root.classList.add('mo');

/* 1. the wheel glides to a stop */
(function(){var on=0,from=0,to=0,t0=0,at=0,LEN=1400;
function free(e){for(var n=e.target;n&&n.nodeType===1&&n!==document.body&&n!==root;n=n.parentElement){if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&(e.deltaY<0?n.scrollTop>0:n.scrollTop+n.clientHeight<n.scrollHeight-1))return true}return false}
function tick(now){if(!on)return;if(Math.abs(scrollY-at)>3){on=0;return}
var k=lim((now-t0)/LEN,0,1);at=from+(to-from)*(k===1?1:1-Math.pow(2,-10*k));scrollTo({top:at,behavior:'instant'});if(k<1&&Math.abs(to-at)>.4)requestAnimationFrame(tick);else on=0}
addEventListener('wheel',function(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||calm.matches||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||free(e))return;
var max=root.scrollHeight-innerHeight,d=e.deltaY*(e.deltaMode===1?16.7:e.deltaMode===2?innerHeight:1)*1.2,base=on?to:scrollY,next=lim(base+d,0,max);if(!on&&Math.abs(next-scrollY)<.5)return;
e.preventDefault();from=on?at:scrollY;at=from;to=next;t0=performance.now();if(!on){on=1;requestAnimationFrame(tick)}},{passive:false})})();

function start(){
/* 2. headings rise line by line out of a mask, then go back to plain text */
function lines(h,wait){var text=h.textContent,row=-1,y=null,n=0,last;h.textContent='';
text.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){h.appendChild(document.createTextNode(w));return}var a=document.createElement('mo-l'),b=document.createElement('mo-i');b.textContent=w;a.appendChild(b);h.appendChild(a)});
var A=$('mo-l',h),T=A.map(function(a){return a.offsetTop});h.classList.remove('mo-w');h.style.opacity=1;
A.forEach(function(a,i){if(y===null||Math.abs(T[i]-y)>4){row++;n=0;y=T[i]}last=a.firstChild.animate([{transform:'translateY(118%)'},{transform:'none'}],{duration:1000,delay:(wait||0)+row*80+n++*24,easing:IN,fill:'backwards'})});
if(last)last.finished.then(function(){h.textContent=text},function(){h.textContent=text})}
function rise(e,wait){e.classList.remove('mo-w');e.style.opacity==='0'&&(e.style.opacity='');
e.animate([{opacity:0},{opacity:1}],{duration:600,delay:wait||0,easing:'ease-out',fill:'backwards'});e.animate([{translate:'0 40px'},{translate:'0 0'}],{duration:1000,delay:wait||0,easing:IN,fill:'backwards'})}

/* first screen */
$('.hello .intro,.container.ho').forEach(function(b){[].slice.call(b.children).filter(function(e){return !e.classList.contains('ln')}).forEach(function(e,i){if(scrollY>40){e.style.opacity=1;return}if(!i&&!e.childElementCount)lines(e,120);else{e.style.opacity=1;rise(e,240+i*80)}})});

/* 3. everything further down arrives when it is 15% into the screen; neighbours follow 60ms apart */
var vh=innerHeight,SKIP='.ho,.hv,.hello,.room,.me,.way,.toc,.topbar,.ln,.foot,.hr,.yr,.tw,.pr,.dh,.dh+p,[data-r],.rs-i,.wait,script,style,[hidden]',units=[],big=[];
function solid(e,c){return c.backgroundColor!=='rgba(0, 0, 0, 0)'&&c.backgroundColor!=='transparent'||parseFloat(c.borderTopWidth)>0&&parseFloat(c.borderLeftWidth)>0||c.boxShadow!=='none'}
function text(e){return [].some.call(e.childNodes,function(n){return n.nodeType===3&&n.data.trim()})}
function walk(e,out){if(e.matches(SKIP))return;var r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||c.position==='fixed'||c.position==='absolute'||c.visibility==='hidden')return;
if(/^H[1-3]$/.test(e.tagName)&&!e.childElementCount&&parseFloat(c.fontSize)>=22){out.push({e:e,h:1,t:r.top,w:r.width,b:r.height});return}
var K=[].slice.call(e.children),leaf=!K.length||text(e)||solid(e,c)||/^(P|A|IMG|SVG|svg|TABLE|BUTTON|IFRAME|FIGURE|PICTURE|DT|DD)$/.test(e.tagName);
if(leaf&&!e.querySelector(SKIP)){out.push({e:e,t:r.top,w:r.width,b:r.height,solid:1});return}
if(leaf&&K.length&&solid(e,c)){out.push({e:e,t:r.top,w:r.width,b:r.height,solid:1});return}
/* a short text group with no heading in it moves as one */
if(r.height<vh*.35&&!/grid|flex/.test(c.display)&&!e.querySelector('h1,h2,h3,img,'+SKIP)){out.push({e:e,t:r.top,w:r.width,b:r.height});return}
var mine=[];K.forEach(function(k){walk(k,mine)});[].push.apply(out,mine)}
$('main section,section.wrap,section.container').filter(function(s,i,a){return a.indexOf(s)===i&&!s.matches(SKIP)}).forEach(function(s){var u=[];[].forEach.call(s.children,function(k){walk(k,u)});
var row=null;u.forEach(function(x){if(row&&!x.h&&!row[0].h&&Math.abs(row[0].t-x.t)<10&&row[0].e!==x.e)row.push(x);else{row=[x];units.push(row)}
if(s.classList.contains('wrap')&&x.solid&&x.w>s.clientWidth*.55&&x.b>vh*.35&&x.b<vh*1.6&&!x.e.matches('iframe')&&!x.e.querySelector('iframe'))big.push(x.e)})});
var gone=scrollY>40;
var io=new IntersectionObserver(function(E){E.forEach(function(q){if(q.isIntersecting)show(q.target.moRow,q.boundingClientRect.bottom<0||gone&&q.boundingClientRect.top<innerHeight*.85)});gone=false},{rootMargin:'100000px 100% -15% 100%'});
function show(row,quiet){if(row.done)return;row.done=1;io.unobserve(row[0].e);row.forEach(function(x,i){if(quiet)x.e.classList.remove('mo-w');else if(x.h)lines(x.e);else rise(x.e,Math.min(i,8)*60)})}
units.forEach(function(row){row.forEach(function(x){x.e.classList.add('mo-w')});row[0].e.moRow=row;io.observe(row[0].e)});

/* 4. scenes: grow from 90% to full as they arrive, hold, then step back to 90% and fade as the next one comes */
var S=[];function scene(host,el,o){host=document.querySelector(host);el=el?host&&host.querySelector(el):host;if(host&&el)S.push({h:host,e:el,o:o,v:''})}
scene('.room','.pick',{come:1,go:1});scene('.me','.hold',{come:1,go:1});scene('.hello .intro',null,{lift:1});scene('.container.ho',null,{lift:1});scene('.hv',null,{lift:1});scene('.wrap.ho',null,{lift:1});
var raf=0;function set(x,s,o){var v=s.toFixed(4)+' '+o.toFixed(3);if(v===x.v)return;x.v=v;x.e.style.scale=s>.9999?'':s.toFixed(4);x.e.style.opacity=o>.999?(x.o.lift&&x.h!==x.e?'':''):o.toFixed(3)}
function draw(){raf=0;var V=innerHeight,end=root.scrollHeight-V-scrollY<4;
S.forEach(function(x){var r=x.h.getBoundingClientRect(),H=x.h.offsetHeight,top=r.top+(r.height-H)/2,s=1,o=1,q;if(top>V*1.2||top+H<-V*.4)return;
if(x.o.lift){var y=scrollY+top;q=lim((scrollY-Math.max(0,y-V*.17))/Math.max(V*.3,Math.min(H,V)*.8),0,1);s=1-.06*q;o=1-lim(q*1.25-.2,0,1)}
else{if(x.e.offsetHeight>V*1.15){set(x,1,1);return}q=lim(1-top/V,0,1);s=.9+.1*q;o=lim((q-.12)/.55,0,1);q=lim((V-top-H)/(V*.7),0,1);if(q>0){s=1-.1*q;o=1-lim(q*1.15-.1,0,1)}}
set(x,s,o)});
big.forEach(function(e){var r=e.getBoundingClientRect(),H=e.offsetHeight,top=r.top+(r.height-H)/2;if(top>V*1.1||top<-H)return;var q=lim((V-top)/(V*.6),0,1),v=q>=1?'':(.92+.08*q).toFixed(4);if(e.style.scale!==v)e.style.scale=v});
if(end)units.forEach(function(row){if(!row.done&&row[0].e.getBoundingClientRect().top<V)show(row)})}
function ask(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);draw();
calm.addEventListener('change',function(){if(!calm.matches)return;units.forEach(function(r){show(r,1)});removeEventListener('scroll',ask);S.forEach(function(x){set(x,1,1)});big.forEach(function(e){e.style.scale=''})})}
function go(){try{start()}catch(e){root.classList.remove('mo');$('.mo-w').forEach(function(x){x.classList.remove('mo-w')});if(window.console)console.error(e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
