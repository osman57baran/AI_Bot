// Kıvı bölüm parçası üreteci: her çağrıda parametreleri rastgele, özgün bir parça üretir.
// Satırlar 16 yüksekliğinde; zemin yüzeyi 12. satır, oyuncu 11. satırda durur.
'use strict';
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[Math.floor(r()*a.length)];

class Grid{
  constructor(w,ceil,lava){this.w=w;this.ceil=ceil;this.lava=lava;this.g=[];for(let y=0;y<16;y++)this.g.push(Array(w).fill(y>=12||y<ceil?'#':'.'));this.star=null;}
  set(x,y,c){if(x>=0&&x<this.w&&y>=0&&y<16)this.g[y][x]=c;}
  get(x,y){return this.g[y][x];}
  rect(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)this.set(x,y,c);}
  pit(x0,x1){if(this.lava){this.rect(x0,12,x1,12,'~');this.rect(x0,13,x1,15,'#');}else this.rect(x0,12,x1,15,'.');}
  coin(x,y){if(this.get(x,y)==='.')this.set(x,y,'c');}
  rows(){return this.g.map(r=>r.join(''));}
}

// Her desen: (r, d, G-oluşturucu) => Grid. d: zorluk 0..1. starOK: yıldız koyulacak mı.
const P={};
P.gaps=(r,d,mk,st)=>{const n=ri(r,2,3);const ws=[];for(let i=0;i<n;i++)ws.push(ri(r,2,3+Math.round(3*d)));const isl=[];for(let i=0;i<n-1;i++)isl.push(ri(r,2,4));
  const W=2+ws.reduce((a,b)=>a+b,0)+isl.reduce((a,b)=>a+b,0)+2;const g=mk(W);let x=2;let best=0,bx=0;
  for(let i=0;i<n;i++){g.pit(x,x+ws[i]-1);for(let k=1;k<ws[i]-1;k++)g.coin(x+k,9);if(ws[i]>best){best=ws[i];bx=x+Math.floor(ws[i]/2);}x+=ws[i];
    if(i<n-1){const h=r()<0.5?ri(r,1,2):0;if(h)g.rect(x,12-h,x+isl[i]-1,11,'B');x+=isl[i];}}
  if(st)g.star=[bx,7-Math.round(r())];return g;};
P.stairs=(r,d,mk,st)=>{const n=ri(r,3,5);const W=4+n*3+ri(r,2,5);const g=mk(W);let x=2,h=0,top=0,tx=0;
  for(let i=0;i<n;i++){h=Math.min(h+ri(r,1,2+Math.round(d)),7);const w=ri(r,2,3);g.rect(x,12-h,x+w-1,11,pick(r,['B','#']));if(h>top){top=h;tx=x;}x+=w;if(r()<0.3+0.4*d&&i<n-1){x+=ri(r,1,2);}}
  const drop=x;if(r()<0.5+d*0.4){const pw=Math.min(W-2-drop,ri(r,2,4));if(pw>0)g.pit(drop,drop+pw-1);}
  if(st)g.star=[tx,Math.max(g.ceil+1,12-top-3)];g.coin(tx+1,12-top-1);return g;};
P.platforms=(r,d,mk,st)=>{const n=ri(r,3,4);const W=4+n*ri(r,4,5)+1;const g=mk(W);g.pit(2,W-3);let x=3;let hi=99,hx=0;
  for(let i=0;i<n&&x+2<W-3;i++){const y=ri(r,Math.max(g.ceil+3,7),10);g.rect(x,y,x+2,y,'-');g.coin(x+1,y-1);if(y<hi){hi=y;hx=x+1;}x+=ri(r,4,5);}
  if(st)g.star=[hx,hi-ri(r,3,4)];return g;};
P.springWall=(r,d,mk,st)=>{const h=ri(r,5,Math.min(8,9-mk.ceil/3*2));const dist=ri(r,2,3),th=ri(r,2,4);const W=2+1+dist+th+ri(r,3,5);const g=mk(W);
  g.set(2,11,'S');const wx=3+dist;g.rect(wx,12-h,wx+th-1,11,'#');if(r()<0.4+d*0.4){g.rect(wx+th,11,Math.min(W-3,wx+th+2),11,'^');}
  if(st)g.star=[wx+Math.floor(th/2),Math.max(g.ceil,12-h-ri(r,2,4))];g.coin(wx,12-h-1);return g;};
P.spikes=(r,d,mk,st)=>{const L=ri(r,7,10+Math.round(6*d));const W=L+4;const g=mk(W);g.rect(2,11,1+L,11,'^');let x=2+ri(r,2,4);let hx=0,hy=12;
  while(x<1+L-1){const w=ri(r,1,2),h=ri(r,1,3);g.rect(x,12-h,x+w-1,11,'B');if(12-h<hy){hy=12-h;hx=x;}g.coin(x,12-h-1);x+=w+ri(r,3,4+Math.round(d));}
  if(st)g.star=[hx,Math.max(g.ceil,hy-ri(r,3,4))];return g;};
P.walkers=(r,d,mk,st)=>{const W=ri(r,12,18);const g=mk(W);const n=ri(r,2,3+Math.round(d));for(let i=0;i<n;i++)g.set(ri(r,4,W-3),11,'e');
  const px=ri(r,3,W-8),pw=ri(r,3,5),py=ri(r,7,9);g.rect(px,py,px+pw-1,py,pick(r,['B','-']));for(let k=0;k<pw;k++)g.coin(px+k,py-1);
  if(r()<0.5){const p0=ri(r,3,W-6);g.pit(p0,p0+1);for(let y=11;y>=0;y--)if(g.get(p0,y)==='e')g.set(p0,y,'.');for(let y=11;y>=0;y--)if(g.get(p0+1,y)==='e')g.set(p0+1,y,'.');}
  if(st)g.star=[px+Math.floor(pw/2),py-ri(r,3,4)];return g;};
