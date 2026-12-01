const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
function script(id) {
  return html.match(new RegExp('<script id="' + id + '"[^>]*>([\\s\\S]*?)</script>'))[1];
}
const makeSolver = new Function('postMessage', 'self', script('linkRule') + script('engine') + ';return solve');
function compare(ownedPrice) {
  const players = Array.from({length: 12}, (_, i) => ({
    id: String(i), u:i, n:0, l:0, c:0, owned:i===0,
    pos:i===11?'ST':i===0?'ST':'P'+i, price:i===0?ownedPrice:1000,
    rating:80, available:true
  }));
  let done;
  const solve=makeSolver(message=>{if(message.type==='done')done=message;}, {});
  solve({players,slots:players.slice(0,11).map(p=>[p.pos]),edges:[],effort:500,seed:42,
    req:{chem:0,rating:76,maxNation:11,maxClub:11,maxLeague:11}});
  return done;
}
assert.equal(compare(50000).bestCost,11000);
assert.equal(compare(50000).choices.cheapest.metrics.total,10000);
assert.equal(compare(1000).bestCost,10800);
assert.equal(compare(null).bestCost,10800);
console.log('Balanced search, modest club preference, cash-only alternative and unpriced fallback passed');
