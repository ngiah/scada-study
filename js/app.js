const $ = id => document.getElementById(id), app = $('app');
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const btn = (label, code, cls = '') => '<button class="' + cls + '" onclick="' + code + '">' + label + '</button>';

// Picture and dress colour of each chapter (texts and questions live in content.js)
const look = {
  system: ['m1-io', 'red'], modbus: ['m2-modbus', 'jade'], opc: ['m3-opc', 'lilac'], dnp: ['m9-dnp', 'teal'], tag: ['m4-scale', 'gold'],
  alarm: ['m5-alarm', 'red'], report: ['m6-trend', 'jade'], citect: ['m7-cicode', 'gold'], control: ['m8-pid', 'lilac']
};
const labDefs = [['modbus', 'Modbus', 'modbus'], ['opc', 'OPC', 'opc'], ['dnp', 'DNP3', 'dnp'], ['scale', 'Scale, deadband', 'tag'], ['alarm', 'Alarm', 'alarm'], ['io', 'PLC, I/O', 'system'], ['trend', 'Trend', 'report'], ['cicode', 'Cicode', 'citect'], ['pid', 'PID', 'control']];
const chapter = id => chapters.find(c => c.id === id);
const hue = id => 'hue-' + look[id][1];
const examPlan = { system: 4, modbus: 8, opc: 4, dnp: 5, tag: 4, alarm: 5, report: 3, citect: 3, control: 4 };

/* ---------- saved progress ---------- */
let state = { read: [], mastered: {}, errors: [], attempts: [], last: 'dnp', exam: null, run: null, result: null };
try { Object.assign(state, JSON.parse(localStorage.getItem('SCADA_EE3071_V2') || '{}')) } catch {}
if (!chapter(state.last)) state.last = 'dnp';
const save = () => { try { localStorage.setItem('SCADA_EE3071_V2', JSON.stringify(state)) } catch {} };
const isRead = id => state.read.includes(id);
const accuracy = id => { const a = state.attempts.filter(x => !id || x.topic === id); return a.length ? Math.round(a.filter(x => x.ok).length / a.length * 100) : null };
const fixedOf = id => bank.filter(q => q.topic === id);
const known = id => fixedOf(id).filter(q => state.mastered[q.id]).length;
function record(q, a) {
  const ok = a === q.correct;
  state.attempts.push({ topic: q.topic, ok, at: Date.now() }); state.attempts = state.attempts.slice(-1500);
  if (!q.generated) state.mastered[q.id] = ok;
  state.errors = state.errors.filter(x => x.id !== q.id);
  if (!ok) { state.errors.unshift({ ...q, chosen: a }); state.errors = state.errors.slice(0, 100) }
}
// Weakest chapter with enough answers, otherwise the last one opened
function weakest() {
  const t = chapters.filter(c => state.attempts.filter(a => a.topic === c.id).length >= 4).map(c => [accuracy(c.id), c]).sort((a, b) => a[0] - b[0])[0];
  return t && t[0] < 80 ? t[1] : null;
}

/* ---------- shared pieces ---------- */
const pic = (name, alt = '', cls = '') => `<img class="${cls}" src="assets/${name}.webp" alt="${alt}" width="1200" height="675" loading="lazy" decoding="async">`;
const zoneHero = (img, title, text, alt) => `<section class="zone-hero"><img src="assets/${img}.webp" alt="${alt}" width="1000" height="1333" fetchpriority="high"><div><h1>${title}</h1><p>${text}</p></div></section>`;
const meter = (v, n) => `<div class="bar"><i style="width:${n ? 100 * v / n : 0}%"></i></div>`;
function ask(title, text, yes, fn) {
  $('mt').textContent = title; $('msg').textContent = text; $('yes').textContent = yes;
  $('yes').onclick = () => { $('modal').close(); fn() }; $('modal').showModal();
}
const go = h => { if (location.hash === h) route(); else location.hash = h };
function wrapTables(box) {
  box.querySelectorAll('table').forEach(t => {
    if (t.parentElement.className === 'tablewrap') return;
    const d = document.createElement('div'); d.className = 'tablewrap'; const n = t.rows[0].cells.length;
    if (n > 2) t.classList.add('cols' + Math.min(n, 5)); t.before(d); d.append(t);
  });
}

