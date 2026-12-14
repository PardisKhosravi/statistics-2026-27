const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');let count=0;function ok(x,msg){assert.ok(x,msg);count++;}
function page(name){
 const errors=[],downloads=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,name,'index.html'),'utf8'),{url:'https://lab.test/'+name+'/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc}),w=dom.window,$=id=>w.document.getElementById(id);
 w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){downloads.push(this.download);};
 for(const s of w.document.querySelectorAll('script[src]'))w.eval(fs.readFileSync(path.resolve(root,name,s.getAttribute('src')),'utf8'));
 return {w,$,errors,downloads};
}
function input(p,id,value){p.$(id).value=value;p.$(id).dispatchEvent(new p.w.Event('input'));}
function finite(p){ok([...p.w.document.querySelectorAll('svg')].every(s=>!/(NaN|Infinity)/.test(s.innerHTML)),'finite SVG geometry');}
const hub=page('lesson10');ok(hub.w.document.querySelectorAll('.assignment').length===3,'three independent cards');hub.w.close();
const d=page('diffusion-processes');
ok(!d.$('results').hidden,'default exact-transition simulation');ok(d.$('moment-rows').children.length===10,'moments for both models');
ok(d.w.document.querySelectorAll('svg').length===2,'two trajectory plots');finite(d);
d.$('common-axes').checked=false;d.$('common-axes').dispatchEvent(new d.w.Event('change'));finite(d);
d.$('export').click();ok(d.downloads.length===1,'moment CSV');
input(d,'theta','0');ok(d.$('results').hidden&&d.$('export').disabled,'stale results hidden and export blocked');d.$('run').click();ok(d.$('reading').textContent.includes('no stationary'),'zero reversion case');finite(d);
input(d,'start','');d.$('run').click();ok(d.$('results').hidden&&d.$('status').textContent.includes('Complete'),'empty input');
ok(d.errors.length===0,'no diffusion errors');d.w.close();
const r=page('poisson-limit');ok(!r.$('results').hidden,'default exact comparison');ok(r.$('convergence-rows').children.length===6,'n comparisons');
ok(r.$('finite-grid').querySelectorAll('rect').length===441,'full displayed joint grid');finite(r);
input(r,'trials','5');r.$('compare').click();ok(r.$('p0').textContent==='0','boundary remainder');finite(r);
input(r,'trials','4');r.$('compare').click();ok(r.$('results').hidden,'invalid n rejected');
input(r,'trials','100000');r.$('compare').click();ok(!r.$('results').hidden,'large n limit');finite(r);
ok(r.errors.length===0,'no rare-event errors');r.w.close();
const b=page('probability-inequalities');
const choose=mode=>{b.$('model').value=mode;b.$('model').dispatchEvent(new b.w.Event('change'));};
ok(!b.$('results').hidden,'default bounds');ok(b.$('applicable').textContent==='Yes','nonnegative model');finite(b);
choose('sharpMarkov');ok(b.$('bound-rows').children[0].children[2].textContent==='0.2','sharp Markov exact tail');ok(b.$('bound-rows').children[0].children[4].textContent==='0.2','sharp Markov bound');
choose('sharpCheb');ok(b.$('applicable').textContent.startsWith('No'),'signed model blocks Markov');ok(b.$('bound-rows').children[1].children[2].textContent==='0.25','sharp Cheb tail');ok(b.$('bound-rows').children[1].children[4].textContent==='0.25','sharp Cheb bound');
choose('exponential');ok(b.$('discrete-controls').hidden&&!b.$('rate-control').hidden,'continuous controls');finite(b);
choose('normal');ok(b.$('applicable').textContent.startsWith('No'),'normal not nonnegative');finite(b);
choose('discrete');input(b,'distribution','value,probability\n0,0.2\n1,0.2');b.$('evaluate').click();ok(b.$('results').hidden&&b.$('status').textContent.includes('sum to 1'),'invalid probabilities');
input(b,'distribution','value,probability\n2,1');b.$('evaluate').click();ok(b.$('variance').textContent==='0','constant support');finite(b);
input(b,'distance','0');b.$('evaluate').click();ok(b.$('results').hidden,'invalid threshold');
ok(b.errors.length===0,'no bounds errors');b.w.close();
console.log('PASS · '+count+' Lesson 10 DOM checks');
