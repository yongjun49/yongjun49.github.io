// 글 화면: 읽은 만큼 차는 막대(h2마다 구간, .key는 점), 끝에서 다음 글 안내
const $ = s => document.querySelector(s);
const id = +new URLSearchParams(location.search).get('id');
const post = POSTS.find(p => p.id === id) || POSTS[0];
const nextPost = POSTS[(POSTS.indexOf(post) + 1) % POSTS.length];  // 목록이 최신순이라 다음 = 이전에 쓴 글
const art = () => `<div class="art" style="background:linear-gradient(135deg,#2b2b2b,#141414)"><div class="lines"></div></div>`;

document.title = `${post.title} - 4LUV`;
$('#cover').innerHTML = `${art()}<div class="info"><div class="ep-no">${post.cat}</div><h1>${post.title}</h1><h2>${post.sub}</h2>
  <div class="bb-meta"><span>${post.date}</span><span>${post.min}분 분량</span></div>
  <div class="chips">${post.tags.map(t => `<span>${t}</span>`).join('')}</div></div>`;
$('#nextTitle').textContent = nextPost.title; $('#nextSub').textContent = nextPost.sub;
$('#nextGo').href = `post.html?id=${nextPost.id}`;

const article = $('#post');
let heads = [], keys = [];  // 본문을 불러온 뒤 채움
let start, end, chapters, closed = false;
const progress = () => Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
const posOf = el => Math.min(1, Math.max(0, (el.offsetTop - innerHeight * .35 - start) / (end - start)));
const chapterAt = p => chapters.findLast(c => c.at <= p + 1e-6) || chapters[0];

function measure() {
  start = article.offsetTop - innerHeight * .35; end = article.offsetTop + article.offsetHeight - innerHeight;
  chapters = [{ title: post.title, at: 0 }, ...heads.map(h => ({ title: h.textContent, at: posOf(h) }))];
  chapters.forEach((c, i) => c.to = chapters[i + 1]?.at ?? 1);
  $('#segs').innerHTML = chapters.map(c => `<div class="seg" style="flex:${Math.max(c.to - c.at, .001)}"><div class="play"></div></div>`).join('');
  $('#marks').innerHTML = keys.map((k, i) => `<i data-k="${i}" style="left:${posOf(k) * 100}%"></i>`).join('');
  update();
}
function update() {
  if (!chapters) return;
  const p = progress();
  document.querySelectorAll('.seg .play').forEach((el, i) => { const c = chapters[i]; el.style.width = `${Math.min(1, Math.max(0, (p - c.at) / (c.to - c.at))) * 100}%`; });
  const prog = JSON.parse(localStorage.getItem('prog') || '{}'); prog[post.id] = Math.max(prog[post.id] || 0, Math.round(p * 100)); localStorage.setItem('prog', JSON.stringify(prog));
  $('#next').classList.toggle('show', p > .985 && !closed);
}
addEventListener('scroll', update, { passive: true });
addEventListener('resize', measure);
fetch(`posts/${post.id}.html`, { cache: "no-cache" }).then(r => r.text()).then(h => {
  article.innerHTML = h;
  // 챕터: 제목 태그와 'AC code' 문단
  heads = [...article.querySelectorAll('h2, h3, p')].filter(e => e.tagName !== 'P' || e.textContent.trim() === 'AC code');
  keys = [...article.querySelectorAll('.key')];
  heads.forEach(h => seenIO.observe(h)); measure();
});
addEventListener('load', () => measure());

// 댓글: utterances가 yongjun49/comment 저장소에 글마다 이슈(post-{id})를 만들어 저장한다
const ut = document.createElement('script');
Object.entries({ src: 'https://utteranc.es/client.js', repo: 'yongjun49/comment', 'issue-term': `post-${post.id}`, theme: 'github-dark', crossorigin: 'anonymous', async: '' })
  .forEach(([k, v]) => ut.setAttribute(k, v));
$('#comments').append(ut);
// 위젯에는 삭제 버튼이 없어서, 이 글의 댓글 이슈로 보내 거기서 "..." 메뉴로 지우게 한다
$('#cmEdit').href = `https://github.com/yongjun49/comment/issues?q=${encodeURIComponent(`"post-${post.id}" in:title`)}`;
fetch(`https://api.github.com/search/issues?q=${encodeURIComponent(`repo:yongjun49/comment "post-${post.id}" in:title`)}`)
  .then(r => r.json()).then(j => { const it = j.items?.find(i => i.title === `post-${post.id}`); if (it) $('#cmEdit').href = it.html_url; }).catch(() => {});

const seenIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('seen')));
const bar = $('#bar');
bar.addEventListener('mousemove', e => {
  const r = bar.getBoundingClientRect(), p = (e.clientX - r.left) / r.width, mk = e.target.closest('.marks i');
  $('#tip').style.left = `${Math.min(r.width - 120, Math.max(120, e.clientX - r.left))}px`;
  $('#tip').textContent = mk ? keys[mk.dataset.k].dataset.key : chapterAt(p).title;
});
bar.addEventListener('click', e => {
  const mk = e.target.closest('.marks i');
  if (mk) return keys[mk.dataset.k].scrollIntoView({ behavior: 'smooth', block: 'center' });
  const r = bar.getBoundingClientRect(); scrollTo({ top: start + (e.clientX - r.left) / r.width * (end - start), behavior: 'smooth' });
});
$('#nextX').onclick = () => { closed = true; update(); };