/* ---------- home ---------- */
function countdown() {
  const ms = new Date('2026-12-30T09:30:00+07:00') - Date.now();
  if (ms <= 0) return '';
  const h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
  return `<p class="exam">Thi lúc 09:30 ngày 30/12, còn ${h ? h + ' giờ ' : ''}${m} phút.</p>`;
}
const zones = [
  ['quiz', '#/luyen', 'khu-quiz', 'Luyện tập', 'Câu mới, có lời giải'],
  ['lab', '#/lab', 'khu-lab', 'Mô phỏng', 'Đổi số, xem kết quả'],
  ['sheet', '#/cong-thuc', 'khu-sheet', 'Công thức', 'Xem nhanh trước giờ thi'],
  ['on', '#/on', 'khu-on', 'Ôn câu sai', 'Làm lại đến khi đúng']];
function home() {
  const last = chapter(state.last), weak = weakest(), acc = accuracy();
  app.innerHTML = `
  <section class="intro">
    <picture><source media="(min-width:900px)" srcset="assets/co-giao-ngang.webp"><img src="assets/co-giao-doc.webp" alt="Cô giáo mặc áo đỏ cổ trang cầm thước chỉ lên bảng có chữ SCADA" fetchpriority="high"></picture>
    <div class="intro-text">
      <h1>Vào lớp SCADA</h1>
      <p>Hiểu nguyên lý, giải bài mẫu từng bước, rồi thử với số liệu mới.</p>
      ${countdown()}
      <div class="flex"><a class="btn primary" href="#/chuong/${last.id}">Học ${last.name}</a><a class="btn" href="#/thi">${state.exam ? 'Thi tiếp' : 'Thi thử 40 câu'}</a></div>
    </div>
  </section>
  <section class="wrap">
    <div class="progress">
      <div class="pearls" role="img" aria-label="Đã học ${state.read.length} trên 9 chương">${chapters.map(c => `<i class="${isRead(c.id) ? 'on' : ''}"></i>`).join('')}</div>
      <p>${state.read.length ? `Đã học ${state.read.length} trên 9 chương` : 'Học xong một chương, một viên ngọc sáng lên'}${acc === null ? '.' : `, làm đúng ${acc}% trong ${state.attempts.length} câu.`}</p>
    </div>
    ${weak ? `<a class="advice ${hue(weak.id)}" href="#/chuong/${weak.id}"><b>Nên ôn lại ${weak.name}</b><span>Bạn mới đúng ${accuracy(weak.id)}% ở chương này.</span></a>` : ''}
    <h2>Hôm nay học gì?</h2>
    <div class="zones">${zones.map(([z, h, img, t, d]) => `<a class="zone z-${z}" href="${h}">${pic(img)}<span><b>${t}</b>${d}</span></a>`).join('')}</div>
    <h2>Chín chương cần ôn</h2>
    <div class="chapters">${chapters.map(c => `
      <article class="chapter ${hue(c.id)}"><a class="cover" href="#/chuong/${c.id}">${pic(look[c.id][0])}<h3>${c.name}</h3>${isRead(c.id) ? '<em>Đã học</em>' : ''}</a>
      <p>${c.goal}</p>
      <div class="links"><a href="#/chuong/${c.id}">Học<small>${c.time} phút</small></a><a href="#/luyen/${c.id}">Kiểm tra<small>${accuracy(c.id) === null ? 'chưa làm' : 'đúng ' + accuracy(c.id) + '%'}</small></a><a href="#/lab/${c.lab}">Mô phỏng<small>thử số liệu</small></a></div></article>`).join('')}</div>
    <p class="muted fine">Biên soạn theo đề cương môn, slide và tài liệu ôn tập HK241. Đề luyện không phải đề thi chính thức. Cần thêm bài đọc? <a href="#/kho">Mở kho bài và 280 câu của bản trước</a></p>
  </section>`;
}

