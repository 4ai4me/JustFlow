// JustFlow — 목차 강조, 진행 막대, 글자 크기·테마, 코드 복사, 그림 크게 보기, 체크리스트 저장
(function () {
  var root = document.documentElement;

  // 테마: 자동 → 어둡게 → 밝게
  document.querySelector('.theme-btn').addEventListener('click', function () {
    var dark = root.dataset.theme === 'dark' ||
      (root.dataset.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    root.dataset.theme = dark ? 'light' : 'dark';
    localStorage.setItem('jf-theme', root.dataset.theme);
  });

  // 글자 크기 15~21px
  document.querySelectorAll('[data-font]').forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = parseFloat(getComputedStyle(root).fontSize);
      var next = Math.max(15, Math.min(21, cur + Number(b.dataset.font)));
      root.style.setProperty('--fs', next + 'px');
      localStorage.setItem('jf-font', next);
    });
  });

  // 목차 열고 닫기(좁은 화면)
  var menuBtn = document.querySelector('.menu-btn');
  var scrim = document.querySelector('.scrim');
  function setToc(open) {
    document.body.classList.toggle('toc-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    scrim.hidden = !open;
  }
  menuBtn.addEventListener('click', function () { setToc(!document.body.classList.contains('toc-open')); });
  scrim.addEventListener('click', function () { setToc(false); });
  document.querySelectorAll('.toc a').forEach(function (a) { a.addEventListener('click', function () { setToc(false); }); });

  // 읽기 진행 막대
  var bar = document.querySelector('.progress span');
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 지금 읽는 절을 목차에서 강조
  var links = {};
  document.querySelectorAll('.toc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var heads = Array.prototype.filter.call(document.querySelectorAll('.doc h2, .doc h3'), function (h) { return links[h.id]; });
  var current = null;
  function markActive() {
    var top = Math.max(120, innerHeight * 0.3), pick = heads[0];
    for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top - top <= 0) pick = heads[i]; else break; }
    if (pick && pick !== current) {
      if (current) links[current.id].classList.remove('active');
      links[pick.id].classList.add('active');
      current = pick;
      var a = links[pick.id], toc = document.querySelector('.toc');
      var r = a.getBoundingClientRect(), t = toc.getBoundingClientRect();
      if (r.top < t.top + 40 || r.bottom > t.bottom - 40) toc.scrollTop += r.top - t.top - t.height / 3;
    }
  }
  addEventListener('scroll', markActive, { passive: true });
  markActive();

  // 코드 복사
  document.querySelectorAll('.code .copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.closest('.code').querySelector('code').innerText;
      navigator.clipboard.writeText(text).then(function () {
        b.textContent = '복사됨'; b.classList.add('done');
        setTimeout(function () { b.textContent = '복사'; b.classList.remove('done'); }, 1600);
      });
    });
  });

  // 그림 크게 보기
  var lb = document.querySelector('.lightbox'), lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
  var lastFocus = null;
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  document.querySelectorAll('a.zoom').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      lastFocus = a;
      var img = a.querySelector('img');
      lbImg.src = a.href; lbImg.alt = img.alt; lbCap.textContent = img.alt;
      lb.hidden = false; document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    });
  });
  lb.addEventListener('click', function (e) { if (e.target !== lbImg) closeLb(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  // 체크리스트는 이 브라우저에만 저장
  document.querySelectorAll('.checklist input').forEach(function (c) {
    var key = 'jf-check-' + c.dataset.check;
    c.checked = localStorage.getItem(key) === '1';
    c.addEventListener('change', function () { localStorage.setItem(key, c.checked ? '1' : '0'); });
  });
})();
