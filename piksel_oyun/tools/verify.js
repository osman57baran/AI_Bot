// Her yeni bölüm için özgün parçalar üretir ve her parçayı botla (normal + KÂBUS) doğrular.
// Kullanım: node verify.js id1 id2 ...   -> tools/out/<id>.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=require('./gen.js');
const META={c3:[0,0,2],c4:[0,0,3],c5:[0,0,4],c6:[0,0,5],m3:[1,1,2],m4:[1,1,3],m5:[1,1,4],m6:[1,1,5],g3:[2,2,2],g4:[2,2,3],g5:[2,2,4],g6:[2,2,5],
 n2:[3,3,1],n3:[3,3,2],n4:[3,3,3],n5:[3,3,4],s5:[4,4,4],s6:[4,4,5],l1:[6,5,0],l2:[6,5,1],l3:[6,5,2],l4:[6,5,3],l5:[6,5,4],l6:[6,5,5],d4:[5,6,3],d5:[5,6,4],i1:[7,4,0],i2:[7,4,2],i3:[7,5,1],i4:[7,5,3],i5:[7,5,4],i6:[7,5,5],b1:[8,5,0],b2:[8,5,2],b3:[8,6,1],b4:[8,6,3],b5:[8,6,4],b6:[8,6,5],x1:[9,5,0],x2:[9,5,2],x3:[9,6,1],x4:[9,6,3],x5:[9,6,4],x6:[9,6,5],t1:[10,5,0],t2:[10,6,1],t3:[10,6,3],t4:[10,7,2],t5:[10,7,4],t6:[10,7,5],a1:[11,6,0],a2:[11,6,1],a3:[11,6,2],a4:[11,7,3],a5:[11,7,4],a6:[11,7,5],o1:[12,6,1],o2:[12,7,3],o3:[12,8,5],o4:[12,6,3],o5:[12,6,4],o6:[12,7,4],
 kn1:[14,2,0],kn2:[14,2,2,['lavaPool','kSal']],kn3:[14,3,1,['crack','kIzgara']],kn4:[14,3,3,['jets','kBoru']],kn5:[14,4,2,['crumble','saws']],kn6:[14,5,2],
 lp1:[16,4,0,['lDolap','lTrambolin'],['lBalon']],lp2:[16,4,3,['lDolap','lBalon','moverU']],lp3:[16,5,1,['lAraba','saws','lTren']],lp4:[16,5,3,['blink','lCadir','lDolap'],['lBalon']],lp5:[16,6,2,['lTren','cannon'],['lBalon']],lp6:[16,6,5,['lDolap','lCadir']],
 cn1:[17,3,0,['cBambu','cFener']],cn2:[17,3,2,['cFener','cCati']],cn3:[17,4,1,['cDuvar','cBambu']],cn4:[17,4,3,['cTeras','cFener']],cn5:[17,5,1,['cEjder','cCati']],cn6:[17,5,4,['cFisek','cEjder','cDuvar']],
 ce1:[18,3,1,['hSutun','hZincir']],ce2:[18,4,0,['hZincir','hKopru']],ce3:[18,4,3,['hKazan','hMerdiven']],ce4:[18,5,1,['hKapan','hCark']],ce5:[18,5,4,['hZincir','hKazan','hCark']],ce6:[18,6,3,['hKopru','hMerdiven','hZincir']],
 cu1:[19,3,0,['uHalka','uMerdiven']],cu2:[19,3,3,['uTeras','uSelale']],cu3:[19,4,1,['uSelale','uHalka']],cu4:[19,4,3,['uCan','uArp']],cu5:[19,5,1,['uSutun','uKemer','uHalka']],cu6:[19,5,4,['uKemer','uArp','uMerdiven']],
 sa1:[15,1,0,['sMayin','sYilan']],sa2:[15,3,0,['sMercan','sKapi']],sa3:[15,3,3,['sAkinti','sTunel']],sa4:[15,4,2,['sMayin','sAnali']],sa5:[15,5,2,['sTop','sBlink']],sa6:[15,6,3,['sTunel','sAkinti']]};
