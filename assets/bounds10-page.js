(()=>{
'use strict';
const {$}=UI,B=Bounds10,f=x=>x===null?'Not applicable':Plots4.f(x),cdf=x=>Normal5.cody(x).cdf;
const presets={
 discrete:'value,probability\n0,0.5\n1,0.3\n3,0.2',
 signed:'value,probability\n-2,0.25\n0,0.5\n2,0.25',
 sharpMarkov:'value,probability\n0,0.8\n5,0.2',
 sharpCheb:'value,probability\n-2,0.125\n0,0.75\n2,0.125'
};
let current=null;
function evaluate(){
 try{
  if(!$('threshold').value.trim()||!$('distance').value.trim())throw Error('Complete both positive thresholds.');
  const mode=$('model').value,a=Number($('threshold').value),d=Number($('distance').value);
  const model=mode==='normal'?{type:'normal'}:mode==='exponential'?{type:'exponential',rate:Number($('rate').value)}:{type:'discrete',records:Independence6.parse($('distribution').value,true).records};
  const result=B.evaluate(model,a,d,cdf);current={model,a,d,result};$('results').hidden=false;
  $('mean').textContent=f(result.mean);$('variance').textContent=f(result.variance);$('applicable').textContent=result.nonnegative?'Yes':'No · signed support';
  const rows=[['Markov','X ≥ '+a,result.markovTail,result.markovRaw,result.markovBound],['Chebyshev','|X−μ| ≥ '+d,result.chebTail,result.chebRaw,result.chebBound]];
  $('bound-rows').innerHTML=rows.map(row=>'<tr><th scope="row">'+row[0]+'</th><td>'+row[1]+'</td>'+row.slice(2).map(x=>'<td>'+f(x)+'</td>').join('')+'</tr>').join('');
  const curves=Array.from({length:100},(_,i)=>{const t=.08+(8-.08)*i/99;return {t,r:B.evaluate(model,t,t,cdf)};});
  if(result.nonnegative)Plots4.lines('markov-plot',[{name:'Exact tail',color:'#b51f65',points:curves.map(v=>[v.t,v.r.markovTail])},{name:'Markov bound',color:'#6941c6',dash:true,points:curves.map(v=>[v.t,v.r.markovBound])}],{xlabel:'Positive threshold a',ylabel:'Tail probability',title:'Exact upper tail and Markov bound',domain:[0,1.05]});
  else $('markov-plot').textContent='Markov’s bound using E[X]/a is unavailable: X is not nonnegative almost surely. The exact upper-tail probability is still listed in the table.';
  Plots4.lines('cheb-plot',[{name:'Exact tail',color:'#b51f65',points:curves.map(v=>[v.t,v.r.chebTail])},{name:'Chebyshev bound',color:'#6941c6',dash:true,points:curves.map(v=>[v.t,v.r.chebBound])}],{xlabel:'Positive distance d',ylabel:'Tail probability',title:'Exact two-sided tail and Chebyshev bound',domain:[0,1.05]});
  $('reading').textContent='At the chosen thresholds, '+(result.nonnegative?'the Markov bound exceeds the exact tail by '+f(result.markovBound-result.markovTail)+'; ':'Markov’s nonnegativity assumption fails; ')+'the Chebyshev bound exceeds the exact tail by '+f(result.chebBound-result.chebTail)+'. '+(result.variance===0?'Zero variance means all positive-distance deviation probabilities are zero.':'The inequalities do not require independent observations; they concern one variable’s probability law.');
  $('status').textContent='Evaluated population moments and exact tails for the selected probability model.';
 }catch(e){current=null;$('results').hidden=true;$('status').textContent=e.message;}
}
function dirty(){current=null;$('results').hidden=true;$('status').textContent='Inputs changed. Evaluate again to update the bounds.';}
$('model').addEventListener('change',()=>{
 const mode=$('model').value,continuous=mode==='normal'||mode==='exponential';
 $('discrete-controls').hidden=continuous;$('rate-control').hidden=mode!=='exponential';
 if(!continuous)$('distribution').value=presets[mode];
 if(mode==='sharpMarkov')$('threshold').value=5;
 if(mode==='sharpCheb')$('distance').value=2;
 evaluate();
});
for(const id of ['threshold','distance','rate'])$(id).addEventListener('input',dirty);
$('distribution').addEventListener('input',()=>{$('model').value='discrete';dirty();});
$('evaluate').addEventListener('click',evaluate);evaluate();
})();
