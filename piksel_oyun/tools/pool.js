// Sonsuz mod için botla doğrulanmış parça havuzu üretir: node pool.js tema... -> out_pool/<tema>.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const G=require('./gen.js');
const TIERS=[0.3,0.5,0.7,0.9],PER=+(process.env.PER||10),BUD=+(process.env.BUD||4000);
(async()=>{const br=await chromium.launch();const pg=await br.newPage({viewport:{width:480,height:270}});
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForTimeout(400);await pg.addScriptTag({path:path.resolve(__dirname,'search.js')});
 const test=(rows3,theme,seed)=>pg.evaluate(([rows3,theme,seed,bud])=>{const K=window.__kivi;K.LEVELS.push({id:'T',name:'T',theme,line:'',signs:[],chunks:rows3,world:0,wk:0});const idx=K.LEVELS.length-1;
   try{return window.__solve(idx,false,bud,seed);}finally{K.LEVELS.pop();}},[rows3,theme,seed,BUD]);
 fs.mkdirSync(path.resolve(__dirname,'out_pool'),{recursive:true});
 for(const th of process.argv.slice(2).map(Number)){const ceil=th===1?3:0;const out=[];const seen=new Set();let fails=0;
  for(let ti=0;ti<TIERS.length;ti++){const list=[];let k=0;
   while(list.length<PER&&k<PER*6){const nm=G.POOLS[th][k%G.POOLS[th].length];const seed=(th*100000+ti*10000+k*7919)>>>0;k++;
    const rows=G.genChunk(nm,seed,TIERS[ti],th,ceil,k%3===0);const key=rows.join('|');if(seen.has(key))continue;seen.add(key);
    const r=await test([G.flat(6,'P',1,ceil),rows,G.flat(8,'F',4,ceil)],th,k);if(r.ok)list.push(rows);else fails++;}
   out.push(list);}
  fs.writeFileSync(path.resolve(__dirname,'out_pool',th+'.json'),JSON.stringify(out));console.log('tema',th,out.map(l=>l.length).join('/'),'red',fails);}
 await br.close();})();
