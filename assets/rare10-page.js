(()=>{
'use strict';
const {$}=UI,R=Rare10;let current=null;
const f=x=>x===0?'0':Math.abs(x)<.00001?x.toExponential(4):String(Number(x.toPrecision(6)));
function heatmap(id,d,key,max){
 const w=460,h=405,L=50,T=20,size=340,cell=size/(d.K+1);
 let svg='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+(key==='p'?'Finite multinomial':'Independent Poisson')+' joint probabilities over counts zero to twenty"><title>Joint probability heatmap</title>';
 for(const v of d.grid){
  const alpha=v[key]===0?0:.1+.9*Math.sqrt(v[key]/max);
  svg+='<rect x="'+(L+v.i*cell)+'" y="'+(T+(d.K-v.j)*cell)+'" width="'+cell+'" height="'+cell+'" fill="rgba(105,65,198,'+alpha+')" stroke="#e0d9e8" stroke-width=".35"><title>N₁='+v.i+', N₂='+v.j+': '+f(v[key])+'</title></rect>';
 }
 for(let k=0;k<=d.K;k+=5){
  svg+='<text x="'+(L+(k+.5)*cell)+'" y="'+(T+size+20)+'" font-size="13" text-anchor="middle" fill="#30152d">'+k+'</text><text x="'+(L-12)+'" y="'+(T+(d.K-k+.5)*cell+4)+'" font-size="13" text-anchor="end" fill="#30152d">'+k+'</text>';
 }
 svg+='<text x="'+(L+size/2)+'" y="'+(h-10)+'" font-size="14" text-anchor="middle" fill="#30152d">Count N₁</text><text x="8" y="16" font-size="14" fill="#30152d">N₂</text></svg>';
 $(id).innerHTML=svg;
}
function marginal(d){
 const w=Math.max(300,Math.min(950,$('marginal').clientWidth||800)),h=280,L=58,B=48,T=22,Rt=18;
 const values=Array.from({length:21},(_,k)=>({k,p:R.marginal(d.n,d.a,k),q:R.poisson(k,d.a)}));
 const max=Math.max(...values.flatMap(v=>[v.p,v.q]))*1.12,unit=(w-L-Rt)/21,Y=p=>h-B-p/max*(h-T-B);
 let svg='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Binomial marginal compared with Poisson probabilities"><title>Marginal count comparison</title>';
 for(let i=0;i<5;i++){const y=max*i/4;svg+='<path d="M'+L+' '+Y(y)+'H'+(w-Rt)+'" stroke="#ded5e2"/><text x="'+(L-5)+'" y="'+(Y(y)+4)+'" font-size="12" text-anchor="end" fill="#625266">'+f(y)+'</text>';}
 for(const v of values){const x=L+v.k*unit;svg+='<rect x="'+(x+unit*.12)+'" y="'+Y(v.p)+'" width="'+(unit*.76)+'" height="'+Math.max(0,Y(0)-Y(v.p))+'" fill="#b51f65" fill-opacity=".72"><title>k='+v.k+': binomial '+f(v.p)+'</title></rect><circle cx="'+(x+unit/2)+'" cy="'+Y(v.q)+'" r="3" fill="#6941c6"><title>k='+v.k+': Poisson '+f(v.q)+'</title></circle>';if(v.k%2===0)svg+='<text x="'+(x+unit/2)+'" y="'+(h-B+19)+'" font-size="12" text-anchor="middle" fill="#625266">'+v.k+'</text>';}
 svg+='<text x="'+L+'" y="14" font-size="13" fill="#30152d">Probability mass</text><text x="'+(w/2)+'" y="'+(h-5)+'" font-size="13" text-anchor="middle" fill="#30152d">Count N₁</text></svg>';
 $('marginal').innerHTML=svg;
}
function compare(){
 try{
  for(const id of ['lambda1','lambda2','trials'])if(!$(id).value.trim())throw Error('Complete every input.');
  const a=Number($('lambda1').value),b=Number($('lambda2').value),n=Number($('trials').value);
  current=R.compare(n,a,b);const d=current;$('results').hidden=false;
  $('p1').textContent=f(a/n);$('p2').textContent=f(b/n);$('p0').textContent=f(d.p0);$('cov').textContent=f(d.covariance);
  const max=Math.max(...d.grid.flatMap(v=>[v.p,v.q]));
  heatmap('finite-grid',d,'p',max);heatmap('limit-grid',d,'q',max);marginal(d);
  const ns=[...new Set([Math.ceil(a+b),20,50,200,1000,10000,n].filter(k=>k>=a+b))].sort((a,b)=>a-b);
  $('convergence-rows').innerHTML=ns.map(k=>{const v=k===n?d:R.compare(k,a,b);return '<tr><th scope="row">'+k+'</th>'+[v.covariance,v.finiteTail,v.limitTail,v.lower,v.upper].map(x=>'<td>'+f(x)+'</td>').join('')+'</tr>';}).join('');
  $('reading').textContent='At n='+n+', the full joint total-variation distance lies between '+f(d.lower)+' and '+f(d.upper)+'. Expected rare counts remain ('+a+', '+b+'), while their per-trial probabilities shrink. This is a joint approximation, not an independence claim for finite n.';
  $('status').textContent='Compared exact joint laws at n='+n+' with fixed λ₁='+a+' and λ₂='+b+'. No random simulation is used on this page.';
 }catch(e){current=null;$('results').hidden=true;$('status').textContent=e.message;}
}
for(const id of ['lambda1','lambda2','trials'])$(id).addEventListener('input',()=>{current=null;$('results').hidden=true;$('status').textContent='Parameters changed. Compare again to update the exact laws.';});
$('compare').addEventListener('click',compare);compare();
})();
