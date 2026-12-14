const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const D=require('../assets/diffusion10.js'),R=require('../assets/rare10.js'),B=require('../assets/bounds10.js');
const ctx={window:{},setTimeout};vm.createContext(ctx);for(const file of ['stochastic.js','normal5.js'])vm.runInContext(fs.readFileSync('assets/'+file,'utf8'),ctx);
const rng=ctx.window.StochasticLab.rng,cdf=x=>ctx.window.Normal5.cody(x).cdf;
let count=0;function near(a,b,t=2e-12){assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),a+' vs '+b);count++;}
const config={start:1,mu:.1,gvol:.2,level:.4,theta:.8,ovol:.3,T:1,steps:64,m:2000,seed:20261214};
for(const theta of [0,.001,.1,1,4])for(const h of [0,1e-5,.01,.5,2]){
 const s=D.ouStep(theta,h);assert.ok(s.bridge>=0);near(s.variance,s.cross*s.cross/(h||1)+s.bridge,2e-12);count++;
 if(theta>0)near(s.decay,Math.exp(-theta*h));
}
const d=D.simulate(config,rng),repeat=D.simulate(config,rng);assert.deepEqual(d,repeat);count++;
const end=d.rows.at(-1),tt=end.theory;
near(end.gbmMean,tt.gbmMean,.03);near(end.ouMean,tt.ouMean,.03);
near(end.gbmVariance,tt.gbmVariance,.02);near(end.ouVariance,tt.ouVariance,.02);
assert.ok(d.paths.every(p=>p.gbm.every(([t,x])=>x>0)));count++;
const small=D.simulate({...config,m:100},rng);assert.deepEqual(d.paths,small.paths);count++;
const det=D.simulate({...config,gvol:0,ovol:0,m:100},rng);
for(const row of det.rows){near(row.gbmMean,row.theory.gbmMean);near(row.ouMean,row.theory.ouMean);near(row.gbmVariance,0);near(row.ouVariance,0);}
const zero=D.theory({...config,theta:0},2);near(zero.ouMean,config.start);near(zero.ouVariance,config.ovol**2*2);
assert.throws(()=>D.simulate({...config,start:0},rng));assert.throws(()=>D.simulate({...config,m:1},rng));count+=2;
for(const n of [5,20,100,1000,100000]){
 const c=R.compare(n,2,3);
 assert.ok(c.lower<=c.upper+1e-14);near(c.grid.reduce((s,v)=>s+v.p,0)+c.finiteTail,1);
 near(c.grid.reduce((s,v)=>s+v.q,0)+c.limitTail,1);near(c.covariance,-6/n);count++;
 for(let i=0;i<5;i++){
  const marginal=c.grid.filter(v=>v.i===i).reduce((s,v)=>s+v.p,0);
  near(marginal,R.marginal(n,2,i),2e-8);
 }
}
assert.ok(R.compare(1000,2,3).upper<R.compare(20,2,3).lower);count++;
assert.ok(R.compare(100000,2,3).upper<.0001);count++;
assert.throws(()=>R.compare(4,2,3));assert.throws(()=>R.compare(20,0,3));count+=2;
near(R.joint(5,2,3,2,3),.3456);near(R.joint(5,2,3,1,3),0);
const markov={type:'discrete',records:[[0,.8],[5,.2]]},cheb={type:'discrete',records:[[-2,.125],[0,.75],[2,.125]]};
const a=B.evaluate(markov,5,2,cdf);near(a.markovTail,a.markovBound);near(a.markovTail,.2);
const b=B.evaluate(cheb,2,2,cdf);near(b.chebTail,b.chebBound);near(b.chebTail,.25);assert.equal(b.markovBound,null);count++;
for(const model of [markov,cheb,{type:'exponential',rate:.1},{type:'exponential',rate:5},{type:'normal'}])for(const t of [.1,.5,1,2,5,8]){
 const r=B.evaluate(model,t,t,cdf);assert.ok(r.chebTail<=r.chebBound+1e-14);count++;
 if(r.nonnegative){assert.ok(r.markovTail<=r.markovBound+1e-14);count++;}
}
const constant=B.evaluate({type:'discrete',records:[[2,1]]},1,1,cdf);near(constant.chebTail,0);near(constant.chebBound,0);
assert.throws(()=>B.evaluate({type:'discrete',records:[[1,.5]]},1,1,cdf));assert.throws(()=>B.evaluate(markov,0,1,cdf));count+=2;
const zeroMass=B.evaluate({type:'discrete',records:[[-10,0],[1,1]]},1,1,cdf);assert.equal(zeroMass.nonnegative,true);count++;
console.log('PASS · '+count+' Lesson 10 numerical checks: Gaussian coupling, moments, joint Poisson limits and sharp probability bounds');
