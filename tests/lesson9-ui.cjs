const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');let count=0;function ok(x,msg){assert.ok(x,msg);count++;}
function page(name){
 const errors=[],downloads=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,name,'index.html'),'utf8'),{url:'https://lab.test/'+name+'/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc}),w=dom.window,$=id=>w.document.getElementById(id);
 w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){downloads.push(this.download);};
 for(const s of w.document.querySelectorAll('script[src]'))w.eval(fs.readFileSync(path.resolve(root,name,s.getAttribute('src')),'utf8'));
 return {dom,w,$,errors,downloads};
}
function input(p,id,value){p.$(id).value=value;p.$(id).dispatchEvent(new p.w.Event('input'));}
const hub=page('lesson9');ok(hub.w.document.querySelectorAll('.assignment').length===2,'two independent cards');hub.w.close();
const p=page('poisson-process');
ok(!p.$('process-results').hidden,'default simulation');ok(p.$('arrival-index').value==='5','default same-index comparison');ok(p.$('first-run').children.length===10,'all first-run events');
p.$('arrival-index').value='1';p.$('arrival-index').dispatchEvent(new p.w.Event('change'));
const rows=p.$('comparison-rows').children;ok(rows[0].textContent.slice(2)===rows[1].textContent.slice(2),'W1 equals T1 distribution');
ok(p.w.document.querySelectorAll('svg').length===3,'process and two histograms');
ok([...p.w.document.querySelectorAll('svg')].every(s=>!/(NaN|Infinity)/.test(s.innerHTML)),'finite SVGs');
p.$('export').click();ok(p.downloads.length===1,'sample CSV export');
input(p,'rate','0');ok(p.$('process-results').hidden&&p.$('export').disabled,'stale results and exports blocked');p.$('run').click();ok(p.$('simulation-status').textContent.includes('Rate'),'invalid rate');
input(p,'rate','20');input(p,'max-k','1');input(p,'replicates','100');p.$('run').click();ok(p.$('arrival-index').children.length===1,'K=1 works');ok(!p.$('process-results').hidden,'smallest run');
ok(p.errors.length===0,'no uncaught Poisson errors');p.w.close();
const q=page('quadratic-regression');
const choose=name=>{q.$('preset').value=name;q.$('preset').dispatchEvent(new q.w.Event('change'));};
ok(!q.$('fit-results').hidden,'default fit');ok(q.$('regression-plot').querySelectorAll('circle').length===7,'every observation drawn');
choose('parabola');ok(q.$('quad-summary').textContent.includes('R² = 1'),'exact parabola');ok(q.$('linear-summary').textContent.includes('R² = 0'),'line misses curvature');
q.$('residuals').checked=true;q.$('residuals').dispatchEvent(new q.w.Event('change'));ok(q.$('regression-plot').querySelectorAll('path[stroke-width="1"]').length===5,'all quadratic residuals');
choose('noGain');ok(q.$('conclusion').textContent.includes('no detectable'),'zero curvature improvement');
choose('meanOnly');ok(q.$('comparison-rows').textContent.includes('Undefined'),'mean-only correlation undefined');
choose('constant');ok(q.$('conclusion').textContent.includes('SST = 0'),'constant-response R² undefined');
input(q,'pairs','X,Y\n0,1\n0,2\n1,3');ok(q.$('fit-results').hidden,'stale fits hidden');q.$('fit').click();ok(q.$('fit-status').textContent.includes('three distinct'),'rank deficiency');
input(q,'pairs','X,Y\n0,1\n1,6\n2,17');q.$('fit').click();ok(!q.$('fit-results').hidden,'three-point fit');ok(q.$('comparison-rows').textContent.includes('Undefined'),'adjusted R² undefined at n=p');
q.$('reset').click();ok(q.$('residual-rows').children.length===7,'reset restores rows');
ok([...q.w.document.querySelectorAll('svg')].every(s=>!/(NaN|Infinity)/.test(s.innerHTML)),'finite regression geometry');
ok(q.errors.length===0,'no uncaught regression errors');q.w.close();
console.log('PASS · '+count+' Lesson 9 DOM interactions');
