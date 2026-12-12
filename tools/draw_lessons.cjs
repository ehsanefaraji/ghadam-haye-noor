/* Original, offline storybook artwork. Regenerate with: node tools/draw_lessons.cjs */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const out = path.resolve(__dirname, '../app/src/main/assets/art');
const themes = {
  prayer:  ['#e4cdeb','#ffccac','#6b96a6','#267575','#174e58','#d68187','#693c31','#efb58b','#efdce9',false],
  dhuhr:   ['#91dceb','#fff0b5','#72ae8b','#bd537c','#80396a','#578c8a','#a34475','#e2a47b','#ffeed1',true],
  asr:     ['#abd9e5','#ffe4a2','#8ea978','#a76539','#684b68','#507ca3','#392b33','#bb7754','#f7e1b9',false],
  maghrib: ['#8372b0','#ffab81','#a96981','#7853a2','#4d387e','#c67853','#a95990','#f1b08e','#f9dfd5',true],
  isha:    ['#343c79','#707ab4','#4b5487','#5279a6','#344871','#659588','#342838','#d89069','#dcd7ed',false],
  wudu:    ['#a6e0df','#eff6d6','#77b3a4','#d26c66','#973e59','#5a9eaf','#482e37','#e4a17d','#e8f4ec',false]
};
const pc = (x,y,r,c,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attrs}/>`;
const oval = (x,y,rx,ry,c,attrs='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${attrs}/>`;
const fill = (d,c,params='')=>`<path d="${d}" fill="${c}" ${params}/>`;
const line = (d,c,n=3,attrs='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
const star = (x,y,r,c)=>fill(`M${x-r} ${y} Q${x} ${y-2} ${x} ${y-r} Q${x+2} ${y} ${x+r} ${y} Q${x} ${y+2} ${x} ${y+r} Q${x-2} ${y} ${x-r} ${y}`,c);
function draw(id, pose) {
  const [sky,light,hill,cloth,dark,mat,hair,skin,wall,girl] = themes[id];
  const dawn = id==='prayer', night=id==='isha', dusk=id==='maghrib';
  const defs = `<defs><linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient><linearGradient id="wall" x2="1" y2="1"><stop stop-color="#fffcf4"/><stop offset="1" stop-color="${wall}"/></linearGradient><linearGradient id="cloth" x2="1" y2="1"><stop stop-color="${cloth}"/><stop offset="1" stop-color="${dark}"/></linearGradient><clipPath id="arch"><path d="M430 200V105a74 74 0 0 1 148 0v95Z"/></clipPath><pattern id="grain" width="27" height="23" patternUnits="userSpaceOnUse">${[[2,4],[15,9],[23,20],[7,16]].map(([x,y],i)=>pc(x,y,.65+i*.13,'#895744')).join('')}</pattern></defs>`;
  let base = `<rect width="640" height="426" fill="url(#wall)"/>`;
  if (id!=='wudu') {
    const sun = night ? `${pc(530,81,19,'#fff2c5')}${pc(538,73,17,sky)}${[470,495,557,549,475].map((x,i)=>star(x,55+i*15,i%2?4:3,'#fff5d3')).join('')}` : `${pc(dawn?486:532,dawn?143:dusk?148:id==='asr'?111:79,dawn||dusk?21:16,'#fff5bc')}`;
    base += `<g clip-path="url(#arch)"><rect x="419" y="25" width="170" height="190" fill="url(#sky)"/>${sun}${!night&&!dusk?fill('M449 106q9-9 16-4q7-15 16-4q13-1 15 8Z','#fff9ed','opacity=".68"'):''}${fill('M423 166q41-40 88 0q42-38 74-8v59H423Z',hill)}${fill('M418 183q56-39 108 1q38-28 65-7v37H418Z',dark,'opacity=".44"')}</g>${line('M430 200V105a74 74 0 0 1 148 0v95ZM504 32v167M432 147H576','#fffbf2',7)}${line('M420 203h168',dark,9,'opacity=".2"')}`;
    base += `${fill('M0 294h640v132H0Z','#d5a88c','opacity=".42"')}${line('M0 297h640','#fff4dc',6)}${line('M0 373h640M0 411h640','#ac785d',2,'opacity=".18"')}`;
    if (night) base+=`${oval(98,249,88,92,'#ffe194','opacity=".28"')}${line('M98 202v78M76 282h44',dark,7)}${fill('M78 163h39l15 44H64Z','#fed487')}`;
    else {
      base += `${line('M94 265q0-47-33-72M96 243q5-54 31-80M96 249q23-32 47-30','#688f74',4)}${oval(67,204,11,25,'#7eaa86','transform="rotate(-39 67 204)"')}${oval(123,181,10,23,'#7eaa86','transform="rotate(31 123 181)"')}${oval(132,222,12,22,'#99b593','transform="rotate(61 132 222)"')}${fill('M70 251h54l-8 33q-4 10-21 10q-17 0-19-10Z',dusk?'#a46572':'#d99275')}`;
    }
    base += `${oval(331,351,211,43,'#76425a','opacity=".13"')}${fill('M207 319H472l57 66H148Z',dark)}${fill('M211 325h257l42 53H167Z',mat)}${line('M212 331h252l31 41H181Z','#ffedca',2,'opacity=".82"')}${line('M428 336l22-4 20 19-19 19h-28l14-19Z','#ffedca',2,'opacity=".74"')}${Array.from({length:23},(_,i)=>line(`M${159+i*16} 385l-4 6`,'#fff6d6',2)).join('')}`;
  } else {
    base += `<rect x="0" y="302" width="640" height="124" fill="#c5e0d9"/>${line('M0 302h640M0 361h640M93 302l-28 124M546 302l36 124','#fffcf6',4)}<rect x="407" y="35" width="147" height="146" rx="49" fill="url(#sky)" stroke="#fffdf2" stroke-width="8"/>${line('M435 125q35-28 89-49M449 145q20-13 31-17','#fff',5,'opacity=".55"')}${line('M81 142v145M104 142v145','#beddd4',3,'opacity=".58"')}`;
  }
  const ink='#48303d';
  function head(x,y,rotation=0) {
    const face = fill('M-22 -24Q5-42 23-22Q30-12 29 1L36 10Q37 13 30 15Q30 35 10 37Q-15 38-25 18Q-33 0-22-24Z',skin,`stroke="${ink}" stroke-width="2"`);
    const haircut = id==='asr'
      ? fill('M-27 13Q-41 5-34-9Q-43-22-28-28Q-29-42-11-41Q-2-51 12-41Q29-46 33-30Q39-22 27-17L20-22Q12-13 5-19Q-9-9-17-15Q-18 2-24 7Z',hair)
      : fill(id==='isha'?'M-28 15Q-43-21-17-36Q7-51 32-25Q38-15 25-17Q10-18 4-24Q-6-10-21-11L-22 4Z':id==='wudu'?'M-27 14Q-42-13-24-32Q-17-43 4-39Q24-41 33-22Q34-9 24-15L17-25Q7-12-17-13L-23 6Z':'M-28 13Q-39 0-34-17Q-30-38-8-39Q-5-46 1-39Q21-42 33-26Q38-15 26-16Q14-17 9-24Q2-12-18-13L-23 4Z',hair);
    const hood=fill('M-29 23Q-46 3-35-23Q-23-49 8-40Q29-37 34-19Q23-27 10-25Q-17-23-19 0Q-18 23 8 35Q19 39 27 28L29 39Q12 44 0 50L-36 40Z',hair,`stroke="${dark}" stroke-width="2"`)+line('M-32-6Q-27-23-13-29M-27 22q9 11 19 14','#ffede4',2,'opacity=".6"');
    return `<g transform="translate(${x} ${y}) rotate(${rotation})">${face}${girl?hood:haircut+oval(-18,10,7,9,skin)+line('M-22 10q4-5 7 1','#ad675d',1.5)}${oval(18,13,8,4,'#df786e','opacity=".45"')}${line('M17 2q4 3 9 0M22 23q4 2 7 0',ink,1.7)}${line('M15-5q4-2 9-1',ink,1.4)}</g>`;
  }
  const limb=(d,c,n)=>line(d,ink,n+3)+line(d,c,n);
  const arm=(d,hand,far=false,n=24)=>limb(d,far?dark:cloth,n)+limb(hand,skin,11);
  const tunic=d=>fill(d,'url(#cloth)',`stroke="${ink}" stroke-width="2.3"`);
  const foot=(x,y,far=false)=>fill(`M${x-10} ${y-12}q9 7 20 7q16-1 17 5q1 6-12 7h-23q-9-1-8-7Z`,far?'#b77d6a':skin,`stroke="${ink}" stroke-width="1.7"`);
  const clay=(x,y)=>`${oval(x,y+2,17,5,'#704252','opacity=".28"')}${fill(`M${x-14} ${y-3}h28v4q0 4-14 4t-14-4Z`,'#94593f')}${oval(x,y-3,14,4,'#c38a5d')}${oval(x,y-3,9,2,'#d8a075')}`;
  let action = '';
  if (id!=='wudu') {
    action+=clay(435,347);
    if (pose==='bow') {
      action+=`${limb('M295 245L302 286 305 335',dark,23)}${foot(306,338,true)}${limb('M282 244L282 285 278 335',dark,26)}${foot(279,341)}${arm('M353 229Q340 257 315 284','M316 283l-8 11',true,20)}${tunic('M273 253Q275 215 305 214L359 215Q373 224 366 248L303 254L300 268Z')}${head(382,239,37)}${arm('M338 234Q320 261 287 282','M289 280l-7 15',false,21)}${line('M284 223q24-7 44-3','#fff3e7',2,'opacity=".42"')}`;
    } else if (pose==='prostrate') {
      action+=`${foot(254,346,true)}${limb('M309 274Q315 299 332 333Q307 346 270 342',dark,22)}${foot(244,349)}${limb('M299 276Q309 307 318 336Q300 350 260 345',dark,26)}${arm('M379 292q19 19 17 31l7 16','M403 339l12 1',true,19)}${tunic('M285 294q1-39 28-37q26 2 67 23q20 8 18 29l-19 15q-37-37-77-23l-3 12Z')}${head(405,328,64)}${arm('M368 306q-3 11-3 18l13 18','M378 342h15',false,20)}`;
    } else if (pose==='seated') {
      action+=`${foot(262,344,true)}${limb('M285 297Q322 305 342 331Q333 343 270 347',dark,23)}${foot(247,347)}${limb('M281 306Q305 318 333 337Q307 350 260 348',dark,25)}${arm('M306 244q13 44 34 72','M338 316l12 12',true,19)}${tunic('M267 239q14-15 34-7q17 9 17 38l-1 49q-15 15-53 6q-9-15-7-39Z')}${head(287,205,12)}${arm('M275 252q-2 33 6 56l38 17','M317 325l14 4',false,22)}${line('M265 306q10 6 17 6','#fff3e7',2,'opacity=".38"')}`;
    } else {
      const hi=pose==='takbir', dua=pose==='qunut';
      action+=`${limb('M303 241L306 286 309 337',dark,22)}${foot(310,339,true)}${limb('M280 244L282 284 276 337',dark,25)}${foot(278,342)}`;
      const arms = hi ? [['M311 176l38 19 2-55','M351 140l2-23'],['M276 177l-4 38 25-40','M297 174l5-23']] : dua ? [['M312 173l21 41 27-26','M357 189q13 1 19-10'],['M276 178q-4 37 14 47l45-20','M334 205q13 0 22-10']] : [['M312 178q12 30 10 65','M322 242l1 12'],['M274 177q-8 32-5 67','M269 243l1 14']];
      action+=`${arm(...arms[0],true,20)}${tunic('M268 178q9-16 31-13q20 1 23 26l1 52q-9 19-62 8l-1-39Z')}${head(289,135,4)}${arm(...arms[1],false,22)}${line('M271 235q12 6 25 4','#fff3e7',2,'opacity=".43"')}`;
    }
  } else {
    const drops = points=>points.map(([x,y,s])=>fill(`M${x} ${y-s}q${s} ${s} ${s*.55} ${s*1.4}q${-s*.55} ${s*.6} ${-s*1.1} 0q${-s*.45} ${-s*.4} ${s*.55} ${-s*1.4}Z`,'#47a6c8')).join('');
    if (pose==='right-foot' || pose==='left-foot') {
      const left=pose==='left-foot';
      action+=`${oval(320,354,166,34,'#648f96','opacity=".25"')}${fill('M156 275h95v32h-95Z','#93bbc6')}${limb('M244 266Q327 264 327 312L341 349',left?dark:cloth,35)}${foot(344,352,true)}${limb('M251 281L311 300 377 335',left?cloth:dark,40)}${foot(386,340)}${tunic('M195 181q11-25 44-20q38 13 49 63l-15 63q-43 22-86-4l-1-58Z')}${head(254,143,19)}${arm(left?'M253 194q26 32 49 82l82 56':'M274 187q34 37 63 89l50 55',left?'M384 332l20 7':'M386 331l20 8',false,25)}${drops([[416,337,5],[426,346,4]])}`;
    } else {
      const basin=`${fill('M318 284h204v30q-14 31-56 33H364q-29-2-46-33Z','#8dbbc7')}${oval(420,284,103,22,'#6494a9')}${oval(420,281,89,16,'#d9eff2')}${line('M491 267v-36q0-17-19-17h-19q-9 0-9 12','#7193a2',10)}${line('M441 230h13','#486c84',5)}`;
      const face=pose==='face', scalp=pose==='head', right=pose==='right-arm', left=pose==='left-arm';
      action+=`${limb('M247 270L250 336 248 369',dark,29)}${foot(251,373,true)}${limb('M215 271L217 331 214 370',dark,29)}${foot(216,376)}${tunic('M198 187q22-20 45-15q27 6 32 29l8 73q-39 20-89 0Z')}${head(247,147,(face||scalp)?12:4)}${basin}`;
      if (face) action+=`${arm('M254 196q32 22 50 12l-27-47','M277 161l-2-12',true,21)}${arm('M211 198q33 52 60 42l-7-67','M264 175l5-17',false,24)}${drops([[280,182,5],[288,195,4],[259,189,3]])}`;
      else if (scalp) action+=`${arm('M214 194q-12-32-2-76l40-15','M251 103l17 3',false,24)}${drops([[253,100,4],[271,111,3]])}`;
      else if (right||left) {
        const washing=right?'M253 193q14 46 47 51l32-18':'M214 199q10 48 39 51l47-15';
        action+=`${arm(right?'M213 196q2 29 30 36':'M251 189q7 27 28 40',right?'M243 232l129 24':'M279 229l117 20',!right,24)}${arm(washing,right?'M332 226l16 23':'M300 235l17 1',false,23)}${drops(right?[[356,243,5],[369,267,4],[341,257,3]]:[[324,243,5],[350,252,4],[383,261,3]])}`;
      } else action+=`${arm('M210 195q-12 42-4 65','M206 261l-1 13',false,24)}${arm('M251 196q18 40 17 63','M268 260l2 10',true,21)}`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 426" width="640" height="426">${defs}${base}${action}<rect width="640" height="426" fill="url(#grain)" opacity=".16" pointer-events="none"/></svg>\n`;
}
for (const id of Object.keys(themes)) {
  fs.mkdirSync(path.join(out,id),{recursive:true});
  const poses = id==='wudu' ? ['intent','face','right-arm','left-arm','head','right-foot','left-foot'] : ['standing','takbir','bow','prostrate','seated','qunut'];
  for(const pose of poses) fs.writeFileSync(path.join(out,id,`${pose}.svg`),draw(id,pose));
}
