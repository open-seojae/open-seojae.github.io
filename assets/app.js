/* 열린서재 — 화면 동작 (바닐라 JS, 의존성 없음) */
(function () {
  'use strict';

  var DATA = (window.LIBRARY && window.LIBRARY.books) || [];
  var STORE = {
    fav: 'yeollin.fav.v1',
    prog: 'yeollin.progress.v1',
    pref: 'yeollin.pref.v1',
    shelfTab: 'yeollin.shelfTab.v1'
  };

  var COVERS = [
    ['#1f4a3d', '#102b23'], ['#8a4b31', '#51291a'], ['#2a3f5f', '#142539'],
    ['#a9762f', '#67431a'], ['#59353f', '#33202a'], ['#3c4a36', '#1f2a1c'],
    ['#2b5559', '#123438'], ['#6b4a2a', '#3f2916'], ['#4a3f6b', '#28213f']
  ];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------------------------------------------------- 저장소 */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 시 무시 */ }
  }

  var favs = read(STORE.fav, {});
  var progress = read(STORE.prog, {});
  var prefs = read(STORE.pref, { size: 'md', theme: 'light' });
  if (!prefs.size) prefs.size = 'md';
  if (!prefs.theme) prefs.theme = 'light';

  /* ---------------------------------------------------------- 유틸 */
  function normalize(s) {
    return String(s || '').toLowerCase().replace(/[\s·,.\-—'"“”‘’()\[\]]/g, '');
  }
  function fmt(n) { return n.toLocaleString('ko-KR'); }
  function coverFor(i) { return COVERS[i % COVERS.length]; }
  function bookById(id) {
    for (var i = 0; i < DATA.length; i++) if (DATA[i].id === id) return DATA[i];
    return null;
  }
  function searchText(b) {
    var parts = [b.title, b.author, b.genre, b.blurb, (b.tags || []).join(' '), b.year];
    if (b.summary) parts = parts.concat(b.summary);
    if (b.chapters) {
      b.chapters.forEach(function (c) {
        if (c.title) parts.push(c.title);
        (c.lines || []).slice(0, 6).forEach(function (l) { parts.push(l); });
        (c.paragraphs || []).slice(0, 2).forEach(function (p) { parts.push(p.slice(0, 80)); });
      });
    }
    return normalize(parts.join(' '));
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200);
  }

  /* ---------------------------------------------------------- 카드 */
  function iconFav(filled) {
    return '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6 4h10.5A1.5 1.5 0 0 1 18 5.5v15l-6-3.6-6 3.6z" fill="' +
      (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  }
  function iconLoan() {
    return '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 20V9.5L12 4l8 5.5V20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 20v-5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  function cardEl(b, index) {
    var art = document.createElement('article');
    art.className = 'book-card';
    art.dataset.id = b.id;
    art.dataset.kind = b.kind;

    var c = coverFor(index);
    var pct = progress[b.id] ? Math.round(progress[b.id].pct || 0) : 0;
    var isFav = !!favs[b.id];
    var genreLabel = b.genre || (b.kind === 'full' ? '고전' : '요약');

    art.innerHTML =
      '<button type="button" class="cover" data-act="open" style="--c1:' + c[0] + ';--c2:' + c[1] + '" aria-label="' +
        (b.kind === 'full' ? '읽기: ' : '요약 보기: ') + b.title + '">' +
        '<span class="cover-genre">' + genreLabel + '</span>' +
        '<span class="cover-title">' + b.title + '</span>' +
        '<span class="cover-author">' + b.author + '</span>' +
        (pct > 0 ? '<span class="progress-pill">' + pct + '% 읽음</span>' : '') +
      '</button>' +
      '<div class="card-body">' +
        '<h3 class="card-title">' + b.title + '</h3>' +
        '<p class="card-meta">' + b.author + ' · ' + b.year + '</p>' +
        '<p class="card-blurb">' + b.blurb + '</p>' +
        '<div class="card-tags">' + (b.tags || []).slice(0, 3).map(function (t) {
          return '<span class="tag">' + t + '</span>';
        }).join('') + '</div>' +
        '<div class="card-foot">' +
          '<button type="button" class="btn primary" data-act="open">' +
            (b.kind === 'full' ? '바로 읽기' : '요약 보기') + '</button>' +
          '<button type="button" class="fav" data-act="fav" aria-pressed="' + (isFav ? 'true' : 'false') +
            '" aria-label="내 서재에 담기" title="내 서재에 담기">' + iconFav(isFav) + '</button>' +
          (b.kind === 'summary'
            ? '<button type="button" class="loan-btn" data-act="loan" aria-label="공공 전자도서관에서 무료로 빌려보기">' +
              iconLoan() + '<span class="wide">공공도서관에서 빌려보기</span><span class="short">공공도서관 대출</span></button>'
            : '') +
        '</div>' +
      '</div>';

    art.addEventListener('click', function (ev) {
      var actEl = ev.target.closest('[data-act]');
      if (!actEl) return;
      var act = actEl.dataset.act;
      if (act === 'fav') { toggleFav(b.id); refreshCard(art, b, index); }
      else if (act === 'loan') { openSheet(b, true); }
      else if (act === 'open') { b.kind === 'full' ? openReader(b) : openSheet(b, false); }
    });
    return art;
  }

  function refreshCard(art, b, index) {
    var isFav = !!favs[b.id];
    var btn = $('[data-act="fav"]', art);
    if (btn) {
      btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
      btn.innerHTML = iconFav(isFav);
    }
    var pill = $('.progress-pill', art);
    var pct = progress[b.id] ? Math.round(progress[b.id].pct || 0) : 0;
    if (pct > 0 && !pill) {
      var span = document.createElement('span');
      span.className = 'progress-pill';
      span.textContent = pct + '% 읽음';
      $('.cover', art).appendChild(span);
    } else if (pill) {
      if (pct > 0) pill.textContent = pct + '% 읽음';
      else pill.remove();
    }
  }

  /* ---------------------------------------------------------- 목록 렌더 */
  var state = { filter: 'all', q: '', shelfTab: read(STORE.shelfTab, 'fav') };

  var CATS = {
    literature: ['novel', 'fiction'],
    money: ['money', 'business'],
    selfhelp: ['selfhelp'],
    humanities: ['humanities'],
    science: ['science']
  };

  function matches(b) {
    if (!b) return false;
    var f = state.filter;
    if (f === 'full') {
      if (b.kind !== 'full') return false;
    } else if (f === 'essay') {
      if (!(b.cat === 'essay' || b.cat === 'poetry')) return false;
    } else if (f !== 'all') {
      var cats = CATS[f] || [];
      if (cats.indexOf(b.cat) === -1) return false;
    }
    if (state.q) {
      var q = normalize(state.q);
      if (q && searchText(b).indexOf(q) === -1) return false;
    }
    return true;
  }

  function render() {
    var full = [], sum = [];
    DATA.forEach(function (b, i) {
      if (!matches(b)) return;
      (b.kind === 'full' ? full : sum).push({ b: b, i: i });
    });

    var gFull = $('#classicsGrid'), gSum = $('#summaryGrid');
    gFull.innerHTML = '';
    gSum.innerHTML = '';
    full.forEach(function (o) { gFull.appendChild(cardEl(o.b, o.i)); });
    sum.forEach(function (o) { gSum.appendChild(cardEl(o.b, o.i)); });

    $('#classics').hidden = full.length === 0;
    $('#summaries').hidden = sum.length === 0;
    $('#classicsEmpty').hidden = full.length !== 0;
    $('#summaryEmpty').hidden = sum.length !== 0;
    $('#noResults').hidden = !(full.length === 0 && sum.length === 0);
    if (state.q) {
      $('#noResultsText').textContent = '“' + state.q + '”에 해당하는 책이 서가에 없습니다. 대신 공공도서관에서 무료로 빌릴 곳을 찾아 드릴 수 있습니다.';
    } else {
      $('#noResultsText').textContent = '이 분류에는 아직 책이 없습니다. 다른 분류를 골라 보세요.';
    }

    var total = full.length + sum.length;
    $('#resultCount').textContent = state.q
      ? '“' + state.q + '” 검색 결과 ' + total + '권'
      : total + '권의 책';

    var picksSec = $('#picks');
    if (picksSec) picksSec.hidden = !!(state.q || state.filter !== 'all');

    renderShelf();
    syncFavButtons();
  }

  function syncFavButtons() {
    $$('.book-card').forEach(function (art) {
      var b = bookById(art.dataset.id);
      if (b) refreshCard(art, b, 0);
    });
  }

  function renderShelf() {
    var grid = $('#shelfGrid');
    var empty = $('#shelfEmpty');
    var ids;
    if (state.shelfTab === 'fav') {
      ids = Object.keys(favs).filter(function (id) { return favs[id] && bookById(id); });
      empty.textContent = '아직 찜한 책이 없습니다. 책 카드의 책갈피를 눌러 보세요.';
    } else if (state.shelfTab === 'reading') {
      ids = Object.keys(progress).filter(function (id) {
        return progress[id] && progress[id].pct > 0 && progress[id].pct < 95 && bookById(id);
      });
      empty.textContent = '아직 읽는 중인 책이 없습니다. 고전 전문을 펼쳐 보세요.';
    } else {
      ids = Object.keys(progress).filter(function (id) {
        return progress[id] && progress[id].pct >= 95 && bookById(id);
      });
      empty.textContent = '아직 끝까지 읽은 책이 없습니다. 한 편을 완독해 보세요.';
    }
    grid.innerHTML = '';
    ids.forEach(function (id) {
      var b = bookById(id);
      var idx = DATA.indexOf(b);
      grid.appendChild(cardEl(b, idx));
    });
    empty.hidden = ids.length !== 0;
    grid.hidden = ids.length === 0;

    var favCount = Object.keys(favs).filter(function (id) { return favs[id] && bookById(id); }).length;
    $('#shelfCount').textContent = favCount;
    $('#shelfCount').hidden = favCount === 0;
    syncFavButtons();
  }

  /* ---------------------------------------------------------- 찜 */
  function toggleFav(id) {
    var b = bookById(id);
    if (favs[id]) {
      delete favs[id];
      toast('내 서재에서 뺐습니다.');
    } else {
      favs[id] = Date.now();
      toast('“' + b.title + '”을(를) 내 서재에 담았습니다.');
    }
    write(STORE.fav, favs);
    // 모든 카드의 찜 표시 갱신
    $$('.book-card').forEach(function (art) {
      if (art.dataset.id === id) {
        var bb = bookById(id);
        refreshCard(art, bb, 0);
      }
    });
    var favBtn = $('#sheetFav');
    if (favBtn && favBtn.dataset.id === id) updateSheetFav(id);
    var rBtn = $('#readerFav');
    if (!readerEl.hidden && rBtn.dataset.id === id) updateReaderFav(id);
    renderShelf();
  }

  /* ---------------------------------------------------------- 전자책 리더 */
  var readerEl = $('#reader');
  var readerScroll = $('#readerScroll');
  var readerBody = $('#readerBody');
  var current = null;
  var lastFocus = null;
  var scrollSaveTimer = null;

  function openReader(b) {
    current = b;
    lastFocus = document.activeElement;

    $('#readerTitle').textContent = b.title;
    $('#readerMeta').textContent = b.author + ' · ' + b.year + (b.genre ? ' · ' + b.genre : '');
    $('#readerSource').innerHTML = '출처: <a href="' + b.source.url + '" target="_blank" rel="noopener">' +
      b.source.name + '</a> · 라이선스 ' + b.source.license +
      ' (저작권 보호기간 만료) · ' + (b.source.note || '원문 그대로 수록');

    var html = '';
    b.chapters.forEach(function (ch) {
      html += '<section class="chapter">';
      if (ch.title) html += '<h2 class="chapter-title">' + ch.title + '</h2>';
      if (ch.lines) {
        html += '<div class="verse">' + ch.lines.map(function (l) {
          return '<span>' + l + '</span>';
        }).join('') + '</div>';
      }
      if (ch.paragraphs) {
        html += ch.paragraphs.map(function (p) {
          var dlg = /^[“"「]/.test(p);
          return '<p' + (dlg ? ' class="dialogue"' : '') + '>' + p + '</p>';
        }).join('');
      }
      html += '</section>';
    });
    readerBody.innerHTML = html;

    // 저장된 설정 반영
    readerEl.dataset.theme = prefs.theme;
    readerEl.dataset.size = prefs.size;
    $$('.swatch', readerEl).forEach(function (s) {
      s.classList.toggle('is-on', s.dataset.theme === prefs.theme);
    });
    $$('.tool', readerEl).forEach(function (t) {
      t.classList.toggle('is-on', t.dataset.size === prefs.size);
    });

    updateReaderFav(b.id);

    readerEl.hidden = false;
    document.body.classList.add('is-locked');
    readerScroll.scrollTop = 0;

    // 이어 읽기: 저장된 비율로 이동
    var saved = progress[b.id];
    if (saved && saved.pct > 2 && saved.pct < 95) {
      requestAnimationFrame(function () {
        var max = readerScroll.scrollHeight - readerScroll.clientHeight;
        readerScroll.scrollTop = max * (saved.pct / 100);
        updateProgress();
      });
    } else {
      updateProgress();
    }
    $('#readerClose').focus({ preventScroll: true });
  }

  function closeReader() {
    if (readerEl.hidden) return;
    readerEl.hidden = true;
    document.body.classList.remove('is-locked');
    current = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    renderShelf();
    syncFavButtons();
  }

  function updateReaderFav(id) {
    var btn = $('#readerFav');
    btn.dataset.id = id;
    var on = !!favs[id];
    btn.textContent = on ? '내 서재에서 빼기' : '내 서재에 담기';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function updateProgress() {
    if (!current) return;
    var max = readerScroll.scrollHeight - readerScroll.clientHeight;
    var pct = max <= 0 ? 100 : Math.min(100, Math.max(0, (readerScroll.scrollTop / max) * 100));
    $('#progressFill').style.width = pct.toFixed(1) + '%';
    $('#progressLabel').textContent = Math.round(pct) + '%';
    var rec = progress[current.id] || { pct: 0 };
    rec.pct = Math.max(rec.pct || 0, pct);
    rec.at = Date.now();
    if (pct >= 95) rec.done = true;
    progress[current.id] = rec;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(function () { write(STORE.prog, progress); }, 220);
  }

  readerScroll.addEventListener('scroll', updateProgress, { passive: true });

  $('#readerClose').addEventListener('click', closeReader);
  $('#readerTopBtn').addEventListener('click', function () { readerScroll.scrollTo({ top: 0, behavior: 'smooth' }); });
  $('#readerFav').addEventListener('click', function () {
    if (current) toggleFav(current.id);
  });
  $$('.tool', readerEl).forEach(function (btn) {
    btn.addEventListener('click', function () {
      prefs.size = btn.dataset.size;
      write(STORE.pref, prefs);
      readerEl.dataset.size = prefs.size;
      $$('.tool', readerEl).forEach(function (t) { t.classList.toggle('is-on', t === btn); });
      updateProgress();
    });
  });
  $$('.swatch', readerEl).forEach(function (btn) {
    btn.addEventListener('click', function () {
      prefs.theme = btn.dataset.theme;
      write(STORE.pref, prefs);
      readerEl.dataset.theme = prefs.theme;
      $$('.swatch', readerEl).forEach(function (s) { s.classList.toggle('is-on', s === btn); });
    });
  });

  /* ---------------------------------------------------------- 요약 시트 */
  var sheetEl = $('#sheet');
  var sheetBook = null;

  var LIBS = [
    {
      key: 'NL', name: '국립중앙도서관', mark: 'N',
      desc: '전국 도서관 소장자료·전자자료 통합검색',
      note: '검색 결과에서 소장 도서관과 전자자료를 확인하세요.',
      url: function (t) { return 'https://www.nl.go.kr/NL/contents/search.do?kwd=' + encodeURIComponent(t); }
    },
    {
      key: 'IEUM', name: '책이음', mark: 'ㅊ',
      desc: '전국 3,000여 공공도서관 통합회원 · 한 장으로 무료 대출',
      note: '가까운 참여도서관에서 회원증을 만들면 전국에서 대출할 수 있습니다.',
      url: function () { return 'https://books.nl.go.kr/one/main/index.do'; }
    },
    {
      key: 'D4L', name: '도서관 정보나루', mark: 'D',
      desc: '도서별 대출·이용 데이터와 우리 동네 도서관 찾기',
      note: '도서명이 입력된 채 열립니다. 검색을 누르면 판본별 대출 기록이 나옵니다.',
      url: function (t) { return 'https://www.data4library.kr/bookL?title=' + encodeURIComponent(t); }
    },
    {
      key: 'KYOBO', name: '교보문고 전자도서관', mark: 'K',
      desc: '지자체·학교·기업 도서관 전자책 (소속 도서관 선택 후 로그인)',
      note: '이용 중인 지역 도서관을 목록에서 고르세요.',
      url: function () { return 'https://ebook.kyobobook.co.kr/dig/pnd/welcome'; }
    },
    {
      key: 'SEOUL', name: '서울도서관 전자도서관', mark: 'S',
      desc: '서울시민 무료 전자책·오디오북',
      note: '서울시민 인증 후 대출할 수 있습니다.',
      url: function () { return 'https://ebook.seoul.go.kr/'; }
    },
    {
      key: 'GG', name: '경기도사이버도서관', mark: 'G',
      desc: '경기도민 무료 전자책·구독형 대출',
      note: '경기도민 인증 후 대출할 수 있습니다.',
      url: function () { return 'https://www.library.kr/'; }
    }
  ];

  function openSheet(b, scrollToLoan) {
    if (!b || b.kind !== 'summary') return;
    sheetBook = b;
    lastFocus = document.activeElement;
    var c = coverFor(DATA.indexOf(b));

    var cover = $('#sheetCover');
    cover.style.setProperty('--c1', c[0]);
    cover.style.setProperty('--c2', c[1]);

    $('#sheetGenre').textContent = b.genre;
    $('#sheetCoverTitle').textContent = b.title;
    $('#sheetKicker').textContent = '명작 요약 · ' + b.genre;
    $('#sheetGuide').innerHTML =
      '<li><strong>난이도</strong><span>' + (b.level || '보통') + '</span></li>' +
      '<li><strong>이런 분께</strong><span>' + (b.forWhom || '처음 이 책을 만나는 사람') + '</span></li>' +
      '<li><strong>분량</strong><span>요약 3분 · 원서는 천천히</span></li>';
    $('#sheetTitle').textContent = b.title;
    $('#sheetMeta').textContent = b.author + ' · ' + b.year;
    $('#sheetTags').innerHTML = (b.tags || []).map(function (t) {
      return '<span class="tag">' + t + '</span>';
    }).join('');

    $('#sheetSummary').innerHTML = b.summary.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    $('#sheetInsights').innerHTML = b.insights.map(function (i) {
      return '<li><strong>' + i.title + '</strong><p>' + i.text + '</p></li>';
    }).join('');
    $('#sheetQuote').textContent = '“' + b.quote + '”';
    $('#sheetQuoteNote').textContent = b.quoteNote === '인용'
      ? '원문에서 옮긴 짧은 인용입니다.'
      : '작품의 핵심을 정리한 문장입니다.';

    $('#loanHint').textContent = '“' + b.title + '”을(를) 소장한 공공 전자도서관입니다. 회원 가입 후 무료로 대출할 수 있습니다.';
    $('#sheetLoans').innerHTML = LIBS.slice(0, 4).map(function (lib) {
      return '<a class="loan-link" href="' + lib.url(b.title) + '" target="_blank" rel="noopener">' +
        '<span class="loan-mark">' + lib.mark + '</span>' +
        '<span class="loan-text"><strong>' + lib.name + '</strong><span>' + lib.desc + '</span></span>' +
        '<span class="loan-arrow">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span></a>';
    }).join('');

    var rel = (b.related || []).map(bookById).filter(Boolean);
    var relBox = $('#relatedBlock');
    if (rel.length) {
      relBox.hidden = false;
      $('#sheetRelated').innerHTML = rel.map(function (r) {
        return '<button type="button" class="related-chip" data-related="' + r.id + '">' +
          '<span>' + r.title + '</span><em>' + r.author + '</em></button>';
      }).join('');
    } else {
      relBox.hidden = true;
      $('#sheetRelated').innerHTML = '';
    }

    updateSheetFav(b.id);
    sheetEl.hidden = false;
    document.body.classList.add('is-locked');
    $('.sheet-body').scrollTop = 0;
    $('#sheetClose').focus({ preventScroll: true });

    if (scrollToLoan) {
      requestAnimationFrame(function () {
        var block = $('.loan-list', sheetEl);
        if (block) block.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    }
  }

  function updateSheetFav(id) {
    var btn = $('#sheetFav');
    btn.dataset.id = id;
    var on = !!favs[id];
    btn.textContent = on ? '내 서재에서 빼기' : '내 서재에 담기';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function closeSheet() {
    if (sheetEl.hidden) return;
    sheetEl.hidden = true;
    document.body.classList.remove('is-locked');
    sheetBook = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    renderShelf();
  }

  $('#sheetClose').addEventListener('click', closeSheet);
  $('.sheet-backdrop', sheetEl).addEventListener('click', closeSheet);
  $('#sheetFav').addEventListener('click', function () {
    if (sheetBook) toggleFav(sheetBook.id);
  });

  $('#sheetRelated').addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-related]');
    if (!el) return;
    var next = bookById(el.dataset.related);
    if (next) openSheet(next, false);
  });

  $('#sheetMoreLibs').addEventListener('click', function () {
    var title = sheetBook ? sheetBook.title : '';
    closeSheet();
    openFinder(title, false);
  });

  /* ---------------------------------------------------------- 빌릴 곳 찾기 */
  var PICKS = ['money-psychology', 'sapiens', 'homo-deus', 'atomic-habits',
               'human-acts', 'convenience-store', 'investing-thoughts', 'mindset'];

  function loanLinkHtml(lib, title) {
    return '<a class="loan-link" href="' + lib.url(title) + '" target="_blank" rel="noopener">' +
      '<span class="loan-mark">' + lib.mark + '</span>' +
      '<span class="loan-text"><strong>' + lib.name + '</strong><span>' + lib.desc + '</span>' +
      '<em class="loan-note-small">' + lib.note + '</em></span>' +
      '<span class="loan-arrow">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</span></a>';
  }

  var findTitle = '';

  function renderFinder(title) {
    findTitle = title;
    var box = $('#findResults');
    if (!title) { box.hidden = true; return; }
    $('#findSubject').textContent = '‘' + title + '’';
    $('#findLinks').innerHTML = LIBS.map(function (lib) { return loanLinkHtml(lib, title); }).join('');
    box.hidden = false;
  }

  function openFinder(title, shouldScroll) {
    if (typeof title === 'string' && title.trim()) {
      $('#findInput').value = title.trim();
      renderFinder(title.trim());
    }
    if (shouldScroll !== false) {
      var sec = $('#finder');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () {
        var inp = $('#findInput');
        if (inp && document.activeElement !== inp && window.innerWidth > 760) inp.focus({ preventScroll: true });
      }, 420);
    }
  }

  $('#findForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#findInput').value.trim();
    if (!v) {
      $('#findHint').textContent = '책 제목을 먼저 입력해 주세요. 예: 사피엔스, 트렌드 코리아 2026';
      $('#findInput').focus();
      return;
    }
    $('#findHint').textContent = '아래 6곳에서 ‘' + v + '’을(를) 찾아보세요.';
    renderFinder(v);
  });

  $('#findInput').addEventListener('input', function () {
    if (!$('#findResults').hidden) renderFinder(this.value.trim());
  });

  $('#noResultsFind').addEventListener('click', function () {
    openFinder(state.q || '');
  });

  /* ---------------------------------------------------------- 전국 전자도서관 */
  var LIBDATA = window.DIGITAL_LIBRARIES || { items: [], groups: [] };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var libActive = 'all';

  function libCard(item) {
    var steps = (item.method || []).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');
    return '<article class="lib-card">' +
      '<div class="lib-card-head">' +
        '<span class="lib-region">' + esc(item.region) + '</span>' +
        '<h4>' + esc(item.name) + '</h4>' +
      '</div>' +
      '<p class="lib-desc">' + esc(item.desc) + '</p>' +
      '<div class="lib-facts">' +
        '<div class="lib-fact"><span class="lib-fact-label">가입 조건</span><p>' + esc(item.eligibility) + '</p></div>' +
        '<div class="lib-fact"><span class="lib-fact-label">이용 방법</span><ol class="lib-steps">' + steps + '</ol></div>' +
      '</div>' +
      (item.status ? '<p class="lib-status"><strong>잠시 확인</strong>' + esc(item.status) + '</p>' : '') +
      (item.note ? '<p class="lib-note">' + esc(item.note) + '</p>' : '') +
      '<div class="lib-card-foot">' +
        (item.loan ? '<span class="lib-loan">' + esc(item.loan) + '</span>' : '<span></span>') +
        '<a class="lib-site" href="' + esc(item.url) + '" target="_blank" rel="noopener" aria-label="' + esc(item.name) + ' 공식 사이트 열기">' +
          '공식 사이트' +
          '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</a>' +
      '</div>' +
    '</article>';
  }

  function renderLibraries(groupKey) {
    libActive = groupKey || 'all';
    var items = LIBDATA.items || [];
    var groups = (LIBDATA.groups || []).filter(function (g) { return g.key !== 'all'; });
    var box = $('#libGroups');
    var countEl = $('#libCount');
    if (!box) return;

    var shown = items.filter(function (it) {
      return libActive === 'all' || it.group === libActive;
    });

    var html = '';
    groups.forEach(function (g) {
      if (libActive !== 'all' && g.key !== libActive) return;
      var inGroup = shown.filter(function (it) { return it.group === g.key; });
      if (!inGroup.length) return;
      html += '<section class="lib-group" aria-labelledby="libg-' + g.key + '">' +
        '<div class="lib-group-head"><h3 id="libg-' + g.key + '">' + esc(g.label) + '</h3>' +
        '<span>' + inGroup.length + '곳</span></div>' +
        '<div class="lib-grid">' + inGroup.map(libCard).join('') + '</div>' +
      '</section>';
    });
    box.innerHTML = html || '<p class="libs-empty">해당 권역의 도서관이 없습니다.</p>';
    if (countEl) countEl.textContent = shown.length + '곳';
  }

  function renderLibChips() {
    var wrapEl = $('#libChips');
    if (!wrapEl) return;
    var items = LIBDATA.items || [];
    var groups = LIBDATA.groups || [];
    wrapEl.innerHTML = groups.map(function (g) {
      var n = g.key === 'all' ? items.length : items.filter(function (it) { return it.group === g.key; }).length;
      return '<button type="button" class="lib-chip' + (g.key === libActive ? ' is-active' : '') + '" data-group="' + g.key + '" aria-pressed="' + (g.key === libActive ? 'true' : 'false') + '">' +
        esc(g.label) + '<span>' + n + '</span></button>';
    }).join('');
    $$('.lib-chip', wrapEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.lib-chip', wrapEl).forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        renderLibraries(btn.dataset.group);
      });
    });
  }

  function openLibraries() {
    var sec = $('#libraries');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('#sheetLibs').addEventListener('click', function () {
    closeSheet();
    setTimeout(openLibraries, 60);
  });

  var libTotalEl = $('#libTotal');
  if (libTotalEl) libTotalEl.textContent = String((LIBDATA.items || []).length);
  renderLibChips();
  renderLibraries('all');

  // 추천 서가 (한 번만 렌더)
  function renderPicks() {
    var grid = $('#picksGrid');
    if (!grid) return;
    grid.innerHTML = '';
    PICKS.forEach(function (id) {
      var b = bookById(id);
      if (!b) return;
      grid.appendChild(cardEl(b, DATA.indexOf(b)));
    });
    syncFavButtons();
  }

  /* ---------------------------------------------------------- 검색·필터 */
  var searchInput = $('#searchInput');
  var searchTimer = null;

  $('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    state.q = searchInput.value.trim();
    render();
    if (state.q) {
      var target = $('#classics').hidden ? $('#summaries') : $('#classics');
      if (target && !target.hidden) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    var v = searchInput.value.trim();
    searchTimer = setTimeout(function () {
      state.q = v;
      render();
    }, 140);
  });

  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.filter = chip.dataset.filter;
      $$('.chip').forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      render();
      var first = $('#classics').hidden ? $('#summaries') : $('#classics');
      if (first && !first.hidden) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  $('#resetSearch').addEventListener('click', function () {
    searchInput.value = '';
    state.q = '';
    state.filter = 'all';
    $$('.chip').forEach(function (c) {
      var on = c.dataset.filter === 'all';
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    render();
    $('#classics').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------------------------------------------------------- 내 서재 토글 */
  var shelfSection = $('#myShelf');
  $('#shelfToggle').addEventListener('click', function () {
    var open = shelfSection.hidden;
    shelfSection.hidden = !open;
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) shelfSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $$('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      state.shelfTab = tab.dataset.shelf;
      write(STORE.shelfTab, state.shelfTab);
      $$('.tab').forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderShelf();
    });
  });

  /* ---------------------------------------------------------- 키보드 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!sheetEl.hidden) { closeSheet(); return; }
      if (!readerEl.hidden) { closeReader(); return; }
    }
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  // 헤더 그림자
  var header = $('#siteHeader');
  window.addEventListener('scroll', function () {
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }, { passive: true });

  /* ---------------------------------------------------------- 초기화 */
  var fullCount = DATA.filter(function (b) { return b.kind === 'full'; }).length;
  var sumCount = DATA.filter(function (b) { return b.kind === 'summary'; }).length;
  $('#statFull').textContent = fullCount;
  $('#statSummary').textContent = sumCount;

  // 저장된 서재 탭 반영
  $$('.tab').forEach(function (t) {
    var on = t.dataset.shelf === state.shelfTab;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });

  renderPicks();
  render();
})();
