(()=>{
'use strict';
const {$}=UI,P=Poisson9,f=Plots4.f;let current=null;
function histogram(id,data,kind,j){
 const w=Math.max(300,Math.min(700,$(id).clientWidth||500)),h=290,L=58,R=15,T=23,B=49;
 const ymax=Math.max(...data.bins.flatMap(b=>[b.observed,b.theory]))*1.12;
 const X=x=>L+x/data.max*(w-L-R),Y=y=>h-B-y/ymax*(h-T-B);
 let svg='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+kind+' empirical and theoretical bin probabilities"><title>'+kind+' bin probabilities</title>';
 for(let i=0;i<5;i++){
  const y=ymax*i/4,x=data.max*i/4;
  svg+='<path d="M'+L+' '+Y(y)+'H'+(w-R)+'" stroke="#ded5e2"/><text x="'+(L-6)+'" y="'+(Y(y)+4)+'" text-anchor="end" font-size="12" fill="#625266">'+f(y)+'</text>';
  svg+='<text x="'+X(x)+'" y="'+(h-B+20)+'" text-anchor="middle" font-size="12" fill="#625266">'+Number(x.toPrecision(3))+'</text>';
 }
 for(const b of data.bins){
  const width=X(b.hi)-X(b.lo),x=X(b.lo);
  svg+='<rect x="'+(x+width*.08)+'" y="'+Y(b.observed)+'" width="'+(width*.84)+'" height="'+Math.max(0,Y(0)-Y(b.observed))+'" fill="#b51f65" fill-opacity=".72"><title>['+f(b.lo)+', '+f(b.hi)+']: empirical '+f(b.observed)+', theory '+f(b.theory)+'</title></rect><circle cx="'+X((b.lo+b.hi)/2)+'" cy="'+Y(b.theory)+'" r="3" fill="#6941c6"/>';
 }
 svg+='<text x="'+L+'" y="14" font-size="13" fill="#30152d">Probability per bin</text><text x="'+((L+w-R)/2)+'" y="'+(h-5)+'" text-anchor="middle" font-size="13" fill="#30152d">Time</text></svg>';
 $(id).innerHTML=svg;
}
function paint(){
 if(!current)return;
 const d=current,j=Number($('arrival-index').value),v=P.values(d,j),g=P.moments(v.gaps),a=P.moments(v.arrivals);
 const gapCDF=t=>P.gammaCDF(t,1,d.rate),arrivalCDF=t=>P.gammaCDF(t,j,d.rate);
 const gb=P.bins(v.gaps,gapCDF,7/d.rate),ab=P.bins(v.arrivals,arrivalCDF,(j+6*Math.sqrt(j))/d.rate);
 $('gap-title').textContent='Gap W'+j+' · Exponential(rate '+d.rate+')';
 $('arrival-title').textContent='Arrival T'+j+' · Gamma(shape '+j+', rate '+d.rate+')';
 histogram('gap-hist',gb,'Interarrival time',j);histogram('arrival-hist',ab,'Arrival time',j);
 $('gap-window').textContent='All '+d.m+' sampled gaps are included. Theoretical probability beyond the window: '+f(gb.tail)+'.';
 $('arrival-window').textContent='All '+d.m+' sampled arrival times are included. Theoretical probability beyond the window: '+f(ab.tail)+'.';
 const rows=[['W'+j,g.mean,1/d.rate,g.variance,1/d.rate**2,P.cdfDistance(v.gaps,gapCDF)],['T'+j,a.mean,j/d.rate,a.variance,j/d.rate**2,P.cdfDistance(v.arrivals,arrivalCDF)]];
 $('comparison-rows').innerHTML=rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(x=>'<td>'+f(x)+'</td>').join('')+'</tr>').join('');
 $('first-run').innerHTML=Array.from({length:d.k},(_,i)=>'<tr'+(i===j-1?' class="active"':'')+'><th scope="row">'+(i+1)+'</th><td>'+f(d.gaps[i])+'</td><td>'+f(d.arrivals[i])+'</td></tr>').join('');
}
function run(){
 try{
  for(const id of ['rate','replicates','max-k','seed'])if(!$(id).value.trim())throw Error('Complete every input before simulating.');
  current=P.simulate({rate:Number($('rate').value),m:Number($('replicates').value),k:Number($('max-k').value),seed:Number($('seed').value)},StochasticLab.rng);
  $('process-results').hidden=false;$('export').disabled=false;
  const d=current;
  const series=Array.from({length:5},(_,i)=>{
   const points=[[0,0]];
   for(let j=0;j<d.k;j++){const t=d.arrivals[i*d.k+j];points.push([t,j],[t,j+1]);}
   return {name:'Run '+(i+1),color:Plots4.colors[i],points};
  });
  Plots4.lines('count-paths',series,{xlabel:'Time',ylabel:'Event count N(t)',title:'Five Poisson counting paths stopped at their Kth event',zero:true,domain:[0,d.k+1]});
  $('arrival-index').innerHTML=Array.from({length:d.k},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');
  $('arrival-index').value=String(Math.min(5,d.k));paint();
  $('simulation-status').textContent='Completed '+d.m.toLocaleString('en-US')+' runs × '+d.k+' arrivals · λ = '+d.rate+' · seed '+d.seed+'.';
 }catch(e){current=null;$('process-results').hidden=true;$('export').disabled=true;$('simulation-status').textContent=e.message;}
}
for(const id of ['rate','replicates','max-k','seed'])$(id).addEventListener('input',()=>{
 current=null;$('process-results').hidden=true;$('export').disabled=true;$('simulation-status').textContent='Settings changed. Simulate again to update the results.';
});
$('run').addEventListener('click',run);$('arrival-index').addEventListener('change',paint);
$('export').addEventListener('click',()=>{
 if(!current)return;
 const d=current,j=Number($('arrival-index').value),v=P.values(d,j);
 const csv='run,arrival_index,rate,seed,gap,arrival_time\n'+v.gaps.map((gap,i)=>[i+1,j,d.rate,d.seed,gap,v.arrivals[i]].join(',')).join('\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download='poisson-arrival-samples.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
run();
})();
