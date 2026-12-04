const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),P=require('../assets/poisson9.js'),Q=require('../assets/quadratic9.js'),R=require('../assets/regression8.js');
const ctx={window:{},setTimeout};vm.createContext(ctx);vm.runInContext(fs.readFileSync('assets/stochastic.js','utf8'),ctx);const rng=ctx.window.StochasticLab.rng;
let count=0;function near(a,b,t=2e-12){assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),a+' vs '+b);count++;}
const config={rate:2,m:5000,k:10,seed:20261204},sim=P.simulate(config,rng);
const repeat=P.simulate(config,rng);assert.deepEqual(sim,repeat);count++;
const prefix=P.simulate({...config,m:100,k:4},rng);
for(let run=0;run<100;run++)for(let j=0;j<4;j++){near(prefix.arrivals[run*4+j],sim.arrivals[run*10+j]);near(prefix.gaps[run*4+j],sim.gaps[run*10+j]);}
const scale=P.simulate({...config,rate:4,m:100},rng);
for(let i=0;i<1000;i++)near(scale.arrivals[i]*2,sim.arrivals[i]);
for(let run=0;run<config.m;run++){
 let total=0;for(let j=0;j<config.k;j++){const i=run*config.k+j;assert.ok(sim.gaps[i]>0);total+=sim.gaps[i];near(total,sim.arrivals[i]);}
}
for(const j of [1,5,10]){
 const v=P.values(sim,j),g=P.moments(v.gaps),a=P.moments(v.arrivals);
 near(g.mean,.5,.04);near(g.variance,.25,.04);near(a.mean,j/2,.04);near(a.variance,j/4,.08);
 assert.ok(P.cdfDistance(v.gaps,t=>P.gammaCDF(t,1,2))<.035);assert.ok(P.cdfDistance(v.arrivals,t=>P.gammaCDF(t,j,2))<.035);count+=2;
 const bins=P.bins(v.arrivals,t=>P.gammaCDF(t,j,2),(j+6*Math.sqrt(j))/2);
 near(bins.bins.reduce((s,b)=>s+b.observed,0),1);near(bins.bins.reduce((s,b)=>s+b.theory,0)+bins.tail,1);count+=2;
}
near(P.gammaCDF(0,5,2),0);near(P.gammaCDF(1,1,2),1-Math.exp(-2));near(P.gammaPDF(0,1,2),2);
near(P.gammaCDF(1,2,2),1-3*Math.exp(-2));
near(P.cdfDistance([.5,.5],x=>x),.5);
for(const c of [{...config,rate:0},{...config,m:1},{...config,k:0},{...config,seed:-1}]){assert.throws(()=>P.simulate(c,rng));count++;}
for(const points of Object.values(Q.examples)){
 const d=Q.fit(points,R);
 if(d.r2!==null){near(d.r2-d.linear.r2Y,d.gain);assert.ok(d.r2+1e-12>=d.linear.r2Y);count++;}
 if(d.corr!==null)near(d.r2,d.corr*d.corr);
 near(d.residuals.reduce((s,e)=>s+e,0),0);
 near(d.residuals.reduce((s,e,i)=>s+e*d.pairs[i][0],0),0);
 near(d.residuals.reduce((s,e,i)=>s+e*d.pairs[i][0]**2,0),0);
}
const exact=Q.fit(Q.examples.parabola,R);near(exact.a,0);near(exact.b,0);near(exact.c,1);near(exact.r2,1);near(exact.linear.r,0);assert.equal(exact.corrLine,null);
const mean=Q.fit(Q.examples.meanOnly,R);near(mean.r2,0);assert.equal(mean.corr,null);
const constant=Q.fit(Q.examples.constant,R);assert.equal(constant.r2,null);assert.equal(constant.adjusted,null);count+=4;
const triangle=Q.fit([[0,1],[1,6],[2,17]],R);near(triangle.a,1);near(triangle.b,2);near(triangle.c,3);assert.equal(triangle.adjusted,null);
const large=Q.fit([[-2,9],[-1,2],[0,1],[1,6],[2,17]].map(([x,y])=>[x+1e10,y]),R);
for(const [x,y] of large.pairs)near(Q.predict(large,x),y,1e-12);
assert.throws(()=>Q.fit([[0,1],[0,2],[1,3]],R));assert.throws(()=>Q.fit([[0,1],[1e-12,2],[1,3]],R));count+=2;
console.log('PASS · '+count+' Lesson 9 numerical checks, prefixes, normalization, residual orthogonality and R² identities');
