;(()=>{
const $=i=>document.getElementById(i),app=$('app'),W=1440,Hh=1373,MODES=['ice','wipe','temp','go'];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- m: melted glass, w: how far the blade has swept, T: cabin, lamp: headlights
const PARK=.075,FULL=1.93,COLD=-14,WARM=21,MAXT=28,PV=[[300,1010],[860,1010]],GR=470;
const S={mode:'ice',m:0,w:PARK,th:PARK,T:COLD,lamp:0},A={push:0,speed:0,dry:0,...S,on:{info:1,temp:0,go:0},hy:905,grow:0,wet:1,shake:0,ice:1,pop:{}};
let clockT=0,last=0,moving=null,night=0;
const ice=()=>1-cl(A.m/.75),water=()=>1-cl((A.w-PARK)/(FULL-PARK-.08));
const DONE={ice:()=>S.m>=.99,wipe:()=>S.w>FULL-.1,temp:()=>S.T>=20,go:()=>S.lamp>0&&safe()};
// the car does not move until you can see through the glass
const safe=()=>S.m>=.99&&S.w>=FULL;
// ---- input
const pt=e=>{const r=app.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*Hh/r.height]};
const HY=m=>cl((.70-m*.90)*1440,70,905),tp=k=>{const u=1-k;return[60*u*u+2*668*u*k+1276*k*k+52,74*u*u+2*18*u*k+74*k*k+1030]};
const gp=th=>[PV[0][0]+GR*Math.cos(th),PV[0][1]-GR*Math.sin(th)];
const DR={heat:{at:()=>[1120,A.hy],set:(x,y)=>S.m=cl((.70-y/1440)/.90,S.m0||0,.75),end(){if(S.m>.62)S.m=1},key:d=>S.m=cl(S.m+d*.1)},
 grip:{at:()=>gp(A.th),set:(x,y)=>{let a=Math.atan2(PV[0][1]-y,x-PV[0][0]);if(a<-1)a=FULL;S.th=cl(a,PARK,FULL);S.w=Math.max(S.w,S.th)},end(){if(S.w>FULL-.25)S.w=FULL;S.th=PARK},key:d=>{S.th=cl(S.th+d*.3,PARK,FULL);S.w=Math.max(S.w,S.th)}},
 knob:{at:()=>tp((A.T-COLD)/(MAXT-COLD)),set:x=>S.T=COLD+(MAXT-COLD)*cl((x-112)/1216),end(){S.T=Math.round(S.T);if(Math.abs(S.T-WARM)<=2)S.T=WARM},key:d=>S.T=cl(S.T+d*2,COLD,MAXT)}};
for(const id in DR){const el=$(id);let off;el.addEventListener('pointerdown',e=>{const p=pt(e),c=DR[id].at();off=[p[0]-c[0],p[1]-c[1]];moving=id;try{el.setPointerCapture(e.pointerId)}catch{}});
 el.addEventListener('pointermove',e=>{if(moving!==id)return;const p=pt(e);DR[id].set(p[0]-off[0],p[1]-off[1])});
 const up=()=>{if(moving===id){moving=null;DR[id].end()}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();DR[id].key(d);if(id!='grip')DR[id].end()}});el.addEventListener('blur',()=>{if(id=='grip')DR.grip.end()})}
function go(m){S.mode=m;app.dataset.mode=m;if(m=='go'){if(!S.lamp)A.shake=1;S.lamp=1}else S.lamp=0;for(const b of $('keys').children)b.setAttribute('aria-pressed',b.dataset.mode==m)}
$('keys').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.mode)});
// a night passes: the glass freezes from the edges, then the morning is the same as before
$('again').addEventListener('click',()=>{night=1;S.lamp=0;S.T=COLD;go('ice')});
// ---- every frame
const T=(n,x)=>{const e=typeof n=='string'?$(n):n;if(e._t!==x){e._t=x;e.innerHTML=x}};
function step(dt){const f=r=>calm?1:1-Math.exp(-dt*r);if(!calm)clockT+=dt;
 if(night){A.grow=calm?1:Math.min(1,A.grow+dt/1.25);if(A.grow>=1){night=0;A.grow=0;S.m=A.m=0;S.w=A.w=PARK;A.hy=HY(0);A.dry=0}}
 A.m=mix(A.m,S.m,f(moving?14:7));A.hy=mix(A.hy,HY(S.m),f(moving?30:10));A.th=mix(A.th,S.th,f(moving?26:7));A.w=Math.max(S.w>PARK?A.w:PARK,Math.min(S.w,A.th+(S.w>=FULL&&!moving?9:0)));
 A.T=mix(A.T,S.T,f(moving?24:night?4.5:8));A.lamp=mix(A.lamp,S.lamp,f(S.lamp?5:9));A.shake=Math.max(0,A.shake-dt*.9);{const v=S.lamp&&safe()?1:0;A.speed=mix(A.speed,v,f(v?2.2:6));A.push=night?(A.grow>.8?0:A.push):v?Math.min(1,A.push+dt*A.speed*.62):mix(A.push,0,f(4))}A.dry=mix(A.dry,S.w>=FULL?1:0,f(6));A.wet=night?0:(1-ss(-8,14,A.T))*(1-.9*A.dry);
 for(const k in A.on){const v=(k=='temp'?S.mode=='temp':k=='go'?S.mode=='go'&&safe()&&!night:S.mode=='ice'||S.mode=='wipe'||S.mode=='go'&&!safe())?1:0;A.on[k]=mix(A.on[k],v,f(v?9:22))}}
