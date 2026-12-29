const $ = id => document.getElementById(id), app = $('app');
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const btn = (label, code, cls = '') => '<button class="' + cls + '" onclick="' + code + '">' + label + '</button>';

const counts = [29, 66, 25, 33, 31, 28, 29, 39];
const modules = [
  { title: 'Kiến trúc và I/O', d: 'RTU, MTU, PLC, ba cấp điều khiển, tín hiệu vào ra.', ids: [3, 4, 5, 6, 7], lab: 'io', img: 'm1-io', hue: 'red' },
  { title: 'Modbus RTU và TCP', d: 'FC, PDU, ADU, byte count, MBAP, CRC, offset.', ids: [8, 9, 10, 11, 12], lab: 'modbus', img: 'm2-modbus', hue: 'jade' },
  { title: 'OPC và DNP3', d: 'VQT, đồng bộ, bất đồng bộ, Group, Class, CROB.', ids: [13, 14, 17, 18], lab: 'dnp', img: 'm3-opc', hue: 'lilac' },
  { title: 'Tag, scale và deadband', d: 'Tag vật lý và ảo, đổi Raw sang EU, cập nhật dữ liệu.', ids: [19, 20, 21], lab: 'scale', img: 'm4-scale', hue: 'gold' },
  { title: 'Alarm và Deviation', d: 'Trạng thái ACK, ngưỡng HI/LO, hysteresis, Pump_Speed.', ids: [22, 23, 24], lab: 'alarm', img: 'm5-alarm', hue: 'red' },
  { title: 'Trend, DDE và ODBC', d: 'Dữ liệu lịch sử, Excel, SQL, thống kê báo cáo.', ids: [15, 16, 25], lab: 'trend', img: 'm6-trend', hue: 'jade' },
  { title: 'Citect và Cicode', d: 'User, Role, cấu hình dự án, lập trình, SuperGenie.', ids: [26, 27, 28], lab: 'cicode', img: 'm7-cicode', hue: 'gold' },
  { title: 'PLC, mô hình và PID', d: 'Start/Stop, mô hình quạt và bồn, vòng kín.', ids: [29, 30, 31, 32, 33], lab: 'pid', img: 'm8-pid', hue: 'lilac' }
];
const chapters = [{ title: 'Bắt đầu', ids: [1, 2] }, ...modules, { title: 'Tự kiểm và nguồn', ids: [34, 35] }];
const labDefs = [['modbus', 'Modbus', 1], ['opc', 'OPC', 2], ['dnp', 'DNP3', 2], ['scale', 'Scale, deadband', 3], ['alarm', 'Alarm', 4], ['io', 'PLC, I/O', 0], ['trend', 'Trend', 5], ['cicode', 'Cicode', 6], ['pid', 'PID', 7]];

let state = { read: [], last: 3 };
try { Object.assign(state, JSON.parse(localStorage.getItem('scadaLabV01') || '{}')) } catch {}
const save = () => { try { localStorage.setItem('scadaLabV01', JSON.stringify(state)) } catch {} };
const isRead = n => state.read.includes(n);
const pic = (name, alt = '', cls = '') => `<img class="${cls}" src="assets/${name}.webp" alt="${alt}" width="1100" height="619" loading="lazy" decoding="async">`;
const progress = ids => `${ids.filter(isRead).length}/${ids.length} bài`;

const zoneHero = (img, title, text, alt) => `<section class="zone-hero"><img src="assets/${img}.webp" alt="${alt}" width="1000" height="1333" fetchpriority="high"><div><h1>${title}</h1><p>${text}</p></div></section>`;
const zones = [
  ['lab', '#/lab', 'khu-lab', 'Mô phỏng', 'Đổi số, xem kết quả'],
  ['quiz', 'quiz.html', 'khu-quiz', 'Trắc nghiệm', '280 câu có giải thích'],
  ['sheet', '#/cong-thuc', 'khu-sheet', 'Công thức', 'Che đáp án, tự kiểm'],
  ['on', '#/on', 'khu-on', 'Ôn chỗ dễ nhầm', 'Gom các câu làm sai']];

