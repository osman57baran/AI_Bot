// Tarayıcıda çalışan çözücü: verilen bölümü (index) bayrak + tüm yıldızlarla bitirmeye çalışır.
window.__solve=function(lv,kab,budget,seed){
  const K=window.__kivi;const I=K.inp;K.save().kabus=!!kab;K.startLevel(lv);if(!window.__CHASE)K.G.chase=0;const DIK=!!K.G.yuk,ORD=g=>DIK?g.H*16-g.p.y:g.p.x;
  function snap(g){const s={};for(const k in g){if(k==='static'||k==='parts'||k==='ghosts')s[k]=k==='static'?g[k]:[];else s[k]=structuredClone(g[k]);}
    if(g.p.ride)s.p.ride=s.movers[g.movers.indexOf(g.p.ride)];return s;}
  function clr(){for(const k of['l','r','u','d','j','da'])I[k]=0;I.jp=I.dp=false;}
  let rs=(12345+seed*99991)>>>0;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff;};
  const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
  clr();for(let i=0;i<40;i++)K.step(K.DT);
  const nodes=new Map();const W=DIK?K.G.H:K.G.W;nodes.set('s',{st:snap(K.G),v:0,x:ORD(K.G)});
  const nst=K.G.stars.length;const found=Array(nst).fill(false);let flag=false,iters=0;const t0=performance.now();
  const done=()=>flag&&found.every(Boolean);
  while(performance.now()-t0<budget&&!done()){
    iters++;const arr=[...nodes.values()];let tot=0;const ws=arr.map(e=>{const w=(1+3*e.x/(W*16))/(1+e.v);tot+=w;return w;});
    let r=rnd()*tot,pk=arr[0];for(let i=0;i<arr.length;i++){r-=ws[i];if(r<=0){pk=arr[i];break;}}pk.v++;
    const g=snap(pk.st);K.setG(g);clr();let dead=false;
    const m=rnd();
    if(g.su&&m<0.75){// yüzme makrosu: hedef yüksekliği kulaçla tut
      let ty=32+rnd()*150,dir=rnd()<0.82?1:-1;const n=ri(1,4);for(let q=0;q<n&&!dead&&!g.done;q++){const D=ri(10,90),das=rnd()<0.35?ri(0,60):-1,dv=rnd();ty=rnd()<0.6?g.p.y+(rnd()*2-1)*70:32+rnd()*150;if(rnd()<0.2)dir=[-1,0,1][ri(0,2)];
        for(let f=0;f<D;f++){const p=g.p;I.jp=false;I.dp=false;I.l=dir<0?1:0;I.r=dir>0?1:0;I.j=1;I.u=0;I.d=p.y<ty-24?1:0;if(p.y>ty&&p.vy>-40)I.jp=true;if(f===das&&p.canDash){I.dp=true;I.u=dv<0.2?1:0;I.d=dv>0.8?1:0;}
          K.step(K.DT);if(g.p.dead){dead=true;break;}g.stars.forEach((s,i)=>{if(s.taken)found[i]=true;});if(g.done){flag=true;break;}}}
    }else if(m<0.4){// atla+dash makrosu
      const dir=rnd()<0.85?1:-1,jf=ri(0,60),hj=rnd()<0.6?999:ri(3,30),dd=rnd()<0.2?-1:ri(0,75),up=rnd()<0.25,rel=rnd()<0.5?999:ri(20,140),rev=rnd()<0.4;let air=0;
      for(let f=0;f<420;f++){const p=g.p;I.jp=false;I.dp=false;
        let d=dir;if(f-jf>rel)d=rev?-dir:0;I.r=d>0?1:0;I.l=d<0?1:0;
        if(f===jf){I.jp=true;I.j=1;}if(f===jf+hj)I.j=0;
        if(dd>=0&&f>jf+dd&&p.canDash&&!p.onGround){I.dp=true;I.u=up?1:0;}else I.u=0;
        K.step(K.DT);if(g.p.dead){dead=true;break;}g.stars.forEach((s,i)=>{if(s.taken)found[i]=true;});if(g.done){flag=true;break;}
        if(!g.p.onGround)air++;else if(air>20&&f>jf+30)break;}
    }else if(m<0.55){// duvar tırmanma makrosu
      let dir=rnd()<0.5?1:-1;const hold=ri(0,40),st=ri(0,30),dtop=rnd()<0.4?ri(60,400):-1;let since=0;
      for(let f=0;f<900;f++){const p=g.p;I.jp=false;I.dp=false;if(f===st)I.jp=true;I.j=1;
        if(p.wall&&since>hold){dir=-p.wall;I.jp=true;since=0;}since++;I.l=dir<0?1:0;I.r=dir>0?1:0;
        if(f===dtop&&p.canDash){I.dp=true;I.u=1;}else I.u=0;
        K.step(K.DT);if(g.p.dead){dead=true;break;}g.stars.forEach((s,i)=>{if(s.taken)found[i]=true;});if(g.done){flag=true;break;}
        if(p.onGround&&f>st+40)break;}
    }else{// rastgele parçalar
      const nseg=1+Math.floor(rnd()*3);
      for(let si=0;si<nseg&&!dead&&!g.done;si++){const sg={d:ri(12,82),dir:[-1,0,1,1][ri(0,3)],u:rnd()<0.15,dn:rnd()<0.05,jump:rnd()<0.65?(rnd()<0.75?'hold':'tap'):'none',jd:ri(0,24),dash:rnd()<0.4?(rnd()<0.5?'react':'at'):'none',dt:ri(5,45),vt:-120+rnd()*380,wait:rnd()<0.12};
        for(let k=0;k<sg.d;k++){const p=g.p;I.jp=false;I.dp=false;
          if(sg.wait)clr();else{I.l=sg.dir<0?1:0;I.r=sg.dir>0?1:0;I.u=sg.u?1:0;I.d=sg.dn?1:0;
            if(k===sg.jd&&sg.jump!=='none'){I.jp=true;I.j=1;}if(sg.jump==='tap'&&k===sg.jd+2)I.j=0;if(sg.jump==='none')I.j=0;
            if(sg.dash==='at'&&k===sg.dt)I.dp=true;if(sg.dash==='react'&&p.canDash&&!p.onGround&&p.vy>sg.vt&&k>3)I.dp=true;
            if(p.wall&&p.vy>-60&&rnd()<0.3){I.jp=true;I.j=1;}}
          K.step(K.DT);if(g.p.dead){dead=true;break;}g.stars.forEach((s,i)=>{if(s.taken)found[i]=true;});if(g.done){flag=true;break;}}}
    }
    if(dead||g.done)continue;
    clr();for(let k=0;k<40&&!g.p.onGround&&!g.su;k++){K.step(K.DT);if(g.p.dead){dead=true;break;}}
    if(dead)continue;g.stars.forEach((s,i)=>{if(s.taken)found[i]=true;});
    if(g.p.onGround||g.su){const key=(g.p.ride?'m'+g.movers.indexOf(g.p.ride)+'_':'')+Math.floor((g.p.x+4)/16)+','+Math.floor((g.p.y+g.p.h-1)/16)+(g.p.canDash?'':'n');
      if(!nodes.has(key))nodes.set(key,{st:snap(g),v:0,x:ORD(g)});}
  }
  let mx=0;for(const e of nodes.values())mx=Math.max(mx,e.x);
  return {ok:done(),flag,found,iters,nodes:nodes.size,maxX:Math.floor(mx/16),W,sec:+((performance.now()-t0)/1000).toFixed(1)};
};
