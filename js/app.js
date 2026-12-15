(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 저장 (브라우저에만, 실패해도 괜찮게) ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('mallang-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('mallang-' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var todayKey = (function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })();

  /* ---------- 토끼 ---------- */
  var bunny = $('#bunny');
  bunny.innerHTML = window.bunnySVG({ id: 'main' });

  var bubble = $('#bubble'), sayEl = $('#say');
  var sayTimer;
  function say(text) {
    clearTimeout(sayTimer);
    bubble.classList.add('fade');
    sayTimer = setTimeout(function () { sayEl.textContent = text; bubble.classList.remove('fade'); }, 280);
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  var pats = [
    '딱 5분만 같이 해 볼까?',
    '완벽하지 않아도 시작하면 된 거야',
    '여기 들어온 것도 이미 시작이야',
    '어제보다 한 줄만 더',
    '힘들면 잠깐 기대도 돼',
    '작게 쪼개면 다 할 수 있어',
    '할 수 있는 만큼이 오늘의 최선이야',
    '천천히 가도 멈추지만 않으면 돼',
    '너 생각보다 잘하고 있어',
    '오늘의 너는 오늘만큼만 하면 돼'
  ];
  function greet() {
    var h = new Date().getHours();
    var t = store.get('tomorrow', null);
    if (t && t.date !== todayKey && t.text) return '어제 정해 둔 거 기억나? "' + t.text + '" 이것부터 해 볼까?';
    if (h < 5) return '늦게까지 고생 많아. 무리하진 말자';
    if (h < 11) return '좋은 아침. 천천히 시작해도 돼';
    if (h < 14) return '점심 먹고 나면 졸린 게 당연해';
    if (h < 18) return '오후는 원래 늘어지는 시간이야';
    if (h < 22) return '오늘도 여기까지 왔네';
    return '밤이야. 조금만 하고 푹 자자';
  }
  say(greet());

  bunny.addEventListener('click', function () {
    bunny.classList.remove('squish'); void bunny.offsetWidth;
    bunny.classList.add('squish', 'wiggle');
    setTimeout(function () { bunny.classList.remove('wiggle'); }, 650);
    say(pick(pats));
  });
  // 가끔 혼자 귀를 움찔
  setInterval(function () {
    if (document.hidden) return;
    bunny.classList.add('wiggle');
    setTimeout(function () { bunny.classList.remove('wiggle'); }, 500);
  }, 9000);

  /* ---------- 날짜 ---------- */
  (function () {
    var d = new Date();
    var days = ['일', '월', '화', '수', '목', '금', '토'];
    $('#today').textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + days[d.getDay()] + '요일';
  })();

  /* ---------- 솜뭉치 ---------- */
  function pomData() { var p = store.get('poms', null); return p && p.date === todayKey ? p : { date: todayKey, n: 0 }; }
  function drawPoms(animateLast) {
    var p = pomData(), box = $('#poms');
    box.innerHTML = '';
    for (var i = 0; i < p.n; i++) {
      var s = document.createElement('span'); s.className = 'pom';
      if (!(animateLast && i === p.n - 1)) s.style.animation = 'none';
      box.appendChild(s);
    }
    $('#pomCount').textContent = p.n;
  }
  function addPom() { var p = pomData(); p.n++; store.set('poms', p); drawPoms(true); }
  drawPoms();

  /* ---------- 화면 전환 ---------- */
  var current = 'home';
  function show(id) {
    if (current === 'timer' && id !== 'timer') stopTimer();
    $$('.view').forEach(function (v) { v.classList.toggle('is-on', v.id === id); });
    document.body.classList.toggle('in-flow', id !== 'home');
    current = id;
    if (id === 'lazy') resetLazy();
    if (id === 'tired') resetTired();
    if (id === 'lost') { drawDump(); $('#picked').hidden = true; }
    if (id === 'home') { say(pick(pats)); requestAnimationFrame(drawThread); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]');
    if (b) { show(b.getAttribute('data-go')); }
    var n = e.target.closest('[data-next]');
    if (n) { stopBreath(); n.closest('.card').hidden = true; $('#' + n.getAttribute('data-next')).hidden = false; }
  });

  /* ---------- 첫 화면 실: 토끼에서 세 갈래로 ---------- */
  function drawThread() {
    var home = $('#home'), svg = $('#thread');
    if (!home.classList.contains('is-on')) return;
    var hb = home.getBoundingClientRect();
    var ab = $('.ask').getBoundingClientRect();
    var pts = [{ x: hb.width / 2, y: ab.bottom - hb.top + 2 }];
    $$('.mood').forEach(function (m) {
      var r = m.getBoundingClientRect();
      pts.push({ x: r.left - hb.left + r.width / 2, y: r.top - hb.top + r.height / 2 });
    });
    var d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var dy = (b.y - a.y), dx = (b.x - a.x);
      var c1x = a.x + dx * 0.1 + (i % 2 ? 40 : -40), c1y = a.y + dy * 0.6 + 40;
      var c2x = b.x - dx * 0.5, c2y = b.y - dy * 0.1 - 60;
      d += ' C' + c1x + ' ' + c1y + ' ' + c2x + ' ' + c2y + ' ' + b.x + ' ' + b.y;
    }
    svg.innerHTML = '<path d="' + d + '"/>';
  }
  window.addEventListener('resize', drawThread);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawThread);
  setTimeout(drawThread, 300);

  /* ---------- 하기 싫을 때 ---------- */
  var lazyTask = '', lazyMin = 5;
  function resetLazy() {
    lazyTask = ''; $('#lazyTime').hidden = true;
    $$('#tiny .chip').forEach(function (c) { c.classList.remove('is-pick'); });
    say('하기 싫은 거 당연해. 그래도 아주 조금만');
  }
  function chooseTiny(text) {
    lazyTask = text;
    $('#lazyChosen').textContent = text;
    $('#lazyTime').hidden = false;
    say('좋아, 이거면 금방이야');
    setTimeout(function () { $('#lazyTime').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
  }
  $$('#tiny .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#tiny .chip').forEach(function (x) { x.classList.toggle('is-pick', x === c); });
      chooseTiny(c.textContent);
    });
  });
  $('#tinyOwn').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = this.querySelector('input').value.trim();
    if (!v) return;
    $$('#tiny .chip').forEach(function (x) { x.classList.remove('is-pick'); });
    chooseTiny(v); this.querySelector('input').value = '';
  });
  $$('#lazyTime [data-min]').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#lazyTime [data-min]').forEach(function (x) { x.classList.toggle('is-pick', x === c); });
      lazyMin = +c.getAttribute('data-min');
    });
  });
  $('#lazyGo').addEventListener('click', function () { startTimer(lazyMin, lazyTask, 'focus'); });

  /* ---------- 피곤할 때 ---------- */
  var breathRun = null;
  function resetTired() {
    stopBreath();
    $('#tiredBreath').hidden = false;
    ['#tiredBody', '#tiredLight', '#tiredRest'].forEach(function (s) { $(s).hidden = true; });
    $$('#bodyChecks .chip').forEach(function (c) { c.classList.remove('is-pick'); });
    $('#breathText').textContent = '준비되면 눌러 줘';
    $('#breathGo').textContent = '같이 숨쉬기';
    say('많이 피곤했구나. 잠깐 쉬어 가자');
  }
  function setBreath(scale, secs) {
    var blob = $('.breath-blob');
    blob.style.transitionDuration = secs + 's';
    blob.style.transform = 'scale(' + scale + ')';
    bunny.style.transition = 'transform ' + secs + 's cubic-bezier(.45,0,.4,1)';
    bunny.style.transform = 'scale(' + (1 + (scale - 1) * 0.08) + ')';
  }
  function stopBreath() {
    if (breathRun) { clearTimeout(breathRun.t); clearInterval(breathRun.i); breathRun = null; }
    document.body.classList.remove('breathing');
    bunny.style.transform = ''; bunny.style.transition = '';
    var blob = $('.breath-blob'); if (blob) blob.style.transform = '';
  }
  $('#breathGo').addEventListener('click', function () {
    stopBreath();
    document.body.classList.add('breathing');
    var steps = [['들이쉬고', 4, 1.7], ['멈추고', 4, 1.7], ['내쉬고', 6, 1]];
    var round = 0, si = 0, txt = $('#breathText');
    breathRun = {};
    function step() {
      if (si === steps.length) { si = 0; round++; }
      if (round === 3) {
        stopBreath();
        txt.textContent = '잘했어';
        say('조금 가벼워졌지?');
        breathRun = { t: setTimeout(function () { $('#tiredBreath').hidden = true; $('#tiredBody').hidden = false; }, 1200) };
        return;
      }
      var s = steps[si], left = s[1];
      setBreath(s[2], s[1]);
      txt.textContent = s[0] + ' ' + left;
      clearInterval(breathRun.i);
      breathRun.i = setInterval(function () { left--; if (left > 0) txt.textContent = s[0] + ' ' + left; }, 1000);
      si++;
      breathRun.t = setTimeout(step, s[1] * 1000);
    }
    say('토끼 따라서 천천히');
    step();
  });
  $$('#bodyChecks .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      c.classList.toggle('is-pick');
      var n = $$('#bodyChecks .is-pick').length;
      if (c.classList.contains('is-pick')) say(n >= 3 ? '와, 벌써 ' + n + '개나 했어' : '좋아, 잘했어');
    });
  });
  $('#lightStudy').addEventListener('click', function () {
    $('#tiredBody').hidden = true; $('#tiredLight').hidden = false;
    say('머리 덜 쓰는 걸로 골라 봐');
  });
  $$('#lightList .chip').forEach(function (c) {
    c.addEventListener('click', function () { startTimer(10, c.textContent, 'focus'); });
  });
  $('#napGo').addEventListener('click', function () { startTimer(20, '20분 낮잠', 'nap'); });
  $('#restGo').addEventListener('click', function () {
    $('#tiredBody').hidden = true; $('#tiredRest').hidden = false;
    var t = store.get('tomorrow', null);
    $('#tomorrowSaved').textContent = t && t.date === todayKey ? '적어 둔 것: ' + t.text : '';
    say('오늘 쉬는 건 내일을 위한 거야');
  });
  $('#tomorrowForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#tomorrowInput').value.trim(); if (!v) return;
    store.set('tomorrow', { text: v, date: todayKey });
    $('#tomorrowInput').value = '';
    $('#tomorrowSaved').textContent = '적어 둔 것: ' + v;
    say('내일 들어오면 알려 줄게. 잘 자');
  });

  /* ---------- 뭘 해야 할지 모를 때 ---------- */
  var dump = store.get('dump', []);
  var chosenIdx = -1;
  function saveDump() { store.set('dump', dump); }
  function drawDump() {
    var ul = $('#dump'); ul.innerHTML = '';
    dump.forEach(function (it, i) {
      var li = document.createElement('li');
      if (i === chosenIdx) li.className = 'is-chosen';
      var span = document.createElement('span'); span.textContent = it.t;
      var u = document.createElement('button'); u.className = 'tag t-u' + (it.u ? ' on' : ''); u.textContent = '급해';
      var q = document.createElement('button'); q.className = 'tag t-q' + (it.q ? ' on' : ''); q.textContent = '금방';
      var x = document.createElement('button'); x.className = 'x'; x.setAttribute('aria-label', '지우기');
      u.onclick = function () { it.u = !it.u; saveDump(); drawDump(); };
      q.onclick = function () { it.q = !it.q; saveDump(); drawDump(); };
      x.onclick = function () { dump.splice(i, 1); chosenIdx = -1; $('#picked').hidden = true; saveDump(); drawDump(); };
      li.appendChild(span); li.appendChild(u); li.appendChild(q); li.appendChild(x);
      ul.appendChild(li);
    });
    $('#pickGo').hidden = dump.length < 1;
  }
  $('#dumpForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#dumpInput').value.trim(); if (!v) return;
    dump.push({ t: v, u: false, q: false }); saveDump();
    $('#dumpInput').value = '';
    drawDump();
    if (dump.length === 1) say('좋아, 계속 꺼내 봐');
    else if (dump.length === 5) say('많지? 적어 두면 머리가 좀 가벼워져');
  });
  function choose(exclude) {
    var best = -1, top = -1;
    dump.forEach(function (it, i) {
      if (i === exclude && dump.length > 1) return;
      var s = (it.u ? 2 : 0) + (it.q ? 1 : 0) + Math.random() * 0.9;
      if (s > top) { top = s; best = i; }
    });
    return best;
  }
  function showPick(i) {
    chosenIdx = i; drawDump();
    $('#pickedText').textContent = dump[i].t;
    $('#picked').hidden = false;
    var it = dump[i];
    say(it.u && it.q ? '급하고 금방 끝나는 것부터!' : it.u ? '급한 것부터 치우자' : it.q ? '금방 끝나는 걸로 몸풀기' : '이걸로 시작해 보자');
    setTimeout(function () { $('#picked').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100);
  }
  $('#pickGo').addEventListener('click', function () { if (dump.length) showPick(choose(-1)); });
  $('#pickedAgain').addEventListener('click', function () { if (dump.length) showPick(choose(chosenIdx)); });
  $('#pickedStart').addEventListener('click', function () {
    if (chosenIdx < 0) return;
    startTimer(25, dump[chosenIdx].t, 'focus', chosenIdx);
  });

  /* ---------- 타이머 ---------- */
  function blobPath(cx, cy, r, wob, n, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 - Math.PI / 2;
      var rr = r + Math.sin(a * 3 + seed) * wob + Math.cos(a * 2 - seed) * wob * 0.6;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
        p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }
  var ringFg = $('#ringFg'), ringBg = $('#ringBg');
  var ringD = blobPath(120, 120, 98, 2.6, 12, 1.3);
  ringBg.setAttribute('d', ringD); ringFg.setAttribute('d', ringD);
  var ringLen = ringFg.getTotalLength();
  ringFg.style.strokeDasharray = ringLen;

  var tm = null, wakeLock = null;
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function startTimer(min, label, kind, dumpIdx) {
    stopTimer();
    tm = { total: min * 60, left: min * 60, end: Date.now() + min * 60000, paused: false, kind: kind, label: label, dumpIdx: dumpIdx };
    $('#timerLabel').textContent = label || '';
    $('#timerDone').hidden = true;
    $('#timerToggle').hidden = false; $('#timerToggle').textContent = '잠깐 멈춤';
    $('#timerBack').textContent = '그만하기';
    ringFg.style.transition = 'none'; ringFg.style.strokeDashoffset = 0;
    void ringFg.getBoundingClientRect(); ringFg.style.transition = '';
    $('#timeText').textContent = fmt(tm.left);
    show('timer');
    say(kind === 'nap' ? '푹 자. 시간 되면 깨워 줄게' : pick(['같이 해 보자', '시작한 게 제일 대단한 거야', '딱 이것만 생각하자']));
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; }).catch(function () {}); } catch (e) {}
    tm.iv = setInterval(tick, 250);
  }
  function tick() {
    if (!tm || tm.paused) return;
    tm.left = (tm.end - Date.now()) / 1000;
    $('#timeText').textContent = fmt(tm.left);
    ringFg.style.strokeDashoffset = (ringLen * (1 - Math.max(0, tm.left) / tm.total)).toFixed(1);
    document.title = fmt(tm.left) + ' · 말랑 study';
    if (tm.left <= tm.total / 2 && !tm.half && tm.total >= 300) { tm.half = true; say('벌써 반 왔어'); }
    if (tm.left <= 0) finish();
  }
  function finish() {
    clearInterval(tm.iv);
    chime();
    $('#timerToggle').hidden = true;
    $('#timerDone').hidden = false;
    $('#timerBack').textContent = '처음으로';
    document.title = '말랑 study';
    if (tm.kind === 'nap') {
      $('#doneText').textContent = '일어날 시간!';
      $('#doneSub').textContent = '물 한 잔 마시고 기지개 켜자.';
      $('#moreGo').textContent = '가볍게 10분';
      say('잘 잤어? 천천히 일어나');
    } else {
      addPom();
      if (tm.dumpIdx != null && dump[tm.dumpIdx]) { dump.splice(tm.dumpIdx, 1); saveDump(); chosenIdx = -1; }
      $('#doneText').textContent = '해냈다!';
      $('#doneSub').textContent = '솜뭉치 하나 모았어. 더 해도 되고, 여기서 멈춰도 돼.';
      $('#moreGo').textContent = '15분 더';
      say(pick(['진짜 해냈네', '봐, 시작하니까 되잖아', '이 정도면 오늘 충분히 멋져']));
      bunny.classList.add('wiggle'); setTimeout(function () { bunny.classList.remove('wiggle'); }, 700);
    }
    tm.finished = true;
    releaseWake();
  }
  function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; }
  function stopTimer() {
    if (tm) { clearInterval(tm.iv); if (!tm.finished && current === 'timer') say('여기까지 한 것도 한 거야'); }
    tm = null; document.title = '말랑 study'; releaseWake();
  }
  $('#timerToggle').addEventListener('click', function () {
    if (!tm) return;
    if (tm.paused) { tm.end = Date.now() + tm.left * 1000; tm.paused = false; this.textContent = '잠깐 멈춤'; say('다시 가 보자'); }
    else { tm.paused = true; this.textContent = '이어 하기'; say('쉬었다 해도 괜찮아'); }
  });
  $('#timerBack').addEventListener('click', function () { show('home'); });
  $('#moreGo').addEventListener('click', function () {
    if (tm && tm.kind === 'nap') { show('tired'); $('#tiredBreath').hidden = true; $('#tiredLight').hidden = false; return; }
    startTimer(15, tm ? tm.label : '', 'focus');
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && tm && !tm.paused) tick(); });

  function chime() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var ctx = new C();
      [[660, 0], [880, 0.18], [990, 0.36]].forEach(function (n) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, ctx.currentTime + n[1]);
        g.gain.linearRampToValueAtTime(0.18, ctx.currentTime + n[1] + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + n[1] + 1.2);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + n[1]); o.stop(ctx.currentTime + n[1] + 1.3);
      });
    } catch (e) {}
  }
})();