function countdown() {
  const ms = new Date('2026-12-30T09:30:00+07:00') - Date.now();
  if (ms <= 0) return '';
  const h = Math.floor(ms / 36e5), d = Math.floor(h / 24), m = Math.floor(ms / 6e4) % 60;
  return `<p class="exam">Thi lúc 09:30 ngày 30/12, còn ${d ? d + ' ngày ' + h % 24 + ' giờ' : h ? h + ' giờ ' + m + ' phút' : m + ' phút'}.</p>`;
}

function home() {
  const next = state.last;
  app.innerHTML = `
  <section class="intro">
    <picture><source media="(min-width:900px)" srcset="assets/co-giao-ngang.webp"><img src="assets/co-giao-doc.webp" alt="Cô giáo mặc áo đỏ cổ trang cầm thước chỉ lên bảng có chữ SCADA" fetchpriority="high"></picture>
    <div class="intro-text">
      <h1>Vào lớp SCADA</h1>
      <p>35 bài học, 280 câu trắc nghiệm có giải thích và 9 bài mô phỏng cho môn EE3071.</p>
      ${countdown()}
      <div class="flex"><a class="btn primary" href="#/bai/${next}">${state.read.length ? 'Học tiếp bài ' + next : 'Bắt đầu học'}</a><a class="btn" href="quiz.html">Làm trắc nghiệm</a></div>
    </div>
  </section>
  <section class="wrap">
    <div class="pearls" role="img" aria-label="Đã học ${state.read.length} trên 35 bài">${L.map((_, i) => `<i class="${isRead(i + 1) ? 'on' : ''}"></i>`).join('')}</div>
    <p class="muted center">${state.read.length ? `Đã học ${state.read.length} trên 35 bài.` : 'Mỗi bài học xong, một viên ngọc sáng lên.'}</p>
    <h2>Hôm nay học gì?</h2>
    <div class="zones">${zones.map(([z, h, img, t, d]) => `<a class="zone z-${z}" href="${h}">${pic(img)}<span><b>${t}</b>${d}</span></a>`).join('')}</div>
    <h2>Tám chương cần ôn</h2>
    <div class="chapters">${modules.map((m, i) => `
      <article class="chapter hue-${m.hue}"><a class="cover" href="#/bai/${m.ids.find(n => !isRead(n)) || m.ids[0]}">${pic(m.img)}<h3>${m.title}</h3></a>
      <p>${m.d}</p>
      <div class="links"><a href="#/bai/${m.ids.find(n => !isRead(n)) || m.ids[0]}">Học<small>${progress(m.ids)}</small></a><a href="#/lab/${m.lab}">Mô phỏng<small>thử số liệu</small></a><a href="quiz.html?topic=${i}">Trắc nghiệm<small>${counts[i]} câu</small></a></div></article>`).join('')}</div>
    <p class="muted fine">Tổng hợp từ tài liệu môn EE3071, bản ôn HK241 của Trần Gia Quân Huy, báo cáo ôn tập 42 trang và ngân hàng 280 câu. Số câu của đề thi thật chưa được xác nhận. <a href="#/bai/35">Xem danh mục nguồn</a></p>
  </section>`;
}

function lessonList() {
  const cur = chapters.findIndex(c => c.ids.includes(state.last));
  app.innerHTML = `<section class="wrap"><h1>Bài học</h1>
  <label class="search">Tìm bài<input id="find" type="search" autocomplete="off" placeholder="CRC, deadband, CROB…"></label>
  <div id="toc">${chapters.map((c, i) => `<details class="toc" ${i === cur ? 'open' : ''}><summary>${c.img ? pic(c.img) : ''}<span>${c.title}<small>${progress(c.ids)}</small></span></summary>${c.ids.map(n => `<a href="#/bai/${n}" class="${isRead(n) ? 'done' : ''}"><i>${n}</i><span>${esc(L[n - 1].name)}</span>${isRead(n) ? '<em>Đã học</em>' : ''}</a>`).join('')}</details>`).join('')}</div><p id="none" class="muted" hidden>Không có bài nào khớp. Thử một từ ngắn hơn.</p></section>`;
  const text = L.map(l => (l.name + ' ' + l.body.replace(/<[^>]*>/g, ' ')).toLowerCase());
  const was = [...document.querySelectorAll('.toc')].map(d => d.open);
  $('find').oninput = e => {
    const q = e.target.value.trim().toLowerCase(); let any = false;
    document.querySelectorAll('.toc').forEach((d, i) => {
      let hit = false;
      chapters[i].ids.forEach((n, j) => { const ok = !q || text[n - 1].includes(q); d.querySelectorAll('a')[j].hidden = !ok; hit = hit || ok });
      d.hidden = !hit; d.open = q ? hit : was[i]; any = any || hit;
    });
    $('none').hidden = any;
  };
}

