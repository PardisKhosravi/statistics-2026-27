(()=>{
'use strict';const {$}=UI,L=Lesson7,f=Plots4.f,p=x=>(100*x).toFixed(2)+'%';
function input(id){if(!$(id).value.trim())throw Error('Complete all inputs.');return Number($(id).value);}
function alerts(){
 try{
  const prior=input('prior')/100,sensitivity=input('sensitivity')/100,fpr=input('fpr')/100;
  const d=L.alertUpdate(prior,sensitivity,fpr);
  $('alert-error').textContent='';$('alert-results').hidden=false;
  $('prior-value').textContent=p(prior);$('evidence').textContent=p(d.evidence);
  $('posterior').textContent=d.posterior===null?'Undefined':p(d.posterior);
  $('alert-work').textContent='Posterior = '+f(d.trueAlert)+' / ('+f(d.trueAlert)+' + '+f(d.falseAlert)+')'+(d.posterior===null?' · denominator is zero.':' = '+p(d.posterior)+'.');
  $('alert-rows').innerHTML='<tr><th scope="row">Attack</th><td>'+f(10000*d.trueAlert)+'</td><td>'+f(10000*prior*(1-sensitivity))+'</td><td>'+f(10000*prior)+'</td></tr><tr><th scope="row">Benign</th><td>'+f(10000*d.falseAlert)+'</td><td>'+f(10000*(1-prior)*(1-fpr))+'</td><td>'+f(10000*(1-prior))+'</td></tr>';
  $('alert-reading').textContent=d.posterior===null?'An alert has probability zero under these settings, so Bayes’ ratio is undefined.': 'Of an expected '+f(10000*d.evidence)+' alerts, '+f(10000*d.trueAlert)+' come from attacks and '+f(10000*d.falseAlert)+' from benign events. Sensitivity '+p(sensitivity)+' is P(alert | attack), not P(attack | alert).';
 }catch(e){$('alert-error').textContent=e.message;$('alert-results').hidden=true;}
}
function beta(){
 try{
  const a=input('a'),b=input('b'),n=input('trials'),s=input('successes');
  const d=L.betaUpdate(a,b,s,n);
  $('beta-error').textContent='';$('beta-results').hidden=false;
  $('update-formula').textContent='Beta('+a+', '+b+') + '+s+' successes / '+n+' trials → Beta('+d.a+', '+d.b+')';
  $('beta-prior').textContent=p(a/(a+b));$('sample-rate').textContent=d.mle===null?'No trials':p(d.mle);
  $('beta-posterior').textContent=p(d.mean);$('posterior-sd').textContent=f(Math.sqrt(d.variance));
  const xs=Array.from({length:2001},(_,i)=>i/2000);
  Plots4.lines('beta-curves',[{name:'Prior',color:'#6941c6',points:xs.map(x=>[x,L.betaDensity(x,a,b)])},{name:'Posterior',color:'#b51f65',points:xs.map(x=>[x,L.betaDensity(x,d.a,d.b)])}],{xlabel:'Unknown success probability θ',ylabel:'Probability density',title:'Prior and posterior Beta densities',zero:true});
  Plots4.lines('likelihood',[{name:'Relative likelihood',color:'#087c83',points:xs.map(x=>[x,L.likelihood(x,s,n)])}],{xlabel:'Candidate θ',ylabel:'Relative likelihood',title:'Likelihood scaled to a maximum of one',domain:[0,1.05]});
  $('weighted').textContent=n?'Posterior mean = '+p(d.weight)+' × prior mean + '+p(1-d.weight)+' × observed sample rate. The prior weight decreases as n grows with α and β fixed.':'With no observations the posterior equals the prior and the likelihood is constant.';
  $('prediction').textContent='Posterior predictive probability that the next trial succeeds: '+p(d.mean)+'. This averages θ over its posterior; it is not a claim that θ is known exactly.';
  $('sensitivity-rows').innerHTML=[[a,b,'Selected'],[1,1,'Uniform'],[2,18,'Low-rate'],[18,2,'High-rate']].map(([A,B,name])=>{
   const t=L.betaUpdate(A,B,s,n);
   return '<tr><th scope="row">'+name+' · Beta('+A+', '+B+')</th><td>'+p(A/(A+B))+'</td><td>Beta('+t.a+', '+t.b+')</td><td>'+p(t.mean)+'</td><td>'+f(Math.sqrt(t.variance))+'</td></tr>';
  }).join('');
  $('success').disabled=$('failure').disabled=n>=1000;
 }catch(e){$('beta-error').textContent=e.message;$('beta-results').hidden=true;$('success').disabled=$('failure').disabled=true;}
}
for(const id of ['prior','sensitivity','fpr'])$(id).addEventListener('input',alerts);
for(const id of ['a','b','trials','successes'])$(id).addEventListener('input',beta);
for(const id of ['success','failure'])$(id).addEventListener('click',()=>{
 $('trials').value=Number($('trials').value)+1;
 if(id==='success')$('successes').value=Number($('successes').value)+1;
 beta();
});
$('reset-bayes').addEventListener('click',()=>{for(const [id,value] of Object.entries({a:2,b:8,trials:20,successes:14}))$(id).value=value;beta();});
alerts();beta();
})();
