// Training-trajectory widget of the INTs post: <div class="ints-trajectory l-page" data-src="/assets/json/ints/trajectory/"></div>.
// Shared multi-task radial log-PCA map (all four tasks radiating from Llama-3 / Qwen3, with the other three tasks shown
// as clickable ghost paths), synced with Score / Bytes-per-token / Vocabulary-size sparklines and the live tokenization
// of a task example. Starts at step 2,000 so the payoff is immediately visible; Play replays 0 -> 2,000.
// Data from pzett scripts/blog/trajectory_data.py.
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--faint:#5c5c58;--rule:#33332f;--bg:#1c1c1d;--card:#232325;--pop:#262628";
  const CSS = `
.ints-trajectory{--ink:#1f1f1d;--muted:#6b6b66;--faint:#b9b9b4;--rule:#e4e4e0;--bg:#fff;--card:#f7f7f4;--pop:#fff;font-family:inherit;color:var(--ink);font-size:14px;line-height:1.4;margin:1.5rem 0;position:relative}
html[data-theme=dark] .ints-trajectory{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-trajectory[data-auto-theme]{${DARK}}}
.ints-trajectory *{box-sizing:border-box;min-width:0}
.it-bar{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:12px}
.it-seg{display:inline-flex;border:1px solid var(--rule);border-radius:999px;padding:2px;background:var(--card)}
.it-seg button{font:inherit;font-size:13px;padding:4px 12px;border:0;border-radius:999px;background:transparent;color:var(--muted);cursor:pointer}
.it-seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.it-tabs{display:flex;flex-wrap:wrap;gap:6px}
.it-tab{font:inherit;font-size:13.5px;padding:5px 11px;border-radius:999px;border:1px solid var(--rule);background:var(--bg);color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.it-tab:hover{color:var(--ink);border-color:var(--faint)}
.it-tab[aria-pressed=true]{color:var(--ink);border-color:var(--tc);font-weight:600;background:color-mix(in srgb,var(--tc) 10%,var(--bg))}
.it-tab i{width:8.5px;height:8.5px;border-radius:50%;background:var(--tc);display:inline-block}
.it-main{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);gap:22px;align-items:start}
.it-map{position:relative}
.it-map-frame{background:var(--bg);border:1px solid var(--rule);border-radius:10px;overflow:hidden}
.it-map canvas{display:block;width:100%;touch-action:pan-y;cursor:pointer}
.it-cap{font-size:12px;color:var(--muted);margin-top:6px;line-height:1.45}
.it-rows{display:grid;gap:12px;padding-top:2px}
.it-row .it-h{margin:0 0 2px;font-size:13px;font-weight:600;color:var(--ink);font-family:inherit;letter-spacing:0}
.it-row .it-h span{font-weight:400;color:var(--muted);margin-left:6px}
.it-line{display:grid;grid-template-columns:minmax(0,1fr) 108px;gap:10px;align-items:center}
.it-line svg{width:100%;height:48px;display:block;overflow:visible}
.it-val{font-size:21px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.1;white-space:nowrap}
.it-orig{font-size:11.5px;color:var(--muted);white-space:nowrap}
.it-legend{display:flex;gap:6px 16px;font-size:12px;color:var(--muted);flex-wrap:wrap;align-items:center}
.it-legend svg{vertical-align:middle;margin-right:5px}
.it-play{display:flex;align-items:center;gap:12px;margin:14px 0 4px}
.it-btn{font:inherit;width:34px;height:34px;border-radius:50%;border:1px solid var(--rule);background:var(--bg);color:var(--ink);cursor:pointer;display:grid;place-items:center;flex:none}
.it-btn:hover{border-color:var(--tc)}
.it-range{flex:1;-webkit-appearance:none;appearance:none;height:24px;margin:0;background:none;cursor:pointer;outline-offset:2px}
.it-range::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--tc) var(--p),var(--rule) var(--p))}
.it-range::-moz-range-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--tc) var(--p),var(--rule) var(--p))}
.it-range::-webkit-slider-thumb{-webkit-appearance:none;margin-top:-6px;width:16px;height:16px;border-radius:50%;background:var(--tc);border:2.5px solid var(--bg);box-shadow:0 0 0 1px var(--tc);cursor:pointer}
.it-range::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--tc);border:2.5px solid var(--bg);box-shadow:0 0 0 1px var(--tc);cursor:pointer}
.it-step{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--muted);font-size:12.5px;flex:none;text-align:right}
.it-step b{color:var(--ink);font-weight:600}
.it-ex{border-top:1px solid var(--rule);padding-top:10px;margin-top:14px}
.it-exhead{display:flex;justify-content:space-between;gap:2px 10px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-bottom:7px}
.it-exhead b{color:var(--ink);font-weight:600}
.it-ex-block{display:flex;flex-direction:column;gap:8px}
.it-ex-row{display:grid;grid-template-columns:56px minmax(0,1fr);gap:8px;align-items:start}
.it-ex-lbl{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.03em;color:var(--muted);padding-top:3px;white-space:nowrap}
.it-ex-lbl.cur{color:var(--tc)}
.it-toks{display:flex;flex-wrap:wrap;gap:3px 2px;font-family:"Noto Sans Mono","Noto Sans Thai",ui-monospace,monospace;font-size:13px;line-height:1.55;align-content:flex-start}
.it-tok{white-space:pre;border-radius:3px;padding:0 2.5px;color:var(--ink)}
.it-sp{opacity:.42}
.it-br{flex-basis:100%;height:0}
.it-plain{font-family:"Noto Sans Mono","Noto Sans Thai",ui-monospace,monospace;font-size:13px;white-space:pre-wrap;color:var(--muted)}
.it-pop{position:absolute;z-index:5;width:min(360px,calc(100% - 16px));background:var(--pop);border:1px solid var(--rule);border-radius:8px;padding:9px 10px 10px;box-shadow:0 6px 20px rgba(0,0,0,.14);pointer-events:none}
.it-pop .it-toks{font-size:12.5px;gap:2px 1px}
.it-pophead{font-size:12px;color:var(--muted);margin-bottom:6px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.it-pophead b{color:var(--ink);font-weight:600}
@media (max-width:700px){.it-main{grid-template-columns:minmax(0,1fr)}.it-line{grid-template-columns:minmax(0,1fr) 96px}.it-val{font-size:19px}}
`;
  const MODELS = [["llama", "Llama-3.2-1B"], ["qwen", "Qwen3-1.7B"]];
  const SHORT_LABEL = { Math: "Maths", OOLONG: "Long context", Code: "Code", CUTE: "Character" };
  // Distinct task palette matching hero.js so tasks don't collide with the INT architectural palette
  const TASK_COLORS = { CUTE: "#3b5bdb", Math: "#b83b4b", Code: "#1c7c8c", OOLONG: "#8e3b72" };

  function hexRgb(h) { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
  function toHex(rgb) { return "#" + rgb.map(v => Math.round(v).toString(16).padStart(2, "0")).join(""); }
  function mix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return toHex(x.map((v, i) => v * t + y[i] * (1 - t))); }
  function rgba(c, a) { const x = hexRgb(c); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function visHtml(s) { return esc(s).replace(/ /g, '<span class="it-sp">␣</span>').replace(/\n/g, '<span class="it-sp">↵</span>'); }
  function lerpSeries(steps, vals, s) {
    if (s <= steps[0]) return vals[0];
    for (let i = 1; i < steps.length; i++) if (s <= steps[i]) { const f = (s - steps[i - 1]) / (steps[i] - steps[i - 1]); return vals[i - 1] + f * (vals[i] - vals[i - 1]); }
    return vals[vals.length - 1];
  }
  function pctl(a, p) { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))]; }
  const fmt = {
    score: v => (v * 100).toFixed(1),
    bpt: v => v.toFixed(1),
    vocab: v => v >= 1000 ? Math.round(v / 1000) + "k" : String(Math.round(v)),
  };
  function tokenGroups(bytes, lens) {
    const dec = new TextDecoder("utf-8", { fatal: true }), out = [];
    let pos = 0, start = 0, sizes = [];
    for (const n of lens) {
      pos += n; sizes.push(n);
      let text; try { text = dec.decode(bytes.subarray(start, pos)); } catch (e) { continue; }
      out.push({ text, sizes }); start = pos; sizes = [];
    }
    return out;
  }
  function drawTokens(box, groups, tints) {
    box.textContent = "";
    groups.forEach((g, i) => {
      const parts = g.text.split("\n"), tint = tints[i % 2];
      parts.forEach((p, j) => {
        if (j > 0) { const br = document.createElement("span"); br.className = "it-br"; box.append(br); }
        if (p === "" && !(j === 0 && parts.length > 1)) return;
        const span = document.createElement("span"); span.className = "it-tok";
        span.innerHTML = visHtml(j < parts.length - 1 ? p + "\n" : p);
        if (g.sizes.length > 1) {
          const n = g.sizes.length, stops = [];
          for (let c = 0; c < n; c++) stops.push(`${tint} ${c / n * 100}%`, `${tint} calc(${(c + 1) / n * 100}% - 1px)`, `transparent calc(${(c + 1) / n * 100}% - 1px)`, `transparent ${(c + 1) / n * 100}%`);
          span.style.background = `linear-gradient(to right,${stops.join(",")})`;
          span.style.minWidth = (n * 7) + "px"; span.style.textAlign = "center";
        } else span.style.background = tint;
        box.append(span);
      });
    });
  }

  class Widget {
    constructor(el) {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.el = el; this.src = el.dataset.src; this.cache = {}; this.mi = 0; this.ti = 0;
      this.step = (!reduced && "IntersectionObserver" in window) ? 0 : 2000;
      this.playing = false; this.hover = null;
      this.inView = false; this.autoPlayed = reduced || !("IntersectionObserver" in window); this.userTouched = false;
      this.build();
      if (!this.autoPlayed) {
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting)) return;
          io.disconnect();
          this.inView = true;
          this.maybeAutoPlay();
        }, { threshold: 0.3 });
        io.observe(el);
      }
      this.load(0).then(() => {
        this.select(Math.max(0, this.d.tasks.findIndex(t => t.key === (this.el.dataset.task || "CUTE"))));
        new ResizeObserver(() => this.resize()).observe(this.el);
        const retheme = () => { this.shownTok = null; this.render(); };
        new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        matchMedia("(prefers-color-scheme: dark)").addEventListener("change", retheme);
      });
    }
    maybeAutoPlay() {
      if (this.autoPlayed || this.userTouched || !this.inView || !this.tok || !this.W) return;
      this.autoPlayed = true;
      this.play(5000);
    }
    async load(mi) {
      const key = MODELS[mi][0];
      if (!this.cache[key]) this.cache[key] = await fetch(this.src + key + ".json").then(r => r.json());
      this.d = this.cache[key]; this.mi = mi;
      this.prepSharedBounds();
    }
    async loadTok(t) {
      const k = this.d.key + "_" + t.key;
      if (!(k in this.cache)) {
        this.cache[k] = null;
        if (this.d.tokenized) this.cache[k] = await fetch(this.src + k + ".json").then(r => r.ok ? r.json() : null).catch(() => null);
      }
      return this.cache[k];
    }
    dark() {
      const t = document.documentElement.getAttribute("data-theme");
      return t ? t === "dark" : this.el.hasAttribute("data-auto-theme") && matchMedia("(prefers-color-scheme: dark)").matches;
    }
    color(t) { const base = TASK_COLORS[t.key] || t.color; return this.dark() ? mix(base, "#ffffff", 0.62) : base; }
    tints(t) { const bg = this.dark() ? "#1c1c1d" : "#ffffff", c = this.color(t); return [mix(c, bg, 0.16), mix(c, bg, 0.34)]; }
    refTints() { return this.dark() ? ["#29292c", "#343438"] : ["#efefec", "#e2e2dd"]; }
    build() {
      this.el.innerHTML = `
<div class="it-bar"><div class="it-seg" role="group" aria-label="Model">${MODELS.map((m, i) => `<button data-m="${i}" aria-pressed="false">${m[1]}</button>`).join("")}</div><div class="it-tabs" role="group" aria-label="Task"></div></div>
<div class="it-main">
  <div class="it-map"><div class="it-map-frame"><canvas aria-label="Tokenizer space: paths of all four learned tokenizers during training"></canvas></div><div class="it-cap"></div></div>
  <div><div class="it-rows">
    <div class="it-row" data-k="score"><div class="it-h">Score<span class="it-sub"></span></div><div class="it-line"><svg></svg><div><div class="it-val"></div><div class="it-orig"></div></div></div></div>
    <div class="it-row" data-k="bpt"><div class="it-h">Bytes per token</div><div class="it-line"><svg></svg><div><div class="it-val"></div><div class="it-orig"></div></div></div></div>
    <div class="it-row" data-k="vocab"><div class="it-h">Vocabulary size</div><div class="it-line"><svg></svg><div><div class="it-val"></div><div class="it-orig"></div></div></div></div>
    <div class="it-legend"><span><svg width="20" height="8"><line x1="0" y1="4" x2="20" y2="4" stroke="currentColor" stroke-dasharray="3 2.5"/></svg><span class="it-refname"></span></span><span><svg width="20" height="8"><line class="it-lgl" x1="0" y1="4" x2="20" y2="4" stroke-width="2.2"/></svg>learned (1 seed)</span></div>
  </div><div class="it-ex"><div class="it-exhead"><span class="it-src"></span><span class="it-count"></span></div><div class="it-ex-block"><div class="it-ex-row"><span class="it-ex-lbl">Fixed</span><div class="it-toks it-toks-ref"></div></div><div class="it-ex-row"><span class="it-ex-lbl cur">Learned</span><div class="it-toks it-toks-cur"></div></div></div></div></div>
</div>
<div class="it-play"><button class="it-btn" aria-label="Replay"></button><input class="it-range" type="range" min="0" max="2000" step="10" aria-label="Training step"><div class="it-step"></div></div>
<div class="it-pop" hidden><div class="it-pophead"></div><div class="it-toks"></div></div>`;
      const $ = s => this.el.querySelector(s);
      this.canvas = $("canvas"); this.range = $(".it-range"); this.btn = $(".it-btn"); this.toks = $(".it-ex .it-toks-cur"); this.toksRef = $(".it-ex .it-toks-ref"); this.pop = $(".it-pop");
      this.el.querySelectorAll(".it-seg button").forEach(b => b.addEventListener("click", async () => {
        this.userTouched = true;
        const key = this.d.tasks[this.ti].key;
        await this.load(+b.dataset.m);
        this.select(Math.max(0, this.d.tasks.findIndex(t => t.key === key)));
      }));
      this.range.addEventListener("input", () => { this.userTouched = true; this.step = +this.range.value; this.pause(); });
      this.btn.addEventListener("click", () => { this.userTouched = true; this.playing ? this.pause() : this.play(); });
      this.canvas.addEventListener("pointermove", e => this.onHover(e));
      this.canvas.addEventListener("pointerdown", e => this.onClick(e));
      this.canvas.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") this.setHover(null); });
      document.addEventListener("pointerdown", e => { if (!this.canvas.contains(e.target)) this.setHover(null); });
    }
    prepSharedBounds() {
      // shared coordinate frame across all 4 tasks so switching tasks keeps the map steady
      const xs = [], ys = [];
      for (const t of this.d.tasks) for (const p of t.draws.xy) { xs.push(p[0]); ys.push(p[1]); }
      const lo = [pctl(xs, 0.01), pctl(ys, 0.01)], hi = [pctl(xs, 0.99), pctl(ys, 0.99)];
      for (const t of this.d.tasks) for (const p of t.path.xy) for (const a of [0, 1]) { lo[a] = Math.min(lo[a], p[a]); hi[a] = Math.max(hi[a], p[a]); }
      const dx = hi[0] - lo[0], dy = hi[1] - lo[1];
      this.bounds = { lo: [lo[0] - 0.1 * dx, lo[1] - 0.08 * dy], hi: [hi[0] + 0.1 * dx, hi[1] + 0.08 * dy] };
    }
    select(i) {
      this.ti = i;
      const d = this.d, t = d.tasks[i];
      this.el.querySelectorAll(".it-seg button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.m === this.mi)));
      this.el.querySelector(".it-tabs").innerHTML = d.tasks.map((o, j) => `<button class="it-tab" data-i="${j}" aria-pressed="${j === i}" style="--tc:${this.color(o)}"><i></i>${o.label}</button>`).join("");
      this.el.querySelectorAll(".it-tab").forEach(b => b.addEventListener("click", () => { this.userTouched = true; this.select(+b.dataset.i); }));
      this.el.querySelector(".it-sub").textContent = t.metric + " (%)";
      this.el.querySelector(".it-refname").textContent = d.reference;
      this.el.querySelector(".it-src").textContent = "Example: " + t.example.source;
      this.el.querySelector(".it-cap").textContent = `Distance and direction moved from ${d.reference} in tokenizer space (log-scaled 2D projection). Faint dots are nearby tokenizers sampled during ${t.label} training. Click any task path to switch, or hover a dot to inspect its split.`;
      this.range.max = String(d.steps);
      this.bytes = new TextEncoder().encode(t.example.text);
      this.tok = null; this.shownTok = null; this.setHover(null);
      this.resize();
      this.loadTok(t).then(tok => { if (this.d.tasks[this.ti] === t) { this.tok = tok; this.fixTokenHeight(); this.render(); this.maybeAutoPlay(); } });
    }
    play(durationMs = 6500) {
      if (this.step >= this.d.steps) this.step = 0;
      this.playing = true; this.btn.setAttribute("aria-label", "Pause"); this.setHover(null);
      let last = performance.now();
      const tick = now => {
        if (!this.playing) return;
        this.step = Math.min(this.d.steps, this.step + (now - last) / durationMs * this.d.steps); last = now;
        this.render();
        if (this.step >= this.d.steps) return this.pause();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick); this.render();
    }
    pause() { this.playing = false; this.btn.setAttribute("aria-label", "Replay"); this.render(); }
    resize() {
      const w = this.canvas.parentElement.clientWidth; if (!w || !this.bounds) return;
      const { lo, hi } = this.bounds, aspect = Math.min(1.02, Math.max(0.8, (hi[1] - lo[1]) / (hi[0] - lo[0])));
      const h = Math.round(w * aspect), dpr = window.devicePixelRatio || 1;
      this.canvas.style.height = h + "px"; this.canvas.width = w * dpr; this.canvas.height = h * dpr;
      this.W = w; this.H = h; this.dpr = dpr;
      const pad = 18, s = Math.min((w - 2 * pad) / (hi[0] - lo[0]), (h - 2 * pad) / (hi[1] - lo[1]));
      const ox = (w - s * (hi[0] - lo[0])) / 2, oy = (h - s * (hi[1] - lo[1])) / 2;
      this.scale = s;
      this.px = p => [ox + (p[0] - lo[0]) * s, h - oy - (p[1] - lo[1]) * s];
      this.fixTokenHeight(); this.render(); this.maybeAutoPlay();
    }
    lensOf(kind, i) { return this.tok.toks[this.tok[kind].tok[i]]; }
    fixTokenHeight() {
      this.toks.style.minHeight = "";
      if (!this.tok || !this.W) return;
      let h = 0;
      this.tok.path.tok.forEach((_, i) => { drawTokens(this.toks, tokenGroups(this.bytes, this.lensOf("path", i)), this.tints(this.d.tasks[this.ti])); h = Math.max(h, this.toks.offsetHeight); });
      this.toks.style.minHeight = h + "px"; this.shownTok = null;
    }
    hitTask(x, y) {
      // click near another task's endpoint or path to switch to it
      let best = -1, bd = 18 * 18;
      this.d.tasks.forEach((t, ti) => {
        if (ti === this.ti) return;
        const end = this.px(t.path.xy[t.path.xy.length - 1]);
        const dEnd = (end[0] - x) ** 2 + (end[1] - y) ** 2;
        if (dEnd < 26 * 26 && dEnd < bd) { bd = dEnd; best = ti; }
        for (let k = 0; k < t.path.xy.length; k += 5) {
          const q = this.px(t.path.xy[k]), dd = (q[0] - x) ** 2 + (q[1] - y) ** 2;
          if (dd < bd) { bd = dd; best = ti; }
        }
      });
      return best;
    }
    onClick(e) {
      if (!this.px) return;
      const r = this.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const other = this.hitTask(x, y);
      if (other >= 0) { this.select(other); return; }
      this.onHover(e);
    }
    onHover(e) {
      if (!this.tok || !this.px) return;
      const r = this.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = this.d.tasks[this.ti];
      let best = null, bd = 12 * 12;
      const consider = (kind, i, p) => { const q = this.px(p), dd = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (dd < bd) { bd = dd; best = { kind, i, q }; } };
      t.draws.xy.forEach((p, i) => { if (t.draws.step[i] <= this.step) consider("draws", i, p); });
      t.example.steps.forEach((st, i) => { if (st <= this.step) consider("path", i, this.pathAt(t, st)); });
      this.setHover(best);
    }
    setHover(h) {
      this.hover = h; this.pop.hidden = !h;
      if (h) {
        const t = this.d.tasks[this.ti], lens = this.lensOf(h.kind, h.i), n = lens.length;
        const step = h.kind === "draws" ? t.draws.step[h.i] : t.example.steps[h.i], vocab = this.tok[h.kind].vocab[h.i];
        this.pop.querySelector(".it-pophead").innerHTML = `<span>${h.kind === "draws" ? "Sampled at step" : "Learned at step"} <b>${step}</b></span><span><b>${fmt.vocab(vocab)}</b> vocab · <b>${n}</b> tokens</span>`;
        drawTokens(this.pop.querySelector(".it-toks"), tokenGroups(this.bytes, lens), this.tints(t));
        const cr = this.canvas.getBoundingClientRect(), er = this.el.getBoundingClientRect();
        const pw = this.pop.offsetWidth, ph = this.pop.offsetHeight, px = cr.left - er.left + h.q[0], py = cr.top - er.top + h.q[1];
        let left, top;
        if (px + 14 + pw <= er.width || px - 14 - pw >= 0) {
          left = px + 14 + pw <= er.width ? px + 14 : px - 14 - pw;
          top = Math.max(0, Math.min(py - ph / 2, er.height - ph));
        } else {
          left = Math.max(0, Math.min(er.width - pw, px - pw / 2));
          top = py + 14 + ph <= er.height ? py + 14 : Math.max(0, py - 14 - ph);
        }
        this.pop.style.left = left + "px"; this.pop.style.top = top + "px";
      }
      if (this.W) this.drawMap();
    }
    pathAt(t, s) { return this.pathUpTo(t, s).slice(-1)[0]; }
    pathUpTo(t, s) {
      const st = t.path.steps, xy = t.path.xy, out = [];
      for (let i = 0; i < st.length && st[i] <= s; i++) out.push(xy[i]);
      const j = out.length;
      if (j < st.length && j > 0) { const f = (s - st[j - 1]) / (st[j] - st[j - 1]); out.push([xy[j - 1][0] + f * (xy[j][0] - xy[j - 1][0]), xy[j - 1][1] + f * (xy[j][1] - xy[j - 1][1])]); }
      return out;
    }
    drawMap() {
      const d = this.d, t = d.tasks[this.ti], s = this.step, cs = getComputedStyle(this.el);
      const bg = cs.getPropertyValue("--bg").trim(), ink = cs.getPropertyValue("--ink").trim(), rule = cs.getPropertyValue("--rule").trim(), muted = cs.getPropertyValue("--muted").trim();
      const ch = this.color(t), ctx = this.canvas.getContext("2d");
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, this.W, this.H);
      const o = this.px([0, 0]);
      // subtle concentric radial log-distance guides
      ctx.save(); ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      for (const r of [1, 2, 3]) { ctx.beginPath(); ctx.arc(o[0], o[1], r * this.scale, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      const line = (pts, color, w) => {
        if (pts.length < 2) return;
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = "round";
        ctx.beginPath(); pts.forEach((p, i) => { const q = this.px(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke();
      };
      // ghost paths & endpoint labels for the other 3 tasks
      d.tasks.forEach((ot, oi) => {
        if (oi === this.ti) return;
        const oc = this.color(ot), pts = ot.path.xy;
        line(pts, rgba(oc, 0.32), 1.8);
        const end = this.px(pts[pts.length - 1]);
        ctx.fillStyle = rgba(oc, 0.55); ctx.strokeStyle = bg; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(end[0], end[1], 4, 0, 7); ctx.fill(); ctx.stroke();
        ctx.font = "600 11.5px " + cs.fontFamily; ctx.textAlign = end[0] < o[0] ? "right" : "left"; ctx.textBaseline = "middle";
        const lx = end[0] + (end[0] < o[0] ? -8 : 8), ly = end[1] + (ot.key === "CUTE" ? 1 : 0);
        ctx.lineWidth = 3.5; ctx.strokeStyle = bg; ctx.strokeText(SHORT_LABEL[ot.key] || ot.label, lx, ly);
        ctx.fillStyle = rgba(oc, 0.85); ctx.fillText(SHORT_LABEL[ot.key] || ot.label, lx, ly);
      });
      // active task's sampled draws up to current step
      t.draws.xy.forEach((p, i) => {
        const ds = t.draws.step[i]; if (ds > s) return;
        ctx.fillStyle = rgba(ch, 0.18 + 0.52 * Math.exp(-(s - ds) / d.steps * 6));
        const q = this.px(p); ctx.beginPath(); ctx.arc(q[0], q[1], 1.7, 0, 7); ctx.fill();
      });
      // active task's bold path
      const done = this.pathUpTo(t, s);
      line(done, bg, 5.5); line(done, ch, 2.8);
      // origin cross & label placed cleanly to the right of X
      const cross = r => { ctx.beginPath(); ctx.moveTo(o[0] - r, o[1] - r); ctx.lineTo(o[0] + r, o[1] + r); ctx.moveTo(o[0] + r, o[1] - r); ctx.lineTo(o[0] - r, o[1] + r); ctx.stroke(); };
      ctx.strokeStyle = bg; ctx.lineWidth = 5; cross(5); ctx.strokeStyle = ink; ctx.lineWidth = 2; cross(5);
      ctx.font = "600 12px " + cs.fontFamily; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineWidth = 4; ctx.strokeStyle = bg;
      ctx.strokeText(d.reference, o[0] + 9, o[1] + 1); ctx.fillStyle = ink; ctx.fillText(d.reference, o[0] + 9, o[1] + 1);
      // active head dot + label
      const head = done[done.length - 1];
      if (head) {
        const q = this.px(head);
        ctx.fillStyle = ch; ctx.strokeStyle = bg; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(q[0], q[1], 5.5, 0, 7); ctx.fill(); ctx.stroke();
        if (s > 150) {
          ctx.font = "700 12px " + cs.fontFamily; ctx.textAlign = q[0] < o[0] ? "right" : "left"; ctx.textBaseline = "middle";
          const lx = q[0] + (q[0] < o[0] ? -9 : 9);
          ctx.lineWidth = 4; ctx.strokeStyle = bg; ctx.strokeText(SHORT_LABEL[t.key] || t.label, lx, q[1]);
          ctx.fillStyle = ch; ctx.fillText(SHORT_LABEL[t.key] || t.label, lx, q[1]);
        }
      }
      if (this.hover) { const q = this.hover.q; ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(q[0], q[1], 6.5, 0, 7); ctx.stroke(); }
    }
    render() {
      if (!this.W) return;
      const d = this.d, t = d.tasks[this.ti], s = this.step, ch = this.color(t);
      this.el.style.setProperty("--tc", ch);
      if (this.hover && (this.hover.kind === "draws" ? t.draws.step[this.hover.i] : t.example.steps[this.hover.i]) > s) this.setHover(null);
      this.drawMap();
      this.renderRows(t, s, ch);
      this.range.value = String(Math.round(s));
      this.range.style.setProperty("--p", (100 * s / d.steps) + "%");
      this.el.querySelector(".it-step").innerHTML = `step <b>${Math.round(s)}</b> / ${d.steps}`;
      this.btn.innerHTML = this.playing
        ? `<svg width="13" height="13"><rect x="2" y="1" width="3.2" height="11" fill="currentColor"/><rect x="8" y="1" width="3.2" height="11" fill="currentColor"/></svg>`
        : `<svg width="13" height="13"><path d="M3 1l9 5.5-9 5.5z" fill="currentColor"/></svg>`;
      this.el.querySelector(".it-lgl").setAttribute("stroke", ch);
      let k = 0; t.example.steps.forEach((st, i) => { if (st <= s) k = i; });
      if (this.shownTok !== k) this.renderExample(k);
    }
    renderRows(t, s, ch) {
      const S = this.d.steps;
      for (const row of this.el.querySelectorAll(".it-row")) {
        const k = row.dataset.k, m = t[k], svg = row.querySelector("svg");
        const w = svg.clientWidth || 200, h = 48, pt = 6, pl = 34;
        const fs = k === "score" ? m.steps : [0, S], fv = k === "score" ? m.fixed : [m.fixed, m.fixed];
        const all = m.learned.concat(fv);
        let lo = Math.min(...all), hi = Math.max(...all);
        // keep meaningful baseline bounds so small wobbles don't look like 6x swings
        if (k === "vocab") { lo = 0; hi = Math.ceil(Math.max(hi, m.fixed) / 50000) * 50000; }
        else if (k === "bpt") { lo = Math.min(1, Math.floor(lo)); hi = Math.max(Math.ceil(hi), lo + 1); }
        else { const pad = Math.max(0.08, (hi - lo) * 0.15); lo = Math.max(0, Math.floor((lo - pad) * 10) / 10); hi = Math.min(1, Math.ceil((hi + pad) * 10) / 10); }
        const span = hi - lo || 1;
        const X = v => pl + v / S * (w - pl - 4), Y = v => pt + (h - 2 * pt) * (1 - (v - lo) / span);
        const poly = (st, vs) => st.map((x, i) => `${X(x).toFixed(1)},${Y(vs[i]).toFixed(1)}`).join(" ");
        const doneSt = [], doneV = [];
        m.steps.forEach((x, i) => { if (x <= s) { doneSt.push(x); doneV.push(m.learned[i]); } });
        if (k !== "score" && doneSt.length && doneSt[doneSt.length - 1] < s && s <= m.steps[m.steps.length - 1]) { doneSt.push(s); doneV.push(lerpSeries(m.steps, m.learned, s)); }
        const cur = doneSt.length ? [X(doneSt[doneSt.length - 1]), Y(doneV[doneV.length - 1])] : null;
        const fn = k === "score" ? doneSt.length : fs.length;
        const hiLbl = k === "score" ? Math.round(hi * 100) : fmt[k](hi);
        const loLbl = k === "score" ? Math.round(lo * 100) : fmt[k](lo);
        svg.innerHTML = `<line x1="${pl}" y1="${pt}" x2="${pl}" y2="${h - pt}" stroke="var(--rule)" stroke-width="1"/>`
          + `<text x="${pl - 5}" y="${pt + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${hiLbl}</text>`
          + `<text x="${pl - 5}" y="${h - pt}" text-anchor="end" font-size="10" fill="var(--muted)">${loLbl}</text>`
          + `<polyline points="${poly(fs.slice(0, fn), fv.slice(0, fn))}" fill="none" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="3 2.5"/>`
          + (doneSt.length > 1 ? `<polyline points="${poly(doneSt, doneV)}" fill="none" stroke="${ch}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` : "")
          + (k === "score" ? m.steps.map((x, i) => x <= s ? `<circle cx="${X(x)}" cy="${Y(m.learned[i])}" r="2.6" fill="${ch}"/>` : "").join("") : "")
          + (cur ? `<circle cx="${cur[0]}" cy="${cur[1]}" r="4" fill="${ch}" stroke="var(--bg)" stroke-width="1.5"/>` : "");
        let val, note;
        if (k === "score") {
          let j = -1; m.steps.forEach((x, i) => { if (x <= s) j = i; });
          const last = j === m.steps.length - 1;
          val = j < 0 ? "–" : fmt.score(last ? m.end.learned : m.learned[j]);
          note = j < 0 ? `eval at step ${m.steps[0]}` : `fixed ${fmt.score(last ? m.end.fixed : m.fixed[j])}`;
        } else {
          val = fmt[k](s >= m.steps[m.steps.length - 1] ? m.end : lerpSeries(m.steps, m.learned, s));
          note = `fixed ${fmt[k](m.fixed)}`;
        }
        const v = row.querySelector(".it-val"); v.textContent = val; v.style.color = ch;
        row.querySelector(".it-orig").textContent = note;
      }
    }
    renderExample(k) {
      const t = this.d.tasks[this.ti], count = this.el.querySelector(".it-count");
      const refRow = this.toksRef.closest(".it-ex-row");
      this.shownTok = k;
      if (!this.tok) {
        if (refRow) refRow.style.display = "none";
        this.toks.innerHTML = `<div class="it-plain"></div>`; this.toks.firstChild.textContent = t.example.text;
        this.toksRef.textContent = "";
        count.textContent = "tokenizations not computed yet"; return;
      }
      if (refRow) refRow.style.display = "";
      const refLens = this.lensOf("path", 0), lens = this.lensOf("path", k);
      drawTokens(this.toksRef, tokenGroups(this.bytes, refLens), this.refTints());
      drawTokens(this.toks, tokenGroups(this.bytes, lens), this.tints(t));
      count.innerHTML = `step <b>${t.example.steps[k]}</b> · ${refLens.length} → <b>${lens.length}</b> tokens`;
    }
  }

  function init() {
    if (!document.getElementById("ints-trajectory-css")) {
      const st = document.createElement("style"); st.id = "ints-trajectory-css"; st.textContent = CSS; document.head.append(st);
    }
    document.querySelectorAll(".ints-trajectory:not([data-ready])").forEach(el => { el.dataset.ready = "1"; new Widget(el); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