// Turns plain lesson HTML into something you can study from on a phone
function enhance(box, cover) {
  box.querySelectorAll('table').forEach(t => {
    const d = document.createElement('div'); d.className = 'tablewrap';
    if (t.rows[0].cells.length > 2) t.classList.add('cols' + Math.min(t.rows[0].cells.length, 5));
    t.before(d); d.append(t);
    if (!cover) return;
    [...t.rows].slice(1).forEach(r => {
      const c = r.cells[1], b = document.createElement('button');
      b.className = 'peek'; b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<span>' + c.innerHTML + '</span>';
      b.setAttribute('aria-label', 'Hiện đáp án');
      b.onclick = () => { const on = b.classList.toggle('open'); b.setAttribute('aria-expanded', on); on ? b.removeAttribute('aria-label') : b.setAttribute('aria-label', 'Hiện đáp án') };
      c.replaceChildren(b);
    });
    const all = document.createElement('button'); all.textContent = 'Hiện tất cả đáp án';
    all.onclick = () => { const on = all.textContent.startsWith('Hiện'); t.querySelectorAll('.peek').forEach(b => { if (b.classList.contains('open') !== on) b.click() }); all.textContent = on ? 'Che lại đáp án' : 'Hiện tất cả đáp án' };
    d.before(all);
  });
  box.querySelectorAll('svg').forEach(s => { const d = document.createElement('div'); d.className = 'tablewrap'; s.before(d); d.append(s) });
  box.querySelectorAll('aside').forEach(a => {
    const b = a.querySelector('b'); if (!b || !b.textContent.startsWith('Tự kiểm')) return;
    const d = document.createElement('details'); d.className = 'check';
    const s = document.createElement('summary'); s.innerHTML = '<small>Tự kiểm, chạm để xem đáp án</small>' + b.innerHTML.replace(/^Tự kiểm\s*•\s*/, '');
    b.remove(); const p = document.createElement('div'); p.append(...a.childNodes); d.append(s, p); a.replaceWith(d);
  });
  box.querySelectorAll('a[href^="#p"]').forEach(a => { const n = +a.getAttribute('href').slice(2); a.href = n <= 35 ? '#/bai/' + n : 'quiz.html?src=' + (n < 45 ? 'A' : 'B') });
  box.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener' });
}

function lesson(n) {
  state.last = n; save();
  const c = chapters.find(c => c.ids.includes(n)), i = modules.indexOf(c);
  app.innerHTML = `<article class="wrap reader hue-${c.hue || 'red'}">
  <p class="crumbs"><a href="#/bai">Bài học</a> / ${c.title}</p>
  ${c.img ? pic(c.img, '', 'banner') : ''}
  <div id="body" class="prose">${L[n - 1].body}</div>
  <div class="finish"><p>${isRead(n) ? 'Bạn đã học bài này.' : 'Học xong bài ' + n + ' trên 35?'}</p>
  <div class="flex"><button id="mark" class="${isRead(n) ? '' : 'primary'}">${isRead(n) ? 'Bỏ đánh dấu đã học' : n < 35 ? 'Đã học, sang bài sau' : 'Đánh dấu đã học'}</button>${i >= 0 ? `<a class="btn" href="quiz.html?topic=${i}">Trắc nghiệm chương này</a>` : ''}</div></div>
  <nav class="pager" aria-label="Chuyển bài">${n > 1 ? `<a href="#/bai/${n - 1}"><small>Bài trước</small>${esc(L[n - 2].name)}</a>` : '<span></span>'}${n < 35 ? `<a href="#/bai/${n + 1}"><small>Bài sau</small>${esc(L[n].name)}</a>` : ''}</nav></article>`;
  enhance($('body'), n === 34);
  $('mark').onclick = () => {
    if (isRead(n)) { state.read = state.read.filter(x => x !== n); save(); lesson(n); return }
    state.read.push(n); save();
    if (n < 35) location.hash = '#/bai/' + (n + 1); else lesson(n);
  };
}

