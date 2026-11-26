const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),L=require('../assets/lesson7-core.js');
const ctx={window:{},setTimeout};vm.createContext(ctx);vm.runInContext(fs.readFileSync('assets/stochastic.js','utf8'),ctx);const rng=ctx.window.StochasticLab.rng;
let count=0;function near(a,b,t=1e-12){assert.ok(Math.abs(a-b)<=t, a+' vs '+b);count++;}
near(L.alertUpdate(.01,.95,.05).posterior,19/118);
assert.equal(L.alertUpdate(0,.95,0).posterior,null);
near(L.alertUpdate(1,.5,.5).posterior,1);
near(L.alertUpdate(.2,.5,.5).posterior,.2);
assert.throws(()=>L.alertUpdate(-1,.5,.5));
const d=L.betaUpdate(2,8,14,20);near(d.mean,16/30);near(d.variance,224/(900*31));near(d.weight,1/3);
assert.equal(L.betaUpdate(2,8,0,0).mle,null);
assert.throws(()=>L.betaUpdate(2,8,21,20));
for(const [a,b] of [[1,1],[2,8],[16,14],[50,50],[1001,1],[1,1001]]){
 const n=20000,h=1/n;let area=0,first=0;
 for(let i=0;i<=n;i++){const x=i*h,y=L.betaDensity(x,a,b),w=i===0||i===n?1:i%2?4:2;area+=w*y;first+=w*x*y;}
 near(area*h/3,1,5e-8);near(first*h/3,a/(a+b),5e-8);
}
for(const n of [0,1,20,1000])for(const s of [0,Math.floor(n/2),n]){
 near(L.likelihood(n?s/n:.5,s,n),1);
 for(const x of [0,.001,.5,.999,1]){const y=L.likelihood(x,s,n);assert.ok(Number.isFinite(y)&&y>=0&&y<=1.000000000001);count++;}
}
const cfg={n:512,m:1000,seed:20261126,epsilon:.1,dependent:false};
const s=L.simulation(cfg,rng),repeat=L.simulation(cfg,rng);
assert.deepEqual(s,repeat);count++;
const small=L.simulation({...cfg,n:128},rng);
for(let i=0;i<small.data.length;i++)assert.deepEqual(s.data[i],small.data[i]);
for(const v of s.data){near(v.theoryMSE,1/v.n);near(v.bound,Math.min(1,1/v.n/.01));assert.ok(Math.abs(v.mse-v.theoryMSE)<v.theoryMSE*.2);count++;}
const dep=L.simulation({...cfg,dependent:true},rng);
for(const v of dep.data){near(v.mse,1);near(v.theoryMSE,1);near(v.outside,1);assert.ok(v.zs.every(z=>Math.abs(Math.abs(z)-Math.sqrt(v.n))<1e-12));count++;}
assert.throws(()=>L.simulation({...cfg,m:0},rng));
console.log('PASS · '+count+' Lesson 7 numerical checks, quadrature, likelihood endpoints and simulation invariants');
