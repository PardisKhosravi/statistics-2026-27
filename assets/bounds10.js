(function(root){
'use strict';
function discrete(records){
 if(!records.length||records.length>50)throw Error('Use 1–50 support rows.');
 const values=records.map((p,i)=>{
  if(p.length!==2||p.some(x=>!String(x).trim()))throw Error('Row '+(i+1)+': enter a value and probability.');
  const x=Number(p[0]),prob=Number(p[1]);
  if(!Number.isFinite(x)||Math.abs(x)>1e6||!Number.isFinite(prob)||prob<0||prob>1)throw Error('Use finite values within ±1,000,000 and probabilities in [0,1].');
  return {x,p:prob};
 });
 const total=values.reduce((s,v)=>s+v.p,0);
 if(Math.abs(total-1)>1e-10)throw Error('Probabilities must sum to 1 (tolerance 1e−10).');
 values.forEach(v=>v.p/=total);
 const mean=values.reduce((s,v)=>s+v.x*v.p,0),variance=values.reduce((s,v)=>s+(v.x-mean)**2*v.p,0);
 return {values,mean,variance,nonnegative:values.every(v=>v.p===0||v.x>=0)};
}
function evaluate(model,a,d,normalCDF){
 if(!Number.isFinite(a)||a<=0||a>8||!Number.isFinite(d)||d<=0||d>8)throw Error('Both thresholds must be in (0, 8].');
 let mean,variance,nonnegative,markovTail,chebTail;
 if(model.type==='discrete'){
  const m=discrete(model.records);({mean,variance,nonnegative}=m);
  markovTail=m.values.filter(v=>v.x>=a).reduce((s,v)=>s+v.p,0);
  chebTail=m.values.filter(v=>Math.abs(v.x-mean)>=d).reduce((s,v)=>s+v.p,0);
 }else if(model.type==='exponential'){
  const rate=model.rate;if(!Number.isFinite(rate)||rate<.1||rate>5)throw Error('Exponential rate must be in [0.1, 5].');
  mean=1/rate;variance=1/rate**2;nonnegative=true;markovTail=Math.exp(-rate*a);
  chebTail=(mean>d?-Math.expm1(-rate*(mean-d)):0)+Math.exp(-rate*(mean+d));
 }else if(model.type==='normal'){
  mean=0;variance=1;nonnegative=false;markovTail=normalCDF(-a);chebTail=2*normalCDF(-d);
 }else throw Error('Unknown probability model.');
 return {mean,variance,nonnegative,markovTail,chebTail,markovRaw:nonnegative?mean/a:null,
  markovBound:nonnegative?Math.min(1,mean/a):null,chebRaw:variance/d**2,chebBound:Math.min(1,variance/d**2)};
}
const api={discrete,evaluate};if(typeof module==='object'&&module.exports)module.exports=api;else root.Bounds10=api;
})(typeof window==='undefined'?globalThis:window);