function lab(id) {
  const def = labDefs.find(d => d[0] === id) || labDefs[0], m = modules[def[2]];
  app.innerHTML = `${zoneHero('khu-lab', 'Mô phỏng', 'Đổi tham số, xem kết quả, rồi tự giải lại trên giấy.', 'Cô giáo áo trắng múa trong phòng đèn lồng')}<section class="wrap labs hue-${m.hue}">
  <nav class="labnav" aria-label="Chọn bài mô phỏng">${labDefs.map(([k, n]) => `<a href="#/lab/${k}" ${k === def[0] ? 'aria-current="true"' : ''}>${n}</a>`).join('')}</nav>
  <div id="labBody"></div>
  ${pic(m.img, '', 'banner')}
  <p><a href="#/bai/${m.ids[0]}">Đọc lại lý thuyết: ${m.title}</a></p></section>`;
  ({ modbus, opc, dnp, scale, alarm, io, trend, cicode, pid })[def[0]]();
  const on = document.querySelector('.labnav [aria-current]'), bar = on.parentElement;
  bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.clientWidth / 2;
}

const wrongs = [
  ['Class 0', 'Giá trị hiện tại (static), không phải sự kiện. Class 1–3 phân nhóm sự kiện.', 'Class 0 là gì?', ['Sự kiện', 'Giá trị hiện tại', 'Lệnh CROB'], 1],
  ['URBE', 'Outstation chủ động gửi khi được cho phép. RBE: Master vẫn hỏi.', 'Ai khởi tạo URBE?', ['Master', 'PLC bất kỳ', 'Outstation'], 2],
  ['CROB', 'G10 là trạng thái Binary Output; G12 mới là lệnh điều khiển.', 'CROB thuộc Group nào?', ['G10', 'G12', 'G30'], 1],
  ['SBO', 'Select, xác nhận, rồi Operate. Direct Operate bỏ bước Select.', 'Phương thức nào phải Select trước?', ['SBO', 'URBE', 'Direct Operate'], 0],
  ['Deadband', 'Quyết định thay đổi nào đủ lớn để tạo sự kiện analog. Count và timeout quyết định lúc gửi.', 'Deadband quyết định gì?', ['Cổng TCP', 'Ngưỡng tạo sự kiện', 'Timeout'], 1]];
function review() {
  let bad = 0; try { bad = Object.values(JSON.parse(localStorage.getItem('EE3071_SCADA_280_v2')).seen).filter(v => v === false).length } catch {}
  app.innerHTML = `${zoneHero('khu-on', 'Ôn chỗ dễ nhầm', 'Năm ý DNP3 hay lẫn và những câu bạn từng làm sai.', 'Cô giáo áo tím ngồi trên bãi cỏ bên hồ')}<section class="wrap hue-lilac">
  <div class="card"><h2>${bad ? 'Bạn còn ' + bad + ' câu làm sai' : 'Chưa có câu sai nào'}</h2><p>${bad ? 'Làm lại đến khi đúng thì câu đó rời danh sách.' : 'Câu trả lời sai ở phần trắc nghiệm sẽ gom về đây.'}</p><a class="btn primary" href="quiz.html${bad ? '?src=wrong' : ''}">${bad ? 'Làm lại câu sai' : 'Làm trắc nghiệm'}</a></div>
  <h2>Năm ý DNP3 hay lẫn</h2><div class="two">${wrongs.map((w, i) => `<div class="card"><h3>${w[2]}</h3><div class="stack">${w[3].map((o, j) => btn(o, `recheck(${i},${j},this)`, 'opt')).join('')}</div><p id="rev${i}" role="status"></p></div>`).join('')}</div>
  <p><a class="btn" href="#/lab/dnp">Mở mô phỏng DNP3</a></p></section>`;
}
function recheck(i, j, b) {
  const ok = j === wrongs[i][4], a = $('rev' + i);
  b.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('ok', 'err')); b.classList.add(ok ? 'ok' : 'err');
  a.innerHTML = '<b>' + (ok ? 'Đúng.' : 'Chưa đúng.') + '</b> ' + esc(wrongs[i][1]);
}

