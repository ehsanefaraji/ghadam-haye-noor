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
const wuduFiles = ['01-intent','02-face','03-right-arm','04-left-arm','05-head','06-right-foot','07-left-foot'].map(name=>`${name}.webp`);
const wuduSizes = Array.from({length:7},()=>[540,540]);
const currentWuduDir = 'art/wudu/painted';
assert.deepEqual(fs.readdirSync(path.join(assets,currentWuduDir)).sort(),wuduFiles);
assert.equal(lessonArt('wudu','w8'),null);
assert.deepEqual(Array.from(lessons.wudu.steps,s=>s[2]),wuduFiles.map((_,i)=>`w${i+1}`));
const boyFiles = ['standing','takbir','standing','bow','standing','prostrate','seated','standing',null,'seated'];
function art(id,key) {
  const ref = lessonArt(id,key);
  if (id==='wudu') {
    const index = Number(key.slice(1))-1;
    assert.equal(ref.src,`${currentWuduDir}/${wuduFiles[index]}`);
    assert.deepEqual([ref.width,ref.height],wuduSizes[index]);
    const image = file(ref.src);
    assert.ok(image.length>1000,ref.src);
    assert.equal(image.toString('ascii',0,4),'RIFF');
    assert.equal(image.toString('ascii',8,16),'WEBPVP8L');
  } else {
    const pose = boyFiles[Number(key.slice(1))];
    if (pose === null) { assert.equal(ref,null); return; }
    assert.ok(pose,key);
    assert.equal(ref.src,`art/prayers/boy/${pose}.webp`);
    const image = file(ref.src);
    assert.ok(image.length>1000,ref.src);
    assert.equal(image.toString('ascii',0,4),'RIFF');
    assert.equal(image.toString('ascii',8,12),'WEBP');
    if (pose==='seated') assert.deepEqual([ref.width,ref.height],[159,301]);
  }
  artwork.add(ref.src);
}
for(const [id,l] of Object.entries(lessons)) for(const [title,info,image,page,clips] of l.steps){
  assert.ok(title && info && page>=26 && page<=55);
  art(id,image);
  for(const clip of clips){ assert.ok(recitations[clip]); seen.add(clip); }
}
for(const [id] of prayers) for(const name of ['p4','p6']) art(id,name);
assert.equal(artwork.size,12);
assert.equal(new Set(wuduFiles.map(name=>file(`${currentWuduDir}/${name}`).toString('hex'))).size,7);
assert.deepEqual(fs.readdirSync(path.join(assets,'art','prayers')),['boy']);
assert.deepEqual(fs.readdirSync(path.join(assets,'art','prayers','boy')).sort(),['bow.webp','prostrate.webp','seated.webp','standing.webp','takbir.webp']);
for (const [id] of prayers) assert.ok(!fs.existsSync(path.join(assets,'art',id)),`obsolete prayer art: ${id}`);
assert.equal(seen.size,Object.keys(recitations).length);
const audioFolders = ['audio','audio/voice2','audio/voice3'];
for(const [id,[title,lines,meaning]] of Object.entries(recitations)) {
  assert.ok(title && lines.length && meaning);
  const mp3s = audioFolders.map(folder => {
    const mp3 = file(`${folder}/${id}.mp3`);
    assert.ok(mp3.length>1000 && (mp3.toString('ascii',0,3)==='ID3' || (mp3[0]===255 && (mp3[1]&224)===224)), `${folder}/${id}.mp3`);
    return mp3;
  });
  for (const [i,mp3] of mp3s.entries()) for (const earlier of mp3s.slice(0,i)) assert.notDeepEqual(mp3,earlier);
}
assert.equal(questions.length,8);
for(const [text,opts,answer,feedback] of questions) assert.ok(text && opts[answer] && opts.length===3 && feedback);
assert.ok(file('fonts/Vazirmatn.ttf').length>1000);
new vm.Script(file('app.js').toString());
const stepCount = Object.values(lessons).reduce((sum,l)=>sum+l.steps.length,0);
console.log(`Content checks passed (${stepCount} steps, ${artwork.size} illustrations, ${audioFolders.length*seen.size} audio files, ${questions.length} quiz questions).`);
