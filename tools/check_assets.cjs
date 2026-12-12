const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assets = path.resolve(__dirname, '../app/src/main/assets');
const file = name => fs.readFileSync(path.join(assets, name));
const {lessons,recitations,questions} = vm.runInNewContext(file('lessons.js').toString()+'\n({lessons,recitations,questions});');
assert.equal(lessons.wudu.steps.length,7);
assert.equal(lessons.prayer.steps.length,11);
assert.equal(Object.keys(recitations).length,7);
const seen = new Set();
for(const l of Object.values(lessons)) for(const [title,info,image,page,clips] of l.steps){
  assert.ok(title && info && page>=26 && page<=55);
  assert.equal(file(`images/${image}.webp`).toString('ascii',8,12),'WEBP');
  for(const clip of clips){ assert.ok(recitations[clip]); seen.add(clip); }
}
for(const name of ['p4','p6']) assert.equal(file(`images/${name}.webp`).toString('ascii',8,12),'WEBP');
assert.equal(seen.size,Object.keys(recitations).length);
for(const [id,[title,lines,meaning]] of Object.entries(recitations)) {
  assert.ok(title && lines.length && meaning);
  const mp3 = file(`audio/${id}.mp3`);
  assert.ok(mp3.length>1000 && (mp3.toString('ascii',0,3)==='ID3' || (mp3[0]===255 && (mp3[1]&224)===224)));
}
assert.equal(questions.length,5);
for(const [text,opts,answer,feedback] of questions) assert.ok(text && opts[answer] && opts.length===3 && feedback);
assert.ok(file('fonts/Vazirmatn.ttf').length>1000);
new vm.Script(file('app.js').toString());
console.log('Content checks passed (18 steps, 7 audio files, 5 quiz questions).');
