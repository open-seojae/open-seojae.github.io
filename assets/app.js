/* 열린서재 — 화면 동작 (바닐라 JS, 의존성 없음) */
(function () {
  'use strict';

  var DATA = (window.LIBRARY && window.LIBRARY.books) || [];
  var STORE = {
    fav: 'yeollin.fav.v1',
    prog: 'yeollin.progress.v1',
    pref: 'yeollin.pref.v1',
    shelfTab: 'yeollin.shelfTab.v1',
    loans: 'yeollin.loans.v1'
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
  var loans = read(STORE.loans, []);
  if (!Array.isArray(loans)) loans = [];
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

  /* ---------------------------------------------------------- 제목 복사·경남 전자도서관 */
  var ELIB_URL = 'https://elib.gyeongnam.go.kr/';

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyTitle(title) {
    var done = function () { toast('“' + title + '” 제목을 복사했습니다. 검색창에 붙여넣으세요.'); };
    var fail = function () { toast('복사가 안 되면 제목을 직접 입력해 주세요: ' + title); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(title).then(done, function () { legacyCopy(title) ? done() : fail(); });
      } else {
        legacyCopy(title) ? done() : fail();
      }
    } catch (e) {
      legacyCopy(title) ? done() : fail();
    }
  }

  function openElib(title) {
    var t = String(title || '').trim();
    if (t) copyTitle(t);
    else toast('경남통합전자도서관을 새 창으로 엽니다.');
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
    art.className = 'book-card' + (b.best ? ' is-best' : '');
    art.dataset.id = b.id;
    art.dataset.kind = b.kind;
    if (b.best) art.dataset.best = '1';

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
        (b.exciting ? '<span class="badge-read">⚡ 바로 읽기</span>' : '') +
        (b.badge ? '<span class="badge-original">✨ ' + b.badge + ' 신작</span>' : '') +
      '</button>' +
      '<div class="card-body">' +
        '<h3 class="card-title">' + b.title + '</h3>' +
        '<p class="card-meta">' + b.author + ' · ' +
          (b.best ? b.best.pub.split(' · ')[0] : b.year) + '</p>' +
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
  var state = { filter: 'all', q: '', shelfTab: read(STORE.shelfTab, 'fav'), bestField: 'all' };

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
    if (f === 'best') {
      if (!b.best) return false;
      if (state.bestField && state.bestField !== 'all' && b.best.field !== state.bestField) return false;
    } else if (f === 'full') {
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

  var EXCITING = DATA.filter(function (b) { return !!b.exciting; });
  var moreMode = { classics: false, summaries: false };

  function fillGrids(list) {
    var full = [], sum = [];
    list.forEach(function (b) {
      (b.kind === 'full' ? full : sum).push(b);
    });
    var gFull = $('#classicsGrid'), gSum = $('#summaryGrid');
    if (gFull) { gFull.innerHTML = ''; full.forEach(function (b) { gFull.appendChild(cardEl(b, DATA.indexOf(b))); }); }
    if (gSum) { gSum.innerHTML = ''; sum.forEach(function (b) { gSum.appendChild(cardEl(b, DATA.indexOf(b))); }); }
    return { full: full.length, sum: sum.length };
  }

  function renderExciting() {
    var grid = $('#excitingGrid');
    if (!grid) return 0;
    var q = state.q ? normalize(state.q) : '';
    var list = EXCITING.filter(function (b) { return !q || searchText(b).indexOf(q) !== -1; });
    grid.innerHTML = '';
    list.forEach(function (b) { grid.appendChild(cardEl(b, DATA.indexOf(b))); });
    if ($('#excitingEmpty')) $('#excitingEmpty').hidden = list.length !== 0;
    return list.length;
  }

  function render() {
    var bestSec = $('#bestsellers');
    var classics = $('#classics'), summaries = $('#summaries');
    var picks = $('#picks'), more = $('#moreShelf');
    var f = state.filter;

    function hideAll() {
      if (bestSec) bestSec.hidden = true;
      if (classics) classics.hidden = true;
      if (summaries) summaries.hidden = true;
      if (picks) picks.hidden = true;
      if (more) more.hidden = true;
      $('#noResults').hidden = true;
      $('#resultCount').textContent = '';
    }

    if (f === 'best') {
      if (bestSec) bestSec.hidden = false;
      $('#exciting').hidden = true;
      renderBest();
      var others = [$('#classics'), $('#summaries'), $('#picks'), $('#moreShelf')];
      others.forEach(function (el) { if (el) el.hidden = true; });
      $('#resultCount').textContent = state.q
        ? '“' + state.q + '” 베스트셀러 ' + bestShown + '권'
        : '베스트셀러 ' + bestShown + '권';
      renderShelf();
      syncFavButtons();
      return;
    }

    if (f === 'exciting') {
      var nExc = renderExciting();
      $('#exciting').hidden = false;
      hideAll();
      $('#exciting').hidden = false;
      $('#resultCount').textContent = (state.q ? '“' + state.q + '” ' : '') + '몰입 명작 ' + nExc + '편';
      $('#noResults').hidden = nExc !== 0;
      renderShelf();
      syncFavButtons();
      return;
    }

    if (f === 'all') {
      var nAll = renderExciting();
      $('#exciting').hidden = false;
      if (bestSec) bestSec.hidden = false;
      renderBest();
      if (picks) picks.hidden = true;
      if (more) more.hidden = false;

      var rest = DATA.filter(function (b) {
        if (!matches(b) || b.exciting) return false;
        return true;
      });
      var counts = fillGrids(rest);
      if (classics) classics.hidden = !moreMode.classics;
      if (summaries) summaries.hidden = !moreMode.summaries;
      if ($('#classicsEmpty')) $('#classicsEmpty').hidden = counts.full !== 0;
      if ($('#summaryEmpty')) $('#summaryEmpty').hidden = counts.sum !== 0;

      var shownBest = bestShown;
      $('#resultCount').textContent = state.q
        ? '“' + state.q + '” 몰입 명작 ' + nAll + '편 · 베스트셀러 ' + shownBest + '권'
        : '몰입 명작 ' + EXCITING.length + '편 · 베스트셀러 ' + BEST.length + '권';
      $('#noResults').hidden = !(nAll === 0 && shownBest === 0);
      if (state.q) {
        $('#noResultsText').textContent = '“' + state.q + '”에 해당하는 책이 서가에 없습니다. 대신 공공도서관에서 무료로 빌릴 곳을 찾아 드릴 수 있습니다.';
      } else {
        $('#noResultsText').textContent = '이 분류에는 아직 찹이 없습니다. 다른 분류를 골라 보세요.';
      }
      renderShelf();
      syncFavButtons();
      return;
    }

    // 분류 필터(소설·재테크·자기계발 등)
    $('#exciting').hidden = true;
    hideAll();
    var list = DATA.filter(matches);
    var c2 = fillGrids(list);
    if (classics) classics.hidden = c2.full === 0;
    if (summaries) summaries.hidden = c2.sum === 0;
    if ($('#classicsEmpty')) $('#classicsEmpty').hidden = c2.full !== 0;
    if ($('#summaryEmpty')) $('#summaryEmpty').hidden = c2.sum !== 0;
    if (more) more.hidden = false;
    var total = c2.full + c2.sum;
    $('#resultCount').textContent = state.q
      ? '“' + state.q + '” 검색 결과 ' + total + '권'
      : total + '권의 책';
    $('#noResults').hidden = total !== 0;
    if (state.q) {
      $('#noResultsText').textContent = '“' + state.q + '”에 해당하는 책이 서가에 없습니다. 대신 공공도서관에서 무료로 빌릴 곳을 찾아 드릴 수 있습니다.';
    }
    renderShelf();
    syncFavButtons();
  }

  /* ---------------------------------------------------------- 베스트셀러 */
  var BEST = DATA.filter(function (b) { return !!b.best; });
  var BEST_FIELDS = [
    { key: 'all', label: '전체' },
    { key: '소설·문학', label: '소설·문학' },
    { key: '경제·재테크', label: '경제·재테크' },
    { key: '자기계발', label: '자기계발' },
    { key: '인문·심리', label: '인문·심리' },
    { key: '에세이', label: '에세이' }
  ];
  var bestShown = BEST.length;

  function renderBest() {
    var grid = $('#bestGrid');
    if (!grid) return;
    var list = BEST.filter(function (b) {
      if (state.bestField !== 'all' && b.best.field !== state.bestField) return false;
      if (state.q) {
        var q = normalize(state.q);
        if (q && searchText(b).indexOf(q) === -1) return false;
      }
      return true;
    });
    bestShown = list.length;
    grid.innerHTML = '';
    list.forEach(function (b) { grid.appendChild(cardEl(b, DATA.indexOf(b))); });
    grid.hidden = list.length === 0;
    if ($('#bestEmpty')) $('#bestEmpty').hidden = list.length !== 0;
    $('#bestCount').textContent = list.length + '권';

    var box = $('#bestFields');
    if (box && !box.dataset.ready) {
      box.innerHTML = BEST_FIELDS.map(function (f) {
        var n = f.key === 'all' ? BEST.length : BEST.filter(function (b) { return b.best.field === f.key; }).length;
        return '<button type="button" class="lib-chip best-chip' + (f.key === state.bestField ? ' is-active' : '') + '" data-field="' + f.key + '" aria-pressed="' + (f.key === state.bestField ? 'true' : 'false') + '">' +
          f.label + '<span>' + n + '</span></button>';
      }).join('');
      box.dataset.ready = '1';
      $$('.best-chip', box).forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.bestField = btn.dataset.field;
          $$('.best-chip', box).forEach(function (b) {
            var on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          renderBest();
        });
      });
    }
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
    var panel = $('#loansPanel');
    var ids;

    if (state.shelfTab === 'loans') {
      grid.hidden = true;
      grid.innerHTML = '';
      empty.hidden = true;
      panel.hidden = false;
      renderLoans();
      updateLoanTabCount();
      return;
    }
    panel.hidden = true;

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
    updateLoanTabCount();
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

  var readerChapterEls = [];

  function chapterTitleOf(ch, i) {
    return (ch.title && ch.title.trim()) ? ch.title : ('본문 ' + (i + 1));
  }

  function buildChapterNav(b) {
    readerChapterEls = $$('.chapter', readerBody);
    var sel = $('#chapSelect');
    if (!sel) return;
    if (b.chapters.length > 1) {
      sel.innerHTML = b.chapters.map(function (ch, i) {
        return '<option value="' + i + '">' + (i + 1) + '. ' + chapterTitleOf(ch, i) + '</option>';
      }).join('');
      sel.disabled = false;
    } else {
      sel.innerHTML = '<option value="0">' + chapterTitleOf(b.chapters[0], 0) + '</option>';
      sel.disabled = true;
    }
    sel.value = '0';
    $('#chapPrev').disabled = true;
    $('#chapNext').disabled = b.chapters.length < 2;
  }

  function chapterOffset(i) {
    var el = readerChapterEls[i];
    if (!el) return 0;
    return el.getBoundingClientRect().top - readerScroll.getBoundingClientRect().top + readerScroll.scrollTop;
  }

  function goChapter(i) {
    var max = readerChapterEls.length - 1;
    if (max < 0) return;
    i = Math.max(0, Math.min(max, i));
    readerScroll.scrollTo({ top: Math.max(0, chapterOffset(i) - 10), behavior: 'smooth' });
    $('#chapSelect').value = String(i);
    $('#chapPrev').disabled = i <= 0;
    $('#chapNext').disabled = i >= max;
  }

  function currentChapterIndex() {
    var st = readerScroll.scrollTop + 90;
    var idx = 0;
    for (var i = 0; i < readerChapterEls.length; i++) {
      if (chapterOffset(i) <= st) idx = i;
    }
    return idx;
  }

  function nextChapter() { goChapter(Number($('#chapSelect').value || 0) + 1); }
  function prevChapter() { goChapter(Number($('#chapSelect').value || 0) - 1); }

  $('#chapSelect').addEventListener('change', function () { goChapter(Number(this.value || 0)); });
  $('#chapNext').addEventListener('click', nextChapter);
  $('#chapPrev').addEventListener('click', prevChapter);

  function loanForBook(id) {
    for (var i = 0; i < loans.length; i++) {
      if (loans[i].bookId === id && !loans[i].returned) return loans[i];
    }
    return null;
  }

  function refreshReaderLoanBar() {
    var btn = $('#readerLoan'), t = $('#readerTime');
    if (!btn || !t) return;
    if (!current) { btn.hidden = true; t.hidden = true; return; }
    var l = loanForBook(current.id);
    if (l) {
      ensureToday(l);
      btn.hidden = true;
      t.hidden = false;
      t.textContent = '독서 중 · 오늘 ' + fmtDur(l.todaySec) + ' · 누적 ' + fmtDur(l.readSec);
    } else {
      btn.hidden = false;
      t.hidden = true;
    }
  }

  $('#readerLoan').addEventListener('click', function () {
    if (!current) return;
    var pctNow = progress[current.id] ? Math.round(progress[current.id].pct || 0) : 0;
    var l = {
      id: 'b' + Date.now(),
      title: current.title,
      lib: '열린서재 바로 읽기',
      start: todayISO(),
      due: addDaysISO(todayISO(), 14),
      progress: pctNow,
      bookId: current.id,
      todaySec: 0,
      readSec: 0,
      todayDate: todayISO()
    };
    loans.push(l);
    write(STORE.loans, loans);
    renderLoans();
    updateLoanTabCount();
    refreshReaderLoanBar();
    startTimer(l.id);
    toast('내 대출함에 담았습니다. 읽는 동안 시간이 자동으로 기록됩니다.');
  });

  function openReader(b) {
    current = b;
    lastFocus = document.activeElement;

    $('#readerTitle').textContent = b.title;
    $('#readerMeta').textContent = b.author + ' · ' + b.year + (b.genre ? ' · ' + b.genre : '');
    $('#readerSource').innerHTML = '출처: <a href="' + b.source.url + '" target="_blank" rel="noopener">' +
      b.source.name + '</a> · 라이선스 ' + b.source.license +
      (b.source.note ? ' · ' + b.source.note : '');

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
    buildChapterNav(b);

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
    refreshReaderLoanBar();
    var lb = loanForBook(b.id);
    if (lb) startTimer(lb.id);
    $('#readerClose').focus({ preventScroll: true });
  }

  function closeReader() {
    if (readerEl.hidden) return;
    pauseTimer();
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
    var lb = loanForBook(current.id);
    if (lb) {
      lb.progress = Math.max(Number(lb.progress) || 0, Math.round(pct));
      write(STORE.loans, loans);
    }
    var sel = $('#chapSelect');
    if (sel && readerChapterEls.length) {
      var ci = currentChapterIndex();
      if (sel.value !== String(ci)) sel.value = String(ci);
      $('#chapPrev').disabled = ci <= 0;
      $('#chapNext').disabled = ci >= readerChapterEls.length - 1;
    }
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
      desc: '전국 도서관 자료·온라인 원문 통합검색',
      note: '검색에서 ‘온라인자료’와 ‘관외이용’을 고르면 바로 열람합니다.',
      url: function (t) { return 'https://www.nl.go.kr/NL/contents/search.do?kwd=' + encodeURIComponent(t); }
    },
    {
      key: 'KYOBO', name: '교보문고 전자도서관', mark: 'K',
      desc: '지자체·학교·기업 도서관 전자책 (도서관 선택 후 로그인)',
      note: '경남 구독형은 도서관명 ‘경남통합전자도서관(구독)’을 고르세요.',
      url: function () { return 'https://ebook.kyobobook.co.kr/dig/pnd/welcome'; }
    },
    {
      key: 'YES24', name: '예스24 전자도서관', mark: 'Y',
      desc: '예스24 전자도서관을 쓰는 도서관의 전자책 앱',
      note: '도서관 검색에서 소속 도서관을 고르고 도서관 계정으로 로그인합니다.',
      url: function () { return 'https://www.yes24.com/notice/eLibrary/eLibrary.aspx'; }
    },
    {
      key: 'GN', name: '경남대표도서관', mark: '경',
      desc: '경남도민 온라인 인증 · 소장자료와 전자책 검색',
      note: '책 제목이 입력된 검색 결과가 열립니다. 전자책은 자료유형 E-BOOK으로 표시됩니다.',
      url: function (t) { return 'https://lib.gyeongnam.go.kr/index.lib?menuCd=DOM_000000201001014000&search_select=search_title&search_text=' + encodeURIComponent(t); }
    },
    {
      key: 'SEOUL', name: '서울도서관 전자도서관', mark: 'S',
      desc: '서울시민 무료 전자책·오디오북',
      note: '서울시민 인증 후 대출할 수 있습니다.',
      url: function () { return 'https://ebook.seoul.go.kr/'; }
    },
    {
      key: 'GG', name: '경기도서관 전자책서비스', mark: 'G',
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
    $('#sheetKicker').textContent = b.best ? '베스트셀러 · ' + b.best.field : '명작 요약 · ' + b.genre;
    var bestBlock = $('#sheetBestBlock');
    if (b.best) {
      bestBlock.hidden = false;
      $('#sheetBestBasis').textContent = b.best.basis;
      $('#sheetBestPoints').innerHTML = b.best.points.map(function (p) {
        return '<li>' + p + '</li>';
      }).join('');
      $('#sheetBestWhy').textContent = b.best.why;
      $('#sheetBestPub').textContent = '출판 정보 · ' + b.best.pub;
    } else {
      bestBlock.hidden = true;
    }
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
    $('#sheetElib').dataset.title = b.title;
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
    $('#sheetLoanRecord').dataset.id = b.id;
    $('#sheetLoanRecord').dataset.title = b.title;
    sheetEl.hidden = false;
    document.body.classList.add('is-locked');
    $('.sheet-body').scrollTop = 0;
    $('#sheetClose').focus({ preventScroll: true });
    applyKyoboLinks(sheetEl);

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

  $('#sheetLoanRecord').addEventListener('click', function () {
    var title = sheetBook ? sheetBook.title : this.dataset.title || '';
    closeSheet();
    setTimeout(function () { openLoansFor(title); }, 80);
  });

  $('#sheetElib').addEventListener('click', function () {
    openElib(this.dataset.title || (sheetBook && sheetBook.title) || '');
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
    $('#findQuick').innerHTML =
      '<a class="finder-quick-btn gn" href="' + ELIB_URL + '" target="_blank" rel="noopener" data-quick="elib">' +
        '<span>경남</span><strong>경남통합전자도서관에서 찾기</strong><em>제목 복사 + 공식 사이트 열기</em></a>' +
      '<a class="finder-quick-btn kyobo" href="https://ebook.kyobobook.co.kr/dig/pnd/welcome" target="_blank" rel="noopener">' +
        '<span>교보</span><strong>교보문고 전자도서관 바로가기</strong><em>소속 도서관 선택 후 로그인</em></a>';
    $('#findLinks').innerHTML = LIBS.map(function (lib) { return loanLinkHtml(lib, title); }).join('');
    applyKyoboLinks($('#findQuick'));
    box.hidden = false;
  }

  $('#findQuick').addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-quick="elib"]');
    if (!btn) return;
    openElib(findTitle);
  });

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
    var accessLabel = { online: '온라인 가입', visit: '방문 인증 필요', app: '앱 로그인' }[item.access] || '온라인 가입';
    var accessClass = item.access || 'online';
    return '<article class="lib-card">' +
      '<div class="lib-card-head">' +
        '<span class="lib-region">' + esc(item.region) + '</span>' +
        '<h4>' + esc(item.name) + '</h4>' +
        '<span class="lib-access ' + accessClass + '">' + accessLabel + '</span>' +
      '</div>' +
      '<p class="lib-desc">' + esc(item.desc) + '</p>' +
      '<div class="lib-facts">' +
        '<div class="lib-fact"><span class="lib-fact-label">가입</span><p>' + esc(item.eligibility) + '</p></div>' +
        '<div class="lib-fact"><span class="lib-fact-label">전자책 대출</span><p>' + esc(item.loan) + '</p></div>' +
      '</div>' +
      (item.status ? '<p class="lib-status"><strong>잠시 확인</strong>' + esc(item.status) + '</p>' : '') +
      (item.note ? '<p class="lib-note">' + esc(item.note) + '</p>' : '') +
      '<div class="lib-card-foot">' +
        '<span></span>' +
        '<a class="lib-site" href="' + esc(item.url) + '" target="_blank" rel="noopener" aria-label="' + esc(item.name) + ' 공식 사이트 열기">' +
          '바로가기' +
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

  /* ---------------------------------------------------------- 교보 전자도서관 앱 바로가기 */
  function kyoboHref() {
    var ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) {
      return 'intent://#Intent;package=kr.co.kyobobook.KEL;S.browser_fallback_url=' +
        encodeURIComponent('https://play.google.com/store/apps/details?id=kr.co.kyobobook.KEL') + ';end';
    }
    if (/iPhone|iPad|iPod/i.test(ua)) return 'https://apps.apple.com/kr/app/id1449446747';
    return 'https://ebook.kyobobook.co.kr/dig/pnd/welcome';
  }

  function applyKyoboLinks(root) {
    var href = kyoboHref();
    $$('a.kyobo, a[href*="ebook.kyobobook.co.kr"]', root || document).forEach(function (a) {
      a.setAttribute('href', href);
      a.dataset.kyobo = '1';
      if (!a.dataset.kyoboBound) {
        a.dataset.kyoboBound = '1';
        a.addEventListener('click', function (ev) {
          var h = a.getAttribute('href') || '';
          if (/^intent:/.test(h)) { ev.preventDefault(); window.location.href = h; }
        });
      }
      var strong = a.querySelector('strong');
      if (strong && /교보/.test(strong.textContent)) strong.textContent = '📱 교보 전자도서관 앱 열기';
      var em = a.querySelector('em');
      if (em && /로그인/.test(em.textContent)) em.textContent = '휴대폰에서는 앱이 바로 열립니다';
    });
    var note = $('#quickNote');
    if (note) {
      note.textContent = '휴대폰에서는 ‘교보 전자도서관 앱 열기’를 누르면 앱이 바로 실행됩니다(미설치 시 설치 화면). 경남통합전자도서관은 경남도민 비대면 정회원 인증 후 이용할 수 있습니다.';
    }
  }

  /* ---------------------------------------------------------- 시트 안 지역 전자도서관 */
  var sheetLibGroup = 'all';

  function sheetLibItems() {
    return (LIBDATA.items || []).filter(function (it) {
      if (it.id === 'nl') return false;
      return it.access === 'online' || it.access === 'visit' || it.access === 'app';
    });
  }

  function renderSheetLibs(groupKey) {
    sheetLibGroup = groupKey || 'all';
    var chips = $('#sheetLibChips'), list = $('#sheetLibList');
    if (!chips || !list) return;
    var groups = LIBDATA.groups || [];
    var all = sheetLibItems();
    chips.innerHTML = groups.map(function (g) {
      var n = g.key === 'all' ? all.length : all.filter(function (it) { return it.group === g.key; }).length;
      return '<button type="button" class="lib-chip' + (g.key === sheetLibGroup ? ' is-active' : '') +
        '" data-slib="' + g.key + '" aria-pressed="' + (g.key === sheetLibGroup ? 'true' : 'false') + '">' +
        esc(g.label) + '<span>' + n + '</span></button>';
    }).join('');
    $$('[data-slib]', chips).forEach(function (btn) {
      btn.addEventListener('click', function () { renderSheetLibs(btn.dataset.slib); });
    });
    var shown = all.filter(function (it) { return sheetLibGroup === 'all' || it.group === sheetLibGroup; });
    list.innerHTML = shown.map(function (it) {
      var isKyobo = it.id === 'kyobo';
      return '<li class="sheet-lib-item">' +
        '<div class="sheet-lib-info"><strong>' + esc(it.name) + '</strong>' +
        '<span>' + esc(it.region) + ' · ' + esc(it.loan) + '</span></div>' +
        '<a class="sheet-lib-go' + (isKyobo ? ' kyobo' : '') + '" href="' + esc(it.url) + '" target="_blank" rel="noopener">' +
        (isKyobo ? '📱 앱 열기' : '바로가기') + '</a></li>';
    }).join('') || '<li class="sheet-lib-item">이 권역의 전자도서관이 없습니다.</li>';
    applyKyoboLinks(list);
  }

  if ($('#sheetLibChips')) renderSheetLibs('all');
  applyKyoboLinks(document);

  /* ---------------------------------------------------------- 더 보기 · 도서관 열기 */
  function openLibraries() {
    var sec = $('#libraries');
    if (!sec) return;
    sec.hidden = false;
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var openLibBtn = $('#openLibraries');
  if (openLibBtn) openLibBtn.addEventListener('click', openLibraries);

  function showPart(part) {
    moreMode.classics = part === 'classics' || part === 'all';
    moreMode.summaries = part === 'summaries' || part === 'all';
    setFilter('all');
    render();
    var target = part === 'summaries' ? $('#summaries') : $('#classics');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  var bc = $('#showClassics'); if (bc) bc.addEventListener('click', function () { showPart('classics'); });
  var bs2 = $('#showSummaries'); if (bs2) bs2.addEventListener('click', function () { showPart('summaries'); });
  var ba = $('#showAll'); if (ba) ba.addEventListener('click', function () { showPart('all'); });
  $$('[data-reveal]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var what = a.dataset.reveal;
      if (what === 'libraries') { ev.preventDefault(); openLibraries(); return; }
      ev.preventDefault();
      showPart(what);
    });
  });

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
    if (state.filter === 'best') setFilter('all');
    state.q = searchInput.value.trim();
    render();
    if (state.q) {
      var target = !$('#exciting').hidden ? $('#exciting') : ($('#classics').hidden ? $('#summaries') : $('#classics'));
      if (target && !target.hidden) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    var v = searchInput.value.trim();
    searchTimer = setTimeout(function () {
      if (state.filter === 'best') setFilter('all');
      state.q = v;
      render();
    }, 140);
  });

  function setFilter(f) {
    state.filter = f;
    $$('.chip').forEach(function (c) {
      var on = c.dataset.filter === f;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.filter = chip.dataset.filter;
      $$('.chip').forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      render();
      if (state.filter === 'best') {
        var bs = $('#bestsellers');
        if (bs) bs.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (state.filter === 'all' || state.filter === 'exciting') {
        var hot = $('#exciting');
        if (hot) hot.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        var first = $('#classics').hidden ? $('#summaries') : $('#classics');
        if (first && !first.hidden) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 헤더의 베스트셀러 링크 → 베스트셀러 보기
  $$('.header-nav a[href="#bestsellers"]').forEach(function (link) {
    link.addEventListener('click', function (ev) {
      ev.preventDefault();
      setFilter('best');
      state.q = '';
      searchInput.value = '';
      render();
      var bs = $('#bestsellers');
      if (bs) bs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 다른 메뉴를 누르면 베스트셀러 전용 보기에서 전체 보기로 돌아간다
  $$('.header-nav a[href]:not([href="#bestsellers"])').forEach(function (link) {
    link.addEventListener('click', function () {
      if (state.filter === 'best') {
        setFilter('all');
        state.q = '';
        searchInput.value = '';
        render();
      }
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

  /* ---------------------------------------------------------- 내 대출함 */
  var LOAN_DAYS = 14;
  var loanEditing = null;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isoOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayISO() { return isoOf(new Date()); }
  function parseISO(s) {
    var p = String(s || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function addDaysISO(s, n) {
    var d = parseISO(s) || new Date();
    d.setDate(d.getDate() + n);
    return isoOf(d);
  }
  function diffDays(s) {
    var d = parseISO(s);
    if (!d) return null;
    var t = new Date();
    var base = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return Math.round((d - base) / 86400000);
  }
  function fmtDate(s) {
    var d = parseISO(s);
    return d ? d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) : '—';
  }
  function ddayInfo(s) {
    var n = diffDays(s);
    if (n === null) return { label: '날짜 없음', cls: 'none' };
    if (n > 0) return { label: 'D-' + n, cls: 'left' };
    if (n === 0) return { label: '오늘 반납', cls: 'today' };
    return { label: '연체 ' + (-n) + '일', cls: 'over' };
  }
  function activeLoans() {
    return loans.filter(function (l) { return !l.returned; })
      .sort(function (a, b) { return String(a.due).localeCompare(String(b.due)); });
  }
  function doneLoans() {
    return loans.filter(function (l) { return l.returned; })
      .sort(function (a, b) { return String(b.returnedAt || '').localeCompare(String(a.returnedAt || '')); });
  }
  function clampPct(v) {
    var n = Math.round(Number(v) || 0);
    return Math.max(0, Math.min(100, n));
  }

  /* 독서 타이머 · 14일 챌린지 */
  var timer = { id: null, handle: null };

  function loanById(id) {
    for (var i = 0; i < loans.length; i++) if (loans[i].id === id) return loans[i];
    return null;
  }
  function fmtDur(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    if (h) return h + '시간 ' + m + '분';
    if (m) return m + '분 ' + pad2(ss) + '초';
    return ss + '초';
  }
  function ensureToday(l) {
    var t = todayISO();
    if (l.todayDate !== t) { l.todayDate = t; l.todaySec = 0; }
    if (typeof l.readSec !== 'number') l.readSec = 0;
    if (typeof l.todaySec !== 'number') l.todaySec = 0;
  }
  function challengeInfo(l) {
    var start = parseISO(l.start);
    var now = new Date();
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var day = start ? Math.floor((base - start) / 86400000) + 1 : 1;
    if (day < 1) day = 1;
    var pct = clampPct(l.progress);
    var elapsedPct = Math.max(0, Math.min(100, (day / 14) * 100));
    var note;
    if (l.finished) note = '완독 기록이 저장되었습니다. 인증 카드로 남겨 보세요.';
    else if (day > 14 && pct < 100) note = '14일이 지났습니다. 반납일을 확인하고 완독 기록을 남겨 보세요.';
    else if (pct >= 100) note = '100% 읽었습니다. ‘완독’을 눌러 인증 카드를 만들어 보세요.';
    else note = '완독까지 ' + Math.max(0, 15 - day) + '일 남았습니다.';
    return { day: day, pct: pct, elapsedPct: elapsedPct, note: note };
  }

  function updateTimerUI(id) {
    var card = document.querySelector('.loan-item[data-loan="' + id + '"]');
    var l = loanById(id);
    if (!card || !l) return;
    var clock = card.querySelector('.timer-clock');
    if (clock) clock.textContent = '오늘 ' + fmtDur(l.todaySec) + ' · 누적 ' + fmtDur(l.readSec);
    var btn = card.querySelector('[data-act="timer"]');
    if (btn) {
      var on = timer.id === id;
      btn.textContent = on ? '일시정지' : '독서 시작';
      btn.classList.toggle('is-running', on);
    }
  }
  function startTimer(id) {
    pauseTimer();
    var l = loanById(id);
    if (!l) return;
    ensureToday(l);
    timer.id = id;
    timer.handle = setInterval(function () {
      var x = loanById(id);
      if (!x) { pauseTimer(); return; }
      ensureToday(x);
      x.todaySec += 1;
      x.readSec += 1;
      if (x.todaySec % 5 === 0) write(STORE.loans, loans);
      updateTimerUI(id);
      if (current && timer.id === id) refreshReaderLoanBar();
    }, 1000);
    write(STORE.loans, loans);
    updateTimerUI(id);
  }
  function pauseTimer() {
    if (timer.handle) { clearInterval(timer.handle); timer.handle = null; }
    var id = timer.id;
    if (id) {
      var l = loanById(id);
      if (l) ensureToday(l);
      write(STORE.loans, loans);
      timer.id = null;
      updateTimerUI(id);
    }
  }
  window.addEventListener('beforeunload', function () {
    if (timer.handle) { clearInterval(timer.handle); timer.handle = null; timer.id = null; write(STORE.loans, loans); }
  });

  function loanCardHTML(l) {
    var dd = l.returned ? { label: '반납 완료', cls: 'done' } : ddayInfo(l.due);
    var pct = clampPct(l.progress);
    var ch = challengeInfo(l);
    var running = timer.id === l.id;
    return '<article class="loan-item' + (l.returned ? ' is-done' : '') + (l.finished ? ' is-finished' : '') + '" data-loan="' + esc(l.id) + '">' +
      '<div class="loan-item-main">' +
        '<div class="loan-item-head">' +
          '<strong>' + esc(l.title) + '</strong>' +
          (l.finished ? '<span class="finish-flag">완독</span>' : '') +
          '<span class="dday ' + dd.cls + '">' + dd.label + '</span>' +
        '</div>' +
        '<p class="loan-item-meta">' + esc(l.lib || '도서관 미입력') + '</p>' +
        '<p class="loan-item-dates">대출 ' + fmtDate(l.start) + ' · 반납 예정 ' + fmtDate(l.due) +
          (l.returned ? ' · 반납 완료 ' + fmtDate(l.returnedAt) : '') + '</p>' +
        (l.memo ? '<p class="loan-memo">' + esc(l.memo) + '</p>' : '') +
        '<div class="loan-progress" aria-label="읽은 진행률 ' + pct + '%"><span style="width:' + pct + '%"></span><em>' + pct + '%</em></div>' +

        '<div class="challenge">' +
          '<div class="challenge-head"><span>14일 완독 챌린지</span><em>' +
            (l.finished ? '완독 · ' + ch.day + '일차' : ch.day + '일차 · ' + pct + '% 읽음') + '</em></div>' +
          '<div class="challenge-bar" aria-hidden="true">' +
            '<span class="challenge-fill" style="width:' + pct + '%"></span>' +
            '<i class="challenge-mark" style="left:' + ch.elapsedPct.toFixed(1) + '%" title="14일 중 ' + ch.day + '일째"></i>' +
          '</div>' +
          '<p class="challenge-note">' + ch.note + '</p>' +
        '</div>' +

        '<div class="loan-timer">' +
          '<button type="button" class="timer-btn' + (running ? ' is-running' : '') + '" data-act="timer">' +
            (running ? '일시정지' : '독서 시작') + '</button>' +
          '<span class="timer-clock">오늘 ' + fmtDur(l.todaySec) + ' · 누적 ' + fmtDur(l.readSec) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="loan-item-actions">' +
        (l.returned ? '' : '<button type="button" class="loan-act" data-act="edit">수정</button>') +
        (l.finished ? '' : '<button type="button" class="loan-act" data-act="finish">완독</button>') +
        '<button type="button" class="loan-act" data-act="cert">인증 카드 저장</button>' +
        '<button type="button" class="loan-act" data-act="certshare">인증 카드 공유</button>' +
        (l.returned
          ? '<button type="button" class="loan-act" data-act="undo">반납 취소</button>'
          : '<button type="button" class="loan-act primary" data-act="return">반납 완료</button>') +
        '<button type="button" class="loan-act danger" data-act="delete">삭제</button>' +
      '</div>' +
    '</article>';
  }

  function renderLoans() {
    var act = activeLoans(), done = doneLoans();
    $('#loanActiveCount').textContent = String(act.length);
    $('#loanDoneCount').textContent = String(done.length);
    $('#loanActiveList').innerHTML = act.map(loanCardHTML).join('');
    $('#loanDoneList').innerHTML = done.map(loanCardHTML).join('');
    $('#loanActiveEmpty').hidden = act.length !== 0;
    $('#loanDoneEmpty').hidden = done.length !== 0;
    var soon = act.length ? ddayInfo(act[0].due).label : '';
    $('#loansSummary').textContent = act.length
      ? '대출 중 ' + act.length + '권 · 가장 급한 반납 ' + soon
      : '대출 중인 책이 없습니다.';
    bindLoanActions();
    renderRecommendations();
    updateLoanTabCount();
  }

  function bindLoanActions() {
    $$('.loan-item').forEach(function (card) {
      card.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-act]');
        if (!btn) return;
        var id = card.dataset.loan;
        var l = loans.filter(function (x) { return x.id === id; })[0];
        if (!l) return;
        var act = btn.dataset.act;
        if (act === 'edit') editLoan(l);
        else if (act === 'timer') {
          if (timer.id === l.id) pauseTimer();
          else startTimer(l.id);
        }
        else if (act === 'finish') {
          if (timer.id === l.id) pauseTimer();
          l.finished = true;
          l.finishedAt = todayISO();
          l.progress = 100;
          write(STORE.loans, loans);
          renderLoans();
          toast('“' + l.title + '” 완독! 인증 카드를 만들어 보세요.');
        }
        else if (act === 'cert') saveCertificate(l);
        else if (act === 'certshare') shareCertificate(l);
        else if (act === 'return') {
          if (timer.id === l.id) pauseTimer();
          l.returned = true;
          l.returnedAt = todayISO();
          write(STORE.loans, loans);
          renderLoans();
          toast('“' + l.title + '”을 반납 완료로 기록했습니다.');
        } else if (act === 'undo') {
          l.returned = false;
          delete l.returnedAt;
          write(STORE.loans, loans);
          renderLoans();
          toast('반납 기록을 되돌렸습니다.');
        } else if (act === 'delete') {
          if (!window.confirm('“' + l.title + '” 대출 기록을 삭제할까요? 되돌릴 수 없습니다.')) return;
          if (timer.id === id) pauseTimer();
          loans = loans.filter(function (x) { return x.id !== id; });
          write(STORE.loans, loans);
          if (loanEditing === id) resetLoanForm();
          renderLoans();
          toast('대출 기록을 삭제했습니다.');
        }
      });
    });
  }

  function editLoan(l) {
    loanEditing = l.id;
    $('#loanId').value = l.id;
    $('#loanTitle').value = l.title || '';
    $('#loanLib').value = l.lib || '';
    $('#loanStart').value = l.start || todayISO();
    $('#loanDue').value = l.due || addDaysISO($('#loanStart').value, LOAN_DAYS);
    $('#loanProgress').value = clampPct(l.progress);
    $('#loanMemo').value = l.memo || '';
    $('#loanSave').textContent = '수정 저장';
    $('#loanCancel').hidden = false;
    $('#loanForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { $('#loanTitle').focus({ preventScroll: true }); }, 260);
  }

  function resetLoanForm() {
    loanEditing = null;
    $('#loanId').value = '';
    $('#loanForm').reset();
    $('#loanStart').value = todayISO();
    $('#loanDue').value = addDaysISO($('#loanStart').value, LOAN_DAYS);
    $('#loanProgress').value = '0';
    $('#loanSave').textContent = '대출함에 저장';
    $('#loanCancel').hidden = true;
  }

  $('#loanCancel').addEventListener('click', function () { resetLoanForm(); });

  $('#loanStart').addEventListener('change', function () {
    var start = this.value || todayISO();
    if (!$('#loanDue').value) $('#loanDue').value = addDaysISO(start, LOAN_DAYS);
  });

  $('#loanForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('#loanTitle').value.trim();
    if (!title) {
      toast('책 제목을 먼저 입력해 주세요.');
      $('#loanTitle').focus();
      return;
    }
    var start = $('#loanStart').value || todayISO();
    var due = $('#loanDue').value || addDaysISO(start, LOAN_DAYS);
    var rec = {
      title: title,
      lib: $('#loanLib').value.trim() || '직접 입력',
      start: start,
      due: due,
      progress: clampPct($('#loanProgress').value),
      memo: $('#loanMemo').value.trim(),
      readSec: 0,
      todaySec: 0,
      todayDate: todayISO(),
      finished: false
    };
    if (loanEditing) {
      var idx = -1;
      for (var i = 0; i < loans.length; i++) if (loans[i].id === loanEditing) idx = i;
      if (idx > -1) {
        rec.id = loans[idx].id;
        rec.returned = !!loans[idx].returned;
        rec.returnedAt = loans[idx].returnedAt;
        rec.createdAt = loans[idx].createdAt;
        rec.readSec = loans[idx].readSec || 0;
        rec.todaySec = loans[idx].todaySec || 0;
        rec.todayDate = loans[idx].todayDate || todayISO();
        rec.finished = !!loans[idx].finished;
        rec.finishedAt = loans[idx].finishedAt;
        loans[idx] = rec;
      }
      toast('대출 기록을 수정했습니다.');
    } else {
      rec.id = 'l' + Date.now() + Math.random().toString(36).slice(2, 6);
      rec.returned = false;
      rec.createdAt = Date.now();
      loans.push(rec);
      toast('“' + title + '”을(를) 대출함에 담았습니다.');
    }
    write(STORE.loans, loans);
    resetLoanForm();
    renderLoans();
  });

  /* ---------------------------------------------------------- 빌린 책 기반 추천 */
  function findAnchorBook(title) {
    var t = normalize(title);
    if (!t) return null;
    for (var i = 0; i < DATA.length; i++) if (normalize(DATA[i].title) === t) return DATA[i];
    for (var j = 0; j < DATA.length; j++) {
      var bt = normalize(DATA[j].title);
      if (bt.length > 1 && (bt.indexOf(t) > -1 || t.indexOf(bt) > -1)) return DATA[j];
    }
    return null;
  }

  function similarTo(anchor, loanTitle) {
    var chosen = [], seen = {};
    function push(b, reason) {
      if (!b || seen[b.id]) return;
      if (anchor && b.id === anchor.id) return;
      seen[b.id] = 1;
      chosen.push({ b: b, reason: reason });
    }
    if (anchor) {
      var scored = DATA.filter(function (b) { return b.id !== anchor.id; }).map(function (b) {
        var shared = (b.tags || []).filter(function (t) { return (anchor.tags || []).indexOf(t) > -1; });
        var score = 0;
        if (b.cat === anchor.cat) score += 3;
        if (anchor.best && b.best && b.best.field === anchor.best.field) score += 2;
        score += shared.length * 2;
        if (anchor.kind === b.kind) score += 1;
        if (anchor.cat === b.cat && (b.genre || '') === (anchor.genre || '')) score += 1;
        return { b: b, score: score, shared: shared };
      }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; });
      scored.slice(0, 4).forEach(function (x) {
        var reason;
        if (x.shared.length) reason = '같은 키워드 · ' + x.shared.slice(0, 2).join(', ');
        else if (x.b.cat === anchor.cat) reason = '같은 분야 · ' + (x.b.genre || '문학') + ((x.b.tags && x.b.tags[0]) ? ' · ' + x.b.tags[0] : '');
        else reason = '비슷한 분위기의 책';
        push(x.b, reason);
      });
    } else {
      var q = normalize(loanTitle);
      DATA.forEach(function (b) {
        if (q && searchText(b).indexOf(q) > -1) push(b, '제목·키워드가 비슷한 책');
      });
    }
    if (chosen.length < 3) {
      BEST.forEach(function (b) { push(b, '지금 가장 많이 읽히는 책'); });
      DATA.forEach(function (b) { push(b, '함께 읽으면 좋은 책'); });
    }
    return chosen.slice(0, 4);
  }

  function recCardHTML(p) {
    var b = p.b;
    var c = coverFor(DATA.indexOf(b));
    return '<article class="rec-card">' +
      '<button type="button" class="rec-cover" data-rec-open="' + b.id + '" style="--c1:' + c[0] + ';--c2:' + c[1] + '" aria-label="' + b.title + ' 상세 보기">' +
        '<span class="rec-genre">' + (b.genre || '') + '</span>' +
        '<span class="rec-title">' + b.title + '</span>' +
        '<span class="rec-author">' + b.author + '</span>' +
      '</button>' +
      '<div class="rec-body">' +
        '<h5>' + b.title + '</h5>' +
        '<p class="rec-meta">' + b.author + '</p>' +
        '<p class="rec-reason">' + p.reason + '</p>' +
        '<div class="rec-actions">' +
          '<button type="button" class="rec-btn" data-rec-open="' + b.id + '">상세 보기</button>' +
          '<a class="rec-btn ghost" href="https://ebook.kyobobook.co.kr/dig/pnd/welcome" target="_blank" rel="noopener">교보 전자도서관</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderRecommendations() {
    var box = $('#loanRecs');
    if (!box) return;
    if (!loans.length) { box.hidden = true; return; }
    var latest = loans.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); })[0];
    var anchor = findAnchorBook(latest.title);
    var picks = similarTo(anchor, latest.title);
    if (picks.length < 3) { box.hidden = true; return; }
    $('#recsLead').textContent = '《' + latest.title + '》와 비슷한 느낌의 책 ' + picks.length + '권을 골랐습니다.';
    $('#recsGrid').innerHTML = picks.map(recCardHTML).join('');
    box.hidden = false;
  }

  $('#recsGrid').addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-rec-open]');
    if (!el) return;
    var b = bookById(el.dataset.recOpen);
    if (!b) return;
    if (b.kind === 'full') openReader(b); else openSheet(b, false);
  });

  /* ---------------------------------------------------------- 완독 인증 카드 */
  function certFileName(l) {
    return '열린서재_완독인증_' + String(l.title || '책').replace(/[\\/:*?"<>|]/g, '').slice(0, 30) + '.png';
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    var chars = String(text || '').split('');
    var lines = [], line = '';
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = chars[i];
        if (lines.length === maxLines) break;
      } else line = test;
    }
    if (line && lines.length < maxLines) lines.push(line);
    if (lines.length === maxLines && chars.join('').length > lines.join('').length) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
    }
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function makeCertCanvas(l) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var serif = '"Noto Serif KR","Nanum Myeongjo",Batang,serif';
    var sans = '"Noto Sans KR","Apple SD Gothic Neo",sans-serif';

    ctx.fillStyle = '#f7f2e7'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(240,227,201,.55)';
    ctx.beginPath(); ctx.arc(W - 120, 120, 260, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#173e33'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.strokeStyle = '#cdbfa5'; ctx.lineWidth = 2; ctx.strokeRect(66, 66, W - 132, H - 132);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#173e33'; ctx.font = '600 22px ' + sans;
    ctx.fillText('열린서재 · OPEN SHELF LIBRARY', W / 2, 148);
    ctx.fillStyle = '#a97f3f'; ctx.font = '700 30px ' + serif;
    ctx.fillText(l.finished ? '완독 인증서' : '독서 기록 카드', W / 2, 232);

    var anchor = findAnchorBook(l.title);
    var author = anchor ? anchor.author : '';
    var size = l.title.length > 18 ? 52 : l.title.length > 12 ? 62 : 74;
    ctx.fillStyle = '#173e33'; ctx.font = '700 ' + size + 'px ' + serif;
    var tl = wrapCanvasText(ctx, l.title, W - 300, 2);
    var ty = 352;
    tl.forEach(function (line, i) { ctx.fillText(line, W / 2, ty + i * (size + 16)); });
    var blockBottom = ty + (tl.length - 1) * (size + 16);
    if (author) {
      ctx.fillStyle = '#78746a'; ctx.font = '400 27px ' + sans;
      ctx.fillText(author, W / 2, blockBottom + 52);
      blockBottom += 52;
    }

    var dividerY = Math.max(556, blockBottom + 48);
    ctx.strokeStyle = '#cdbfa5'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(220, dividerY); ctx.lineTo(W - 220, dividerY); ctx.stroke();
    var oy = dividerY + 46;
    ctx.strokeStyle = '#a97f3f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 62, oy); ctx.lineTo(W / 2 - 24, oy);
    ctx.moveTo(W / 2 + 24, oy); ctx.lineTo(W / 2 + 62, oy); ctx.stroke();
    ctx.fillStyle = '#a97f3f';
    ctx.save(); ctx.translate(W / 2, oy); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore();

    var statsY = dividerY + 112;
    var stats = [
      ['완독일', fmtDate(l.finishedAt || todayISO())],
      ['총 독서 시간', (l.readSec ? fmtDur(l.readSec) : '기록 전')],
      ['읽은 진행률', clampPct(l.progress) + '%']
    ];
    stats.forEach(function (s, i) {
      var x = 270 + i * 270;
      ctx.fillStyle = '#948b7b'; ctx.font = '600 20px ' + sans; ctx.fillText(s[0], x, statsY);
      ctx.fillStyle = '#173e33'; ctx.font = '700 30px ' + serif; ctx.fillText(s[1], x, statsY + 44);
    });

    var boxY = dividerY + 208, boxH = 268;
    ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = '#e2d3b4'; ctx.lineWidth = 2;
    roundRect(ctx, 110, boxY, W - 220, boxH, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a97f3f'; ctx.font = '700 21px ' + sans;
    ctx.fillText('한줄평', W / 2, boxY + 52);
    var memo = (l.memo || '').trim() || (l.finished ? '끝까지 읽었습니다.' : '읽는 중입니다.');
    ctx.fillStyle = '#3e4b44'; ctx.font = '400 31px ' + serif;
    var ml = wrapCanvasText(ctx, '“' + memo + '”', W - 320, 3);
    ml.forEach(function (line, i) { ctx.fillText(line, W / 2, boxY + 118 + i * 48); });

    ctx.fillStyle = '#173e33'; ctx.font = '600 25px ' + serif;
    ctx.fillText('읽을 권리를, 모두에게.', W / 2, 1216);
    ctx.fillStyle = '#948b7b'; ctx.font = '400 18px ' + sans;
    ctx.fillText('열린서재에서 무료로 읽었습니다 · 개인정보를 담지 않습니다', W / 2, 1262);
    return cv;
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function withCertBlob(l, cb) {
    var cv = makeCertCanvas(l);
    if (cv.toBlob) cv.toBlob(cb, 'image/png');
    else {
      var data = cv.toDataURL('image/png').split(',')[1];
      var bin = atob(data), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      cb(new Blob([arr], { type: 'image/png' }));
    }
  }

  function saveCertificate(l) {
    withCertBlob(l, function (blob) {
      downloadBlob(blob, certFileName(l));
      toast('완독 인증 카드를 PNG로 저장했습니다.');
    });
  }

  function shareCertificate(l) {
    withCertBlob(l, function (blob) {
      var file = null;
      try { file = new File([blob], certFileName(l), { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: '《' + l.title + '》 완독 인증', text: '열린서재에서 완독했어요.' })
          .catch(function () { downloadBlob(blob, certFileName(l)); });
      } else {
        downloadBlob(blob, certFileName(l));
        toast('공유를 지원하지 않아 이미지로 저장했습니다.');
      }
    });
  }

  function updateLoanTabCount() {
    var el = $('#loanTabCount');
    if (!el) return;
    var n = activeLoans().length;
    el.textContent = String(n);
    el.hidden = n === 0;
  }

  function openLoansFor(title) {
    shelfSection.hidden = false;
    $('#shelfToggle').setAttribute('aria-expanded', 'true');
    state.shelfTab = 'loans';
    write(STORE.shelfTab, 'loans');
    $$('.tab').forEach(function (t) {
      var on = t.dataset.shelf === 'loans';
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    resetLoanForm();
    if (title) $('#loanTitle').value = title;
    renderShelf();
    setTimeout(function () {
      shelfSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('#loanTitle').focus({ preventScroll: true });
    }, 80);
  }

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
  var sumCount = DATA.filter(function (b) { return b.kind === 'summary' && !b.best; }).length;
  var bestCount = DATA.filter(function (b) { return !!b.best; }).length;
  $('#statFull').textContent = fullCount;
  $('#statSummary').textContent = sumCount;
  if ($('#statBest')) $('#statBest').textContent = bestCount;

  // 저장된 서재 탭 반영
  $$('.tab').forEach(function (t) {
    var on = t.dataset.shelf === state.shelfTab;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });

  resetLoanForm();
  updateLoanTabCount();
  renderPicks();
  render();
  applyKyoboLinks(document);
})();
