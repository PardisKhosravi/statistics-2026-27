(()=>{
'use strict';
const {$,esc}=UI, f=Plots4.f,L=Lesson7;let current=null;
function clt(){
 if(!current)return;
 const d=current.data.find(v=>v.n===Number($('checkpoint').value));
 const sorted=d.zs.slice().sort((a,b)=>a-b), points=[];
 let at=0;
 for(let k=0;k<=240;k++){const x=-4+8*k/240;while(at<sorted.length&&sorted[at]<=x)at++;points.push([x,at/sorted.length]);}
 Plots4.lines('clt',[{name:'Empirical',color:'#b51f65',points},{name:'N(0,1)',color:'#6941c6',dash:true,points:points.map(([x])=>[x,Normal5.cody(x).cdf])}],{xlabel:'Sₙ / √n',ylabel:'Cumulative probability',title:'Scaled-score CDF compared with the standard normal',domain:[0,1]});
 const omitted=d.zs.filter(z=>z< -4||z>4).length;
 $('clt-note').textContent='n = '+d.n+' · '+omitted+' of '+d.zs.length+' values lie outside the display window [−4, 4]. '+(current.config.dependent?'With perfect dependence, values are ±√n. There is no standard-normal CLT in this example.':'For independent scores the lattice CDF approaches the continuous normal CDF; a finite replicate count also introduces sampling noise.');
}
function run(){
 try{
  const config={n:Number($('systems').value),m:Number($('replicates').value),epsilon:Number($('epsilon').value),seed:Number($('seed').value),dependent:$('dependence').value==='same'};
  for(const id of ['replicates','epsilon','seed'])if(!$(id).value.trim())throw Error('Complete all simulation inputs.');
  current=L.simulation(config,StochasticLab.rng);
  $('simulation-results').hidden=false;
  const {data,paths}=current;
  Plots4.lines('paths',paths.map((points,i)=>({name:'Path '+(i+1),points,color:Plots4.colors[i]})),{xlabel:'Number of scores n',ylabel:'Sample mean',title:'Five sample-average paths',domain:[-1.05,1.05]});
  const comparison=(id,key,theory,label)=>Plots4.lines(id,[{name:'Measured',color:'#b51f65',markers:true,points:data.map(d=>[d.n,d[key]])},{name:'Theory',color:'#6941c6',dash:true,points:data.map(d=>[d.n,d[theory]])}],{xlabel:'Number of scores n',ylabel:label,logX:true,title:label+' across nested sample sizes',zero:true});
  comparison('mse','mse','theoryMSE','Mean-square error');
  comparison('tails','outside','bound','Outside-band probability / bound');
  $('convergence-rows').innerHTML=data.map(d=>'<tr>'+[d.n,d.mse,d.theoryMSE,d.variance,d.outside,d.bound].map(x=>'<td>'+f(x)+'</td>').join('')+'</tr>').join('');
  $('checkpoint').innerHTML=data.map(d=>'<option value="'+d.n+'">'+d.n+'</option>').join('');
  $('checkpoint').value=String(config.n);
  $('model-reading').textContent=config.dependent?'Perfect dependence: the measured MSE is exactly 1 at every checkpoint. Sample means remain random signs rather than approaching 0. This is a failure of the usual independent-score assumptions, not a contradiction of the LLN or CLT.':'Independent-score model: theoretical MSE is 1/n and the Chebyshev bound decreases with n. Individual Monte Carlo estimates need not improve monotonically. The strong LLN applies theoretically to this model; finite displayed paths are an illustration.';
  clt();
  $('simulation-status').textContent='Completed '+config.m+' paths with '+config.n+' scores each · seed '+config.seed+'.';
 }catch(e){current=null;$('simulation-results').hidden=true;$('simulation-status').textContent=e.message;}
}
for(const id of ['systems','replicates','epsilon','seed','dependence'])$(id).addEventListener('input',()=>{current=null;$('simulation-results').hidden=true;$('simulation-status').textContent='Settings changed. Run the experiment to update the results.';});
$('run').addEventListener('click',run);$('checkpoint').addEventListener('change',clt);
function typewriter(){
 const k=Number($('level').value),j=Number($('interval').value);
 if(!Number.isInteger(k)||k<1||k>12){$('typewriter').textContent='Choose an integer level from 1 to 12.';return;}
 const count=2**k;$('interval').max=count-1;
 if(!Number.isInteger(j)||j<0||j>=count){$('typewriter').textContent='Choose an integer j from 0 to '+(count-1)+'.';return;}
 const lo=j/count,hi=(j+1)/count;
 $('typewriter').textContent='n = '+(count+j)+' · active interval ['+f(lo)+', '+f(hi)+') · P(Yₙ = 1) = E[Yₙ²] = '+f(1/count)+'. Fixed ω = 0.37 is '+(.37>=lo&&.37<hi?'inside (Yₙ = 1).':'outside (Yₙ = 0).');
}
$('level').addEventListener('input',typewriter);$('interval').addEventListener('input',typewriter);
run();typewriter();
})();