const OUT=path.resolve(__dirname,'out');const norm=c=>c.join('|').replace(/[c*]/g,'.');
const BUD=+(process.env.BUD||7000);
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
(async()=>{
 const br=await chromium.launch();const pg=await br.newPage({viewport:{width:480,height:270}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForTimeout(400);
 await pg.addScriptTag({path:path.resolve(__dirname,'search.js')});
 const test=async(rows3,theme,kab,seed)=>pg.evaluate(([rows3,theme,kab,seed,bud])=>{const K=window.__kivi;
   const L={id:'T',name:'T',theme,line:'',signs:[],chunks:rows3,world:0,wk:0};K.LEVELS.push(L);const idx=K.LEVELS.length-1;
   try{return window.__solve(idx,kab,bud,seed);}finally{K.LEVELS.pop();}},[rows3,theme,kab,seed,BUD]);
 for(const id of process.argv.slice(2)){
  const [theme,w,k]=META[id];const ceil={1:3,14:3,15:2}[theme]||0;const d=Math.min(1,0.3+w*0.11+k*0.03);const r=G.rng(hash(id)*7+13);
  const pool=G.POOLS[theme].filter(n=>!(id==='l5'&&n==='shaft'));for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  if(META[id][3])for(const n of META[id][3].slice().reverse()){pool.splice(pool.indexOf(n),1);pool.splice(G.ri(r,0,3),0,n);}
  if(META[id][4])for(const n of META[id][4])pool.splice(pool.indexOf(n),1);
  const used=new Set();const names=[];for(const n of pool){if(!used.has(n)){used.add(n);names.push(n);}if(names.length===8)break;}
  while(names.length<8){const n=G.pick(r,pool);if(names[names.length-1]!==n)names.push(n);}
  const starAt=new Set([G.ri(r,0,2),G.ri(r,3,5),G.ri(r,6,7)]);
  const seen=new Set();for(const f of fs.existsSync(OUT)?fs.readdirSync(OUT):[])if(f!==id+'.json')for(const c of JSON.parse(fs.readFileSync(path.join(OUT,f))))seen.add(norm(c));
  const chunks=[];const log=[];
  for(let ci=0;ci<8;ci++){let ok=null;const cand=[names[ci],...pool.filter(n=>n!==names[ci])];
    outer:for(const nm of cand){for(let t=0;t<6;t++){const seed=hash(id+':'+ci+':'+nm+':'+t);const rows=G.genChunk(nm,seed,d,theme,ceil,starAt.has(ci));if(seen.has(norm(rows))){log.push(`${ci} ${nm} t${t} tekrar`);continue;}
        const tl=[G.flat(6,'P',1,ceil),rows,G.flat(8,'F',4,ceil)];
        const a=await test(tl,theme,false,t);if(!a.ok){log.push(`${ci} ${nm} t${t} N fail mx${a.maxX}/${a.W} f${a.flag} s${a.found}`);continue;}
        const b=await test(tl,theme,true,t+1);if(!b.ok){log.push(`${ci} ${nm} t${t} K fail mx${b.maxX}/${b.W}`);continue;}
        log.push(`${ci} ${nm} t${t} OK ${a.sec}s/${b.sec}s`);ok=rows;seen.add(norm(rows));break outer;}}
    if(!ok)throw new Error(id+' parça '+ci+' çözülemedi');chunks.push(ok);
  }
  // başlangıç, kontrol noktası, bayrak
  const all=[G.flat(8,'P',1,ceil),...chunks.slice(0,4),G.flat(8,'K',3,ceil),...chunks.slice(4),G.flat(10,'F',6,ceil)];
  fs.mkdirSync(path.resolve(__dirname,'out'),{recursive:true});
  fs.writeFileSync(path.resolve(__dirname,'out',id+'.json'),JSON.stringify(all));
  console.log(id,'OK',names.join(','));console.log('  '+log.join('\n  '));
 }
 console.log('errors',errs.slice(0,5));await br.close();})().catch(e=>{console.error('HATA',e.message);process.exit(1);});
