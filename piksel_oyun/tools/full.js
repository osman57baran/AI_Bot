// Tam bölüm doğrulaması (kovalamaca açık): node full.js idx... ; env KAB=1
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch();const pg=await br.newPage({viewport:{width:480,height:270}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForTimeout(400);await pg.addScriptTag({path:path.resolve(__dirname,'search.js')});
for(const a of process.argv.slice(2)){const r=await pg.evaluate(([i,k,b])=>{window.__CHASE=true;const L=window.__kivi.LEVELS[i];return L.id+' '+JSON.stringify(window.__solve(i,k,b,+(window.__SEED||2)));},[+a,process.env.KAB==='1',+(process.env.BUD||40000)]);console.log(r);}
console.log('errors',errs.slice(0,3));await br.close();})();