P.flyers=(r,d,mk,st)=>{const pw=ri(r,4,5+Math.round(2*d));const W=pw+ri(r,6,9);const g=mk(W);const p0=ri(r,3,W-pw-3);g.pit(p0,p0+pw-1);
  const n=ri(r,1,2);for(let i=0;i<n;i++)g.set(p0+ri(r,0,pw-1),ri(r,7,9),'f');for(let k=0;k<pw;k+=2)g.coin(p0+k,10);
  if(st)g.star=[p0+Math.floor(pw/2),ri(r,4,6)];return g;};
P.shaft=(r,d,mk,st)=>{const h=ri(r,5,Math.min(9,12-mk.ceil-2));const gap=ri(r,2,3+(d<0.5?1:0));const th=ri(r,4,7);const W=2+1+gap+th+3;const g=mk(W);
  const bx=2,wx=3+gap;g.rect(bx,12-h+1,bx,11,'B');g.rect(wx,12-h,wx+th-1,11,'#');
  if(d>0.35){const ns=ri(r,1,1+Math.round(2*d));for(let i=0;i<ns;i++){const y=ri(r,12-h+1,10);if(r()<0.5){if(g.get(wx-1,y)==='.'&&gap>2)g.set(wx-1,y,'L');}else if(g.get(bx+1,y)==='.'&&gap>2)g.set(bx+1,y,'R');}}
  if(st)g.star=[wx+ri(r,1,th-2),Math.max(g.ceil,12-h-ri(r,1,3))];g.coin(wx+th-1,12-h-1);return g;};
P.crack=(r,d,mk,st)=>{const W=ri(r,14,18);const g=mk(W);const n=ri(r,1,2);let x=4;
  for(let i=0;i<n;i++){const h=ri(r,2,3);g.rect(x,12-h,x,11,'C');g.rect(x,Math.max(g.ceil,12-h-7),x,12-h-1,'B');x+=ri(r,4,6);if(x>W-4)break;}
  // gizli cep: yıldız iki çatlak taşın ardında
  const pkx=Math.min(x,W-6);if(st||r()<0.5){g.rect(pkx,6,pkx+4,6,'B');g.rect(pkx,8,pkx+4,8,'B');g.set(pkx,7,'B');g.set(pkx+4,7,'C');g.coin(pkx+1,7);if(st)g.star=[pkx+2,7];else g.coin(pkx+2,7);g.rect(pkx,9,pkx+4,9,'-');}
  return g;};
P.crystal=(r,d,mk,st)=>{const n=ri(r,1,d<0.3?2:3);const sp=ri(r,3,4);const pw=sp*n+3+(sp===3?1:0);const W=pw+6;const g=mk(W);const p0=3;g.pit(p0,p0+pw-1);
  const spike=!mk.lava&&r()<0.5;if(spike){g.rect(p0,12,p0+pw-1,15,'#');g.rect(p0,11,p0+pw-4,11,'^');}
  const row=ri(r,8,9);for(let i=0;i<n;i++)g.set(p0+3+i*sp,row,'D');if(st)g.star=[p0+3+Math.floor((n-1)/2)*sp+(n%2?0:2),row-1];return g;};
P.crumble=(r,d,mk,st)=>{const pw=ri(r,6,9+Math.round(3*d));const W=pw+6;const g=mk(W);const p0=3;g.pit(p0,p0+pw-1);const v=ri(r,0,2);
  if(v===0){const y=ri(r,10,11);g.rect(p0,y,p0+pw-1,y,'X');for(let k=1;k<pw;k+=2)g.coin(p0+k,y-1);if(st)g.star=[p0+Math.floor(pw/2),y-4];}
  else if(v===1){let x=p0,y=11;let hy=11,hx=p0;while(x<p0+pw-1){g.rect(x,y,x+1,y,'X');if(y<hy){hy=y;hx=x;}x+=ri(r,3,4);y=Math.max(g.ceil+3,Math.min(11,y+ri(r,-2,1)));}if(st)g.star=[hx,hy-3];}
  else{let x=p0;while(x<p0+pw-1){const w=ri(r,1,2);g.rect(x,11,x+w-1,11,'X');x+=w+ri(r,1,2);}g.coin(p0+2,8);if(st)g.star=[p0+Math.floor(pw/2),8];}
  return g;};
P.moverH=(r,d,mk,st)=>{const pw=ri(r,8,10);const W=pw+6;const g=mk(W);const p0=3;g.pit(p0,p0+pw-1);const y=ri(r,10,11);g.set(p0,y,'H');
  for(let k=2;k<pw;k+=2)g.coin(p0+k,y-2);if(st)g.star=[p0+ri(r,3,pw-3),y-ri(r,4,5)];if(d>0.5&&r()<0.5)g.set(p0+Math.floor(pw/2),Math.max(g.ceil+1,y-6),'f');return g;};
P.moverU=(r,d,mk,st)=>{const h=ri(r,6,8);const W=ri(r,12,15);const g=mk(W);const ux=3;g.set(ux,11,'U');const wx=ux+2+ri(r,0,1);
  g.rect(wx,12-h,W-4,11,'#');if(st)g.star=[wx+ri(r,1,3),Math.max(g.ceil,12-h-3)];g.coin(wx+1,12-h-1);return g;};
P.saws=(r,d,mk,st)=>{const W=ri(r,13,18);const g=mk(W);const n=ri(r,2,3);let x=4;let sx=4;
  for(let i=0;i<n&&x<W-3;i++){const t=pick(r,d<0.3?['o','O']:['o','O','Q']);const y=t==='Q'?ri(r,8,9):t==='O'?ri(r,10,11):11;g.set(x,y,t);if(t==='o'&&r()<0.5){g.rect(x-1,9,x+1,9,'-');g.coin(x,8);}sx=x;x+=ri(r,4,6);}
  if(r()<0.4+d*0.3){const p0=ri(r,5,W-5);g.pit(p0,p0+1);for(let y=0;y<12;y++)for(const q of[p0,p0+1])if('oOQ'.includes(g.get(q,y)))g.set(q,y,'.');}
  if(st)g.star=[sx,ri(r,6,7)];return g;};
