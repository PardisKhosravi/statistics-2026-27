(function(root){
'use strict';
const sum=arr=>{let s=0,c=0;for(const x of arr){const y=x-c,t=s+y;c=(t-s)-y;s=t;}return s;};
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
function fit(records,regression){
 const linear=regression.fit(records),pairs=linear.pairs,n=pairs.length;
 if(n<3||new Set(pairs.map(p=>p[0])).size<3)throw Error('A unique quadratic needs at least three distinct X values.');
 const {originX,offsetX,meanY}=linear;
 const dx=pairs.map(p=>(p[0]-originX)-offsetX),scale=Math.max(...dx.map(Math.abs));
 const z=dx.map(x=>x/scale),yc=pairs.map(p=>(p[1]-linear.originY)-linear.offsetY);
 const cols=[z.map(()=>1),z,z.map(x=>x*x)],Q=[],matrix=Array.from({length:3},()=>Array(3).fill(0));
 // Twice-reorthogonalized modified Gram-Schmidt on centered/scaled columns.
 for(let j=0;j<3;j++){
  const v=cols[j].slice();
  for(let pass=0;pass<2;pass++)for(let i=0;i<j;i++){
   const proj=dot(Q[i],v);matrix[i][j]+=proj;for(let r=0;r<n;r++)v[r]-=proj*Q[i][r];
  }
  const norm=Math.sqrt(dot(v,v));
  if(norm<1e-10*Math.sqrt(n))throw Error('The quadratic design is nearly rank deficient. Use better-separated X values.');
  matrix[j][j]=norm;Q.push(v.map(x=>x/norm));
 }
 const rhs=Q.map(q=>dot(q,yc)),coef=[0,0,0];
 for(let i=2;i>=0;i--){let v=rhs[i];for(let j=i+1;j<3;j++)v-=matrix[i][j]*coef[j];coef[i]=v/matrix[i][i];}
 const centeredFit=z.map(x=>coef[0]+coef[1]*x+coef[2]*x*x),residuals=yc.map((v,i)=>v-centeredFit[i]);
 const sse=dot(residuals,residuals),sst=linear.syy;
 const r2=sst>0?Math.max(0,Math.min(1,1-sse/sst)):null;
 const linearCenter=dx.map(x=>linear.byx*x),ssLinear=dot(linearCenter,linearCenter);
 const corrLine=sst>0&&ssLinear>sst*1e-24?Math.max(-1,Math.min(1,dot(yc,linearCenter)/Math.sqrt(sst)/Math.sqrt(ssLinear))):null;
 const fitMean=sum(centeredFit)/n,centeredF=centeredFit.map(v=>v-fitMean),ssFit=dot(centeredF,centeredF);
 const corr=sst>0&&ssFit>sst*1e-24?Math.max(-1,Math.min(1,dot(yc,centeredF)/Math.sqrt(sst)/Math.sqrt(ssFit))):null;
 const center=linear.meanX,c=coef[2]/scale/scale,b=coef[1]/scale-2*c*center,a=meanY+coef[0]-coef[1]/scale*center+c*center*center;
 const gain=sst>0?rhs[2]*rhs[2]/sst:null;
 const adjusted=sst>0&&n>3?1-(sse/(n-3))/(sst/(n-1)):null;
 const adjLinear=sst>0&&n>2?1-(linear.sseY/(n-2))/(sst/(n-1)):null;
 return {linear,pairs,n,originX,offsetX,scale,coef,a,b,c,meanY,fitted:centeredFit.map(v=>meanY+v),residuals,sse,sst,r2,corr,corrLine,gain,adjusted,adjLinear};
}
function predict(d,x){const z=((x-d.originX)-d.offsetX)/d.scale;return d.meanY+d.coef[0]+d.coef[1]*z+d.coef[2]*z*z;}
const examples={
 curved:[[-3,9.3],[-2,3.8],[-1,1.3],[0,-.2],[1,1.1],[2,4.2],[3,8.7]],
 parabola:[[-2,4],[-1,1],[0,0],[1,1],[2,4]],
 straight:[[-3,-5],[-2,-3],[-1,-1],[0,1],[1,3],[2,5],[3,7]],
 noGain:[[-2,-5],[-1,-1],[0,1],[1,3],[2,7]],
 meanOnly:[[-2,-1],[-1,2],[0,0],[1,-2],[2,1]],
 constant:[[-2,3],[-1,3],[0,3],[1,3],[2,3]]
};
const api={fit,predict,examples};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Quadratic9=api;
})(typeof window==='undefined'?globalThis:window);
