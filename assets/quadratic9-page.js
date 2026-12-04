(()=>{
'use strict';
const {$,esc}=UI,Q=Quadratic9,R=Regression8;let current=null;
const f=x=>x===null||!Number.isFinite(x)?'Undefined':x===0?'0':Math.abs(x)<1e-5||Math.abs(x)>=1e8?x.toExponential(6):String(Number(x.toPrecision(8)));
const term=(v,name)=>(v<0?' − ':' + ')+f(Math.abs(v))+name;
function plot(){
 if(!current)return;
 const d=current,l=d.linear,w=Math.max(300,Math.min(1000,$('regression-plot').clientWidth||850)),h=w<500?360:430,L=65,B=53,T=24,Rt=18;
 const xs=d.pairs.map(p=>p[0]-d.originX),ys=d.pairs.map(p=>p[1]-l.originY);
 const lo=Math.min(...xs),hi=Math.max(...xs),span=hi-lo;
 const curves=Array.from({length:201},(_,i)=>{
  const x=lo+span*i/200,z=(x-d.offsetX)/d.scale;
  return {x,quad:l.offsetY+d.coef[0]+d.coef[1]*z+d.coef[2]*z*z,line:l.offsetY+l.byx*(x-d.offsetX)};
 });
 const allY=ys.concat(curves.flatMap(c=>[c.quad,c.line])),lowY=Math.min(...allY),highY=Math.max(...allY),ypad=(highY-lowY)*.12||1;
 const xmin=lo-span*.08,xmax=hi+span*.08,ymin=lowY-ypad,ymax=highY+ypad;
 const X=x=>L+(x-xmin)/(xmax-xmin)*(w-L-Rt),Y=y=>h-B-(y-ymin)/(ymax-ymin)*(h-T-B);
 const offX=Math.abs(l.meanX)>1e5||span/Math.max(1,Math.abs(l.meanX))<1e-5,offY=Math.abs(l.meanY)>1e5;
 let svg='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Observed data with fitted line and quadratic curve"><title>Linear and quadratic regression comparison</title>';
 for(let i=0;i<5;i++){
  const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;
  svg+='<path d="M'+L+' '+Y(y)+'H'+(w-Rt)+'" stroke="#ded5e2"/><text x="'+(L-7)+'" y="'+(Y(y)+4)+'" font-size="12" text-anchor="end" fill="#625266">'+Number((offY?y:y+l.originY).toPrecision(4))+'</text><text x="'+X(x)+'" y="'+(h-B+22)+'" font-size="12" text-anchor="middle" fill="#625266">'+Number((offX?x:x+d.originX).toPrecision(4))+'</text>';
 }
 if($('residuals').checked)xs.forEach((x,i)=>{
  const z=(x-d.offsetX)/d.scale,p=l.offsetY+d.coef[0]+d.coef[1]*z+d.coef[2]*z*z;
  svg+='<path d="M'+X(x)+' '+Y(ys[i])+'V'+Y(p)+'" stroke="#b51f65" stroke-width="1" stroke-dasharray="3 4"/>';
 });
 for(const [key,color,dash] of [['line','#6941c6','8 5'],['quad','#b51f65','']]){
  svg+='<path d="'+curves.map((p,i)=>(i?'L':'M')+X(p.x)+' '+Y(p[key])).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.6"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 }
 xs.forEach((x,i)=>{svg+='<circle cx="'+X(x)+'" cy="'+Y(ys[i])+'" r="'+(d.n>300?2:4)+'" fill="#30152d" fill-opacity=".75"><title>Row '+(i+1)+': ('+esc(f(d.pairs[i][0]))+', '+esc(f(d.pairs[i][1]))+')</title></circle>';});
 svg+='<text x="'+L+'" y="15" font-size="13" fill="#30152d">'+esc(offY?'Y − '+f(l.originY):'Y')+'</text><text x="'+((L+w-Rt)/2)+'" y="'+(h-6)+'" font-size="13" text-anchor="middle" fill="#30152d">'+esc(offX?'X − '+f(d.originX):'X')+'</text></svg>';
 $('regression-plot').innerHTML=svg;
 $('plot-note').textContent='All '+d.n+' observations are drawn. Fits are displayed only within the observed X range; overlapping points can hide multiplicity. '+(offX||offY?'Axis labels show origin offsets for large or narrowly spaced values.':'');
}
function fit(){
 try{
  const csv=Independence6.parse($('pairs').value,$('header').checked);
  current={...Q.fit(csv.records,R),labels:csv.labels};
  const d=current,l=d.linear;
  $('fit-results').hidden=false;
  $('variable-names').textContent='X: '+d.labels[0]+' · Y: '+d.labels[1]+' · '+d.n+' paired observations.';
  $('linear-equation').textContent='ŷ = '+f(l.ayx)+term(l.byx,'x');
  $('quad-equation').textContent='ŷ = '+f(d.a)+term(d.b,'x')+term(d.c,'x²');
  $('linear-summary').textContent='SSE = '+f(l.sseY)+' · centered R² = '+f(l.r2Y);
  $('quad-summary').textContent='SSE = '+f(d.sse)+' · centered R² = '+f(d.r2);
  $('scaled-equation').textContent='Stable evaluation: z = (x − x̄)/'+f(d.scale)+'; ŷ = '+f(d.meanY+d.coef[0])+term(d.coef[1],'z')+term(d.coef[2],'z²')+'. Raw x coefficients can be poorly conditioned for large offsets.';
  const pearson2=l.r===null?null:l.r*l.r;
  const corrLine=d.corrLine===null?null:d.corrLine*d.corrLine;
  const rows=[['SSE',l.sseY,d.sse],['Centered R²',l.r2Y,d.r2],['Pearson r(X,Y)² · same data',pearson2,pearson2],['Corr(Y, fitted Y)²',corrLine,d.corr===null?null:d.corr*d.corr],['Adjusted R²',d.adjLinear,d.adjusted]];
  $('comparison-rows').innerHTML=rows.map(row=>'<tr><th scope="row">'+row[0]+'</th><td>'+f(row[1])+'</td><td>'+f(row[2])+'</td></tr>').join('');
  if(d.r2===null)$('conclusion').textContent='Y is constant: SST = 0, so centered R² and Pearson correlations are undefined. The fitted constant still minimizes squared error.';
  else{
   const diff=d.r2-pearson2;
   $('conclusion').textContent=Math.abs(diff)<1e-10?'The quadratic R² equals r(X,Y)² within numerical tolerance: curvature adds no detectable training improvement in this dataset.':'Quadratic R² = '+f(d.r2)+' while r(X,Y)² = '+f(pearson2)+'. These measure different things: the curved model explains variation that the original linear association does not capture.';
  }
  $('gain').textContent=d.gain===null?'A nonconstant response is needed for the gain comparison.':'Improvement computed from the orthogonal curvature projection: '+f(d.gain)+'. Direct R² difference: '+f(d.r2-l.r2Y)+'. Corr(Y, fitted Y)² = '+f(d.corr===null?null:d.corr*d.corr)+'.';
  $('residual-caption').textContent='First '+Math.min(100,d.n)+' of '+d.n+' observations; all rows contribute to both fits.';
  $('residual-rows').innerHTML=d.pairs.slice(0,100).map(([x,y],i)=>'<tr><th scope="row">'+(i+1)+'</th>'+[x,y,R.predictY(l,x),d.fitted[i],d.residuals[i]].map(v=>'<td>'+f(v)+'</td>').join('')+'</tr>').join('');
  plot();$('fit-status').textContent='Fitted both models to '+d.n+' observations using all pairs.';
 }catch(e){current=null;$('fit-results').hidden=true;$('fit-status').textContent=e.message;}
}
function load(key){$('preset').value=key;$('header').checked=true;$('pairs').value='X,Y\n'+Q.examples[key].map(p=>p.join(',')).join('\n');fit();}
function dirty(){current=null;$('preset').value='custom';$('fit-results').hidden=true;$('fit-status').textContent='Data changed. Fit again to update the comparison.';}
$('pairs').addEventListener('input',dirty);$('header').addEventListener('change',dirty);
$('preset').addEventListener('change',()=>{if($('preset').value!=='custom')load($('preset').value);else $('pairs').focus();});
$('fit').addEventListener('click',fit);$('reset').addEventListener('click',()=>load('curved'));$('residuals').addEventListener('change',plot);
window.addEventListener('resize',plot);load('curved');
})();
