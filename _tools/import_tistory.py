# 티스토리(4luv1015) 글을 posts/{번호}.html(본문)과 assets/js/data.js(목록)로 옮긴다. 다시 돌리면 덮어쓴다.
import re, os, html, json, urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {'User-Agent': 'Mozilla/5.0'}
# 글마다 다룬 알고리즘 (카드 부제와 검색에 쓰임)
TAGS = {2: '일반화 프로그래밍, 세그먼트 트리', 3: '세그먼트 트리', 4: '세그먼트 트리', 5: '세그먼트 트리', 6: '매내처, 팰린드롬', 7: '매내처, 머지 소트 트리, 팰린드롬',
        8: '세그먼트 트리', 9: '아호 코라식, 구현', 10: 'MST', 11: '비트마스킹, DP', 12: '스위핑, 누적합, 투포인터', 13: 'DP, 팰린드롬', 14: '매개 변수 탐색, 그리디',
        15: 'DP', 16: '머지 소트 트리, 수학', 17: '유니온 파인드', 18: 'DP, 팰린드롬', 19: '매내처, 팰린드롬, 스위핑', 20: 'MST, 기하', 21: '그리디, 우선순위 큐', 22: '이분 탐색'}


class Grab(HTMLParser):  # 본문 div를 깊이를 세며 잘라낸다
    def __init__(s): super().__init__(convert_charrefs=False); s.depth = 0; s.out = []; s.on = False
    def handle_starttag(s, t, a):
        if not s.on and t == 'div' and 'tt_article_useless_p_margin' in (dict(a).get('class') or ''): s.on = True; s.depth = 0; return
        if s.on:
            if t == 'div': s.depth += 1
            s.out.append(s.get_starttag_text())
    def handle_startendtag(s, t, a):
        if s.on: s.out.append(s.get_starttag_text())
    def handle_endtag(s, t):
        if not s.on: return
        if t == 'div':
            if s.depth == 0: s.on = False; return
            s.depth -= 1
        s.out.append(f'</{t}>')
    def handle_data(s, d):
        if s.on: s.out.append(d)
    def handle_entityref(s, n):
        if s.on: s.out.append(f'&{n};')
    def handle_charref(s, n):
        if s.on: s.out.append(f'&#{n};')


posts = []
os.makedirs(os.path.join(ROOT, 'posts'), exist_ok=True)
for n in range(1, 60):
    try: page = urllib.request.urlopen(urllib.request.Request(f'https://4luv1015.tistory.com/{n}', headers=UA), timeout=20).read().decode('utf-8')
    except Exception: continue
    title = html.unescape(re.search(r'<meta property="og:title" content="([^"]*)"', page)[1])
    y, mo, d = map(int, re.search(r'class="date">(\d{4})\. (\d+)\. (\d+)\.', page).groups())
    g = Grab(); g.feed(page); body = ''.join(g.out)
    body = re.sub(r'<figure[^>]*data-ke-type="opengraph".*?</figure>', '', body, flags=re.S)  # 링크 미리보기 카드
    body = re.sub(r'<p[^>]*>(\s|&nbsp;|<br\s*/?>)*</p>', '', body)  # 빈 줄용 빈 문단 (간격은 CSS가 줌)
    body = re.sub(r'<p[^>]*>\s*(https?://[^<\s]+)\s*</p>', r'<p><a href="\1">\1</a></p>', body)  # 맨 위 문제 링크
    # 티스토리의 흰 배경용 글자색, 형광펜은 어두운 화면에서 안 보이므로 지운다. 표 칸 강조색만 남기고 글자를 검게.
    def restyle(m):
        tag, st = m[1], m[2]
        st = re.sub(r'(?<![-\w])color:\s*[^;"]+;?', '', st)
        if tag in ('td', 'th'): st += ' color: #111;' if 'background-color' in st else ''
        elif re.search(r'background(-color)?:\s*#f{3}(f{3})?', st, re.I): st = re.sub(r'background(-color)?:\s*[^;"]+;?', '', st)  # 흰 형광펜만 제거
        elif 'background' in st: st += ' color: #111;'  # 표 안 강조색은 남기고 글자를 검게
        return f'<{tag}{m[3]}style="{st.strip()}"'
    body = re.sub(r'<(\w+)([^>]*?)\s?style="([^"]*)"', lambda m: restyle((None, m[1], m[3], m[2] + ' ')), body)
    text = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<pre.*?</pre>', '', body, flags=re.S)))
    paras = [p for p in (html.unescape(re.sub(r'<[^>]+>', '', x)).strip() for x in re.findall(r'<p[^>]*>(.*?)</p>', body, re.S)) if p and not p.startswith('http')]
    open(os.path.join(ROOT, 'posts', f'{n}.html'), 'w', encoding='utf-8', newline='\n').write(body.strip() + '\n')
    tags = [t.strip() for t in TAGS.get(n, '').split(',') if t.strip()]
    posts.append({'id': n, 'title': title, 'sub': ', '.join(tags), 'cat': '알고리즘', 'tags': tags,
                  'date': f'{y}-{mo:02d}-{d:02d}', 'min': max(1, round(len(re.sub(r'\s', '', text)) / 500)), 'desc': ' '.join(paras)[:140], 'img': (re.search(r'<img[^>]*?src="([^"]+)"', body) or [None, ''])[1]})

posts.sort(key=lambda p: (p['date'], p['id']), reverse=True)
open(os.path.join(ROOT, 'assets', 'js', 'data.js'), 'w', encoding='utf-8', newline='\n').write(
    '// _tools/import_tistory.py 가 만든 글 목록 (본문은 posts/{id}.html)\nconst POSTS = ' + json.dumps(posts, ensure_ascii=False, indent=1) + ';\n')
print('posts', len(posts))

# 코드포스 글도 다시 합친다 (data.js를 새로 썼으므로)
exec(open(os.path.join(ROOT, '_tools', 'build_cf.py'), encoding='utf-8').read())
