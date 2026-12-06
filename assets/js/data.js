// 미리보기용 샘플 글 목록. 실제 글을 옮기면 빌드 단계에서 이 파일을 생성한다.
const POSTS = [
  { id: 1, title: '일반화 세그먼트 트리', sub: '템플릿으로 만드는 자료구조', cat: '알고리즘', tags: ['세그먼트 트리', 'C++'], date: '2024-02-04', min: 9, kw: 'SEG', c: ['#b20710', '#e50914'] },
  { id: 2, title: '일반화 세그먼트 트리', sub: '초기화와 생성자', cat: '알고리즘', tags: ['세그먼트 트리'], date: '2024-02-05', min: 7, kw: 'SEG', c: ['#7a0b0b', '#c7161f'] },
  { id: 3, title: '일반화 세그먼트 트리', sub: '업데이트와 쿼리', cat: '알고리즘', tags: ['세그먼트 트리'], date: '2024-02-06', min: 8, kw: 'SEG', c: ['#5c0a0a', '#a3121a'] },
  { id: 4, title: '매내처 알고리즘', sub: '팰린드롬을 O(N)에 찾는 법', cat: '알고리즘', tags: ['문자열', '팰린드롬'], date: '2024-02-08', min: 11, kw: 'MANACHER', c: ['#0b5563', '#14a3a3'] },
  { id: 5, title: '머지 소트 트리', sub: '구간에서 K보다 큰 수 세기', cat: '알고리즘', tags: ['세그먼트 트리', '정렬'], date: '2024-02-10', min: 10, kw: 'MST', c: ['#1d3c78', '#2f6bd8'] },
  { id: 6, title: '아호 코라식', sub: '여러 패턴을 한 번에 찾기', cat: '알고리즘', tags: ['문자열', '트라이'], date: '2024-02-11', min: 12, kw: 'AHO', c: ['#0e4d2c', '#22a06b'] },
  { id: 7, title: '비트마스킹 DP', sub: '집합을 정수 하나로', cat: '알고리즘', tags: ['DP'], date: '2024-02-12', min: 9, kw: 'BIT', c: ['#8a4b00', '#f29d0c'] },
  { id: 8, title: '매개 변수 탐색', sub: '답을 정해 두고 가능한지 묻기', cat: '알고리즘', tags: ['이분 탐색', '그리디'], date: '2024-02-13', min: 6, kw: 'BINARY', c: ['#3a3a3a', '#7d7d7d'] },
  { id: 9, title: 'CCW와 선분 교차', sub: '기하 첫걸음', cat: '알고리즘', tags: ['기하'], date: '2024-02-17', min: 8, kw: 'CCW', c: ['#0d3b66', '#1f7ac2'] },
  { id: 10, title: '대회 회고', sub: '교내 대회 2등에서 배운 것', cat: '일상', tags: ['회고'], date: '2024-02-12', min: 5, kw: 'REVIEW', c: ['#4a1d0f', '#c2410c'] },
  { id: 11, title: 'GitHub 프로필 꾸미기', sub: '레이팅 카드 자동 갱신', cat: '개발', tags: ['GitHub Actions'], date: '2026-12-06', min: 7, kw: 'README', c: ['#111', '#3b3b3b'] },
  { id: 12, title: '풀이 기록 자동 백업', sub: '백준과 코드포스를 매일 깃에', cat: '개발', tags: ['Playwright', '자동화'], date: '2026-12-06', min: 9, kw: 'SYNC', c: ['#14532d', '#16a34a'] },
];