/* ---------- chapters ---------- */
function chapterList() {
  app.innerHTML = `<section class="wrap"><h1>Bài học</h1><p class="muted">Học theo thứ tự, hoặc vào thẳng chương còn yếu.</p>
  <div class="path">${chapters.map((c, i) => `<a class="stop ${hue(c.id)} ${isRead(c.id) ? 'done' : ''}" href="#/chuong/${c.id}">${pic(look[c.id][0])}<span><b>${i + 1}. ${c.name}</b><small>${c.goal}</small><small class="stat">${c.time} phút, đúng ${known(c.id)}/${fixedOf(c.id).length} câu${isRead(c.id) ? ', đã học' : ''}</small></span></a>`).join('')}</div>
  <p class="muted fine"><a href="#/kho">Kho 35 bài đọc và 280 câu của bản trước</a></p></section>`;
}
let shown = 0;
function lesson(id) {
  const c = chapter(id), i = chapters.indexOf(c); shown = 0; state.last = id; save();
  app.innerHTML = `<article class="wrap reader ${hue(id)}">
  <p class="crumbs"><a href="#/chuong">Bài học</a> / Chương ${i + 1} trên 9</p>
  ${pic(look[id][0], '', 'banner')}
  <h1>${c.name}</h1><p class="deck">${c.goal}</p>
  <div class="prose">${c.cards.map(([t, html]) => `<section class="lesson-card"><h2>${t}</h2>${html}</section>`).join('')}
  <section class="example"><h2>Giải thử từng bước</h2><p class="ask">${esc(c.example.q)}</p><div id="steps"></div></section>
  <section class="traps"><h2>Bẫy hay gặp</h2><ul>${c.traps.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section></div>
  <div class="finish"><h2>Kiểm tra đã hiểu chưa</h2><div class="flex"><button class="primary" onclick="startPractice('${id}',6)">Làm 6 câu chương này</button><a class="btn" href="#/lab/${c.lab}">Mở mô phỏng</a><button onclick="markRead('${id}')" id="mark" aria-pressed="${isRead(id)}">${isRead(id) ? 'Đã học, bỏ đánh dấu' : 'Đánh dấu đã học'}</button></div></div>
  <nav class="pager" aria-label="Chuyển chương">${i ? `<a href="#/chuong/${chapters[i - 1].id}"><small>Chương trước</small>${chapters[i - 1].name}</a>` : '<span></span>'}${i < 8 ? `<a href="#/chuong/${chapters[i + 1].id}"><small>Chương sau</small>${chapters[i + 1].name}</a>` : ''}</nav></article>`;
  wrapTables(app); steps(c);
}
function steps(c) {
  const all = c.example.steps;
  $('steps').innerHTML = `<ol>${all.slice(0, shown).map(s => `<li class="step">${esc(s)}</li>`).join('')}</ol>` +
    (shown >= all.length ? `<p class="answer-box"><b>Kết quả</b> ${esc(c.example.answer)}</p><button id="again">Che lời giải</button>` : `<button class="primary" id="more">${shown ? 'Bước tiếp theo' : 'Tự giải xong, xem bước 1'}</button>`);
  if ($('more')) $('more').onclick = () => { shown++; steps(c) };
  if ($('again')) $('again').onclick = () => { shown = 0; steps(c) };
}
function markRead(id) {
  state.read = isRead(id) ? state.read.filter(x => x !== id) : [...state.read, id]; save();
  $('mark').textContent = isRead(id) ? 'Đã học, bỏ đánh dấu' : 'Đánh dấu đã học'; $('mark').setAttribute('aria-pressed', isRead(id));
}

