const byId=new Map(bank.map(q=>[q.id,q])),el=id=>document.getElementById(id), root=el('app'), abc='ABCD', find=id=>byId.get(id), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const key='EE3071_SCADA_280_v2',empty=()=>({seen:{},marks:{},history:[],run:null,last:null});
let db=empty(),persist=true;
try{db=JSON.parse(localStorage.getItem(key)||localStorage.getItem("EE3071_SCADA_200_v1"))||db;localStorage.setItem(key,JSON.stringify(db))}catch{persist=false}
const P=new URLSearchParams(location.search);
let run=db.run,view='home',mode='learn',src='all',tp='all',count=10,mins=70,shuffle=true,only=false;
function save(){db.run=run;try{localStorage.setItem(key,JSON.stringify(db))}catch{persist=false}}
function ask(t,s,label,fn){el('mt').textContent=t;el('msg').textContent=s;el('yes').textContent=label;el('yes').onclick=()=>{el('modal').close();fn()};el('modal').showModal()}
function mix(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const bar=(v,n)=>'<div class="bar"><i style="width:'+100*v/Math.max(1,n)+'%"></i></div>';
const graphic='';
const groups={all:'Toàn bộ ngân hàng',A:'Đề A · Tài liệu EE3071',B:'Đề B · Tài liệu EE3071',C:'120 câu bổ sung ban đầu',new80:'80 câu mới · Đề D và E',D:'Đề D · Tổng hợp và bài tính',E:'Đề E · Modbus, tác vụ và Citect',fromM:'Mới · Quiz Modbus online',fromH:'Mới · Ôn thi trắc nghiệm HK241',fromT:'Mới · Thamkhao2',fromS:'Mới · Bộ 80 câu cuối kỳ',fig:'Câu có hình và khung dữ liệu',wrong:'Câu đã làm sai',marked:'Câu đánh dấu',fresh:'Câu chưa làm'};
const pool=(kind=src,t=tp)=>bank.filter(q=>(t==='all'||q.t===+t)&&(kind==='all'||(kind==='new80'?!!q.src:kind.startsWith('from')?q.src===kind.slice(4):kind==='fig'?q.fig:kind==='wrong'?db.seen[q.id]===false:kind==='marked'?db.marks[q.id]:kind==='fresh'?!(q.id in db.seen):q.id[0]===kind)));
function choose(m){mode=m;count=m==='test'||['A','B','D','E'].includes(src)?40:10;shuffle=!['A','B','D','E'].includes(src);home()}
function category(s){src=s;tp='all';shuffle=!['A','B','D','E'].includes(src);if(!shuffle){count=40;mins=70}else if(s.startsWith('from')){count=pool().length}else if(s==='new80'){count=mode==='test'?40:20}home()}
function focusTopic(t){src='all';tp=''+t;count=10;mode='learn';shuffle=true;home();scrollTo(0,0)}
function options(a,v){return Object.entries(a).map(([k,l])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+l+'</option>').join('')}
const statusText=()=>persist?'Tiến độ được lưu trên trình duyệt này nếu bộ nhớ cục bộ còn được giữ.':'Trình duyệt đang chặn lưu cục bộ. Tiến độ chỉ có trong lần mở này.';
function home(){
 view='home';only=false;
 let n=pool().length,seen=Object.keys(db.seen).length,bad=pool('wrong','all').length,stars=pool('marked','all').length;
 el('actions').innerHTML='';
 root.innerHTML=`<section class="zone-hero"><img src="assets/khu-quiz.webp" width="1000" height="1333" alt="Cô giáo áo đỏ điều khiển dòng nước bên hồ" fetchpriority="high"><div><h1>Trắc nghiệm</h1><p>280 câu, 8 chủ đề, có giải thích cho cả 4 lựa chọn.</p></div></section>
 ${run?`<section class="panel resume row"><div><b>${run.name} đang làm</b><div class="sub">${done(run)} / ${run.ids.length} câu đã chọn ${run.until?' · Đồng hồ vẫn chạy':''}</div></div><button class="primary" onclick="resume()">Làm tiếp</button></section>`:''}
 <div class="cols"><div class="stack"><section class="panel"><h2>Chọn cách học</h2>
 <div class="modes"><button class="mode ${mode==='learn'?'on':''}" onclick="choose('learn')">Luyện tập<small>Giải thích A–D ngay khi chọn</small></button><button class="mode ${mode==='test'?'on':''}" onclick="choose('test')">Kiểm tra<small>Chấm điểm khi nộp bài</small></button></div>
 <div class="picks" aria-label="Lọc nhanh"><button class="small ${src==='new80'?'on':''}" onclick="category('new80')">80 câu mới</button><button class="small ${src==='D'?'on':''}" onclick="category('D')">Đề D</button><button class="small ${src==='E'?'on':''}" onclick="category('E')">Đề E</button><button class="small ${src==='all'?'on':''}" onclick="category('all')">Tất cả</button></div>
 <label for="source">Bộ câu hỏi</label><select id="source" onchange="category(this.value)">${options(Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v+' ('+pool(k,'all').length+')'])),src)}</select>
 <label for="topic">Chủ đề</label><select id="topic" onchange="tp=this.value;home()">${options({all:'Tất cả chủ đề'},tp)}${options(Object.fromEntries(topics.map((v,i)=>[i,v+' ('+pool(src,i).length+')'])),tp)}</select>
 <div class="duo"><div><label for="count">Số câu (tối đa ${n})</label><input type="number" id="count" min="1" max="${n}" value="${Math.min(count,n)}" oninput="count=+this.value"></div>
 ${mode==='test'?`<div><label for="minutes">Thời gian (phút)</label><input type="number" id="minutes" min="1" max="600" value="${mins}" oninput="mins=+this.value"></div>`:`<div style="align-self:end"><button style="width:100%" onclick="count=${n};home()">Chọn tất cả</button></div>`}</div>
 <label><input id="mix" type="checkbox" ${shuffle?'checked':''} onchange="shuffle=this.checked">Trộn thứ tự câu và đáp án</label>
 <div class="sub">${mode==='test'?'Hết giờ sẽ tự nộp. Câu bỏ trống tính 0 điểm. Có thể đổi đáp án trước khi nộp.':'Mỗi câu chọn một lần. Xem vì sao từng lựa chọn đúng hoặc sai và điều dễ nhầm.'}</div>
 <button class="primary full" id="start" ${!n?'disabled':''} onclick="startSession()">${!n?'Chưa có câu phù hợp':mode==='learn'?'Bắt đầu luyện tập':'Bắt đầu kiểm tra'}</button></section>
 <section class="panel"><div class="row"><h3>Lịch sử gần đây</h3>${db.last?'<button class="small" onclick="results()">Xem bài gần nhất</button>':''}</div>${db.history.map(h=>`<div class="row history"><div><b>${h.name}</b><br><small>${h.date}</small></div><b>${h.good}/${h.n} đúng</b></div>`).join('')||'<p class="sub">Kết quả sẽ xuất hiện sau khi bạn nộp bài.</p>'}</section></div>
 <div class="stack"><section class="panel"><div class="row"><h3>Tiến độ của bạn</h3><b>${Math.floor(100*seen/bank.length)}%</b></div>${bar(seen,bank.length)}
 <div class="stats"><div><b>${seen}</b><small>Đã làm</small></div><div><b>${bad}</b><small>Còn sai</small></div><div><b>${stars}</b><small>Đánh dấu</small></div></div><p class="sub">Theo lần trả lời đã chấm gần nhất của mỗi câu.</p><div class="flex"><button class="small" onclick="mode='learn';category('wrong');scrollTo(0,0)" ${bad?'':'disabled'}>Ôn câu sai</button><button class="small" onclick="mode='learn';category('marked');scrollTo(0,0)" ${stars?'':'disabled'}>★ Đã lưu</button></div></section>
 <section class="panel"><h3>Ôn theo chủ đề</h3><p class="sub">Chọn một dòng để luyện riêng. Số bên phải là số câu đang làm đúng trên tổng số câu.</p>${topics.map((v,i)=>{let a=pool('all',i);return `<button class="topic" onclick="focusTopic(${i})"><span>${v}</span><small>${a.filter(q=>db.seen[q.id]).length} / ${a.length}</small></button>`}).join('')}</section></div></div>`;
 el('foot').innerHTML='Đề A và B từ phụ lục EE3071_SCADA.pdf. Đề D và E được biên soạn theo Thamkhao2.pdf, ÔN THI TRẮC NGHIỆM SCADA.pdf, scada_80-cau-cuoi-ky.pdf và Trắc nghiệm online phần Giao thức truyền thông Modbus.pdf. Mỗi đề có 40 câu, mặc định 70 phút khi kiểm tra. Bạn có thể đặt 65 phút theo Thamkhao2. Các câu thiếu dữ kiện đã được bổ sung giả thiết để có một đáp án. Số trang ôn tập dùng bản PDF 28 trang.<br>'+statusText()+' <button class="quiet" onclick="clearDB()">Xóa tiến độ</button>';
}
function clearDB(){ask('Xóa tiến độ?','Bài đang làm, lịch sử, câu sai và dấu sao trên trình duyệt này sẽ bị xóa.','Xóa tiến độ',()=>{db=empty();run=null;save();src=tp='all';count=10;shuffle=true;mode='learn';home()})}
function startSession(){
 if(!el('count').reportValidity()||!el('count').value||(mode==='test'&&(!el('minutes').reportValidity()||!el('minutes').value)))return;
 const a=pool(),n=+el('count').value;if(!n||n>a.length)return;
 const go=()=>begin((shuffle?mix(a):a).slice(0,n),mode,(mode==='learn'?'Luyện tập':'Kiểm tra')+' · '+(tp==='all'?groups[src].split(' · ')[0]:topics[+tp]),shuffle);
 if(run)ask('Mở lượt mới?','Lượt đang làm sẽ bị thay thế. Bạn có thể quay lại và chọn Làm tiếp để giữ bài cũ.','Mở lượt mới',go);else go();
}
function begin(qs,m,name,sh){
 let now=Date.now();
 run={ids:qs.map(x=>x.id),ans:{},ord:qs.map(()=>sh?mix([0,1,2,3]):[0,1,2,3]),pos:0,m,name,now,until:m==='test'?now+mins*60000:0};save();resume()
}
function done(r){return Object.keys(r.ans).length}
function resume(){view='do';only=false;if(tick())return;show();scrollTo(0,0)}
function mm(ss){return Math.floor(ss/60)+':'+String(ss%60).padStart(2,'0')}
function tick(){if(!run||!run.until)return false;const n=Math.ceil((run.until-Date.now())/1000);if(n<=0){if(el('modal').open)el('modal').close();finish(true);return true}let t=el('timer');if(t){t.textContent=mm(n);t.classList.toggle('warn',n<=60)}return false}
function fig(k){
 if(!k)return '';
 let bytes={read:'11 03 00 6B 00 03 76 87',write:'01 0F 00 00 00 0A 02 4D 03 90 69',tcp:'00 01 00 00 00 06 11 03 00 12 00 04'};
 if(bytes[k])return '<div class="fig"><div class="tag">Yêu cầu Modbus '+(k==='tcp'?'TCP':'RTU')+' · HEX</div><div class="bytes" style="margin-top:9px">'+bytes[k].split(' ').map(b=>'<span>'+b+'</span>').join('')+'</div></div>';
 if(k==='scale')return '<div class="fig"><svg viewBox="0 0 420 100"><path d="M42 30H378M42 70H378M42 30V70M378 30V70" stroke="#007369" stroke-width="3" fill="none"/><g text-anchor="middle"><text x="42" y="20">4 mA</text><text x="378" y="20">20 mA</text><text x="42" y="91">0 m</text><text x="378" y="91">10 m</text><text x="210" y="55">Tuyến tính</text></g></svg></div>';
 if(k==='tank')return '<div class="fig"><svg viewBox="0 0 400 120"><path d="M110 44H268V99H110Z" fill="#a7e3de"/><path d="M110 10V100H268V10 M50 30H160l-9 -6m9 6l-9 6M50 70H160l-9 -6m9 6l-9 6M268 84H346l-9 -6m9 6l-9 6" fill="none" stroke="#007368" stroke-width="3"/><text x="16" y="33">q₁</text><text x="16" y="74">q₂</text><text x="354" y="87">q₃</text><text x="188" y="76">S</text></svg></div>';
 const [arr,lab,lo,hi,step]=({pump:[[0,100,300,590,820,990,1160,1330,1500,1350,1170,990,810,500,220,0],'Tốc độ (RPM) theo thời gian (ms)',0,1500,100],van:[[0,0,1,1,0,0],'Trạng thái van theo giây · 0 đóng, 1 mở',0,1,1],trend:[[3.56,3.68,2.96,2.88,2.79,3.43,3.54,3.78,4,4.43],'Giá trị Tag theo giây',2.5,4.5,1],high:[[74,78,81,78,76,75,78,82],'PV theo số thứ tự mẫu',73,83,1]})[k];
 const wide=k==='pump',W=wide?800:535,X=i=>29+i*(W-58)/(arr.length-1),Y=v=>146-110*(v-lo)/(hi-lo);
 let line=arr.map((v,i)=>i?(k==='van'?'H'+X(i)+'V'+Y(v):'L'+X(i)+' '+Y(v)):'M'+X(0)+' '+Y(v)).join(' ');
 return `<div class="fig"><div class="sub">${lab}${wide?' · Vuốt ngang nếu cần':''}</div><svg class="${wide?'wide':''}" viewBox="0 0 ${W} 188"><path stroke="#c9dadd" d="M20 154H${W-20}"/><path fill="none" stroke="#007368" stroke-width="3" d="${line}"/>${arr.map((v,i)=>`<circle r="4" fill="#007368" cx="${X(i)}" cy="${Y(v)}"/><text text-anchor="middle" x="${X(i)+(k==='van'&&i===4?12:0)}" y="${Y(v)-11}">${String(v).replace('.',',')}</text><text text-anchor="middle" x="${X(i)}" y="177">${i*step+(k==='high'?1:0)}</text>`).join('')}</svg></div>`
}
function explanation(q,ord,a){
 const label=v=>abc[ord.indexOf(v)],hit=a===q.a,picked=a!==undefined;
 const first=hit?'Chính xác · Bạn chọn '+label(a):picked?'Bạn chọn '+label(a)+' · Chưa đúng':'Bạn đã bỏ trống';
 return `<section class="feedback" aria-label="Lời giải">
 <div class="verdict" role="status"><strong class="${hit?'goodtext':'warn'}">${first}</strong><strong>Đáp án ${label(q.a)}</strong></div>
 <div class="tag">Giải thích từng lựa chọn</div>
 ${ord.map((v,j)=>`<div class="why ${v===q.a?'goodchoice':v===a?'myerror':''}" data-option="${abc[j]}">
 <div class="whyline"><i>${abc[j]}</i><div class="optionname">${esc(q.o[v])}</div></div>
 <div class="reason"><b>${v===q.a?(v===a?'Bạn chọn đúng':'Đáp án đúng'):v===a?'Bạn chọn sai':'Loại'}</b> · ${esc(q.why[v])}</div></div>`).join('')}
 <div class="pitfall"><strong>Dễ nhầm</strong><div>${esc(q.trap)}</div></div>
 <div class="refnote">${q.src?idCaption(q.id)+' · ':''}${esc(q.ref)}<br>Ôn chủ đề liên quan ở trang ${q.p} của PDF ôn tập 28 trang.</div></section>`
}
function idCaption(s){return 'Đề '+s[0]+' · Câu '+s.slice(1)}
const getR=()=>view==='review'?db.last:run;
const wrong=r=>r.ids.filter(id=>r.ans[id]!==find(id).a);
function sequence(r){return r.ids.map((id,i)=>i).filter(i=>!only||r.ans[r.ids[i]]!==find(r.ids[i]).a)}
function show(){
 const review=view==='review',r=getR(),i=r.pos,id=r.ids[i],q=find(id),a=r.ans[id],picked=a!==undefined,check=review||(r.m==='learn'&&picked),n=r.ids.length,ord=r.ord[i],seq=sequence(r),ix=seq.indexOf(i),hit=a===q.a,flag=db.marks[id],locked=review||check;
 const label=z=>abc[ord.indexOf(z)],last=ix===seq.length-1;
 el('actions').innerHTML=`<div class="flex">${r.until&&!review?'<span class="timer" id="timer">'+mm(Math.max(0,Math.ceil((r.until-Date.now())/1000)))+'</span>':''}<button class="small" onclick="${review?'results()':'goHome()'}">${review?'Kết quả':'Trang chủ'}</button></div>`;
 root.innerHTML=`<div class="row qtop"><strong>${review?'Xem lại · ':''}${r.name}</strong><span class="sub">${review&&only?'Câu cần ôn '+(ix+1)+' / '+seq.length:'Đã chọn '+done(r)+' / '+n}</span></div><div class="cols"><section class="panel">
 <div class="row"><span class="tag">Câu ${i+1} / ${n} · ${topics[q.t]}</span><button class="small ${flag?'book':''}" aria-pressed="${!!flag}" onclick="mark()">${flag?'★ Đã lưu':'☆ Đánh dấu'}</button></div>
 ${fig(q.fig)}<h2 class="lab">${esc(q.q).replace(/(KHÔNG|SAI)/g,'<mark>$1</mark>')}</h2>
 ${ord.map((v,j)=>`<button class="ans ${check?(v===q.a?'ok':v===a?'err':''):v===a?'on':''}" ${locked?'disabled':''} onclick="answer(${j})"><i>${abc[j]}</i><span>${esc(q.o[v])}</span><em>${check?(v===q.a?'✓':v===a?'✕':''):v===a?'●':''}</em></button>`).join('')}
 ${check?explanation(q,ord,a):''}
 <div class="row nav"><button ${ix===0?'disabled class="muted"':''} onclick="move(-1)">Trước</button>
 ${!review&&r.m==='test'&&picked?'<button class="quiet" onclick="undo()">Bỏ chọn</button>':''}
 ${last?`<button class="primary" onclick="${review?'results()':'submitAsk()'}">${review?'Về kết quả':'Nộp bài'}</button>`:'<button class="primary" onclick="move(1)">Câu tiếp</button>'}</div></section>
 <aside class="panel"><div class="row"><h3>${review&&only?'Câu cần ôn':'Danh sách câu'}</h3><b>${review?n-wrong(r).length+' đúng':done(r)+'/'+n}</b></div>${bar(review?n-wrong(r).length:done(r),n)}
 <div class="sub">${review||r.m==='learn'?'Xanh là đúng, cam là sai.':'Xanh là đã chọn.'} Chấm vàng là câu đánh dấu.</div>
 <div class="nums">${seq.map(z=>{const key=r.ids[z],b=r.ans[key];return `<button class="num ${z===i?'current':''} ${db.marks[key]?'flag':''} ${b===undefined?'':review||r.m==='learn'?b===find(key).a?'ok':'err':'on'}" onclick="jump(${z})">${z+1}</button>`}).join('')}</div>
 ${review?`<button class="full" onclick="reviewAt(0,${!only})" ${wrong(r).length?'':'disabled'}>${only?'Hiện tất cả':'Chỉ câu sai và bỏ trống'}</button>`:`<div class="row" style="margin-top:16px"><button class="small" onclick="blank()" ${done(r)===n?'disabled':''}>Câu trống (${n-done(r)})</button><button class="small primary" onclick="submitAsk()">Nộp bài</button></div>`}
 </aside></div>`;
 const g=root.querySelector('.nums'),now=g.querySelector('.current');if(now)g.scrollTop=now.offsetTop-g.clientHeight/2;
 el('foot').textContent=(review?'':r.until?'Đồng hồ tiếp tục chạy khi về trang chủ. ':'Chọn một lần để xem giải thích cả bốn lựa chọn. ')+'Trên máy tính: phím A–D chọn đáp án, phím mũi tên chuyển câu, S đánh dấu.';
}
function goHome(){save();home();scrollTo(0,0)}
function mark(){const r=getR(),id=r.ids[r.pos];db.marks[id]=!db.marks[id];save();show()}
function answer(j){if(view!=='do'||tick())return;
 const i=run.pos,id=run.ids[i];if(run.m==='learn'&&id in run.ans)return;run.ans[id]=run.ord[i][j];if(run.m==='learn')db.seen[id]=run.ans[id]===find(id).a;save();show()}
function undo(){if(!run||tick()||run.m!=='test')return;delete run.ans[run.ids[run.pos]];save();show()}
function jump(z){if(z===undefined)return;const r=getR();r.pos=z;save();show();scrollTo(0,0)}
function move(d){const r=getR(),seq=sequence(r);jump(seq[seq.indexOf(r.pos)+d])}
function blank(){const seq=sequence(run);jump([...seq.slice(run.pos+1),...seq.slice(0,run.pos+1)].find(i=>!(run.ids[i] in run.ans)))}
function submitAsk(){if(tick())return;const left=run.ids.length-done(run);ask('Nộp bài?',left?'Còn '+left+' câu trống. Mỗi câu bỏ trống được tính 0 điểm.':'Bạn đã trả lời tất cả các câu. Nộp bài để xem điểm và lời giải.','Nộp bài',()=>finish(false))}
function finish(timeout){
 if(!run)return;let r=run;for(const id of r.ids)if(id in r.ans)db.seen[id]=r.ans[id]===find(id).a;
 r.timeout=timeout;r.elapsed=Math.round(((timeout?r.until:Date.now())-r.now)/1000);db.last=r;db.history.unshift({name:r.name,date:new Date().toLocaleString('vi-VN'),good:r.ids.length-wrong(r).length,n:r.ids.length});db.history=db.history.slice(0,5);run=null;save();results()
}
function results(){
 view='result';let r=db.last,n=r.ids.length,bad=wrong(r),right=n-bad.length,skip=n-done(r);
 el('actions').innerHTML='<button class="small" onclick="goHome()">Trang chủ</button>';
 root.innerHTML=`<section class="hero"><img class="banner" src="assets/quiz.webp" width="1100" height="619" alt=""><div class="sub">${r.timeout?'Hết giờ · Đã tự nộp':'Kết quả'} · ${r.name}</div><div class="score"><b>${(right*10/n).toLocaleString('vi-VN',{maximumFractionDigits:2})}</b> <small>/ 10 điểm</small></div><p>${right} đúng · ${bad.length-skip} sai · ${skip} bỏ trống · ${mm(Math.max(0,r.elapsed))}</p></section>
 <div class="cols"><section class="panel"><h2>Kết quả theo chủ đề</h2>${topics.map((name,t)=>{const ids=r.ids.filter(id=>find(id).t===t),ok=ids.filter(id=>!bad.includes(id)).length;return ids.length?`<div style="margin-top:19px"><div class="row"><b>${name}</b><span>${ok} / ${ids.length}</span></div>${bar(ok,ids.length)}</div>`:''}).join('')}</section>
 <section class="panel"><h2>Xem lại bài làm</h2><p class="sub">${bad.length?'Có '+bad.length+' câu sai hoặc chưa trả lời. Xem giải thích từng phương án và mục Dễ nhầm trước khi làm lại.':'Bạn đã trả lời đúng tất cả các câu trong lượt này.'}</p>
 <button class="primary full" onclick="reviewAt(0,false)">Xem đáp án và giải thích</button>
 ${bad.length?'<button class="full" onclick="reviewAt(0,true)">Xem câu sai và bỏ trống</button><button class="full" onclick="retry(true)">Luyện lại '+bad.length+' câu cần ôn</button>':''}
 <button class="full" onclick="retry(false)">Làm lại cả bài</button><button class="full" onclick="goHome()">Chọn bộ câu hỏi khác</button></section></div>`;
 el('foot').textContent='Mỗi câu có cùng trọng số. Điểm = 10 × số câu đúng / tổng số câu.';scrollTo(0,0)
}
function reviewAt(i,b){view='review';only=b;jump(sequence(db.last)[i])}
function retry(b){const r=db.last,go=()=>{if(r.until)mins=Math.round((r.until-r.now)/60000);begin((b?wrong(r):r.ids).map(find),b?'learn':r.m,b?'Luyện lại câu sai':r.name,true)};if(run)ask('Thay bài đang làm?','Bắt đầu lượt mới sẽ thay bài bạn đang làm dở.','Bắt đầu',go);else go()}
document.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||el('modal').open||!['do','review'].includes(view))return;let k=e.key.toUpperCase();if(abc.includes(k)&&k.length===1)answer(abc.indexOf(k));else if(k==='ARROWRIGHT')move(1);else if(k==='ARROWLEFT')move(-1);else if(k==='S')mark()});
setInterval(tick,400);document.addEventListener('visibilitychange',tick);if(!tick()){if(P.has('topic'))tp=P.get('topic');if(groups[P.get('src')])category(P.get('src'));else home()}

const mark_view=()=>document.body.classList.toggle('doing',view==='do'||view==='review');
new MutationObserver(mark_view).observe(root,{childList:true});mark_view();
