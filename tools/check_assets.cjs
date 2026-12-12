const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assets = path.resolve(__dirname, '../app/src/main/assets');
const file = name => fs.readFileSync(path.join(assets, name));
const {lessons,prayers,recitations,questions,lessonArt} = vm.runInNewContext(file('lessons.js').toString()+'\n({lessons,prayers,recitations,questions,lessonArt});');
assert.equal(lessons.wudu.steps.length,7);
const expected = [['prayer','صبح',2,11],['dhuhr','ظهر',4,18],['asr','عصر',4,18],['maghrib','مغرب',3,15],['isha','عشا',4,18]];
assert.equal(prayers.length,expected.length);
assert.equal(Object.keys(lessons).length,6);
for (const [i,[id,name,count,length]] of expected.entries()) {
  assert.deepEqual(Array.from(prayers[i]).slice(0,3),[id,name,count]);
  const l = lessons[id];
  assert.equal(l.count,count);
  assert.equal(l.steps.length,length);
  assert.ok(l.steps[0][1].includes(`نماز ${name}`));
  const groups = ['اول','دوم','سوم','چهارم'].map(r=>l.steps.filter(s=>s[5]===`رکعت ${r}`).map(s=>Array.from(s[4]).join('+')).join(','));
  assert.equal(groups[0],'takbir,fatiha+tawhid,tasbih,tasbih');
  assert.equal(groups[1],'fatiha+tawhid,qunut,tasbih,tasbih,tashahhud'+(count===2?',salam':''));
  assert.equal(groups[2],count===2?'':count===3?'tasbihat,tasbih,tasbih,tashahhud,salam':'tasbihat,tasbih,tasbih');
  assert.equal(groups[3],count===4?'tasbihat,tasbih,tasbih,tashahhud,salam':'');
}
assert.equal(Object.keys(recitations).length,8);
const seen = new Set(), artwork = new Set();
function art(id, key) {
  const name = lessonArt(id,key);
  assert.ok(name.startsWith(`art/${id}/`));
  const data = file(name);
  if (name.endsWith('.webp')) assert.equal(data.toString('ascii',8,12),'WEBP');
  else assert.match(data.toString(), /^<svg [^>]*viewBox="0 0 640 426"[^>]*>[\s\S]+<\/svg>\n$/);
  artwork.add(name);
}
for(const [id,l] of Object.entries(lessons)) for(const [title,info,image,page,clips] of l.steps){
  assert.ok(title && info && page>=26 && page<=55);
  art(id,image);
  for(const clip of clips){ assert.ok(recitations[clip]); seen.add(clip); }
}
for(const [id] of prayers) for(const name of ['p4','p6']) art(id,name);
assert.equal(artwork.size,38);
for (const key of ['p2','p3','p5','p6']) assert.equal(new Set(prayers.map(([id])=>file(lessonArt(id,key)).toString())).size,5);
assert.equal(seen.size,Object.keys(recitations).length);
for(const [id,[title,lines,meaning]] of Object.entries(recitations)) {
  assert.ok(title && lines.length && meaning);
  for (const folder of ['audio','audio/voice2']) {
    const mp3 = file(`${folder}/${id}.mp3`);
    assert.ok(mp3.length>1000 && (mp3.toString('ascii',0,3)==='ID3' || (mp3[0]===255 && (mp3[1]&224)===224)), `${folder}/${id}.mp3`);
  }
  assert.notDeepEqual(file(`audio/${id}.mp3`),file(`audio/voice2/${id}.mp3`));
}
assert.equal(questions.length,8);
for(const [text,opts,answer,feedback] of questions) assert.ok(text && opts[answer] && opts.length===3 && feedback);
assert.ok(file('fonts/Vazirmatn.ttf').length>1000);
new vm.Script(file('app.js').toString());
const stepCount = Object.values(lessons).reduce((sum,l)=>sum+l.steps.length,0);
console.log(`Content checks passed (${stepCount} steps, ${artwork.size} illustrations, ${2*seen.size} audio files, ${questions.length} quiz questions).`);