/* ---------- questions ---------- */
const optify = q => ({ ...q, options: shuffle([q.correct, ...q.wrong]) });
function makePool(topic, count) {
  const fixed = shuffle(bank.filter(q => topic === 'all' || q.topic === topic)).sort((a, b) => !!state.mastered[a.id] - !!state.mastered[b.id]);
  const g = generators.filter(x => topic === 'all' || x.topic === topic), out = fixed.slice(0, g.length ? Math.max(1, Math.ceil(count * .65)) : count);
  while (out.length < count && g.length) out.push(g[ri(0, g.length - 1)].make());
  return shuffle(out).map(optify);
}
function examPool() {
  const a = [];
  for (const c of chapters) {
    const n = examPlan[c.id], gs = generators.filter(g => g.topic === c.id), k = gs.length ? Math.max(1, Math.floor(n / 2)) : 0;
    a.push(...shuffle(fixedOf(c.id)).slice(0, n - k)); for (let i = 0; i < k; i++) a.push(gs[ri(0, gs.length - 1)].make());
  }
  return shuffle(a).map(optify);
}
const optionHTML = (q, a, fn, locked) => `<div class="options">${q.options.map((o, j) => `<button class="ans ${locked ? (o === q.correct ? 'ok' : o === a ? 'err' : '') : o === a ? 'on' : ''}" onclick="${fn}(${j})" ${locked ? 'disabled' : ''}><i>${'ABCD'[j]}</i><span>${esc(o)}</span>${locked && (o === q.correct || o === a) ? `<em>${o === q.correct ? 'Đúng' : 'Sai'}</em>` : ''}</button>`).join('')}</div>`;
const feedback = (q, a) => `<div class="explain ${a === q.correct ? 'good' : 'bad'}" role="status"><b>${a === q.correct ? 'Chính xác' : 'Chưa đúng. Đáp án: ' + esc(q.correct)}</b><p>${esc(q.why)}</p></div>`;