P.blink=(r,d,mk,st)=>{const pw=ri(r,9,13+Math.round(3*d));const W=pw+6;const g=mk(W);const p0=3;g.pit(p0,p0+pw-1);let x=p0,a=r()<0.5;const y=ri(r,10,11);
  while(x<p0+pw){const w=Math.min(ri(r,2,4),p0+pw-x);g.rect(x,y,x+w-1,y,a?'Y':'Z');a=!a;x+=w;}
  if(st)g.star=[p0+Math.floor(pw/2),y-4];for(let k=1;k<pw;k+=3)g.coin(p0+k,y-1);return g;};
P.cannon=(r,d,mk,st)=>{const W=ri(r,14,18);const g=mk(W);const rows=d>0.5?[11,ri(r,8,9)]:[11];for(const y of rows)g.set(W-1,y,'<');
  const px=ri(r,4,W-7);const py=ri(r,8,9);if(!rows.includes(py))g.rect(px,py,px+2,py,'-');
  g.rect(W-3,11,W-2,11,'.');if(st)g.star=[px+1,py-3];g.coin(px+1,py-1);
  // çıkış: topun üstünden geç — sağ kenar duvar 1 sütun; arkasını boş bırak
  return g;};
P.lavaPool=(r,d,mk,st)=>{const pw=ri(r,8,11+Math.round(3*d));const W=pw+6;const g=mk(W);const p0=3;g.rect(p0,12,p0+pw-1,12,'~');let x=p0+ri(r,2,3);let hy=12,hx=x;
  while(x<p0+pw-2){const h=ri(r,1,3);g.rect(x,12-h+1,x,12,'B');g.coin(x,12-h-1);if(12-h<hy){hy=12-h;hx=x;}x+=ri(r,3,4);}
  for(let k=0;k<ri(r,1,2);k++){const bx=ri(r,p0+1,p0+pw-2);if(g.get(bx,12)==='~')g.set(bx,12,'b');}
  if(st)g.star=[hx,hy-ri(r,3,4)];return g;};
P.jets=(r,d,mk,st)=>{const n=ri(r,2,4);const sp=ri(r,3,5);const W=4+n*sp+2;const g=mk(W);for(let i=0;i<n;i++){const x=3+i*sp;g.set(x,11,'J');}
  if(r()<0.5){g.rect(3+sp-1,8,3+sp*2-2,8,'-');}if(st)g.star=[3+sp*Math.floor(n/2),ri(r,7,8)];for(let i=0;i<n;i++)g.coin(4+i*sp,10);return g;};
P.ceilSpike=(r,d,mk,st)=>{const L=ri(r,8,12);const W=L+4;const g=mk(W);g.rect(2,7,1+L,8,'B');g.rect(2,9,1+L,9,'v');
  const n=ri(r,1,2);for(let i=0;i<n;i++){const x=ri(r,4,L-1);g.set(x,11,pick(r,['e','C']));if(g.get(x,11)==='C')g.set(x,10,'C');}
  for(let k=3;k<L;k+=2)g.coin(k,10);if(st)g.star=[ri(r,4,L),Math.max(g.ceil,ri(r,4,5))];return g;};
P.updash=(r,d,mk,st)=>{const h=ri(r,5,6);const W=ri(r,10,13);const g=mk(W);const wx=ri(r,4,5);g.rect(wx,12-h,W-4,11,'#');
  if(st)g.star=[wx+2,Math.max(g.ceil,12-h-2)];g.coin(wx+1,12-h-1);return g;};

const POOLS={
  0:['gaps','stairs','platforms','springWall','spikes','walkers','flyers','updash'],
  1:['gaps','crack','crystal','crumble','moverH','moverU','walkers','ceilSpike','stairs','spikes','platforms'],
  2:['shaft','crystal','crumble','walkers','spikes','springWall','gaps','updash','platforms','stairs'],
  3:['flyers','moverH','moverU','crystal','updash','shaft','platforms','crumble','spikes','walkers'],
  4:['saws','blink','cannon','shaft','crumble','platforms','moverH','saws','blink'],
  5:['saws','blink','cannon','shaft','crystal','crumble','moverH','flyers','spikes','ceilSpike','moverU'],
  6:['lavaPool','jets','crystal','moverH','crumble','platforms','shaft','lavaPool','jets','saws'],
  7:['gaps','spikes','walkers','crumble','platforms','crystal','stairs','flyers','saws','moverH','updash'],
  8:['platforms','springWall','moverH','moverU','flyers','crystal','updash','gaps','blink','crumble','cannon'],
  9:['neonRoof','blink','cannon','flyers','walkers','moverH','saws','updash','gaps','spikes','crumble'],
  10:['portalWall','portalGap','portalUp','blink','cannon','moverU','platforms','saws','springWall','portalWall','portalGap'],
  11:['blink','cannon','flyers','walkers','moverH','moverU','crumble','platforms','saws','spikes','updash','gaps'],
  14:['lavaPool','kIzgara','jets','kBoru','crack','ceilSpike','crumble','moverH','shaft','kSal','cannon','crystal','saws'],
  15:['sKapi','sMayin','sTunel','sAkinti','sYilan','sTop','sAnali','sCatlak','sBlink','sMercan'],
  16:['lDolap','lTrambolin','lTren','lBalon','lCadir','lAraba','blink','cannon','moverU','saws','updash','crumble','springWall'],
  17:['cEjder','cBambu','cFener','cDuvar','cTeras','cCati','cFisek','blink','updash','saws','moverU'],
  19:['uHalka','uMerdiven','uSelale','uTeras','uKemer','uArp','uCan','uSutun','blink','moverU','updash','crystal'],
  18:['hZincir','hKopru','hKazan','hSutun','hKapan','hMerdiven','hCark','lavaPool','jets','blink','moverU'],
  12:['stairs','flyers','springWall','moverH','crumble','platforms','updash','walkers','gaps','cannon','moverU'],
};
P.portalWall=(r,d,mk,st)=>{const th=ri(r,2,3),pre=ri(r,3,5),post=ri(r,3,5);const W=pre+1+th+post+2;const g=mk(W);const wx=pre+2;
  g.rect(wx,mk.ceil,wx+th-1,11,'#');g.set(pre,11,'p');const qx=wx+th+ri(r,1,2);g.set(qx,11,'q');
  if(d>0.5&&r()<0.6)g.rect(qx+2,11,Math.min(W-2,qx+3),11,'^');
  if(st)g.star=[Math.max(1,pre-2),ri(r,7,9)];for(let k=1;k<pre;k++)g.coin(k,10);return g;};
