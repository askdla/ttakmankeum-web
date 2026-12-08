// ===== 딱만큼 데모 (데이터는 브라우저 메모리에만 저장) =====
const TODAY = new Date(2026, 11, 3); // 시안 기준 날짜 (D-day 계산용)
const $ = s => document.querySelector(s);
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const ic = (n, w) => `<img src="assets/${n}.png" style="width:${w}px" alt="">`;
const W = { rice: 48, egg: 23, milk: 27, carrot: 23, onion: 18, tomato: 22, confetti: 26 };
const icon = (n, k = 1) => ic(n, Math.round((W[n] || 26) * k));
const dday = d => Math.round((new Date(d) - TODAY) / 864e5);
const fmtD = d => { const x = new Date(d); return `${x.getFullYear()}.${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getDate()).padStart(2, '0')}`; };
const ICONS = { 우유: 'milk', 계란: 'egg', 당근: 'carrot', 양파: 'onion', 토마토: 'tomato', 방울토마토: 'tomato', 쌀: 'rice', 백미: 'rice' };

const S = {
  loc: '서울시 마포구', alarmOn: true, saved: 23400,
  split: 5, // 구매 화면 인원
  party: { name: '백미 20kg 쪼개기', title: '백미 20kg', seller: '공식 판매처', total: 39800, kg: 20, u: 'kg', img: null, n: 5, joined: 3, me: false },
  parties: [
    { id: 'egg', name: '계란 60구', ic: 'egg', h: 5, dist: 450, now: 2, max: 4, me: false },
    { id: 'onion', name: '양파 15kg', ic: 'onion', h: 1, dist: 320, now: 3, max: 4, me: false },
    { id: 'tomato', name: '방울토마토 3kg', ic: 'tomato', h: 8, dist: 600, now: 1, max: 3, me: false }],
  pSort: 'all', pQuery: '',
  vendors: [
    { n: '초록농장', g: 5000, p: 12900, ship: 0 }, { n: '햇살청과', g: 3000, p: 8400, ship: 3000 },
    { n: '마포로컬푸드', g: 1000, p: 3200, ship: 2500 }, { n: '새벽마켓', g: 500, p: 1900, ship: 0 }],
  vSort: 'unit', vSel: '초록농장',
  sub: { opt: 1, qty: 1, cyc: 1, count: 1 },
  pay: 0,
  fridge: [
    { name: '우유', amt: 1, unit: 'L', exp: '2026-12-05', ic: 'milk' },
    { name: '토마토', amt: 0.8, unit: 'kg', exp: '2026-12-07', ic: 'tomato' },
    { name: '당근', amt: 1, unit: 'kg', exp: '2026-12-08', ic: 'carrot' },
    { name: '양파', amt: 2, unit: 'kg', exp: '2026-12-17', ic: 'onion' }],
  reg: { name: '우유', amt: 1, unit: 'L', exp: '2026-12-05', ic: 'milk', noti: true },
  share: { total: 1, apps: [{ who: '이웃 김*진', amt: 0.5, t: '13:42', av: 'av2' }], req: 0.5 },
  orders: [
    { n: '백미 20kg 쪼개기', ic: 'rice', k: 1.15, type: '공동구매', d: '12.03', p: 7960, st: '준비중' },
    { n: '계란 30구', ic: 'egg', k: 1.6, type: '정기구독', d: '12.01', p: 8900, st: '배송중' },
    { n: '양파 15kg', ic: 'onion', k: 1.6, type: '공동구매', d: '11.28', p: 5980, st: '배송완료' }],
  aFilter: '전체',
  alarms: [
    { ic: 'milk', t: '우유 소비기한이 2일 남았어요', s: '나눔 파티를 열어볼까요? · 방금', tag: '소비기한', go: 'share', unread: true },
    { ic: 'confetti', t: '백미 20kg 파티가 성사됐어요', s: '5명 모집 완료 · 결제 진행 · 1시간 전', tag: '공동구매', go: 'pdetail', unread: true },
    { ic: 'egg', t: '계란 30구 배송이 시작됐어요', s: '배송중 · 3시간 전', tag: '배송', go: 'my' },
    { ic: 'milk', t: '우유 나눔에 신청이 들어왔어요', s: '이웃 김*진 · 0.5L · 어제', tag: '나눔', go: 'share' },
    { ic: 'tomato', t: '방울토마토 파티가 취소됐어요', s: '마감까지 인원 미달 · 어제', tag: '공동구매', go: 'party' },
    { ic: 'tomato', t: '토마토 소비기한이 4일 남았어요', s: '2일 전', tag: '소비기한', go: 'fridge' }]
};
const TAGC = { 소비기한: 't-red', 공동구매: 't-grn', 배송: 't-blu', 나눔: 't-gld', 준비중: 't-gld', 배송중: 't-blu', 배송완료: 't-grn' };
const SUBOPT = [{ l: '10구', p: 3300 }, { l: '30구', p: 8900 }, { l: '60구', p: 16900 }];
const CYC = [{ l: '매주', d: 7 }, { l: '2주마다', d: 14 }, { l: '4주마다', d: 28 }];

