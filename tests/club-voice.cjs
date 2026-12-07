const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const searchKey = html.match(/function searchKey\(value\)\{[^\n]+/)[0];
const cleanName = html.match(/function cleanCardName\(s\)\{[^\n]+/)[0];
const matcher = html.slice(html.indexOf('function matchSpokenClub('), html.indexOf('(function setupClubDictation'));
const match = new Function(searchKey + '\n' + cleanName + '\n' + matcher + '\nreturn matchSpokenClub;')();
const cards = [
  {id:'1',name:'Pelé',rating:95},{id:'2',name:'Pelé',rating:98},
  {id:'3',name:'Salah',rating:90},{id:'4',name:'Mo Salah',rating:92}
];
const [pele,salah,unknown]=match('Pele ninety-five and Salah 90, Nobody',cards);
assert.equal(pele.preferred.id,'1');
assert.equal(salah.preferred.id,'3');
assert.deepEqual(unknown.cards,[]);
assert.equal(match('Pele\nPelé',cards).length,1);
assert.equal(match('Pelé',cards)[0].preferred,null);
assert.equal(match('Salah 92',cards)[0].preferred,null);
assert.equal(match('Salah 92',cards)[0].cards[0].id,'4');
assert.equal(match('Pelé 76',cards)[0].cards.length,0);
const dataset=JSON.parse(html.match(/id="dataset" type="application\/json">(.*?)<\/script>/)[1]);
assert.equal(dataset.length,new Set(dataset.map(p=>p.id)).size);
assert(dataset.every(p=>p.rating>=76&&p.rating<=99&&p.assetId));
console.log('Voice matching, ambiguity, spoken ratings and catalogue checks passed.');