P.portalGap=(r,d,mk,st)=>{const pw=ri(r,9,11+Math.round(3*d));const W=pw+8;const g=mk(W);const p0=4;g.pit(p0,p0+pw-1);g.set(p0-2,11,'p');g.set(p0+pw+1,11,'q');
  if(r()<0.5+d*0.3){const fx=p0+Math.floor(pw/2);g.set(fx,ri(r,7,9),'f');}
  if(st)g.star=[p0+Math.floor(pw/2),ri(r,4,6)];for(let k=p0+2;k<p0+pw-1;k+=3)g.coin(k,ri(r,8,9));return g;};
P.portalUp=(r,d,mk,st)=>{const h=ri(r,7,8);const tw=ri(r,5,7);const pre=ri(r,3,4);const W=pre+2+tw+3;const g=mk(W);const bx=pre+2;
  g.rect(bx,Math.max(mk.ceil+3,12-h),bx+tw-1,11,'#');const top=Math.max(mk.ceil+3,12-h);g.set(pre,11,'p');g.set(bx+1,top-1,'q');
  if(d>0.55&&tw>=6)g.set(bx+tw-2,top-1,'^');
  if(st)g.star=[bx+Math.floor(tw/2),top-2];for(let k=bx+2;k<bx+tw-1;k++)g.coin(k,top-1);return g;};
P.neonRoof=(r,d,mk,st)=>{const n=ri(r,3,4);const W0=[];let W=3;for(let i=0;i<n;i++){const w=ri(r,3,5),gap=ri(r,2,3+Math.round(d*2));W0.push([W,w,gap]);W+=w+gap;}W+=3;const g=mk(W);
  for(const[x,w,gap]of W0){const h=ri(r,0,3);if(h)g.rect(x,12-h,x+w-1,11,'#');g.pit(x+w,x+w+gap-1);g.coin(x+Math.floor(w/2),12-h-2);}
  if(st){const[x,w]=W0[ri(r,0,n-1)];g.star=[x+Math.floor(w/2),5];}return g;};
/* kanalizasyon */
P.kIzgara=(r,d,mk,st)=>{const pw=ri(r,11,14+Math.round(3*d));const W=pw+6;const g=mk(W);g.pit(3,pw+2);let x=5,y=10,a=0;let hx=x,hy=y;while(x<pw+1){const w=ri(r,1,3);g.rect(x,y,x+w-1,y,a++%2?'X':'-');g.coin(x,y-1);if(y<hy){hy=y;hx=x;}x+=w+ri(r,2,3+Math.round(d));y=Math.max(7,Math.min(11,y+ri(r,-2,2)));}
  g.set(3+Math.floor(pw/2),Math.min(6,hy-2),r()<0.5?'Q':'O');if(st)g.star=[hx,hy-3];return g;};
P.kBoru=(r,d,mk,st)=>{const n=ri(r,3,4),sp=ri(r,4,5),W=5+n*sp;const g=mk(W);g.rect(2,mk.ceil,W-3,7,'B');for(let i=0;i<n;i++){const x=3+i*sp;if(i%2)g.pit(x,x+1);else g.set(x,11,'J');if(r()<0.5)g.set(x+2,8,'v');g.coin(x+2,10);}
  if(st){const x=3+ri(r,1,n-1)*sp+1;g.rect(x-1,5,x+1,7,'.');g.star=[x,5];}return g;};
P.kSal=(r,d,mk,st)=>{const pw=ri(r,9,12);const W=pw+6;const g=mk(W);g.pit(3,pw+2);g.set(4,ri(r,10,11),'H');const a=ri(r,6,8);g.rect(a,mk.ceil,a+2,ri(r,5,6),'B');g.set(a+1,7,'v');if(r()<0.6)g.set(pw,ri(r,6,8),'f');if(st)g.star=[a+4,ri(r,5,7)];for(let k=6;k<pw;k+=3)g.coin(k,9);return g;};
/* su altı: hep yüzülür, engel geçişlerdir */
P.sKapi=(r,d,mk,st)=>{const n=ri(r,3,4),W=4+n*6;const g=mk(W);let py=ri(r,4,8);for(let i=0;i<n;i++){const x=3+i*6,gh=d>0.8?2:3;const y=Math.max(mk.ceil+1,Math.min(10-gh,i%2?ri(r,7,8):ri(r,3,4)));g.rect(x,mk.ceil,x+1,y-1,'#');g.rect(x,y+gh,x+1,11,'#');if(r()<d&&y-2>=mk.ceil&&gh>2){g.rect(x,y+gh,x+1,y+gh,'^');}g.coin(x,y+1);g.coin(x+1,y+1);py=y;}
  if(st){const i=ri(r,0,n-2);g.star=[3+i*6+4,r()<0.5?mk.ceil:11];}return g;};
P.sMayin=(r,d,mk,st)=>{const n=ri(r,4,5),W=5+n*4;const g=mk(W);for(let i=0;i<n;i++){const x=4+i*4;const k=pick(r,['o','o','Q','O']);if(k==='o'){const y=ri(r,3,6);g.set(x,y,'o');g.set(x+ri(r,0,1),y+ri(r,4,5),'o');}else g.set(x,ri(r,5,8),k);g.coin(x+2,ri(r,3,10));}
  if(st)g.star=[4+ri(r,1,n-2)*4+1,ri(r,4,9)];return g;};
