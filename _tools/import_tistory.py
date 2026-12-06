# 티스토리(4luv1015) 글을 _posts/*.html 로 옮긴다. 한 번만 쓰는 스크립트.
import re, os, html, urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {'User-Agent': 'Mozilla/5.0'}


class Grab(HTMLParser):  # 본문 div를 깊이를 세며 잘라낸다
    def __init__(s): super().__init__(convert_charrefs=False); s.depth = 0; s.out = []; s.on = False
    def handle_starttag(s, t, a):
        cls = dict(a).get('class') or ''
        if not s.on and t == 'div' and 'tt_article_useless_p_margin' in cls: s.on = True; s.depth = 0; return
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


n_ok = 0
for n in range(1, 40):
    try: page = urllib.request.urlopen(urllib.request.Request(f'https://4luv1015.tistory.com/{n}', headers=UA), timeout=20).read().decode('utf-8')
    except Exception: continue
    meta = lambda p: html.unescape((re.search(f'<meta property="{p}" content="([^"]*)"', page) or [None, ''])[1])
    title = meta('og:title')
    date = re.search(r'class="date">(\d{4})\. (\d+)\. (\d+)\. (\d+):(\d+)', page)
    cat = html.unescape(re.search(r'class="category">([^<]*)', page)[1]).split('/')[-1]
    g = Grab(); g.feed(page); body = ''.join(g.out)
    body = re.sub(r'<figure[^>]*data-ke-type="opengraph".*?</figure>', '', body, flags=re.S)  # 링크 미리보기 카드
    img = meta('og:image')
    y, mo, d, hh, mm = map(int, date.groups())
    path = os.path.join(ROOT, '_posts', f'{y}-{mo:02d}-{d:02d}-{n}.html')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    fm = (f'---\nlayout: post\ntitle: "{title.replace(chr(34), chr(39))}"\ndate: {y}-{mo:02d}-{d:02d} {hh:02d}:{mm:02d}:00 +0900\n'
          f'category: "{cat}"\nsource: https://4luv1015.tistory.com/{n}\n' + (f'image: "{img}"\n' if img else '') + '---\n')
    open(path, 'w', encoding='utf-8', newline='\n').write(fm + '{% raw %}\n' + body.strip() + '\n{% endraw %}\n')
    n_ok += 1
print('posts', n_ok)
