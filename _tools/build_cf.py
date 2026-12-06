# _tools/cf/{문제}.txt (1줄 날짜, 2줄 분류, 이후 문단) + algo-archive 풀이 코드로 코드포스 글을 만들고 data.js에 합친다.
# 티스토리 글(id < 100)은 그대로 두고 코드포스 글은 id 101부터 날짜순으로 붙인다.
import os, re, json, html, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARCH = os.path.join(os.path.dirname(ROOT), 'algo-archive', 'codeforces')
DATA = os.path.join(ROOT, 'assets', 'js', 'data.js')

src = []
for f in glob.glob(os.path.join(ROOT, '_tools', 'cf', '*.txt')):
    pid = os.path.basename(f)[:-4]
    date, tags, body = open(f, encoding='utf-8').read().split('\n', 2)
    src.append((date.strip(), pid, tags.strip(), body.strip()))
src.sort()

old = json.loads(re.search(r'const POSTS = (\[.*\]);', open(DATA, encoding='utf-8').read(), re.S)[1])
posts = [p for p in old if p['id'] < 100]
for n, (date, pid, tags, body) in enumerate(src):
    pid_num = 101 + n
    name = re.match(r'# \S+\. (.+)', open(os.path.join(ARCH, pid, 'README.md'), encoding='utf-8').readline())[1].strip()
    code = open(os.path.join(ARCH, pid, 'solution.cpp'), encoding='utf-8').read().strip()
    cid, letter = re.match(r'(\d+)(.+)', pid).groups()
    url = f'https://codeforces.com/contest/{cid}/problem/{letter}'
    paras = [p.strip() for p in body.split('\n\n') if p.strip()]
    out = [f'<p><a href="{url}" target="_blank" rel="noopener">{url}</a></p>', f'<p>{html.escape(tags.replace(", ", " + "))}</p>']
    for p in paras:
        if p == '{{code}}': out += ['<p>AC code</p>', f'<pre class="cpp"><code>{html.escape(code)}</code></pre>']
        else: out.append(f'<p>{html.escape(p)}</p>')
    open(os.path.join(ROOT, 'posts', f'{pid_num}.html'), 'w', encoding='utf-8', newline='\n').write('\n\n'.join(out) + '\n')
    text = ' '.join(p for p in paras if p != '{{code}}')
    tl = [t.strip() for t in tags.split(',')]
    posts.append({'id': pid_num, 'title': f'Codeforces(코드포스) {pid} {name}', 'sub': ', '.join(tl), 'cat': '알고리즘', 'tags': tl,
                  'date': date, 'min': max(1, round(len(re.sub(r'\s', '', text)) / 500)), 'desc': text[:140], 'img': ''})

# 직접 출제한 문제: _tools/authored/*.txt (1줄 날짜, 2줄 제목, 3줄 문제 링크(없으면 -), 4줄 분류, 이후 문단, 코드는 ```로 감싼다). id 201부터.
au = []
for f in glob.glob(os.path.join(ROOT, '_tools', 'authored', '*.txt')):
    date, title, link, tags, body = open(f, encoding='utf-8').read().split('\n', 4)
    au.append((date.strip(), os.path.basename(f), title.strip(), link.strip(), tags.strip(), body.strip()))
au.sort()
for n, (date, _, title, link, tags, body) in enumerate(au):
    pid_num = 201 + n
    out = [f'<p><a href="{link}" target="_blank" rel="noopener">{link}</a></p>'] if link != '-' else []
    out.append(f'<p>{html.escape(tags.replace(", ", " + "))}</p>')
    text = []
    for i, part in enumerate(re.split(r'```\w*\n(.*?)```', body, flags=re.S)):
        if i % 2: out += ['<p>AC code</p>', f'<pre class="cpp"><code>{html.escape(part.strip())}</code></pre>']; continue
        for p in (x.strip() for x in part.split('\n\n')):
            if p: out.append(f'<p>{html.escape(p)}</p>'); text.append(p)
    open(os.path.join(ROOT, 'posts', f'{pid_num}.html'), 'w', encoding='utf-8', newline='\n').write('\n\n'.join(out) + '\n')
    text = ' '.join(text); tl = [t.strip() for t in tags.split(',')]
    posts.append({'id': pid_num, 'title': title, 'sub': ', '.join(tl), 'cat': '알고리즘', 'tags': ['출제'] + tl,
                  'date': date, 'min': max(1, round(len(re.sub(r'\s', '', text)) / 500)), 'desc': text[:140], 'img': ''})

posts.sort(key=lambda p: (p['date'], p['id']), reverse=True)
open(DATA, 'w', encoding='utf-8', newline='\n').write(
    '// _tools/import_tistory.py, _tools/build_cf.py 가 만든 글 목록 (본문은 posts/{id}.html)\nconst POSTS = ' + json.dumps(posts, ensure_ascii=False, indent=1) + ';\n')
print('cf posts', len(src), 'total', len(posts))
