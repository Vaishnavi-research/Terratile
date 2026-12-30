/* Terra Tile animations. Scenes are pure functions of time, drawn on canvas. */
(()=>{
const root=document.documentElement, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=960,H=540,TAU=Math.PI*2;
let Z=1; // enlarges labels on narrow screens
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const clamp=v=>v<0?0:v>1?1:v, ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const back=v=>{v=clamp(v)-1;return 1+2.4*v*v*v+1.4*v*v};
const lerp=(a,b,v)=>a+(b-a)*v;
function dot(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function poly(c,p,f){c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill()}
function text(c,s,x,y,size=20,f='#fff',al='center'){c.font=`700 ${size*Z}px "DM Sans",sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)}
function pill(c,s,x,y,a=1){c.save();c.globalAlpha=a;c.font=`700 ${20*Z}px "DM Sans",sans-serif`;const w=Math.min(W-8,c.measureText(s).width+32*Z);c.fillStyle='#12301fee';c.beginPath();y=Math.max(20*Z+4,Math.min(H-20*Z-4,y));c.roundRect(x-w/2,y-20*Z,w,40*Z,8);c.fill();text(c,s,x,y+1);c.restore()}
function rain(c,t,n,a,h=H){c.strokeStyle=`rgba(215,235,255,${a})`;c.lineWidth=1.5;c.beginPath();for(let i=0;i<n;i++){const sp=520+rnd(i)*300,y=(rnd(i+9)*h+t*sp)%h,x=(rnd(i+3)*(W+120)-y*.18+W)%W;c.moveTo(x,y);c.lineTo(x-4,y+18)}c.stroke()}
function pebbles(c,n,at,seed=0){for(let i=0;i<n;i++){const[x,y]=at(rnd(i+seed),rnd(i+seed+71));dot(c,x,y,1.5+rnd(i*3)*3,['#c59a6c','#6e4529','#a77a50','#54341f'][i%4])}}

/* ---------- 1. The slope story ---------- */
const P=(u,v)=>[lerp(lerp(180,20,v),lerp(780,940,v),u),lerp(190,470,v)];   // u across, v downhill
const TILES=[];for(let r=0;r<5;r++)for(let k=0;k<7;k++)TILES.push([(k+.3+(r%2)*.45)/7.2,.1+r*.19,r,k]);
function slope(c,t){
  t%=20;
  const storm=ease((t-4)/1.5)*(1-.45*ease((t-17)/2)), cut=ease((t-5)/4)*(1-ease((t-10.5)/1.5));
  const g=c.createLinearGradient(0,0,0,200);
  const mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],storm)))})`;
  g.addColorStop(0,mix([86,150,205],[62,74,86]));g.addColorStop(1,mix([205,228,240],[138,148,150]));
  c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<6;i++){const x=(rnd(i)*W+t*(8+i*3))%(W+240)-120,y=30+rnd(i+4)*80;c.globalAlpha=.5;[0,34,68].forEach((d,j)=>dot(c,x+d,y-(j==1?12:0),26,mix([255,255,255],[90,98,108])));c.globalAlpha=1}
  poly(c,[[0,190],[0,150],[240,120],[520,160],[760,125],[960,155],[960,190]],'#557a5a');
  for(let i=0;i<70;i++){const x=i*14+rnd(i)*8;c.fillStyle='#4a3524';c.fillRect(x,176,3,14);dot(c,x+1,172+rnd(i+2)*5,8+rnd(i+1)*4,i%2?'#2f6438':'#3e7a44')}
  c.fillStyle='#3c2a1c';c.fillRect(0,190,W,290);
  poly(c,[P(0,0),P(1,0),P(1,1),P(0,1)],'#9b6b43');
  pebbles(c,420,(a,b)=>P(a,b));
  // gullies
  if(cut>0)for(let j=0;j<5;j++){c.beginPath();const u0=.14+j*.18;for(let s=0;s<=cut*14;s++){const v=s/14,u=u0+(s%2?.014:-.014)+(rnd(j*20+s)-.5)*.02;s?c.lineTo(...P(u,v)):c.moveTo(...P(u,v))}c.strokeStyle='#4e2f18';c.lineWidth=11;c.lineJoin='round';c.stroke();c.strokeStyle='#d0a574';c.lineWidth=2;c.stroke()}
  // water sheets, split around tiles once they land
  if(storm>.1){c.lineWidth=3;c.strokeStyle=`rgba(200,225,240,${.5*storm})`;for(let i=0;i<60;i++){const v=(rnd(i)+t*(t>12.5?.18:.45))%1,u=rnd(i+40)+(t>12.5?Math.sin(v*31+i)*.02:0);c.beginPath();c.moveTo(...P(u,v));c.lineTo(...P(u,Math.min(1,v+.06)));c.stroke()}}
  // tiles dropping into a staggered pattern
  TILES.forEach(([u,v,r,k],i)=>{const q=(t-10.2-r*.25-k*.07)/.6;if(q<=0||t>19.4)return;const [x,y]=P(u+.04,v),s=lerp(34,58,v),dy=(1-back(q))*-220;c.globalAlpha=clamp(q*3)*(1-ease((t-18.8)/.6));
    c.fillStyle='#0004';c.fillRect(x-s/2+5,y-s*.3+6,s,s*.55);c.fillStyle='#35512f';c.fillRect(x-s/2,y+s*.25+dy,s,s*.13);c.fillStyle='#6f8f55';c.fillRect(x-s/2,y-s*.3+dy,s,s*.55);
    for(let m=0;m<7;m++)dot(c,x-s/2+4+rnd(i*9+m)*(s-8),y-s*.3+3+rnd(i*7+m)*(s*.55-6)+dy,1.6,m%2?'#c9b67e':'#2e4a2c');c.globalAlpha=1});
  c.fillStyle='#35383b';c.fillRect(0,478,W,62);c.fillStyle='#e8e6dc';for(let i=0;i<9;i++)c.fillRect(i*120+30,508,56,6);
  // mud collecting on the road
  const mud=ease((t-6)/4)*(1-ease((t-11)/2));c.fillStyle=`rgba(150,100,55,${mud})`;c.fillRect(0,470,W,8+mud*16);
  const tx=-160+t*190;if(t<6.5){c.fillStyle='#d9a441';c.fillRect(tx,455,85,38);c.fillStyle='#e9edf0';c.fillRect(tx+88,465,34,28);[14,62,104].forEach(d=>{dot(c,tx+d,496,12,'#16181a');dot(c,tx+d,496,4,'#aaa')})}
  if(storm>0)rain(c,t,Math.round(260*storm),.55*storm);
  const cap=t<4?'This slope was built just weeks ago.':t<10?'Heavy rain washes the soil away.':t<12.8?'Then Terra Tiles are laid in patches.':'Protecting your soil from day one.';
  pill(c,cap,W/2,44);
}

/* ---------- 2. Three jobs, top view ---------- */
const PATCH=[];for(let r=0;r<2;r++)for(let k=0;k<4;k++)PATCH.push([90+k*230+r*115,160+r*190]);
function jobs(c,t,el){
  const tiled=el.dataset.mode!=='bare';
  c.fillStyle='#8f6340';c.fillRect(0,0,W,H);pebbles(c,520,(a,b)=>[a*W,b*H],5);
  if(!tiled)for(let j=0;j<7;j++){c.beginPath();for(let y=0;y<=H;y+=30){const x=70+j*137+(rnd(j*30+y)-.5)*34;y?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='#4e2f18cc';c.lineWidth=9;c.stroke()}
  const bend=(x,y)=>{if(tiled)for(const[a,b]of PATCH){const dx=x-a,dy=y-b,f=Math.exp(-(dy*dy)/5200);if(Math.abs(dx)<75)x+=(dx<0?-1:1)*(75-Math.abs(dx))*f}return x};
  for(let i=0;i<230;i++){const x0=rnd(i)*W,sp=tiled?95:250,y=(rnd(i+11)*(H+60)+t*sp*(.8+rnd(i)*.4))%(H+60)-30;
    c.strokeStyle='rgba(205,230,245,.6)';c.lineWidth=2.5;c.beginPath();c.moveTo(bend(x0,y),y);c.lineTo(bend(x0,y+(tiled?14:34)),y+(tiled?14:34));c.stroke();
    if(i%2)dot(c,bend(x0+5,y+8),y+8,tiled?1.8:3.6,'#5d3718')}
  if(tiled)PATCH.forEach(([x,y],i)=>{const q=back((t%40-i*.12)/.7);c.save();c.translate(x,y);c.scale(q,q);c.fillStyle='#0005';c.fillRect(-48,-42,104,104);c.fillStyle='#6f8f55';c.strokeStyle='#a9c489';c.lineWidth=3;c.beginPath();c.roundRect(-52,-52,104,104,6);c.fill();c.stroke();
    for(let m=0;m<22;m++)dot(c,-42+rnd(i*31+m)*84,-42+rnd(i*17+m)*84,2+rnd(m)*2,m%3?'#2e4a2c':'#d3c088');
    const n=Math.round(clamp((t-1)/9)*46);for(let m=0;m<n;m++)dot(c,-50+rnd(i*5+m)*100,-55-rnd(i*3+m+2)*13,3+rnd(m+i)*3,m%2?'#c59a6c':'#5d3b22');c.restore()});
  for(let i=0;i<46;i++){const p=(t*1.6+rnd(i))%1,n=Math.floor(t*1.6+rnd(i)),x=rnd(i+n*7)*W,y=rnd(i+n*13+5)*H;
    const hit=tiled&&PATCH.some(([a,b])=>Math.abs(x-a)<52&&Math.abs(y-b)<52);
    c.strokeStyle=`rgba(230,242,255,${1-p})`;c.lineWidth=1.5;c.beginPath();c.arc(x,y,3+p*13,0,TAU);c.stroke();
    if(!hit)for(let m=0;m<4;m++)dot(c,x+Math.cos(m*1.7+i)*p*24,y+Math.sin(m*1.7+i)*p*16-Math.sin(p*Math.PI)*12,2,`rgba(70,40,20,${1-p})`)}
  if(tiled){const k=Math.floor(t/3)%3;pill(c,['1. Covers','2. Slows','3. Catches'][k],W/2,40)}else pill(c,'Without tiles: water rushes and digs channels',W/2,40);
  if(tiled){const l1='Tiles needed = slope area (m²) × 30',l2='30 tiles × 0.01 m² = 30% of each 1 m² covered';
    c.save();const s1=26*Z,s2=18*Z;c.font=`700 ${s1}px "DM Sans",sans-serif`;const w=Math.min(W-16,c.measureText(l1).width+44),h=s1+s2+34;
    c.fillStyle='rgba(16,44,31,.94)';c.beginPath();c.roundRect((W-w)/2,H-h-10,w,h,14);c.fill();c.textAlign='center';c.textBaseline='alphabetic';
    c.fillStyle='#f0c15a';c.fillText(l1,W/2,H-h-10+s1+10,w-24);c.fillStyle='#fff';c.font=`500 ${s2}px "DM Sans",sans-serif`;c.fillText(l2,W/2,H-22,w-24);c.restore()}
  text(c,'↓ downhill',W-20,tiled?40:H-22,18,'#fff','right');
}

/* ---------- 3. How erosion happens ---------- */
function erode(c,t){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#46545f');g.addColorStop(1,'#98a4a6');c.fillStyle=g;c.fillRect(0,0,W,H);
  const wear=ease((t%14-2)/10), sy=x=>190+x*.24+Math.max(0,Math.sin(x*.025))*wear*34;
  c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=8)c.lineTo(x,sy(x));c.lineTo(W,H);c.fillStyle='#8f6340';c.fill();
  pebbles(c,300,(a,b)=>[a*W,sy(a*W)+12+b*260],9);
  for(let i=0;i<26;i++){const p=(t*.9+rnd(i))%1,n=Math.floor(t*.9+rnd(i)),x=40+rnd(i+n*5)*860,y=sy(x);
    if(p<.55){const q=p/.55;c.fillStyle='#d6ecfb';c.beginPath();c.ellipse(x,lerp(-20,y,q*q),3.5,9,0,0,TAU);c.fill()}
    else{const q=(p-.55)/.45;for(let m=0;m<7;m++){const d=(m-3)*11;dot(c,x+d*q+q*26,y-Math.sin(q*Math.PI)*(24+rnd(m+i)*30)+q*q*12,3,'#5d3718')}}}
  c.strokeStyle='#cfe6f5cc';c.lineWidth=5;c.beginPath();for(let x=0;x<=W;x+=8){const y=sy(x)-3+Math.sin(x*.06-t*7)*2.5;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  for(let i=0;i<80;i++){const x=(rnd(i)*W+t*(90+rnd(i+1)*120))%W;dot(c,x,sy(x)-4-rnd(i+2)*5,2+rnd(i+3)*2.5,'#6b421f')}
  rain(c,t,130,.35,190);
  const s=Math.floor(t/3.5)%3;pill(c,['1. Drops loosen soil','2. Water carries it away','3. Small channels grow deeper'][s],W/2,44);
}

/* ---------- 4. Ingredients become a tile ---------- */
const ING=[['Soil','#a9744a'],['Sand','#dcbf94'],['Biochar','#2b2b2b'],['Spirulina','#2f8f6c'],['Jute fibre','#c6a35f']];
function make(c,t){
  t%=12;c.fillStyle='#17392a';c.fillRect(0,0,W,H);
  const cx=480,cy=300,glue=ease((t-5)/2);
  ING.forEach(([n,col],i)=>{const a=i/5*TAU-TAU/4,sx=cx+Math.cos(a)*370,sy=cy+Math.sin(a)*190;
    const lab=1-ease((t-4)/1);c.globalAlpha=ease(t/.6-i*.25)*lab;dot(c,sx,sy,34,col);text(c,n,sx,sy+54,22);c.globalAlpha=1;
    for(let m=0;m<46;m++){const q=ease((t-1.2-i*.25-rnd(i*50+m)*1.4)/1.8);if(q<=0)continue;
      const tu=rnd(i*91+m)-.5,tv=rnd(i*37+m+4)-.5,ex=cx+(tu-tv)*300,ey=cy+(tu+tv)*150-20;
      dot(c,lerp(sx,ex,q)+Math.sin(q*Math.PI)*(rnd(m)-.5)*120,lerp(sy,ey,q),i==4?3:5+rnd(m+i)*4,col)}});
  if(glue>0){c.globalAlpha=glue;const Y=cy-20;poly(c,[[cx-300,Y],[cx,Y+150],[cx,Y+215],[cx-300,Y+65]],'#3c5230');poly(c,[[cx+300,Y],[cx,Y+150],[cx,Y+215],[cx+300,Y+65]],'#2c3f24');
    c.globalAlpha=glue*.82;poly(c,[[cx,Y-150],[cx+300,Y],[cx,Y+150],[cx-300,Y]],'#728f55');c.globalAlpha=glue;
    for(let m=0;m<90;m++){const u=rnd(m+200)-.5,v=rnd(m+300)-.5,x=cx+(u-v)*300,y=Y+(u+v)*150;if(m%3)dot(c,x,y,3+rnd(m)*3,ING[m%4][1]);else{c.strokeStyle='#d8c58a';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y);c.quadraticCurveTo(x,y-9,x+13,y+3);c.stroke()}}c.globalAlpha=1}
  pill(c,t<5?'Five natural ingredients':t<8?'Spirulina glues them together':'One Terra Tile',W/2,42);
}

/* ---------- 5. The binder ---------- */
function binder(c,t){
  t%=12;c.fillStyle='#17392a';c.fillRect(0,0,W,H);
  const pull=ease((t-1)/3), pts=[];
  for(let r=0;r<4;r++)for(let k=0;k<7;k++){const i=r*7+k,gx=150+k*110+(r%2)*40,gy=100+r*112;
    pts.push([lerp(rnd(i)*W,gx,pull)+Math.sin(t*2+i)*lerp(16,3,pull),lerp(rnd(i+50)*H,gy,pull)+Math.cos(t*1.7+i)*lerp(16,3,pull),r,k])}
  c.strokeStyle='#6fe0a8';c.lineWidth=3;pts.forEach(([x,y],i)=>pts.slice(i+1).forEach(([a,b],j)=>{if(Math.hypot(a-x,b-y)<135){const q=ease((t-3.6-rnd(i*30+j)*2)/1);if(q<=0)return;c.beginPath();c.moveTo(x,y);const ex=lerp(x,a,q),ey=lerp(y,b,q);c.quadraticCurveTo((x+ex)/2+8*Math.sin(t*3+i),(y+ey)/2-8,ex,ey);c.stroke()}}));
  pts.forEach(([x,y],i)=>{const col=['#a9744a','#dcbf94','#4a4543','#8d5f3c'][i%4];dot(c,x,y,28+rnd(i)*8,col);dot(c,x-9,y-10,6,'#ffffff33')});
  pill(c,t<3.6?'Loose grains of soil':t<7?'The natural glue spreads':'Grains held together',W/2,H-34);
}

/* ---------- 6. Rain chamber ---------- */
function chamber(c,t){
  c.fillStyle='#17392a';c.fillRect(0,0,W,H);
  c.fillStyle='#ffffff10';c.fillRect(120,40,720,440);c.strokeStyle='#bcd6cf';c.lineWidth=6;c.strokeRect(120,40,720,440);
  c.fillStyle='#cfd8da';c.fillRect(170,72,620,18);
  for(let i=0;i<60;i++){const x=185+(i%15)*42+(i%4)*4,bed=300+(x-170)*.16,y=92+((t*260+rnd(i)*900)%(bed-92));c.fillStyle='#bfe3fa';c.beginPath();c.ellipse(x,y,3,8,0,0,TAU);c.fill()}
  poly(c,[[170,300],[790,399],[790,450],[170,351]],'#8f6340');poly(c,[[170,351],[790,450],[790,466],[170,367]],'#69767c');
  pebbles(c,90,(a,b)=>[175+a*610,306+a*98+b*40],3);
  for(let k=0;k<4;k++){const x=240+k*145,y=300+(x-170)*.16;c.save();c.translate(x,y);c.rotate(.158);c.fillStyle='#86a566';c.fillRect(-42,-16,84,16);c.restore()}
  [330,620].forEach((x,i)=>{const y=318+(x-170)*.16,on=(t*2+i)%1<.5;c.strokeStyle='#ecba55';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x,y+90,x+50,y+80,x+90,y+95);c.stroke();c.fillStyle='#2f8f6c';c.fillRect(x-14,y-10,28,20);dot(c,x+92,y+95,7,on?'#8ef08c':'#31543a')});
  text(c,'sensors that measure wetness',480,510,20,'#cfe0d6');
  pill(c,'Testing with artificial rain',W/2,26);
}

const SCENES={slope:[slope,14.5],jobs:[jobs,10],erode:[erode,8],make:[make,9.5],binder:[binder,8],chamber:[chamber,3]};
window.__scenes=SCENES;

document.querySelectorAll('[data-scene]').forEach(el=>{
  const cv=el.querySelector('canvas'),c=cv.getContext('2d'),[fn,poster]=SCENES[el.dataset.scene],btn=el.querySelector('.pause');
  const k=Math.min(2,devicePixelRatio||1);cv.width=W*k;cv.height=H*k;c.scale(k,k);
  let t=still?poster:0,last=0,seen=false,paused=still,raf=0;
  const draw=()=>{Z=Math.max(1,Math.min(1.9,620/(cv.clientWidth||620)));fn(c,t,el)};
  const tick=now=>{t+=Math.min(.05,(now-last)/1000||0);last=now;draw();raf=seen&&!paused?requestAnimationFrame(tick):0};
  const go=()=>{if(seen&&!paused&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  const label=()=>{btn.textContent=paused?'▶ Play':'❚❚ Pause';btn.setAttribute('aria-pressed',paused)};
  btn.onclick=()=>{paused=!paused;label();go()};label();draw();
  el.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{el.dataset.mode=b.dataset.set;el.querySelectorAll('[data-set]').forEach(x=>x.setAttribute('aria-pressed',x===b));t=paused?poster:0;draw()});
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()},{threshold:.15}).observe(el);
});