function practice() {
  app.innerHTML = zoneHero('khu-quiz', 'Luyện tập', `${bank.length} câu tình huống và ${generators.length} dạng bài tính tự đổi số.`, 'Cô giáo áo đỏ điều khiển dòng nước bên hồ') + `<section class="wrap hue-red">
  ${state.run ? `<a class="advice" href="#/lam"><b>Làm tiếp: ${esc(state.run.title)}</b><span>Đã trả lời ${Object.keys(state.run.answers).length} trên ${state.run.qs.length} câu.</span></a>` : ''}
  <div class="modes2"><a class="mode2" href="#/thi">${pic('exam')}<span><b>Thi thử</b>40 câu, 70 phút</span></a><a class="mode2" href="#/tinh">${pic('drill')}<span><b>Bài tính đổi số</b>${generators.length} dạng, làm mãi không hết</span></a></div>
  <h2>Luyện trộn chủ đề</h2><div class="flex">${[10, 15, 20].map(n => `<button onclick="startPractice('all',${n})">${n} câu</button>`).join('')}</div>
  <h2>Luyện theo chương</h2><div class="topics">${chapters.map(c => `<button class="topic ${hue(c.id)}" onclick="startPractice('${c.id}',6)">${pic(look[c.id][0])}<span><b>${c.name}</b><small>${known(c.id)}/${fixedOf(c.id).length} câu đã đúng${generators.some(g => g.topic === c.id) ? ', có bài tính' : ''}</small>${meter(known(c.id), fixedOf(c.id).length)}</span></button>`).join('')}</div></section>`;
}
function startPractice(topic, n) { begin(makePool(topic, n), topic === 'all' ? 'Luyện tổng hợp' : chapter(topic).name) }
function begin(qs, title) { state.run = { mode: 'practice', qs, idx: 0, answers: {}, title }; save(); go('#/lam') }
let session = null;
function play(s) { session = s; if (s) draw(); else practice() }
function draw() {
  const s = session, q = s.qs[s.idx], a = s.answers[s.idx], ex = s.mode === 'exam', lock = !ex && a !== undefined, n = Object.keys(s.answers).length, last = s.idx === s.qs.length - 1;
  document.body.classList.add('doing');
  app.innerHTML = `<section class="wrap play ${hue(q.topic)}">
  <div class="row playbar"><a href="${ex ? '#/thi' : '#/luyen'}">Thoát</a><b>${esc(s.title)}</b>${ex ? '<b id="timer" class="timer"></b>' : `<span>${n}/${s.qs.length}</span>`}</div>${meter(n, s.qs.length)}
  <div class="card"><p class="tag">Câu ${s.idx + 1} trên ${s.qs.length}, ${chapter(q.topic).name}</p><h1 class="question">${esc(q.prompt)}</h1>${optionHTML(q, a, 'choose', lock)}${lock ? feedback(q, a) + `<a href="#/chuong/${q.topic}">Xem lại lý thuyết chương này</a>` : ''}</div>
  <details class="card list" ${ex ? '' : 'hidden'}><summary>Danh sách câu, còn ${s.qs.length - n} câu trống</summary><div class="nums">${s.qs.map((_, i) => `<button class="num ${i === s.idx ? 'current' : ''} ${i in s.answers ? 'on' : ''}" onclick="jump(${i})">${i + 1}</button>`).join('')}</div>${ex ? '<button class="full" onclick="submitExam()">Nộp bài</button>' : ''}</details>
  <div class="playnav"><button onclick="jump(${s.idx - 1})" ${s.idx ? '' : 'disabled'}>Câu trước</button>${last ? `<button class="primary" onclick="${ex ? 'submitExam()' : 'finish()'}">${ex ? 'Nộp bài' : 'Xem kết quả'}</button>` : `<button class="primary" onclick="jump(${s.idx + 1})">Câu tiếp</button>`}</div></section>`;
  if (ex) tick();
}
function choose(j) {
  const s = session, q = s.qs[s.idx]; if (s.mode !== 'exam' && s.idx in s.answers) return;
  s.answers[s.idx] = q.options[j]; if (s.mode !== 'exam') record(q, q.options[j]);
  save(); draw();
}
function jump(i) { if (!session || i < 0 || i >= session.qs.length) return; session.idx = i; save(); draw(); scrollTo(0, 0) }
function finish() {
  const s = session, ex = s.mode === 'exam';
  if (ex) { s.qs.forEach((q, i) => record(q, s.answers[i] ?? 'Bỏ trống')); state.exam = null } else state.run = null;
  state.result = { mode: s.mode, title: s.title, qs: s.qs, answers: s.answers }; session = null; save(); go('#/ket-qua');
}
function submitExam() { const left = session.qs.length - Object.keys(session.answers).length; ask('Nộp bài?', left ? `Còn ${left} câu trống, mỗi câu tính 0 điểm.` : 'Bạn đã trả lời đủ các câu.', 'Nộp bài', finish) }
function tick() {
  if (!session || session.mode !== 'exam' || !$('timer')) return;
  const left = Math.max(0, Math.ceil((session.end - Date.now()) / 1000));
  $('timer').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); $('timer').classList.toggle('warn', left < 300);
  if (!left) { if ($('modal').open) $('modal').close(); finish() }
}
setInterval(tick, 1000);
function result() {
  const s = state.result; if (!s) return go('#/luyen');
  const n = s.qs.length, right = s.qs.filter((q, i) => s.answers[i] === q.correct).length, bad = s.qs.map((q, i) => [q, i]).filter(([q, i]) => s.answers[i] !== q.correct);
  app.innerHTML = `<section class="wrap hue-red">${pic('quiz', '', 'banner')}<h1>${right === n ? 'Đúng hết!' : right / n >= .8 ? 'Vững rồi đó' : right / n >= .5 ? 'Còn vài chỗ cần ôn' : 'Ôn lại rồi làm tiếp nhé'}</h1>
  <p class="score"><b>${(right / n * 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}</b> trên 10, đúng ${right}/${n} câu, ${esc(s.title)}</p>
  <div class="flex">${bad.length ? '<button class="primary" id="redo">Làm lại câu sai</button>' : ''}<a class="btn" href="#/luyen">Luyện tiếp</a></div>
  <h2>Theo chương</h2><div class="card">${chapters.map(c => { const t = s.qs.map((q, i) => [q, i]).filter(([q]) => q.topic === c.id), ok = t.filter(([q, i]) => s.answers[i] === q.correct).length; return t.length ? `<div class="${hue(c.id)}"><div class="row"><b>${c.name}</b><span>${ok}/${t.length}</span></div>${meter(ok, t.length)}</div>` : '' }).join('')}</div>
  ${bad.length ? '<h2>Chữa câu sai</h2>' : ''}${bad.map(([q, i]) => fix(q, s.answers[i] ?? 'Bỏ trống')).join('')}</section>`;
  if ($('redo')) $('redo').onclick = () => begin(bad.map(([q]) => optify(q)), 'Làm lại câu sai');
}
const fix = (q, a) => `<div class="card fix"><p class="tag">${chapter(q.topic).name}</p><h3>${esc(q.prompt)}</h3><p class="err">Bạn chọn: ${esc(a)}</p><p class="ok">Đáp án: ${esc(q.correct)}</p><p>${esc(q.why)}</p></div>`;

