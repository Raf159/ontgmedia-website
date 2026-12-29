(() => {
'use strict';
const menu=document.querySelector('.menu'),nav=document.getElementById('navigation');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu'}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
const stage=document.getElementById('invoice-stage'),canvas=document.getElementById('invoice-canvas'),ctx=canvas.getContext('2d'),pause=document.getElementById('motion'),replay=document.getElementById('replay');
const rows=[...stage.querySelectorAll('.data-row')],steps=[...stage.querySelectorAll('[data-step]')],count=document.getElementById('processed-count'),state=document.getElementById('core-state'),core=stage.querySelector('.invoice-core');
let w=0,h=0,phase=0,last=0,raf=0,visible=false,paused=reduced.matches,pointer={x:-999,y:-999},wave=-9,items=[],previousCount=-1;
const total=6,duration=16,amounts=['240.00','185.50','320.00','96.00','410.25','72.80'];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
function seed(){items=Array.from({length:total},(_,i)=>({x:w*(i%2?.78:.18)+(i%3-1)*w*.04,y:130+Math.floor(i/2)*65,angle:(i%3-1)*.12,label:'INV-'+String(i+1).padStart(3,'0'),delay:i*.7}))}
function size(){const r=stage.getBoundingClientRect();w=r.width;h=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);seed();draw()}
function line(x1,y1,x2,y2,color,width=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function draw(){ctx.clearRect(0,0,w,h);const t=phase%duration,cx=w/2,cy=h*.45,small=w<650,bw=small?48:72,bh=small?66:91;let done=0,scanning=false;
// A sparse network reacts to the pointer without creating a heavy particle field.
const nodes=Array.from({length:small?16:28},(_,i)=>({x:((i*137.5)%w),y:105+((i*73.7)%(h-250))}));
nodes.forEach((n,i)=>{const d=Math.hypot(n.x-pointer.x,n.y-pointer.y),near=clamp(1-d/160);dot(n.x,n.y,1.1+near*1.5,'rgba(180,245,200,'+(.12+near*.6)+')');if(i&&Math.hypot(n.x-nodes[i-1].x,n.y-nodes[i-1].y)<210)line(n.x,n.y,nodes[i-1].x,nodes[i-1].y,'rgba(180,245,200,'+(.04+near*.12)+')');if(near>.05)line(n.x,n.y,pointer.x,pointer.y,'rgba(180,245,200,'+near*.12+')')});
items.forEach((p,i)=>{let age=t-p.delay;const staticView=reduced.matches;if(staticView)age=0;const scan=clamp((age-2)/1.7),pull=ease(clamp((age-4)/1.9)),packet=clamp((age-6)/1.2);if(age>=7.2)done++;if(age>=2&&age<4)scanning=true;
const drift=paused?0:Math.sin(phase*.7+i)*8;let x=p.x+(cx-p.x)*pull,y=p.y+(cy-p.y)*pull+drift*(1-pull);const dx=x-pointer.x,dy=y-pointer.y,dist=Math.hypot(dx,dy);if(dist<105&&dist>0&&!paused){x+=dx/dist*(105-dist)*.13*(1-pull);y+=dy/dist*(105-dist)*.13*(1-pull)}
// Quiet routes become lit when a document is extracted.
ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(cx+(p.x-cx)*.45,cy-58,cx,cy);ctx.strokeStyle=age>3.7&&age<6?'#b4f5c870':'#b4f5c811';ctx.lineWidth=age>3.7&&age<6?1.2:.6;ctx.stroke();
if(age<6){ctx.save();ctx.globalAlpha=1-pull;ctx.translate(x,y);ctx.rotate(p.angle*(1-pull));ctx.fillStyle='#143023';ctx.strokeStyle=scan>0?'#b4f5c8aa':'#9acbad55';ctx.beginPath();ctx.roundRect(-bw/2,-bh/2,bw,bh,5);ctx.fill();ctx.stroke();ctx.font=(small?'6':'8')+'px monospace';ctx.fillStyle='#c2efcd';ctx.fillText(p.label,-bw/2+7,-bh/2+15);ctx.fillStyle='#7caa8c';for(let l=0;l<3;l++)ctx.fillRect(-bw/2+7,-bh/2+25+l*7,bw-15-l*5,1);ctx.fillStyle='#b4f5c8';ctx.fillText('$'+amounts[i],-bw/2+7,bh/2-10);
if(age>=2&&age<3.7){const sy=-bh/2+scan*bh;const glow=ctx.createLinearGradient(0,sy-15,0,sy+2);glow.addColorStop(0,'#b4f5c800');glow.addColorStop(1,'#b4f5c850');ctx.fillStyle=glow;ctx.fillRect(-bw/2,sy-15,bw,16);line(-bw/2,sy,bw/2,sy,'#cfffe0',1.4)}ctx.restore();
if(age>3&&age<4.6&&!small){ctx.save();ctx.globalAlpha=clamp((age-3)*2)*(1-clamp((age-4.1)*2));ctx.font='9px monospace';ctx.fillStyle='#b4f5c8';ctx.fillText('AMOUNT  $'+amounts[i],x-bw/2,y+bh/2+18);ctx.fillText('DATE    2026-10-03',x-bw/2,y+bh/2+31);ctx.restore()}}
// Extracted details travel from the AI hub into the table.
if(age>=6&&age<7.2){const py=cy+(h-143-cy)*packet,px=cx+Math.sin(packet*Math.PI)*50;line(cx,cy,cx,h-143,'#b4f5c833');ctx.shadowColor='#b4f5c8';ctx.shadowBlur=12;dot(px,py,3,'#d4ffe0');ctx.shadowBlur=0;ctx.font='8px monospace';ctx.fillStyle='#b4f5c8';ctx.fillText('$'+amounts[i],px+9,py)}
});
const wa=phase-wave;if(wa>=0&&wa<1.6){ctx.beginPath();ctx.arc(cx,cy,wa*Math.max(w,h)*.6,0,Math.PI*2);ctx.strokeStyle='rgba(180,245,200,'+(1-wa/1.6)*.55+')';ctx.lineWidth=1.5;ctx.stroke()}
const viewCount=reduced.matches?total:done;if(previousCount!==viewCount){previousCount=viewCount;count.textContent=viewCount+' / '+total+' ORGANIZED';rows.forEach((r,i)=>{const index=viewCount>3?viewCount-3+i:i;r.classList.toggle('arrived',viewCount>i);r.children[0].textContent='INV-'+String(index+1).padStart(3,'0');r.children[1].textContent='$'+amounts[index]})}
const step=reduced.matches?2:t<2?0:t<7?1:2;steps.forEach((s,i)=>s.classList.toggle('active',i===step));state.textContent=reduced.matches?'ALL TOGETHER':done===total?'ALL TOGETHER':scanning?'READING DETAILS':t<2?'READY TO CAPTURE':'CONNECTING THE DOTS';core.classList.toggle('is-working',!paused&&t>2&&done<total);
}
function tick(now){raf=0;if(paused||!visible||document.hidden){last=0;return}if(last)phase+=Math.min((now-last)/1000,.05);last=now;draw();raf=requestAnimationFrame(tick)}
function start(){if(!raf&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
function stop(){cancelAnimationFrame(raf);raf=0;last=0}
function sync(){pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-pressed',String(paused));stage.classList.toggle('motion-paused',paused)}
pause.addEventListener('click',()=>{paused=!paused;sync();if(paused)stop();else start();draw()});
replay.addEventListener('click',()=>{phase=0;wave=-9;previousCount=-1;last=0;seed();if(!reduced.matches)paused=false;sync();draw();start()});
stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};if(paused)draw()});
stage.addEventListener('pointerleave',()=>{pointer={x:-999,y:-999};if(paused)draw()});
stage.addEventListener('click',e=>{if(e.target.closest('button')||paused||reduced.matches)return;phase=2;wave=2;previousCount=-1;draw();start()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
reduced.addEventListener('change',()=>{paused=reduced.matches;phase=0;previousCount=-1;stop();sync();draw();start()});
if('ResizeObserver' in window)new ResizeObserver(size).observe(stage);else window.addEventListener('resize',size);
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start();else stop()},{threshold:.05}).observe(stage);else{visible=true;start()}
size();sync();
const form=document.getElementById('inquiry-form'),submit=document.getElementById('submit-btn'),status=document.getElementById('form-status');
form.addEventListener('submit',async e=>{e.preventDefault();if(!form.checkValidity())return;status.hidden=true;status.classList.remove('error');submit.disabled=true;submit.textContent='Sending…';try{const response=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});const result=await response.json();if(!response.ok||!result.success)throw new Error('Submission failed');status.textContent="Thanks! Your request has been sent. We'll be in touch.";form.reset()}catch{status.classList.add('error');status.textContent='Your request could not be sent. Please try again or email business@ontgmedia.com.'}finally{status.hidden=false;submit.disabled=false;submit.innerHTML='Let’s talk <span class="arrow" aria-hidden="true">↗</span>'}});
})();
