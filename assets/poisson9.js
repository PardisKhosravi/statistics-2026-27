(function(root){
'use strict';
function integer(v,a,b,name){if(!Number.isInteger(v)||v<a||v>b)throw Error(name+' must be an integer from '+a+' to '+b+'.');}
function factorialLog(k){let s=0;for(let i=2;i<=k;i++)s+=Math.log(i);return s;}
function gammaCDF(t,k,rate){
 if(t<=0)return 0;const x=rate*t;if(x===Infinity)return 1;
 if(k===1)return -Math.expm1(-x);
 if(x<k+1){
  let term=1,total=1;
  for(let i=1;i<1000;i++){term*=x/(k+i);total+=term;if(term<total*2e-16)break;}
  return Math.min(1,Math.exp(-x+k*Math.log(x)-factorialLog(k))*total);
 }
 let term=1,total=1;for(let j=1;j<k;j++){term*=x/j;total+=term;}
 return Math.max(0,Math.min(1,1-Math.exp(-x)*total));
}
function gammaPDF(t,k,rate){
 if(t<0)return 0;if(t===0)return k===1?rate:0;
 return Math.exp(k*Math.log(rate)+(k-1)*Math.log(t)-rate*t-factorialLog(k-1));
}
function exponential(u,rate){return -Math.log1p(-u)/rate;}
function simulate({rate,m,k,seed},rng){
 if(!Number.isFinite(rate)||rate<.1||rate>20)throw Error('Rate λ must be between 0.1 and 20.');
 integer(m,100,20000,'Replicate count');integer(k,1,30,'Maximum arrival index');integer(seed,0,4294967295,'Seed');
 const gaps=new Float64Array(m*k),arrivals=new Float64Array(m*k);
 for(let run=0;run<m;run++){
  const random=rng((seed^0x70a55009)>>>0,'rademacher',run);let t=0;
  for(let j=0;j<k;j++){
   const u=random()+.5/4294967296,w=exponential(u,rate);
   t+=w;gaps[run*k+j]=w;arrivals[run*k+j]=t;
  }
 }
 return {rate,m,k,seed,gaps,arrivals};
}
function values(d,j){
 integer(j,1,d.k,'Selected arrival');
 return {gaps:Array.from({length:d.m},(_,i)=>d.gaps[i*d.k+j-1]),arrivals:Array.from({length:d.m},(_,i)=>d.arrivals[i*d.k+j-1])};
}
function moments(values){
 let n=0,mean=0,ss=0;
 for(const x of values){n++;const delta=x-mean;mean+=delta/n;ss+=delta*(x-mean);}
 return {mean,variance:ss/(n-1)};
}
function cdfDistance(values,cdf){
 const sorted=values.slice().sort((a,b)=>a-b);let d=0;
 sorted.forEach((v,i)=>{const F=cdf(v);d=Math.max(d,Math.abs(i/sorted.length-F),Math.abs((i+1)/sorted.length-F));});
 return d;
}
function bins(values,cdf,upper,count=28){
 const max=Math.max(upper,...values),width=max/count;
 const observed=Array(count).fill(0);for(const x of values)observed[Math.min(count-1,Math.floor(x/width))]++;
 return {max,tail:1-cdf(max),bins:observed.map((n,i)=>({lo:i*width,hi:(i+1)*width,observed:n/values.length,theory:cdf((i+1)*width)-cdf(i*width)}))};
}
const api={simulate,values,moments,gammaCDF,gammaPDF,exponential,cdfDistance,bins};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Poisson9=api;
})(typeof window==='undefined'?globalThis:window);
