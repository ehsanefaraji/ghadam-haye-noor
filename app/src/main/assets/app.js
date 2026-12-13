'use strict';
const main = document.querySelector('#screen');
const fmt = n => n.toLocaleString('fa-IR');
const audio = new Audio();
audio.preload = 'none';
let active = null;
let quiz = {index:0, points:0, selected:null};
const state = Object.fromEntries(Object.keys(lessons).map(id => [id,0]));
const voices = Object.freeze({
  '1': {label:'صوت اول', folder:''},
  '2': {label:'صوت دوم', folder:'voice2/'},
  '3': {label:'صوت سوم (صدای زن)', folder:'voice3/'}
});
const voiceIds = Object.keys(voices);
let voice = '1';
try {
  const saved = localStorage.getItem('mehr-voice');
  if (voiceIds.includes(saved)) voice = saved;
} catch (_) {}
const voiceLabel = id => voices[id].label;
const audioPath = (id, selected=voice) => `audio/${voices[selected].folder}${id}.mp3`;
for (const id of Object.keys(state)) {
  try { state[id] = Math.min(lessons[id].steps.length, Math.max(0, parseInt(localStorage.getItem('mehr-'+id),10)||0)); } catch (_) {}
}
function save(id, count) {
  state[id] = Math.max(state[id],count);
  try { localStorage.setItem('mehr-'+id,state[id]); } catch (_) {}
}
const go = path => { location.hash = path; };
function stop() {
  audio.pause();
  if (active) active.textContent = active.dataset.playLabel || '▶ پخش صوت';
  active = null;
}
audio.addEventListener('ended',stop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
document.querySelector('#home').onclick = () => go('home');
document.querySelector('#settings').onclick = () => go('settings');
function hydrate() {
  for (const el of main.querySelectorAll('[data-go]')) el.onclick = () => {
    if (el.dataset.go === 'quiz') quiz = {index:0,points:0,selected:null};
    go(el.dataset.go);
  };
  for (const el of main.querySelectorAll('[data-audio]')) el.onclick = async () => {
    const feedback = el.closest('.recitation').querySelector('.sound-message');
    feedback.textContent = '';
    if (active === el) { stop(); return; }
    stop();
    audio.src = audioPath(el.dataset.audio, el.dataset.voice);
    active = el;
    el.textContent = '■ توقف';
    try { await audio.play(); } catch (_) {
      if (active === el) { stop(); feedback.textContent = 'صوت پخش نشد. دوباره امتحان کن.'; }
    }
  };
}
function tile(id) {
  const l = lessons[id];
  const complete = state[id] === l.steps.length;
  return `<article class="tile ${id}"><span class="badge" aria-hidden="true">${l.icon}</span><div><h2>${l.name||l.title}</h2><p>${l.desc}</p><small>${complete?'✓ همهٔ قدم‌ها را دیدی':state[id]?`${fmt(state[id])} از ${fmt(l.steps.length)} قدم دیده شده`:`${fmt(l.steps.length)} قدم`}</small></div><button class="primary" data-go="${id}/${complete?0:state[id]}" aria-label="${complete?'مرور':state[id]?'ادامه':'شروع'} ${l.name||'تمرین وضو'}">${complete?'مرور':state[id]?'ادامه':'شروع'} <span aria-hidden="true">←</span></button></article>`;
}
function home() {
  main.innerHTML = `<section class="hero"><div class="motif" aria-hidden="true">✦<br>☾<br>· ✧</div><small>آرام و قدم‌به‌قدم</small><h1>آماده‌ای با هم<br>وضو و نماز یاد بگیریم؟</h1><p>عکس‌ها را نگاه کن، ذکرها را گوش بده و با یک بزرگ‌تر تمرین کن.</p></section>
  <div class="lessons">${tile('wudu')}
  <article class="tile"><span class="badge" aria-hidden="true">🕌</span><div><h2>نمازهای پنج‌گانه</h2><p>صبح، ظهر، عصر، مغرب یا عشا</p></div><button class="primary" data-go="prayers">انتخاب نماز <span aria-hidden="true">←</span></button></article>
  <article class="tile quiz"><span class="badge" aria-hidden="true">⭐</span><div><h2>بازیِ یادآوری</h2><p>حالا ببین چقدر از وضو و نماز یادت مانده!</p></div><button class="primary" data-go="quiz">شروع <span aria-hidden="true">←</span></button></article></div>`;
}
function prayerPicker() {
  main.innerHTML = `<div class="crumb"><button data-go="home">خانه</button><span aria-hidden="true">‹</span><span>نمازها</span></div><section class="hero"><small>نمازهای روزانه</small><h1>کدام نماز را تمرین کنیم؟</h1><p>یکی را انتخاب کن؛ قدم‌هایی که در هر نماز دیده‌ای جداگانه ذخیره می‌شوند.</p></section><div class="lessons">${prayers.map(([id])=>tile(id)).join('')}</div>`;
}
function settings() {
  const sampleLabel = '▶ نمونه';
  main.innerHTML = `<div class="crumb"><button data-go="home">خانه</button><span aria-hidden="true">‹</span><span>تنظیمات</span></div><article class="lesson preferences"><h1>تنظیمات صدا</h1><p class="instruction">می‌توانی نمونهٔ هر صدا را گوش بدهی. صدایی که انتخاب می‌کنی برای همهٔ نمازها استفاده می‌شود.</p><fieldset><legend>صدای ذکرها</legend>${voiceIds.map(id=>`<div class="recitation voice-option"><div class="rec-head"><label><input type="radio" name="voice" value="${id}" ${voice===id?'checked':''}> ${voiceLabel(id)}</label><button class="sound" data-audio="takbir" data-voice="${id}" data-play-label="${sampleLabel}" aria-label="پخش نمونهٔ ${voiceLabel(id)}">${sampleLabel}</button></div><span class="sound-message" role="status"></span></div>`).join('')}</fieldset><p id="saved-voice" class="selected-voice" role="status">صدای انتخاب‌شده: ${voiceLabel(voice)}</p></article>`;
  for (const option of main.querySelectorAll('input[name="voice"]')) option.onchange = () => {
    if (!option.checked) return;
    stop();
    voice = option.value;
    try { localStorage.setItem('mehr-voice',voice); } catch (_) {}
    main.querySelector('#saved-voice').textContent = `صدای انتخاب‌شده: ${voiceLabel(voice)}`;
  };
}
function recitation(id) {
  const [label, lines, meaning] = recitations[id];
  return `<section class="recitation"><div class="rec-head"><h2>${label}</h2><button class="sound" data-audio="${id}" aria-label="پخش یا توقف صوت: ${label}">▶ پخش صوت</button></div><p class="arabic" lang="ar" dir="rtl">${lines.join('<br>')}</p><p class="meaning">${meaning}</p><span class="sound-message" role="status"></span></section>`;
}
function step(id, n) {
  const l = lessons[id], [title, info, image, , clips, section] = l.steps[n];
  const back = id==='wudu'?'home':'prayers';
  const more = image==='p3' ? ['p4','ایستادن پس از رکوع'] : image==='p5' ? ['p6','نشستن میان دو سجده'] : null;
  const illustration = (key, label, caption='') => {
    const ref = lessonArt(id,key);
    if (!ref) return '';
    const img = Number.isInteger(ref.frame)
      ? `<div class="wudu-frame" role="img" aria-label="${label}" data-frame="${ref.frame}"></div>`
      : `<img src="${ref.src}" width="${ref.width||640}" height="${ref.height||426}" alt="${label}">`;
    return `<figure>${img}${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
  };
  const artwork = illustration(image,title) + (more ? illustration(more[0],more[1],more[1]) : '');
  const photos = artwork ? `<div class="photos">${artwork}</div>` : '<p class="art-note">برای این مرحله فعلاً تصویر نداریم؛ راهنمای بالا را بخوان یا به دعای نمونه گوش بده.</p>';
  main.innerHTML = `<div class="crumb"><button data-go="${back}">${id==='wudu'?'خانه':'انتخاب نماز'}</button><span aria-hidden="true">‹</span><span>${l.title}</span></div><article class="lesson ${id}"><div class="step-head"><strong>${section||'تمرین وضو'}</strong><span>قدم ${fmt(n+1)} از ${fmt(l.steps.length)}</span></div><progress max="${l.steps.length}" value="${n+1}" aria-label="پیشرفت درس"></progress><h1>${title}</h1><p class="instruction">${info}</p>${photos}${clips.map(recitation).join('')}<nav aria-label="قدم‌های درس" class="actions"><button class="secondary" data-go="${n ? id+'/'+(n-1) : back}">${n?'→ قدم قبل':id==='wudu'?'→ خانه':'→ انتخاب نماز'}</button><button class="primary" id="next-step" data-go="${n+1<l.steps.length ? id+'/'+(n+1) : 'done/'+id}">${n+1<l.steps.length?'قدم بعد ←':'پایان درس ✓'}</button></nav></article>`;
  main.querySelector('#next-step').addEventListener('click', () => save(id,n+1));
}
function done(id) {
  const isWudu = id==='wudu';
  main.innerHTML = `<section class="hero finish"><span class="badge" aria-hidden="true">🎉</span><h1>آفرین! درس را تمام کردی.</h1><p>یک بار هم با خانواده یا آموزگارت ${isWudu?'وضو گرفتن':lessons[id].name} را تمرین کن.</p><div class="actions"><button class="secondary" data-go="${isWudu?'home':'prayers'}">${isWudu?'خانه':'انتخاب نماز'}</button><button class="primary" data-go="${isWudu?'prayers':'quiz'}">${isWudu?'یادگیری نماز ←':'بازیِ یادآوری ←'}</button></div></section>`;
}
function renderQuiz() {
  if (quiz.index===questions.length) {
    main.innerHTML = `<section class="hero finish"><span class="badge" aria-hidden="true">⭐</span><h1>بازی تمام شد!</h1><p>${fmt(quiz.points)} پاسخ درست از ${fmt(questions.length)} سؤال</p><div class="actions"><button class="secondary" data-go="home">خانه</button><button class="primary" id="retry">دوباره بازی کن</button></div></section>`;
    document.querySelector('#retry').onclick = () => { quiz = {index:0,points:0,selected:null}; render(); };
    return;
  }
  const [question, opts, answer, explanation] = questions[quiz.index];
  const picked = quiz.selected !== null;
  main.innerHTML = `<div class="crumb"><button data-go="home">خانه</button><span aria-hidden="true">‹</span><span>بازیِ یادآوری</span></div><article class="lesson quiz"><div class="step-head"><strong>سؤال ${fmt(quiz.index+1)} از ${fmt(questions.length)}</strong></div><progress max="${questions.length}" value="${quiz.index+1}" aria-label="پیشرفت تمرین"></progress><h1>${question}</h1><div class="answers">${opts.map((text,i)=>`<button data-choice="${i}" ${picked?'disabled':''} class="choice ${picked&&i===answer?'correct':quiz.selected===i?'wrong':''}">${text}${picked&&i===answer?' ✓':quiz.selected===i?' ×':''}</button>`).join('')}</div>${picked?`<p class="feedback" role="status"><strong>${quiz.selected===answer?'آفرین!':'این بار درست نبود؛ اشکالی ندارد.'}</strong> ${explanation}</p><button class="primary" id="next-question">${quiz.index+1===questions.length?'نتیجه':'سؤال بعد ←'}</button>`:''}</article>`;
  for(const choice of main.querySelectorAll('[data-choice]')) choice.onclick = () => {
    if(quiz.selected!==null) return;
    quiz.selected = Number(choice.dataset.choice);
    if(quiz.selected===answer) quiz.points++;
    render(false);
    document.querySelector('#next-question').focus();
  };
  if(picked) document.querySelector('#next-question').onclick = () => { quiz.index++; quiz.selected = null; render(); };
}
function render(scroll=true) {
  stop();
  const [id, index] = location.hash.slice(1).split('/');
  const hasLesson = key => Object.prototype.hasOwnProperty.call(lessons,key);
  if (hasLesson(id) && /^\d+$/.test(index||'') && Number(index)<lessons[id].steps.length) step(id,Number(index));
  else if(id==='prayers') prayerPicker();
  else if(id==='settings') settings();
  else if(id==='quiz') renderQuiz();
  else if(id==='done'&&hasLesson(index)) done(index);
  else home();
  hydrate();
  if(scroll) { window.scrollTo(0,0); main.focus({preventScroll:true}); }
}
window.addEventListener('hashchange',() => render());
render();
