import fs from 'node:fs';import assert from 'node:assert';
const Cloud={db:{getDocument:(...a)=>['g',...a],updateDocument:(...a)=>['u',...a]}};
const R=new Function('CFG','Cloud',fs.readFileSync('js/pkl-inti.js','utf8')+fs.readFileSync('js/pkl-layar-react.js','utf8')+';return [pkRepoAmbil,pkRepoTimpa]')({DB:'d'},Cloud);
assert.deepStrictEqual(R[0]('c','i'),['g','d','c','i']);assert.deepStrictEqual(R[1]('c','i',{a:1}),['u','d','c','i',{a:1}]);
console.log('repo sama');
