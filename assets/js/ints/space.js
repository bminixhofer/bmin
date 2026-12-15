// Tokenizer-space figure of the INTs post: <div class="ints-space l-page" data-src="/assets/json/ints/space.json"></div>.
// The 1,000 tokenizers the INT was trained on, as points of its tokenizer space (first two principal components of the
// 64-dim embeddings), coloured by algorithm, vocabulary size or source. Right column: controls, legend, and live
// tokenization inspector for the hovered or pinned tokenizer. Data from pzett scripts/blog/space_data.py.
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--faint:#4a4a46;--rule:#33332f;--bg:#1c1c1d;--card:#232325;--green:#8cc06f;--greenbg:#24301e;--bpe:#7fa6dc;--uni:#e0975f;--wp:#b493d6;--wl:#8a8a84;--lo:#2f3b27;--hi:#9ee0d8";
  const CSS = `
.ints-space{--ink:#1f1f1d;--muted:#6b6b66;--faint:#cfcfca;--rule:#e4e4e0;--bg:#fff;--card:#f7f7f4;--green:#4E8C3B;--greenbg:#e5f0de;--bpe:#3d6fb0;--uni:#c0772a;--wp:#8a63a8;--wl:#8d8d88;--lo:#e4efc9;--hi:#14504c;color:var(--ink);font-size:14px;line-height:1.45;margin:1.5rem 0;position:relative}
html[data-theme=dark] .ints-space{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-space[data-auto-theme]{${DARK}}}
.ints-space *{box-sizing:border-box;min-width:0}
.is-box{border:1.5px solid var(--green);border-radius:10px;background:var(--bg);padding:14px 16px}
.is-head{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--rule)}
.is-title{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap}
.is-dot-hd{width:9px;height:9px;border-radius:50%;background:var(--green);flex:none}
.is-title b{font-size:15px}
.is-title .api{font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:12px;color:var(--muted);background:var(--card);border:1px solid var(--rule);border-radius:5px;padding:1px 6px}
.is-mini{display:inline-flex;align-items:center;gap:6px;padding:3px 6px;border:1px solid var(--rule);border-radius:7px;background:var(--card);cursor:pointer;flex:none;transition:border-color .15s}
.is-mini:hover{border-color:var(--green)}
.is-mini svg{display:block;width:118px;height:34px}
.is-main{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(260px,0.82fr);gap:18px;align-items:start}
.is-main.stack{grid-template-columns:minmax(0,1fr)}
.is-plot{display:flex;align-items:center;justify-content:center}
.is-plot svg{display:block;width:100%;height:auto;touch-action:manipulation;cursor:pointer}
.is-side{display:flex;flex-direction:column;gap:10px;border-left:1px solid var(--rule);padding-left:18px}
.is-main.stack .is-side{border-left:0;padding-left:0;border-top:1px solid var(--rule);padding-top:14px}
.is-ctl{display:flex;flex-direction:column;gap:8px;font-size:13px}
.is-ctl-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.is-ctl-row .lbl{font-size:12px;color:var(--muted)}
.is-seg{display:inline-flex;border:1px solid var(--rule);border-radius:999px;padding:2px;background:var(--card)}
.is-seg button{font:inherit;font-size:12.5px;border:0;background:none;color:var(--muted);padding:3px 10px;border-radius:999px;cursor:pointer}
.is-seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.is-find{font:inherit;font-size:13px;border:1px solid var(--rule);border-radius:6px;padding:4px 9px;background:var(--card);color:var(--ink);flex:1;min-width:140px}
.is-n{color:var(--muted);font-variant-numeric:tabular-nums;font-size:12px;white-space:nowrap}
.is-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;line-height:1.6}
.is-leg .item{display:inline-flex;align-items:center;white-space:nowrap}
.is-leg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;flex:none}
.is-leg .scale{width:100%}
.is-leg .bar{height:9px;border-radius:5px;background:linear-gradient(90deg,var(--lo),var(--hi));margin:4px 0 2px}
.is-leg .ticks{display:flex;justify-content:space-between;color:var(--muted);font-size:11.5px}
.ints-space svg text{font-family:inherit;font-size:11.5px;font-weight:700;fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:3.5px;stroke-linejoin:round;pointer-events:none}
.is-read{border-top:1px solid var(--rule);padding-top:12px;font-size:12.5px;line-height:1.45;display:flex;flex-direction:column;gap:10px}
.is-read .name{font-size:13.5px;font-weight:700;overflow-wrap:anywhere}
.is-read .meta{color:var(--muted);margin-top:2px;font-size:12px}
.is-read .probe{font-size:11.5px;color:var(--muted);margin-top:0}
.is-toks{display:flex;flex-wrap:wrap;gap:3px 2px;margin:5px 0 4px}
.is-toks span{font-family:"Noto Sans Mono","Noto Sans Thai",ui-monospace,monospace;font-size:13px;white-space:pre;border-radius:3px;padding:1px 3.5px;background:color-mix(in srgb,var(--green) 16%,var(--bg))}
.is-toks span:nth-child(2n){background:color-mix(in srgb,var(--green) 30%,var(--bg))}
.is-toks .sp{opacity:.5}
.is-cap{font-size:12px;color:var(--muted);margin:0;line-height:1.45}
.ints-space .is-dots circle{transition:opacity .35s ease}
.ints-space.is-anim .is-dots circle{transition:none}
.ints-space .is-lab,.ints-space .is-hl{transition:opacity .45s ease}
.ints-space.is-pre .is-lab,.ints-space.is-pre .is-hl{opacity:0}
`;
  const W = 540, H = 410, PAD = 24;
  const ALGOS = [["BPE", "--bpe"], ["Unigram", "--uni"], ["WordPiece", "--wp"], ["WordLevel", "--wl"]];
  const LOG0 = Math.log(8192), LOG1 = Math.log(262144);
  const fmt = n => n.toLocaleString("en-US");
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const visHtml = s => esc(s).replace(/ /g, '<span class="sp">␣</span>').replace(/\n/g, '<span class="sp">↵</span>');

  class Widget {
    constructor(el, d) {
      const T = d.tokenizers;
      const noRefs = el.dataset.noRefs === "1";
      const noInterp = el.dataset.noInterp === "1" || noRefs;
      Object.assign(this, { el, d, noRefs, noInterp, by: "algo", q: "", pin: Math.max(0, T.findIndex(t => t.label === "Llama 3")), hov: -1 });
      const lo = [0, 1].map(a => Math.min(...T.map(t => t.xy[a]))), hi = [0, 1].map(a => Math.max(...T.map(t => t.xy[a])));
      const s = Math.min((W - 2 * PAD - 44) / (hi[0] - lo[0]), (H - 2 * PAD) / (hi[1] - lo[1]));
      const ox = (W - 36 - s * (hi[0] - lo[0])) / 2, oy = (H - s * (hi[1] - lo[1])) / 2;
      this.pts = T.map(t => [ox + (t.xy[0] - lo[0]) * s, H - oy - (t.xy[1] - lo[1]) * s]);
      const miniHtml = noRefs ? "" : `<button type="button" class="is-mini" title="Position in the INT LLM pipeline — click to view overview" aria-label="Jump to pipeline overview">
    <svg viewBox="0 0 132 38" aria-hidden="true">
      <rect x="1.5" y="1" width="63.5" height="31.5" rx="3" fill="none" stroke="var(--rule)" stroke-width="0.9"/>
      <rect x="67" y="1" width="42" height="31.5" rx="3" fill="none" stroke="var(--rule)" stroke-width="0.9"/>
      <path d="M21 9.5H25M42 9.5H51V19M12.5 4V2H57V19M21 24.5H46M63 24.5H69M86 24.5H90M107 24.5H112M120.5 30V35.5H23V12H21" fill="none" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="4" y="4" width="17" height="11" rx="2" fill="var(--green)" stroke="var(--green)" stroke-width="1.4"/>
      <rect x="25" y="4" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="4" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="46" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="69" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="90" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="112" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
    </svg>
  </button>`;
      const capHtml = noInterp
        ? `2D PCA of the ${fmt(T.length)} reference embeddings <i>e</i>. Hover any point to inspect; click to pin.`
        : `2D PCA of the ${fmt(T.length)} reference embeddings <i>e</i>. The dashed line marks the GPT-2 ↔ XLM-R path explored next. Hover any point to inspect; click to pin.`;
      el.innerHTML = `<div class="is-box">
<div class="is-head">
  <div class="is-title"><span class="is-dot-hd"></span><b>tokenizer embedding space</b>${noRefs ? "" : '<span class="api is-api"></span>'}</div>
  ${miniHtml}
</div>
<div class="is-main">
  <div class="is-plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of ${T.length} tokenizers"><g class="is-dots"></g><g class="is-hl"></g><g class="is-lab"></g></svg></div>
  <div class="is-side">
    <div class="is-ctl">
      <div class="is-ctl-row"><span class="lbl">colour</span><div class="is-seg" role="group" aria-label="Colour by"><button data-by="algo">algorithm</button><button data-by="size">vocab size</button></div></div>
      <div class="is-ctl-row"><input class="is-find" type="search" placeholder="find a tokenizer (${fmt(T.length)})" aria-label="Find a tokenizer"><span class="is-n"></span></div>
    </div>
    <div class="is-leg"></div>
    <div class="is-read" aria-live="polite"></div>
    <p class="is-cap">${capHtml}</p>
  </div>
</div></div>`;
      const $ = q => el.querySelector(q);
      const miniBtn = $(".is-mini");
      if (miniBtn) miniBtn.addEventListener("click", () => { const p = document.querySelector(".ints-pipeline"); if (p) p.scrollIntoView({ behavior: "smooth", block: "center" }); });
      this.dots = $(".is-dots");
      const iGpt2 = T.findIndex(t => t.label === "GPT-2"), iXlmr = T.findIndex(t => t.label === "XLM-R");
      const bridge = (!noInterp && iGpt2 >= 0 && iXlmr >= 0)
        ? `<line class="is-bridge" x1="${this.pts[iGpt2][0].toFixed(1)}" y1="${this.pts[iGpt2][1].toFixed(1)}" x2="${this.pts[iXlmr][0].toFixed(1)}" y2="${this.pts[iXlmr][1].toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 3" opacity=".45"/>`
        : "";
      this.dots.innerHTML = T.map((t, i) => `<circle cx="${this.pts[i][0].toFixed(1)}" cy="${this.pts[i][1].toFixed(1)}" r="3.4"/>`).join("") + bridge;
      this.bridgeLen = (!noInterp && iGpt2 >= 0 && iXlmr >= 0)
        ? Math.hypot(this.pts[iXlmr][0] - this.pts[iGpt2][0], this.pts[iXlmr][1] - this.pts[iGpt2][1])
        : 0;
      $(".is-lab").innerHTML = this.labels();
      el.querySelectorAll(".is-seg button").forEach(b => b.addEventListener("click", () => { this.finishReveal(); this.by = b.dataset.by; this.draw(); }));
      $(".is-find").addEventListener("input", e => { this.finishReveal(); this.q = e.target.value.trim().toLowerCase(); this.draw(); });
      const svg = $(".is-plot svg"), near = e => {
        const r = svg.getBoundingClientRect(), k = W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
        let best = -1, bd = (14 * k) ** 2;
        this.pts.forEach((p, i) => { const dd = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (dd < bd && this.match(i)) { bd = dd; best = i; } });
        return best;
      };
      svg.addEventListener("pointermove", e => { if (!this.revealed) this.finishReveal(); this.hov = near(e); this.read(); });
      svg.addEventListener("pointerleave", () => { this.hov = -1; this.read(); });
      svg.addEventListener("click", e => { if (!this.revealed) this.finishReveal(); const i = near(e); if (i >= 0) { this.pin = i; this.read(); } });
      new ResizeObserver(() => $(".is-main").classList.toggle("stack", el.clientWidth < 700)).observe(el);
      el.intsSpace = { set: q => { this.finishReveal(); if (q.by) this.by = q.by; if (q.pin !== undefined) this.pin = q.pin; this.draw(); } };
      this.revealed = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
      this.draw();
      if (!this.revealed) {
        this.prepReveal();
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting)) return;
          io.disconnect();
          this.animateReveal();
        }, { threshold: 0.15 });
        io.observe(el);
      }
    }
    prepReveal() {
      this.el.classList.add("is-pre", "is-anim");
      const cx = W / 2, cy = H / 2;
      const dists = this.pts.map(p => Math.hypot(p[0] - cx, p[1] - cy));
      const maxD = Math.max(1, ...dists);
      this.revealOrder = dists.map(d => d / maxD);
      [...this.dots.querySelectorAll("circle")].forEach(c => { c.style.opacity = "0"; c.setAttribute("r", "0.5"); });
      const br = this.dots.querySelector(".is-bridge");
      if (br) br.style.opacity = "0";
    }
    animateReveal() {
      if (this.revealed) return;
      const circles = [...this.dots.querySelectorAll("circle")];
      const br = this.dots.querySelector(".is-bridge");
      const dur = 780, t0 = performance.now();
      const tick = now => {
        if (this.revealed) return;
        const p = Math.min(1, (now - t0) / dur);
        circles.forEach((c, i) => {
          const d = this.revealOrder[i] * 0.58;
          const u = Math.max(0, Math.min(1, (p - d) / 0.42));
          const ease = 1 - (1 - u) ** 3;
          c.style.opacity = (ease * (this.match(i) ? 0.85 : 0.12)).toFixed(3);
          c.setAttribute("r", (0.5 + 2.9 * ease).toFixed(2));
        });
        if (p >= 0.55) {
          this.el.classList.remove("is-pre");
          if (br) br.style.opacity = ".45";
        }
        if (p < 1) this.revealRaf = requestAnimationFrame(tick);
        else this.finishReveal();
      };
      this.revealRaf = requestAnimationFrame(tick);
    }
    finishReveal() {
      if (this.revealed) return;
      this.revealed = true;
      cancelAnimationFrame(this.revealRaf);
      this.el.classList.remove("is-pre", "is-anim");
      [...this.dots.querySelectorAll("circle")].forEach((c, i) => {
        c.setAttribute("r", "3.4");
        c.style.opacity = this.match(i) ? .85 : .12;
      });
      const br = this.dots.querySelector(".is-bridge");
      if (br) br.style.opacity = ".45";
    }
    labels() {
      const T = this.d.tokenizers, taken = [], out = [];
      // reserve small boxes around every labelled point so labels don't cover dots or highlight rings
      const free = b => b[0] >= 4 && b[2] <= W - 4 && b[1] >= 4 && b[3] <= H - 4
        && taken.every(o => b[2] + 3 < o[0] || b[0] - 3 > o[2] || b[3] + 2 < o[1] || b[1] - 2 > o[3])
        && this.pts.every((p, i) => !T[i].label || (p[0] < b[0] - 8 || p[0] > b[2] + 8 || p[1] < b[1] - 8 || p[1] > b[3] + 8));
      // Show a clean, non-overlapping set of landmark labels (all 1,000 remain hoverable & searchable)
      const SKIP_STATIC = new Set(["DeepSeek-V3", "gpt-oss"]);
      const idxs = T.map((t, i) => i).filter(i => T[i].label && !SKIP_STATIC.has(T[i].label)).sort((a, b) => (T[b].label === "Llama 3") - (T[a].label === "Llama 3"));
      idxs.forEach(i => {
        const t = T[i], [x, y] = this.pts[i], w = t.label.length * 6.8 + 4, h = 13;
        const spots = [
          [9, -8, "start"], [9, 13, "start"], [-9, -8, "end"], [-9, 13, "end"],
          [0, -11, "middle"], [0, 19, "middle"], [12, 4, "start"], [-12, 4, "end"],
          [16, -14, "start"], [-16, -14, "end"], [16, 18, "start"], [-16, 18, "end"]
        ];
        const box = ([dx, dy, a]) => { const x0 = a === "start" ? x + dx : a === "end" ? x + dx - w : x - w / 2; return [x0, y + dy - h + 3, x0 + w, y + dy + 3]; };
        const sp = spots.find(c => free(box(c))) || spots[0];
        taken.push(box(sp));
        out.push(`<text x="${(x + sp[0]).toFixed(1)}" y="${(y + sp[1]).toFixed(1)}" text-anchor="${sp[2]}">${esc(t.label)}</text>`);
      });
      // Subtle region callout for the 228 Goldfish monolingual Unigram tokenizers on the left
      const gPts = this.pts.filter((_, i) => T[i].name.startsWith("goldfish-models/"));
      if (gPts.length) {
        const gx = gPts.reduce((s, p) => s + p[0], 0) / gPts.length;
        const gy = Math.min(...gPts.map(p => p[1])) - 8;
        out.push(`<text x="${gx.toFixed(1)}" y="${Math.max(18, gy).toFixed(1)}" text-anchor="middle" style="fill:var(--muted);font-weight:600;font-size:11px">Goldfish (${gPts.length} languages)</text>`);
      }
      return out.join("");
    }
    match(i) { return !this.q || this.d.tokenizers[i].name.toLowerCase().includes(this.q) || (this.d.tokenizers[i].label || "").toLowerCase().includes(this.q); }
    color(t) {
      if (this.by === "size") { const f = Math.min(1, Math.max(0, (Math.log(t.size) - LOG0) / (LOG1 - LOG0))); return `color-mix(in srgb,var(--hi) ${Math.round(f * 100)}%,var(--lo))`; }
      return `var(${(ALGOS.find(a => a[0] === t.algo) || ALGOS[3])[1]})`;
    }
    draw() {
      const T = this.d.tokenizers, $ = q => this.el.querySelector(q);
      this.el.querySelectorAll(".is-seg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.by === this.by)));
      const n = T.filter((t, i) => this.match(i)).length;
      [...this.dots.querySelectorAll("circle")].forEach((c, i) => { c.style.fill = this.color(T[i]); c.style.opacity = this.match(i) ? .85 : .12; });
      $(".is-n").textContent = this.q ? `${n} match${n === 1 ? "" : "es"}` : "";
      this.rings = this.q && n <= 40 ? T.map((t, i) => this.match(i) ? `<circle cx="${this.pts[i][0]}" cy="${this.pts[i][1]}" r="6.5" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>` : "").join("") : "";
      $(".is-leg").innerHTML = this.by === "algo"
        ? ALGOS.map(([a, v]) => `<span class="item"><i style="background:var(${v})"></i>${a}&nbsp;<span class="is-n">${T.filter(t => t.algo === a).length}</span></span>`).join("")
        : `<div class="scale"><span class="is-n">tokens in the vocabulary</span><div class="bar"></div><div class="ticks"><span>≤8k</span><span>46k</span><span>262k</span></div></div>`;
      this.read();
    }
    read() {
      const i = this.hov >= 0 ? this.hov : this.pin, t = this.d.tokenizers[i], ring = (j, w) => `<circle cx="${this.pts[j][0]}" cy="${this.pts[j][1]}" r="7.5" style="fill:none;stroke:var(--ink);stroke-width:${w}"/>`;
      this.el.querySelector(".is-hl").innerHTML = this.rings + ring(this.pin, 2.2) + (this.hov >= 0 && this.hov !== this.pin ? ring(this.hov, 1.4) : "");
      const shortName = t.label || t.name.split("/").pop();
      const apiEl = this.el.querySelector(".is-api");
      if (apiEl) apiEl.textContent = `e = embedding[${JSON.stringify(shortName)}]`;
      this.el.querySelector(".is-read").innerHTML = `<div><div class="name">${esc(t.label ? `${t.label}` : t.name)}</div>`
        + (t.label ? `<div class="meta">${esc(t.name)}</div>` : "")
        + `<div class="meta">${t.algo} · ${fmt(t.size)} tokens</div></div>`
        + (t.toks ? `<div><div class="probe">How it splits the probe (${t.toks.length} tokens):</div><div class="is-toks">${t.toks.map(s => `<span>${visHtml(s)}</span>`).join("")}</div></div>` : "");
    }
  }

  function boot() {
    if (!document.getElementById("ints-space-css")) { const s = document.createElement("style"); s.id = "ints-space-css"; s.textContent = CSS; document.head.appendChild(s); }
    document.querySelectorAll(".ints-space:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      fetch(el.dataset.src).then(r => r.json()).then(d => new Widget(el, d));
    });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
