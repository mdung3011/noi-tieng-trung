// Chấm phát âm theo từng âm tiết: đổi chữ Hán (câu mẫu và câu máy nghe được)
// sang pinyin rồi so phụ âm đầu, vần và thanh điệu.
(function () {
  const P = window.pinyinPro;
  const INITIALS = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s", "y", "w"];
  const TONE_NAME = { 1: "thanh 1", 2: "thanh 2", 3: "thanh 3", 4: "thanh 4", 0: "thanh nhẹ" };

  function split(base) {
    const ini = INITIALS.find(i => base.startsWith(i)) || "";
    return { ini, fin: base.slice(ini.length) };
  }

  // Mỗi chữ Hán -> { ch, mark (có dấu), base (không dấu), tone, ini, fin }
  function syllables(hanzi) {
    if (!hanzi) return [];
    const marks = P.pinyin(hanzi, { type: "array" });
    const bases = P.pinyin(hanzi, { type: "array", toneType: "none" });
    const tones = P.pinyin(hanzi, { type: "array", pattern: "num" });
    return hanzi.split("").map((ch, i) => {
      const base = (bases[i] || "").toLowerCase().replace(/v/g, "ü");
      const t = parseInt(tones[i], 10);
      return { ch, mark: marks[i] || "", base, tone: isNaN(t) || t === 5 ? 0 : t, ...split(base) };
    });
  }

  function subCost(a, b) {
    if (a.base === b.base) return a.tone === b.tone ? 0 : 0.4;
    if (a.ini === b.ini || a.fin === b.fin) return 0.7;
    return 1;
  }

  // Căn hai dãy âm tiết (mẫu và nói) bằng quy hoạch động, cho phép thiếu/thừa.
  function align(T, S) {
    const n = T.length, m = S.length;
    const dp = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i + j));
    for (let i = 1; i <= n; i++)
      for (let j = 1; j <= m; j++)
        dp[i][j] = Math.min(dp[i - 1][j - 1] + subCost(T[i - 1], S[j - 1]), dp[i - 1][j] + 1, dp[i][j - 1] + 1);
    const match = new Array(n).fill(-1);
    let extra = 0, i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + subCost(T[i - 1], S[j - 1])) { match[i - 1] = j - 1; i--; j--; }
      else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) { i--; }
      else { extra++; j--; }
    }
    return { match, extra };
  }

  const POINTS = { ok: 1, tone: 0.6, initial: 0.4, final: 0.4, wrong: 0.1, missing: 0 };

  // Trả về { score, items:[{ch, mark, status, said, note}], extra, said, target }
  function analyze(targetRaw, saidRaw) {
    const target = window.Speech.normalize(targetRaw);
    const said = window.Speech.normalize(saidRaw);
    const T = syllables(target), S = syllables(said);
    const { match, extra } = align(T, S);
    let pts = 0;
    const items = T.map((t, k) => {
      const s = match[k] >= 0 ? S[match[k]] : null;
      let status, note = "";
      if (!s) { status = "missing"; note = "chưa nghe thấy âm này"; }
      else if (s.base === t.base && s.tone === t.tone) status = "ok";
      else if (s.base === t.base) { status = "tone"; note = `sai thanh: cần ${TONE_NAME[t.tone]}, bạn nói thành ${TONE_NAME[s.tone]}`; }
      else if (s.fin === t.fin && s.ini !== t.ini) { status = "initial"; note = `sai phụ âm đầu: cần "${t.ini || "(không có)"}", bạn nói thành "${s.ini || "(không có)"}"`; }
      else if (s.ini === t.ini && s.fin !== t.fin) { status = "final"; note = `sai vần: cần "${t.fin}", bạn nói thành "${s.fin}"`; }
      else { status = "wrong"; note = "máy nghe thành âm khác hẳn"; }
      if (s && status !== "ok" && status !== "tone" && s.tone !== t.tone) note += ` (và sai thanh)`;
      pts += POINTS[status];
      return { ch: t.ch, mark: t.mark, status, said: s ? `${s.ch} ${s.mark}` : "", note };
    });
    const denom = T.length + 0.5 * extra;
    const score = denom ? Math.round((pts / denom) * 100) : 0;
    return { score, items, extra, said: saidRaw, target };
  }

  // Dùng chấm theo chữ (cách cũ) nếu không tải được thư viện pinyin, ví dụ khi mất mạng.
  function analyzeFallback(targetRaw, saidRaw) {
    const r = window.Speech.score(targetRaw, saidRaw);
    return {
      score: r.score,
      items: r.target.split("").map((ch, i) => ({ ch, mark: "", status: r.mask[i] ? "ok" : "wrong", said: "", note: r.mask[i] ? "" : "chưa khớp" })),
      extra: 0, said: saidRaw, target: r.target, fallback: true
    };
  }

  function best(targetRaw, alternatives) {
    const fn = P ? analyze : analyzeFallback;
    let bestR = null;
    for (const alt of alternatives.length ? alternatives : [""]) {
      const r = fn(targetRaw, alt);
      if (!bestR || r.score > bestR.score) bestR = r;
    }
    return bestR;
  }

  window.Pronounce = { analyze: P ? analyze : analyzeFallback, best, available: !!P };
})();