function sheet() {
  app.innerHTML = `${zoneHero('khu-sheet', 'Phiếu công thức', 'Xem nhanh trước giờ thi, che đáp án để tự kiểm.', 'Cô giáo áo vàng xanh điều khiển dòng nước bên hồ')}<section class="wrap hue-jade">
  <h2>Độ dài khung Modbus</h2><pre>ADU RTU     = PDU + 3
ADU TCP     = PDU + 7
MBAP Length = PDU + 1
Offset      = địa chỉ tham chiếu − địa chỉ gốc
Exception   = FC + 0x80</pre>
  <div id="fcTable"><table><tr><th>FC</th><th>Request</th><th>Response</th><th>Chức năng</th></tr><tr><td>01 / 02</td><td>5</td><td>2 + ⌈n/8⌉</td><td>Đọc bit</td></tr><tr><td>03 / 04</td><td>5</td><td>2 + 2n</td><td>Đọc word</td></tr><tr><td>05 / 06</td><td>5</td><td>5</td><td>Ghi đơn</td></tr><tr><td>15 (0F)</td><td>6 + ⌈n/8⌉</td><td>5</td><td>Ghi nhiều bit</td></tr><tr><td>16 (10)</td><td>6 + 2n</td><td>5</td><td>Ghi nhiều word</td></tr></table></div>
  <p>Số trong bảng là byte của PDU. 1 Coil = 1 bit, 1 Register = 2 byte, Float32 = 2 word. RTU Broadcast ID 0 không phản hồi.</p>
  <div id="body" class="prose">${L[33].body.replace('<h1>', '<h2>').replace('</h1>', '</h2>')}</div>
  <h2>Các ý hay nhầm trong HK241</h2>
  <p>OPC DA: giá trị hiện tại; HDA: lịch sử; A&amp;E: Alarm/Event; UA: đa nền tảng. Tag External gắn thiết bị, Internal lưu trong SCADA. Alarm cần phản ứng; Event ghi nhận sự kiện. DDE: Application / Topic / Item; ODBC: kết nối cơ sở dữ liệu.</p>
  <p>Unity: %M → 0x; %I → 1x; %MW → 4x; %IW → 3x. %Q và %QW có thể ánh xạ Coil/Holding Register theo driver và cấu hình cụ thể. Genie là đối tượng tái sử dụng; SuperGenie là giao diện tham số hóa.</p></section>`;
  enhance($('fcTable')); enhance($('body'), true);
}

function route(first) {
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
  const tab = { bai: 'learn', lab: 'lab', 'cong-thuc': 'sheet' }[p] || 'home';
  document.querySelectorAll('[data-tab]').forEach(t => t.dataset.tab === tab ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
  document.body.dataset.zone = { bai: 'learn', lab: 'lab', 'cong-thuc': 'sheet', on: 'on' }[p] || 'home';
  const n = +a;
  if (p === 'bai') n >= 1 && n <= 35 && Number.isInteger(n) ? lesson(n) : lessonList();
  else if (p === 'lab') lab(a || 'modbus');
  else if (p === 'cong-thuc') sheet();
  else if (p === 'on') review();
  else home();
  const h = app.querySelector('h1');
  document.title = (h && tab !== 'home' ? h.textContent + ' · ' : '') + 'Học SCADA EE3071';
  if (!(p === 'lab' && a)) scrollTo(0, 0); else document.querySelector('.labnav').scrollIntoView();
  if (first !== true) app.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
route(true);
