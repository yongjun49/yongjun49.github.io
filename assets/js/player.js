// 글 화면: 읽은 만큼 차는 막대(h2마다 구간, .key는 점), 끝에서 다음 글 안내
const $ = s => document.querySelector(s);
const id = +new URLSearchParams(location.search).get('id') || 1;
const post = POSTS.find(p => p.id === id) || POSTS[0];
const series = POSTS.filter(p => post.series && p.series === post.series);
const nextPost = series.find(p => p.ep === post.ep + 1) || POSTS[(POSTS.indexOf(post) + 1) % POSTS.length];
const art = () => `<div class="art" style="background:linear-gradient(135deg,#2b2b2b,#141414)"><div class="lines"></div></div>`;

document.title = `${post.title} - 4LUV`;
$('#cover').innerHTML = `${art()}<div class="info"><div class="ep-no">${post.ep ? `${post.series} ${post.ep}편` : post.cat}</div><h1>${post.title}</h1><h2>${post.sub}</h2>
  <div class="bb-meta"><span>${post.date}</span><span>${post.min}분 분량</span></div>
  <div class="chips">${post.tags.map(t => `<span>${t}</span>`).join('')}</div></div>`;
$('#nextTitle').textContent = nextPost.title; $('#nextSub').textContent = nextPost.sub;
$('#nextGo').href = `post.html?id=${nextPost.id}`;

const article = $('#post'), heads = [...article.querySelectorAll('h2')], keys = [...article.querySelectorAll('.key')];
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
  const p = progress();
  document.querySelectorAll('.seg .play').forEach((el, i) => { const c = chapters[i]; el.style.width = `${Math.min(1, Math.max(0, (p - c.at) / (c.to - c.at))) * 100}%`; });
  const prog = JSON.parse(localStorage.getItem('prog') || '{}'); prog[post.id] = Math.max(prog[post.id] || 0, Math.round(p * 100)); localStorage.setItem('prog', JSON.stringify(prog));
  $('#next').classList.toggle('show', p > .985 && !closed);
}
addEventListener('scroll', update, { passive: true });
addEventListener('resize', measure);
addEventListener('load', measure); measure();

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

const seenIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('seen')));
heads.forEach(h => seenIO.observe(h));
