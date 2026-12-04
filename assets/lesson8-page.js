(()=>{
'use strict';
const {$,esc}=UI,R=Regression8;
let current=null;
const fmt=v=>v===null||!Number.isFinite(v)?'Undefined':v===0?'0':Math.abs(v)<1e-5||Math.abs(v)>=1e8?v.toExponential(6):String(Number(v.toPrecision(8)));
const eq=(axis,a,b,predictor)=>axis+' = '+fmt(a)+(b<0?' − ':' + ')+fmt(Math.abs(b))+' × '+predictor;
function draw(){
 if(!current)return;
 const d=current,w=Math.max(300,Math.min(1000,$('scatter').clientWidth||850)),h=w<500?370:440;
 const left=65,right=20,top=28,bottom=60;
 const xs=d.pairs.map(p=>p[0]-d.originX),ys=d.pairs.map(p=>p[1]-d.originY);
 const extent=values=>{
  let lo=Math.min(...values),hi=Math.max(...values);
  const pad=hi===lo?Math.max(1,Math.abs(lo)*.1):(hi-lo)*.12;
  return [lo-pad,hi+pad];
 };
 const [xmin,xmax]=extent(xs),[ymin,ymax]=extent(ys);
 const X=x=>left+(x-xmin)/(xmax-xmin)*(w-left-right);
 const Y=y=>h-bottom-(y-ymin)/(ymax-ymin)*(h-top-bottom);
 const offsetX=Math.abs(d.meanX)>1e5||(Math.abs(d.meanX)>0&&(xmax-xmin)/Math.abs(d.meanX)<1e-5);
 const offsetY=Math.abs(d.meanY)>1e5||(Math.abs(d.meanY)>0&&(ymax-ymin)/Math.abs(d.meanY)<1e-5);
 const tick=v=>String(Number(v.toPrecision(4)));
 let svg='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Scatter plot of X and Y with both directional least-squares lines"><title>Scatter plot and both regression lines</title><defs><clipPath id="scatter-clip"><rect x="'+left+'" y="'+top+'" width="'+(w-left-right)+'" height="'+(h-top-bottom)+'"/></clipPath></defs>';
 for(let i=0;i<5;i++){
  const u=xmin+(xmax-xmin)*i/4,v=ymin+(ymax-ymin)*i/4;
  svg+='<path d="M'+left+' '+Y(v)+'H'+(w-right)+'" stroke="#ded5e2"/><text x="'+(left-7)+'" y="'+(Y(v)+4)+'" text-anchor="end" fill="#625266" font-size="12">'+esc(tick(offsetY?v:v+d.originY))+'</text>';
  svg+='<text x="'+X(u)+'" y="'+(h-bottom+23)+'" text-anchor="middle" fill="#625266" font-size="12">'+esc(tick(offsetX?u:u+d.originX))+'</text>';
 }
 svg+='<text x="'+left+'" y="17" font-size="14" fill="#30152d">'+esc(offsetY?'Y − '+fmt(d.originY):'Y')+'</text><text x="'+((left+w-right)/2)+'" y="'+(h-10)+'" text-anchor="middle" font-size="14" fill="#30152d">'+esc(offsetX?'X − '+fmt(d.originX):'X')+'</text><g clip-path="url(#scatter-clip)">';
 const segment=(x1,y1,x2,y2,color,dash,width=2)=>'<path d="M'+X(x1)+' '+Y(y1)+'L'+X(x2)+' '+Y(y2)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const mode=$('residual-mode').value;
 if(mode==='yx'&&d.byx!==null)xs.forEach((x,i)=>{svg+=segment(x,ys[i],x,d.offsetY+d.byx*(x-d.offsetX),'#b51f65','3 4',1);});
 if(mode==='xy'&&d.bxy!==null)ys.forEach((y,i)=>{svg+=segment(xs[i],y,d.offsetX+d.bxy*(y-d.offsetY),y,'#6941c6','3 4',1);});
 if(d.byx!==null)svg+=segment(xmin,d.offsetY+d.byx*(xmin-d.offsetX),xmax,d.offsetY+d.byx*(xmax-d.offsetX),'#b51f65','',2.6);
 if(d.bxy!==null)svg+=segment(d.offsetX+d.bxy*(ymin-d.offsetY),ymin,d.offsetX+d.bxy*(ymax-d.offsetY),ymax,'#6941c6','8 5',2.6);
 xs.forEach((x,i)=>{svg+='<circle cx="'+X(x)+'" cy="'+Y(ys[i])+'" r="'+(d.n>300?2:4)+'" fill="#30152d" fill-opacity=".72"><title>Row '+(i+1)+': ('+esc(fmt(d.pairs[i][0]))+', '+esc(fmt(d.pairs[i][1]))+')</title></circle>';});
 const cx=X(d.offsetX),cy=Y(d.offsetY);
 svg+='<path d="M'+cx+' '+(cy-7)+'l7 7 -7 7 -7 -7Z" fill="#087c83" stroke="white" stroke-width="1.5"><title>Sample centroid</title></path></g></svg>';
 $('scatter').innerHTML=svg;
 $('plot-note').textContent='All '+d.n+' observations are drawn; overlapping points can hide multiplicity. '+(mode==='yx'&&d.byx===null?'Vertical residuals are unavailable because X is constant. ':mode==='xy'&&d.bxy===null?'Horizontal residuals are unavailable because Y is constant. ':'')+(offsetX||offsetY?'Axes display the labeled origin offsets to preserve detail for large values. ':'')+'Lines and residuals are clipped to the data window.';
}
function render(){
 const d=current;
 $('n').textContent=d.n;$('r').textContent=fmt(d.r);$('product').textContent=fmt(d.product);$('signed-root').textContent=fmt(d.root);
 $('variable-names').textContent='X: '+d.labels[0]+' · Y: '+d.labels[1]+'. The plot keeps X horizontal and Y vertical for both fits.';
 $('yx-equation').textContent=d.byx===null?'No unique Y-on-X coefficients':eq('ŷ',d.ayx,d.byx,'x');
 $('xy-equation').textContent=d.bxy===null?'No unique X-on-Y coefficients':eq('x̂',d.axy,d.bxy,'y');
 $('yx-values').textContent=d.byx===null?'Sxx = 0: a constant predictor cannot identify a separate intercept and slope.':'a = '+fmt(d.ayx)+' · bY|X = '+fmt(d.byx)+' · vertical SSE = '+fmt(d.sseY);
 $('xy-values').textContent=d.bxy===null?'Syy = 0: a constant predictor cannot identify a separate intercept and slope.':'a′ = '+fmt(d.axy)+' · bX|Y = '+fmt(d.bxy)+' · horizontal SSE = '+fmt(d.sseX);
 if(d.r!==null){
  $('identity').textContent='('+fmt(d.byx)+') × ('+fmt(d.bxy)+') = '+fmt(d.product)+'; r² = '+fmt(d.r*d.r);
  $('identity-reading').textContent='Signed square root = '+fmt(d.root)+'; direct r = '+fmt(d.r)+'. Absolute numerical discrepancy: '+fmt(Math.abs(d.root-d.r))+'. Calculations use full floating-point values; displayed coefficients are rounded.';
 }else{
  $('identity').textContent='The identity is not defined for zero sample variance.';
  $('identity-reading').textContent='A uniquely defined fit can still be displayed in the other direction if its predictor varies.';
 }
 const summary=[['Mean X',d.meanX],['Mean Y',d.meanY],['Sxx',d.sxx],['Syy',d.syy],['Sxy',d.sxy],['Sample variance of X',d.varianceX],['Sample variance of Y',d.varianceY],['Sample covariance',d.covariance],['Vertical SSE',d.sseY],['Horizontal SSE',d.sseX],['Y-on-X R²',d.r2Y],['Pearson r²',d.r===null?null:d.r*d.r]];
 $('summary-rows').innerHTML=summary.map(([name,value])=>'<tr><th scope="row">'+name+'</th><td>'+fmt(value)+'</td></tr>').join('');
 $('residual-rows').innerHTML=d.pairs.slice(0,100).map(([x,y],i)=>'<tr><th scope="row">'+(i+1)+'</th>'+[x,y,R.predictY(d,x),d.residualY===null?null:d.residualY[i],R.predictX(d,y),d.residualX===null?null:d.residualX[i]].map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>').join('');
 $('residual-caption').textContent='Per-observation calculations · first '+Math.min(d.n,100)+' of '+d.n+' rows; every observation is used in the fit.';
 $('reading').textContent=d.r===null?'At least one variable is constant. Pearson correlation is undefined; do not interpret this as r = 0.':Math.abs(d.r)<1e-12?'This dataset has zero correlation within numerical precision. Inspect the shape: nonlinear dependence can remain even when both fitted slopes are zero.':Math.abs(d.r)>1-1e-12?'The data lie on a straight line within numerical precision. Both directional fits coincide geometrically.':'The association is '+(d.r<0?'negative':'positive')+'. The two regressions minimize different errors and are different geometric lines. Pearson r describes the linear component of the pattern, not causation or independence.';
 draw();
}
function analyze(){
 try{
  const parsed=Independence6.parse($('pairs').value,$('header').checked);
  current={...R.fit(parsed.records),labels:parsed.labels};
  render();$('analysis').hidden=false;
  // Plot after unhiding so responsive width is measurable.
  draw();$('status').textContent='Fitted '+current.n+' paired observations. Both regressions include an intercept.';
 }catch(e){current=null;$('analysis').hidden=true;$('status').textContent=e.message;}
}
function load(key){$('preset').value=key;$('header').checked=true;$('pairs').value='X,Y\n'+R.examples[key].map(p=>p.join(',')).join('\n');analyze();}
function dirty(){current=null;$('preset').value='custom';$('analysis').hidden=true;$('status').textContent='Data changed. Fit both regressions to update the results.';}
$('preset').addEventListener('change',()=>{if($('preset').value!=='custom')load($('preset').value);else $('pairs').focus();});
$('pairs').addEventListener('input',dirty);$('header').addEventListener('change',dirty);
$('analyze').addEventListener('click',analyze);$('reset').addEventListener('click',()=>load('positive'));
$('residual-mode').addEventListener('change',draw);
window.addEventListener('resize',draw);
load('positive');
})();
