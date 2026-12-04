/* Centered, compensated least-squares calculations for an educational lab. */
(function(root){
'use strict';
const decimal=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function numeric(records){
 if(records.length<2||records.length>2000)throw Error('Use between 2 and 2,000 paired observations.');
 return records.map((row,i)=>{
  if(row.length!==2)throw Error('Observation '+(i+1)+': expected two values.');
  return row.map(value=>{
   const text=String(value).trim(),x=Number(text);
   if(!decimal.test(text)||!Number.isFinite(x))throw Error('Observation '+(i+1)+': use finite decimal numbers.');
   if(Math.abs(x)>1e12||(x!==0&&Math.abs(x)<1e-12))throw Error('Observation '+(i+1)+': use zero or magnitudes from 1e−12 to 1e12.');
   return x;
  });
 });
}
function sum(values){
 let total=0,c=0;for(const value of values){const y=value-c,t=total+y;c=(t-total)-y;total=t;}return total;
}
function fit(records){
 const pairs=numeric(records),n=pairs.length,originX=pairs[0][0],originY=pairs[0][1];
 const ux=pairs.map(p=>p[0]-originX),uy=pairs.map(p=>p[1]-originY);
 const offsetX=sum(ux)/n,offsetY=sum(uy)/n;
 const dx=ux.map(x=>x-offsetX),dy=uy.map(y=>y-offsetY);
 const meanX=originX+offsetX,meanY=originY+offsetY;
 const sxx=sum(dx.map(x=>x*x)),syy=sum(dy.map(y=>y*y)),sxy=sum(dx.map((x,i)=>x*dy[i]));
 const byx=sxx>0?sxy/sxx:null,bxy=syy>0?sxy/syy:null;
 const ayx=byx===null?null:meanY-byx*meanX,axy=bxy===null?null:meanX-bxy*meanY;
 const r=sxx>0&&syy>0?Math.max(-1,Math.min(1,sxy/Math.sqrt(sxx)/Math.sqrt(syy))):null;
 const residualY=byx===null?null:dy.map((y,i)=>y-byx*dx[i]);
 const residualX=bxy===null?null:dx.map((x,i)=>x-bxy*dy[i]);
 const sseY=residualY===null?null:sum(residualY.map(e=>e*e));
 const sseX=residualX===null?null:sum(residualX.map(e=>e*e));
 const product=byx===null||bxy===null?null:byx*bxy;
 return {pairs,n,originX,originY,offsetX,offsetY,meanX,meanY,sxx,syy,sxy,byx,bxy,ayx,axy,r,
  product,root:product===null?null:Math.sign(sxy)*Math.sqrt(product),residualY,residualX,sseY,sseX,
  r2Y:syy>0&&sseY!==null?1-sseY/syy:null,
  varianceX:sxx/(n-1),varianceY:syy/(n-1),covariance:sxy/(n-1)};
}
function predictY(d,x){return d.byx===null?null:d.meanY+d.byx*((x-d.originX)-d.offsetX);}
function predictX(d,y){return d.bxy===null?null:d.meanX+d.bxy*((y-d.originY)-d.offsetY);}
const examples={
 positive:[[1,2],[2,4],[3,5],[4,4],[5,7],[6,9],[7,8],[8,11]],
 negative:[[1,12],[2,10],[3,11],[4,7],[5,7],[6,4],[7,5],[8,2]],
 nonlinear:[[-2,4],[-1,1],[0,0],[1,1],[2,4]],
 perfect:[[-2,-3],[-1,-1],[0,1],[1,3],[2,5]],
 constant:[[2,1],[2,2],[2,3],[2,4]]
};
const api={numeric,fit,predictX,predictY,examples};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Regression8=api;
})(typeof window==='undefined'?globalThis:window);
