/* Teaching computations. No network requests or runtime libraries. */
(function(root){
'use strict';
function integer(x,a,b,name){if(!Number.isInteger(x)||x<a||x>b)throw Error(name+' must be an integer between '+a+' and '+b+'.');return x;}
function rate(x,name){if(!Number.isFinite(x)||x<0||x>1)throw Error(name+' must be between 0 and 1.');return x;}
function alertUpdate(prior,sensitivity,fpr){
  [prior,sensitivity,fpr].forEach((v,i)=>rate(v,['Prior','Sensitivity','False-positive rate'][i]));
  const trueAlert=prior*sensitivity,falseAlert=(1-prior)*fpr,evidence=trueAlert+falseAlert;
  return {trueAlert,falseAlert,evidence,posterior:evidence===0?null:trueAlert/evidence};
}
function betaUpdate(a,b,s,n){
  integer(a,1,50,'Prior α');integer(b,1,50,'Prior β');
  integer(n,0,1000,'Observations');integer(s,0,n,'Successes');
  const A=a+s,B=b+n-s,total=A+B;
  return {a:A,b:B,mean:A/total,variance:A*B/(total*total*(total+1)),weight:(a+b)/total,mle:n?s/n:null};
}
function logGamma(z){
 const c=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
 z--;let x=.99999999999980993;c.forEach((v,i)=>x+=v/(z+i+1));const t=z+7.5;
 return .9189385332046727+(z+.5)*Math.log(t)-t+Math.log(x);
}
function betaDensity(x,a,b){
 const logB=logGamma(a)+logGamma(b)-logGamma(a+b);
 if(x===0)return a===1?b:0;
 if(x===1)return b===1?a:0;
 return Math.exp((a-1)*Math.log(x)+(b-1)*Math.log1p(-x)-logB);
}
function likelihood(x,s,n){
 if(n===0)return 1;
 const peak=s/n;
 const logKernel=t=>(s===0?0:s*Math.log(t))+(n===s?0:(n-s)*Math.log1p(-t));
 if((x===0&&s>0)||(x===1&&s<n))return 0;
 return Math.exp(logKernel(x)-logKernel(peak));
}
function simulation({n,m,seed,epsilon,dependent},rng){
 integer(n,8,2048,'Maximum n');integer(m,20,2000,'Replicates');integer(seed,0,4294967295,'Seed');
 if(!Number.isFinite(epsilon)||epsilon<=0||epsilon>1)throw Error('ε must be in (0, 1].');
 const checkpoints=[...new Set([8,32,128,512,2048,n].filter(k=>k<=n))].sort((a,b)=>a-b);
 const sums=checkpoints.map(()=>[]),paths=[];
 for(let j=0;j<m;j++){
  const random=rng(seed,'rademacher',j),constant=random()<.5?-1:1;
  let s=0,at=0;const path=[];
  for(let k=1;k<=n;k++){
   s+=dependent?constant:(random()<.5?-1:1);
   if(j<5 && (k<=8||k%Math.max(1,Math.floor(n/160))===0||k===n))path.push([k,s/k]);
   if(k===checkpoints[at]){sums[at].push(s);at++;}
  }
  if(j<5)paths.push(path);
 }
 const data=checkpoints.map((k,i)=>{
  const averages=sums[i].map(s=>s/k),zs=sums[i].map(s=>s/Math.sqrt(k));
  const mean=averages.reduce((s,x)=>s+x,0)/m;
  const mse=averages.reduce((s,x)=>s+x*x,0)/m;
  const variance=averages.reduce((s,x)=>s+(x-mean)**2,0)/(m-1);
  const outside=averages.filter(x=>Math.abs(x)>epsilon).length/m;
  return {n:k,mean,mse,variance,outside,zs,theoryMSE:dependent?1:1/k,bound:Math.min(1,(dependent?1:1/k)/epsilon**2)};
 });
 return {data,paths,config:{n,m,seed,epsilon,dependent}};
}
const api={alertUpdate,betaUpdate,betaDensity,likelihood,simulation};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Lesson7=api;
})(typeof window==='undefined'?globalThis:window);