P.sTunel=(r,d,mk,st)=>{const W=ri(r,17,21);const g=mk(W);g.rect(2,mk.ceil,W-3,11,'#');let y=ri(r,5,8),x=2;const gh=3;let sx=0,sy=0;while(x<W-2){const w=Math.min(ri(r,3,4),W-2-x);g.rect(x,y,x+w-1,y+gh-1,'.');if(x>2&&w>2&&r()<0.35+d*0.4){if(r()<0.5)g.set(x+1,y+gh-1,'^');else g.set(x+1,y,'v');}g.coin(x+w-1,y+1);if(x>5&&!sx){sx=x+1;sy=y;}x+=w;const ny=Math.max(mk.ceil+1,Math.min(9,y+pick(r,[-2,-1,1,2])));if(x<W-2)g.rect(x-1,Math.min(y,ny),x-1,Math.max(y,ny)+gh-1,'.');y=ny;}
  if(st){g.rect(sx,sy-2,sx,sy-1,'.');g.star=[sx,sy-2];}return g;};
P.sAkinti=(r,d,mk,st)=>{const W=ri(r,15,18);const g=mk(W);const a=ri(r,4,5);g.rect(a+3,5,a+5,11,'#');g.rect(a,3,a+2,11,'A');g.rect(a-1,mk.ceil,a+2,mk.ceil,'v');g.rect(a+3,mk.ceil,a+3,mk.ceil,'v');const b=a+8;g.rect(b,mk.ceil,b+1,8,'#');g.rect(b-2,11,b-1,11,'^');g.coin(a+1,6);g.coin(a+4,4);if(st)g.star=[a+7,r()<0.5?3:9];if(d>0.6&&b+4<W)g.set(b+3,ri(r,5,8),'o');return g;};
P.sYilan=(r,d,mk,st)=>{const n=ri(r,3,4),sp=ri(r,4,5),W=4+n*sp+2;const g=mk(W);const u=r()<0.5?0:1;for(let i=0;i<n;i++){const x=3+i*sp;if((i+u)%2){g.rect(x,mk.ceil,x,ri(r,8,9),'#');if(r()<d)g.rect(x-1,ri(r,3,5),x-1,6,'L');}else{g.rect(x,ri(r,4,5),x,11,'#');if(r()<d)g.rect(x+1,8,x+1,ri(r,9,10),'R');}g.coin(x+2,ri(r,4,9));}
  if(st){const i=ri(r,0,n-2);g.star=[3+i*sp+2,(i+u)%2?mk.ceil:11];}return g;};