// ===== 공통 UI =====
let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1700); }
const go = r => { location.hash = '#/' + r; };
const LOCS = ['서울시 마포구', '서울시 서대문구', '서울시 용산구', '서울시 은평구'];
const locHTML = () => `<label class="loc">${ic('pin', 11)}${S.loc} ▾<select data-on="loc">${LOCS.map(l => `<option ${l === S.loc ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
const bellHTML = () => `<button class="bell" data-go="alarm">${ic('bell', 25)}${S.alarms.some(a => a.unread) ? '<i></i>' : ''}</button>`;
const header = r => r === 'party'
  ? `<img class="logo" src="assets/logo.png" data-go="buy" alt="딱만큼"><div class="srch">${'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1d1f1c" stroke-width="2.6"><circle cx="10.5" cy="10.5" r="7"/><path d="m20 20-4.5-4.5"/></svg>'}<input id="pq" value="${S.pQuery}" data-on="pq"></div>`
  : `<img class="logo" src="assets/logo.png" data-go="buy" alt="딱만큼"><div class="r">${locHTML()}${bellHTML()}</div>`;
const title = (t, side = '') => `<div class="pt"><div class="l"><img class="back" src="assets/back.png" data-act="back" alt="뒤로">${t}</div>${side}</div>`;
const TABS = [['buy', '구매'], ['party', '파티'], ['price', '가격비교'], ['fridge', '냉장고'], ['my', '마이']];
const TABOF = { sub: 'buy', order: 'buy', pdetail: 'party', reg: 'fridge', share: 'fridge', alarm: 'my' };
const tabbar = r => { const a = TABOF[r] || r; return TABS.map(([k, l]) => `<button class="${a === k ? 'on' : ''}" data-go="${k}"><img src="assets/${a === k ? 'ta_' : 't_'}${k}.png" alt="">${l}</button>`).join(''); };
const pie = (n, on) => {
  const r = 30, c = 34; let p = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
    p += `<path d="M${c} ${c}L${x0} ${y0}A${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${x1} ${y1}Z" fill="${i === 0 ? '#2b2d2a' : (on ? '#f6f1df' : '#ece9e1')}" stroke="#fff" stroke-width="1.2"/>`;
  }
  return `<svg width="68" height="68" viewBox="0 0 68 68">${p}${on ? `<circle cx="34" cy="34" r="32.5" fill="none" stroke="#1d1f1c" stroke-width="2.2"/>` : ''}</svg>`;
};
const amt = v => +(+v).toFixed(2) + S.party.u;
const pic = k => S.party.img ? `<img class="pimg" src="${S.party.img}" style="width:${Math.round(48 * k)}px;height:${Math.round(40 * k)}px;flex:none" referrerpolicy="no-referrer" alt="">` : icon('rice', k);
const pCls = d => d <= 4 ? ['#e07a6e', 't-red'] : d <= 7 ? ['#e8c55a', 't-gld'] : ['#82c69c', 't-grn'];

