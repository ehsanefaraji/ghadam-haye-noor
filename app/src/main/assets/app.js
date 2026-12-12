'use strict';
const main = document.querySelector('#screen');
const fmt = n => n.toLocaleString('fa-IR');
const audio = new Audio();
audio.preload = 'none';
let active = null;
let quiz = {index:0, points:0, selected:null};
const state = {wudu:0,prayer:0};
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
  if (active) active.textContent = '▶ پخش صوت';
  active = null;
}
audio.addEventListener('ended',stop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
document.querySelector('#home').onclick = () => go('home');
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
    audio.src = 'audio/' + el.dataset.audio + '.mp3';
    active = el;
    el.textContent = '■ توقف';
    try { await audio.play(); } catch (_) {
      if (active === el) { stop(); feedback.textContent = 'صوت پخش نشد. دوباره امتحان کن.'; }
    }
  };
}
function home() {
  main.innerHTML = `<section class="hero"><div class="motif" aria-hidden="true">✦<br>☾<br>· ✧</div><small>آرام و قدم‌به‌قدم</small><h1>آماده‌ای با هم<br>وضو و نماز یاد بگیریم؟</h1><p>عکس‌ها را نگاه کن، ذکرها را گوش بده و با یک بزرگ‌تر تمرین کن.</p></section>
  <div class="lessons">${Object.entries(lessons).map(([id, l]) => `<article class="tile ${id}"><span class="badge" aria-hidden="true">${l.icon}</span><div><h2>${l.title}</h2><p>${l.desc}</p><small>${state[id] === l.steps.length ? '✓ همهٔ قدم‌ها را دیدی' : state[id] ? `${fmt(state[id])} از ${fmt(l.steps.length)} قدم دیده شده` : `${fmt(l.steps.length)} قدم`}</small></div><button class="primary" data-go="${id}/${state[id]===l.steps.length?0:state[id]}">${state[id]===l.steps.length?'مرور':state[id]?'ادامه':'شروع'} <span aria-hidden="true">←</span></button></article>`).join('')}
  <article class="tile quiz"><span class="badge" aria-hidden="true">⭐</span><div><h2>بازیِ یادآوری</h2><p>حالا ببین چقدر از وضو و نماز یادت مانده!</p></div><button class="primary" id="start-quiz">شروع <span aria-hidden="true">←</span></button></article></div>`;
  document.querySelector('#start-quiz').onclick = () => { quiz = {index:0,points:0,selected:null}; go('quiz'); };
}
function recitation(id) {
  const [label, lines, meaning] = recitations[id];
  return `<section class="recitation"><div class="rec-head"><h2>${label}</h2><button class="sound" data-audio="${id}" aria-label="پخش یا توقف صوت: ${label}">▶ پخش صوت</button></div><p class="arabic" lang="ar" dir="rtl">${lines.join('<br>')}</p><p class="meaning">${meaning}</p><span class="sound-message" role="status"></span></section>`;
}
function step(id, n) {
  const l = lessons[id], [title, info, image, page, clips, section] = l.steps[n];
  save(id,n+1);
  const more = image==='p3' ? ['p4','ایستادن پس از رکوع',53] : image==='p5' ? ['p6','نشستن میان سجده‌ها',54] : null;
  main.innerHTML = `<div class="crumb"><button data-go="home">خانه</button><span aria-hidden="true">‹</span><span>${l.title}</span></div><article class="lesson ${id}"><div class="step-head"><strong>${section||'تمرین وضو'}</strong><span>قدم ${fmt(n+1)} از ${fmt(l.steps.length)}</span></div><progress max="${l.steps.length}" value="${n+1}" aria-label="پیشرفت درس"></progress><h1>${title}</h1><p class="instruction">${info}</p><div class="photos"><figure><img src="images/${image}.webp" alt="${title}"><figcaption>صفحهٔ ${fmt(page)} کتاب</figcaption></figure>${more ? `<figure><img src="images/${more[0]}.webp" alt="${more[1]}"><figcaption>${more[1]} · ص ${fmt(more[2])}</figcaption></figure>` : ''}</div>${clips.map(recitation).join('')}<nav aria-label="قدم‌های درس" class="actions"><button class="secondary" data-go="${n ? id+'/'+(n-1) : 'home'}">${n?'→ قدم قبل':'→ خانه'}</button><button class="primary" data-go="${n+1<l.steps.length ? id+'/'+(n+1) : 'done/'+id}">${n+1<l.steps.length?'قدم بعد ←':'پایان درس ✓'}</button></nav></article>`;
}
function done(id) {
  main.innerHTML = `<section class="hero finish"><span class="badge" aria-hidden="true">🎉</span><h1>آفرین! درس را تمام کردی.</h1><p>یک بار هم با خانواده یا آموزگارت ${id==='wudu'?'وضو گرفتن':'نماز صبح'} را تمرین کن.</p><div class="actions"><button class="secondary" data-go="home">خانه</button><button class="primary" data-go="${id==='wudu'?'prayer/0':'quiz'}">${id==='wudu'?'یادگیری نماز ←':'بازیِ یادآوری ←'}</button></div></section>`;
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
  if ((id==='wudu'||id==='prayer') && /^\d+$/.test(index||'') && Number(index)<lessons[id].steps.length) step(id,Number(index));
  else if(id==='quiz') renderQuiz();
  else if(id==='done'&&(index==='wudu'||index==='prayer')) done(index);
  else home();
  hydrate();
  if(scroll) { window.scrollTo(0,0); main.focus({preventScroll:true}); }
}
window.addEventListener('hashchange',() => render());
render();
