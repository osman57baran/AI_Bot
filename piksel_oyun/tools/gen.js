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
// tek parça üret
function genChunk(name,seed,d,theme,ceil,withStar){const r=rng(seed);const lava=theme===6&&name!=='shaft'&&name!=='jets'&&name!=='saws';
  const mk=w=>new Grid(w,ceil,lava);mk.ceil=ceil;mk.lava=lava;const g=P[name](r,d,mk,withStar);
  if(withStar&&g.star){let [x,y]=g.star;y=Math.max(y,ceil);if(g.get(x,y)!=='.'&&g.get(x,y)!=='c'){/* yer dolu: yukarı kaydır */while(y>ceil&&!('.c'.includes(g.get(x,y))))y--;}g.set(x,y,'*');}
  return g.rows();}
function flat(w,ch,at,ceil){const g=new Grid(w,ceil,false);if(ch)g.set(at,11,ch);return g.rows();}
module.exports={genChunk,flat,POOLS,rng,ri,pick};
