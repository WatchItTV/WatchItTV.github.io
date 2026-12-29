/* Adsterra slots at random gaps. Ad code itself goes in adframe.html. */
(function () {
  // gapMin/gapMax: titles between two ads. maxPerPage: cap per screen. hideAtTier: 0 = everyone sees ads.
  var A = { width: 160, height: 300, gapMin: 5, gapMax: 10, maxPerPage: 6, hideAtTier: 0 };

  var css = document.createElement('style');
  css.textContent =
    '.adu{min-width:0}.row .adu{flex:0 0 var(--cw,160px);width:var(--cw,160px);scroll-snap-align:start}' +
    '.adbox{position:relative;overflow:hidden}.adbox iframe{position:absolute;top:0;left:0;border:0;transform-origin:0 0}' +
    '.adu p{margin:6px 0 0;font-size:11px;color:var(--mut)}.nogap .row>.adu{margin-right:12px}';
  document.head.appendChild(css);

  function fill(box) {
    var f = document.createElement('iframe'), s = box.clientWidth / A.width;
    f.title = 'Advertisement'; f.width = A.width; f.height = A.height; f.scrolling = 'no';
    // No allow-same-origin: ad code must never read your saved sign-in or bucket keys.
    f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
    f.style.transform = 'scale(' + s + ')';
    f.src = 'adframe.html';
    box.appendChild(f);
  }
  var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } });
  }, { rootMargin: '200px' }) : null;

  function slot() {
    var d = document.createElement('div');
    d.className = 'adu';
    d.innerHTML = '<div class="adbox" style="padding-top:' + (A.height / A.width * 100) + '%"></div><p>Advertisement</p>';
    return d;
  }

  function addSlots() {
    if (io) io.disconnect();
    if (S.q.trim() || S.view === 'account' || S.view === 'list') return;
    if (A.hideAtTier && S.rank >= A.hideAtTier) return;
    var count = 0;
    document.querySelectorAll('main .row, main .grid').forEach(function (box) {
      var h = box.classList.contains('row') && box.parentNode.previousElementSibling;
      var name = h ? h.textContent : S.view;
      if (name === 'Continue watching' || name === 'My List') return;
      // Seeded per visit, so ads stay put when the page redraws.
      var r = rng(hash(VISIT + 'ad' + name));
      var next = 2 + Math.floor(r() * A.gapMin);
      Array.prototype.slice.call(box.querySelectorAll(':scope > .card:not(.ad)')).forEach(function (card, i) {
        if (i !== next || count >= A.maxPerPage) return;
        var d = slot();
        box.insertBefore(d, card);
        var b = d.firstChild;
        if (io) io.observe(b); else fill(b);
        count++;
        next += A.gapMin + Math.floor(r() * (A.gapMax - A.gapMin + 1));
      });
    });
  }

  var originalRender = render;
  render = function () { originalRender(); addSlots(); };
})();
