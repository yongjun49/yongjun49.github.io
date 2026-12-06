const $ = s => document.querySelector(s);
const ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4l15 8-15 8z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m5 12 5 5 9-10"/></svg>',
  like: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 11v9H4v-9zm0 0 4-7c1.5 0 2 1 2 2v3h6c1 0 2 1 1.7 2.3l-1.6 6.4c-.3 1-1 1.3-2 1.3H7"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="m15 5-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="m9 5 7 7-7 7"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};
const store = { get: (k, d) => JSON.parse(localStorage.getItem(k) ?? JSON.stringify(d)), set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };
const isNew = p => (Date.now() - new Date(p.date)) / 864e5 < 30;

// ---------- nav ----------
addEventListener('scroll', () => $('#nav').classList.toggle('solid', scrollY > 40));
const search = $('#search');
search.querySelector('svg').onclick = () => { search.classList.toggle('open'); search.querySelector('input').focus(); };
search.querySelector('input').oninput = e => render(e.target.value.trim());

// ---------- billboard: 퀵정렬 막대 (글에 그림이 있으면 그 그림) ----------
const hero = POSTS[0];
$('#bbTitle').textContent = hero.title;
$('#bbMeta').innerHTML = `<span>${hero.date}</span><span>${hero.min}분 분량</span>`;
$('#bbDesc').textContent = hero.desc;
$('#bbPlay').href = `post.html?id=${hero.id}`;
$('#bbInfo').onclick = () => openModal(hero);
setTimeout(() => { $('#bbTitle').classList.add('small'); $('#bbDesc').classList.add('hide'); }, 6500);