/* ---------- scroll reveals, counters, bars ---------- */
if(still)document.querySelectorAll('video[autoplay]').forEach(v=>{v.autoplay=false;v.pause();v.controls=true});
if(still||!('IntersectionObserver'in window))return;
root.classList.add('anim');
const items=document.querySelectorAll('.band h2,.band .kicker,.band .lede,.card,.mv,.value,.stats>div,.split>figure,.split>div,.ing li,.jobs li,.chart,.fund li,.timeline,.person,.pull,tbody tr,.next-up,.solo');
function count(el){
  const m=el.textContent.match(/^([^\d]*)([\d,.]+)(.*)$/);if(!m||/[–-]\d/.test(m[3]))return;
  const end=parseFloat(m[2].replace(/,/g,'')),dec=(m[2].split('.')[1]||'').length,full=el.textContent,t0=performance.now();
  const step=now=>{const q=clamp((now-t0)/1400),v=end*(1-Math.pow(1-q,3));el.textContent=q<1?m[1]+(m[2].includes(',')?Math.round(v).toLocaleString('en-US'):v.toFixed(dec))+m[3]:full;if(q<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);el.classList.add('in');el.querySelectorAll('dt').forEach(d=>el.closest('.stats')&&count(d))}),{threshold:.12});
items.forEach(el=>{el.classList.add('rv');el.style.setProperty('--d',([...el.parentElement.children].indexOf(el)%6)*.11+'s');io.observe(el)});
const bar=document.body.appendChild(Object.assign(document.createElement('div'),{className:'progress'}));
const prog=()=>bar.style.transform=`scaleX(${scrollY/Math.max(1,root.scrollHeight-innerHeight)})`;addEventListener('scroll',prog,{passive:true});prog();
})();