const show=(el,k)=>{el.style.opacity=k;el.style.transform=`translateY(${(1-k)*26}px)`;el.style.visibility=k<.01?'hidden':'visible';el.style.pointerEvents=k>.6?'auto':'none'};
const deg=v=>(Math.round(v)<0?'−':'')+Math.abs(Math.round(v))+'°';
function draw(){const warm=ss(COLD,WARM-1,A.T),gone=S.m>=.99&&A.m>.9;
 Scene.draw({t:clockT,melt:A.m,grow:night?ss(0,1,A.grow):0,warm,lamp:A.lamp,wet:A.wet,shake:A.shake,push:A.push,speed:A.speed,wipe:[A.th,A.w,moving=='grip'?1:cl(Math.abs(A.th-S.th)*2),0]});
 $('b1').setAttribute('transform',`translate(300 1010) rotate(${-A.th*57.2958})`);$('b2').setAttribute('transform',`translate(860 1010) rotate(${-A.th*57.2958})`);
 const wa=water(),iv=night?ss(.02,.66,A.grow):ice();let lab,num;
 if(S.mode=='ice'){lab=night?'Tomorrow morning':'Ice on the glass';num=Math.round(iv*100)+'<small>%</small>'}else if(S.mode=='wipe'){lab='Water on the glass';num=Math.round(wa*100)+'<small>%</small>'}else if(S.mode=='temp'){lab='Inside the car';num=deg(A.T)}else if(!safe()){lab='Clear the glass first';num=Math.round((S.m>=.99?wa:iv)*100)+'<small>%</small>'}else{lab='Leaving on time';num='8:10<small>AM</small>'}
 T('lab',lab);T('num',num);
 // the heat handle lives on the melting edge
 const hk=S.mode=='ice'&&!night&&!gone?1:0,h=$('heat');A.hk=mix(A.hk??1,hk,hk?.14:.25);h.style.transform=`translateY(${A.hy}px) scale(${.8+.2*A.hk})`;h.style.opacity=A.hk;h.style.visibility=A.hk<.02?'hidden':'visible';h.firstElementChild.style.transform=`translateY(${Math.sin(clockT*3)*2}px)`;h.lastElementChild.style.opacity=moving=='heat'?0:1;h.setAttribute('aria-valuenow',Math.round((1-ice())*100));
 const gk=S.mode=='wipe'?1:0,g=$('grip'),q=gp(A.th);A.gk=mix(A.gk??0,gk,gk?.16:.3);g.style.transform=`translate(${q[0]}px,${q[1]-6}px) scale(${.7+.3*A.gk})`;g.style.opacity=A.gk;g.style.visibility=A.gk<.02?'hidden':'visible';g.style.pointerEvents=gk?'auto':'none';g.setAttribute('aria-valuenow',Math.round((1-wa)*100));
 // dashboard
 show($('r-info'),A.on.info);show($('r-temp'),ss(.25,1,A.on.temp));show($('r-go'),ss(.25,1,A.on.go));const k=(A.T-COLD)/(MAXT-COLD),z=tp(k);$('knob').style.transform=`translate(${z[0]-52}px,${z[1]-1030}px)`;$('knob').setAttribute('aria-valuenow',Math.round(S.T));$('knob').setAttribute('aria-valuetext',deg(S.T));
 const L=$('tfill');L._l??=L.getTotalLength();L.style.strokeDasharray=`${L._l*k} 9999`;
 T('s-cabin',deg(A.T));T('s-bat',Math.round(81-2*(1-iv)-1*warm)+'%');T('s-left',(night?10:S.mode=='ice'?Math.round(10-3*(1-iv)):Math.round(7-2*(1-wa)))+' min');
 $('edge').style.opacity=.10+.9*warm;$('edge').style.filter=`drop-shadow(0 0 ${14*warm}px #FF9A4A)`;
 const P={ice:night?1-iv:1-ice(),wipe:night?1-iv:1-wa,temp:cl((A.T-COLD)/(WARM-COLD)),go:A.lamp};
 for(const b of $('keys').children){const m=b.dataset.mode;b.className=(S.mode==m?'on ':'')+(DONE[m]()&&!night?'got':'');b.firstElementChild.style.setProperty('--p',P[m].toFixed(3))}
}
const fit=()=>{const k=Math.min(innerWidth/W,innerHeight/Hh);app.style.transform=`translate(${(innerWidth-W*k)/2}px,${(innerHeight-Hh*k)/2}px) scale(${k})`};addEventListener('resize',fit);fit();
go('ice');window.appReady=Promise.all([Scene.init($('cv')).catch(()=>false),document.fonts.ready]).then(([ok])=>{if(!ok)$('scene').className='still';last=performance.now();requestAnimationFrame(function tick(n){step(Math.min(.05,Math.max(0,(n-last)/1000)));last=n;draw();requestAnimationFrame(tick)})});
const MOOD=[[86,128,190],[255,148,74]];window.appMood=()=>{const a=ss(COLD,WARM,A.T);return MOOD[0].map((v,i)=>Math.round(mix(v,MOOD[1][i],a)))};
window.appState=()=>({mode:S.mode,num:$('num').textContent,m:+A.m.toFixed(2),w:+S.w.toFixed(2),T:+A.T.toFixed(1),lamp:+A.lamp.toFixed(2),night});
})();