P.sTop=(r,d,mk,st)=>{const W=ri(r,15,18);const g=mk(W);const ys=d>0.7?[3,7,10]:[4,9];for(const y of ys)g.set(W-1,y,'<');for(let i=0;i<2;i++){const x=4+i*5,y=ri(r,4,8);g.rect(x,y,x+1,y+1,'B');g.coin(x-1,y);}if(st)g.star=[ri(r,6,W-6),pick(r,[2,11])];return g;};
P.sAnali=(r,d,mk,st)=>{const W=ri(r,14,18);const g=mk(W);const n=ri(r,3,4+Math.round(d));for(let i=0;i<n;i++)g.set(3+Math.floor(i*(W-6)/n)+ri(r,0,1),ri(r,3,10),'f');g.rect(5,11,W-6,11,'^');const x=ri(r,6,W-7);g.set(x,ri(r,5,8),'o');if(st)g.star=[x+1,ri(r,9,10)];for(let k=4;k<W-3;k+=3)g.coin(k,ri(r,4,9));return g;};
P.sCatlak=(r,d,mk,st)=>{const W=ri(r,14,17);const g=mk(W);const x=ri(r,5,6),y=ri(r,4,8);g.rect(x,mk.ceil,x,11,'#');g.rect(x,y,x,y+1,'C');const q=x+4;const u=r()<0.5;g.rect(q,u?mk.ceil:8,q+4,u?5:11,'#');g.rect(q+1,u?3:9,q+3,u?4:10,'.');g.rect(q,u?3:9,q,u?4:10,'C');g.coin(q+1,u?4:10);if(st)g.star=[q+3,u?3:10];if(d>0.6)g.set(q+2,u?9:4,'O');return g;};
P.sBlink=(r,d,mk,st)=>{const n=ri(r,3,4),sp=ri(r,3,4),W=5+n*sp+1;const g=mk(W);let a=r()<0.5;for(let i=0;i<n;i++){const x=4+i*sp;g.rect(x,mk.ceil,x,11,a?'Y':'Z');a=!a;g.coin(x+1,ri(r,4,9));}if(d>0.6)g.rect(5,11,4+(n-1)*sp-1,11,'^');for(let i=0;i<n;i++){const x=4+i*sp;if(g.get(x,11)==='^')g.set(x,11,'B');}if(st)g.star=[4+sp+1,ri(r,3,9)];return g;};
P.sMercan=(r,d,mk,st)=>{const W=ri(r,15,19);const g=mk(W);g.rect(3,11,W-4,11,'^');g.rect(3,mk.ceil,W-4,mk.ceil,'v');let hx=6;for(let x=5;x<W-5;x+=ri(r,4,5)){const h=ri(r,1,3);if(r()<0.5){g.rect(x,mk.ceil,x+1,mk.ceil+h+1,'#');g.rect(x,mk.ceil+h+2,x+1,mk.ceil+h+2,'v');}else{g.rect(x,11-h-1,x+1,11,'#');g.rect(x,11-h-2,x+1,11-h-2,'^');}hx=x;g.coin(x+3,ri(r,5,8));}if(st)g.star=[Math.min(W-4,hx+2),pick(r,[4,9])];return g;};
/* lunapark */
P.lDolap=(r,d,mk,st)=>{const W=19;const g=mk(W);g.pit(3,W-4);const x=9,y=ri(r,7,8);g.set(x,y,'W');for(const k of[-5,5])g.coin(x+k,y);g.coin(x,y-4);if(st)g.star=[x,Math.max(1,y-5)];if(d>0.75)g.set(W-4,ri(r,5,6),'f');return g;};
P.lTrambolin=(r,d,mk,st)=>{const n=ri(r,2,3),W=6+n*7;const g=mk(W);g.rect(3,11,W-4,11,'^');let hx=0,hy=12;for(let i=0;i<n;i++){const x=4+i*7,h=ri(r,1,2);g.rect(x,12-h,x+1,11,'B');g.set(x,11-h,'S');g.set(x+1,11-h,'S');if(i<n-1){const w=ri(r,4,6);g.rect(x+4,12-w,x+4,11,'#');}if(12-h<hy){hy=12-h;hx=x;}g.coin(x,11-h-4);}if(st)g.star=[hx,Math.max(1,hy-ri(r,7,8))];return g;};
P.lTren=(r,d,mk,st)=>{const W=22;const g=mk(W);g.pit(3,W-4);const y=ri(r,9,10);g.set(3,y,'H');g.set(11,y-ri(r,0,2),'H');g.set(ri(r,9,11),ri(r,4,6),'Q');if(d>0.6)g.set(16,ri(r,5,6),'f');for(let k=5;k<18;k+=3)g.coin(k,y-2);if(st)g.star=[ri(r,6,14),y-4];return g;};
P.lBalon=(r,d,mk,st)=>{const n=ri(r,3,4),W=8+n*4;const g=mk(W);g.pit(3,W-4);let y=9,hx=6,hy=9;for(let i=0;i<n;i++){const x=6+i*4;y=Math.max(5,Math.min(9,y+ri(r,-1,1)));g.set(x,y,i%2?'f':'D');if(y<hy){hy=y;hx=x;}g.coin(x+2,y-1);}if(st)g.star=[hx,Math.max(1,hy-3)];return g;};
P.lCadir=(r,d,mk,st)=>{const n=ri(r,3,4),W=6+n*5;const g=mk(W);g.pit(3,W-4);let a=r()<0.5,y=11,hx=4;for(let i=0;i<n;i++){const x=4+i*5;g.rect(x,y,x+2,y,a?'Y':'Z');a=!a;hx=x+1;g.coin(x+1,y-1);if(i<n-1)y=Math.max(6,y-ri(r,-1,2));y=Math.min(11,y);}if(st)g.star=[hx-5,Math.max(1,y-4)];return g;};
P.lAraba=(r,d,mk,st)=>{const W=ri(r,17,20);const g=mk(W);g.rect(3,10,4,11,'B');g.rect(W-5,10,W-4,11,'B');const n=ri(r,3,4);for(let i=0;i<n;i++)g.set(6+Math.floor(i*(W-12)/n)+1,11,'e');const x=ri(r,7,W-10);g.rect(x,8,x+2,8,pick(r,['X','-']));g.set(x+1,5,'o');g.coin(x,7);g.coin(x+2,7);if(st)g.star=[x+1,3];return g;};
/* çin diyarı */
P.cEjder=(r,d,mk,st)=>{const n=ri(r,4,5),W=7+n*3+2;const g=mk(W);g.pit(3,W-4);const y=ri(r,9,10);for(let i=0;i<n;i++)g.set(5+i*3,y,'E');for(let i=0;i<n;i++)g.coin(5+i*3,y-3);if(d>0.6)g.set(5+ri(r,1,n-2)*3+1,ri(r,3,4),r()<0.5?'f':'o');if(st)g.star=[5+ri(r,1,n-1)*3,Math.max(1,y-ri(r,5,6))];return g;};
P.cBambu=(r,d,mk,st)=>{const n=ri(r,3,4),sp=ri(r,4,5),W=5+n*sp+2;const g=mk(W);g.rect(3,11,W-4,11,'^');let hx=0,hy=12;for(let i=0;i<n;i++){const x=4+i*sp,h=ri(r,3,4+Math.round(d*2));g.rect(x,12-h,x,11,'#');if(i&&r()<d*0.6&&h>3)g.set(x-1,11-ri(r,1,h-2),'L');if(12-h<hy){hy=12-h;hx=x;}g.coin(x,11-h);}if(st)g.star=[hx,Math.max(1,hy-ri(r,3,4))];return g;};
P.cFener=(r,d,mk,st)=>{const n=ri(r,5,6),W=6+n*3;const g=mk(W);g.pit(3,W-4);let y=ri(r,9,10),hx=5,hy=y;for(let i=0;i<n;i++){const x=4+i*3;g.set(x,y,'X');if(r()<0.4)g.set(x+1,y,'X');if(y<hy){hy=y;hx=x;}g.coin(x,y-2);y=Math.max(5,Math.min(11,y+pick(r,[-2,-1,-1,1,2])));}if(d>0.65)g.set(3+Math.floor((W-6)/2),Math.max(1,hy-3),'f');if(st)g.star=[hx,Math.max(1,hy-4)];return g;};
P.cDuvar=(r,d,mk,st)=>{const W=ri(r,17,20);const g=mk(W);const h=ri(r,2,3);g.rect(3,12-h,W-4,11,'B');for(let x=3;x<=W-4;x+=4)g.set(x,11-h,'B');const k=ri(r,7,9);g.rect(k,11-h-2,k+1,11-h,'B');g.set(W-4,11-h,'<');g.set(k+3,11-h,'^');if(d>0.6)g.set(k+5,8-h,'f');g.pit(1,1);for(let x=5;x<W-5;x+=3)g.coin(x,9-h);g.set(1,12,'.');if(st)g.star=[k,Math.max(1,6-h)];return g;};
P.cTeras=(r,d,mk,st)=>{const n=ri(r,3,4),w=4,W=4+(n*2-1)*w;const g=mk(W);for(let i=0;i<n*2-1;i++){const q=i<n?i+1:n*2-1-i,h=q*2-1,x=2+i*w;g.rect(x,12-h,x+w-1,11,'#');if(i&&i!==n-1&&r()<0.35+d*0.5)g.set(x+(i<n?2:1),11-h,pick(r,['^','e']));else g.coin(x+1,10-h);}const x=2+(n-1)*w,y=12-(n*2-1);if(st)g.star=[x+1,Math.max(1,y-ri(r,4,5))];if(d>0.6)g.set(x+w+1,Math.max(1,y-1),'o');return g;};
P.cCati=(r,d,mk,st)=>{const n=3,W=ri(r,17,19);const g=mk(W);g.rect(3,11,W-4,11,'^');const c=Math.floor(W/2);for(let i=0;i<n;i++){const q=5-i*2,y=9-i*3;g.rect(c-q,y,c+q,y,'-');g.coin(c-q,y-1);g.coin(c+q,y-1);if(i<2)g.set(c+(r()<0.5?-2:2),y-1,i?'o':(d>0.5?'^':'c'));}g.set(3,11,'B');if(st)g.star=[c,1];return g;};
P.cFisek=(r,d,mk,st)=>{const n=ri(r,3,4),sp=ri(r,3,4),W=6+n*sp;const g=mk(W);for(let i=0;i<n;i++){const x=3+i*sp;g.set(x,11,'J');g.coin(x+1,ri(r,8,10));if(d>0.5&&i<n-1&&r()<0.5)g.set(x+2,ri(r,5,6),'f');}g.set(W-2,ri(r,8,9),'<');if(st){const x=3+ri(r,0,n-2)*sp+1;g.rect(x-1,7,x+1,7,'-');g.star=[x,ri(r,4,5)];}return g;};
/* cehennem kapısı: z = tavandan sarkan zincirli salıncak */
P.hZincir=(r,d,mk,st)=>{const n=ri(r,2,3),W=9+n*8;const g=mk(W);g.pit(4,W-5);let hx=0;for(let i=0;i<n;i++){const x=8+i*8,y=ri(r,3,4);g.set(x,y,'z');g.coin(x,y+3);if(i&&d>0.55)g.set(x-4,ri(r,5,7),r()<0.5?'o':'f');hx=x;}if(st)g.star=[hx-ri(r,3,4),ri(r,3,4)];return g;};
P.hKopru=(r,d,mk,st)=>{const n=ri(r,3,4),W=6+n*6;const g=mk(W);g.pit(3,W-4);let hx=4;for(let i=0;i<n;i++){const x=3+i*6,y=ri(r,9,11);g.rect(x,y,x+ri(r,2,3),y,'X');g.coin(x+1,y-1);if(i&&r()<0.4+d*0.4)g.set(x-1,ri(r,5,7),pick(r,['Q','o','f']));hx=x+1;if(i===1&&n>3)g.rect(x,y,x+2,y,'B');}if(st)g.star=[hx-6,ri(r,5,6)];return g;};
P.hKazan=(r,d,mk,st)=>{const n=ri(r,2,3),W=6+n*8;const g=mk(W);g.pit(3,W-4);let hx=0,hy=12;for(let i=0;i<n;i++){const x=4+i*8,h=ri(r,1,2);g.rect(x,12-h,x+2,12,'B');g.set(x+1,11-h,'S');g.set(x,11-h,'.');const w=ri(r,4,6);g.rect(x+5,w,x+5,w,'-');g.rect(x+4,w,x+6,w,'-');g.coin(x+5,w-1);if(w<hy){hy=w;hx=x+5;}}g.rect(W-5,12,W-4,12,'#');if(d>0.6)g.set(9,ri(r,8,9),'f');if(st)g.star=[hx,Math.max(1,hy-3)];return g;};
P.hSutun=(r,d,mk,st)=>{const n=ri(r,4,5),W=5+n*4+1;const g=mk(W);g.pit(3,W-3);let y=ri(r,9,10),hx=0,hy=99;for(let i=0;i<n;i++){const x=4+i*4;g.rect(x,y,x+1,12,'#');if(i&&i<n-1&&r()<d*0.55)g.set(x,y-1,'J');else g.coin(x,y-1);if(y<hy){hy=y;hx=x;}y=Math.max(5,Math.min(11,y+pick(r,[-2,-1,1,2])));}if(st)g.star=[hx+2,Math.max(1,hy-3)];return g;};
P.hKapan=(r,d,mk,st)=>{const W=ri(r,17,20);const g=mk(W);g.rect(3,mk.ceil,W-4,6,'#');let a=r()<0.5,sx=6;for(let x=5;x<W-5;x+=4){if(a){g.rect(x,11,x+1,11,'^');}else{g.rect(x,7,x+1,7,'v');g.set(x,11,r()<d*0.6?'e':'c');}a=!a;g.coin(x+2,10);sx=x;}if(st){g.rect(sx-3,4,sx-1,6,'.');g.star=[sx-2,4];}return g;};
P.hMerdiven=(r,d,mk,st)=>{const n=ri(r,3,4),W=7+n*3+7;const g=mk(W);for(let i=0;i<n;i++){const h=(i+1)*2-(i>2?1:0);g.rect(3+i*3,12-h,5+i*3,11,'#');if(i&&r()<0.4+d*0.3)g.set(5+i*3,11-h,'^');else g.coin(4+i*3,10-h);}const x=3+n*3,t=12-(n*2-(n>3?1:0));g.pit(x,x+4);g.rect(x+2,t+3,x+3,t+3,'X');g.set(W-1,ri(r,8,10),'<');if(d>0.55)g.set(x+2,Math.max(2,t-2),'f');if(st)g.star=[x+3,Math.max(1,t-2)];return g;};
P.hCark=(r,d,mk,st)=>{const n=ri(r,2,3),W=7+n*6;const g=mk(W);g.pit(3,W-4);for(let i=0;i<n;i++){const x=5+i*6,y=ri(r,8,10);g.rect(x,y,x+2,y,i%2?'B':'-');g.coin(x+1,y-3);g.set(x+4,y-ri(r,1,3),i%2?'Q':'O');}if(st)g.star=[6+(n-1)*6,ri(r,4,5)];return g;};
/* cennet bahçesi: h = ışık halkası (içinden geçeni yukarı fırlatır) */
P.uHalka=(r,d,mk,st)=>{const n=ri(r,3,4),W=9+n*5;const g=mk(W);g.pit(3,W-5);let y=ri(r,9,10),hx=0,hy=99;for(let i=0;i<n;i++){const x=6+i*5;g.set(x,y,'h');g.coin(x,y-3);if(y<hy){hy=y;hx=x;}if(i&&r()<d*0.5)g.set(x-2,ri(r,3,4),'o');y=Math.max(7,Math.min(10,y+ri(r,-1,1)));}if(st)g.star=[hx,Math.max(1,hy-5)];return g;};
P.uMerdiven=(r,d,mk,st)=>{const n=ri(r,3,4),W=8+n*4+5;const g=mk(W);g.pit(3,W-6);let y=10,x=4;for(let i=0;i<n;i++){if(i%2)g.set(x+1,y,'h');else g.rect(x,y,x+1,y,i?'X':'-');g.coin(x+1,y-2);x+=4;y=Math.max(5,y-ri(r,1,2));}g.rect(x,y+1,x+2,y+1,'-');if(d>0.6)g.set(x+2,y,'^');if(st)g.star=[x+1,Math.max(1,y-3)];return g;};
P.uSelale=(r,d,mk,st)=>{const h=ri(r,7,8),th=ri(r,3,4),W=6+th+7;const g=mk(W);g.set(3,8,'h');const x=6;g.rect(x,12-h,x+th-1,11,'#');g.rect(x-1,11,x-1,11,'^');g.coin(3,5);g.coin(x+1,11-h);if(d>0.5)g.rect(x+th,11,x+th+2,11,'^');g.set(x+th+1,ri(r,7,8),d>0.7?'f':'c');if(st)g.star=[x+th-1,Math.max(1,12-h-ri(r,2,3))];return g;};
P.uTeras=(r,d,mk,st)=>{const n=ri(r,3,4),W=5+n*5+2;const g=mk(W);let hx=0,hy=99;for(let i=0;i<n;i++){const x=3+i*5,h=i%2?ri(r,3,4):ri(r,1,2);g.rect(x,12-h,x+2,11,'#');if(r()<0.35+d*0.4&&i)g.set(x+1,11-h,'e');else g.coin(x+1,10-h);if(i<n-1)g.rect(x+3,11,x+4,11,'^');if(12-h<hy){hy=12-h;hx=x+1;}}if(st)g.star=[hx,Math.max(1,hy-4)];return g;};
P.uKemer=(r,d,mk,st)=>{const n=2,W=8+n*8;const g=mk(W);g.pit(3,W-4);let sx=0,sy=0;for(let i=0;i<n;i++){const x=5+i*8,u=ri(r,5,6);g.set(x,10,'h');g.rect(x+3,mk.ceil,x+4,u-3,'B');g.rect(x+3,u+3,x+4,12,'B');g.coin(x+3,u);g.coin(x+4,u);if(d>0.65&&i)g.set(x+4,u-2,'v');sx=x;sy=u;}if(st)g.star=[sx,Math.max(1,sy-3)];return g;};
P.uArp=(r,d,mk,st)=>{const n=ri(r,3,4),W=8+n*4;const g=mk(W);g.pit(3,W-4);let a=r()<0.5;g.set(4,10,'h');for(let i=0;i<n;i++){const x=6+i*4,y=ri(r,8,10);g.rect(x,y,x+2,y,a?'Y':'Z');a=!a;g.coin(x+1,y-1);}if(d>0.6)g.set(8,ri(r,4,5),'Q');if(st)g.star=[8+ri(r,0,n-2)*4,ri(r,4,5)];return g;};
P.uCan=(r,d,mk,st)=>{const n=ri(r,3,4),W=7+n*5;const g=mk(W);g.pit(3,W-4);for(let i=0;i<n;i++){const x=5+i*5;if(i%2)g.set(x,ri(r,8,9),'f');else g.set(x,ri(r,9,10),'h');g.coin(x+2,ri(r,5,7));}g.rect(W-6,10,W-5,10,'-');if(st)g.star=[5+(n>3?2:1)*5-2,ri(r,3,5)];return g;};
P.uSutun=(r,d,mk,st)=>{const n=ri(r,3,4),W=5+n*5+1;const g=mk(W);g.pit(3,W-3);let hx=0,hy=99;for(let i=0;i<n;i++){const x=4+i*5,y=ri(r,6,10);g.rect(x,y,x,12,'#');g.rect(x-(i?1:0),y,x+1,y,'B');if(i<n-1&&r()<0.5)g.set(x+3,Math.min(10,y+1),'h');else if(i&&r()<d*0.6)g.set(x+3,ri(r,4,6),'o');g.coin(x,y-1);if(y<hy){hy=y;hx=x;}}if(st)g.star=[hx,Math.max(1,hy-4)];return g;};
// tek parça üret
function genChunk(name,seed,d,theme,ceil,withStar){const r=rng(seed);const lava=(theme===6||theme===14||theme===18)&&name!=='shaft'&&name!=='jets'&&name!=='saws';
  const mk=w=>new Grid(w,ceil,lava);mk.ceil=ceil;mk.lava=lava;const g=P[name](r,d,mk,withStar);
  if(withStar&&g.star){let [x,y]=g.star;y=Math.max(y,ceil);if(g.get(x,y)!=='.'&&g.get(x,y)!=='c'){/* yer dolu: yukarı kaydır */while(y>ceil&&!('.c'.includes(g.get(x,y))))y--;}g.set(x,y,'*');}
  return g.rows();}
function flat(w,ch,at,ceil){const g=new Grid(w,ceil,false);if(ch)g.set(at,11,ch);return g.rows();}
module.exports={genChunk,flat,POOLS,rng,ri,pick};