// ===== 화면 =====
const V = {
  buy() {
    const per = S.party.total / S.split, kg = S.party.kg / S.split;
    return `<div class="linkbox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b675f" stroke-width="2.4"><circle cx="10.5" cy="10.5" r="7"/><path d="m20 20-4.5-4.5"/></svg><input id="link" placeholder="구매할 상품 링크 넣기"><button data-act="paste">붙여넣기</button></div>
    <div class="wrap">
      <div class="card cardp" data-go="price">${pic(1.05)}<div style="flex:1;min-width:0"><b style="font-size:16px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${S.party.title}</b><div class="g" style="font-size:12.5px;margin-top:3px">${S.party.seller} · ${amt(S.party.kg)}</div></div><div style="text-align:right"><div class="g" style="font-size:12px">전체 가격</div><b style="font-size:18px">${won(S.party.total)}</b></div></div>
      <div class="card"><div class="row"><b style="font-size:15px">몇 명이서 나눌까요?</b><span class="g" style="font-size:12px">인원을 고르면 자동 계산돼요</span></div>
        <div class="pies">${[2, 4, 5].map(n => `<div class="pie" data-act="split" data-v="${n}">${pie(n, S.split === n)}<b>${n}명</b><span>1인 ${amt(S.party.kg / n)}</span></div>`).join('')}</div>
        <div class="yel" style="padding:14px"><div class="row g" style="font-size:12px"><span>내 결제금액</span><span>${S.split}명이 모이면 결제</span></div><div class="row" style="margin-top:4px"><b style="font-size:23px">${won(per)}</b><b style="font-size:15px">1인 ${amt(kg)}</b></div></div></div>
      <div style="display:flex;gap:8px"><button class="btn-y" style="width:30%;font-size:15px" data-act="tmp">임시 저장</button><button class="btn" style="flex:1;font-size:15px" data-act="openParty">파티 열기</button></div>
      <div class="sec">요즘 많이 여는 상품</div>
      <div class="pop"><div data-go="price">${icon('carrot', 1.3)}당근 5kg</div><div data-go="sub">${icon('egg', 1.6)}계란 60구</div><div data-go="party">${icon('milk', 1.2)}우유 24팩</div></div>
      <div class="sec row">우리 동네 마감 임박 파티<small class="g" style="font-size:12.5px;font-weight:400;cursor:pointer" data-go="party">전체 ›</small></div>
      <div class="hz">${[...S.parties].sort((a, b) => a.h - b.h).map(p => { const v = Math.round(p.now / p.max * 100); return `<div class="card" data-go="party"><div class="row">${icon(p.ic, 1.1)}<span class="tag t-red">${p.h}시간</span></div><b style="display:block;font-size:14.5px;margin:10px 0 8px">${p.name}</b><div class="row" style="gap:6px"><div class="bar" style="flex:1"><i style="width:${v}%"></i></div><b style="font-size:12px">${v}%</b></div><div class="g" style="font-size:12px;margin-top:6px">${p.now}/${p.max}명 · ${p.dist}m</div></div>`; }).join('')}</div>
      <div class="sec">오늘의 최저 단가</div>
      <div class="card" style="padding:4px 16px">
        <div class="li" data-go="price"><div class="ic">${icon('carrot', .95)}</div><div class="tx"><div class="t1">당근 5kg<span class="tag t-grn">최저 단가</span></div><div class="t2">초록농장 · 배송비 0원</div></div><div style="text-align:right"><b style="font-size:15px">12,900원</b><div class="t2">100g당 258원</div></div></div>
        <div class="li" data-go="sub"><div class="ic">${icon('egg', 1.1)}</div><div class="tx"><div class="t1">계란 30구</div><div class="t2">초록농장 · 배송비 0원</div></div><div style="text-align:right"><b style="font-size:15px">8,900원</b><div class="t2">1구당 297원</div></div></div>
        <div class="li" data-go="party"><div class="ic">${icon('onion', 1.1)}</div><div class="tx"><div class="t1">양파 15kg</div><div class="t2">마포로컬푸드 · 배송비 0원</div></div><div style="text-align:right"><b style="font-size:15px">23,900원</b><div class="t2">100g당 159원</div></div></div></div>
      <div class="yel" style="display:flex;align-items:center;gap:12px;padding:14px">${icon('egg', .9)}<div style="flex:1"><b style="font-size:15px">정기구독하면 배송비 0원</b><div class="g" style="font-size:12.5px">계란 · 우유를 원하는 주기로 받아요</div></div><button class="btn-s" data-go="sub">구독하기</button></div>
      <div class="card row" style="padding:14px 16px;cursor:pointer" data-go="my"><div><b style="font-size:15px">이번 달 아낀 식비</b><div class="g" style="font-size:12.5px">공동구매 · 나눔으로 절약했어요</div></div><b style="font-size:18px">${won(S.saved)}</b></div>
      <div class="g" style="font-size:11.5px;text-align:center;line-height:1.6;padding:8px 0 4px">딱만큼 · 식재료 공동구매 및 구독 플랫폼<br>이용약관 · 개인정보처리방침 · 고객센터</div>
    </div>`;
  },
  party() {
    let L = S.parties.filter(p => p.name.includes(S.pQuery));
    if (S.pSort === 'near') L = [...L].sort((a, b) => a.dist - b.dist);
    if (S.pSort === 'soon') L = [...L].sort((a, b) => a.h - b.h);
    const P = S.party, pc = Math.round(P.joined / P.n * 100);
    const avs = Array.from({ length: P.n }, (_, i) => ic(i < P.joined ? ['av1', 'av2', 'av3', 'av2', 'av1'][i] : 'av0', 38)).join('');
    return `<div class="locrow">${locHTML()}</div><div class="wrap" style="padding-top:8px">
      <div class="chips">${[['all', '전체'], ['near', '가까운 순'], ['soon', '마감 임박']].map(([k, l]) => `<button class="chip ${S.pSort === k ? 'on' : ''}" data-act="pSort" data-v="${k}" style="height:31px;font-size:13px">${l}</button>`).join('')}</div>
      <div class="card" data-go="pdetail" style="cursor:pointer;box-shadow:0 6px 0 -2px #ebe6da"><div class="row"><div><b style="font-size:17px">${P.name}</b><div class="g" style="font-size:12.5px;margin-top:3px">참여자 현황 · 280m</div></div>${pic(.85)}</div>
        <div class="avs" style="margin:12px 0">${avs}<span style="width:38px;height:38px;border-radius:50%;border:1.5px dashed #ccc6b8;display:flex;align-items:center;justify-content:center;color:#bdb7aa;font-size:20px">+</span></div>
        <div class="row" style="gap:12px"><div style="flex:1"><div class="row" style="font-size:13px;font-weight:700;margin-bottom:6px"><span>참여율</span><span style="font-size:15px">${pc}%</span></div><div class="bar"><i style="width:${pc}%;background:#202320"></i></div></div><button class="btn-s" style="height:40px;font-size:15px;padding:0 16px">같이 사기</button></div></div>
      <div class="sec">이웃들이 모으는 중</div>
      ${L.map(p => { const v = Math.round(p.now / p.max * 100); return `<div class="card" style="display:flex;align-items:center;gap:12px;padding:14px 12px">${icon(p.ic, 1.2)}<div style="flex:1"><div style="display:flex;gap:6px;align-items:center"><b style="font-size:15px">${p.name}</b><span class="tag t-red">${p.h}시간</span></div><div class="row" style="gap:8px;margin-top:8px"><div class="bar" style="flex:1"><i style="width:${v}%"></i></div><b style="font-size:12.5px">${v}%</b></div></div><button class="btn-s ${p.me ? 'done' : ''}" data-act="join" data-v="${p.id}">${p.me ? '참여중' : '참여'}</button></div>`; }).join('') || '<div class="g" style="text-align:center;padding:20px">검색 결과가 없어요</div>'}
      <div class="yel" style="display:flex;align-items:center;gap:10px;padding:12px 14px">${icon('confetti', 1)}<b style="flex:1;font-size:14.5px">4명이 모이면 1인 9,950원</b><button class="btn-s" data-act="openParty" data-v="4">파티 열기</button></div></div>`;
  },
  price() {
    let L = S.vendors.map(v => ({ ...v, u: v.p / v.g * 100 }));
    const minU = Math.min(...L.map(v => v.u));
    if (S.vSort === 'unit') L.sort((a, b) => a.u - b.u);
    if (S.vSort === 'total') L.sort((a, b) => (a.p + a.ship) - (b.p + b.ship));
    if (S.vSort === 'free') L = L.filter(v => !v.ship).sort((a, b) => a.u - b.u);
    const sel = S.vendors.find(v => v.n === S.vSel), kgs = sel.g >= 1000 ? sel.g / 1000 + 'kg' : sel.g + 'g';
    return title('가격비교') + `<div class="wrap">
      <div class="card row" style="padding:20px 16px">${icon('carrot', 1.3)}<div style="flex:1;margin-left:14px"><b style="font-size:21px;font-weight:900">당근</b><div class="g" style="font-size:13px">분류 · 채소</div></div><button class="btn-s" style="height:36px;font-size:14.5px;padding:0 14px;border-radius:13px" data-go="sub">구독하기</button></div>
      <div class="chips">${[['unit', '단가 낮은 순'], ['total', '총액 순'], ['free', '배송비 무료']].map(([k, l]) => `<button class="chip ${S.vSort === k ? 'on' : ''}" data-act="vSort" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="card"><div class="ct">업체별 가격 · 용량별 단가</div>
        ${L.map(v => `<div class="li" data-act="vSel" data-v="${v.n}" style="${v.n === S.vSel ? 'background:linear-gradient(90deg,#fbf6e4,#fff);margin:0 -16px;padding:13px 16px' : ''}"><div class="ic">${icon('carrot', .95)}</div><div class="tx"><div class="t1">${v.n}${v.u === minU ? '<span class="tag t-grn">최저 단가</span>' : ''}</div><div class="t2">${v.g >= 1000 ? v.g / 1000 + 'kg' : v.g + 'g'} · 배송비 ${won(v.ship)}</div></div><div style="text-align:right"><b style="font-size:16px">${won(v.p)}</b><div class="t2 g" style="font-size:12.5px">100g당 ${won(v.u)}</div></div></div>`).join('')}</div>
      <div class="yel"><div class="g" style="font-size:12.5px">단위당 가격 = 판매가 ÷ 용량 (100g · 100ml 환산)</div><div class="row" style="margin-top:8px"><b style="font-size:15.5px">${kgs} 2명이 나누면 1인</b><b style="font-size:24px">${won(sel.p / 2)}</b></div></div>
      <div style="display:flex;gap:10px"><button class="btn-y" style="width:36%" data-act="copy">링크 복사</button><button class="btn" style="flex:1" data-act="openParty" data-v="2">이 상품으로 파티 열기</button></div></div>`;
  },
  pdetail() {
    const P = S.party, pc = Math.round(P.joined / P.n * 100);
    const avs = Array.from({ length: P.n }, (_, i) => ic(i < P.joined ? ['av1', 'av2', 'av3', 'av2', 'av1'][i] : 'av0', 38)).join('');
    return title('파티 상세', `<span class="tag ${P.joined >= P.n ? 't-grn' : 't-red'}" style="font-size:13.5px;padding:3px 8px">${P.joined >= P.n ? '모집완료' : '모집중'}</span>`) + `<div class="wrap">
      <div class="card"><div class="row"><div><b style="font-size:24px;font-weight:900">${P.name}</b><div class="g" style="font-size:12.5px;margin-top:4px">${P.seller} · ${amt(P.kg)} · ${S.loc} · 280m</div></div>${pic(.9)}</div><div class="hr"></div>
        <div class="kv"><span>나눔인원</span><b>${P.n}명</b></div><div class="kv"><span>1인수량</span><b>${amt(P.kg / P.n)}</b></div><div class="kv"><span>마감일시</span><span style="display:flex;gap:6px;align-items:center"><b>12.04 14:30</b><span class="tag t-red" style="font-size:13px">5시간</span></span></div></div>
      <div class="card"><div class="row" style="margin-bottom:14px"><b style="font-size:16.5px;font-weight:900">참여자 현황</b><b style="font-size:16px">${P.joined} / ${P.n}명</b></div><div class="avs">${avs}</div>
        <div class="row" style="margin:18px 0 8px;font-size:14px"><span class="g">참여율</span><b style="font-size:16px">${pc}%</b></div><div class="bar"><i style="width:${pc}%;background:#202320"></i></div></div>
      <div class="yel"><div class="row g" style="font-size:13px"><span>내 결제금액 (1인금액)</span><span>${P.n}명이 모이면 결제</span></div><div class="row" style="margin-top:6px"><b style="font-size:27px;font-weight:900">${won(P.total / P.n)}</b><b style="font-size:16px">1인 ${amt(P.kg / P.n)}</b></div></div>
      <div class="card g" style="font-size:13px;line-height:1.7;padding:14px 16px">· 인원이 모두 차면 한 번에 결제돼요<br>· 마감까지 인원이 안 차면 자동 취소 후 알림을 보내드려요</div>
      <button class="btn" data-act="joinParty" ${P.me ? 'disabled' : ''}>${P.me ? '참여 완료' : '참여하기'}</button></div>`;
  },
  sub() {
    const o = SUBOPT[S.sub.opt], c = CYC[S.sub.cyc], f = new Date(2026, 11, 8), n = new Date(f); n.setDate(f.getDate() + c.d);
    const dd = x => `${x.getMonth() + 1}월 ${x.getDate()}일 (${'일월화수목금토'[x.getDay()]})`;
    return title('정기구독 설정') + `<div class="wrap">
      <div class="card"><div class="ct">구독 상품</div><div class="row">${icon('egg', 1.15)}<div style="flex:1;margin-left:16px"><b style="font-size:16px">계란 ${o.l}</b><div class="g" style="font-size:12.5px">초록농장 · 배송비 0원</div></div><b style="font-size:16px">${won(o.p)}</b></div></div>
      <div class="card"><div class="ct">용량 선택</div><div class="chips">${SUBOPT.map((x, i) => `<button class="chip ${S.sub.opt === i ? 'on' : ''}" style="padding:0 18px" data-act="subOpt" data-v="${i}">${x.l}</button>`).join('')}</div>
        <div class="row" style="margin-top:14px"><b style="font-size:16px">수량</b><div style="display:flex;align-items:center;gap:16px"><button class="step" data-act="subQty" data-v="-1">−</button><b style="font-size:16px;width:10px;text-align:center">${S.sub.qty}</b><button class="step" data-act="subQty" data-v="1">+</button></div></div></div>
      <div class="card"><div class="ct">배송주기</div><div class="chips">${CYC.map((x, i) => `<button class="chip ${S.sub.cyc === i ? 'on' : ''}" style="padding:0 16px" data-act="subCyc" data-v="${i}">${x.l}</button>`).join('')}</div></div>
      <div class="card"><div class="ct" style="margin-bottom:6px">배송지<span class="tag t-grn" style="font-size:12.5px">배송 가능 지역</span></div><div class="g" style="font-size:13px">${S.loc} 월드컵로 ◯◯ 101동 1001호</div></div>
      <div class="yel"><div class="kv"><span>첫 배송일</span><b>${dd(f)}</b></div><div class="kv"><span>다음 배송일</span><b>${dd(n)}</b></div><div class="hr" style="background:#efe5c0"></div><div class="row"><b style="font-size:15.5px">회차당 결제금액</b><b style="font-size:25px;font-weight:900">${won(o.p * S.sub.qty)}</b></div></div>
      <button class="btn" data-act="subStart">구독 시작하기</button></div>`;
  },
  order() {
    const P = S.party, per = P.total / P.n;
    return title('주문 · 결제') + `<div class="wrap">
      <div class="card"><div class="ct">주문 상품</div><div class="row">${pic(.8)}<div style="flex:1;margin-left:12px"><b style="font-size:15.5px">${P.name}</b><div class="g" style="font-size:12.5px">공동구매 · 1인 ${amt(P.kg / P.n)} · 수량 1</div></div><b style="font-size:16px">${won(per)}</b></div></div>
      <div class="card"><div class="ct">배송지<small data-act="toast" data-v="배송지 변경은 데모에서 지원하지 않아요">변경 ›</small></div><div style="display:flex;gap:6px;align-items:center"><b style="font-size:15.5px">김딱만</b><span class="tag t-grn">기본배송지</span></div><div class="g" style="font-size:13px;margin-top:6px;line-height:1.5">010-****-1234<br>${S.loc} 월드컵로 ◯◯ 101동 1001호</div></div>
      <div class="card"><div class="ct">결제수단</div><div class="chips">${['신용카드', '간편결제', '계좌이체'].map((x, i) => `<button class="chip ${S.pay === i ? 'on' : ''}" style="padding:0 16px" data-act="pay" data-v="${i}">${x}</button>`).join('')}</div><div class="g" style="font-size:12.5px;margin-top:10px">카드번호는 저장되지 않아요</div></div>
      <div class="yel"><div class="kv"><span>주문금액</span><b>${won(per)}</b></div><div class="kv"><span>배송비</span><b>0원</b></div><div class="hr" style="background:#efe5c0"></div><div class="row"><b style="font-size:15.5px">최종 결제금액</b><b style="font-size:27px;font-weight:900">${won(per)}</b></div></div>
      <button class="btn" data-act="doPay">${won(per)} 결제하기</button></div>`;
  },
  fridge() {
    const L = S.fridge.map(f => ({ ...f, d: dday(f.exp) })).sort((a, b) => a.d - b.d), urg = L.filter(f => f.d <= 4), top = L[0];
    return `<div class="wrap" style="padding-top:6px">
      <div class="fz"><img src="assets/fridge.png" data-go="reg" alt="냉장고 (눌러서 식재료 등록)"><div class="urg"><div style="padding:6px 2px 2px"><b style="font-size:15.5px">곧 상할 재료 ${urg.length}개</b><div class="g" style="font-size:12.5px;margin-top:2px">파티로 나눠볼까요?</div></div>
        ${urg.slice(0, 2).map(f => `<div class="card" data-go="share">${icon(f.ic, .8)}<div style="flex:1"><b style="font-size:15px">${f.name}</b><div class="g" style="font-size:12px">${f.amt}${f.unit}</div></div><span class="tag t-red">D-${f.d}</span></div>`).join('')}</div></div>
      <div class="sec">전체 재료</div>
      <div class="card" style="padding:6px 14px">${L.slice(1).map(f => { const [c, t] = pCls(f.d); return `<div class="frow">${icon(f.ic, .85)}<b>${f.name}</b><div class="bar"><i style="width:${Math.min(95, f.d * 10)}%;background:${c}"></i></div><span class="tag ${t}">D-${f.d}</span></div>`; }).join('')}</div>
      ${top ? `<div class="yel" style="display:flex;align-items:center;gap:12px;padding:14px">${icon(top.ic, .8)}<div style="flex:1"><b style="font-size:15px">${top.name} D-${top.d}</b><div class="g" style="font-size:12.5px">남기지 말고 이웃과 나눠요</div></div><button class="btn-s" data-go="share">나눔 파티</button></div>` : ''}
      <div class="card"><div class="row" style="margin-bottom:10px"><b style="font-size:15px">이번 달 아낀 식비</b><b style="font-size:17px">${won(S.saved)}</b></div><div class="bar"><i style="width:63%"></i></div></div></div>`;
  },
  reg() {
    const R = S.reg, d = dday(R.exp);
    return title('식재료 등록') + `<div class="wrap">
      <div class="card" style="height:145px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;cursor:pointer" data-act="regIc">${icon(R.ic, 1.4)}<span class="g" style="font-size:13.5px">사진 · 아이콘 선택</span></div>
      <div class="card"><div class="lab">식재료명</div><input class="inp" data-on="rname" value="${R.name}">
        <div style="display:flex;gap:10px"><div style="flex:1"><div class="lab">수량</div><input class="inp" type="number" step="0.1" data-on="ramt" value="${R.amt}"></div><div style="flex:1"><div class="lab">단위</div><label class="inp" style="position:relative">${R.unit} ▾<select data-on="runit" style="position:absolute;inset:0;opacity:0">${['L', 'ml', 'kg', 'g', '개', '구'].map(u => `<option ${u === R.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></label></div></div>
        <div class="lab">소비기한</div><label class="inp" style="position:relative;justify-content:space-between">${fmtD(R.exp)}<span class="tag t-red" style="font-size:13px">${d >= 0 ? 'D-' + d : '기한 지남'}</span><input type="date" data-on="rexp" value="${R.exp}" style="position:absolute;inset:0;opacity:0"></label></div>
      <div class="card row"><div><b style="font-size:16.5px;font-weight:900">소비기한 알림</b><div class="g" style="font-size:13px">D-3, D-1에 알려드려요</div></div><div class="tg ${R.noti ? 'on' : ''}" data-act="regNoti"></div></div>
      <div class="yel" style="display:flex;gap:12px;align-items:center;padding:22px 14px">${icon('milk', .55)}<span class="g" style="font-size:12.5px">소비기한은 직접 입력한 날짜를 기준으로 D-day와 알림이 표시돼요</span></div>
      <button class="btn" data-act="regSave">냉장고에 넣기</button></div>`;
  },
  share() {
    const H = S.share, used = H.apps.reduce((a, b) => a + b.amt, 0), left = +(H.total - used).toFixed(1), full = left <= 0;
    return title('나눔 파티', `<span class="tag ${full ? 't-grn' : 't-red'}" style="font-size:13.5px;padding:3px 8px">${full ? '모집완료' : '모집중'}</span>`) + `<div class="wrap">
      <div class="card"><div class="row"><div><b style="font-size:25px;font-weight:900">우유 1L 나눠요</b><div class="g" style="font-size:12.5px;margin-top:4px">${S.loc} · 150m · 오늘 13:20 개설</div></div>${icon('milk', 1.05)}</div><div class="hr"></div>
        <div class="kv"><span>나눔수량</span><b>${H.total}L</b></div><div class="kv"><span>소비기한</span><span style="display:flex;gap:6px;align-items:center"><b>2026.12.05</b><span class="tag t-red" style="font-size:13px">D-2</span></span></div><div class="kv"><span>남은 수량</span><b>${left}L</b></div>
        <div class="bar" style="margin-top:12px"><i style="width:${used / H.total * 100}%"></i></div></div>
      <div class="card"><div class="ct">나눔 신청자</div>
        ${H.apps.map(a => `<div class="li" style="cursor:default">${ic(a.av, 38)}<div class="tx"><div class="t1">${a.who}</div><div class="t2">신청 ${a.amt}L · ${a.t}</div></div><span class="tag t-grn" style="font-size:13px">신청</span></div>`).join('')}
        ${full ? '' : `<div class="li" style="cursor:default">${ic('av0', 38)}<div class="tx g" style="font-size:13.5px">남은 ${left}L 신청을 기다리는 중</div></div>`}</div>
      ${full ? '' : `<div class="card"><div class="g" style="font-size:13.5px;margin-bottom:10px">신청 수량</div><div class="row"><button class="step" data-act="shQty" data-v="-0.1">−</button><b style="font-size:24px">${H.req} L</b><button class="step" data-act="shQty" data-v="0.1">+</button></div></div>`}
      <div class="yel row"><div><b style="font-size:15.5px">남기지 말고 이웃과 나눠요</b><div class="g" style="font-size:12.5px">무료 나눔 · 직접 수령</div></div><button class="btn-s" style="height:40px;font-size:15px;padding:0 16px" data-act="shApply" ${full ? 'disabled style="background:#b9b5ab;height:40px;padding:0 16px"' : ''}>${full ? '마감' : '나눔 신청'}</button></div></div>`;
  },
  my() {
    return `<div class="pt"><div class="l" style="margin-left:-6px">MY</div></div><div class="wrap">
      <div class="card row" style="padding:18px 16px">${ic('av2', 36)}<div style="flex:1;margin-left:14px"><b style="font-size:18px;font-weight:900">김딱만 님</b><div class="g" style="font-size:12.5px">ttakman01 · 가입 2026.11.26</div></div><span class="g" style="font-size:13px;cursor:pointer" data-act="toast" data-v="프로필 수정은 데모에서 지원하지 않아요">수정 ›</span></div>
      <div class="yel row" style="padding:20px 14px"><b style="font-size:16px">이번 달 아낀 식비</b><b style="font-size:24px;font-weight:900">${won(S.saved)}</b></div>
      <div class="card"><div class="ct">주문 · 결제 내역<small data-act="toast" data-v="최근 주문 ${S.orders.length}건이에요">전체 ›</small></div>
        ${S.orders.map(o => `<div class="li" style="cursor:default"><div class="ic">${o.img ? `<img class="pimg" src="${o.img}" style="width:34px;height:30px" referrerpolicy="no-referrer" alt="">` : icon(o.ic, o.k * .85)}</div><div class="tx"><div class="t1">${o.n}</div><div class="t2">${o.type} · ${o.d} · ${won(o.p)}</div></div><span class="tag ${TAGC[o.st]}" style="font-size:13px;padding:3px 8px">${o.st}</span></div>`).join('')}</div>
      <div class="card" style="padding:4px 16px">
        <div class="li" data-go="sub"><div class="tx t1">정기구독 관리</div><span class="g" style="font-size:13px">이용중 ${S.sub.count}건 ›</span></div>
        <label class="li" style="position:relative"><div class="tx t1">${ic('pin', 11)} 내 동네 설정</div><span class="g" style="font-size:13px">${S.loc} ›</span><select data-on="loc" style="position:absolute;inset:0;opacity:0">${LOCS.map(l => `<option ${l === S.loc ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <div class="li" data-act="toast" data-v="등록된 배송지 2개"><div class="tx t1">배송지 관리</div><span class="g" style="font-size:13px">2개 ›</span></div>
        <div class="li" style="cursor:default"><div class="tx t1">${ic('bell', 16)} 알림 수신</div><div class="tg ${S.alarmOn ? 'on' : ''}" data-act="alarmOn"></div></div></div></div>`;
  },
  alarm() {
    const L = S.alarms.map((a, i) => ({ ...a, i })).filter(a => S.aFilter === '전체' || a.tag === S.aFilter || (S.aFilter === '공동구매' && a.tag === '나눔'));
    return title('알림', `<span class="side" data-act="readAll">모두 읽음</span>`) + `<div class="wrap">
      <div class="chips">${['전체', '소비기한', '공동구매', '배송'].map(x => `<button class="chip ${S.aFilter === x ? 'on' : ''}" style="padding:0 16px" data-act="aFilter" data-v="${x}">${x}</button>`).join('')}</div>
      <div class="card" style="padding:4px 16px">${L.map(a => `<div class="li" data-act="aGo" data-v="${a.i}"><div class="ic">${icon(a.ic, a.ic === 'confetti' ? 1 : .85)}</div><div class="tx"><div class="t1">${a.t}<span class="tag ${TAGC[a.tag]}">${a.tag}</span></div><div class="t2">${a.s}</div></div>${a.unread ? '<span class="dot"></span>' : ''}</div>`).join('') || '<div class="g" style="padding:20px;text-align:center">알림이 없어요</div>'}</div></div>`;
  }
};

// ===== 링크로 상품 불러오기 (/api/resolve) =====
async function resolveLink(raw) {
  const m = raw.match(/https?:\/\/[^\s]+/); if (!m) return toast('올바른 링크를 넣어 주세요');
  toast('상품 정보를 불러오는 중…');
  let j;
  try { const r = await fetch('/api/resolve?url=' + encodeURIComponent(m[0])); j = await r.json(); if (!r.ok || !j.title) throw 0; }
  catch (e) { return toast('상품 정보를 불러오지 못했어요'); }
  let price = j.price;
  if (!price) { const p = prompt(`'${j.title.slice(0, 30)}'\n가격을 찾지 못했어요. 전체 가격을 입력해 주세요(원)`); price = +String(p || '').replace(/[^\d]/g, ''); if (!price) return toast('가격이 없어 불러오기를 취소했어요'); }
  // 개수(24개·30구 등)가 있으면 나눌 단위로, 없으면 무게·용량으로
  const T = j.title.replace(/,/g, ' ');
  const cnt = T.match(/(?:[x×*]\s*)?(\d+)\s*(개입|개|구|팩|입|봉|병|캔|팩)(?![a-zA-Z가-힣])/) || T.match(/[x×*]\s*(\d+)(?!\s*(?:kg|g|ml|l))/i);
  const wt = T.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)(?![a-zA-Z])/i);
  let kg = 1, u = '개';
  if (cnt) { kg = +cnt[1]; u = (cnt[2] === '구' ? '구' : cnt[2] === '팩' ? '팩' : '개'); }
  else if (wt) { kg = +wt[1]; u = wt[2].toLowerCase(); if (u === 'g' && kg >= 1000) { kg /= 1000; u = 'kg'; } if (u === 'l') u = 'L'; if (u === 'ml' && kg >= 1000) { kg /= 1000; u = 'L'; } }
  const short = j.title.length > 22 ? j.title.slice(0, 22) + '…' : j.title;
  S.party = { ...S.party, title: short, name: short + ' 쪼개기', seller: j.site || new URL(j.url || m[0]).hostname, total: price, kg, u, img: j.image || null, joined: 1, me: false };
  re(); toast('상품을 불러왔어요');
}

// ===== 라우터 =====
function render(keepScroll) {
  const r = (location.hash.slice(2) || 'buy');
  const route = V[r] ? r : 'buy';
  const hd = $('#hd'); hd.className = 'hd' + (route === 'party' ? ' hd2' : ''); hd.innerHTML = header(route);
  $('#view').innerHTML = V[route]();
  $('#tab').innerHTML = tabbar(route);
  if (!keepScroll) $('#scroll').scrollTop = 0;
}
const re = () => render(true);
window.addEventListener('hashchange', () => render());

// ===== 액션 =====
const A = {
  back() { history.length > 1 ? history.back() : go('buy'); },
  toast: v => toast(v),
  async paste() {
    let t = $('#link').value.trim(); try { const c = (await navigator.clipboard.readText()).trim(); if (/https?:\/\//.test(c)) t = c; } catch (e) { }
    if (!t) return toast('상품 링크를 복사한 뒤 눌러 주세요');
    $('#link').value = t; resolveLink(t);
  },
  split: v => { S.split = +v; re(); },
  tmp: () => toast('임시 저장했어요'),
  openParty(v) { const n = +(v || S.split); S.party = { ...S.party, n, joined: 1, me: true }; toast(`${n}명 파티를 열었어요`); go('pdetail'); },
  pSort: v => { S.pSort = v; re(); },
  join(v, e) {
    e.stopPropagation(); const p = S.parties.find(x => x.id === v);
    if (p.me) { p.me = false; p.now--; toast('참여를 취소했어요'); }
    else if (p.now >= p.max) toast('이미 모집이 끝났어요');
    else { p.me = true; p.now++; toast(p.now >= p.max ? '인원이 모두 모여 결제가 진행돼요' : `${p.name}에 참여했어요`); }
    re();
  },
  vSort: v => { S.vSort = v; re(); },
  vSel: v => { S.vSel = v; re(); },
  async copy() { const u = location.href; try { await navigator.clipboard.writeText(u); } catch (e) { } toast('링크를 복사했어요'); },
  joinParty() { go('order'); },
  pay: v => { S.pay = +v; re(); },
  doPay() {
    const P = S.party;
    if (!P.me) { P.me = true; P.joined = Math.min(P.n, P.joined + 1); }
    S.orders.unshift({ n: P.name, img: P.img, ic: 'rice', k: 1.15, type: '공동구매', d: '12.03', p: Math.round(P.total / P.n), st: '준비중' });
    S.saved += 2000; toast(`${['신용카드', '간편결제', '계좌이체'][S.pay]}로 결제했어요`); go('my');
  },
  subOpt: v => { S.sub.opt = +v; re(); },
  subQty: v => { S.sub.qty = Math.max(1, Math.min(9, S.sub.qty + +v)); re(); },
  subCyc: v => { S.sub.cyc = +v; re(); },
  subStart() { const o = SUBOPT[S.sub.opt]; S.sub.count++; S.orders.unshift({ n: '계란 ' + o.l, ic: 'egg', k: 1.6, type: '정기구독', d: '12.08', p: o.p * S.sub.qty, st: '준비중' }); toast('정기구독을 시작했어요'); go('my'); },
  regIc() { const L = ['milk', 'egg', 'carrot', 'onion', 'tomato', 'rice']; S.reg.ic = L[(L.indexOf(S.reg.ic) + 1) % L.length]; re(); },
  regNoti: () => { S.reg.noti = !S.reg.noti; re(); },
  regSave() {
    const R = S.reg; if (!R.name.trim()) return toast('식재료명을 입력해 주세요');
    S.fridge.push({ name: R.name.trim(), amt: R.amt, unit: R.unit, exp: R.exp, ic: R.ic });
    toast(`${R.name} 냉장고에 넣었어요`); go('fridge');
  },
  shQty(v) { const H = S.share, left = H.total - H.apps.reduce((a, b) => a + b.amt, 0); H.req = Math.max(.1, Math.min(+left.toFixed(1), +(H.req + +v).toFixed(1))); re(); },
  shApply() {
    const H = S.share, d = new Date(); H.apps.push({ who: '나 (김딱만)', amt: H.req, t: `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`, av: 'av1' });
    const left = +(H.total - H.apps.reduce((a, b) => a + b.amt, 0)).toFixed(1); H.req = Math.min(.5, left) || .5; toast('나눔을 신청했어요'); re();
  },
  alarmOn: () => { S.alarmOn = !S.alarmOn; toast(S.alarmOn ? '알림을 켰어요' : '알림을 껐어요'); re(); },
  aFilter: v => { S.aFilter = v; re(); },
  readAll: () => { S.alarms.forEach(a => a.unread = false); toast('모두 읽음 처리했어요'); re(); },
  aGo: v => { const a = S.alarms[+v]; a.unread = false; go(a.go); }
};
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'), a = e.target.closest('[data-act]');
  if (a && (!g || g.contains(a))) { const t = a.dataset.act; if (A[t]) A[t](a.dataset.v, e); return; }
  if (g) go(g.dataset.go);
});
document.addEventListener('input', e => {
  const k = e.target.dataset.on, v = e.target.value;
  if (k === 'pq') { S.pQuery = v.trim(); $('#view').innerHTML = V.party(); }
  if (k === 'rname') S.reg.name = v;
  if (k === 'ramt') S.reg.amt = +v;
});
document.addEventListener('keydown', e => { if (e.target.id === 'link' && e.key === 'Enter' && !e.isComposing) resolveLink(e.target.value); });
document.addEventListener('paste', e => { if (e.target.id === 'link') setTimeout(() => resolveLink(e.target.value), 0); });
document.addEventListener('change', e => {
  const k = e.target.dataset.on, v = e.target.value;
  if (k === 'loc') { S.loc = v; toast(`동네를 ${v}로 바꿨어요`); re(); }
  if (k === 'runit') { S.reg.unit = v; re(); }
  if (k === 'rexp' && v) { S.reg.exp = v; re(); }
});
render();

// ===== 화면 폭에 맞춰 전체 배율 조정 (기준 402px) =====
function fitScale() { const z = Math.max(1, document.querySelector('.app').clientWidth / 402 * 0.96); ['#scroll', '#tab', '#toast'].forEach(s => $(s).style.zoom = z); }
window.addEventListener('resize', fitScale); fitScale();
