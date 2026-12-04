const assert=require('node:assert/strict'),R=require('../assets/regression8.js'),CSV=require('../assets/independence6.js');
let count=0;
function near(a,b,t=2e-12){assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),a+' vs '+b);count++;}
const positive=R.fit(R.examples.positive);near(positive.byx,7/6);near(positive.ayx,1);near(positive.bxy,98/127);
for(const points of Object.values(R.examples)){
 const d=R.fit(points);
 if(d.r!==null){near(d.r,d.root);near(d.product,d.r*d.r);near(d.r2Y,d.r*d.r);}
 if(d.byx!==null){near(d.residualY.reduce((a,b)=>a+b,0),0);near(R.predictY(d,d.meanX),d.meanY);}
 if(d.bxy!==null){near(d.residualX.reduce((a,b)=>a+b,0),0);near(R.predictX(d,d.meanY),d.meanX);}
 const swap=R.fit(points.map(([x,y])=>[y,x]));assert.equal(swap.byx,d.bxy);assert.equal(swap.bxy,d.byx);count+=2;
}
const nonlinear=R.fit(R.examples.nonlinear);near(nonlinear.r,0);near(nonlinear.byx,0);near(nonlinear.bxy,0);
const perfect=R.fit(R.examples.perfect);near(perfect.byx,2);near(perfect.bxy,.5);near(perfect.ayx,1);near(perfect.axy,-.5);near(perfect.sseX,0);near(perfect.sseY,0);
const shifted=R.fit(R.examples.positive.map(([x,y])=>[x+1e11,y-1e11]));
near(shifted.byx,positive.byx);near(shifted.bxy,positive.bxy);near(shifted.r,positive.r);near(shifted.sseY,positive.sseY);
const units=R.fit(R.examples.positive.map(([x,y])=>[100*x,-2*y]));
near(units.r,-positive.r);near(units.byx,-.02*positive.byx);near(units.bxy,-50*positive.bxy);
const cx=R.fit([[2,1],[2,2]]),cy=R.fit([[1,2],[2,2]]),both=R.fit([[1,1],[1,1]]);
assert.equal(cx.byx,null);assert.equal(cx.r,null);near(cx.bxy,0);assert.equal(cy.bxy,null);near(cy.byx,0);assert.equal(both.byx,null);assert.equal(both.bxy,null);count+=5;
near(R.fit([[1,5],[2,2]]).r,-1);
const csv=CSV.parse('X,Y\n"1","2"\n"2","4"');near(R.fit(csv.records).byx,2);
for(const records of [[],[[1,1]],[[1,2],[Infinity,3]],[['0x10',2],[1,3]],[[1e13,1],[0,2]],[['',1],[2,3]],[[1e-13,1],[1,2]],Array.from({length:2001},()=>[1,2])]){assert.throws(()=>R.fit(records));count++;}
console.log('PASS · '+count+' Lesson 8 numerical and edge-case checks');
