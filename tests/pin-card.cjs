const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const script = id => html.match(new RegExp('<script id="'+id+'"[^>]*>([\\s\\S]*?)</script>'))[1];
const makeSolver = new Function('postMessage','self',script('linkRule')+script('engine')+';return solve');
const players = Array.from({length:13},(_,i)=>({
  id:String(i),u:i===12?11:i,c:0,n:0,l:0,rating:80,price:i===11?5000:100,available:true,
  pos:i<2||i>=11?'ST':'CB'
}));
function run(pinSlot, coinBudget, inspect){
  const messages=[];
  makeSolver(message=>messages.push(message),{})({
    players,slots:players.slice(0,11).map(p=>[p.pos]),edges:[],seed:23,effort:600,inspect,
    req:{pinCard:'11',pinSlot,coinBudget,chem:0,rating:76,maxNation:11,maxClub:11,maxLeague:11}
  });
  return messages.at(-1);
}
const result=run(0);
assert.equal(result.type,'done');
assert(Object.keys(result.choices).length>0);
for(const choice of Object.values(result.choices)){
  assert.equal(choice.squad[0].id,'11');
  assert(!choice.squad.some(p=>p.id==='12'));
}
assert.match(run(2).message,/cannot play that position/);
assert.match(run(0,5999).message,/6,000 coins/);
const ids=result.choices.cheapest.squad.map(p=>p.id);
assert.deepEqual(run(0,6000,{ids,slot:0}).options,[]);
assert(!run(0,6000,{ids,slot:1}).options.some(option=>option.squad[1].id==='12'));
console.log('Pinned positions, alternate versions, budget and replacements passed.');
