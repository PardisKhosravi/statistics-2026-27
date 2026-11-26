const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');let count=0;
function ok(a,msg){assert.ok(a,msg);count++;}
function page(name){
 const vc=new VirtualConsole(),errors=[];vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,name,'index.html'),'utf8'),{url:'https://lab.test/'+name+'/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc}),w=dom.window,$=id=>w.document.getElementById(id);
 for(const s of w.document.querySelectorAll('script[src]'))w.eval(fs.readFileSync(path.resolve(root,name,s.getAttribute('src')),'utf8'));
 return {dom,w,$,errors};
}
function set(p,id,v){p.$(id).value=v;p.$(id).dispatchEvent(new p.w.Event('input'));}
const hub=page('lesson7');ok(hub.w.document.querySelectorAll('.assignment').length===2,'two independent cards');hub.w.close();
const c=page('convergence');
ok(!c.$('simulation-results').hidden,'default simulation completes');
ok(c.$('convergence-rows').children.length===5,'five checkpoints');
ok(c.w.document.querySelectorAll('svg').length===4,'four charts');
ok([...c.w.document.querySelectorAll('svg')].every(s=>!/(NaN|Infinity)/.test(s.innerHTML)),'finite plot geometry');
set(c,'dependence','same');ok(c.$('simulation-results').hidden,'changed inputs hide old results');c.$('run').click();
ok(c.$('model-reading').textContent.includes('exactly 1'),'dependent result');
c.$('checkpoint').value='8';c.$('checkpoint').dispatchEvent(new c.w.Event('change'));
ok(c.$('clt-note').textContent.includes('n = 8'),'CLT checkpoint switching');
set(c,'replicates','');c.$('run').click();ok(c.$('simulation-results').hidden,'empty input rejected');
set(c,'level','4');set(c,'interval','5');ok(c.$('typewriter').textContent.includes('n = 21'),'typewriter valid interval');
set(c,'interval','20');ok(c.$('typewriter').textContent.includes('0 to 15'),'typewriter invalid interval');
ok(c.errors.length===0,'no convergence errors');c.w.close();
const b=page('bayesian-inference');
ok(b.$('posterior').textContent==='16.10%','base-rate reference');
ok(b.$('beta-posterior').textContent==='53.33%','posterior reference');
set(b,'prior','0');set(b,'fpr','0');ok(b.$('posterior').textContent==='Undefined','zero evidence');
set(b,'prior','101');ok(b.$('alert-results').hidden,'invalid probability');
b.$('success').click();ok(b.$('update-formula').textContent.includes('Beta(17, 14)'),'sequential success');
b.$('failure').click();ok(b.$('update-formula').textContent.includes('Beta(17, 15)'),'sequential failure');
b.$('reset-bayes').click();ok(b.$('update-formula').textContent.includes('Beta(16, 14)'),'reset');
set(b,'trials','0');set(b,'successes','0');ok(b.$('beta-posterior').textContent==='20.00%','no-data prior equals posterior');
set(b,'successes','1');ok(b.$('beta-results').hidden,'s greater than n rejected');
set(b,'trials','1000');set(b,'successes','1000');ok(b.$('success').disabled&&b.$('failure').disabled,'limit respected');
ok([...b.w.document.querySelectorAll('svg')].every(s=>!/(NaN|Infinity)/.test(s.innerHTML)),'finite endpoint densities');
ok(b.errors.length===0,'no Bayesian errors');b.w.close();
console.log('PASS · '+count+' Lesson 7 DOM interactions');