function exam() {
  app.innerHTML = `<section class="wrap hue-red">${pic('exam', '', 'banner')}<h1>Thi thử</h1><p>40 câu trong 70 phút, đủ 9 chương, mỗi lần một đề mới. Lời giải hiện sau khi nộp. Đây là cấu trúc giả định, không phải đề chính thức.</p>
  <div class="card">${chapters.map(c => `<div class="row plan ${hue(c.id)}"><span>${c.name}</span><b>${examPlan[c.id]} câu</b></div>`).join('')}</div>
  <div class="flex">${state.exam ? '<a class="btn primary" href="#/thi/lam">Làm tiếp bài thi</a>' : ''}<button class="${state.exam ? '' : 'primary'}" id="new">${state.exam ? 'Tạo đề khác' : 'Bắt đầu tính giờ'}</button></div></section>`;
  const start = () => { state.exam = { mode: 'exam', qs: examPool(), idx: 0, answers: {}, title: 'Thi thử', end: Date.now() + 70 * 6e4 }; save(); go('#/thi/lam') };
  $('new').onclick = () => state.exam ? ask('Bỏ bài đang làm?', 'Các câu đã trả lời trong bài thi này sẽ mất.', 'Tạo đề khác', start) : start();
}

let drillQ = null, drillA = null, drillK = 0;
function drill(k) {
  drillK = k in generators ? +k : 0;
  app.innerHTML = `<section class="wrap ${hue(generators[drillK].topic)}">${pic('drill', '', 'banner')}<h1>Bài tính đổi số</h1><label for="kind">Dạng bài</label><select id="kind">${chapters.map(c => { const g = generators.map((x, i) => [x, i]).filter(([x]) => x.topic === c.id); return g.length ? `<optgroup label="${c.name}">${g.map(([x, i]) => `<option value="${i}" ${i === drillK ? 'selected' : ''}>${x.label}</option>`).join('')}</optgroup>` : '' }).join('')}</select><div id="drill"></div></section>`;
  $('kind').onchange = e => go('#/tinh/' + e.target.value); newDrill();
}
function newDrill() { drillQ = optify(generators[drillK].make()); drillA = null; drawDrill() }
function drawDrill() { $('drill').innerHTML = `<div class="card"><h2 class="question">${esc(drillQ.prompt)}</h2>${optionHTML(drillQ, drillA, 'drillPick', drillA !== null)}${drillA !== null ? feedback(drillQ, drillA) : ''}<button class="${drillA === null ? '' : 'primary'} full" onclick="newDrill()">${drillA === null ? 'Đổi số khác' : 'Bài tiếp theo'}</button></div>` }
function drillPick(j) { if (drillA !== null) return; drillA = drillQ.options[j]; record(drillQ, drillA); save(); drawDrill() }