if (hero.img) $('#bg').outerHTML = `<img class="bb-img" src="${hero.img}" alt="">`;  // 글에 그림이 있으면 그걸 배경으로
else (function quick() {
  const cv = $('#bg'), g = cv.getContext('2d'), N = 32, STEP = 90;
  let W, H, bars, ops, k, last, l, r, piv, cmp, pause;
  const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio; };
  function reset() {
    const v = Array.from({ length: N }, (_, i) => i + 1).sort(() => Math.random() - .5);
    bars = v.map((v, i) => ({ v, x: i, done: false }));
    // 퀵정렬(Lomuto)을 미리 돌려 단계 목록을 만든다
    const a = [...bars]; ops = [];
    const sw = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; ops.push(['swap', i, j]); };
    (function qs(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) return ops.push(['done', lo]);
      ops.push(['range', lo, hi]);
      let i = lo;
      for (let j = lo; j < hi; j++) { ops.push(['cmp', j, hi]); if (a[j].v < a[hi].v) { if (i !== j) sw(i, j); i++; } }
      if (i !== hi) sw(i, hi);
      ops.push(['done', i]); qs(lo, i - 1); qs(i + 1, hi);
    })(0, N - 1);
    k = 0; l = 0; r = N - 1; piv = cmp = -1; pause = 0;
  }
  function apply([t, i, j]) {
    if (t === 'range') { l = i; r = j; piv = j; cmp = -1; }
    else if (t === 'cmp') { cmp = i; piv = j; }
    else if (t === 'swap') { [bars[i], bars[j]] = [bars[j], bars[i]]; if (piv === j) piv = i; else if (piv === i) piv = j; }
    else { bars[i].done = true; cmp = -1; piv = -1; }
  }
  const code = ['void quick(int l, int r) {', '  if (l >= r) return;', '  int p = a[r], i = l;', '  for (int j = l; j < r; j++)', '    if (a[j] < p) swap(a[i++], a[j]);',
    '  swap(a[i], a[r]);', '  quick(l, i - 1);', '  quick(i + 1, r);', '}'];
  size(); addEventListener('resize', size); reset(); last = performance.now();
  function frame(now) {
    const s = devicePixelRatio, t = now / 1000;
    while (now - last > STEP) {
      last += STEP;
      if (k < ops.length) apply(ops[k++]);
      else if (++pause > 30) reset();  // 다 정렬되면 잠깐 멈췄다가 다시 섞는다
    }
    g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, W, H);
    g.font = `${13 * s}px Consolas, monospace`;
    code.forEach((ln, i) => { const y = ((i * 46 * s + t * 22 * s) % H); g.fillStyle = `rgba(229,9,20,${.10 + .08 * Math.sin(t + i)})`; g.fillText(ln, W * .36 + (i % 3) * 30 * s, H - y); });
    const x0 = W * .42, bw = W * .55 / N, base = H * .92;
    bars.forEach((b, i) => {
      b.x += (i - b.x) * .3;
      const h = b.v / N * H * .78, sorted = k >= ops.length;
      g.fillStyle = sorted || b.done ? '#a3a3a3' : i === piv ? '#e50914' : i === cmp ? '#ffffff' : i >= l && i <= r ? '#4a4a4a' : '#2a2a2a';
      g.fillRect(x0 + b.x * bw + bw * .12, base - h, bw * .76, h);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// ---------- cards ----------
function art(p, big) {
  return `<div class="art" style="background:linear-gradient(135deg,#2b2b2b,#141414)"><div class="lines"></div><div class="mark">4</div>
    <div class="ttl">${p.title}${p.sub && !big ? `<small>${p.sub}</small>` : ''}</div></div>`;
}
function card(p) {
  const prog = store.get('prog', {})[p.id], mine = store.get('mine', []).includes(p.id);
  return `<a class="card" href="post.html?id=${p.id}" data-id="${p.id}">
    <div class="thumb">${art(p)}${prog ? `<div class="prog"><i style="width:${prog}%"></i></div>` : isNew(p) ? '<span class="badge-new">새 글</span>' : ''}</div>
    <div class="panel"><b class="pt">${p.title}</b>
      <div class="icons"><span>${ICON.play}</span><span data-act="mine" title="북마크">${mine ? ICON.check : ICON.plus}</span><span data-act="info">${ICON.down}</span></div>
      <div class="m"><span>${p.date}</span><span>${p.min}분</span></div>
      <div class="t">${p.tags.join('<i>•</i>')}</div>
    </div></a>`;
}
function row(id, title, list, cls = '', more = '') {
  if (!list.length) return '';
  return `<section class="row reveal ${cls}" id="${id}"><h2>${title}${more ? `<a class="more" href="index.html?cat=${more}">모두 보기 ›</a>` : ''}<span class="pager"></span></h2>
    <div class="slider"><button class="arrow l">${ICON.left}</button><div class="track">${list.join('')}</div><button class="arrow r">${ICON.right}</button></div></section>`;
}
const CAT = new URLSearchParams(location.search).get('cat');  // 메뉴에서 고른 분류. 없으면 홈
document.querySelectorAll('nav ul a').forEach(a => a.classList.toggle('on', (new URL(a.href).searchParams.get('cat') || null) === CAT));
if (CAT) { document.querySelector('.billboard').remove(); document.body.classList.add('catpage'); document.title = `${CAT} - 4LUV`; }
function render(qs = '') {
  if (CAT) {
    const mine = store.get('mine', []);
    const list = POSTS.filter(p => (CAT === '북마크' ? mine.includes(p.id) : CAT === '전체' || p.cat === CAT) && (!qs || (p.title + p.sub + p.tags.join()).toLowerCase().includes(qs.toLowerCase())));
    $('#rows').innerHTML = `<section class="cat"><h1>${CAT === '전체' ? '전체 글' : CAT}</h1><p class="cnt">글 ${list.length}개</p>` +
      (list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<p class="empty">${CAT === '북마크' ? '북마크한 글이 없습니다. 카드에 마우스를 올리고 + 를 누르면 여기에 모입니다.' : '아직 글이 없습니다.'}</p>`) + '</section>';
    return;
  }
  const f = POSTS.filter(p => !qs || (p.title + p.sub + p.tags.join()).toLowerCase().includes(qs.toLowerCase()));
  const prog = store.get('prog', {}), mine = store.get('mine', []);
  const byDate = [...f].sort((a, b) => b.date.localeCompare(a.date));
  $('#rows').innerHTML = qs ? row('r', `"${qs}" 검색 결과`, f.map(card)) : [
    row('row-cont', '이어서 읽기', f.filter(p => prog[p.id] && prog[p.id] < 98).map(card)),
    row('row-new', '최근 글', byDate.map(card), '', '전체'),
    typeof statsSection === 'function' ? statsSection() : '',
    row('row-algo', '알고리즘', f.filter(p => p.cat === '알고리즘').map(card), '', '알고리즘'),
    row('row-dev', '개발', f.filter(p => p.cat === '개발').map(card), '', '개발'),
    row('row-life', '일상', f.filter(p => p.cat === '일상').map(card), '', '일상'),
    row('row-mine', '북마크', f.filter(p => mine.includes(p.id)).map(card), '', '북마크'),
  ].join('');
  document.querySelectorAll('.slider').forEach(sl => {
    const tr = sl.querySelector('.track'), pg = sl.parentElement.querySelector('.pager');
    const pages = () => Math.max(1, Math.ceil(tr.scrollWidth / tr.clientWidth));
    const draw = () => { const k = Math.round(tr.scrollLeft / tr.clientWidth); pg.innerHTML = Array.from({ length: pages() }, (_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join(''); };
    sl.querySelector('.l').onclick = () => tr.scrollBy({ left: -tr.clientWidth * .92 });
    sl.querySelector('.r').onclick = () => tr.scrollBy({ left: tr.clientWidth * .92 });
    tr.onscroll = draw; draw();
  });
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(r => io.observe(r));
}
render();

$('#rows').addEventListener('click', e => {
  const act = e.target.closest('[data-act]'); if (!act) return;
  e.preventDefault(); const id = +act.closest('.card').dataset.id;
  if (act.dataset.act === 'info') return openModal(POSTS.find(p => p.id === id));
  const mine = store.get('mine', []); store.set('mine', mine.includes(id) ? mine.filter(x => x !== id) : [...mine, id]); render();
});

// ---------- 상세 정보 모달 ----------
function openModal(p) {
  const eps = POSTS.filter(x => p.series && x.series === p.series);
  $('#modalBox').innerHTML = `<div class="hero">${art(p, 1)}<button class="x" onclick="closeModal()">${ICON.x}</button>
      <div class="btns"><a class="btn play" href="post.html?id=${p.id}">${ICON.play}읽기</a></div></div>
    <div class="body"><div><div class="bb-meta"><span>${p.date}</span><span>${p.min}분</span></div><p><b>${p.sub}</b></p></div>
      <div class="side"><div>태그: <b>${p.tags.join(', ')}</b></div><div>분류: <b>${p.cat}</b></div></div>
      ${eps.length ? `<div class="eps"><h3>시리즈 글</h3>${eps.map(x => `<a class="ep" href="post.html?id=${x.id}"><span class="n">${x.ep}</span><div class="th">${art(x)}</div><div><h4><span>${x.sub}</span><span>${x.min}분</span></h4><p>${x.tags.join(', ')}</p></div></a>`).join('')}</div>` : ''}
    </div>`;
  $('#modal').classList.add('open'); document.body.style.overflow = 'hidden';
}
function closeModal() { $('#modal').classList.remove('open'); document.body.style.overflow = ''; }
$('#modal').onclick = e => e.target.id === 'modal' && closeModal();
addEventListener('keydown', e => e.key === 'Escape' && closeModal());


// ---------- 기록: 프로필 저장소(yongjun49/yongjun49)가 1시간마다 만드는 stats.json ----------
var STATS = null;  // var: render()가 이 줄보다 먼저 실행됨
fetch('https://raw.githubusercontent.com/yongjun49/yongjun49/main/data/stats.json').then(r => r.json()).then(d => { STATS = d; render(search.querySelector('input').value.trim()); }).catch(() => {});
const ymd = t => { const d = new Date(t * 1000); return `${String(d.getFullYear()).slice(2)}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
function statsSection() {
  if (!STATS) return '';
  const { cf, boj, days, recent } = STATS, h = cf.history;
  // 레이팅 그래프
  const W = 1000, H = 220, L = 44, B = 26, T = 18;
  const vs = h.map(e => e.r), lo = Math.floor((Math.min(...vs) - 100) / 200) * 200, hi = Math.ceil((Math.max(...vs) + 100) / 200) * 200;
  const X = t => L + (t - h[0].t) / Math.max(h.at(-1).t - h[0].t, 1) * (W - L - 10), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const pts = h.map(e => `${X(e.t).toFixed(1)},${Y(e.r).toFixed(1)}`).join(' ');
  let grid = '';
  for (let v = lo; v <= hi; v += 200) grid += `<line x1="${L}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2a2a2a"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  for (let y = new Date(h[0].t * 1000).getFullYear() + 1; y <= new Date(h.at(-1).t * 1000).getFullYear(); y++) { const x = X(new Date(y, 0, 1) / 1000); grid += `<text x="${x}" y="${H - 6}" text-anchor="middle">${y}</text>`; }
  const top = h.reduce((a, b) => b.r > a.r ? b : a);
  const graph = `<svg viewBox="0 0 ${W} ${H}" class="graph">${grid}<polyline points="${L},${H - B} ${pts} ${X(h.at(-1).t)},${H - B}" fill="url(#gf)" stroke="none"/>
    <defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e50914" stop-opacity=".35"/><stop offset="1" stop-color="#e50914" stop-opacity="0"/></linearGradient></defs>
    <polyline points="${pts}" fill="none" stroke="#e50914" stroke-width="2.5" stroke-linejoin="round"/>
    ${h.map(e => `<circle cx="${X(e.t)}" cy="${Y(e.r)}" r="3.5" fill="#141414" stroke="#fff" stroke-width="1.5"><title>${e.name}\n${e.place}등  ${e.r} (${e.d >= 0 ? '+' : ''}${e.d})</title></circle>`).join('')}
    <text x="${X(top.t)}" y="${Y(top.r) - 10}" text-anchor="middle" class="peak">${top.r}</text></svg>`;
  // 잔디 (최근 53주)
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const st = new Date(today); st.setDate(st.getDate() - today.getDay() - 52 * 7);
  let cells = '', total = 0, months = '', lastM = -1;
  for (let d = new Date(st), i = 0; d <= today; d.setDate(d.getDate() + 1), i++) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, n = days[k] || 0; total += n;
    const w = Math.floor(i / 7), lv = n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4;
    cells += `<rect x="${w * 15}" y="${d.getDay() * 15 + 16}" width="12" height="12" rx="2" class="l${lv}"><title>${k}  ${n}문제</title></rect>`;
    if (d.getDay() === 0 && d.getMonth() !== lastM) { if (w > 1) months += `<text x="${w * 15}" y="10">${d.getMonth() + 1}월</text>`; lastM = d.getMonth(); }
  }
  const heat = `<svg viewBox="0 0 ${53 * 15} ${7 * 15 + 16}" class="heat">${months}${cells}</svg>`;
  const tiers = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ruby'], tsum = tiers.reduce((a, k) => a + (boj.tiers[k] || 0), 0);
  const spark = h.slice(-20), sl = Math.min(...spark.map(e => e.r)) - 20, sh = Math.max(...spark.map(e => e.r)) + 20;
  return `<section class="stats reveal" id="row-stats"><h2>기록 <span class="upd">${STATS.updated.slice(0, 16).replace('T', ' ')} 갱신</span></h2>
    <div class="sgrid">
      <a class="panel2" href="https://codeforces.com/profile/${cf.handle}"><small>Codeforces <i>${cf.handle}</i></small><div class="big">${cf.rating}</div><div class="sub">${cf.rank}</div>
        <div class="kv"><span>최고 레이팅 <b>${cf.max}</b></span><span>푼 문제 <b>${cf.solved}</b></span><span>대회 <b>${h.length}</b></span></div>
        <svg viewBox="0 0 200 50" class="spark"><polyline points="${spark.map((e, i) => `${i * 200 / (spark.length - 1)},${46 - (e.r - sl) / (sh - sl) * 42}`).join(' ')}" fill="none" stroke="#e50914" stroke-width="2"/></svg></a>
      <a class="panel2" href="https://solved.ac/profile/${boj.handle}"><small>백준 <i>${boj.handle}</i></small><div class="big">${boj.rating.toLocaleString()}</div><div class="sub">${boj.tier}</div>
        <div class="kv"><span>푼 문제 <b>${boj.solved.toLocaleString()}</b></span></div>
        <div class="tbar">${tiers.map((k, i) => boj.tiers[k] ? `<i style="flex:${boj.tiers[k]};opacity:${.25 + i * .15}" title="${k} ${boj.tiers[k]}"></i>` : '').join('')}</div>
        <div class="tleg">${tiers.map((k, i) => `<span><i style="opacity:${.25 + i * .15}"></i>${k} ${boj.tiers[k] || 0}</span>`).join('')}</div></a>
      <div class="panel2 wide"><small>Codeforces 레이팅 변화</small>${graph}</div>
      <div class="panel2 wide"><small>최근 1년 푼 문제 <b>${total}</b></small>${heat}</div>
      <div class="panel2"><small>최근 푼 문제</small><ul class="list">${recent.slice(0, 6).map(r => `<li><a href="${r.url}"><em>${ymd(r.t)}</em><span class="site">${r.site}</span><span class="nm">${r.id} ${r.title}</span></a></li>`).join('')}</ul></div>
      <div class="panel2"><small>최근 대회</small><ul class="list">${h.slice(-6).reverse().map(e => `<li><a href="https://codeforces.com/contest/${e.id}"><em>${ymd(e.t)}</em><span class="nm">${e.name.replace('Codeforces ', '')}</span><span class="pl">${e.place}등</span><b class="${e.d >= 0 ? 'up' : 'dn'}">${e.d >= 0 ? '+' : ''}${e.d}</b></a></li>`).join('')}</ul></div>
    </div></section>`;
}
