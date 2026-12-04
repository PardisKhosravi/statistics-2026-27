const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..'),errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
const dom=new JSDOM(fs.readFileSync(path.join(root,'lesson8/index.html'),'utf8'),{url:'https://lab.test/lesson8/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc}),w=dom.window,$=id=>w.document.getElementById(id);
for(const s of w.document.querySelectorAll('script[src]'))w.eval(fs.readFileSync(path.resolve(root,'lesson8',s.getAttribute('src')),'utf8'));
let count=0;function ok(x,msg){assert.ok(x,msg);count++;}
function preset(name){$('preset').value=name;$('preset').dispatchEvent(new w.Event('change'));}
function input(text){$('pairs').value=text;$('pairs').dispatchEvent(new w.Event('input'));$('analyze').click();}
function geometry(){ok(!/(NaN|Infinity)/.test($('scatter').innerHTML),'finite geometry');}
ok(!$('analysis').hidden,'default render');ok($('r').textContent==='0.94882162','known r');ok($('scatter').querySelectorAll('circle').length===8,'all default points');
for(const [mode,index] of [['yx',1],['xy',2]]){
 $('residual-mode').value=mode;$('residual-mode').dispatchEvent(new w.Event('change'));
 const paths=$('scatter').querySelectorAll('path[stroke-width="1"]');ok(paths.length===8,'all residuals');
 for(const path of paths){
  const n=path.getAttribute('d').slice(1).split(/[ L]/).map(Number);
  ok(Math.abs(n[index-1]-n[index+1])<1e-10,'directional residual');
 }
 geometry();
}
preset('negative');ok($('r').textContent.startsWith('-'),'negative r');ok($('signed-root').textContent===$('r').textContent,'signed relationship');geometry();
preset('nonlinear');ok($('r').textContent==='0','zero nonlinear correlation');ok($('yx-equation').textContent==='ŷ = 2 + 0 × x','horizontal forward');ok($('xy-equation').textContent==='x̂ = 0 + 0 × y','vertical reverse');geometry();
preset('constant');ok($('r').textContent==='Undefined','constant undefined');ok($('yx-equation').textContent.includes('No unique'),'nonunique direction');geometry();
$('pairs').value='X,Y\n1,2\n2,4';$('pairs').dispatchEvent(new w.Event('input'));ok($('analysis').hidden,'changed data stale');
$('analyze').click();ok(!$('analysis').hidden&&$('r').textContent==='1','custom data');
input('X,Y\n1,No\n2,4');ok($('analysis').hidden&&$('status').textContent.includes('finite decimal'),'invalid numeric');
input('X,Y\n1,2,3');ok($('analysis').hidden,'invalid CSV');
input('X,Y\n1,2');ok($('analysis').hidden,'singleton rejected');
input('X,Y\n1,2\n1,2');ok($('signed-root').textContent==='Undefined','both constant');geometry();
input('X,Y\n999999999991,999999999980\n999999999992,999999999982\n999999999993,999999999984');ok($('plot-note').textContent.includes('origin offsets'),'large-offset labeling');geometry();
input('"<img src=x>",Y\n1,2\n2,3');ok(!$('variable-names').querySelector('img'),'untrusted labels stay text');
$('reset').click();ok($('r').textContent==='0.94882162','restore default');
ok(errors.length===0,'no uncaught page errors');w.close();
console.log('PASS · '+count+' Lesson 8 DOM and geometry checks');