function review() {
  const e = state.errors;
  app.innerHTML = zoneHero('khu-on', 'Ôn câu sai', 'Làm lại đúng thì câu đó rời danh sách.', 'Cô giáo áo tím ngồi trên bãi cỏ bên hồ') + `<section class="wrap hue-lilac">
  <div class="card"><h2>${e.length ? `Còn ${e.length} câu cần sửa` : 'Chưa có câu sai nào'}</h2>${e.length ? '<button class="primary" id="redo">Làm lại tất cả</button>' : '<p>Câu trả lời sai khi luyện tập hoặc thi thử sẽ gom về đây.</p><a class="btn primary" href="#/luyen">Luyện tập</a>'}</div>
  <div class="card"><h2>Năm ý DNP3 hay lẫn</h2><ul><li>Class 0 là giá trị tĩnh hiện tại.</li><li>URBE: Outstation chủ động gửi.</li><li>G12 là lệnh CROB, G10 là trạng thái đầu ra nhị phân.</li><li>SBO: Select trước, Operate sau.</li><li>Deadband quyết định thay đổi nào tạo event.</li></ul><a class="btn" href="#/chuong/dnp">Học lại DNP3</a></div>
  ${e.map(q => fix(q, q.chosen)).join('')}</section>`;
  if ($('redo')) $('redo').onclick = () => begin(e.map(optify), 'Làm lại câu sai');
}

/* ---------- labs, formulas ---------- */
function labPage(id) {
  const def = labDefs.find(d => d[0] === id) || labDefs[0], c = chapter(def[2]);
  app.innerHTML = zoneHero('khu-lab', 'Mô phỏng', 'Đổi tham số, xem kết quả, rồi tự giải lại trên giấy.', 'Cô giáo áo trắng múa trong phòng đèn lồng') + `<section class="wrap labs ${hue(c.id)}">
  <nav class="labnav" aria-label="Chọn bài mô phỏng">${labDefs.map(([k, n]) => `<a href="#/lab/${k}" ${k === def[0] ? 'aria-current="true"' : ''}>${n}</a>`).join('')}</nav><div id="labBody"></div>
  <p><a href="#/chuong/${c.id}">Đọc lại lý thuyết: ${c.name}</a></p></section>`;
  ({ modbus, opc, dnp, scale, alarm, io, trend, cicode, pid })[def[0]](); wrapTables(app);
  const on = document.querySelector('.labnav [aria-current]'), bar = on.parentElement; bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.clientWidth / 2;
}
function sheet() {
  const list = ['modbus', 'tag', 'alarm', 'report', 'control'].map(chapter);
  app.innerHTML = zoneHero('khu-sheet', 'Công thức', 'Xem nhanh trước giờ thi.', 'Cô giáo áo vàng xanh điều khiển dòng nước bên hồ') + `<section class="wrap hue-jade">
  <nav class="labnav" aria-label="Chọn chương">${list.map(c => `<button data-to="s-${c.id}">${c.name}</button>`).join('')}</nav>
  ${list.map(c => `<section class="prose sheet ${hue(c.id)}" id="s-${c.id}"><h2>${c.name}</h2>${c.cards.map(([t, h]) => `<div class="lesson-card"><h3>${t}</h3>${h}</div>`).join('')}<a class="btn" href="#/luyen/${c.id}">Kiểm tra chương này</a></section>`).join('')}</section>`;
  wrapTables(app); app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => $(b.dataset.to).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
}

