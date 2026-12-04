(function () {
  const app = document.getElementById("app");
  const LESSONS = window.LESSONS;
  const S = window.Speech;

  // ---------- Lưu tiến độ (localStorage, có thể không khả dụng) ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch (_) { return fallback; }
    },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {} }
  };
  const progress = store.get("zh-progress", {});
  function saveBest(lessonId, mode, value) {
    const p = progress[lessonId] || (progress[lessonId] = {});
    if (p[mode] == null || value > p[mode]) p[mode] = value;
    store.set("zh-progress", progress);
  }

  // ---------- Lịch kiểm tra định kỳ ----------
  // Ngày dạng "YYYY-MM-DD" theo giờ máy.
  const dayStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = () => dayStr(new Date());
  const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return dayStr(d); };
  const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 86400000);
  const viDate = s => { const d = parseDay(s); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; };

  const learned = store.get("zh-learned", {});
  // Chủ đề đã có điểm từ trước khi có tính năng này: coi như học hôm nay.
  Object.keys(progress).forEach(id => { if (!learned[id]) learned[id] = today(); });
  store.set("zh-learned", learned);
  function markLearned(lessonId) {
    if (!learned[lessonId]) { learned[lessonId] = today(); store.set("zh-learned", learned); }
  }

  const review = Object.assign({ interval: 3, lastTest: null, history: [], items: {} }, store.get("zh-review", {}));
  const saveReview = () => store.set("zh-review", review);

  // Ngày đến hạn kiểm tra tiếp theo (null nếu chưa học chủ đề nào).
  function nextTestDay() {
    const days = Object.values(learned).sort();
    if (!days.length) return null;
    return addDays(review.lastTest || days[0], review.interval);
  }
  const isTestDue = () => { const d = nextTestDay(); return !!d && d <= today(); };

  function updateNavBadge() {
    const nav = document.getElementById("navReview");
    if (nav) nav.classList.toggle("due", isTestDue());
  }

  // ---------- Pinyin bật/tắt ----------
  const pinyinToggle = document.getElementById("pinyinToggle");
  pinyinToggle.checked = store.get("zh-pinyin", true);
  document.body.classList.toggle("no-pinyin", !pinyinToggle.checked);
  pinyinToggle.addEventListener("change", () => {
    document.body.classList.toggle("no-pinyin", !pinyinToggle.checked);
    store.set("zh-pinyin", pinyinToggle.checked);
  });

  // ---------- Tiện ích ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const scoreClass = n => (n >= 80 ? "good" : n >= 50 ? "ok" : "bad");
  const playBtns = text => `
    <div class="play-group">
      <button class="icon-btn" data-say="${esc(text)}" title="Nghe">🔊</button>
      <button class="icon-btn slow" data-say="${esc(text)}" data-slow="1" title="Nghe chậm">🐢</button>
    </div>`;

  // Nút nghe dùng chung cho mọi trang.
  app.addEventListener("click", e => {
    const b = e.target.closest("[data-say]");
    if (b) S.speak(b.dataset.say, { slow: !!b.dataset.slow });
    const rec = e.target.closest("[data-rec]");
    if (rec) S.playRecording(rec.dataset.rec);
    // Bấm link trỏ tới chính trang hiện tại (vd. "Thoát bài kiểm tra"): vẽ lại trang.
    const a = e.target.closest("a[href^='#']");
    if (a && a.getAttribute("href") === (location.hash || "#/")) { e.preventDefault(); route(); }
  });

  function supportNotice() {
    const msgs = [];
    if (!S.canSpeak) msgs.push("Trình duyệt này không hỗ trợ đọc giọng nói.");
    else if (!S.hasChineseVoice()) msgs.push("Chưa tìm thấy giọng đọc tiếng Trung trên máy. Âm thanh có thể sai giọng; hãy dùng Chrome hoặc Edge, hoặc cài gói giọng nói tiếng Trung (Windows: Cài đặt → Thời gian & Ngôn ngữ → Giọng nói).");
    if (!S.canListen) msgs.push("Trình duyệt này không hỗ trợ nhận diện giọng nói nên phần Luyện nói và Hội thoại sẽ không chấm điểm được. Hãy dùng Chrome hoặc Edge.");
    return msgs.length ? `<div class="notice">⚠️ ${msgs.join("<br>")}</div>` : "";
  }

  // ---------- Router ----------
  let cleanup = null;
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    S.listen.stop();
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    updateNavBadge();
    if (parts[0] === "review") return renderReview();
    if (parts[0] === "talk") return renderTalk();
    if (parts[0] === "lesson") {
      const lesson = LESSONS.find(l => l.id === parts[1]);
      if (lesson) return renderLesson(lesson, parts[2] || "");
    }
    renderHome();
  }
  window.addEventListener("hashchange", route);
  if (window.speechSynthesis) speechSynthesis.addEventListener?.("voiceschanged", () => { if (!location.hash || location.hash === "#/") renderHome(); });

  // ---------- Trang chủ ----------
  function renderHome() {
    // Bài đang học dở hoặc bài đầu tiên chưa hoàn thành.
    const cont = LESSONS.find(l => { const s = pathOf(l.id).step; return s > 0 && s < STEPS.length; })
      || LESSONS.find(l => pathOf(l.id).step < STEPS.length);
    const doneCount = LESSONS.filter(l => pathOf(l.id).step >= STEPS.length).length;
    const status = l => {
      const p = pathOf(l.id);
      if (p.step >= STEPS.length) return `<span class="badge done">✅ Hoàn thành${p.test != null ? ` · ${p.test}%` : ""}</span>`;
      if (p.step > 0) return `<span class="badge doing">Đang học · bước ${p.step + 1}/${STEPS.length}</span>`;
      return `<span class="badge">Chưa học</span>`;
    };
    app.innerHTML = `
      ${supportNotice()}
      ${reviewBanner()}
      <h1>Chào bạn! 你好！</h1>
      <p class="sub">Học lần lượt từ Bài 1, mỗi bài 4 bước: <b>từ trọng tâm → câu ví dụ → hội thoại → kiểm tra</b>. Qua bài kiểm tra là hoàn thành bài.</p>

      ${cont ? `
      <a class="card continue-card" href="#/lesson/${cont.id}">
        <span class="ico">${cont.icon}</span>
        <div style="flex:1">
          <div class="vi">${pathOf(cont.id).step > 0 ? "Học tiếp" : doneCount ? "Bài tiếp theo" : "Bắt đầu học"}</div>
          <div class="t">Bài ${lessonNo(cont)} · ${esc(cont.title)}</div>
          <div class="mini-steps">${STEPS.map(([, label], i) => `<span class="${i < pathOf(cont.id).step ? "on" : ""}">${label}</span>`).join("")}</div>
        </div>
        <span class="btn primary">${pathOf(cont.id).step > 0 ? "Học tiếp" : "Bắt đầu"} →</span>
      </a>` : `<div class="card center">🎉 Bạn đã hoàn thành tất cả ${LESSONS.length} bài! Hãy luyện thêm bằng phần Luyện nói giao tiếp và Kiểm tra định kỳ.</div>`}

      <a class="card review-banner talk-banner" href="#/talk">
        <span class="ico">🗣️</span>
        <div>
          <div class="t">Luyện nói giao tiếp · 4 cấp độ</div>
          <div class="vi">Máy hỏi – bạn trả lời bằng giọng nói. Từ nói theo mẫu đến phản xạ nhanh trong 8 giây.</div>
        </div>
        <span class="go">→</span>
      </a>

      <h2>Khởi động: 4 thanh điệu</h2>
      <div class="tones">
        ${window.TONES.map(t => `
          <button class="tone" data-say="${t.h}">
            <span class="zh">${t.h}</span>
            <span class="py">${t.p}</span>
            <span class="nm">${t.name}<br>“${t.v}”</span>
          </button>`).join("")}
      </div>

      <h2>Bài học <span class="vi" style="font-weight:400;font-size:15px">· đã hoàn thành ${doneCount}/${LESSONS.length}</span></h2>
      <div class="lessons">
        ${LESSONS.map(l => {
          const st = pathOf(l.id).step;
          if (!isUnlocked(l)) return `
          <div class="card lesson-card locked" title="Hoàn thành Bài ${lessonNo(l) - 1} để mở">
            <span class="ico">${l.icon}</span>
            <div style="flex:1;min-width:0">
              <div class="lesson-no">Bài ${lessonNo(l)}</div>
              <div class="t">${l.title}</div>
              <div class="zh">${l.zh}</div>
              <div class="badges"><span class="badge">🔒 Xong Bài ${lessonNo(l) - 1} để mở</span></div>
            </div>
          </div>`;
          return `
          <a class="card lesson-card" href="#/lesson/${l.id}">
            <span class="ico">${l.icon}</span>
            <div style="flex:1;min-width:0">
              <div class="lesson-no">Bài ${lessonNo(l)}</div>
              <div class="t">${l.title}</div>
              <div class="zh">${l.zh}</div>
              <div class="step-bar">${STEPS.map((_, i) => `<span class="${i < st ? "on" : ""}"></span>`).join("")}</div>
              <div class="badges">${status(l)}</div>
            </div>
          </a>`;
        }).join("")}
      </div>`;
  }

  // ---------- Trang bài học: lộ trình 4 bước ----------
  // Học lần lượt: từ trọng tâm → câu ví dụ → hội thoại → kiểm tra. Bước sau mở khi xong bước trước.
  const STEPS = [
    ["words", "📌 Từ trọng tâm"],
    ["examples", "🧩 Câu ví dụ"],
    ["convo", "💬 Hội thoại"],
    ["test", "✅ Kiểm tra"]
  ];
  // Ôn luyện thêm: mở sau khi hoàn thành bài.
  const PRACTICE = [
    ["listen", "👂 Nghe"],
    ["speak", "🎤 Nói"],
    ["dialog", "🎭 Nhập vai"]
  ];
  const PASS_SAY = 60;   // điểm phát âm để tính là đạt một từ / câu
  const PASS_TEST = 70;  // điểm kiểm tra để hoàn thành bài

  const path = store.get("zh-path", {});
  const pathOf = id => path[id] || { step: 0 };
  const lessonNo = l => LESSONS.indexOf(l) + 1;
  // Học theo thứ tự: bài sau mở khi đã hoàn thành bài trước.
  function isUnlocked(l) {
    const i = LESSONS.indexOf(l);
    return i <= 0 || pathOf(LESSONS[i - 1].id).step >= STEPS.length;
  }
  function completeStep(id, n, extra) {
    const p = path[id] || (path[id] = { step: 0 });
    if (n > p.step) p.step = n;
    Object.assign(p, extra || {});
    store.set("zh-path", path);
  }

  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Tô đậm các từ trọng tâm trong câu.
  function hl(text, words) {
    const t = esc(text);
    if (!words || !words.length) return t;
    const re = new RegExp(words.slice().sort((a, b) => b.length - a.length).map(w => escRe(esc(w))).join("|"), "g");
    return t.replace(re, m => `<mark class="kw">${m}</mark>`);
  }

  // Mỗi từ trọng tâm lấy một câu ví dụ: ưu tiên câu ngắn nhất trong bài, không có thì lấy câu bổ sung.
  function examplesOf(lesson) {
    const pool = [...lesson.sentences, ...lesson.dialogue];
    const extra = window.EXTRA_EXAMPLES || {};
    const out = [];
    lesson.vocab.forEach(w => {
      const cands = pool
        .filter(s => s.h.includes(w.h) && S.normalize(s.h) !== S.normalize(w.h))
        .sort((a, b) => a.h.length - b.h.length);
      const ex = cands[0] || extra[w.h];
      if (!ex) return;
      const same = out.find(o => o.h === ex.h);
      if (same) same.kw.push(w.h);
      else out.push({ h: ex.h, p: ex.p, v: ex.v, kw: [w.h] });
    });
    return out;
  }

  function renderLesson(lesson, mode) {
    if (!isUnlocked(lesson)) {
      const prev = LESSONS[LESSONS.indexOf(lesson) - 1];
      app.innerHTML = `
        <a href="#/" class="back">← Tất cả bài học</a>
        <div class="card center" style="margin-top:16px;padding:28px 16px">
          <div style="font-size:42px">🔒</div>
          <h2 style="margin:8px 0">Bài ${lessonNo(lesson)} · ${esc(lesson.title)} chưa mở</h2>
          <p class="vi">Hãy hoàn thành Bài ${lessonNo(prev)} · ${esc(prev.title)} (qua bài kiểm tra cuối bài) để mở bài này.</p>
          <a class="btn primary" href="#/lesson/${prev.id}">Học Bài ${lessonNo(prev)} →</a>
        </div>`;
      return;
    }
    const p = pathOf(lesson.id);
    const doneAll = p.step >= STEPS.length;
    const isPractice = PRACTICE.some(([k]) => k === mode);
    if (!STEPS.some(([k]) => k === mode) && !(isPractice && doneAll)) {
      mode = doneAll ? "words" : STEPS[p.step][0];
    }
    const stepIdx = STEPS.findIndex(([k]) => k === mode);
    const nextLesson = LESSONS[LESSONS.indexOf(lesson) + 1];

    app.innerHTML = `
      <a href="#/" class="back">← Tất cả bài học</a>
      <h1><span class="lesson-no">Bài ${lessonNo(lesson)}</span> ${lesson.icon} ${esc(lesson.title)} <span class="zh-big" style="color:var(--muted);font-size:20px">${lesson.zh}</span></h1>
      ${doneAll ? `<div class="done-line">🎉 Đã hoàn thành bài này${p.test != null ? ` · kiểm tra ${p.test}%` : ""}${nextLesson ? ` · <a href="#/lesson/${nextLesson.id}">Sang Bài ${lessonNo(nextLesson)} →</a>` : ""}</div>` : ""}
      <nav class="steps">
        ${STEPS.map(([k, label], i) => {
          const cls = `step ${k === mode ? "active" : ""} ${i < p.step ? "done" : ""}`;
          const num = i < p.step ? "✓" : i + 1;
          return i <= p.step
            ? `<a class="${cls}" href="#/lesson/${lesson.id}/${k}"><span class="num">${num}</span>${label}</a>`
            : `<span class="${cls} locked" title="Hoàn thành bước ${i} để mở"><span class="num">🔒</span>${label}</span>`;
        }).join("")}
      </nav>
      ${doneAll ? `
        <nav class="tabs practice-tabs">
          <span class="vi">Ôn luyện thêm:</span>
          ${PRACTICE.map(([k, label]) => `<a class="tab ${k === mode ? "active" : ""}" href="#/lesson/${lesson.id}/${k}">${label}</a>`).join("")}
        </nav>` : ""}
      <section id="view"></section>`;

    const view = document.getElementById("view");
    if (stepIdx > p.step) {
      view.innerHTML = `<div class="card center">🔒 Hãy hoàn thành bước ${p.step + 1} trước.</div>`;
      return;
    }
    const fn = { words: stepWords, examples: stepExamples, convo: stepConvo, test: stepTest, listen: viewListen, speak: viewSpeak, dialog: viewDialog }[mode];
    cleanup = fn(view, lesson) || null;
  }

  // Thẻ chúc mừng khi xong một bước, kèm nút sang bước tiếp.
  function stepDoneCard(lesson, n, msg) {
    const next = STEPS[n];
    return `
      <div class="card summary">
        <div style="font-size:40px">🎉</div>
        <p><b>Xong bước ${n}: ${STEPS[n - 1][1]}</b></p>
        <p class="vi">${msg}</p>
        <div class="row" style="justify-content:center">
          <button class="btn" id="again">Học lại bước này</button>
          ${next ? `<a class="btn primary" href="#/lesson/${lesson.id}/${next[0]}">Sang bước ${n + 1}: ${next[1]} →</a>` : ""}
        </div>
      </div>`;
  }

  // Luyện lần lượt từng mục: nghe mẫu → bấm 🎤 nói lại → đạt thì sang mục tiếp.
  // opts: { items:[{h,p,v,kw?}], unit, big, hint, onDone }
  function drill(view, opts) {
    const { items, unit } = opts;
    const passed = items.map(() => !S.canListen); // không có micro: chỉ cần nghe
    const tries = items.map(() => 0);
    let idx = 0, busy = false, stopped = false;

    function show() {
      if (stopped) return;
      const it = items[idx];
      const allDone = passed.every(Boolean);
      view.innerHTML = `
        <p class="sub">${opts.hint}</p>
        <div class="dots">${items.map((_, i) => `<button class="dot ${i === idx ? "cur" : ""} ${passed[i] ? "ok" : ""}" data-go="${i}">${passed[i] ? "✓" : i + 1}</button>`).join("")}</div>
        <div class="card center" style="margin-top:12px;padding:24px 16px">
          <div class="${opts.big ? "zh-xl" : "zh-big"}" ${opts.big ? "" : `style="font-size:28px"`}>${hl(it.h, it.kw)}</div>
          <div class="py" style="font-size:18px">${esc(it.p)}</div>
          <div class="vi">${esc(it.v)}</div>
          ${it.kw && !opts.big ? `<div class="vi" style="margin-top:4px;font-size:13px">Từ trọng tâm: ${it.kw.map(w => `<b class="zh">${esc(w)}</b>`).join(", ")}</div>` : ""}
          <div class="row" style="justify-content:center;margin-top:14px">${playBtns(it.h)}</div>
          ${S.canListen ? `<div style="margin-top:18px"><button class="mic" id="mic" title="Bấm để nói">🎤</button></div>` : `<div class="vi" style="margin-top:12px">Trình duyệt không nhận diện được giọng nói: hãy nghe và đọc theo to nhiều lần.</div>`}
          <div class="heard" id="heard"></div>
          <div id="res">${passed[idx] && S.canListen ? `<div class="vi" style="margin-top:8px">✅ Đã đạt ${unit} này.</div>` : ""}</div>
        </div>
        <div class="row" style="margin-top:16px;justify-content:space-between">
          <button class="btn" id="prev" ${idx === 0 ? "disabled" : ""}>← Trước</button>
          ${idx + 1 < items.length
            ? `<button class="btn primary" id="next" ${passed[idx] ? "" : "disabled"}>Tiếp →</button>`
            : `<button class="btn primary" id="finish" ${allDone ? "" : "disabled"}>${allDone ? "Hoàn thành bước này ✓" : `Còn ${passed.filter(x => !x).length} ${unit} chưa đạt`}</button>`}
        </div>`;

      setTimeout(() => { if (!stopped) S.speak(it.h); }, 300);
      view.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => { S.listen.stop(); idx = +b.dataset.go; show(); }));
      document.getElementById("prev").addEventListener("click", () => { S.listen.stop(); idx--; show(); });
      const next = document.getElementById("next");
      if (next) next.addEventListener("click", () => { idx++; show(); });
      const fin = document.getElementById("finish");
      if (fin) fin.addEventListener("click", () => opts.onDone());

      const mic = document.getElementById("mic");
      if (!mic) return;
      const heard = document.getElementById("heard");
      const res = document.getElementById("res");
      const markPassed = () => {
        passed[idx] = true;
        const n = document.getElementById("next") || document.getElementById("finish");
        if (document.getElementById("next")) n.disabled = false;
        else if (passed.every(Boolean)) { n.disabled = false; n.textContent = "Hoàn thành bước này ✓"; }
        else n.textContent = `Còn ${passed.filter(x => !x).length} ${unit} chưa đạt`;
        const d = view.querySelector(`[data-go="${idx}"]`);
        if (d) { d.classList.add("ok"); d.textContent = "✓"; }
      };
      mic.addEventListener("click", async () => {
        if (busy) { S.listen.stop(); return; }
        busy = true;
        const r = await recordAndScore(it.h, mic, heard);
        busy = false;
        if (stopped || !r) return;
        tries[idx]++;
        const ok = r.score >= PASS_SAY;
        res.innerHTML = `
          <div class="result">
            <div class="score ${scoreClass(r.score)}">${r.score}%</div>
            ${syllableView(r)}
            ${issuesView(r)}
            ${compareBtns(r, it.h)}
            <div style="margin-top:10px">${ok
              ? `✅ Đạt! ${idx + 1 < items.length ? "Bấm Tiếp để sang " + unit + " sau." : ""}`
              : `Cần đạt ${PASS_SAY}%. Nghe mẫu chậm 🐢 rồi bấm 🎤 nói lại.`}</div>
            ${!ok && tries[idx] >= 2 ? `<button class="btn small" id="accept" style="margin-top:8px">Máy nghe chưa rõ? Chấp nhận & đi tiếp</button>` : ""}
          </div>`;
        if (ok) markPassed();
        const acc = document.getElementById("accept");
        if (acc) acc.addEventListener("click", () => { acc.remove(); markPassed(); });
      });
    }
    show();
    return () => { stopped = true; };
  }

  // Bước 1: 📌 Từ trọng tâm
  function stepWords(view, lesson) {
    const run = () => drill(view, {
      items: lesson.vocab, unit: "từ", big: true,
      hint: `Bài này có <b>${lesson.vocab.length} từ trọng tâm</b>. Nghe mẫu, bấm 🎤 và đọc lại từng từ. Đạt ${PASS_SAY}% thì sang từ tiếp theo.`,
      onDone: () => {
        completeStep(lesson.id, 1);
        view.innerHTML = stepDoneCard(lesson, 1, `Bạn đã đọc được cả ${lesson.vocab.length} từ. Tiếp theo, hãy dùng những từ này trong câu.`)
          + `<h2>Ghi nhớ các từ</h2>${wordChips(lesson)}`;
        document.getElementById("again").addEventListener("click", () => { cleanup = run(); });
      }
    });
    return run();
  }

  function wordChips(lesson) {
    return `<div class="word-chips">${lesson.vocab.map(w => `
      <button class="word-chip" data-say="${esc(w.h)}"><span class="zh">${esc(w.h)}</span><span class="py">${esc(w.p)}</span><span class="vi">${esc(w.v)}</span></button>`).join("")}</div>`;
  }

  // Bước 2: 🧩 Câu ví dụ (nghe xong nói lại)
  function stepExamples(view, lesson) {
    const items = examplesOf(lesson);
    const run = () => drill(view, {
      items, unit: "câu", big: false,
      hint: `Mỗi câu chứa từ trọng tâm (<mark class="kw">tô màu</mark>). Nghe hết câu, rồi bấm 🎤 nói lại cả câu.`,
      onDone: () => {
        completeStep(lesson.id, 2);
        view.innerHTML = stepDoneCard(lesson, 2, `Bạn đã nói được ${items.length} câu ví dụ. Giờ hãy nghe đoạn hội thoại để thấy các từ được dùng thế nào.`);
        document.getElementById("again").addEventListener("click", () => { cleanup = run(); });
      }
    });
    return run();
  }

  // Bước 3: 💬 Nghe hội thoại, các từ trọng tâm được tô màu
  function stepConvo(view, lesson) {
    let stopped = false, playing = false;
    const words = lesson.vocab.map(w => w.h);
    const done = pathOf(lesson.id).step >= 3;
    view.innerHTML = `
      <p class="sub">Nghe cả đoạn hội thoại. Để ý các từ trọng tâm (<mark class="kw">tô màu</mark>). Bấm vào một từ bên dưới để nghe lại.</p>
      ${wordChips(lesson)}
      <div class="row" style="margin:16px 0;gap:8px">
        <button class="btn primary" id="playAll">▶ Nghe cả đoạn hội thoại</button>
        <button class="btn" id="playSlow">🐢 Nghe chậm</button>
      </div>
      <div class="chat" id="chat">
        ${lesson.dialogue.map((l, i) => `
          <div class="bubble ${l.r === "B" ? "me" : ""}" data-line="${i}">
            <div class="who">${esc(lesson.roles[l.r])}</div>
            <div class="zh-big" style="font-size:20px">${hl(l.h, words)}</div>
            <div class="py">${esc(l.p)}</div>
            <div class="vi">${esc(l.v)}</div>
            <button class="icon-btn" data-say="${esc(l.h)}" title="Nghe câu này" style="margin-top:4px">🔊</button>
          </div>`).join("")}
      </div>
      <div id="after" style="margin-top:18px">${done ? afterConvo() : ""}</div>`;

    function afterConvo() {
      return `
        <div class="card center">
          <p>✅ Bạn đã nghe xong hội thoại.</p>
          <div class="row" style="justify-content:center;gap:8px">
            <button class="btn" id="roleplay">🎭 Thử nhập vai (không bắt buộc)</button>
            <a class="btn primary" href="#/lesson/${lesson.id}/test">Sang bước 4: Kiểm tra →</a>
          </div>
        </div>`;
    }
    function bindAfter() {
      const rp = document.getElementById("roleplay");
      if (rp) rp.addEventListener("click", () => { stopped = true; S.listen.stop(); window.speechSynthesis?.cancel(); cleanup = viewDialog(view, lesson); });
    }
    bindAfter();

    async function playAll(slow) {
      if (playing) return;
      playing = true;
      const bubbles = view.querySelectorAll("[data-line]");
      for (let i = 0; i < lesson.dialogue.length; i++) {
        if (stopped) return;
        bubbles.forEach(b => b.classList.toggle("playing", +b.dataset.line === i));
        bubbles[i].scrollIntoView({ behavior: "smooth", block: "center" });
        await S.speak(lesson.dialogue[i].h, { slow });
        await new Promise(r => setTimeout(r, 350));
      }
      if (stopped) return;
      bubbles.forEach(b => b.classList.remove("playing"));
      playing = false;
      completeStep(lesson.id, 3);
      const after = document.getElementById("after");
      after.innerHTML = afterConvo();
      bindAfter();
      after.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    document.getElementById("playAll").addEventListener("click", () => playAll(false));
    document.getElementById("playSlow").addEventListener("click", () => playAll(true));
    return () => { stopped = true; };
  }

  // Bước 4: ✅ Kiểm tra cuối bài (nghe hiểu + nhớ từ và nói)
  function stepTest(view, lesson) {
    let stopped = false;
    const words = shuffle(lesson.vocab);
    const half = Math.ceil(Math.min(8, words.length) / 2);
    const listenQs = words.slice(0, half).map(w => ({
      part: "listen", item: w,
      options: shuffle([w, ...shuffle(lesson.vocab.filter(x => x !== w)).slice(0, 3)])
    }));
    const speakQs = words.slice(half, half * 2).map(w => ({ part: "speak", item: w }));
    const qs = [];
    for (let i = 0; i < Math.max(listenQs.length, speakQs.length); i++) {
      if (listenQs[i]) qs.push(listenQs[i]);
      if (speakQs[i]) qs.push(speakQs[i]);
    }
    const pts = [];
    let idx = 0;

    function show() {
      if (stopped) return;
      if (idx >= qs.length) return finish();
      const q = qs[idx], w = q.item;
      let got = 0, hinted = false, answered = false, busy = false;
      view.innerHTML = `
        <div class="progress"><div style="width:${(idx / qs.length) * 100}%"></div></div>
        <div class="spread">
          <span class="part-tag ${q.part}">${q.part === "listen" ? "👂 Nghe" : "🎤 Nói"}</span>
          <span class="vi">Câu ${idx + 1}/${qs.length}</span>
        </div>
        ${q.part === "listen" ? `
          <p class="center" style="margin-top:16px;font-weight:600">Nghe và chọn nghĩa đúng</p>
          <div class="quiz-play">
            <button class="big-play" data-say="${esc(w.h)}" title="Nghe lại">🔊</button>
            <button class="big-play" style="background:var(--surface-2);color:var(--text);font-size:26px" data-say="${esc(w.h)}" data-slow="1" title="Nghe chậm">🐢</button>
          </div>
          <div class="options">${q.options.map((o, i) => `<button class="option" data-i="${i}"><span>${esc(o.v)}</span></button>`).join("")}</div>` : `
          <div class="card center" style="margin-top:14px;padding:24px 16px">
            <div class="vi">Nói bằng tiếng Trung:</div>
            <div style="font-size:26px;font-weight:700;margin:6px 0">“${esc(w.v)}”</div>
            <div id="hintBox"></div>
            <button class="btn small" id="hint">💡 Gợi ý (trừ nửa điểm)</button>
            <div style="margin-top:16px">${S.canListen ? `<button class="mic" id="mic">🎤</button>` : `<span class="vi">Trình duyệt không nhận diện được giọng nói nên câu này được bỏ qua.</span>`}</div>
            <div class="heard" id="heard"></div>
            <div id="res"></div>
          </div>`}
        <div id="after" style="margin-top:14px"></div>
        <div class="row" style="margin-top:14px;justify-content:flex-end">
          <button class="btn primary" id="next" ${q.part === "speak" && S.canListen ? "disabled" : q.part === "listen" ? "disabled" : ""}>${idx + 1 < qs.length ? "Câu tiếp →" : "Xem kết quả"}</button>
        </div>`;
      const nextBtn = document.getElementById("next");
      nextBtn.addEventListener("click", () => {
        S.listen.stop();
        pts.push({ q, got: q.part === "speak" && !S.canListen ? null : got });
        idx++; show();
      });

      if (q.part === "listen") {
        setTimeout(() => { if (!stopped) S.speak(w.h); }, 250);
        view.querySelectorAll(".option").forEach(btn => btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const ok = q.options[+btn.dataset.i] === w;
          got = ok ? 1 : 0;
          view.querySelectorAll(".option").forEach(b => { b.disabled = true; if (q.options[+b.dataset.i] === w) b.classList.add("correct"); });
          if (!ok) btn.classList.add("wrong");
          document.getElementById("after").innerHTML = `<div class="vi center">${ok ? "✅ Chính xác!" : "❌ Chưa đúng."} <b class="zh">${esc(w.h)}</b> <span class="py">${esc(w.p)}</span> = ${esc(w.v)}</div>`;
          nextBtn.disabled = false;
        }));
        return;
      }

      document.getElementById("hint").addEventListener("click", e => {
        hinted = true; e.target.disabled = true;
        document.getElementById("hintBox").innerHTML = `<div class="py" style="font-size:20px">${esc(w.p)}</div>`;
      });
      const mic = document.getElementById("mic");
      if (!mic) return;
      const heard = document.getElementById("heard");
      mic.addEventListener("click", async () => {
        if (busy) { S.listen.stop(); return; }
        busy = true;
        const r = await recordAndScore(w.h, mic, heard);
        busy = false;
        if (stopped || !r) return;
        const ok = r.score >= PASS_SAY;
        const g = ok ? (hinted ? 0.5 : 1) : 0;
        if (g > got) got = g;
        document.getElementById("res").innerHTML = `
          <div class="result">
            <div>${ok ? (hinted ? "🟡 Đúng, nhưng có xem gợi ý (nửa điểm)." : "✅ Đúng!") : "❌ Chưa đúng."} Đáp án: <b class="zh">${esc(w.h)}</b> <span class="py">${esc(w.p)}</span></div>
            <div class="score ${scoreClass(r.score)}" style="font-size:22px">${r.score}%</div>
            ${syllableView(r)}
            ${compareBtns(r, w.h)}
            ${ok ? "" : `<div class="vi" style="margin-top:6px">Bấm 🎤 để thử lại, hoặc Câu tiếp.</div>`}
          </div>`;
        nextBtn.disabled = false;
      });
    }

    function finish() {
      const counted = pts.filter(x => x.got != null);
      const pct = counted.length ? Math.round(counted.reduce((a, x) => a + x.got, 0) / counted.length * 100) : 0;
      const pass = pct >= PASS_TEST;
      const p = pathOf(lesson.id);
      if (pass) {
        completeStep(lesson.id, 4, { test: Math.max(pct, p.test || 0), done: p.done || today() });
        markLearned(lesson.id);
      }
      const wrong = pts.filter(x => x.got != null && x.got < 1).map(x => x.q.item);
      const nextLesson = LESSONS[LESSONS.indexOf(lesson) + 1];
      window.scrollTo(0, 0);
      view.innerHTML = `
        <div class="card summary">
          <div class="vi">Kiểm tra cuối bài</div>
          <div class="score ${scoreClass(pct)}">${pct}%</div>
          ${pass
            ? `<p><b>🎉 Chúc mừng! Bạn đã hoàn thành Bài ${lessonNo(lesson)}.</b></p><p class="vi">Bài này sẽ có trong bài kiểm tra định kỳ để bạn ôn lại. Bạn cũng có thể ôn luyện thêm bằng các mục Nghe, Nói, Nhập vai ở trên.</p>`
            : `<p>Cần đạt ${PASS_TEST}% để hoàn thành bài. Ôn lại các từ dưới đây rồi làm lại nhé.</p>`}
          ${wrong.length ? `<h2 style="margin-top:14px">Từ cần ôn</h2>
            <div class="word-chips" style="justify-content:center">${wrong.map(w => `<button class="word-chip" data-say="${esc(w.h)}"><span class="zh">${esc(w.h)}</span><span class="py">${esc(w.p)}</span><span class="vi">${esc(w.v)}</span></button>`).join("")}</div>` : ""}
          <div class="row" style="justify-content:center;margin-top:14px">
            <button class="btn" id="again">Làm lại kiểm tra</button>
            ${pass
              ? (nextLesson ? `<a class="btn primary" href="#/lesson/${nextLesson.id}">Học Bài ${lessonNo(nextLesson)} →</a>` : `<a class="btn primary" href="#/">Về trang chủ</a>`)
              : `<a class="btn primary" href="#/lesson/${lesson.id}/words">Ôn lại từ trọng tâm</a>`}
          </div>
        </div>`;
      document.getElementById("again").addEventListener("click", () => { cleanup = stepTest(view, lesson); });
      // Cập nhật thanh bước và mở mục Ôn luyện ngay, không cần tải lại trang.
      if (pass && !app.querySelector(".practice-tabs")) {
        const last = app.querySelector(".steps .step:last-child");
        if (last) { last.classList.add("done"); last.querySelector(".num").textContent = "✓"; }
        app.querySelector(".steps").insertAdjacentHTML("afterend", `
          <nav class="tabs practice-tabs">
            <span class="vi">Ôn luyện thêm:</span>
            ${PRACTICE.map(([k, label]) => `<a class="tab" href="#/lesson/${lesson.id}/${k}">${label}</a>`).join("")}
          </nav>`);
      }
    }

    show();
    return () => { stopped = true; };
  }

  // 👂 Nghe: nghe rồi chọn đáp án
  function viewListen(view, lesson) {
    const pool = [...lesson.vocab, ...lesson.sentences];
    const total = Math.min(8, pool.length);
    const questions = shuffle(pool).slice(0, total).map((item, i) => {
      const type = i % 2 === 0 ? "meaning" : "hanzi";
      // Đáp án nhiễu cùng loại (từ với từ, câu với câu) để không đoán theo độ dài.
      const sameKind = lesson.vocab.includes(item) ? lesson.vocab : lesson.sentences;
      let distract = shuffle(sameKind.filter(x => x !== item)).slice(0, 3);
      if (distract.length < 3) distract = distract.concat(shuffle(pool.filter(x => x !== item && !distract.includes(x))).slice(0, 3 - distract.length));
      return { item, type, options: shuffle([item, ...distract]) };
    });
    let idx = 0, correct = 0, answered = false;

    function show() {
      if (idx >= total) return finish();
      answered = false;
      const q = questions[idx];
      view.innerHTML = `
        <div class="progress"><div style="width:${(idx / total) * 100}%"></div></div>
        <div class="spread"><span class="vi">Câu ${idx + 1}/${total}</span><span class="vi">Đúng: ${correct}</span></div>
        <p class="center" style="margin-top:16px;font-weight:600">
          ${q.type === "meaning" ? "Nghe và chọn nghĩa đúng" : "Nghe và chọn câu bạn vừa nghe"}
        </p>
        <div class="quiz-play">
          <button class="big-play" data-say="${q.item.h}" title="Nghe lại">🔊</button>
          <button class="big-play" style="background:var(--surface-2);color:var(--text);font-size:26px" data-say="${q.item.h}" data-slow="1" title="Nghe chậm">🐢</button>
        </div>
        <div class="options">
          ${q.options.map((o, i) => `
            <button class="option" data-i="${i}">
              ${q.type === "meaning" ? `<span>${o.v}</span>` : `<div class="zh-big">${o.h}</div><div class="py">${o.p}</div>`}
            </button>`).join("")}
        </div>
        <div id="after" style="margin-top:16px"></div>`;
      setTimeout(() => S.speak(q.item.h), 250);

      view.querySelectorAll(".option").forEach(btn => btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const chosen = q.options[+btn.dataset.i];
        const ok = chosen === q.item;
        if (ok) correct++;
        view.querySelectorAll(".option").forEach(b => {
          b.disabled = true;
          if (q.options[+b.dataset.i] === q.item) b.classList.add("correct");
        });
        if (!ok) btn.classList.add("wrong");
        document.getElementById("after").innerHTML = `
          <div class="card item">
            <div class="body">
              <div>${ok ? "✅ Chính xác!" : "❌ Chưa đúng. Đáp án:"}</div>
              <div class="zh-big">${q.item.h}</div>
              <div class="py">${q.item.p}</div>
              <div class="vi">${q.item.v}</div>
            </div>
            ${playBtns(q.item.h)}
          </div>
          <div class="row" style="margin-top:14px;justify-content:flex-end">
            <button class="btn primary" id="next">${idx + 1 < total ? "Câu tiếp →" : "Xem kết quả"}</button>
          </div>`;
        document.getElementById("next").addEventListener("click", () => { idx++; show(); });
      }));
    }

    function finish() {
      const pct = Math.round((correct / total) * 100);
      saveBest(lesson.id, "listen", pct);
      view.innerHTML = `
        <div class="card summary">
          <div class="vi">Kết quả luyện nghe</div>
          <div class="score ${scoreClass(pct)}">${pct}%</div>
          <p>Đúng ${correct}/${total} câu. ${pct >= 80 ? "Tai bạn rất tốt! 👏" : "Nghe lại phần Học rồi thử lần nữa nhé."}</p>
          <div class="row" style="justify-content:center">
            <button class="btn" id="again">Làm lại</button>
            <a class="btn primary" href="#/lesson/${lesson.id}/speak">Sang luyện nói →</a>
          </div>
        </div>`;
      document.getElementById("again").addEventListener("click", () => viewListen(view, lesson));
    }
    show();
  }

  // Khối ghi âm + chấm điểm dùng chung cho Nói và Hội thoại.
  // Trả về Promise<kết quả Pronounce + audioUrl> hoặc null nếu lỗi.
  async function recordAndScore(target, micBtn, heardEl) {
    const cap = await captureSpeech(micBtn, heardEl);
    if (!cap) return null;
    const r = window.Pronounce.best(target, cap.alts);
    heardEl.textContent = r.said ? `Máy nghe được: ${r.said}` : "Không nghe thấy gì. Hãy thử lại.";
    return { ...r, audioUrl: cap.audioUrl };
  }

  // Ghi âm + nhận diện một lượt nói. Trả về { alts, audioUrl, ms } hoặc null nếu lỗi.
  // ms = thời gian từ lúc bật micro tới khi có kết quả.
  async function captureSpeech(micBtn, heardEl) {
    if (!S.canListen) {
      heardEl.innerHTML = `<span style="color:var(--bad)">Trình duyệt không hỗ trợ nhận diện giọng nói. Hãy mở bằng Chrome hoặc Edge.</span>`;
      return null;
    }
    micBtn.classList.add("on");
    micBtn.textContent = "⏹";
    heardEl.textContent = "Đang chuẩn bị micro…";
    const recorder = await S.startRecording();
    heardEl.textContent = "Đang nghe… hãy nói to và rõ";
    const t0 = Date.now();
    try {
      const alts = await S.listen({ onInterim: t => { heardEl.textContent = t || "Đang nghe…"; } });
      const ms = Date.now() - t0;
      const audioUrl = recorder ? await recorder.stop() : null;
      if (!alts.length) heardEl.textContent = "Không nghe thấy gì. Hãy thử lại.";
      return { alts, audioUrl, ms };
    } catch (err) {
      if (recorder) recorder.stop();
      const m = err.message;
      heardEl.innerHTML = `<span style="color:var(--bad)">${
        m === "not-allowed" || m === "service-not-allowed" ? "Bạn cần cho phép trình duyệt dùng micro (bấm biểu tượng ổ khóa/micro trên thanh địa chỉ)." :
        m === "no-speech" ? "Không nghe thấy tiếng nói. Hãy bấm micro và nói lại." :
        m === "network" ? "Lỗi mạng: nhận diện giọng nói của Chrome/Edge cần kết nối Internet." :
        m === "audio-capture" ? "Không tìm thấy micro trên máy." :
        "Có lỗi khi nhận diện giọng nói (" + esc(m) + ")."
      }</span>`;
      return null;
    } finally {
      micBtn.classList.remove("on");
      micBtn.textContent = "🎤";
    }
  }

  // Câu mẫu, mỗi chữ kèm pinyin, tô màu theo kết quả từng âm tiết.
  function syllableView(r) {
    return `<div class="syls">${r.items.map(it => `
      <span class="syl s-${it.status}" title="${esc(it.note)}">
        <span class="syl-py">${esc(it.mark)}</span><span class="syl-ch">${esc(it.ch)}</span>
      </span>`).join("")}</div>`;
  }

  const LEGEND = `<div class="legend"><span class="s-ok">■ đúng</span><span class="s-tone">■ sai thanh</span><span class="s-initial">■ sai phụ âm/vần</span><span class="s-missing">■ thiếu/sai hẳn</span></div>`;

  function issuesView(r) {
    const bad = r.items.filter(it => it.status !== "ok");
    const lines = bad.map(it => `<li><b class="zh">${esc(it.ch)}</b> <span class="py">${esc(it.mark)}</span>: ${esc(it.note)}${it.said ? ` <span class="vi">(máy nghe: ${esc(it.said)})</span>` : ""}</li>`);
    if (r.extra) lines.push(`<li>Bạn nói thừa ${r.extra} âm so với câu mẫu.</li>`);
    if (!lines.length) return `<div class="vi" style="margin-top:8px">✅ Tất cả âm tiết đều khớp!</div>`;
    return `<ul class="issues">${lines.join("")}</ul>${r.fallback ? `<div class="vi" style="font-size:13px">Không tải được thư viện pinyin (cần Internet) nên đang chấm theo chữ.</div>` : ""}`;
  }

  function compareBtns(r, sampleText) {
    return `<div class="row" style="justify-content:center;gap:8px;margin-top:10px">
      ${r.audioUrl ? `<button class="btn small" data-rec="${r.audioUrl}">▶ Nghe giọng bạn</button>` : ""}
      <button class="btn small" data-say="${esc(sampleText)}">🔊 Nghe mẫu</button>
      <button class="btn small" data-say="${esc(sampleText)}" data-slow="1">🐢 Mẫu chậm</button>
    </div>`;
  }

  // 🎤 Nói: đọc theo câu mẫu, chấm điểm
  function viewSpeak(view, lesson) {
    const items = [...lesson.sentences, ...lesson.vocab.slice(0, 4)];
    const best = new Array(items.length).fill(null);
    let idx = 0;
    let listening = false;

    function show() {
      const it = items[idx];
      view.innerHTML = `
        <div class="progress"><div style="width:${(idx / items.length) * 100}%"></div></div>
        <div class="spread"><span class="vi">Câu ${idx + 1}/${items.length}</span><span class="vi">Nghe mẫu → bấm 🎤 → đọc to</span></div>
        <div class="card center" style="margin-top:14px;padding:26px 16px">
          <div class="zh-xl">${it.h}</div>
          <div class="py" style="font-size:18px">${it.p}</div>
          <div class="vi">${it.v}</div>
          <div class="row" style="justify-content:center;margin-top:16px">${playBtns(it.h)}</div>
          <div style="margin-top:22px"><button class="mic" id="mic" title="Bấm để nói">🎤</button></div>
          <div class="heard" id="heard"></div>
          <div id="res"></div>
        </div>
        <div class="row" style="margin-top:16px;justify-content:space-between">
          <button class="btn" id="prev" ${idx === 0 ? "disabled" : ""}>← Trước</button>
          <button class="btn primary" id="next">${idx + 1 < items.length ? "Tiếp →" : "Xem kết quả"}</button>
        </div>`;

      const mic = document.getElementById("mic");
      const heard = document.getElementById("heard");
      mic.addEventListener("click", async () => {
        if (listening) { S.listen.stop(); return; }
        listening = true;
        const r = await recordAndScore(it.h, mic, heard);
        listening = false;
        if (!r) return;
        if (best[idx] == null || r.score > best[idx]) best[idx] = r.score;
        document.getElementById("res").innerHTML = `
          <div class="result">
            <div class="score ${scoreClass(r.score)}">${r.score}%</div>
            ${syllableView(r)}
            ${LEGEND}
            ${issuesView(r)}
            ${compareBtns(r, it.h)}
            <div class="vi" style="margin-top:8px">${
              r.score >= 85 && r.items.every(x => x.status === "ok") ? "Tuyệt vời! Phát âm rất rõ." :
              r.score >= 85 ? "Rất tốt! Chỉ còn chút lỗi nhỏ ở trên, sửa nốt là chuẩn." :
              r.score >= 50 ? "Khá tốt! Nghe lại giọng mình, so với mẫu rồi sửa những âm được đánh dấu." :
              "Hãy nghe mẫu chậm (🐢) rồi đọc lại từng chữ thật rõ."}</div>
          </div>`;
      });
      document.getElementById("prev").addEventListener("click", () => { idx--; show(); });
      document.getElementById("next").addEventListener("click", () => { idx++; idx < items.length ? show() : finish(); });
    }

    function finish() {
      const done = best.filter(x => x != null);
      const avg = done.length ? Math.round(best.reduce((a, b) => a + (b || 0), 0) / items.length) : 0;
      if (done.length) saveBest(lesson.id, "speak", avg);
      view.innerHTML = `
        <div class="card summary">
          <div class="vi">Kết quả luyện nói</div>
          <div class="score ${scoreClass(avg)}">${avg}%</div>
          <p>Bạn đã luyện ${done.length}/${items.length} câu. Điểm trung bình tính cả những câu chưa luyện.</p>
          <div class="row" style="justify-content:center">
            <button class="btn" id="again">Luyện lại</button>
            <a class="btn primary" href="#/lesson/${lesson.id}/dialog">Sang hội thoại →</a>
          </div>
        </div>`;
      document.getElementById("again").addEventListener("click", () => viewSpeak(view, lesson));
    }
    show();
  }

  // 💬 Hội thoại nhập vai
  function viewDialog(view, lesson) {
    let stopped = false;
    view.innerHTML = `
      <p class="sub">Chọn vai của bạn. Máy sẽ nói vai còn lại, đến lượt bạn thì bấm 🎤 và đọc câu của mình.</p>
      <div class="role-pick">
        ${["A", "B"].map(r => `<button class="btn" data-role="${r}">Tôi đóng vai<br><strong>${lesson.roles[r]}</strong></button>`).join("")}
      </div>
      <h2>Xem trước hội thoại</h2>
      <div class="chat">
        ${lesson.dialogue.map(l => `
          <div class="bubble ${l.r === "B" ? "me" : ""}">
            <div class="who">${lesson.roles[l.r]}</div>
            <div class="zh-big" style="font-size:20px">${l.h}</div>
            <div class="py">${l.p}</div>
            <div class="vi">${l.v}</div>
          </div>`).join("")}
      </div>`;
    view.querySelectorAll("[data-role]").forEach(b => b.addEventListener("click", () => play(b.dataset.role)));

    async function play(myRole) {
      const scores = [];
      view.innerHTML = `
        <div class="spread" style="margin-bottom:14px">
          <span class="vi">Bạn: <strong>${lesson.roles[myRole]}</strong></span>
          <button class="btn" id="restart">Chọn lại vai</button>
        </div>
        <div class="chat" id="chat"></div>
        <div id="controls" class="center" style="margin-top:18px"></div>`;
      document.getElementById("restart").addEventListener("click", () => { stopped = true; S.listen.stop(); window.speechSynthesis?.cancel(); cleanup = viewDialog(view, lesson); });
      const chat = document.getElementById("chat");
      const controls = document.getElementById("controls");

      for (let i = 0; i < lesson.dialogue.length; i++) {
        if (stopped) return;
        const line = lesson.dialogue[i];
        const mine = line.r === myRole;
        const bubble = document.createElement("div");
        bubble.className = "bubble" + (mine ? " me pending" : "");
        bubble.innerHTML = `
          <div class="who">${mine ? "Bạn" : lesson.roles[line.r]}</div>
          <div class="zh-big" style="font-size:20px">${line.h}</div>
          <div class="py">${line.p}</div>
          <div class="vi">${line.v}</div>
          <div class="mini-score"></div>`;
        chat.appendChild(bubble);
        bubble.scrollIntoView({ behavior: "smooth", block: "center" });

        if (!mine) {
          controls.innerHTML = `<div class="vi">🔊 ${lesson.roles[line.r]} đang nói…</div>`;
          await S.speak(line.h);
          if (stopped) return;
          await new Promise(r => setTimeout(r, 400));
          continue;
        }

        // Lượt của người học.
        const result = await new Promise(resolve => {
          controls.innerHTML = `
            <div class="vi" style="margin-bottom:10px">Đến lượt bạn! Bấm micro và đọc câu trên.</div>
            <div class="row" style="justify-content:center">
              ${playBtns(line.h)}
              <button class="mic" id="mic">🎤</button>
              <button class="btn" id="skip">Bỏ qua</button>
            </div>
            <div class="heard" id="heard"></div>`;
          const mic = document.getElementById("mic");
          const heard = document.getElementById("heard");
          let busy = false;
          mic.addEventListener("click", async () => {
            if (busy) { S.listen.stop(); return; }
            busy = true;
            const r = await recordAndScore(line.h, mic, heard);
            busy = false;
            if (stopped) return resolve(null);
            if (!r) return;
            bubble.querySelector(".zh-big").innerHTML = syllableView(r);
            bubble.querySelector(".mini-score").innerHTML = `<span class="score ${scoreClass(r.score)}" style="font-size:14px">${r.score}%</span>
              ${r.audioUrl ? `<button class="btn small" data-rec="${r.audioUrl}">▶ Giọng bạn</button>` : ""}`;
            heard.innerHTML += issuesView(r);
            if (r.score >= 60) return resolve(r.score);
            heard.innerHTML += `<div style="margin-top:8px"><button class="btn" id="accept">Chấp nhận & tiếp tục</button> <span class="vi">hoặc bấm 🎤 để thử lại</span></div>`;
            document.getElementById("accept").addEventListener("click", () => resolve(r.score));
          });
          document.getElementById("skip").addEventListener("click", () => resolve(0));
        });
        if (result == null || stopped) return;
        scores.push(result);
        bubble.classList.remove("pending");
        await new Promise(r => setTimeout(r, 300));
      }

      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      saveBest(lesson.id, "dialog", avg);
      controls.innerHTML = `
        <div class="card summary">
          <div class="vi">Hoàn thành hội thoại!</div>
          <div class="score ${scoreClass(avg)}">${avg}%</div>
          <div class="row" style="justify-content:center">
            <button class="btn" id="swap">Đổi vai</button>
            <a class="btn primary" href="#/">Chủ đề khác</a>
          </div>
        </div>`;
      document.getElementById("swap").addEventListener("click", () => play(myRole === "A" ? "B" : "A"));
    }

    return () => { stopped = true; };
  }

  // ---------- 📝 Kiểm tra định kỳ ----------
  function reviewBanner() {
    const next = nextTestDay();
    if (!next) return "";
    if (next <= today()) {
      return `
        <a class="card review-banner due" href="#/review">
          <span class="ico">📝</span>
          <div>
            <div class="t">Đến hạn kiểm tra!</div>
            <div class="vi">Ôn lại ngẫu nhiên các chủ đề bạn đã học (${Object.keys(learned).length} chủ đề). Chỉ mất khoảng 5 phút.</div>
          </div>
          <span class="go">→</span>
        </a>`;
    }
    const left = daysBetween(today(), next);
    return `
      <a class="card review-banner" href="#/review">
        <span class="ico">📅</span>
        <div>
          <div class="t">Bài kiểm tra tiếp theo: ${viDate(next)}</div>
          <div class="vi">Còn ${left} ngày. Bạn vẫn có thể kiểm tra sớm.</div>
        </div>
        <span class="go">→</span>
      </a>`;
  }

  const INTERVALS = [1, 2, 3, 5, 7];
  // Bài kiểm tra gồm 2 phần: 5 câu Nghe rồi 5 câu Nói.
  const LISTEN_TYPES = ["listen-meaning", "listen-hanzi", "listen-meaning", "listen-hanzi", "listen-meaning"];
  const SPEAK_TYPES = ["repeat", "speak", "repeat", "speak", "repeat"];
  const TYPE_LABEL = {
    "listen-meaning": "Nghe và chọn nghĩa đúng",
    "listen-hanzi": "Nghe và chọn câu bạn vừa nghe",
    "repeat": "Nghe rồi nói lại y như vậy",
    "speak": "Nói câu này bằng tiếng Trung"
  };

  function renderReview() {
    const ids = Object.keys(learned);
    const next = nextTestDay();
    const due = isTestDue();
    app.innerHTML = `
      <a href="#/" class="back">← Trang chủ</a>
      <h1>📝 Kiểm tra định kỳ</h1>
      <p class="sub">Sau mỗi khoảng thời gian bạn chọn, web sẽ nhắc làm bài kiểm tra 10 câu lấy ngẫu nhiên từ các chủ đề đã học, gồm <b>5 câu Nghe</b> và <b>5 câu Nói</b> (có chấm phát âm). Những câu bạn hay sai sẽ được hỏi lại nhiều hơn.</p>
      ${ids.length ? `
        <div class="card">
          <div class="vi">Chủ đề đã học</div>
          <div style="font-weight:600">${ids.map(id => LESSONS.find(l => l.id === id)).filter(Boolean).map(l => `${l.icon} ${l.title}`).join(" · ")}</div>
          <div style="margin-top:12px" class="${due ? "due-text" : "vi"}">${due ? "⏰ Đã đến hạn kiểm tra!" : `Bài kiểm tra tiếp theo: <b>${viDate(next)}</b> (còn ${daysBetween(today(), next)} ngày)`}</div>
          <div class="row" style="margin-top:14px"><button class="btn primary" id="startTest">${due ? "Bắt đầu kiểm tra" : "Kiểm tra sớm"}</button></div>
        </div>` : `
        <div class="notice">Bạn chưa học chủ đề nào. Hãy hoàn thành phần Nghe, Nói hoặc Hội thoại của ít nhất một chủ đề, rồi quay lại đây.</div>`}

      <h2>Nhắc kiểm tra sau mỗi</h2>
      <div class="row">
        ${INTERVALS.map(n => `<button class="chip ${n === review.interval ? "on" : ""}" data-iv="${n}">${n} ngày</button>`).join("")}
      </div>

      <h2>Lịch sử kiểm tra</h2>
      ${review.history.length ? `
        <div class="items">
          ${review.history.slice(-10).reverse().map(h => `
            <div class="card spread" style="padding:12px 16px">
              <span>${viDate(h.date)}</span>
              <span class="vi">${h.listen != null ? `👂 ${h.listen}%` : ""} ${h.speak != null ? `· 🎤 ${h.speak}%` : ""}</span>
              <span class="score ${scoreClass(h.score)}" style="font-size:20px">${h.score}%</span>
            </div>`).join("")}
        </div>` : `<p class="vi">Chưa có bài kiểm tra nào.</p>`}`;

    app.querySelectorAll("[data-iv]").forEach(b => b.addEventListener("click", () => {
      review.interval = +b.dataset.iv; saveReview(); updateNavBadge(); renderReview();
    }));
    const start = document.getElementById("startTest");
    if (start) start.addEventListener("click", () => { cleanup = runTest(); });
  }

  // Chọn ngẫu nhiên có trọng số: câu hay sai hoặc chưa từng kiểm tra được ưu tiên.
  function pickItems(pool, n) {
    const weighted = pool.map(it => {
      const st = review.items[it.key];
      const w = st ? Math.max(0.3, 1 + 2 * st.w - 0.5 * st.r) : 2.5;
      return { it, w };
    });
    const out = [];
    while (out.length < n && weighted.length) {
      const total = weighted.reduce((a, x) => a + x.w, 0);
      let r = Math.random() * total, k = 0;
      while (k < weighted.length - 1 && (r -= weighted[k].w) > 0) k++;
      out.push(weighted.splice(k, 1)[0].it);
    }
    return out;
  }

  function buildTest() {
    const pool = [];
    Object.keys(learned).forEach(id => {
      const l = LESSONS.find(x => x.id === id);
      if (!l) return;
      l.vocab.forEach(v => pool.push({ ...v, kind: "vocab", lesson: l, key: `${id}|${v.h}` }));
      l.sentences.forEach(v => pool.push({ ...v, kind: "sentence", lesson: l, key: `${id}|${v.h}` }));
    });
    const all = [];
    LESSONS.forEach(l => {
      l.vocab.forEach(v => all.push({ ...v, kind: "vocab" }));
      l.sentences.forEach(v => all.push({ ...v, kind: "sentence" }));
    });
    const items = pickItems(pool, Math.min(10, pool.length));
    const half = Math.ceil(items.length / 2);
    return items.map((item, i) => {
      const part = i < half ? "listen" : "speak";
      let type = part === "listen" ? LISTEN_TYPES[i % 5] : SPEAK_TYPES[(i - half) % 5];
      // Trình duyệt không nhận diện được giọng nói: phần Nói đổi thành câu nghe.
      if (part === "speak" && !S.canListen) type = LISTEN_TYPES[i % 5];
      // Đáp án nhiễu: ưu tiên cùng loại (từ/câu) trong các chủ đề đã học.
      const same = x => x.kind === item.kind && x.h !== item.h && x.v !== item.v;
      let distract = shuffle(pool.filter(same)).slice(0, 3);
      if (distract.length < 3) {
        distract = distract.concat(shuffle(all.filter(x => same(x) && !distract.some(d => d.h === x.h))).slice(0, 3 - distract.length));
      }
      return { item, type, part: type.startsWith("listen") ? "listen" : "speak", options: shuffle([item, ...distract]) };
    });
  }

  function runTest() {
    let stopped = false;
    const questions = buildTest();
    const total = questions.length;
    const results = []; // { q, points, ok }
    let idx = 0;

    function record(q, points) {
      const ok = points >= 1;
      results.push({ q, points, ok });
      const st = review.items[q.item.key] || (review.items[q.item.key] = { r: 0, w: 0 });
      if (ok) st.r++; else st.w++;
      st.last = today();
    }

    function nextBtn(after) {
      after.insertAdjacentHTML("beforeend", `
        <div class="row" style="margin-top:14px;justify-content:flex-end">
          <button class="btn primary" id="next">${idx + 1 < total ? "Câu tiếp →" : "Xem kết quả"}</button>
        </div>`);
      document.getElementById("next").addEventListener("click", () => { idx++; show(); });
    }

    function answerCard(it, label) {
      return `
        <div class="card item">
          <div class="body">
            ${label ? `<div>${label}</div>` : ""}
            <div class="zh-big">${esc(it.h)}</div>
            <div class="py">${esc(it.p)}</div>
            <div class="vi">${esc(it.v)} · <span style="font-size:13px">${it.lesson.icon} ${esc(it.lesson.title)}</span></div>
          </div>
          ${playBtns(it.h)}
        </div>`;
    }

    function show() {
      if (stopped) return;
      if (idx >= total) return finish();
      window.scrollTo(0, 0);
      const q = questions[idx];
      const it = q.item;
      const head = `
        <a href="#/review" class="back">← Thoát bài kiểm tra</a>
        <div class="progress"><div style="width:${(idx / total) * 100}%"></div></div>
        <div class="spread">
          <span class="part-tag ${q.part}">${q.part === "listen" ? "👂 Phần 1: Nghe" : "🎤 Phần 2: Nói"}</span>
          <span class="vi">Câu ${idx + 1}/${total} · ${it.lesson.icon} ${esc(it.lesson.title)}</span>
        </div>
        <p class="center" style="margin-top:16px;font-weight:600">${TYPE_LABEL[q.type]}</p>`;

      if (q.part === "speak") {
        const repeat = q.type === "repeat";
        let hinted = false, best = null, busy = false, finished = false;
        app.innerHTML = `
          ${head}
          <div class="card center" style="padding:24px 16px">
            ${repeat ? `
              <div class="quiz-play" style="margin:4px 0 0">
                <button class="big-play" data-say="${esc(it.h)}" title="Nghe lại">🔊</button>
                <button class="big-play" style="background:var(--surface-2);color:var(--text);font-size:26px" data-say="${esc(it.h)}" data-slow="1" title="Nghe chậm">🐢</button>
              </div>
              <div class="vi" style="margin-top:8px">Nghe được bao nhiêu lần cũng được, rồi bấm 🎤 và nói lại.</div>` : `
              <div style="font-size:22px;font-weight:600">“${esc(it.v)}”</div>`}
            <div id="hint" style="margin-top:10px"></div>
            <div class="row" style="justify-content:center;margin-top:12px">
              <button class="btn small" id="hintBtn">💡 ${repeat ? "Xem chữ" : "Gợi ý"} (trừ nửa điểm)</button>
            </div>
            <div style="margin-top:18px"><button class="mic" id="mic">🎤</button></div>
            <div class="heard" id="heard"></div>
            <div id="res"></div>
          </div>
          <div id="after"></div>`;
        const after = document.getElementById("after");
        const mic = document.getElementById("mic");
        const hintBtn = document.getElementById("hintBtn");
        if (repeat) setTimeout(() => { if (!stopped) S.speak(it.h); }, 250);
        const done = () => {
          if (finished) return;
          finished = true;
          const pts = best && best.score >= 70 ? (hinted ? 0.5 : 1) : 0;
          record(q, pts);
          mic.disabled = true;
          hintBtn.disabled = true;
          after.innerHTML = `<div style="margin-top:14px">${answerCard(it, pts >= 1 ? "✅ Chính xác!" : pts > 0 ? "🟡 Đúng, nhưng có dùng gợi ý (được nửa điểm)." : "❌ Chưa đạt. Câu đúng là:")}</div>`;
          nextBtn(after);
        };
        hintBtn.addEventListener("click", () => {
          hinted = true;
          hintBtn.disabled = true;
          document.getElementById("hint").innerHTML = `<div class="zh-big">${esc(it.h)}</div><div class="py">${esc(it.p)}</div>`;
        });
        mic.addEventListener("click", async () => {
          if (busy) { S.listen.stop(); return; }
          busy = true;
          const r = await recordAndScore(it.h, mic, document.getElementById("heard"));
          busy = false;
          if (!r || stopped || finished) return;
          if (!best || r.score > best.score) best = r;
          document.getElementById("res").innerHTML = `
            <div class="result">
              <div class="score ${scoreClass(r.score)}">${r.score}%</div>
              ${syllableView(r)}
              ${issuesView(r)}
              ${r.audioUrl ? `<div class="row" style="justify-content:center;margin-top:8px"><button class="btn small" data-rec="${r.audioUrl}">▶ Nghe giọng bạn</button></div>` : ""}
            </div>`;
          if (r.score >= 70) return done();
          if (!document.getElementById("giveup")) {
            after.innerHTML = `
              <div class="row" style="justify-content:center;margin-top:12px">
                <span class="vi">Cần đạt 70% trở lên. Bấm 🎤 để thử lại, hoặc</span>
                <button class="btn small" id="giveup">Xem đáp án</button>
              </div>`;
            document.getElementById("giveup").addEventListener("click", done);
          }
        });
        return;
      }

      // Câu trắc nghiệm.
      const listen = q.type.startsWith("listen");
      const showHanzi = q.type !== "listen-meaning";
      app.innerHTML = `
        ${head}
        ${listen ? `
          <div class="quiz-play">
            <button class="big-play" data-say="${esc(it.h)}" title="Nghe lại">🔊</button>
            <button class="big-play" style="background:var(--surface-2);color:var(--text);font-size:26px" data-say="${esc(it.h)}" data-slow="1" title="Nghe chậm">🐢</button>
          </div>` : `
          <div class="card center" style="margin:14px 0 18px;font-size:22px;font-weight:600">“${esc(it.v)}”</div>`}
        <div class="options">
          ${q.options.map((o, i) => `
            <button class="option" data-i="${i}">
              ${showHanzi ? `<div class="zh-big">${esc(o.h)}</div>${listen ? `<div class="py">${esc(o.p)}</div>` : ""}` : `<span>${esc(o.v)}</span>`}
            </button>`).join("")}
        </div>
        <div id="after" style="margin-top:16px"></div>`;
      if (listen) setTimeout(() => { if (!stopped) S.speak(it.h); }, 250);

      let answered = false;
      app.querySelectorAll(".option").forEach(btn => btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const ok = q.options[+btn.dataset.i] === it;
        record(q, ok ? 1 : 0);
        app.querySelectorAll(".option").forEach(b => {
          b.disabled = true;
          if (q.options[+b.dataset.i] === it) b.classList.add("correct");
        });
        if (!ok) btn.classList.add("wrong");
        const after = document.getElementById("after");
        after.innerHTML = answerCard(it, ok ? "✅ Chính xác!" : "❌ Chưa đúng. Đáp án:");
        if (!listen) S.speak(it.h);
        nextBtn(after);
      }));
    }

    function finish() {
      const pts = results.reduce((a, r) => a + r.points, 0);
      const correct = results.filter(r => r.ok).length;
      const score = total ? Math.round((pts / total) * 100) : 0;
      const partScore = part => {
        const rs = results.filter(r => r.q.part === part);
        return rs.length ? Math.round(rs.reduce((a, r) => a + r.points, 0) / rs.length * 100) : null;
      };
      const listenScore = partScore("listen"), speakScore = partScore("speak");
      review.lastTest = today();
      review.history.push({ date: today(), score, correct, total, listen: listenScore, speak: speakScore });
      if (review.history.length > 50) review.history.shift();
      saveReview();
      updateNavBadge();
      const wrong = results.filter(r => !r.ok);
      window.scrollTo(0, 0);
      app.innerHTML = `
        <a href="#/" class="back">← Trang chủ</a>
        <div class="card summary">
          <div class="vi">Kết quả kiểm tra</div>
          <div class="score ${scoreClass(score)}">${score}%</div>
          <div class="part-scores">
            ${listenScore != null ? `<div><div class="vi">👂 Nghe</div><div class="score ${scoreClass(listenScore)}" style="font-size:26px">${listenScore}%</div></div>` : ""}
            ${speakScore != null ? `<div><div class="vi">🎤 Nói</div><div class="score ${scoreClass(speakScore)}" style="font-size:26px">${speakScore}%</div></div>` : ""}
          </div>
          ${!S.canListen ? `<p class="vi" style="font-size:13px">Trình duyệt này không nhận diện được giọng nói nên phần Nói đã đổi thành câu nghe. Hãy dùng Chrome hoặc Edge để kiểm tra cả phần Nói.</p>` : ""}
          <p>Đúng ${correct}/${total} câu. ${score >= 80 ? "Bạn nhớ bài rất tốt! 👏" : score >= 50 ? "Khá ổn, hãy ôn lại những câu bên dưới." : "Hãy ôn lại các chủ đề rồi thử lại nhé."}</p>
          <p class="vi">Bài kiểm tra tiếp theo: <b>${viDate(nextTestDay())}</b></p>
          <div class="row" style="justify-content:center">
            <a class="btn" href="#/review">Lịch sử</a>
            <a class="btn primary" href="#/">Về trang chủ</a>
          </div>
        </div>
        ${wrong.length ? `
          <h2>Cần ôn lại (${wrong.length})</h2>
          <div class="items">${wrong.map(r => answerCard(r.q.item, "")).join("")}</div>
          <p class="vi">Những câu này sẽ được hỏi nhiều hơn ở lần kiểm tra sau.</p>` : ""}`;
    }

    show();
    return () => { stopped = true; };
  }

  // ---------- 🗣️ Luyện nói giao tiếp (4 cấp độ) ----------
  const TALK = window.TALK;
  const TALK_LEVELS = window.TALK_LEVELS;
  const talkBest = store.get("zh-talk", {});
  const talkSet = Object.assign({ topic: "all" }, store.get("zh-talk-set", {}));
  const TALK_COUNT = 8;
  const L4_LIMIT_MS = 10000; // 8 giây + chút thời gian máy xử lý

  function talkTopics(sel) {
    if (sel === "learned") return Object.keys(learned).filter(id => TALK[id]);
    if (sel !== "all" && TALK[sel]) return [sel];
    return Object.keys(TALK);
  }

  function renderTalk() {
    const hasLearned = Object.keys(learned).some(id => TALK[id]);
    if (talkSet.topic === "learned" && !hasLearned) talkSet.topic = "all";
    app.innerHTML = `
      <a href="#/" class="back">← Trang chủ</a>
      <h1>🗣️ Luyện nói giao tiếp</h1>
      <p class="sub">Máy hỏi, bạn trả lời bằng giọng nói, giống nói chuyện thật. Bắt đầu từ Cấp 1, đạt từ 80% thì lên cấp tiếp theo.</p>
      ${!S.canListen ? `<div class="notice">⚠️ Trình duyệt này không nhận diện được giọng nói. Hãy mở bằng Chrome hoặc Edge để luyện phần này.</div>` : ""}

      <h2>Chủ đề</h2>
      <div class="scenarios">
        <button class="chip ${talkSet.topic === "all" ? "on" : ""}" data-tp="all">🎲 Trộn tất cả</button>
        ${hasLearned ? `<button class="chip ${talkSet.topic === "learned" ? "on" : ""}" data-tp="learned">✅ Chủ đề đã học</button>` : ""}
        ${LESSONS.filter(l => TALK[l.id]).map(l => `<button class="chip ${talkSet.topic === l.id ? "on" : ""}" data-tp="${l.id}">${l.icon} ${esc(l.title)}</button>`).join("")}
      </div>

      <h2>Chọn cấp độ</h2>
      <div class="levels">
        ${TALK_LEVELS.map(L => {
          const best = talkBest[L.n];
          const prev = talkBest[L.n - 1];
          const ready = L.n === 1 || (prev != null && prev >= 80);
          return `
          <div class="card level-card ${best != null && best >= 80 ? "passed" : ""}">
            <div class="lv-ico">${L.icon}</div>
            <div class="lv-body">
              <div class="t">${L.title}</div>
              <div class="vi">${L.desc}</div>
              <div class="badges" style="margin-top:6px">
                ${best != null ? `<span class="badge ${best >= 80 ? "done" : ""}">Cao nhất ${best}%</span>` : `<span class="badge">Chưa luyện</span>`}
                ${!ready ? `<span class="badge">Nên đạt 80% ở cấp ${L.n - 1} trước</span>` : ""}
              </div>
            </div>
            <button class="btn ${ready ? "primary" : ""}" data-lv="${L.n}">Bắt đầu</button>
          </div>`;
        }).join("")}
      </div>`;

    app.querySelectorAll("[data-tp]").forEach(b => b.addEventListener("click", () => {
      talkSet.topic = b.dataset.tp; store.set("zh-talk-set", talkSet);
      app.querySelectorAll("[data-tp]").forEach(x => x.classList.toggle("on", x === b));
    }));
    app.querySelectorAll("[data-lv]").forEach(b => b.addEventListener("click", () => {
      cleanup = runTalk(+b.dataset.lv, talkSet.topic);
    }));
  }

  // Câu trả lời tự do có đúng ý không: chứa từ khóa và không phải nhắc lại câu hỏi.
  function judgeFree(item, alts) {
    // Câu chào (你好→你好, 再见→再见) thì nhắc lại chính là câu trả lời đúng.
    const qn = item.a.some(a => S.normalize(a.h) === S.normalize(item.q.h)) ? null : S.normalize(item.q.h);
    let parrot = false;
    for (const alt of alts) {
      const n = S.normalize(alt);
      if (!n) continue;
      if (n === qn) { parrot = true; continue; }
      if (item.ok.some(k => n.includes(k))) return { ok: true, said: alt };
    }
    return { ok: false, parrot, said: alts[0] || "" };
  }

  function runTalk(level, topicSel) {
    let stopped = false;
    const L = TALK_LEVELS.find(x => x.n === level);
    const pool = [];
    talkTopics(topicSel).forEach(id => TALK[id].forEach(item => pool.push({ ...item, lesson: LESSONS.find(l => l.id === id) })));
    const questions = shuffle(pool).slice(0, TALK_COUNT);
    const total = questions.length;
    const points = [];
    let idx = 0;

    const sampleList = (answers, label) => `
      <div class="samples">
        <div class="vi" style="margin-bottom:6px">${label}</div>
        ${answers.map(a => `
          <div class="card item" style="padding:10px 12px">
            <div class="body">
              <div class="zh-big" style="font-size:19px">${esc(a.h)}</div>
              <div class="py">${esc(a.p)}</div>
              <div class="vi">${esc(a.v)}</div>
            </div>
            ${playBtns(a.h)}
          </div>`).join("")}
      </div>`;

    function show() {
      if (stopped) return;
      if (idx >= total) return finish();
      window.scrollTo(0, 0);
      const item = questions[idx];
      const showQ = level <= 2;
      const answer = level === 1 ? item.a[Math.floor(Math.random() * item.a.length)] : null;
      let best = 0, hinted = false, busy = false;

      app.innerHTML = `
        <a href="#/talk" class="back">← Thoát</a>
        <div class="progress"><div style="width:${(idx / total) * 100}%"></div></div>
        <div class="spread">
          <span class="part-tag speak">${L.icon} ${esc(L.title)}</span>
          <span class="vi">Câu ${idx + 1}/${total} · ${item.lesson.icon} ${esc(item.lesson.title)}</span>
        </div>

        <div class="talk-q">
          <div class="who">🧑 Người hỏi</div>
          ${showQ ? `
            <div class="zh-big">${esc(item.q.h)}</div>
            <div class="py">${esc(item.q.p)}</div>
            <div class="vi">${esc(item.q.v)}</div>
            <div style="margin-top:6px">${playBtns(item.q.h)}</div>` : `
            <div class="row" style="gap:8px">
              <button class="big-play" style="width:64px;height:64px;font-size:26px" data-say="${esc(item.q.h)}" title="Nghe lại câu hỏi">🔊</button>
              <button class="big-play" style="width:64px;height:64px;font-size:22px;background:var(--surface-2);color:var(--text)" data-say="${esc(item.q.h)}" data-slow="1" title="Nghe chậm">🐢</button>
              ${level === 3 ? `<button class="btn small" id="showQ">👁 Xem câu hỏi (trừ nửa điểm)</button>` : ""}
            </div>
            <div id="qText"></div>`}
        </div>

        <div class="card center talk-a">
          ${level === 1 ? `
            <div class="vi">Đọc to câu trả lời này:</div>
            <div class="zh-xl" style="font-size:28px">${esc(answer.h)}</div>
            <div class="py">${esc(answer.p)}</div>
            <div class="vi">${esc(answer.v)}</div>
            <div class="row" style="justify-content:center;margin-top:8px">${playBtns(answer.h)}</div>` : ""}
          ${level === 2 ? `
            <div class="vi">Chọn một ý dưới đây và nói bằng tiếng Trung:</div>
            <div class="ideas">
              ${item.a.map((a, i) => `
                <div class="idea">
                  <div>💬 ${esc(a.v)}</div>
                  <div class="idea-zh" hidden><span class="zh-big" style="font-size:18px">${esc(a.h)}</span> <span class="py">${esc(a.p)}</span></div>
                </div>`).join("")}
            </div>
            <button class="btn small" id="hintBtn" style="margin-top:8px">💡 Xem chữ (trừ nửa điểm)</button>` : ""}
          ${level === 3 ? `<div class="vi">Nghe câu hỏi rồi tự trả lời bằng tiếng Trung.</div>` : ""}
          ${level === 4 ? `<div class="vi" id="l4msg">Nghe câu hỏi… micro sẽ tự bật, hãy trả lời ngay trong 8 giây!</div>` : ""}
          <div style="margin-top:14px"><button class="mic" id="mic">🎤</button></div>
          ${level === 4 ? `<div class="countdown" id="cd"></div>` : ""}
          <div class="heard" id="heard"></div>
          <div id="res"></div>
        </div>
        <div class="row" style="margin-top:14px;justify-content:space-between">
          <button class="btn" id="skip">Bỏ qua</button>
          <button class="btn primary" id="next" disabled>${idx + 1 < total ? "Câu tiếp →" : "Xem kết quả"}</button>
        </div>`;

      const mic = document.getElementById("mic");
      const heard = document.getElementById("heard");
      const res = document.getElementById("res");
      const nextBtn = document.getElementById("next");
      const penalty = () => (hinted ? 0.5 : 1);

      const showQBtn = document.getElementById("showQ");
      if (showQBtn) showQBtn.addEventListener("click", () => {
        hinted = true; showQBtn.disabled = true;
        document.getElementById("qText").innerHTML = `<div class="zh-big" style="margin-top:8px">${esc(item.q.h)}</div><div class="py">${esc(item.q.p)}</div><div class="vi">${esc(item.q.v)}</div>`;
      });
      const hintBtn = document.getElementById("hintBtn");
      if (hintBtn) hintBtn.addEventListener("click", () => {
        hinted = true; hintBtn.disabled = true;
        app.querySelectorAll(".idea-zh").forEach(x => { x.hidden = false; });
      });

      let cdTimer = null;
      function startCountdown() {
        const cd = document.getElementById("cd");
        if (!cd) return;
        let left = 8;
        cd.textContent = `⏱ ${left}`;
        clearInterval(cdTimer);
        cdTimer = setInterval(() => {
          left--;
          cd.textContent = left > 0 ? `⏱ ${left}` : "⏱ Hết giờ!";
          if (left <= 0) { clearInterval(cdTimer); S.listen.stop(); }
        }, 1000);
      }

      async function attempt() {
        if (busy) { S.listen.stop(); return; }
        busy = true;
        if (level === 4) startCountdown();
        const cap = await captureSpeech(mic, heard);
        clearInterval(cdTimer);
        busy = false;
        if (stopped || !cap) return;
        if (!cap.alts.length) return;
        const rec = cap.audioUrl ? `<button class="btn small" data-rec="${cap.audioUrl}">▶ Nghe giọng bạn</button>` : "";
        let got = 0, html = "";

        if (level === 1 || level === 2) {
          // Chấm phát âm so với câu mẫu (cấp 2: lấy ý khớp nhất).
          const targets = level === 1 ? [answer] : item.a;
          let r = null, which = null;
          targets.forEach(t => { const x = window.Pronounce.best(t.h, cap.alts); if (!r || x.score > r.score) { r = x; which = t; } });
          heard.textContent = `Máy nghe được: ${r.said}`;
          const pass = r.score >= 70;
          got = pass ? penalty() : 0;
          html = `
            <div class="result">
              <div class="vi">${level === 2 ? `Bạn chọn ý: “${esc(which.v)}”` : ""}</div>
              <div class="score ${scoreClass(r.score)}">${r.score}%</div>
              ${syllableView(r)}
              ${issuesView(r)}
              <div class="row" style="justify-content:center;gap:8px;margin-top:8px">${rec}
                <button class="btn small" data-say="${esc(which.h)}">🔊 Nghe mẫu</button></div>
              <div style="margin-top:8px">${pass ? (hinted ? "🟡 Đạt, nhưng có xem chữ (được nửa điểm)." : "✅ Đạt! Bấm Câu tiếp, hoặc nói lại cho hay hơn.") : "Cần đạt 70%. Bấm 🎤 để nói lại."}</div>
            </div>`;
        } else {
          const j = judgeFree(item, cap.alts);
          const late = level === 4 && cap.ms > L4_LIMIT_MS;
          heard.textContent = `Máy nghe được: ${j.said}`;
          const pass = j.ok && !late;
          got = pass ? penalty() : 0;
          // Nếu câu trả lời gần với một câu mẫu thì chấm thêm phát âm.
          let pron = null;
          item.a.forEach(t => { const x = window.Pronounce.best(t.h, cap.alts); if (!pron || x.score > pron.score) pron = x; });
          html = `
            <div class="result">
              <div style="font-size:18px;font-weight:600">${
                pass ? (hinted ? "🟡 Đúng ý, nhưng có xem câu hỏi (được nửa điểm)." : "✅ Trả lời đúng ý!") :
                late ? "⏱ Đúng ý nhưng hơi chậm. Thử trả lời nhanh hơn nhé!" :
                j.parrot ? "🔁 Bạn đang nhắc lại câu hỏi. Hãy trả lời câu hỏi nhé!" :
                "❌ Câu trả lời chưa đúng ý câu hỏi."}</div>
              ${pron && pron.score >= 60 ? `<div class="vi" style="margin-top:6px">Phát âm so với câu mẫu gần nhất: <b>${pron.score}%</b></div>${syllableView(pron)}` : ""}
              <div class="row" style="justify-content:center;gap:8px;margin-top:8px">${rec}</div>
              ${sampleList(item.a, pass ? "Một vài cách trả lời khác:" : "Bạn có thể trả lời như sau:")}
            </div>`;
        }
        if (got > best) best = got;
        res.innerHTML = html;
        nextBtn.disabled = false;
        if (level === 4 && !(got > 0)) {
          res.insertAdjacentHTML("beforeend", `<button class="btn small" id="again4" style="margin-top:10px">🔁 Nghe lại câu hỏi và thử lại</button>`);
          document.getElementById("again4").addEventListener("click", askL4);
        }
      }

      async function askL4() {
        res.innerHTML = "";
        heard.textContent = "";
        mic.disabled = true;
        await S.speak(item.q.h);
        if (stopped) return;
        mic.disabled = false;
        const msg = document.getElementById("l4msg");
        if (msg) msg.textContent = "Trả lời ngay!";
        attempt();
      }

      mic.addEventListener("click", attempt);
      document.getElementById("skip").addEventListener("click", () => { S.listen.stop(); points.push(0); idx++; show(); });
      nextBtn.addEventListener("click", () => { S.listen.stop(); points.push(best); idx++; show(); });

      if (level === 4) setTimeout(() => { if (!stopped) askL4(); }, 400);
      else setTimeout(() => { if (!stopped) S.speak(item.q.h); }, 300);
    }

    function finish() {
      const score = total ? Math.round(points.reduce((a, b) => a + b, 0) / total * 100) : 0;
      if (talkBest[level] == null || score > talkBest[level]) { talkBest[level] = score; store.set("zh-talk", talkBest); }
      const nextL = TALK_LEVELS.find(x => x.n === level + 1);
      window.scrollTo(0, 0);
      app.innerHTML = `
        <a href="#/talk" class="back">← Luyện nói giao tiếp</a>
        <div class="card summary">
          <div class="vi">${L.icon} ${esc(L.title)}</div>
          <div class="score ${scoreClass(score)}">${score}%</div>
          <p>${score >= 80 ? "Tuyệt vời! 👏" : score >= 50 ? "Khá tốt, luyện thêm vài lần nữa nhé." : "Đừng nản, hãy thử lại hoặc xuống cấp dễ hơn."}</p>
          ${score >= 80 && nextL ? `<p><b>Bạn đã sẵn sàng lên ${esc(nextL.title)}!</b></p>` : ""}
          <div class="row" style="justify-content:center">
            <button class="btn" id="again">Luyện lại</button>
            ${score >= 80 && nextL ? `<button class="btn primary" id="up">Lên cấp ${nextL.n} →</button>` : `<a class="btn primary" href="#/talk">Chọn cấp khác</a>`}
          </div>
        </div>`;
      document.getElementById("again").addEventListener("click", () => { cleanup = runTalk(level, topicSel); });
      const up = document.getElementById("up");
      if (up) up.addEventListener("click", () => { cleanup = runTalk(level + 1, topicSel); });
    }

    show();
    return () => { stopped = true; };
  }

  route();
})();
