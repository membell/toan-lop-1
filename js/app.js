/* Webapp: trang chủ, bài giảng, luyện tập, đề ôn. */
{
  const A = window.ART, Cn = window.C, LS = window.LESSONS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (t) => esc(Cn.fmt(t));
  const vn = (x) => x.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lưu tiến độ trên máy ---------- */
  const KEY = 'toan1-muop-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (fn) => { const d = load(); fn(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } };

  /* ---------- Giọng đọc ---------- */
  const Voice = (() => {
    const el = new Audio();
    el.preload = 'auto';
    let manifest = {};
    let pending = null;
    let muted = !!load().muted;
    const ready = window.AUDIO_MANIFEST
      ? Promise.resolve().then(() => { manifest = window.AUDIO_MANIFEST; })
      : fetch('audio/manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { manifest = m || {}; }).catch(() => {});
    const est = (t) => 900 + t.length * 65;
    const talk = (on) => document.body.classList.toggle('talking', on);

    function stop() {
      el.pause();
      if (window.speechSynthesis) speechSynthesis.cancel();
      if (pending) { const r = pending; pending = null; r(); }
      talk(false);
    }
    function fallback(spoken, done) {
      const ss = window.speechSynthesis;
      if (!ss || !window.SpeechSynthesisUtterance) { setTimeout(done, est(spoken)); return; }
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = 'vi-VN'; u.rate = 0.9;
      const v = ss.getVoices().find((x) => /^vi/i.test(x.lang));
      if (v) u.voice = v;
      u.onend = done;
      u.onerror = () => setTimeout(done, est(spoken));
      ss.speak(u);
    }
    async function say(text) {
      stop();
      await ready;
      const spoken = Cn.speak(text);
      return new Promise((res) => {
        pending = res;
        const done = () => { if (pending === res) { pending = null; talk(false); res(); } };
        if (muted) { setTimeout(done, est(spoken)); return; }
        talk(true);
        const f = manifest[spoken];
        if (!f) { fallback(spoken, done); return; }
        el.onended = done;
        el.onerror = () => fallback(spoken, done);
        el.src = 'audio/' + f;
        el.play().catch(() => { talk(false); setTimeout(done, est(spoken)); });
      });
    }
    function unlock() {
      el.src = 'audio/silent.mp3';
      el.play().catch(() => {});
    }
    function setMuted(m) { muted = m; save((d) => { d.muted = m; }); if (m) stop(); }
    return { say, stop, unlock, setMuted, get muted() { return muted; } };
  })();
  document.addEventListener('pointerdown', () => Voice.unlock(), { once: true });

  /* ---------- Âm hiệu ---------- */
  let actx = null;
  function tone(freqs, type, len) {
    if (Voice.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        const t = actx.currentTime + i * len * 0.8;
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + len + 0.05);
      });
    } catch (e) { /* không có WebAudio */ }
  }
  const ding = () => tone([660, 880, 1320], 'sine', 0.16);
  const buzz = () => tone([220, 180], 'triangle', 0.18);

  function burst() {
    if (reduced) return;
    const box = $('#confetti');
    const cols = ['#ff6b57', '#ffc93c', '#2f9bea', '#16a884', '#e8559b', '#7b5ce6'];
    box.innerHTML = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2, d = 120 + Math.random() * 160;
      return `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 80}px;--r:${Math.random() * 720}deg;background:${cols[i % cols.length]}"></i>`;
    }).join('');
    box.classList.remove('go'); void box.offsetWidth; box.classList.add('go');
  }

  /* ---------- Thanh trên ---------- */
  $('#brandCat').innerHTML = A.muop();
  const muteBtn = $('#muteBtn');
  const paintMute = () => {
    muteBtn.innerHTML = A.icon(Voice.muted ? 'mute' : 'speaker');
    muteBtn.setAttribute('aria-label', Voice.muted ? 'Bật tiếng' : 'Tắt tiếng');
    muteBtn.classList.toggle('off', Voice.muted);
  };
  muteBtn.addEventListener('click', () => { Voice.setMuted(!Voice.muted); paintMute(); });
  paintMute();

  const topicIx = (id) => Cn.TOPICS.findIndex((t) => t.id === id);
  const starsOf = (best) => (best == null ? 0 : best >= 0.9 ? 3 : best >= 0.7 ? 2 : 1);
  const starRow = (n) => `<span class="stars" aria-label="${n} sao">${[0, 1, 2].map((i) => `<svg class="${i < n ? 'on' : ''}" viewBox="0 0 100 100"><use href="#i-star"/></svg>`).join('')}</span>`;

  /* ---------- Trang chủ ---------- */
  const THUMB = {
    'cong-tru': () => `${A.obj('apple', '#ff5a4e')}<b>+</b>${A.obj('apple', '#8bd346')}`,
    'so-0': () => `<span class="th-dish"></span><b class="th-big">0</b>`,
    'lon-be': () => `<span class="th-tw" style="--h:40%"></span><span class="th-tw" style="--h:90%"></span><span class="th-tw" style="--h:60%"></span>`,
    'sap-xep': () => [2, 4, 6].map((n, i) => `<span class="th-card" style="--y:${(2 - i) * 8}px">${n}</span>`).join(''),
    'so-sanh': () => `<b class="th-big">7</b>${A.croc('>')}<b class="th-big">5</b>`,
    'chuoi': () => `<b class="th-txt">4 &lt; <i></i> &lt; 8</b>`,
    'o-trong': () => `<b class="th-txt"><i></i> + 5</b>`,
    'loi-van': () => A.objs('balloon', 3, ['#ff6b57', '#ffc93c', '#2f9bea']),
    'ba-so': () => `<b class="th-txt"><i></i>+<i></i>+<i></i></b>`,
  };

  function home() {
    const d = load();
    const tp = d.topics || {}, ls = d.lessons || {}, ex = d.exams || {};
    const next = Cn.TOPICS.find((t) => !ls[t.id]) || Cn.TOPICS.find((t) => starsOf(tp[t.id]) < 3) || Cn.TOPICS[0];
    const totalStars = Cn.TOPICS.reduce((a, t) => a + starsOf(tp[t.id]), 0);
    app.innerHTML = `
<section class="hero band">
  <div class="hero-txt">
    <h1>Ôn thi Toán lớp 1</h1>
    <p>Xem Mướp giảng từng dạng bài, luyện tập cho thật chắc, rồi làm 3 đề ôn cuối học kì I.</p>
    <div class="hero-btns">
      <a class="btn big" href="#hoc-${next.id}">${A.icon('play')} Học dạng ${topicIx(next.id) + 1}: ${esc(next.name)}</a>
      <a class="btn ghost" href="#de-1">Làm đề ôn</a>
    </div>
    <p class="tally"><svg viewBox="0 0 100 100"><use href="#i-star"/></svg> ${totalStars} / 27 sao luyện tập</p>
  </div>
  <div class="hero-pic">
    <button class="hello" id="hello" type="button"><span class="bub">Chào con! Bấm vào Mướp để nghe nhé.</span>${A.muop('wave')}</button>
  </div>
</section>
<section class="band path">
  <h2>9 dạng bài trong đề thi</h2>
  <ol class="stones">${Cn.TOPICS.map((t, i) => `
    <li class="stone" style="--c:${t.color}">
      <div class="thumb">${THUMB[t.id]()}</div>
      <div class="stone-body">
        <span class="num">Dạng ${i + 1}</span>
        <h3>${esc(t.name)}</h3>
        <div class="meta">${starRow(starsOf(tp[t.id]))}${ls[t.id] ? '<span class="seen">Đã xem bài giảng</span>' : ''}</div>
        <div class="acts"><a class="btn sm" href="#hoc-${t.id}">${A.icon('play')} Bài giảng</a><a class="btn sm alt" href="#luyen-${t.id}">Luyện tập · ${Cn.practiceFor(t.id).length} câu</a></div>
      </div>
    </li>`).join('')}
  </ol>
</section>
<section class="band exams">
  <h2>Đề ôn cuối học kì I</h2>
  <p class="lead">Mỗi đề 40 phút, 10 điểm, giống hệt đề trên giấy. Làm xong Mướp chấm điểm và chỉ cách làm câu sai.</p>
  <div class="sheets">${Cn.EXAMS.map((x) => `
    <a class="sheet" href="#de-${x.no}">
      <span class="sheet-no">${x.no}</span>
      <span class="sheet-t">Đề ôn tập số ${x.no}</span>
      <span class="sheet-s">7 bài · 40 phút</span>
      <span class="sheet-best">${ex[x.no] != null ? `Điểm cao nhất: <b>${vn(ex[x.no])}</b>` : 'Chưa làm'}</span>
    </a>`).join('')}
  </div>
</section>
<footer class="foot band"><p>Câu hỏi lấy từ Đề ôn tập số 1, 2, 3 và Phiếu luyện thêm các dạng hay sai (Toán lớp 1). Một số câu “bài thêm” được bổ sung cho dạng có ít câu. Tiến độ chỉ lưu trên máy này.</p></footer>`;
    $('#hello').addEventListener('click', () => Voice.say(Cn.PHRASES.hello));
  }

  /* ---------- Bài giảng ---------- */
  let cleanup = () => {};

  function lesson(id) {
    const t = Cn.TOPICS[topicIx(id)];
    const steps = LS[id];
    if (!t || !steps) return home();
    const n = topicIx(id) + 1;
    app.innerHTML = `
<section class="lesson band" style="--c:${t.color}">
  <div class="lhead"><a class="back" href="#home" aria-label="Về trang chủ">${A.icon('back')}</a><div><span class="num">Dạng ${n} · Bài giảng</span><h1>${esc(t.name)}</h1></div></div>
  <div class="stage" id="stage"><div class="scene" id="scene"></div>
    <button class="start-ov" id="startOv" type="button">${A.muop()}<span>${A.icon('play')} Xem bài giảng</span></button>
  </div>
  <div class="talk"><div class="talk-cat">${A.muop()}</div><p class="bubble" id="cap">Bấm “Xem bài giảng” để Mướp bắt đầu giảng nhé.</p></div>
  <div class="ctrl">
    <button class="cbtn" id="cPrev" type="button" aria-label="Bước trước">${A.icon('prev')}</button>
    <button class="cbtn main" id="cPlay" type="button" aria-label="Phát">${A.icon('play')}</button>
    <button class="cbtn" id="cNext" type="button" aria-label="Bước sau">${A.icon('next')}</button>
    <button class="cbtn" id="cAgain" type="button" aria-label="Nghe lại bước này">${A.icon('replay')}</button>
    <div class="dots" id="dots">${steps.map((_, i) => `<button type="button" data-k="${i}" aria-label="Bước ${i + 1}"></button>`).join('')}</div>
  </div>
  <div class="after" id="after" hidden>
    <p>Con xem xong bài giảng rồi! Giờ thử tự làm nhé.</p>
    <a class="btn big" href="#luyen-${id}">Luyện tập dạng ${n}</a>
    <button class="btn ghost" id="again" type="button">Xem lại từ đầu</button>
  </div>
</section>`;
    const stage = $('#stage'), scene = $('#scene'), cap = $('#cap');
    const P = { idx: 0, playing: false, token: 0, timers: [] };

    function makeStage(tk, instant) {
      const alive = () => tk === P.token;
      const ANIM = ['fly', 'eat', 'nudge', 'pulse', 'dup', 'look'];
      const s = {
        wait: (ms) => (instant ? Promise.resolve() : new Promise((r) => { P.timers.push(setTimeout(() => { if (alive()) r(); }, ms)); })),
        set: (h) => { scene.innerHTML = h; },
        q: (sel) => scene.querySelector(sel),
        qa: (sel) => [...scene.querySelectorAll(sel)],
        add: (h, sel) => { const p = sel ? scene.querySelector(sel) : scene; if (!p) return null; p.insertAdjacentHTML('beforeend', h); return p.lastElementChild; },
        on: (sel, c) => {
          const els = typeof sel === 'string' ? s.qa(sel) : [sel];
          els.forEach((e) => { if (!e) return; if (ANIM.includes(c)) e.classList.remove('settled'); e.classList.add(c); });
        },
        hi: (ex, idx) => s.qa(ex + ' .tk').forEach((t) => t.classList.toggle('hi', idx.includes(+t.dataset.i))),
        fill: (ex, i, v, cls) => {
          const t = s.q(`${ex} [data-i="${i}"]`);
          if (!t) return;
          t.textContent = A.fmtTok(String(v));
          t.classList.remove('try', 'ok', 'bad', 'pulse', 'settled');
          void t.offsetWidth;
          t.classList.add('filled', cls || 'ok');
        },
        sub: (ex, a, b, v) => s.add(`<i class="sub pop" style="grid-column:${a + 1}/${b + 2}">${v}</i>`, ex),
        count: async (sel, gap) => {
          const els = s.qa(sel);
          for (let k = 0; k < els.length; k++) {
            els[k].classList.add('counted');
            els[k].insertAdjacentHTML('beforeend', `<em class="cnt pop">${k + 1}</em>`);
            await s.wait(gap);
          }
        },
        move: async (card, slot) => {
          if (!card || !slot) return;
          const a = card.getBoundingClientRect();
          slot.appendChild(card);
          if (instant || reduced) return;
          const b = card.getBoundingClientRect();
          card.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(1.15)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,1.35,.5,1)' });
          await s.wait(650);
        },
        fence: (nl, v) => s.on(`${nl} [data-v="${v}"]`, 'fence'),
        hop: (nl, v, ok) => {
          const tok = s.q(nl + ' .nl-tok');
          const cells = s.qa(nl + ' .nl-c');
          const ix = cells.findIndex((c) => +c.dataset.v === v);
          tok.classList.remove('ok', 'bad', 'show', 'settled');
          tok.style.setProperty('--x', ix);
          void tok.offsetWidth;
          tok.classList.add('show', ok ? 'ok' : 'bad');
          tok.querySelector('em').textContent = v;
        },
        eqFill: async (sel, vals) => {
          const c = s.qa(sel + ' .eqc');
          for (let k = 0; k < c.length; k++) { c[k].textContent = vals[k]; c[k].classList.add('pop', 'filled'); await s.wait(450); }
        },
        cheer: () => { if (!instant) { burst(); ding(); } },
      };
      return s;
    }

    function paint() {
      $$('#dots button').forEach((b, i) => { b.classList.toggle('on', i === P.idx); b.classList.toggle('done', i < P.idx); });
      $('#cPlay').innerHTML = A.icon(P.playing ? 'pause' : 'play');
      $('#cPlay').setAttribute('aria-label', P.playing ? 'Tạm dừng' : 'Phát');
    }

    async function go(k) {
      k = Math.max(0, Math.min(steps.length - 1, k));
      P.token++;
      const tk = P.token;
      P.timers.forEach(clearTimeout); P.timers = [];
      Voice.stop();
      P.idx = k;
      $('#startOv').hidden = true;
      $('#after').hidden = true;
      paint();
      stage.classList.add('instant');
      scene.innerHTML = '';
      for (let i = 0; i < k; i++) {
        try { await steps[i].run(makeStage(tk, true)); } catch (e) { /* bỏ qua bước lỗi */ }
        if (tk !== P.token) return;
      }
      $$('*', scene).forEach((e) => e.classList.add('settled'));
      void scene.offsetWidth;
      stage.classList.remove('instant');
      cap.innerHTML = fmt(steps[k].say);
      cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop');
      const run = steps[k].run(makeStage(tk, false)).catch(() => {});
      await Promise.all([run, Voice.say(steps[k].say)]);
      if (tk !== P.token) return;
      if (k === steps.length - 1) {
        P.playing = false; paint();
        $('#after').hidden = false;
        save((d) => { d.lessons = d.lessons || {}; d.lessons[id] = true; });
        return;
      }
      if (P.playing) {
        await sleep(800);
        if (tk === P.token && P.playing) go(k + 1);
      }
    }

    $('#startOv').addEventListener('click', () => { P.playing = true; go(0); });
    $('#cPlay').addEventListener('click', () => {
      P.playing = !P.playing;
      if (P.playing) go($('#startOv').hidden ? P.idx : 0);
      else { Voice.stop(); paint(); }
    });
    $('#cPrev').addEventListener('click', () => go(P.idx - 1));
    $('#cNext').addEventListener('click', () => go(P.idx + 1));
    $('#cAgain').addEventListener('click', () => go(P.idx));
    $('#again').addEventListener('click', () => { P.playing = true; go(0); });
    $('#dots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.k); });
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(P.idx + 1);
      if (e.key === 'ArrowLeft') go(P.idx - 1);
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => { P.token++; P.timers.forEach(clearTimeout); document.removeEventListener('keydown', onKey); };
    paint();
  }

  /* ---------- Ô nhập và bàn phím số ---------- */
  function makePad(host, floating) {
    const pad = document.createElement('div');
    pad.className = 'pad' + (floating ? ' floating' : '');
    pad.hidden = floating;
    const nums = Array.from({ length: 11 }, (_, i) => `<button type="button" data-v="${i}" data-g="num">${i}</button>`).join('');
    pad.innerHTML = `<div class="pad-keys">${nums}
      <button type="button" data-v="+" data-g="op">+</button><button type="button" data-v="-" data-g="op">−</button>
      <button type="button" data-v=">" data-g="cmp">&gt;</button><button type="button" data-v="<" data-g="cmp">&lt;</button><button type="button" data-v="=" data-g="cmp">=</button>
      <button type="button" class="del" data-v="del" data-g="all">Xoá</button>
      ${floating ? '<button type="button" class="close" data-v="close" data-g="all">Xong</button>' : ''}</div>`;
    host.appendChild(pad);
    const P = { target: null, floating };
    pad.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !P.target) return;
      const { w, i } = P.target;
      if (b.dataset.v === 'close') { P.blur(); return; }
      if (b.dataset.v === 'del') { w.set(i, null); return; }
      const v = b.dataset.g === 'num' ? +b.dataset.v : b.dataset.v;
      w.set(i, v);
      const nx = w.nextEmpty(i);
      if (nx != null) w.focus(nx); else if (floating) P.blur();
    });
    P.show = (type) => {
      pad.dataset.type = type;
      pad.hidden = false;
    };
    P.blur = () => {
      if (P.target) P.target.w.unfocus();
      P.target = null;
      if (floating) pad.hidden = true;
    };
    return P;
  }

  const PROMPT = {
    mcq: (q) => esc(q.q),
    fill: (q) => (q.pre ? esc(q.pre) : q.distinct ? 'Tìm 3 số khác nhau thích hợp điền vào ô trống:' : Cn.isCalc(q.e) ? 'Tính:' : 'Điền số thích hợp vào ô trống:'),
    sign: () => 'Điền dấu &gt;, &lt;, = vào chỗ chấm:',
    sort: (q) => `Xếp ${q.nums.join(', ')} theo thứ tự <u>${q.ord === 'asc' ? 'từ bé đến lớn' : 'từ lớn đến bé'}</u>:`,
    eq: (q) => esc(q.q),
    multi: () => 'Điền <u>tất cả</u> các số có thể vào ô trống:',
  };

  /* Một câu hỏi tương tác */
  function widget(q, pad) {
    const el = document.createElement('div');
    el.className = `qw qw-${q.k}`;
    const slots = [];
    let choice = null, picked = [], order = [], locked = false;
    const W = {
      el,
      set(i, v) {
        if (locked) return;
        slots[i].val = v;
        const s = slots[i].el;
        s.textContent = v == null ? '' : A.fmtTok(String(v));
        s.classList.toggle('has', v != null);
      },
      focus(i) {
        if (locked) return;
        $$('.slot.act').forEach((x) => x.classList.remove('act'));
        slots[i].el.classList.add('act');
        pad.target = { w: W, i };
        pad.show(slots[i].type);
        if (pad.floating) slots[i].el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      },
      unfocus() { slots.forEach((s) => s.el.classList.remove('act')); },
      nextEmpty(i) {
        for (let k = 1; k <= slots.length; k++) { const j = (i + k) % slots.length; if (slots[j].val == null) return j; }
        return null;
      },
      value() {
        if (q.k === 'mcq') return choice;
        if (q.k === 'sort') return order.length === q.nums.length ? order.map((ix) => q.nums[ix]) : null;
        if (q.k === 'multi') return picked.length ? picked.slice() : null;
        return slots.map((s) => s.val);
      },
      complete() {
        if (q.k === 'mcq') return choice != null;
        if (q.k === 'sort') return order.length === q.nums.length;
        if (q.k === 'multi') return picked.length > 0;
        return slots.every((s) => s.val != null);
      },
      lock() { locked = true; el.classList.add('locked'); W.unfocus(); },
      unlock() { locked = false; el.classList.remove('locked', 'right', 'wrong'); },
      mark(ok) { el.classList.remove('right', 'wrong'); void el.offsetWidth; el.classList.add(ok ? 'right' : 'wrong'); },
      reveal() {
        const m = Cn.model(q);
        locked = false;
        if (q.k === 'mcq') { pickChoice(m); el.querySelectorAll('.ch')[m].classList.add('sol'); }
        else if (q.k === 'sort') { order = m.map((v) => q.nums.indexOf(v)); paintSort(m); }
        else if (q.k === 'multi') { picked = m; paintMulti(); }
        else m.forEach((v, i) => { W.set(i, v); slots[i].el.classList.add('sol'); });
        W.lock();
      },
    };

    function slot(type) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `slot slot-${type}`;
      b.setAttribute('aria-label', type === 'num' ? 'Ô điền số' : 'Ô điền dấu');
      const i = slots.length;
      slots.push({ el: b, type, val: null });
      b.addEventListener('click', () => W.focus(i));
      return b;
    }

    function exprRow(e, interactive) {
      const row = document.createElement('div');
      row.className = 'qx';
      e.split(' ').forEach((t) => {
        if (t === '_' || t === '?') {
          if (interactive) row.appendChild(slot(t === '_' ? 'num' : 'cmp'));
          else row.insertAdjacentHTML('beforeend', '<span class="dots-blank"></span>');
        } else row.insertAdjacentHTML('beforeend', `<span class="${'+-<>='.includes(t) ? 'op' : 'n'}">${esc(A.fmtTok(t))}</span>`);
      });
      return row;
    }

    function pickChoice(i) {
      choice = i;
      el.querySelectorAll('.ch').forEach((b, k) => b.classList.toggle('picked', k === i));
    }

    function paintSort(vals) {
      const sl = el.querySelectorAll('.sort-slot');
      sl.forEach((s, k) => { s.textContent = vals && vals[k] != null ? vals[k] : ''; s.classList.toggle('has', !!(vals && vals[k] != null)); });
      el.querySelectorAll('.sort-card').forEach((c, ix) => c.classList.toggle('used', order.includes(ix)));
    }
    function paintMulti() {
      el.querySelectorAll('.mchip').forEach((c) => c.classList.toggle('picked', picked.includes(+c.dataset.v)));
    }

    if (q.k === 'mcq') {
      if (q.e) el.appendChild(exprRow(q.e, false));
      const grid = document.createElement('div');
      grid.className = 'choices';
      grid.innerHTML = q.c.map((c, i) => `<button type="button" class="ch"><b>${'ABCD'[i]}</b><span>${esc(Cn.fmt(String(c)))}</span></button>`).join('');
      grid.querySelectorAll('.ch').forEach((b, i) => b.addEventListener('click', () => { if (!locked) pickChoice(i); }));
      el.appendChild(grid);
    } else if (q.k === 'fill' || q.k === 'sign') {
      el.appendChild(exprRow(q.e, true));
    } else if (q.k === 'multi') {
      el.appendChild(exprRow(q.e, false));
      const chips = document.createElement('div');
      chips.className = 'mchips';
      chips.innerHTML = Array.from({ length: 11 }, (_, v) => `<button type="button" class="mchip" data-v="${v}">${v}</button>`).join('');
      chips.addEventListener('click', (e) => {
        const b = e.target.closest('.mchip');
        if (!b || locked) return;
        const v = +b.dataset.v;
        picked = picked.includes(v) ? picked.filter((x) => x !== v) : [...picked, v];
        paintMulti();
      });
      el.appendChild(chips);
      el.insertAdjacentHTML('beforeend', '<p class="hint-s">Bấm chọn mọi số đúng, bấm lại để bỏ chọn.</p>');
    } else if (q.k === 'sort') {
      el.insertAdjacentHTML('beforeend', `<div class="sort-pool">${q.nums.map((n, ix) => `<button type="button" class="sort-card" data-ix="${ix}">${n}</button>`).join('')}</div>
        <div class="sort-slots">${q.nums.map((_, k) => `<button type="button" class="sort-slot" data-k="${k}" aria-label="Vị trí ${k + 1}"></button>`).join('<span class="comma">,</span>')}</div>
        <p class="hint-s">Bấm lần lượt các số để xếp. Bấm vào ô để bỏ số ra.</p>`);
      el.addEventListener('click', (e) => {
        if (locked) return;
        const c = e.target.closest('.sort-card'), s = e.target.closest('.sort-slot');
        if (c && !order.includes(+c.dataset.ix)) order = [...order, +c.dataset.ix];
        if (s && +s.dataset.k < order.length) order = order.filter((_, k) => k !== +s.dataset.k);
        paintSort(order.map((ix) => q.nums[ix]));
      });
    } else if (q.k === 'eq') {
      el.insertAdjacentHTML('beforeend', `<div class="eq-art">${eqArt(q)}</div>`);
      const row = document.createElement('div');
      row.className = 'qx eqrow';
      row.appendChild(slot('num')); row.appendChild(slot('op')); row.appendChild(slot('num'));
      row.insertAdjacentHTML('beforeend', '<span class="op">=</span>');
      row.appendChild(slot('num'));
      el.appendChild(row);
    }
    return W;
  }

  function eqArt(q) {
    const kinds = [['bóng', 'balloon'], ['kẹo', 'candy'], ['gà', 'hen'], ['chim', 'bird'], ['hoa', 'flower'], ['cá', 'fish'], ['cam', 'orange'], ['bạn', 'kid']];
    const k = (kinds.find(([w]) => q.q.includes(w)) || kinds[0])[1];
    const [a, op, b] = q.a;
    const pal = k === 'hen' ? ['#ffffff'] : ['#ff6b57', '#ffc93c', '#2f9bea', '#16a884', '#e8559b', '#7b5ce6'];
    if (op === '+') {
      const pal2 = k === 'hen' ? ['#3b3446'] : pal.slice().reverse();
      return `<span class="grp">${A.objs(k, a, pal, 'sm')}</span><b>và</b><span class="grp">${A.objs(k, b, pal2, 'sm')}</span>`;
    }
    return `<span class="grp">${A.objs(k, a - b, pal, 'sm')}${A.objs(k, b, '#b9b3c9', 'sm gone')}</span>`;
  }

  /* ---------- Luyện tập ---------- */
  function practice(id) {
    const ti = topicIx(id);
    const t = Cn.TOPICS[ti];
    if (!t) return home();
    const list = Cn.practiceFor(id);
    const S = { i: 0, tries: 0, score: 0, done: false };
    app.innerHTML = `
<section class="prac band" style="--c:${t.color}">
  <div class="lhead"><a class="back" href="#home" aria-label="Về trang chủ">${A.icon('back')}</a>
    <div><span class="num">Dạng ${ti + 1} · Luyện tập</span><h1>${esc(t.name)}</h1></div>
    <a class="btn sm ghost lnk" href="#hoc-${id}">${A.icon('play')} Bài giảng</a></div>
  <div class="pbar"><i id="pbar"></i><span id="pcount"></span></div>
  <div class="qcard" id="qcard"></div>
  <div class="pad-host" id="padHost"></div>
</section>`;
    const pad = makePad($('#padHost'), false);
    let W = null;

    function show() {
      const q = list[S.i];
      S.tries = 0;
      $('#pbar').style.width = `${(S.i / list.length) * 100}%`;
      $('#pcount').textContent = `Câu ${S.i + 1} / ${list.length}`;
      const card = $('#qcard');
      card.innerHTML = `
        <div class="qtop"><button class="say-btn" id="sayQ" type="button" aria-label="Nghe đề">${A.icon('speaker')}</button><p class="qtext">${PROMPT[q.k](q)}</p></div>
        <div class="qbody" id="qbody"></div>
        <div class="fb" id="fb" hidden></div>
        <div class="qact"><button class="btn ghost" id="hint" type="button">${A.icon('bulb')} Gợi ý</button><button class="btn big" id="check" type="button">Kiểm tra</button></div>`;
      W = widget(q, pad);
      $('#qbody').appendChild(W.el);
      const usesPad = ['fill', 'sign', 'eq'].includes(q.k);
      $('#padHost').hidden = !usesPad;
      if (usesPad) W.focus(0);
      $('#sayQ').addEventListener('click', () => Voice.say(Cn.ask(q)));
      $('#hint').addEventListener('click', () => feedback('hint', [t.tip], t.tip));
      $('#check').addEventListener('click', check);
      Voice.say(Cn.ask(q));
    }

    function feedback(kind, lines, speech) {
      const fb = $('#fb');
      fb.hidden = false;
      fb.className = `fb ${kind}`;
      fb.innerHTML = `<div class="fb-cat">${A.muop()}</div><div class="fb-txt">${lines.map((l) => `<p>${fmt(l)}</p>`).join('')}</div>`;
      if (speech) return Voice.say(speech);
      return Promise.resolve();
    }

    async function check() {
      const q = list[S.i];
      if (S.done) { next(); return; }
      if (!W.complete()) { feedback('hint', [Cn.PHRASES.empty], Cn.PHRASES.empty); return; }
      const ok = Cn.grade(q, W.value());
      W.mark(ok);
      if (ok) {
        if (S.tries === 0) S.score++;
        W.lock(); ding(); burst();
        const p = pick(Cn.PHRASES.right);
        finishQ();
        await feedback('right', [p], p);
        return;
      }
      S.tries++;
      buzz();
      if (S.tries < 2) {
        const p = pick(Cn.PHRASES.wrong);
        feedback('wrong', [p, 'Gợi ý: ' + t.tip], p);
        setTimeout(() => W.el.classList.remove('wrong'), 700);
        return;
      }
      W.reveal();
      finishQ();
      const ex = Cn.explain(q);
      feedback('reveal', ex, null);
      await Voice.say(Cn.PHRASES.reveal);
      if (list[S.i] === q) Voice.say(ex.join(' '));
    }

    function finishQ() {
      S.done = true;
      pad.blur();
      $('#padHost').hidden = true;
      $('#hint').hidden = true;
      $('#check').textContent = S.i === list.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo';
    }

    function next() {
      S.done = false;
      S.i++;
      if (S.i >= list.length) { end(); return; }
      show();
      window.scrollTo({ top: $('#qcard').offsetTop - 90, behavior: reduced ? 'auto' : 'smooth' });
    }

    function end() {
      const ratio = S.score / list.length;
      save((d) => { d.topics = d.topics || {}; d.topics[id] = Math.max(d.topics[id] || 0, ratio); });
      $('#pbar').style.width = '100%';
      $('#pcount').textContent = 'Hoàn thành';
      $('#padHost').hidden = true;
      const nx = Cn.TOPICS[ti + 1];
      $('#qcard').innerHTML = `<div class="endcard">
        ${A.muop('wave')}
        <h2>Con làm đúng ngay lần đầu ${S.score} / ${list.length} câu</h2>
        ${starRow(starsOf(ratio))}
        <div class="acts">
          <button class="btn ghost" id="redo" type="button">Làm lại</button>
          <a class="btn ghost" href="#hoc-${id}">Xem lại bài giảng</a>
          ${nx ? `<a class="btn big" href="#hoc-${nx.id}">Dạng ${ti + 2}: ${esc(nx.name)}</a>` : '<a class="btn big" href="#de-1">Làm đề ôn số 1</a>'}
        </div></div>`;
      $('#redo').addEventListener('click', () => { S.i = 0; S.score = 0; show(); });
      burst(); ding();
      Voice.say(Cn.PHRASES.done);
    }

    show();
  }

  /* ---------- Đề ôn ---------- */
  function exam(no) {
    const x = Cn.EXAMS[no - 1];
    if (!x) return home();
    const LETTERS = 'abcdefgh';
    app.innerHTML = `
<section class="exam band">
  <div class="ehead">
    <a class="back" href="#home" aria-label="Về trang chủ">${A.icon('back')}</a>
    <h1>Đề ôn tập số ${no}</h1>
    <span class="timer" id="timer">${A.icon('clock')}<b>40:00</b></span>
    <button class="btn" id="submit" type="button">Nộp bài</button>
  </div>
  <div id="result"></div>
  <article class="paper" id="paper">
    <header class="paper-h"><b>KIỂM TRA CUỐI HỌC KÌ I</b><span>Môn: Toán – Lớp 1 · Thời gian: 40 phút</span></header>
    <div class="start-box" id="startBox">${A.muop()}<div><p>Con đọc kỹ từng câu. Bấm loa để nghe đề. Bấm vào ô trống để điền số.</p><button class="btn big" id="begin" type="button">${A.icon('play')} Bắt đầu làm bài</button></div></div>
    <div id="secs" hidden></div>
  </article>
  <div class="pad-host floating" id="padHost"></div>
</section>`;
    const pad = makePad($('#padHost'), true);
    const items = [];
    const secs = $('#secs');
    x.sections.forEach((sec, si) => {
      const s = document.createElement('section');
      s.className = 'esec';
      s.innerHTML = `<h2>${esc(sec.title)} <small>(${vn(sec.pt)} điểm)</small></h2>`;
      sec.items.forEach((q, qi) => {
        const it = document.createElement('div');
        it.className = 'item';
        const label = si === 0 ? `Câu ${qi + 1}` : sec.items.length > 1 ? `${LETTERS[qi]})` : '';
        it.innerHTML = `<div class="item-h">${label ? `<b>${label}</b>` : ''}<span class="it-q">${si === 0 || ['eq', 'sort'].includes(q.k) || q.pre ? PROMPT[q.k](q) : ''}</span>
          <button class="say-btn sm" type="button" aria-label="Nghe đề">${A.icon('speaker')}</button><span class="pt">${vn(q.pt)} đ</span></div>`;
        const w = widget(q, pad);
        it.appendChild(w.el);
        it.querySelector('.say-btn').addEventListener('click', () => Voice.say(Cn.ask(q)));
        s.appendChild(it);
        items.push({ q, w, it });
      });
      secs.appendChild(s);
    });

    let left = 40 * 60, iv = null, submitted = false;
    const paintTime = () => { $('#timer b').textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; $('#timer').classList.toggle('low', left <= 300); };
    $('#begin').addEventListener('click', () => {
      $('#startBox').hidden = true; secs.hidden = false;
      Voice.say(Cn.PHRASES.examStart);
      iv = setInterval(() => {
        left--; paintTime();
        if (left <= 0) { clearInterval(iv); Voice.say(Cn.PHRASES.timeUp); grade(); }
      }, 1000);
    });
    cleanup = () => clearInterval(iv);

    $('#submit').addEventListener('click', () => {
      if (submitted) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (secs.hidden) { $('#begin').click(); return; }
      const empty = items.filter((i) => !i.w.complete()).length;
      if (empty) dialog(`Con còn ${empty} câu chưa làm. Con có muốn nộp bài luôn không?`, grade);
      else grade();
    });

    function grade() {
      if (submitted) return;
      submitted = true;
      clearInterval(iv);
      pad.blur();
      let total = 0;
      const per = x.sections.map(() => 0);
      items.forEach(({ q, w, it }) => {
        const ok = Cn.grade(q, w.value());
        if (ok) total += q.pt;
        per[x.sections.findIndex((s) => s.items.includes(q))] += ok ? q.pt : 0;
        w.lock(); w.mark(ok);
        it.classList.add(ok ? 'is-ok' : 'is-bad');
        it.querySelector('.item-h').insertAdjacentHTML('afterbegin', A.mark(ok));
        if (!ok) {
          const tp = Cn.TOPICS[topicIx(q.t)];
          const ex = Cn.explain(q);
          it.insertAdjacentHTML('beforeend', `<div class="fix"><button class="btn sm" type="button">${A.icon('bulb')} Xem cách làm</button>
            <div class="why" hidden>${ex.map((l) => `<p>${fmt(l)}</p>`).join('')}<a href="#hoc-${tp.id}">Ôn lại dạng: ${esc(tp.name)}</a></div></div>`);
          it.querySelector('.fix button').addEventListener('click', () => {
            const wb = it.querySelector('.why');
            wb.hidden = false;
            Voice.say(ex.join(' '));
          });
        }
      });
      total = Math.round(total * 100) / 100;
      save((d) => { d.exams = d.exams || {}; d.exams[no] = Math.max(d.exams[no] || 0, total); });
      const msg = total >= 10 ? Cn.PHRASES.score10 : total >= 9 ? Cn.PHRASES.scoreHi : total >= 7 ? Cn.PHRASES.scoreMid : Cn.PHRASES.scoreLo;
      $('#result').innerHTML = `<div class="result">
        <div class="score"><b>${vn(total)}</b><span>điểm</span></div>
        <div class="res-txt"><h2>${esc(msg)}</h2>
          <ul class="per">${x.sections.map((s, i) => `<li><span>${esc(s.title.split('.')[0])}</span><i><em style="width:${(per[i] / s.pt) * 100}%"></em></i><b>${vn(per[i])} / ${vn(s.pt)}</b></li>`).join('')}</ul>
          <div class="acts"><button class="btn" id="retry" type="button">Làm lại đề này</button>${no < 3 ? `<a class="btn ghost" href="#de-${no + 1}">Đề số ${no + 1}</a>` : ''}<a class="btn ghost" href="#home">Trang chủ</a></div>
          <p class="hint-s">Câu sai có nút “Xem cách làm” ở ngay dưới câu đó.</p>
        </div>
        <div class="res-cat">${A.muop('wave')}</div></div>`;
      $('#retry').addEventListener('click', () => exam(no));
      $('#submit').textContent = 'Xem điểm';
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      if (total >= 7) { burst(); ding(); }
      Voice.say(msg);
    }
  }

  function dialog(text, onYes) {
    const d = document.createElement('div');
    d.className = 'dlg';
    d.innerHTML = `<div class="dlg-box" role="dialog" aria-modal="true">${A.muop()}<p>${esc(text)}</p><div class="acts"><button class="btn ghost" type="button" data-a="no">Làm tiếp</button><button class="btn" type="button" data-a="yes">Nộp bài</button></div></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b && e.target !== d) return;
      d.remove();
      if (b && b.dataset.a === 'yes') onYes();
    });
    d.querySelector('[data-a="yes"]').focus();
  }

  /* ---------- Điều hướng ---------- */
  function route() {
    cleanup(); cleanup = () => {};
    Voice.stop();
    $$('.dlg').forEach((d) => d.remove());
    const h = location.hash.slice(1);
    let m;
    if ((m = h.match(/^hoc-([a-z0-9-]+)$/))) lesson(m[1]);
    else if ((m = h.match(/^luyen-([a-z0-9-]+)$/))) practice(m[1]);
    else if ((m = h.match(/^de-([1-3])$/))) exam(+m[1]);
    else home();
    if (!h.startsWith('home')) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
}