/* ---------- archive of the previous edition ---------- */
let L = null;
function archive(n) {
  if (!L) { app.innerHTML = '<section class="wrap"><h1>Kho bài cũ</h1><p>Đang mở…</p></section>'; const s = document.createElement('script'); s.src = 'js/lessons.js'; s.onload = () => { L = lessonsV1; route() }; s.onerror = () => { app.innerHTML = '<section class="wrap"><h1>Kho bài cũ</h1><p>Chưa tải được. Kiểm tra mạng rồi mở lại trang này.</p></section>' }; document.body.append(s); return }
  if (!(n >= 1 && n <= L.length)) { app.innerHTML = `<section class="wrap"><h1>Kho bài cũ</h1><p>35 bài đọc và ngân hàng 280 câu của bản trước, để tra thêm.</p><p><a class="btn primary" href="quiz.html">Mở 280 câu trắc nghiệm cũ</a></p><div class="toc">${L.map((l, i) => `<a href="#/kho/${i + 1}"><i>${i + 1}</i><span>${esc(l.name)}</span></a>`).join('')}</div></section>`; return }
  app.innerHTML = `<article class="wrap reader hue-red"><p class="crumbs"><a href="#/kho">Kho bài cũ</a> / Bài ${n}</p><div id="body" class="prose">${L[n - 1].body}</div><nav class="pager" aria-label="Chuyển bài">${n > 1 ? `<a href="#/kho/${n - 1}"><small>Bài trước</small>${esc(L[n - 2].name)}</a>` : '<span></span>'}${n < L.length ? `<a href="#/kho/${n + 1}"><small>Bài sau</small>${esc(L[n].name)}</a>` : ''}</nav></article>`;
  const box = $('body'); wrapTables(box);
  box.querySelectorAll('svg').forEach(s => { const d = document.createElement('div'); d.className = 'tablewrap'; s.before(d); d.append(s) });
  box.querySelectorAll('a[href^="#p"]').forEach(a => { const p = +a.getAttribute('href').slice(2); a.href = p <= 35 ? '#/kho/' + p : 'quiz.html?src=' + (p < 45 ? 'A' : 'B') });
  box.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener' });
}

/* ---------- router ---------- */
const area = { chuong: ['learn', 'learn'], kho: ['learn', 'learn'], luyen: ['quiz', 'quiz'], lam: ['quiz', 'quiz'], thi: ['quiz', 'quiz'], tinh: ['quiz', 'quiz'], 'ket-qua': ['quiz', 'quiz'], on: ['quiz', 'on'], lab: ['lab', 'lab'], 'cong-thuc': ['sheet', 'sheet'] };
let prev = '';
function route(first) {
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/'), [tab, zone] = area[p] || ['home', 'home'];
  if (p === 'bai') return location.replace(a ? '#/kho/' + a : '#/chuong');
  if (p === 'luyen' && chapter(a)) { history.replaceState(null, '', '#/luyen'); return startPractice(a, 6) }
  session = null; document.body.classList.remove('doing'); document.body.dataset.zone = zone;
  document.querySelectorAll('[data-tab]').forEach(t => t.dataset.tab === tab ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
  if (p === 'chuong') chapter(a) ? lesson(a) : chapterList();
  else if (p === 'luyen') practice();
  else if (p === 'lam') { if (!state.run) return location.replace('#/luyen'); play(state.run) }
  else if (p === 'thi') { if (a === 'lam' && !state.exam) return location.replace('#/thi'); a === 'lam' ? play(state.exam) : exam() }
  else if (p === 'tinh') drill(a);
  else if (p === 'ket-qua') result();
  else if (p === 'on') review();
  else if (p === 'lab') labPage(a || 'modbus');
  else if (p === 'cong-thuc') sheet();
  else if (p === 'kho') archive(+a);
  else home();
  const h = app.querySelector('h1');
  document.title = (h && tab !== 'home' && !session ? h.textContent + ' · ' : '') + 'Học SCADA EE3071';
  if (p === 'lab' && prev === 'lab') document.querySelector('.labnav').scrollIntoView(); else scrollTo(0, 0);
  prev = p; if (first !== true) app.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
route(true);
