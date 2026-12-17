// Intro result teaser widget for INTs v2:
// <div class="ints-teaser l-page" data-src="/assets/json/ints/trajectory/"></div>
// Shows learned tokenization morphing on code (HumanEval-FIM) alongside INT vs.
// fixed-tokenizer pass@1, without revealing the tokenizer embedding space.
// Uses `.its-*` class names so styles never collide with trajectory.js (`.it-*`).
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--faint:#484844;--bg:#1c1c1d;--card:#232325;--rule:#33332f;--accent:#6b9be2;--accent-bg:#213554;--accent-bd:#4e78b5;--same-bg:#29292c;--same-bd:#3c3c38;--fixed-line:#8a8a84";
  const CSS = `
.ints-teaser{--ink:#1f1f1d;--muted:#6b6b66;--faint:#cfcfca;--bg:#fff;--card:#f7f7f4;--rule:#e4e4e0;--accent:#2b5797;--accent-bg:#d5e4f8;--accent-bd:#7fa4dc;--same-bg:#f2f2ee;--same-bd:#dcdcd6;--fixed-line:#8a8a84;color:var(--ink);font-size:14px;line-height:1.45;margin:1.1rem 0 1.45rem;font-variant-numeric:tabular-nums}
html[data-theme=dark] .ints-teaser{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-teaser[data-auto-theme]{${DARK}}}
.ints-teaser *{box-sizing:border-box;min-width:0}
.ints-teaser .its-card{border:1px solid var(--rule);border-radius:11px;background:var(--bg);padding:14px 16px}
.ints-teaser .its-top{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--rule)}
.ints-teaser .its-head{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap}
.ints-teaser .its-title{font-weight:700;font-size:14.5px}
.ints-teaser .its-pills{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.ints-teaser .its-pill{font-size:12px;color:var(--muted);background:var(--card);border:1px solid var(--rule);border-radius:999px;padding:1px 9px}
.ints-teaser .its-pill b{color:var(--ink);font-weight:600}
.ints-teaser .its-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px 20px;align-items:stretch}
@media (max-width:760px){.ints-teaser .its-grid{grid-template-columns:1fr}}
.ints-teaser .its-pane{display:flex;flex-direction:column}
.ints-teaser .its-lbl-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.ints-teaser .its-lbl{font-size:12.5px;font-weight:600;color:var(--ink)}
.ints-teaser .its-meta{font-size:12px;color:var(--muted);display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
.ints-teaser .its-meta b{color:var(--ink);font-weight:600}
.ints-teaser .its-leg{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;color:var(--muted)}
.ints-teaser .its-leg span{display:inline-flex;align-items:center;gap:4px}
.ints-teaser .its-sw{width:10px;height:10px;border-radius:2.5px;display:inline-block;border:1px solid var(--same-bd);background:var(--same-bg)}
.ints-teaser .its-sw.chg{border-color:var(--accent-bd);background:var(--accent-bg)}
.ints-teaser .its-cmp{font:inherit;font-size:11.5px;font-weight:600;color:var(--muted);background:var(--card);border:1px solid var(--rule);border-radius:999px;padding:1px 9px;cursor:pointer}
.ints-teaser .its-cmp:hover{color:var(--ink);border-color:var(--accent)}
.ints-teaser .its-cmp[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ints-teaser .its-codebox{background:var(--card);border:1px solid var(--rule);border-radius:8px;padding:9px 11px;font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:12.5px;line-height:1.72;overflow-x:auto;flex:1}
.ints-teaser .its-codeline{white-space:nowrap}
.ints-teaser .its-tok{display:inline-block;white-space:pre;border-radius:3px;padding:0 2px;margin:0 1px 2px 0;border:1px solid var(--same-bd);background:var(--same-bg);color:var(--ink);line-height:1.45;vertical-align:baseline}
.ints-teaser .its-tok.is-chg{background:var(--accent-bg);border-color:var(--accent-bd)}
.ints-teaser .its-tok.is-orig{color:var(--muted)}
.ints-teaser .its-sp{opacity:.42}
.ints-teaser .its-chart-wrap{display:flex;flex-direction:column;height:100%}
.ints-teaser .its-chart{width:100%;height:auto;display:block;flex:1}
.ints-teaser .its-chart text{fill:var(--muted);font-family:inherit;font-size:11px}
.ints-teaser .its-ctrl{display:flex;align-items:center;gap:12px;margin-top:12px;padding-top:10px;border-top:1px solid var(--rule)}
.ints-teaser .its-btn{font:inherit;font-size:12.5px;font-weight:600;color:var(--ink);background:var(--card);border:1px solid var(--rule);border-radius:999px;padding:4px 13px;min-width:86px;text-align:center;cursor:pointer;white-space:nowrap;flex:none}
.ints-teaser .its-btn:hover{border-color:var(--accent)}
.ints-teaser .its-scrub{flex:1;-webkit-appearance:none;appearance:none;height:24px;margin:0;background:none;cursor:pointer;outline-offset:2px}
.ints-teaser .its-scrub::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--accent) var(--p,0%),var(--rule) var(--p,0%))}
.ints-teaser .its-scrub::-moz-range-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--accent) var(--p,0%),var(--rule) var(--p,0%))}
.ints-teaser .its-scrub::-webkit-slider-thumb{-webkit-appearance:none;margin-top:-6px;width:16px;height:16px;border-radius:50%;background:var(--accent);border:2.5px solid var(--bg);box-shadow:0 0 0 1px var(--accent);cursor:pointer}
.ints-teaser .its-scrub::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--accent);border:2.5px solid var(--bg);box-shadow:0 0 0 1px var(--accent);cursor:pointer}
.ints-teaser .its-step-lbl{font-size:12px;color:var(--muted);white-space:nowrap;flex:none;min-width:74px;text-align:right}
.ints-teaser .its-step-lbl b{color:var(--ink);font-weight:600}
.ints-teaser .its-cap{font-size:12.5px;color:var(--muted);margin:10px 0 0;padding-top:9px;border-top:1px solid var(--rule);line-height:1.45}
`;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const visHtml = s => esc(s.replace(/ /g, "␣").replace(/\n/g, "↵")).replace(/[␣↵]/g, m => `<span class="its-sp">${m}</span>`);
  const fmtV = v => v >= 10000 ? Math.round(v / 1000) + "k" : v >= 1000 ? (v / 1000).toFixed(1) + "k" : String(Math.round(v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function interpSeries(steps, vals, s) {
    if (s <= steps[0]) return vals[0];
    const last = steps.length - 1;
    if (s >= steps[last]) return vals[last];
    for (let i = 0; i < last; i++) {
      if (s <= steps[i + 1]) {
        const u = (s - steps[i]) / (steps[i + 1] - steps[i]);
        return lerp(vals[i], vals[i + 1], u);
      }
    }
    return vals[last];
  }

  function decodeSpans(bytes, lens) {
    const dec = new TextDecoder("utf-8");
    const out = [];
    let pos = 0;
    for (const L of lens) {
      out.push({ start: pos, end: pos + L, text: dec.decode(bytes.subarray(pos, pos + L)) });
      pos += L;
    }
    return out;
  }

  function renderCodeTokens(spans, origSpanSet, showOriginal) {
    let lines = [], cur = [];
    for (const sp of spans) {
      const changed = !showOriginal && !origSpanSet.has(sp.start + ":" + sp.end);
      const cls = showOriginal ? "its-tok is-orig" : (changed ? "its-tok is-chg" : "its-tok");
      cur.push(`<span class="${cls}">${visHtml(sp.text)}</span>`);
      if (sp.text.includes("\n")) {
        lines.push(`<div class="its-codeline">${cur.join("")}</div>`);
        cur = [];
      }
    }
    if (cur.length) lines.push(`<div class="its-codeline">${cur.join("")}</div>`);
    return lines.join("");
  }

  class TeaserWidget {
    constructor(el, meta, codeData) {
      this.el = el;
      this.task = meta.tasks.find(t => t.key === "Code");
      this.codeData = codeData;
      this.maxStep = meta.steps || 2000;
      this.bytes = new TextEncoder().encode(this.task.example.text);
      this.exSteps = this.task.example.steps;
      this.fixedSpans = decodeSpans(this.bytes, codeData.toks[codeData.path.tok[0]]);
      this.origSpanSet = new Set(this.fixedSpans.map(s => s.start + ":" + s.end));
      this.step = 0;
      this.showOriginal = false;
      this.playing = false;
      this.raf = 0;
      this.t0 = 0;
      this.dur = 5200;
      this.autoPlayed = false;

      el.innerHTML = `<div class="its-card">
  <div class="its-top">
    <div class="its-head">
      <span class="its-title">Llama-3.2-1B on code completion</span>
      <span class="its-pills">
        <span class="its-pill">vocab <b class="its-vocab">128k</b></span>
        <span class="its-pill"><b class="its-ntok"></b> tokens</span>
      </span>
    </div>
    <span class="its-leg">
      <span><i class="its-sw"></i>unchanged</span>
      <span><i class="its-sw chg"></i>changed from Llama-3</span>
    </span>
  </div>
  <div class="its-grid">
    <div class="its-pane">
      <div class="its-lbl-row">
        <span class="its-lbl its-tok-lbl">Learned tokenization (INT)</span>
        <span class="its-meta">
          <button type="button" class="its-cmp" aria-pressed="false">Show original</button>
        </span>
      </div>
      <div class="its-codebox its-live" aria-live="off"></div>
    </div>
    <div class="its-chart-wrap">
      <div class="its-lbl-row">
        <span class="its-lbl">HumanEval-FIM (pass@1)</span>
        <span class="its-meta"><b class="its-acc-int" style="color:var(--accent)"></b><span class="its-acc-sep"> vs. </span><span class="its-acc-fix"></span></span>
      </div>
      <svg class="its-chart" viewBox="0 0 340 206" role="img" aria-label="HumanEval-FIM pass@1 over training steps for INT versus fixed tokenizer"></svg>
    </div>
  </div>
  <div class="its-ctrl">
    <button type="button" class="its-btn its-play">▶ Play</button>
    <input class="its-scrub" type="range" min="0" max="${this.maxStep}" step="10" value="0" aria-label="Training step">
    <span class="its-step-lbl">step <b class="its-step">0</b></span>
  </div>
  <p class="its-cap">During training, Llama-3.2-1B's vocabulary shrinks from 128k to 19k tokens. Words and Python keywords stay intact, while multi-character punctuation (<code>(x</code>, <code>):\n</code>, <code>"""</code>, <code>&gt;&gt;&gt;</code>) and indentation split into shorter pieces.</p>
</div>`;

      const $ = s => el.querySelector(s);
      this.playBtn = $(".its-play");
      this.scrub = $(".its-scrub");
      this.cmpBtn = $(".its-cmp");
      this.playBtn.addEventListener("click", () => {
        this.autoPlayed = true;
        if (this.playing) {
          this.setShowOriginal(false);
          this.pause();
        } else {
          if (this.step >= this.maxStep - 1) this.step = 0;
          this.clearShowOriginal();
          this.play();
        }
      });
      const onScrub = e => {
        const nextStep = +e.target.value;
        this.autoPlayed = true;
        this.step = nextStep;
        this.pause();
        this.clearShowOriginal();
        this.render();
      };
      this.scrub.addEventListener("pointerdown", () => {
        this.autoPlayed = true;
        this.pause();
      });
      this.scrub.addEventListener("input", onScrub);
      this.scrub.addEventListener("change", onScrub);
      this.cmpBtn.addEventListener("click", () => {
        this.autoPlayed = true;
        this.pause();
        this.setShowOriginal(!this.showOriginal);
      });

      this.buildChart();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || !("IntersectionObserver" in window)) {
        this.step = this.maxStep;
        this.render();
      } else {
        this.step = 0;
        this.render();
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting) || this.autoPlayed) return;
          io.disconnect();
          this.autoPlayed = true;
          setTimeout(() => { if (!this.playing && this.step === 0) this.play(); }, 250);
        }, { threshold: 0.35 });
        io.observe(el);
      }
    }

    clearShowOriginal() {
      if (!this.showOriginal) return;
      this.showOriginal = false;
      this.cmpBtn.setAttribute("aria-pressed", "false");
      this.cmpBtn.textContent = "Show original";
      this._lastRenderKey = null;
    }

    setShowOriginal(v) {
      this.showOriginal = v;
      this.cmpBtn.setAttribute("aria-pressed", String(v));
      this.cmpBtn.textContent = v ? "Showing original" : "Show original";
      this._lastRenderKey = null;
      this.render();
    }

    buildChart() {
      const svg = this.el.querySelector(".its-chart");
      const M = { l: 34, r: 68, t: 14, b: 26 }, W = 340, H = 206;
      const pw = W - M.l - M.r, ph = H - M.t - M.b;
      const yMax = 0.40;
      const X = s => M.l + (s / this.maxStep) * pw;
      const Y = v => M.t + (1 - v / yMax) * ph;
      this.chartGeom = { M, W, H, X, Y };

      let grid = "";
      for (const yv of [0, 0.1, 0.2, 0.3, 0.4]) {
        const y = Y(yv).toFixed(1);
        grid += `<line x1="${M.l}" y1="${y}" x2="${W - M.r}" y2="${y}" stroke="var(--rule)" stroke-width="1"/>`;
        if (yv === 0 || yv === 0.2 || yv === 0.4) {
          grid += `<text x="${M.l - 6}" y="${(+y + 3.5).toFixed(1)}" text-anchor="end">${Math.round(yv * 100)}%</text>`;
        }
      }
      for (const xv of [0, 500, 1000, 1500, 2000]) {
        const x = X(xv).toFixed(1);
        grid += `<text x="${x}" y="${H - 6}" text-anchor="middle">${xv === 0 ? "0" : xv === 2000 ? "2k" : xv}</text>`;
      }

      const sc = this.task.score;
      const pathOf = arr => sc.steps.map((s, i) => `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(arr[i]).toFixed(1)}`).join(" ");

      svg.innerHTML = `${grid}
<path d="${pathOf(sc.fixed)}" fill="none" stroke="var(--fixed-line)" stroke-width="1.5" opacity="0.22" stroke-dasharray="3 3"/>
<path d="${pathOf(sc.learned)}" fill="none" stroke="var(--accent)" stroke-width="1.8" opacity="0.18"/>
<line class="its-cursor" x1="${M.l}" y1="${M.t}" x2="${M.l}" y2="${M.t + ph}" stroke="var(--rule)" stroke-width="1.2" stroke-dasharray="3 3"/>
<path class="its-path-fix" fill="none" stroke="var(--fixed-line)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path class="its-path-int" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<g class="its-pts-fix"></g>
<g class="its-pts-int"></g>
<circle class="its-dot-fix" r="3.6" fill="var(--fixed-line)"/>
<circle class="its-dot-int" r="4.4" fill="var(--accent)"/>
<text class="its-lbl-fix" style="fill:var(--muted);font-weight:600;font-size:11.5px">fixed</text>
<text class="its-lbl-int" style="fill:var(--accent);font-weight:700;font-size:12px">INT</text>`;
    }

    evalPath(steps, vals, curStep) {
      const { X, Y } = this.chartGeom;
      const pts = [];
      for (let i = 0; i < steps.length; i++) {
        if (steps[i] <= curStep) pts.push([steps[i], vals[i]]);
        else break;
      }
      if (!pts.length) return null;
      const d = pts.length > 1
        ? pts.map(([s, v], i) => `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ")
        : "";
      const [lastS, lastV] = pts[pts.length - 1];
      return { pts, d, x: X(lastS), y: Y(lastV), val: lastV };
    }

    render() {
      const $ = s => this.el.querySelector(s);
      const step = clamp(this.step, 0, this.maxStep);

      let exIdx = 0;
      for (let i = 0; i < this.exSteps.length; i++) {
        if (this.exSteps[i] <= step) exIdx = i;
      }
      const spans = this.showOriginal
        ? this.fixedSpans
        : decodeSpans(this.bytes, this.codeData.toks[this.codeData.path.tok[exIdx]]);
      const vocab = this.showOriginal
        ? this.task.vocab.learned[0]
        : interpSeries(this.task.vocab.steps, this.task.vocab.learned, step);

      $(".its-step").textContent = this.showOriginal ? "0" : String(Math.round(step));
      $(".its-vocab").textContent = fmtV(vocab);
      $(".its-ntok").textContent = String(spans.length);
      $(".its-tok-lbl").textContent = this.showOriginal ? "Original tokenizer (Llama-3)" : "Learned tokenization (INT)";
      this.scrub.value = String(Math.round(step));
      this.scrub.style.setProperty("--p", (100 * step / this.maxStep).toFixed(1) + "%");

      const rKey = this.showOriginal ? "orig" : `s:${exIdx}`;
      if (this._lastRenderKey !== rKey) {
        this._lastRenderKey = rKey;
        $(".its-live").innerHTML = renderCodeTokens(spans, this.origSpanSet, this.showOriginal);
      }

      const sc = this.task.score;
      const { X, Y } = this.chartGeom;
      const cx = X(step).toFixed(1);
      $(".its-cursor").setAttribute("x1", cx);
      $(".its-cursor").setAttribute("x2", cx);

      const pf = this.evalPath(sc.steps, sc.fixed, step);
      const pi = this.evalPath(sc.steps, sc.learned, step);
      const hasEval = !!(pf && pi);
      const vis = hasEval ? "" : "hidden";
      [".its-path-fix", ".its-path-int", ".its-pts-fix", ".its-pts-int", ".its-dot-fix", ".its-dot-int", ".its-lbl-fix", ".its-lbl-int"].forEach(sel => {
        $(sel).style.visibility = vis;
      });
      if (!hasEval) {
        $(".its-acc-int").textContent = "";
        $(".its-acc-sep").textContent = "";
        $(".its-acc-fix").textContent = `first eval at step ${sc.steps[0]}`;
        return;
      }

      $(".its-path-fix").setAttribute("d", pf.d);
      $(".its-path-int").setAttribute("d", pi.d);
      $(".its-pts-fix").innerHTML = pf.pts.map(([s, v]) => `<circle cx="${X(s).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.5" fill="var(--fixed-line)"/>`).join("");
      $(".its-pts-int").innerHTML = pi.pts.map(([s, v]) => `<circle cx="${X(s).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.8" fill="var(--accent)"/>`).join("");
      $(".its-dot-fix").setAttribute("cx", pf.x.toFixed(1));
      $(".its-dot-fix").setAttribute("cy", pf.y.toFixed(1));
      $(".its-dot-int").setAttribute("cx", pi.x.toFixed(1));
      $(".its-dot-int").setAttribute("cy", pi.y.toFixed(1));

      let yi = pi.y + 4, yf = pf.y + 4;
      if (Math.abs(yi - yf) < 15) {
        const mid = (yi + yf) / 2;
        if (pi.val >= pf.val) { yi = mid - 7; yf = mid + 8; }
        else { yf = mid - 7; yi = mid + 8; }
      }
      const lx = (pi.x + 8).toFixed(1);
      $(".its-lbl-int").setAttribute("x", lx);
      $(".its-lbl-int").setAttribute("y", yi.toFixed(1));
      $(".its-lbl-int").textContent = `INT ${(pi.val * 100).toFixed(0)}%`;
      $(".its-lbl-fix").setAttribute("x", lx);
      $(".its-lbl-fix").setAttribute("y", yf.toFixed(1));
      $(".its-lbl-fix").textContent = `fixed ${(pf.val * 100).toFixed(0)}%`;

      $(".its-acc-int").textContent = `INT ${(pi.val * 100).toFixed(1)}%`;
      $(".its-acc-sep").textContent = " vs. ";
      $(".its-acc-fix").textContent = `fixed ${(pf.val * 100).toFixed(1)}%`;
    }

    play() {
      if (this.playing) return;
      this.playing = true;
      this.playBtn.textContent = "❚❚ Pause";
      const p0 = clamp(this.step / this.maxStep, 0, 1);
      this.t0 = performance.now() - p0 * this.dur;

      const tick = now => {
        if (!this.playing) return;
        const p = clamp((now - this.t0) / this.dur, 0, 1);
        this.step = p * this.maxStep;
        this.render();
        if (p < 1) this.raf = requestAnimationFrame(tick);
        else {
          this.step = this.maxStep;
          this.render();
          this.pause();
          this.playBtn.textContent = "↻ Replay";
        }
      };
      this.raf = requestAnimationFrame(tick);
    }

    pause() {
      this.playing = false;
      cancelAnimationFrame(this.raf);
      this.playBtn.textContent = this.step >= this.maxStep - 1 ? "↻ Replay" : "▶ Play";
    }
  }

  function init() {
    if (!document.getElementById("ints-teaser-css")) {
      const s = document.createElement("style"); s.id = "ints-teaser-css"; s.textContent = CSS; document.head.append(s);
    }
    document.querySelectorAll(".ints-teaser:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      const base = (el.dataset.src || "/assets/json/ints/trajectory/").replace(/\/?$/, "/");
      Promise.all([
        fetch(base + "llama.json").then(r => r.json()),
        fetch(base + "llama_Code.json").then(r => r.json()),
      ]).then(([meta, codeData]) => new TeaserWidget(el, meta, codeData));
    });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
