(function(root){
'use strict';
const logFact=k=>{let s=0;for(let i=2;i<=k;i++)s+=Math.log(i);return s;};
function poisson(k,lambda){return Math.exp(-lambda+k*Math.log(lambda)-logFact(k));}
function validate(n,a,b){
 if(!Number.isFinite(a)||a<.1||a>5||!Number.isFinite(b)||b<.1||b>5)throw Error('Each λ must be between 0.1 and 5.');
 if(!Number.isInteger(n)||n<a+b||n>100000)throw Error('n must be an integer from ceil(λ₁+λ₂) to 100,000.');
}
function joint(n,a,b,i,j){
 const s=i+j,L=a+b;if(s>n)return 0;
 if(n===L&&s!==n)return 0;
 let log=-logFact(i)-logFact(j)+i*Math.log(a)+j*Math.log(b);
 for(let q=0;q<s;q++)log+=Math.log1p(-q/n);
 if(n>s)log+=(n-s)*Math.log1p(-L/n);
 return Math.exp(log);
}
function marginal(n,lambda,k){
 if(k>n)return 0;if(n===lambda)return k===n?1:0;
 let log=k*Math.log(lambda)-logFact(k);
 for(let q=0;q<k;q++)log+=Math.log1p(-q/n);
 if(n>k)log+=(n-k)*Math.log1p(-lambda/n);
 return Math.exp(log);
}
function compare(n,a,b,K=20){
 validate(n,a,b);
 const grid=[];let finiteMass=0,limitMass=0,window=0;
 for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){
  const p=joint(n,a,b,i,j),q=poisson(i,a)*poisson(j,b);
  grid.push({i,j,p,q});finiteMass+=p;limitMass+=q;window+=Math.abs(p-q)/2;
 }
 const pt=Math.max(0,1-finiteMass),qt=Math.max(0,1-limitMass);
 return {n,a,b,K,grid,p0:1-(a+b)/n,covariance:-a*b/n,finiteTail:pt,limitTail:qt,
  lower:Math.max(0,window+Math.abs(pt-qt)/2),upper:Math.min(1,window+(pt+qt)/2)};
}
const api={poisson,joint,marginal,compare,validate};if(typeof module==='object'&&module.exports)module.exports=api;else root.Rare10=api;
})(typeof window==='undefined'?globalThis:window);
