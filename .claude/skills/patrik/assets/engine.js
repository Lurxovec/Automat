// Společný základ: pomocníci, postavy, Patrik (jane), policejní řada, titulky, frame(). Scény jsou v scenes.js.
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>C((t-a)/d),ez=x=>1-Math.pow(1-x,3),L=(a,b,k)=>a+(b-a)*k;
const back=x=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
const R=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
const mix=(a,b,k)=>{const h=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),x=h(a),y=h(b);return`rgb(${x.map((v,i)=>Math.round(L(v,y[i],k)))})`};
const W=1080,H=1920;let T;
const g=(tr,s,o='')=>`<g transform="${tr}" ${o}>${s}</g>`,rc=(x,y,w,h,f,r=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const ci=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`,el=(x,y,a,b,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const pa=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`,ln=(d,c,w,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const tx=(x,y,s,f,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" ${o}>${t}</text>`;
const pop=(x,y,k,s)=>k<=0?'':g(`translate(${x} ${y}) scale(${back(k)})`,s);
const word=(id,w)=>{const s=T.segs.find(s=>s.id==id);return(w?s.words.find(x=>x.w.startsWith(w)):s.words[0]).t};
function badge(x,y,k,t,bg,fg='#14161f',s=40){const w=t.length*s*.72+56;return pop(x,y,k,rc(-w/2,-s*.85,w,s*1.7,bg,s*.85)+tx(0,s*.36,s,fg,t))}
function bubble(x,y,k,lines,tail=0){const h=lines.length*56+56;return pop(x,y,k,rc(-370,-h+8,740,h,'#0004',36)+rc(-370,-h,740,h,'#fdfcf7',36)+pa(`M${tail-34} -4L${tail+10} 52L${tail+34} -4Z`,'#fdfcf7')+lines.map((l,i)=>tx(0,-h+74+i*56,43,'#1b1d2a',l)).join(''))}
function clock(x,y,r,h,k=1){const a=h/12*360,m=h*360;return pop(x,y,k,ci(0,0,r,'#f7f3e8')+ci(0,0,r-9,'#1c2033')+[...Array(12)].map((_,i)=>g(`rotate(${i*30})`,rc(-3,-r+18,6,i%3?10:18,'#f7f3e8',3))).join('')+g(`rotate(${a})`,rc(-6,-r*.5,12,r*.55,'#f7f3e8',6))+g(`rotate(${m})`,rc(-4,-r*.74,8,r*.8,'#ffcf33',4))+ci(0,0,9,'#ffcf33'))}
function watch(x,y,k,p){return pop(x,y,k,rc(-14,-112,28,30,'#e9e6dd',6)+ci(0,0,88,'#e9e6dd')+ci(0,0,74,'#1c2033')+(p>0?ln(`M0 -58A58 58 0 ${p>.5?1:0} 1 ${58*Math.sin(p*6.28)} ${-58*Math.cos(p*6.28)}`,'#ff4d5a',12):'')+g(`rotate(${p*360})`,rc(-4,-60,8,66,'#fff',4))+ci(0,0,9,'#fff'))}
const blink=(t,s)=>((t+s*1.37)%3.1)<.12;
// character: feet at 0,0; head center at -690
function arm(p,c,skin,w=50,sleeve=1){const[a,b,h]=p,q=[L(b[0],h[0],.72),L(b[1],h[1],.72)];return ln(`M${b}L${h}`,skin,w*.72)+ln(`M${a}L${b}L${sleeve==1?q:[L(b[0],h[0],.12),L(b[1],h[1],.12)]}`,c,w)+ci(h[0],h[1],w*.5,skin)}
function face(o,t){const bl=blink(t,o.seed||0)||o.shut,look=o.look||0,b=o.brow||0;let s='';
 for(const x of[-36,36])s+=bl?ln(`M${x-15} -688q15 10 30 0`,'#2a1d1a',6):el(x,-690,15,17,'#fff')+ci(x+look*6,-689,9,o.eye||'#2a1d1a')+ci(x+look*6+3,-693,3,'#fff');
 s+=ln(`M-54 ${-722+b*2}L-20 ${-724+b*9}`,o.bc,9)+ln(`M54 ${-722+(o.brow2??b)*2}L20 ${-724+(o.brow2??b)*9}`,o.bc,9);
 s+=ln('M2 -680q9 20 -4 24','#0003',6);
 const m=o.mouth||'flat';s+=m=='smirk'?ln('M-24 -634q26 18 50 -8','#5d2620',7):m=='worry'?ln('M-20 -628q20 -14 40 0','#5d2620',7):ln('M-20 -632q20 3 40 0','#5d2620',7);
 return s}
function person(o,t){const br=Math.sin(t*2.4+(o.seed||0))*3,sk=o.skin;let s=el(0,4,130,18,'#0004');
 if(o.skirt)s+=rc(-52,-190,34,170,sk,14)+rc(18,-190,34,170,sk,14)+pa('M-78 -330L78 -330L112 -130Q0 -106 -112 -130Z',o.skirt);
 else s+=rc(-72,-300,64,290,o.legs,16)+rc(8,-300,64,290,o.legs,16);
 s+=pa('M-92 0q0 -42 46 -42q38 0 38 42Z',o.shoe)+pa('M92 0q0 -42 -46 -42q-38 0 -38 42Z',o.shoe);
 let u=(o.behind||'');
 if(o.back)u+=arm(o.back,o.sleeve||o.body,sk,50,o.roll?2:1);
 u+=rc(-26,-606,52,60,mix(sk,'#000000',.18));
 u+=pa('M-104 -520Q-100 -572 -50 -574L50 -574Q100 -572 104 -520L90 -280Q0 -262 -90 -280Z',o.body)+(o.torso||'');
 u+=(o.hairBack||'')+ci(-94,-682,18,sk)+ci(94,-682,18,sk)+pa('M-92 -710Q-92 -800 0 -800Q92 -800 92 -710L88 -660Q74 -586 0 -584Q-74 -586 -88 -660Z',sk)+el(-56,-654,16,10,'#e8565622')+el(56,-654,16,10,'#e8565622')+face(o,t)+(o.hair||'');
 if(o.front)u+=arm(o.front,o.sleeve||o.body,sk,50,o.roll?2:1)+(o.hold||'');
 return s+g(`translate(0 ${br})`,u)}
const steam=(x,y,t)=>[0,1].map(i=>{const p=(t*.7+i*.5)%1;return ln(`M${x+i*18-9} ${y-p*40}q${12*Math.sin(t*3+i)} -22 0 -44`,'#fff',6,`opacity="${.55*Math.sin(p*3.14)}"`)}).join('');
const cup=(x,y,t)=>steam(x,y-36,t)+el(x,y+34,62,11,'#f4f1e6')+pa(`M${x-42} ${y-26}h84q0 56 -42 56t-42 -56Z`,'#37b6a5')+el(x,y-26,42,9,'#7a4526')+ln(`M${x+42} ${y-14}q30 2 -8 34`,'#37b6a5',9);
function jane(t,o={}){const sip=o.sip||0,tap=o.tap||0;
 const curls=[[-92,-716,30],[-98,-756,32],[-80,-798,36],[-42,-826,40],[4,-836,42],[50,-822,40],[84,-792,35],[98,-752,30],[92,-714,26],[-20,-792,38],[32,-790,36],[-58,-776,30],[66,-768,28]];
 const hair=curls.map(c=>ci(c[0],c[1],c[2],'#e2b04a')).join('')+[[-70,-806],[-26,-832],[22,-836],[62,-810],[-46,-786],[10,-796],[44,-784]].map(c=>ln(`M${c[0]-14} ${c[1]+6}q12 -20 28 -4`,'#f5d584',7)).join('');
 const hx=L(62,20,sip),hy=L(-410,-596,sip);
 return person({seed:1,skin:'#f3c6a2',body:'#b9d3ea',legs:'#39415a',shoe:'#7a4a2a',sleeve:'#b9d3ea',roll:1,eye:'#2f7f9e',bc:'#b98a34',mouth:'smirk',brow:-1,brow2:-1.6,look:o.look||0,shut:o.shut,
 torso:pa('M-94 -560L-42 -574L0 -430L42 -574L94 -560L90 -280L16 -262L0 -290L-16 -262L-90 -280Z','#454e6b')+pa('M-44 -580L0 -520L-26 -486L-60 -566Z','#dcebf7')+pa('M44 -580L0 -520L26 -486L60 -566Z','#dcebf7')+[-400,-360,-320].map(y=>ci(0,y,7,'#1f2438')).join('')+ln('M-70 -380h34M36 -380h34','#363e58',7),
 back:[[-92,-530],[L(-150,-176,tap),L(-410,-560,tap)],[L(-96,-112,tap),L(-310,-712,tap)]],
 front:[[92,-530],[L(146,150,sip),L(-430,-470,sip)],[hx+20,hy+22]],hold:cup(hx,hy,t),hair},t)}
const rain=(t,n=90,o=.35)=>[...Array(n)].map((_,i)=>{const y=((R(i)+t*(1.3+R(i+9)*.5))%1)*2100-100,x=R(i+50)*1250-y*.12;return ln(`M${x} ${y}l-9 60`,'#a9c4ff',3,`opacity="${o}"`)}).join('');
function sky(a,b){return`<defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`+rc(-200,-200,1500,2400,'url(#sk)')}
function lineup(t,s0,o={}){let s=rc(-200,-200,1500,2400,'#2b3044')+[...Array(9)].map((_,i)=>rc(-200,560+i*95,1500,4,'#4a516b')+tx(56,548+i*95,26,'#6d7592',(210-i*15)+'')).join('')+rc(-200,1400,1500,800,'#1d2131');
 const f=SUSPECTS;[210,540,870].forEach((x,i)=>{const k=o.enter?P(t,s0+.1+i*.22,.25):1,sil=k<1;const hop=o.hop?Math.abs(Math.sin(P(t,s0+.5+i*.28,.3)*3.14))*26:0;
 s+=pa(`M${x-60} -200L${x+60} -200L${x+190} 1420L${x-190} 1420Z`,'#fff',`opacity="${.07*k}"`)+g(`translate(${x} ${1410-hop}) scale(.92)`,f[i](t,{look:o.look?o.look(i):Math.sin(t*1.7+i)*.8}),sil?`style="filter:brightness(${k*.9+.05})"`:'')+pop(x,490-hop,o.enter?k:1,rc(-46,-46,92,92,'#fff',18)+tx(0,22,62,'#1b1d2a',i+1))});return s}
function captions(t){for(const s of T.segs){const ch=[];let c=[],n=0;for(const w of s.words){if(c.length&&(n+w.w.length>17)){ch.push(c);c=[];n=0}c.push(w);n+=w.w.length+1}ch.push(c);
 for(let i=0;i<ch.length;i++){const a=ch[i][0].t-.06,e=i<ch.length-1?ch[i+1][0].t-.06:s.e+.18;if(t>=a&&t<e){const fs=74;const ctx=captions.c||(captions.c=document.createElement('canvas').getContext('2d'));ctx.font=`800 ${fs}px M`;const ws=ch[i].map(w=>ctx.measureText(w.w).width),sp=20,tot=ws.reduce((a,b)=>a+b)+sp*(ws.length-1);let x=540-tot/2;
 return ch[i].map((w,j)=>{const k=P(t,w.t-.05,.12),cx=x+ws[j]/2;x+=ws[j]+sp;return g(`translate(${cx} ${1530-Math.sin(k*3.14)*12}) scale(${1+Math.sin(k*3.14)*.08})`,tx(0,0,fs,k>0?(w.k?'#ffd21f':'#fff'):'#aeb4c6',w.w,`stroke="#0b0d18" stroke-width="16" stroke-linejoin="round" paint-order="stroke"`))}).join('')}}}return''}
window.frame=t=>{const i=Math.max(0,T.scenes.findLastIndex(s=>t>=s.t)),s=T.scenes[i],p=P(t,s.t,s.e-s.t),q=i?ez(P(t,s.t,.22)):1,z=(1+.05*p)*L(1.14,1,q);
 document.getElementById('r').innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`+g(`translate(540 960) scale(${z}) translate(-540 -960)`,S[s.name](t,s.t,s.e))+`<defs><linearGradient id="cb" x2="0" y2="1"><stop offset="0" stop-color="#05071a" stop-opacity="0"/><stop offset=".5" stop-color="#05071a" stop-opacity=".62"/><stop offset="1" stop-color="#05071a" stop-opacity="0"/></linearGradient></defs>`+rc(0,1370,W,280,'url(#cb)')+(i&&q<1?rc(0,0,W,H,'#fff',0,`opacity="${.22*(1-q)}"`):'')+captions(t)+tx(540,1870,24,'#ffffff88','Fiktivní případ pro zábavu')+'</svg>'};
window.init=async()=>{T=await(await fetch('timing.json')).json();await document.fonts.load('800 70px M','aěřš');await document.fonts.load('800 70px M','ěřš');return T.end}
