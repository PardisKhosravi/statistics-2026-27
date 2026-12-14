(function(root){
'use strict';
function between(v,a,b,name,integer=false){if(!Number.isFinite(v)||v<a||v>b||(integer&&!Number.isInteger(v)))throw Error(name+' must be '+(integer?'an integer ':'')+'between '+a+' and '+b+'.');}
function ouStep(theta,h){
 if(h===0)return {decay:1,cross:0,variance:0,bridge:0};
 if(theta===0)return {decay:1,cross:h,variance:h,bridge:0};
 const x=theta*h,c=-Math.expm1(-x)/x,v=-Math.expm1(-2*x)/(2*x);
 const difference=x<.001?x*x*(1/12-x/12+17*x*x/360-7*x**3/360+43*x**4/6720):Math.max(0,v-c*c);
 return {decay:Math.exp(-x),cross:h*c,variance:h*v,bridge:h*difference};
}
function theory(c,t){
 const gbmMean=c.start*Math.exp(c.mu*t),v=ouStep(c.theta,t);
 return {gbmMean,gbmVariance:gbmMean**2*Math.expm1(c.gvol*c.gvol*t),
  ouMean:c.level+(c.start-c.level)*v.decay,ouVariance:c.ovol*c.ovol*v.variance};
}
function normals(random){
 let spare=null;return ()=>{
  if(spare!==null){const z=spare;spare=null;return z;}
  const u=random()+.5/4294967296,v=random()+.5/4294967296;
  const r=Math.sqrt(-2*Math.log(u)),a=2*Math.PI*v;
  spare=r*Math.sin(a);return r*Math.cos(a);
 };
}
function simulate(c,rng){
 between(c.start,.1,5,'Initial value');between(c.mu,-.5,.5,'GBM drift');between(c.gvol,0,1,'GBM volatility');
 between(c.level,-2,2,'OU level');between(c.theta,0,4,'OU speed');between(c.ovol,0,1,'OU volatility');
 between(c.T,.5,10,'Duration');between(c.steps,32,1024,'Time steps',true);between(c.m,100,2000,'Paths',true);between(c.seed,0,4294967295,'Seed',true);
 const h=c.T/c.steps,v=ouStep(c.theta,h),sqrtH=Math.sqrt(h);
 const gm=new Float64Array(c.steps+1),om=new Float64Array(c.steps+1),gs=new Float64Array(c.steps+1),os=new Float64Array(c.steps+1);
 const paths=[];
 for(let run=0;run<c.m;run++){
  const normal=normals(rng((c.seed^0x10d1ff05)>>>0,'rademacher',run));
  let g=c.start,o=c.start;const gp=[[0,g]],op=[[0,o]];
  for(let j=0;j<=c.steps;j++){
   if(j){
    const dw=sqrtH*normal(),bridge=normal();
    const integral=(v.cross/h)*dw+Math.sqrt(v.bridge)*bridge;
    g*=Math.exp((c.mu-.5*c.gvol*c.gvol)*h+c.gvol*dw);
    o=c.level+(o-c.level)*v.decay+c.ovol*integral;
    if(run<5){gp.push([j*h,g]);op.push([j*h,o]);}
   }
   const dg=g-gm[j],doo=o-om[j];gm[j]+=dg/(run+1);om[j]+=doo/(run+1);
   gs[j]+=dg*(g-gm[j]);os[j]+=doo*(o-om[j]);
  }
  if(run<5)paths.push({gbm:gp,ou:op});
 }
 const rows=Array.from({length:c.steps+1},(_,j)=>({t:j*h,gbmMean:gm[j],ouMean:om[j],gbmVariance:gs[j]/(c.m-1),ouVariance:os[j]/(c.m-1),theory:theory(c,j*h)}));
 return {config:{...c},paths,rows};
}
const api={ouStep,theory,normals,simulate};if(typeof module==='object'&&module.exports)module.exports=api;else root.Diffusion10=api;
})(typeof window==='undefined'?globalThis:window);
