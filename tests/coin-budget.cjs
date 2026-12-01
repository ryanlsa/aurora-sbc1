const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const script = id => html.match(new RegExp('<script id="'+id+'"[^>]*>([\\s\\S]*?)</script>'))[1];
const makeSolver = new Function('postMessage','self',script('linkRule')+script('engine')+';return solve');
function run({budget, owned=true, fee=100, inspect=true}){
  const players=Array.from({length:11},(_,i)=>({
    id:String(i),u:i,c:0,n:0,l:0,rating:80,price:1000,owned,available:true,pos:i===0?'CF':'CB'
  }));
  let last;
  makeSolver(message=>{last=message;}, {})({
    players, slots:players.map((p,i)=>[i===0?'ST':'CB']),edges:[],seed:2,effort:30,
    req:{coinBudget:budget,chem:0,rating:76,maxNation:11,maxClub:11,maxLeague:11,modifiers:true,modPrice:fee},
    inspect:inspect?{ids:players.map(p=>p.id)}:undefined
  });
  return last;
}
assert.equal(run({budget:99}).result.metrics.valid,false);
assert.equal(run({budget:100}).result.metrics.valid,true);
assert.equal(run({budget:0,fee:0}).result.metrics.valid,true);
assert.equal(run({budget:0,owned:false,inspect:false}).type,'error');
assert.equal(run({budget:11099,owned:false}).result.metrics.valid,false);
assert.equal(run({budget:11100,owned:false}).result.metrics.valid,true);
assert.equal(run({owned:false}).result.metrics.valid,true);
console.log('Coin limit includes purchases and modifiers, supports zero, and preserves unlimited searches.');
