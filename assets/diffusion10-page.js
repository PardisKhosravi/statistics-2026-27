(()=>{
'use strict';
const {$}=UI,D=Diffusion10,f=Plots4.f;let current=null;
function paint(){
 if(!current)return;
 const d=current,seriesFor=model=>d.paths.map((p,i)=>({name:'Path '+(i+1),points:p[model],color:Plots4.colors[i],width:1.2})).concat([
 {name:'Empirical mean',color:'#087c83',dash:true,width:2.4,points:d.rows.map(r=>[r.t,r[model+'Mean']])},
 {name:'Theoretical mean',color:'#30152d',dash:true,width:2.2,points:d.rows.map(r=>[r.t,r.theory[model+'Mean']])}
 ]);
 const g=seriesFor('gbm'),o=seriesFor('ou');
 let domain=null;if($('common-axes').checked){
  const values=g.concat(o).flatMap(s=>s.points.map(p=>p[1])),lo=Math.min(...values),hi=Math.max(...values),pad=Math.max(.05,(hi-lo)*.08);
  domain=[lo-pad,hi+pad];
 }
 for(const [id,series] of [['gbm-paths',g],['ou-paths',o]])Plots4.lines(id,series,{xlabel:'Time',ylabel:'State value',title:id==='gbm-paths'?'GBM paths and ensemble means':'OU paths and ensemble means',domain});
}
function run(){
 try{
  const ids={start:'start',T:'duration',steps:'steps',m:'replicates',seed:'seed',mu:'mu',gvol:'gvol',level:'level',theta:'theta',ovol:'ovol'},c={};
  for(const [key,id] of Object.entries(ids)){if(!$(id).value.trim())throw Error('Complete every input.');c[key]=Number($(id).value);}
  current=D.simulate(c,StochasticLab.rng);$('results').hidden=false;$('export').disabled=false;paint();
  const indices=[0,1,2,3,4].map(k=>Math.round(c.steps*k/4));
  $('moment-rows').innerHTML=indices.flatMap(i=>['gbm','ou'].map(model=>{
   const r=current.rows[i];return '<tr><th scope="row">'+f(r.t)+'</th><td>'+model.toUpperCase()+'</td>'+[r[model+'Mean'],r.theory[model+'Mean'],r[model+'Variance'],r.theory[model+'Variance']].map(x=>'<td>'+f(x)+'</td>').join('')+'</tr>';
  })).join('');
  $('reading').textContent=c.theta>0?'OU mean tends toward '+f(c.level)+' and its stationary variance is '+f(c.ovol*c.ovol/(2*c.theta))+'. A single OU path keeps fluctuating when volatility is positive. GBM has no restoring force. Sample moments can be noisy, particularly when a few GBM paths become large.':'θ = 0 removes the restoring drift: OU becomes an arithmetic Brownian motion starting at X₀. Its variance grows as σO²t, so there is no stationary Gaussian law.';
  $('status').textContent='Completed '+c.m.toLocaleString('en-US')+' paired paths × '+c.steps+' steps · exact grid transitions · seed '+c.seed+'.';
 }catch(e){current=null;$('results').hidden=true;$('export').disabled=true;$('status').textContent=e.message;}
}
for(const id of ['start','duration','steps','replicates','seed','mu','gvol','level','theta','ovol'])$(id).addEventListener('input',()=>{
 current=null;$('results').hidden=true;$('export').disabled=true;$('status').textContent='Settings changed. Simulate again to update the results.';
});
$('run').addEventListener('click',run);$('common-axes').addEventListener('change',paint);
$('export').addEventListener('click',()=>{
 if(!current)return;const d=current,c=d.config;
 const csv='model,time,empirical_mean,theoretical_mean,empirical_variance,theoretical_variance,start,mu,sigma_g,level,theta,sigma_o,duration,steps,replicates,seed\n'+d.rows.flatMap(r=>['gbm','ou'].map(model=>[model,r.t,r[model+'Mean'],r.theory[model+'Mean'],r[model+'Variance'],r.theory[model+'Variance'],c.start,c.mu,c.gvol,c.level,c.theta,c.ovol,c.T,c.steps,c.m,c.seed].join(','))).join('\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='gbm-ou-moments.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
run();
})();
