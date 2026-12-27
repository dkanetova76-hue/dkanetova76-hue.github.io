/* Общий вход для всех учебников kanetova.kg: та же учётная запись и та же база, что в самих учебниках. */
(() => {
const URLS = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js', 'https://unpkg.com/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
const CFG = {url: 'https://sgavngkdnjpzjnniikdl.supabase.co', key: 'sb_publishable_5NVQulrkDcP_Ve6afCuQgQ_gBk68U-A'};
const NAMES = {isu:'ИСУ', kuod:'Корпоративное управление', ct:'Цифровые технологии', ux:'UX-менеджмент', itm:'ИТ-инфраструктура', py:'Python', ai:'ИИ для научного сотрудника'};
const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const box = $('#acct'), dl = $('#auth-dlg'), back = () => location.origin + '/books/';
let SB = null, ME = null;
const lib = () => window.supabase && window.supabase.createClient ? Promise.resolve(window.supabase) : new Promise((ok, no) => { let i = 0; const next = () => { if (i >= URLS.length) return no(new Error('lib')); const s = document.createElement('script'); s.src = URLS[i++]; s.onload = () => window.supabase && window.supabase.createClient ? ok(window.supabase) : next(); s.onerror = next; document.head.appendChild(s); }; next(); });
function render(){
  if (!ME){ box.innerHTML = '<button class="btn pri" type="button" data-auth="login">Войти</button><button class="btn" type="button" data-auth="signup">Регистрация</button>'; return; }
  box.innerHTML = `<span><b>${esc(ME.fio)}</b>${ME.grp ? ' · ' + esc(ME.grp) : ''}</span>` + (ME.role === 'teacher' ? '<a class="btn pri" href="/isu-trainer/teacher.html">Кабинет преподавателя</a>' : '<button class="btn pri" type="button" data-auth="mine">Мои работы</button>') + '<button class="btn" type="button" data-auth="logout">Выйти</button>';
}
async function loadMe(user){
  const {data, error} = await SB.from('profiles').select('id,fio,grp,role,email').eq('id', user.id).single();
  ME = error || !data ? null : data; render(); return !!ME;
}
const F = (id, label, type, ac) => `<label for="${id}">${label}</label><input id="${id}" type="${type}" autocomplete="${ac}">`;
const B = (act, t) => `<button class="btn pri" type="button" data-au="${act}">${t}</button>`, L = (m, t) => `<button class="linkbtn" type="button" data-auth="${m}">${t}</button>`;
function open(m){
  const h = {
    login: () => `<h2>Вход</h2><p>Один вход для всех учебников, кроме практикума для 7–9 классов.</p>${F('au-email','Электронная почта','email','email')}${F('au-pass','Пароль','password','current-password')}<div class="btns">${B('login','Войти')}${L('signup','Регистрация')}${L('reset','Забыли пароль?')}</div>`,
    signup: () => `<h2>Регистрация</h2><p>Код группы выдаёт преподаватель. Если вы уже регистрировались в одном из учебников, просто войдите.</p>${F('au-fio','Фамилия Имя Отчество полностью','text','name')}${F('au-code','Код группы','text','off')}<p id="au-grp"></p>${F('au-email','Электронная почта','email','email')}${F('au-pass','Пароль, не меньше 6 знаков','password','new-password')}<div class="btns">${B('signup','Зарегистрироваться')}${L('login','У меня уже есть вход')}</div>`,
    reset: () => `<h2>Восстановление пароля</h2><p>Пришлём на почту ссылку. Откройте её на этом же устройстве и задайте новый пароль.</p>${F('au-email','Электронная почта','email','email')}<div class="btns">${B('reset','Отправить ссылку')}${L('login','Назад')}</div>`,
    newpass: () => `<h2>Новый пароль</h2>${F('au-pass','Новый пароль, не меньше 6 знаков','password','new-password')}<div class="btns">${B('newpass','Сохранить')}</div>`,
    mine: () => '<h2>Мои работы</h2><div id="au-mine"><p>Загрузка…</p></div>'
  }[m]();
  dl.innerHTML = `<button class="au-x" type="button" data-auth="close" aria-label="Закрыть">✕</button>${h}<p class="au-msg" id="au-msg" role="status"></p>`;
  if (!dl.open) dl.showModal();
  const f = dl.querySelector('input'); if (f) f.focus();
  if (m === 'mine') mine();
  const c = $('#au-code'); if (c) c.addEventListener('change', async () => { if (!SB) return; const r = await SB.rpc('check_group_code', {p_code: c.value.trim()}); const g = $('#au-grp'); if (g) g.textContent = r.data ? 'Группа: ' + r.data : 'Код не найден'; });
}
const say = (t, ok) => { const m = $('#au-msg'); if (m){ m.className = 'au-msg ' + (ok ? 'ok' : 'err'); m.textContent = t; } };
const err = e => { const m = (e && e.message) || ''; return /Invalid login/i.test(m) ? 'Неверная почта или пароль.' : /not confirmed/i.test(m) ? 'Почта не подтверждена: откройте ссылку из письма.' : /already registered/i.test(m) ? 'Эта почта уже зарегистрирована, войдите.' : /at least 6/i.test(m) ? 'Пароль слишком короткий: нужно не меньше 6 знаков.' : /Database error/i.test(m) ? 'Регистрация отклонена: проверьте код группы и ФИО.' : /valid email|invalid format|validate email/i.test(m) ? 'Проверьте адрес почты.' : /rate limit|too many|security purposes/i.test(m) ? 'Слишком много попыток. Подождите минуту.' : 'Не получилось связаться с сервером. Попробуйте ещё раз.'; };
async function mine(){
  const {data, error} = await SB.from('submissions').select('kind,ref,title,score,teacher_grade,teacher_comment,created_at,course:data->>course').order('created_at', {ascending:false}).limit(300);
  const b = $('#au-mine'); if (!b) return;
  if (error){ b.innerHTML = `<p>${esc(err(error))}</p>`; return; }
  if (!data.length){ b.innerHTML = '<p>Пока ничего не сдано.</p>'; return; }
  b.innerHTML = '<ul class="mine">' + data.map(s => `<li><b>${esc(NAMES[s.course || 'isu'] || s.course)}</b> ${s.kind === 'test' ? 'Тест' : 'Отчёт'}: ${esc(s.title || s.ref)}<span>${new Date(s.created_at).toLocaleDateString('ru-RU')} · ${s.kind === 'test' ? 'результат' : 'заполнено'} ${esc(s.score)} % · ${s.teacher_grade ? 'оценка ' + esc(s.teacher_grade) : 'ещё не проверено'}${s.teacher_comment ? '<br>' + esc(s.teacher_comment) : ''}</span></li>`).join('') + '</ul>';
}
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-auth]');
  if (a){ const m = a.dataset.auth; if (m === 'close') return dl.close(); if (m === 'logout'){ await SB.auth.signOut(); ME = null; return render(); } return open(m); }
  const b = e.target.closest('[data-au]'); if (!b) return;
  if (!SB) return say('Не получилось связаться с сервером. Проверьте интернет и обновите страницу.');
  const v = id => ($('#' + id) || {}).value || '', mail = v('au-email').trim(), act = b.dataset.au; b.disabled = true;
  try {
    if (act === 'login'){ const {data, error} = await SB.auth.signInWithPassword({email: mail, password: v('au-pass')}); if (error) say(err(error)); else if (await loadMe(data.user)) dl.close(); else say('Профиль не найден. Обратитесь к преподавателю.'); }
    if (act === 'signup'){
      const fio = v('au-fio').trim().replace(/\s+/g, ' '), code = v('au-code').trim();
      if (fio.split(' ').length < 2) say('Укажите фамилию и имя полностью.');
      else { const g = await SB.rpc('check_group_code', {p_code: code});
        if (g.error) say(err(g.error)); else if (!g.data) say('Неверный код группы. Уточните его у преподавателя.');
        else { const {data, error} = await SB.auth.signUp({email: mail, password: v('au-pass'), options: {data: {fio, code}, emailRedirectTo: back()}});
          if (error) say(err(error)); else if (data.session){ await loadMe(data.user); dl.close(); } else say('Готово! Откройте ссылку из письма, чтобы подтвердить адрес, затем войдите. Письма нет? Проверьте «Спам».', true); } }
    }
    if (act === 'reset'){ const {error} = await SB.auth.resetPasswordForEmail(mail, {redirectTo: back()}); error ? say(err(error)) : say('Ссылка отправлена. Проверьте почту и папку «Спам».', true); }
    if (act === 'newpass'){ const {data, error} = await SB.auth.updateUser({password: v('au-pass')}); if (error) say(err(error)); else { say('Пароль изменён.', true); await loadMe(data.user); } }
  } catch(x){ say(err(x)); }
  b.disabled = false;
});
dl.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ const b = dl.querySelector('[data-au]'); if (b){ e.preventDefault(); b.click(); } } });
render();
(async () => {
  try { SB = (await lib()).createClient(CFG.url, CFG.key, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}}); } catch(x){ return; }
  SB.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(() => open('newpass'), 50); if (ev === 'SIGNED_OUT'){ ME = null; render(); } });
  const {data} = await SB.auth.getSession(); if (data && data.session) await loadMe(data.session.user);
})();
})();
