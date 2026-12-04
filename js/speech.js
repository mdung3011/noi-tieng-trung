// Giọng đọc (TTS) và nhận diện giọng nói (ASR) dùng Web Speech API của trình duyệt.
(function () {
  const synth = window.speechSynthesis;
  let zhVoice = null;

  function pickVoice() {
    if (!synth) return;
    const voices = synth.getVoices();
    const zh = voices.filter(v => /^zh[-_]CN/i.test(v.lang) || /^cmn/i.test(v.lang));
    const any = zh.length ? zh : voices.filter(v => /^zh/i.test(v.lang) && !/HK|TW/i.test(v.lang));
    const preferred = ["Xiaoxiao", "Google 普通话", "Yunxi", "Tingting", "Huihui"];
    zhVoice = null;
    for (const name of preferred) {
      zhVoice = any.find(v => v.name.includes(name));
      if (zhVoice) break;
    }
    if (!zhVoice) zhVoice = any[0] || null;
  }

  if (synth) {
    pickVoice();
    synth.addEventListener?.("voiceschanged", pickVoice);
  }

  // Đọc một câu tiếng Trung. Trả về Promise kết thúc khi đọc xong.
  function speak(text, { slow = false } = {}) {
    return new Promise(resolve => {
      if (!synth) return resolve();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      if (zhVoice) u.voice = zhVoice;
      u.rate = slow ? 0.6 : 0.9;
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      u.onend = finish;
      u.onerror = finish;
      // Phòng khi trình duyệt không bắn sự kiện onend.
      setTimeout(finish, 1500 + text.length * (slow ? 600 : 350));
      synth.speak(u);
    });
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Nghe người dùng nói một lần. onInterim nhận văn bản tạm thời.
  // Trả về Promise<string[]> các phương án nhận diện (tốt nhất trước).
  function listen({ onInterim } = {}) {
    return new Promise((resolve, reject) => {
      if (!Recognition) return reject(new Error("unsupported"));
      if (synth) synth.cancel();
      const rec = new Recognition();
      rec.lang = "zh-CN";
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      rec.continuous = false;
      let finals = [];
      rec.onresult = e => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) {
            finals = Array.from(r).map(a => a.transcript);
          } else {
            interim += r[0].transcript;
          }
        }
        if (onInterim) onInterim(finals[0] || interim);
      };
      rec.onerror = e => reject(new Error(e.error || "error"));
      rec.onend = () => resolve(finals);
      rec.start();
      listen.current = rec;
    });
  }
  listen.stop = () => { try { listen.current && listen.current.stop(); } catch (_) {} };

  // ---- Chấm điểm phát âm ----
  const DIGITS = "零一二三四五六七八九";
  function numToZh(n) {
    n = parseInt(n, 10);
    if (isNaN(n)) return "";
    if (n < 10) return DIGITS[n];
    if (n < 20) return "十" + (n % 10 ? DIGITS[n % 10] : "");
    if (n < 100) return DIGITS[Math.floor(n / 10)] + "十" + (n % 10 ? DIGITS[n % 10] : "");
    return String(n).split("").map(d => DIGITS[+d]).join("");
  }

  // Bỏ dấu câu, khoảng trắng, chữ 儿 hóa; đổi số Ả Rập sang chữ Hán.
  function normalize(s) {
    return (s || "")
      .replace(/\d+/g, m => numToZh(m))
      .replace(/哪里/g, "哪儿")
      .replace(/这里/g, "这儿")
      .replace(/那里/g, "那儿")
      .replace(/儿/g, "")
      .replace(/[^一-鿿]/g, "");
  }

  // Bảng LCS để tìm chữ nào trong câu mẫu đã được nói đúng.
  function matchMask(target, said) {
    const n = target.length, m = said.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i][j] = target[i] === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const mask = new Array(n).fill(false);
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (target[i] === said[j]) { mask[i] = true; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
    return { mask, common: dp[0][0] };
  }

  // Điểm 0–100: phạt cả chữ thiếu lẫn chữ thừa.
  function score(targetRaw, saidRaw) {
    const target = normalize(targetRaw);
    const said = normalize(saidRaw);
    if (!target) return { score: 0, mask: [], target };
    const { mask, common } = matchMask(target, said);
    const s = Math.round((2 * common) / (target.length + Math.max(said.length, 1)) * 100);
    return { score: Math.min(100, s), mask, target };
  }

  // Chọn phương án nhận diện cho điểm cao nhất.
  function bestOf(targetRaw, alternatives) {
    let best = { score: -1, said: "" };
    for (const alt of alternatives) {
      const r = score(targetRaw, alt);
      if (r.score > best.score) best = { ...r, said: alt };
    }
    if (best.score < 0) best = { ...score(targetRaw, ""), said: "" };
    return best;
  }

  // ---- Ghi âm giọng người học để nghe lại ----
  // Trả về đối tượng có stop() -> Promise<url của bản ghi | null>, hoặc null nếu không ghi được.
  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.start();
      return {
        stop: () => new Promise(resolve => {
          const finish = () => {
            stream.getTracks().forEach(t => t.stop());
            resolve(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" })) : null);
          };
          if (rec.state === "inactive") return finish();
          rec.onstop = finish;
          rec.stop();
        })
      };
    } catch (_) {
      return null;
    }
  }

  let currentAudio = null;
  function playRecording(url) {
    if (!url) return;
    if (synth) synth.cancel();
    if (currentAudio) currentAudio.pause();
    currentAudio = new Audio(url);
    currentAudio.play().catch(() => {});
  }

  window.Speech = {
    speak,
    listen,
    startRecording,
    playRecording,
    normalize,
    score,
    bestOf,
    canSpeak: !!synth,
    canListen: !!Recognition,
    hasChineseVoice: () => !!zhVoice
  };
})();
