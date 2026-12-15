// Reconstruction widgets of the INTs post:
//   1. <div class="ints-bfs l-page" data-src="/assets/json/ints/reconstruct/"></div> — F_θ vocabulary (BFS trie)
//   2. <div class="ints-ucg l-page" data-src="/assets/json/ints/reconstruct/"></div> — G_θ Uni-context-gram (arc lattice)
// Both share one cached fetch of pair_13_14.json.
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--faint:#4a4a46;--rule:#33332f;--bg:#1c1c1d;--pop:#262628;--card:#232325;--teal:#6fb8b2;--tealbg:#1f3433;--orange:#e0975f;--orangebg:#3a2a1e;--violet:#b493d6;--ref0:#2a2a2c;--ref1:#343436";
  const CSS = `
.ints-bfs,.ints-ucg{--ink:#1f1f1d;--muted:#6b6b66;--faint:#cfcfca;--rule:#e4e4e0;--bg:#fff;--pop:#fff;--card:#f7f7f4;--teal:#2F7C77;--tealbg:#dcecea;--orange:#A9571F;--orangebg:#f6e4d6;--violet:#7a4fa3;--ref0:#efefec;--ref1:#e2e2de;font-family:inherit;color:var(--ink);font-size:14px;line-height:1.45;margin:1.35rem 0 1.6rem;position:relative}
html[data-theme=dark] .ints-bfs,html[data-theme=dark] .ints-ucg{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-bfs[data-auto-theme],html:not([data-theme]) .ints-ucg[data-auto-theme]{${DARK}}}
.ints-bfs *,.ints-ucg *{box-sizing:border-box;min-width:0}
.ints-bfs [hidden],.ints-ucg [hidden]{display:none!important}
.ints-bfs code,.ints-ucg code,.ir-mono{font-family:"Noto Sans Mono",ui-monospace,monospace}
.ints-bfs code,.ints-ucg code{font-size:12.5px;color:var(--ink) !important;background:var(--rule) !important;border-radius:3px;padding:0 4px;white-space:pre}
.ir-sp{opacity:.48}
.ir-card{border:1.5px solid var(--c);border-radius:10px;background:var(--bg);padding:14px 16px}
.ints-bfs .ir-card{--c:var(--teal);--cb:var(--tealbg)}
.ints-ucg .ir-card{--c:var(--orange);--cb:var(--orangebg)}
.ir-head{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--rule)}
.ir-title{display:flex;align-items:center;gap:8px 9px;flex-wrap:wrap}
.ir-dot-hd{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}
.ir-title b{font-size:15px}
.ir-title sub{font-size:10px;font-style:normal}
.ir-api{font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:12px;color:var(--muted);background:var(--card);border:1px solid var(--rule);border-radius:5px;padding:1px 6px}
.ir-stat{font-size:12.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.ir-stat b{color:var(--ink);font-weight:600}
.ir-head-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ir-mini{display:inline-flex;align-items:center;padding:3px 6px;border:1px solid var(--rule);border-radius:7px;background:var(--card);cursor:pointer;flex:none;transition:border-color .15s}
.ir-mini:hover{border-color:var(--c)}
.ir-mini svg{display:block;width:118px;height:34px}
.ir-bar{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;margin-bottom:10px}
.ir-slider-wrap{display:inline-flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--rule);border-radius:999px;padding:3px 10px}
.ir-end{font:inherit;font-size:12.5px;border:0;background:none;color:var(--muted);padding:2px 4px;cursor:pointer;white-space:nowrap;border-radius:4px}
.ir-end:hover{color:var(--ink)}
.ir-end[aria-pressed=true]{color:var(--ink);font-weight:700}
.ir-lam{width:170px;-webkit-appearance:none;appearance:none;height:20px;margin:0;background:none;cursor:pointer}
@media (max-width:460px){.ir-lam{width:115px}}
.ir-lam::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--c) var(--p,0%),var(--rule) var(--p,0%))}
.ir-lam::-moz-range-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--c) var(--p,0%),var(--rule) var(--p,0%))}
.ir-lam::-webkit-slider-thumb{-webkit-appearance:none;margin-top:-6px;width:15px;height:15px;border-radius:50%;background:var(--ink);border:2.5px solid var(--bg);box-shadow:0 0 0 1px var(--ink);cursor:pointer}
.ir-lam::-moz-range-thumb{width:11px;height:11px;border-radius:50%;background:var(--ink);border:2.5px solid var(--bg);box-shadow:0 0 0 1px var(--ink);cursor:pointer}
.ir-btn{font:inherit;font-size:12.5px;color:var(--ink);background:var(--card);border:1px solid var(--rule);border-radius:999px;padding:4px 12px;cursor:pointer;white-space:nowrap}
.ir-btn:hover{border-color:var(--c)}
.ir-surf-wrap{position:relative}
.ir-surface{padding:6px 0 4px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}
.ir-surface svg{display:block;margin:0 auto}
.ir-fade{display:none;position:absolute;top:0;right:0;bottom:0;width:30px;pointer-events:none;background:linear-gradient(to right,transparent,var(--bg))}
.ir-scroll-hint{display:none;font-size:11.5px;color:var(--muted);text-align:right;margin-top:2px}
.ir-surf-wrap.can-scroll .ir-fade,.ir-surf-wrap.can-scroll .ir-scroll-hint{display:block}
.ir-touch-info{margin-top:6px;padding:6px 10px;border:1px solid var(--rule);border-radius:7px;background:var(--card);font-size:12.5px;line-height:1.45;display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.ir-touch-info .k{color:var(--muted)}
.ir-touch-close{font:inherit;font-size:14px;line-height:1;width:22px;height:22px;border-radius:50%;border:1px solid var(--rule);background:var(--bg);color:var(--muted);cursor:pointer;flex:none;display:grid;place-items:center}
.ir-leg{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:12px;color:var(--muted);margin-top:8px;padding-top:8px;border-top:1px solid var(--rule)}
.ir-leg span{display:inline-flex;align-items:center;gap:6px}
.ir-dot{width:11px;height:11px;border-radius:50%;display:inline-block;border:1.6px solid var(--teal)}
.ir-dot.fill{background:var(--teal)}
.ir-dot.hol{background:var(--bg)}
.ir-vout{margin-top:8px;padding-top:9px;border-top:1px solid var(--rule);display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}
.ir-vset{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 3.5px;flex:1;font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:12px;line-height:1.5}
.ir-vbrace{font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:13.5px;color:var(--muted);font-weight:600}
.ir-vmeta{font-family:inherit;font-size:12px;color:var(--muted);padding:0 2px}
.ir-vtok{white-space:pre;border-radius:4px;padding:1px 5.5px;background:var(--tealbg);color:var(--ink);border:1px solid color-mix(in srgb,var(--teal) 45%,var(--rule));cursor:pointer;transition:outline-color .12s,background .12s,opacity .18s ease,transform .18s ease}
.ir-vtok:hover,.ir-vtok.hi{outline:2px solid var(--ink);background:color-mix(in srgb,var(--teal) 38%,var(--bg))}
.ir-vtok.fresh{animation:ir-vpop .32s cubic-bezier(.22,1,.36,1) both}
@keyframes ir-vpop{0%{transform:translateY(3px) scale(.86);opacity:0}100%{transform:translateY(0) scale(1);opacity:1}}
.ints-bfs g.ir-rows g.ir-row{transition:opacity .22s ease}
.ints-bfs g.ir-rows g.ir-row.is-off{opacity:0}
.ints-bfs g.ir-edges line{opacity:.8;transition:opacity .22s ease}
.ints-bfs g.ir-edges line.is-off{opacity:0 !important;pointer-events:none}
.ints-bfs g.ir-dots g.ir-node{cursor:pointer;transition:opacity .22s ease}
.ints-bfs g.ir-dots g.ir-node.is-off{opacity:0 !important;pointer-events:none}
.ints-bfs g.ir-dots g.ir-node .ir-nscale{transition:transform .24s cubic-bezier(.22,1,.36,1)}
.ints-bfs g.ir-dots g.ir-node.is-off .ir-nscale{transform:scale(.62)}
.ints-bfs g.ir-dots g.ir-node circle{fill:var(--bg);stroke:var(--teal);stroke-width:1.8;transition:fill .2s ease}
.ints-bfs g.ir-dots g.ir-node.is-tok circle{fill:var(--teal)}
.ints-bfs g.ir-dots g.ir-node.is-root circle{fill:var(--ink)}
.ints-bfs g.ir-dots g.ir-node text{fill:var(--ink);transition:fill .2s ease}
.ints-bfs g.ir-dots g.ir-node.is-tok text{fill:var(--bg)}
.ints-bfs.is-anim g.ir-rows g.ir-row,.ints-bfs.is-anim g.ir-edges line,.ints-bfs.is-anim g.ir-dots g.ir-node,.ints-bfs.is-anim g.ir-dots g.ir-node .ir-nscale,.ints-bfs.is-anim .ir-vtok{transition:none !important}
.ints-bfs .ir-surface svg.has-hi g.ir-edges line:not(.is-off):not(.on),.ints-bfs .ir-surface svg.has-hi g.ir-dots g.ir-node:not(.is-off):not(.on){opacity:.28;transition:opacity .12s}
.ints-bfs .ir-surface svg.has-hi g.ir-edges line.on:not(.is-off){opacity:.9}
.ints-bfs .ir-surface svg.has-hi g.ir-dots g.ir-node.on:not(.is-off){opacity:1}
.ir-score{margin-top:8px;padding-top:9px;border-top:1px solid var(--rule);font-size:13px;line-height:1.5}
.ir-score-main{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ir-num{font-family:"Noto Sans Mono",ui-monospace,monospace;font-weight:700}
.ir-num.o{color:var(--orange)}
.ir-num.v{color:var(--violet)}
.ir-out-row{margin-top:8px;padding-top:9px;border-top:1px solid var(--rule);display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap}
.ir-out-main{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ir-out-lbl{font-size:12px;color:var(--muted);white-space:nowrap}
.ir-toks{display:inline-flex;flex-wrap:wrap;gap:3px;font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:13.5px}
.ir-tok{white-space:pre;border-radius:4px;padding:1px 5.5px}
.ir-tok.o0{background:color-mix(in srgb,var(--orangebg) 55%,var(--bg))}
.ir-tok.o1{background:var(--orangebg)}
.ir-tok.hi{outline:2px solid var(--orange)}
.ir-refs{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--muted);align-items:center}
.ir-refs .ir-toks{font-size:12px}
.ir-refs .ir-tok{padding:0 4px;border-radius:3px}
.ir-refs .r0{background:var(--ref0);color:var(--ink)}
.ir-refs .r1{background:var(--ref1);color:var(--ink)}
.ir-cap{font-size:12px;color:var(--muted);margin:8px 0 0;line-height:1.45}
.ir-pop{position:absolute;z-index:6;max-width:280px;background:var(--pop);border:1px solid var(--rule);border-radius:8px;padding:7px 10px;box-shadow:0 6px 20px rgba(0,0,0,.14);pointer-events:none;font-size:12.5px;line-height:1.45}
.ir-pop .k{color:var(--muted)}
`;

  const MONO = "Noto Sans Mono,ui-monospace,monospace";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vis = s => s.replace(/ /g, "␣").replace(/\n/g, "↵").replace(/\t/g, "⇥");
  const visHtml = s => esc(vis(s)).replace(/[␣↵⇥]/g, m => `<span class="ir-sp">${m}</span>`);
  const hexBytes = h => new Uint8Array((h.match(/../g) || []).map(x => parseInt(x, 16)));
  const occur = (raw, b) => { const o = []; for (let p = 0; p + b.length <= raw.length; p++) if (b.every((x, i) => raw[p + i] === x)) o.push(p); return o; };
  const strict = new TextDecoder("utf-8", { fatal: true });
  const show = b => { try { return vis(strict.decode(b)); } catch (e) { return Array.from(b, x => x > 32 && x < 127 ? String.fromCharCode(x) : x === 32 ? "␣" : "\\x" + x.toString(16).padStart(2, "0")).join(""); } };
  const byteLabel = x => x === 32 ? "␣" : x > 32 && x < 127 ? String.fromCharCode(x) : x.toString(16).padStart(2, "0");
  const fmtP = p => p >= 0.995 ? "1.00" : p < 0.005 ? "0.00" : p.toFixed(2);
  const num = n => n.toLocaleString("en");
  const sgn = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);

  // Shared cached loader so .ints-bfs and .ints-ucg fetch index.json & pair_13_14.json once.
  const DATA_CACHE = {};
  async function loadBundle(base) {
    if (!DATA_CACHE[base]) {
      DATA_CACHE[base] = (async () => {
        const index = await fetch(base + "index.json").then(r => r.json());
        const p = index.pairs[0];
        const pair = await fetch(base + p.file).then(r => r.json());
        return { index, pair };
      })();
    }
    return DATA_CACHE[base];
  }

  function buildTrie(T) {
    if (T._trie) return T._trie;
    const raw = hexBytes(T.raw), by = {}, root = { key: "", depth: 0, kids: [], label: "", str: "", root: true };
    T.nodes.forEach(n => {
      if (by[n.hex]) return;
      const b = hexBytes(n.hex);
      by[n.hex] = { ...n, key: n.hex, b, kids: [], depth: b.length, label: byteLabel(b[b.length - 1]), str: show(b), order: occur(raw, b)[0] ?? 1e6 };
    });
    const nodes = Object.values(by);
    nodes.forEach(n => { const q = n.depth === 1 ? root : by[n.hex.slice(0, -2)]; if (q) { n.parent = q; q.kids.push(n); } });
    const place = (n, ctr) => { n.kids.sort((a, b) => a.order - b.order); if (!n.kids.length) n.x = ctr.i++; else { n.kids.forEach(k => place(k, ctr)); n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2; } };
    const ctr = { i: 0 }; place(root, ctr);
    return (T._trie = { nodes, by, root, leaves: Math.max(1, ctr.i), maxDepth: Math.max(1, ...nodes.map(n => n.depth)) });
  }

  const sliderHtml = (aLbl, bLbl, last) => `<div class="ir-slider-wrap">
    <button class="ir-end" data-li="0">${esc(aLbl)}</button>
    <input class="ir-lam" type="range" min="0" max="${last}" step="1" value="0" aria-label="Slide e between ${esc(aLbl)} and ${esc(bLbl)}">
    <button class="ir-end" data-li="${last}">${esc(bLbl)}</button>
  </div>`;

  const miniMapHtml = active => {
    const boxes = [
      ["space", 4, 4], ["vocab", 25, 4],
      ["inp", 4, 19], ["tok", 46, 19], ["emb", 69, 19], ["tf", 90, 19], ["out", 112, 19],
    ];
    const rects = boxes.map(([k, x, y]) => k === active
      ? `<rect x="${x}" y="${y}" width="17" height="11" rx="2" fill="var(--c)" stroke="var(--c)" stroke-width="1.4"/>`
      : `<rect x="${x}" y="${y}" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>`).join("");
    return `<button type="button" class="ir-mini" title="Position in the INT LLM pipeline — click to view overview" aria-label="Jump to pipeline overview"><svg viewBox="0 0 132 38" aria-hidden="true">`
      + `<rect x="1.5" y="1" width="63.5" height="31.5" rx="3" fill="none" stroke="var(--rule)" stroke-width="0.9"/>`
      + `<rect x="67" y="1" width="42" height="31.5" rx="3" fill="none" stroke="var(--rule)" stroke-width="0.9"/>`
      + `<path d="M21 9.5H25M42 9.5H51V19M12.5 4V2H57V19M21 24.5H46M63 24.5H69M86 24.5H90M107 24.5H112M120.5 30V35.5H23V12H21" fill="none" stroke="var(--faint)" stroke-width="0.9"/>`
      + rects + `</svg></button>`;
  };

  // ---------- 1. F_θ Vocabulary (BFS Trie) ----------
  const isTouch = () => matchMedia("(hover: none), (pointer: coarse)").matches;
  const easeOut3 = t => 1 - (1 - t) ** 3;
  const backOutSoft = t => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

  class BfsWidget {
    constructor(el, { index, pair }) {
      this.el = el; this.index = index; this.pair = pair;
      this.noInterp = el.dataset.noInterp === "1";
      this.noRefs = el.dataset.noRefs === "1";
      this.T = pair.texts[0]; this.li = 0; this.animRaf = null; this.animating = false;
      this.prevVocabKeys = null;
      const last = pair.lambdas.length - 1;
      const aLbl = index.tokenizers[pair.a].label, bLbl = index.tokenizers[pair.b].label;
      const apiText = this.noInterp ? "vocab = F_θ()" : "vocab = F_θ(e)";
      const apiHtml = this.noRefs ? "" : `<span class="ir-api">${apiText}</span>`;
      const miniHtml = this.noRefs ? "" : miniMapHtml("vocab");
      const barLeft = this.noInterp
        ? `<span class="ir-stat">Reconstructing <b>${esc(aLbl)}</b></span>`
        : sliderHtml(aLbl, bLbl, last);
      const capText = this.noInterp
        ? `Slice of ${esc(aLbl)}'s BFS trie covering substrings of <code>${visHtml(this.T.text)}</code>. Each filled node adds its path from the root to the vocabulary above. Hover any node or token to trace its path.`
        : `Slice of the BFS trie covering substrings of <code>${visHtml(this.T.text)}</code>. Each filled node adds its path from the root to the vocabulary above. Hover any node or token to trace its path, or slide toward XLM-R to see <code>plicit</code> appear midway and <code>licit</code>, <code>␣neu</code>, and <code>␣tok</code> replace <code>␣neural</code>, <code>␣token</code>, and <code>izers</code>.`;
      el.innerHTML = `<div class="ir-card">
  <div class="ir-head">
    <div class="ir-title"><span class="ir-dot-hd"></span><b><i>F</i><sub>θ</sub> vocabulary</b>${apiHtml}</div>
    <div class="ir-head-r"><span class="ir-stat"></span>${miniHtml}</div>
  </div>
  <div class="ir-bar">
    ${barLeft}
    <button class="ir-btn ir-replay">↻ Play BFS</button>
  </div>
  <div class="ir-surf-wrap"><div class="ir-surface"><svg></svg></div><div class="ir-fade"></div><div class="ir-scroll-hint">scroll trie →</div></div>
  <div class="ir-touch-info" hidden></div>
  <div class="ir-leg">
    <span><i class="ir-dot fill"></i>in vocabulary (token)</span>
    <span><i class="ir-dot hol"></i>prefix only (kept to reach longer tokens)</span>
  </div>
  <div class="ir-vout">
    <span class="ir-out-lbl">Output vocab (slice):</span>
    <div class="ir-vset" aria-live="polite"></div>
  </div>
  <p class="ir-cap">${capText}</p>
</div><div class="ir-pop" hidden></div>`;
      const $ = s => el.querySelector(s);
      const miniBtn = $(".ir-mini");
      if (miniBtn) miniBtn.addEventListener("click", () => { const p = document.querySelector(".ints-pipeline"); if (p) p.scrollIntoView({ behavior: "smooth", block: "center" }); });
      this.pop = $(".ir-pop");
      this.touchInfo = $(".ir-touch-info");
      this.hiKey = null;
      this.pinnedKey = null;
      const sc = $(".ir-surface"), swrap = $(".ir-surf-wrap");
      this.checkScroll = () => swrap.classList.toggle("can-scroll", sc.scrollWidth - sc.clientWidth - sc.scrollLeft > 8);
      sc.addEventListener("scroll", this.checkScroll, { passive: true });
      document.addEventListener("pointerdown", e => {
        if (this.pinnedKey !== null && !el.contains(e.target)) this.clearTouchInfo();
      });
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.autoDone = reduced || !("IntersectionObserver" in window);
      el.querySelectorAll(".ir-end").forEach(b => b.addEventListener("click", () => {
        this.autoDone = true;
        this.stop(true);
        this.clearTouchInfo();
        this.li = +b.dataset.li;
        this.updateState(true);
      }));
      const lamEl = $(".ir-lam");
      if (lamEl) lamEl.addEventListener("input", e => {
        this.autoDone = true;
        this.stop(true);
        this.clearTouchInfo();
        this.li = +e.target.value;
        this.updateState(true);
      });
      $(".ir-replay").addEventListener("click", () => {
        this.autoDone = true;
        this.clearTouchInfo();
        this.animating ? this.stop(true) : this.run();
      });
      this.lastW = 0;
      new ResizeObserver(() => {
        const w = el.clientWidth;
        if (!w || w === this.lastW) return;
        this.lastW = w;
        if (this.animating) this.stop(true);
        this.buildSvg();
        this.updateState(false);
        this.lockVocabHeight();
        this.checkScroll();
        if (!this.autoDone) this.prepAnim();
      }).observe(el);
      this.lastW = el.clientWidth;
      this.buildSvg();
      this.updateState(false);
      this.lockVocabHeight();
      this.checkScroll();
      if (!this.autoDone) {
        this.prepAnim();
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting)) return;
          io.disconnect();
          if (this.autoDone) return;
          this.autoDone = true;
          this.run();
        }, { threshold: 0.35 });
        io.observe(el);
      }
    }
    lockVocabHeight() {
      const box = this.el.querySelector(".ir-vout");
      if (!box || !box.clientWidth) return;
      const P = buildTrie(this.T), savedLi = this.li;
      let maxLi = savedLi, maxCnt = -1;
      const nLam = this.noInterp ? 1 : this.pair.lambdas.length;
      for (let i = 0; i < nLam; i++) {
        this.li = i;
        const c = P.nodes.filter(n => n.depth >= 2 && this.visible(n) && this.state(n).token).length;
        if (c > maxCnt) { maxCnt = c; maxLi = i; }
      }
      box.style.minHeight = "";
      this.li = maxLi;
      this.renderVocabSet(P.nodes.filter(n => this.visible(n)), false);
      const h = box.offsetHeight;
      this.li = savedLi;
      this.renderVocabSet(P.nodes.filter(n => this.visible(n)), false);
      if (h > 0) box.style.minHeight = h + "px";
    }
    state(n) {
      if (n.root) return { kept: true, token: false, score: 1 };
      const li = this.li;
      return { kept: n.score[li] >= 0.5, token: n.token[li] === "1", score: n.score[li], p_token: n.p_token[li], grid: n.grid[li] };
    }
    visible(n) {
      if (n.root) return true;
      return !!(n.parent && this.visible(n.parent) && this.state(n).kept);
    }
    buildSvg() {
      const P = buildTrie(this.T);
      const box = this.el.querySelector(".ir-surface"), svg = box.querySelector("svg");
      const W0 = Math.max(480, (box.clientWidth || 740) - 20), gut = 56;
      const sw = Math.max(30, Math.min(64, (W0 - gut - 36) / P.leaves));
      const rh = 34, R = 11.5, y0 = 16;
      const contentW = (P.leaves - 1) * sw, W = Math.max(W0, gut + contentW + 52), H = y0 + (P.maxDepth + 0.65) * rh + 6;
      const xStart = gut + Math.max(22, (W - gut - contentW) / 2);
      const X = n => xStart + n.x * sw, Y = d => y0 + d * rh;
      svg.setAttribute("width", W); svg.setAttribute("height", H);

      let rows = "", edges = "", dots = "";
      for (let d = 1; d <= P.maxDepth; d++) {
        rows += `<g class="ir-row" data-d="${d}">`
          + `<rect x="0" y="${Y(d) - rh / 2 + 2}" width="${W}" height="${rh - 4}" rx="4" fill="var(--rule)" opacity="${d % 2 ? 0.36 : 0.14}"/>`
          + `<text x="8" y="${Y(d) + 3.5}" font-size="10.5" fill="var(--muted)">depth ${d}</text>`
          + `</g>`;
      }
      const all = [P.root, ...P.nodes];
      for (const n of all) {
        const x = X(n), y = Y(n.depth);
        if (!n.root) {
          const p = n.parent, x1 = X(p), y1 = Y(p.depth) + (p.root ? 5.5 : R), y2 = y - R;
          edges += `<line data-k="${n.key}" data-d="${n.depth}" data-x1="${x1}" data-y1="${y1}" data-x2="${x}" data-y2="${y2}" x1="${x1}" y1="${y1}" x2="${x}" y2="${y2}" stroke="var(--teal)" stroke-width="1.6"/>`;
        }
        dots += `<g class="ir-node${n.root ? " is-root" : ""}" data-k="${n.key}" data-d="${n.depth}" transform="translate(${x},${y})">`
          + `<g class="ir-nscale">`
          + `<circle cx="0" cy="0" r="${n.root ? 5.5 : R}"/>`
          + (n.root ? "" : `<text x="0" y="4" text-anchor="middle" font-size="${n.label.length > 1 ? 9.5 : 11.5}" font-family="${MONO}" pointer-events="none">${esc(n.label)}</text>`)
          + `</g></g>`;
      }
      svg.innerHTML = `<g class="ir-rows">${rows}</g><g class="ir-edges">${edges}</g><g class="ir-dots">${dots}</g><g class="ir-path-hi" pointer-events="none"></g>`;
      this._layout = { P, X, Y, R };
      this._rowEls = {};
      svg.querySelectorAll("g.ir-rows g.ir-row").forEach(el => { this._rowEls[+el.dataset.d] = el; });
      this._edgeEls = {};
      svg.querySelectorAll("g.ir-edges line").forEach(el => { this._edgeEls[el.dataset.k] = el; });
      this._nodeEls = {};
      svg.querySelectorAll("g.ir-dots g.ir-node").forEach(el => {
        const k = el.dataset.k;
        this._nodeEls[k] = { g: el, sc: el.querySelector(".ir-nscale") };
        const n = k === "" ? P.root : P.by[k];
        el.addEventListener("pointerenter", e => {
          if (e.pointerType === "touch" || isTouch() || el.classList.contains("is-off")) return;
          this.setHighlight(n.root ? null : n.key);
          this.tipNode(e, n);
        });
        el.addEventListener("pointermove", e => {
          if (e.pointerType === "touch" || isTouch() || el.classList.contains("is-off")) return;
          this.tipNode(e, n);
        });
        el.addEventListener("pointerleave", e => {
          if (e.pointerType === "touch" || isTouch()) return;
          this.setHighlight(null); this.pop.hidden = true;
        });
        let downPt = null, downType = "mouse";
        el.addEventListener("pointerdown", e => { downPt = [e.clientX, e.clientY]; downType = e.pointerType || "mouse"; });
        el.addEventListener("click", e => {
          if (el.classList.contains("is-off")) return;
          if (downPt && Math.hypot(e.clientX - downPt[0], e.clientY - downPt[1]) > 6) return;
          if (downType !== "touch" && !isTouch()) return;
          if (this.pinnedKey === n.key) { this.clearTouchInfo(); return; }
          this.showTouchInfo(n);
        });
      });
    }
    updateState(animateDiff = false) {
      const $ = s => this.el.querySelector(s), last = this.pair.lambdas.length - 1, g = this.pair.glob[this.li];
      const lam = $(".ir-lam");
      if (lam) { lam.value = String(this.li); lam.style.setProperty("--p", (100 * this.li / last) + "%"); }
      this.el.querySelectorAll(".ir-end").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.li === this.li)));
      $(".ir-head-r .ir-stat").innerHTML = `full vocabulary: <b>${num(g.size)}</b> tokens`;

      const P = buildTrie(this.T);
      const shown = [];
      let maxShownD = 0;
      for (const n of P.nodes) {
        const vis = this.visible(n);
        const s = this.state(n);
        if (vis) {
          shown.push(n);
          if (n.depth > maxShownD) maxShownD = n.depth;
        }
        const edge = this._edgeEls[n.key];
        if (edge) edge.classList.toggle("is-off", !vis);
        const nd = this._nodeEls[n.key];
        if (nd) {
          nd.g.classList.toggle("is-off", !vis);
          nd.g.classList.toggle("is-tok", vis && s.token);
        }
      }
      for (let d = 1; d <= P.maxDepth; d++) {
        if (this._rowEls[d]) this._rowEls[d].classList.toggle("is-off", d > maxShownD);
      }
      this._maxShownD = Math.max(1, maxShownD);
      this.renderVocabSet(shown, animateDiff);
      if (this.hiKey) {
        const cur = P.by[this.hiKey];
        this.setHighlight(cur && this.visible(cur) ? this.hiKey : null);
      }
    }
    prepAnim() {
      const P = buildTrie(this.T);
      this.el.classList.add("is-anim");
      for (let d = 1; d <= P.maxDepth; d++) {
        const r = this._rowEls[d];
        if (r && !r.classList.contains("is-off")) r.style.opacity = "0";
      }
      for (const n of P.nodes) {
        const edge = this._edgeEls[n.key];
        if (edge && !edge.classList.contains("is-off")) {
          edge.setAttribute("x2", edge.dataset.x1);
          edge.setAttribute("y2", edge.dataset.y1);
          edge.style.opacity = "0";
        }
        const nd = this._nodeEls[n.key];
        if (nd && !nd.g.classList.contains("is-off")) {
          nd.g.style.opacity = "0";
          nd.g.style.pointerEvents = "none";
          nd.sc.style.transform = "scale(0.45)";
        }
      }
      this.el.querySelectorAll(".ir-vtok").forEach(c => {
        c.style.opacity = "0";
        c.style.transform = "translateY(4px) scale(0.86)";
        c.style.pointerEvents = "none";
      });
      const bytesEl = this.el.querySelector(".ir-vbytes");
      const commaEl = this.el.querySelector(".ir-vcomma");
      const tailEl = this.el.querySelector(".ir-vtail");
      if (bytesEl) bytesEl.style.opacity = "0";
      if (commaEl) commaEl.style.opacity = "0";
      if (tailEl) tailEl.style.opacity = "0";
    }
    clearAnimStyles() {
      const P = buildTrie(this.T);
      for (let d = 1; d <= P.maxDepth; d++) {
        if (this._rowEls[d]) this._rowEls[d].style.opacity = "";
      }
      for (const n of P.nodes) {
        const edge = this._edgeEls[n.key];
        if (edge) {
          edge.setAttribute("x2", edge.dataset.x2);
          edge.setAttribute("y2", edge.dataset.y2);
          edge.style.opacity = "";
        }
        const nd = this._nodeEls[n.key];
        if (nd) {
          nd.g.style.opacity = "";
          nd.g.style.pointerEvents = "";
          nd.sc.style.transform = "";
        }
      }
      this.el.querySelectorAll(".ir-vtok,.ir-vbytes,.ir-vcomma,.ir-vtail").forEach(c => {
        c.style.opacity = "";
        c.style.transform = "";
        c.style.pointerEvents = "";
      });
      this.el.classList.remove("is-anim");
    }
    run() {
      this.stop(false);
      this.setHighlight(null);
      this.pop.hidden = true;
      this.prepAnim();
      this.animating = true;
      const btn = this.el.querySelector(".ir-replay");
      if (btn) btn.textContent = "⏭ Show all";

      const P = buildTrie(this.T), maxD = this._maxShownD || P.maxDepth;
      const byD = {};
      for (let d = 1; d <= maxD; d++) byD[d] = { edges: [], nodes: [], chips: [] };
      for (const n of P.nodes) {
        if (!byD[n.depth]) continue;
        const edge = this._edgeEls[n.key];
        if (edge && !edge.classList.contains("is-off")) {
          byD[n.depth].edges.push({
            el: edge,
            x1: +edge.dataset.x1, y1: +edge.dataset.y1,
            x2: +edge.dataset.x2, y2: +edge.dataset.y2,
          });
        }
        const nd = this._nodeEls[n.key];
        if (nd && !nd.g.classList.contains("is-off")) byD[n.depth].nodes.push(nd);
      }
      let lastChipD = 1;
      this.el.querySelectorAll(".ir-vtok").forEach(c => {
        const d = +c.dataset.d;
        if (byD[d]) { byD[d].chips.push(c); if (d > lastChipD) lastChipD = d; }
      });
      const bytesEl = this.el.querySelector(".ir-vbytes");
      const commaEl = this.el.querySelector(".ir-vcomma");
      const tailEl = this.el.querySelector(".ir-vtail");

      const dur = 2150, span = 0.25;
      const step = maxD > 1 ? (1 - span) / (maxD - 1) : 0;
      const doneD = new Set();
      const t0 = performance.now();

      const tick = now => {
        if (!this.animating) return;
        const p = clamp01((now - t0) / dur);
        for (let d = 1; d <= maxD; d++) {
          if (doneD.has(d)) continue;
          const start = (d - 1) * step;
          const u = clamp01((p - start) / span);
          const row = this._rowEls[d];
          if (u >= 1) {
            doneD.add(d);
            if (row) row.style.opacity = "";
            for (const e of byD[d].edges) {
              e.el.setAttribute("x2", e.x2);
              e.el.setAttribute("y2", e.y2);
              e.el.style.opacity = "";
            }
            for (const nd of byD[d].nodes) {
              nd.g.style.opacity = "";
              nd.g.style.pointerEvents = "";
              nd.sc.style.transform = "";
            }
            if (d === 1 && bytesEl) bytesEl.style.opacity = "";
            if (d === 2 && commaEl) commaEl.style.opacity = "";
            for (const ch of byD[d].chips) {
              ch.style.opacity = "";
              ch.style.transform = "";
              ch.style.pointerEvents = "";
            }
            if (d === lastChipD && tailEl) tailEl.style.opacity = "";
            continue;
          }
          if (row && !row.classList.contains("is-off")) {
            row.style.opacity = easeOut3(clamp01(u / 0.45)).toFixed(3);
          }
          const eu = clamp01(u / 0.60), ee = easeOut3(eu);
          const eOp = (clamp01(eu / 0.25) * 0.8).toFixed(3);
          for (const e of byD[d].edges) {
            e.el.setAttribute("x2", (e.x1 + (e.x2 - e.x1) * ee).toFixed(2));
            e.el.setAttribute("y2", (e.y1 + (e.y2 - e.y1) * ee).toFixed(2));
            e.el.style.opacity = eOp;
          }
          const nu = clamp01((u - 0.36) / 0.64);
          const nOp = (1 - (1 - clamp01(nu / 0.52)) ** 2).toFixed(3);
          const nSc = (0.45 + 0.55 * backOutSoft(nu)).toFixed(3);
          for (const nd of byD[d].nodes) {
            nd.g.style.opacity = nOp;
            nd.sc.style.transform = `scale(${nSc})`;
          }
          if (d === 1 && bytesEl) bytesEl.style.opacity = nOp;
          const chips = byD[d].chips, cn = chips.length;
          if (d === 2 && commaEl && cn) commaEl.style.opacity = easeOut3(clamp01((u - 0.42) / 0.36)).toFixed(3);
          for (let ci = 0; ci < cn; ci++) {
            const off = cn > 1 ? (ci / (cn - 1)) * 0.14 : 0;
            const cu = clamp01((u - 0.44 - off) / 0.44), ce = easeOut3(cu);
            const ch = chips[ci];
            ch.style.opacity = ce.toFixed(3);
            ch.style.transform = `translateY(${((1 - ce) * 4).toFixed(2)}px) scale(${(0.86 + 0.14 * ce).toFixed(3)})`;
          }
          if (d === lastChipD && tailEl) tailEl.style.opacity = easeOut3(clamp01((u - 0.65) / 0.35)).toFixed(3);
        }
        if (p < 1) this.animRaf = requestAnimationFrame(tick);
        else this.stop(true);
      };
      this.animRaf = requestAnimationFrame(tick);
    }
    stop(clearStyles = true) {
      cancelAnimationFrame(this.animRaf);
      this.animRaf = null;
      this.animating = false;
      const b = this.el.querySelector(".ir-replay");
      if (b) b.textContent = "↻ Play BFS";
      if (clearStyles) this.clearAnimStyles();
    }
    renderVocabSet(shown, animateDiff) {
      const setEl = this.el.querySelector(".ir-vset");
      if (!setEl) return;
      const toks = shown
        .filter(n => n.depth >= 2 && this.state(n).token)
        .sort((a, b) => (a.depth - b.depth) || (a.order - b.order));
      const prev = animateDiff ? this.prevVocabKeys : null;
      const chips = toks.map(n => {
        const fresh = !!(prev && !prev.has(n.key));
        return `<span class="ir-vtok${fresh ? " fresh" : ""}" data-k="${n.key}" data-d="${n.depth}">${visHtml(n.str)}</span>`;
      }).join("");
      setEl.innerHTML = `<span class="ir-vbrace">{</span>`
        + `<span class="ir-vmeta ir-vbytes">256 bytes<span class="ir-vcomma">${toks.length ? "," : ""}</span></span>`
        + chips
        + `<span class="ir-vmeta ir-vtail">, …</span><span class="ir-vbrace">}</span>`;
      this.prevVocabKeys = new Set(toks.map(n => n.key));
      setEl.querySelectorAll(".ir-vtok").forEach(chip => {
        const k = chip.dataset.k;
        chip.addEventListener("pointerenter", e => { if (e.pointerType === "touch" || isTouch()) return; this.setHighlight(k); });
        chip.addEventListener("pointerleave", e => { if (e.pointerType === "touch" || isTouch()) return; this.setHighlight(null); });
        chip.addEventListener("click", () => {
          if (!isTouch()) return;
          if (this.pinnedKey === k) { this.clearTouchInfo(); return; }
          const n = buildTrie(this.T).by[k];
          if (n) this.showTouchInfo(n);
        });
      });
    }
    setHighlight(key) {
      this.hiKey = key;
      const svg = this.el.querySelector(".ir-surface svg");
      if (!svg || !this._layout) return;
      const { P, X, Y, R } = this._layout;
      const hiLayer = svg.querySelector("g.ir-path-hi");
      const onKeys = new Set();
      let cur = key ? P.by[key] : null;
      const chain = [];
      while (cur && this.visible(cur)) {
        onKeys.add(cur.key);
        chain.push(cur);
        cur = cur.parent && !cur.parent.root ? cur.parent : null;
      }
      if (chain.length) onKeys.add("");
      svg.classList.toggle("has-hi", chain.length > 0);
      svg.querySelectorAll("g.ir-edges line").forEach(l => l.classList.toggle("on", onKeys.has(l.dataset.k)));
      svg.querySelectorAll("g.ir-dots g.ir-node").forEach(g => g.classList.toggle("on", onKeys.has(g.dataset.k)));
      if (hiLayer) {
        let h = "";
        for (const n of chain) {
          const p = n.parent, x = X(n), y = Y(n.depth);
          h += `<line x1="${X(p)}" y1="${Y(p.depth) + (p.root ? 5.5 : R)}" x2="${x}" y2="${y - R}" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>`;
        }
        if (chain.length) {
          const tip = chain[0];
          h += `<circle cx="${X(tip)}" cy="${Y(tip.depth)}" r="${R + 3}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
        }
        hiLayer.innerHTML = h;
      }
      this.el.querySelectorAll(".ir-vtok").forEach(c => c.classList.toggle("hi", c.dataset.k === key));
    }
    nodeHtml(n) {
      if (n.root) return `Root (empty string). Search starts from all 256 single bytes.`;
      const s = this.state(n);
      const next = (s.grid || []).filter(q => q[1] >= 50).map(q => esc(byteLabel(q[0])));
      return `<code>${esc(n.str)}</code> · ${s.token ? "<b>token</b>" : "prefix only"} <span class="k">(token prob. ${fmtP(s.p_token)})</span>`
        + `<br><span class="k">next kept bytes:</span> ${next.length ? `<code>${next.slice(0, 10).join(" ")}</code>${next.length > 10 ? ` +${next.length - 10}` : ""}` : "none (leaf)"}`;
    }
    showTouchInfo(n) {
      this.pinnedKey = n.key;
      this.setHighlight(n.root ? null : n.key);
      this.touchInfo.innerHTML = `<div>${this.nodeHtml(n)}</div><button type="button" class="ir-touch-close" aria-label="Close">×</button>`;
      this.touchInfo.hidden = false;
      this.touchInfo.querySelector(".ir-touch-close").addEventListener("click", () => this.clearTouchInfo());
    }
    clearTouchInfo() {
      this.pinnedKey = null;
      if (this.touchInfo) this.touchInfo.hidden = true;
      this.setHighlight(null);
    }
    tipNode(e, n) {
      this.pop.innerHTML = this.nodeHtml(n); this.pop.hidden = false;
      const er = this.el.getBoundingClientRect(), pw = this.pop.offsetWidth, ph = this.pop.offsetHeight;
      let left = e.clientX - er.left + 14, top = e.clientY - er.top + 16;
      if (left + pw > er.width) left = Math.max(0, e.clientX - er.left - pw - 14);
      if (top + ph > er.height) top = Math.max(0, e.clientY - er.top - ph - 12);
      this.pop.style.left = left + "px"; this.pop.style.top = top + "px";
    }
  }

  // ---------- 2. G_θ Uni-context-gram (Arc Lattice) ----------
  class UcgWidget {
    constructor(el, { index, pair }) {
      this.el = el; this.index = index; this.pair = pair;
      this.noInterp = el.dataset.noInterp === "1";
      this.noRefs = el.dataset.noRefs === "1";
      this.T = pair.texts[0]; this.raw = hexBytes(this.T.raw);
      this.li = 0; this.hover = null;
      const last = pair.lambdas.length - 1;
      const aLbl = index.tokenizers[pair.a].label, bLbl = index.tokenizers[pair.b].label;
      const apiText = this.noInterp
        ? `tokens = G_θ(${esc(JSON.stringify(this.T.text))}, vocab)`
        : `tokens = G_θ(${esc(JSON.stringify(this.T.text))}, vocab, e)`;
      const apiHtml = this.noRefs ? "" : `<span class="ir-api">${apiText}</span>`;
      const miniHtml = this.noRefs ? "" : miniMapHtml("tok");
      el.innerHTML = `<div class="ir-card">
  <div class="ir-head">
    <div class="ir-title"><span class="ir-dot-hd"></span><b><i>G</i><sub>θ</sub> Uni-context-gram</b>${apiHtml}</div>
    <div class="ir-head-r"><span class="ir-stat"></span>${miniHtml}</div>
  </div>
  ${this.noInterp ? "" : `<div class="ir-bar">${sliderHtml(aLbl, bLbl, last)}</div>`}
  <div class="ir-surface"><svg></svg></div>
  <div class="ir-score"></div>
  <div class="ir-out-row">
    <div class="ir-out-main"><span class="ir-out-lbl">Output:</span><span class="ir-toks ir-chosen"></span></div>
    <div class="ir-refs"></div>
  </div>
  <p class="ir-cap">Multi-byte vocabulary tokens in the text (single-byte fallbacks omitted). The <span style="color:var(--orange)">highlighted path</span> maximises the sum of token scores. Hover any arc to inspect its base and <span style="color:var(--violet)">preceding-context</span> score.</p>
</div>`;
      const $ = s => el.querySelector(s);
      const miniBtn = $(".ir-mini");
      if (miniBtn) miniBtn.addEventListener("click", () => { const p = document.querySelector(".ints-pipeline"); if (p) p.scrollIntoView({ behavior: "smooth", block: "center" }); });
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.introDone = reduced || !("IntersectionObserver" in window);
      this.introPlaying = false;
      this.lastW = 0;
      el.querySelectorAll(".ir-end").forEach(b => b.addEventListener("click", () => { this.finishIntro(); this.li = +b.dataset.li; this.hover = null; this.draw(); }));
      const lamEl = $(".ir-lam");
      if (lamEl) lamEl.addEventListener("input", e => { this.finishIntro(); this.li = +e.target.value; this.hover = null; this.draw(); });
      new ResizeObserver(() => {
        const w = el.clientWidth;
        if (!w || w === this.lastW) return;
        this.lastW = w;
        if (this.introPlaying) this.finishIntro();
        this.draw();
        if (!this.introDone) this.prepIntro();
      }).observe(el);
      this.lastW = el.clientWidth;
      this.draw();
      if (!this.introDone) {
        this.prepIntro();
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting)) return;
          io.disconnect();
          this.playIntro();
        }, { threshold: 0.35 });
        io.observe(el);
      }
    }
    prepIntro() {
      const svg = this.el.querySelector(".ir-surface svg");
      svg.querySelectorAll("path.ir-win").forEach(p => {
        const L = p.getTotalLength ? p.getTotalLength() : 120;
        p.dataset.len = String(L);
        p.style.strokeDasharray = `${L} ${L}`;
        p.style.strokeDashoffset = String(L);
      });
      svg.querySelectorAll("line.ir-cut").forEach(l => { l.style.opacity = "0"; });
      this.el.querySelectorAll(".ir-chosen .ir-tok").forEach(t => { t.style.opacity = "0"; });
    }
    playIntro() {
      if (this.introDone || this.introPlaying) return;
      this.introPlaying = true;
      const svg = this.el.querySelector(".ir-surface svg");
      const wins = [...svg.querySelectorAll("path.ir-win")];
      const cuts = [...svg.querySelectorAll("line.ir-cut")];
      const toks = [...this.el.querySelectorAll(".ir-chosen .ir-tok")];
      const n = Math.max(1, wins.length), dur = 1050, t0 = performance.now();
      const tick = now => {
        if (this.introDone) return;
        const p = Math.min(1, (now - t0) / dur);
        wins.forEach((w, i) => {
          const L = +w.dataset.len || 120;
          const start = (i / n) * 0.65, span = Math.max(0.28, 1 / n * 1.15);
          const u = Math.max(0, Math.min(1, (p - start) / span));
          const ease = 1 - (1 - u) ** 3;
          w.style.strokeDashoffset = (L * (1 - ease)).toFixed(2);
          if (cuts[i]) cuts[i].style.opacity = u > 0.7 ? ((u - 0.7) / 0.3).toFixed(2) : "0";
          if (toks[i]) toks[i].style.opacity = u > 0.35 ? Math.min(1, (u - 0.35) / 0.45).toFixed(2) : "0";
        });
        if (p < 1) this.introRaf = requestAnimationFrame(tick);
        else this.finishIntro();
      };
      this.introRaf = requestAnimationFrame(tick);
    }
    finishIntro() {
      if (this.introDone) return;
      this.introDone = true;
      this.introPlaying = false;
      cancelAnimationFrame(this.introRaf);
      const svg = this.el.querySelector(".ir-surface svg");
      svg.querySelectorAll("path.ir-win").forEach(p => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; });
      svg.querySelectorAll("line.ir-cut").forEach(l => { l.style.opacity = ""; });
      this.el.querySelectorAll(".ir-chosen .ir-tok").forEach(t => { t.style.opacity = ""; });
    }
    arcs() {
      const raw = this.raw, li = this.li, d = this.index.arch.ctx_dim, out = [], endAt = {};
      for (const n of this.T.nodes) {
        if (n.token[li] !== "1") continue;
        const b = hexBytes(n.hex), ro = n.readout[li];
        for (const p of occur(raw, b)) out.push({ j: p, k: p + b.length, b, str: show(b), ro });
      }
      // u*_j: longest vocabulary suffix of x_{<j} (matching the paper's Uni-context-gram definition)
      out.forEach(a => { if (!endAt[a.k] || endAt[a.k].k - endAt[a.k].j < a.k - a.j) endAt[a.k] = a; });
      out.forEach(a => {
        a.c = endAt[a.j] || null;
        a.dot = a.c ? a.ro.slice(1, 1 + d).reduce((s, v, i) => s + v * a.c.ro[1 + d + i], 0) : 0;
        a.psi = a.ro[0] + a.dot;
      });
      return out;
    }
    defaultArc(arcs, on) {
      const wins = arcs.filter(a => on.has(a.j + ":" + a.k));
      wins.sort((a, b) => Math.abs(b.dot) - Math.abs(a.dot));
      return wins[0] || arcs[0];
    }
    draw() {
      const $ = s => this.el.querySelector(s), last = this.pair.lambdas.length - 1;
      const path = this.T.int[this.li], on = new Set(path.map(q => q[0] + ":" + q[1]));
      const lam = $(".ir-lam");
      if (lam) { lam.value = String(this.li); lam.style.setProperty("--p", (100 * this.li / last) + "%"); }
      this.el.querySelectorAll(".ir-end").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.li === this.li)));
      $(".ir-head-r .ir-stat").innerHTML = `<b>${path.length}</b> token${path.length === 1 ? "" : "s"}`;

      const allArcs = this.arcs();
      const shown = allArcs.filter(a => (a.k - a.j) > 1 || on.has(a.j + ":" + a.k));
      this.shownArcs = shown;
      this.defaultHighlight = this.defaultArc(shown, on);

      const box = $(".ir-surface"), svg = box.querySelector("svg"), N = this.raw.length;
      const avail = box.clientWidth || 720;
      const minCw = avail < 640 ? 11.5 : 24;
      const pad = avail < 640 ? 8 : 16;
      const cw = Math.max(minCw, Math.min(48, (avail - pad) / N));
      const W = Math.max(avail, cw * N + pad);
      const maxLen = Math.max(1, ...shown.map(a => a.k - a.j));
      const hScale = avail < 640 ? Math.max(0.68, avail / 620) : 1;
      const hU = Math.min(26, 124 / Math.sqrt(maxLen)) * hScale;
      const base = 12 + hU * Math.sqrt(maxLen), H = base + 28, ox = (W - cw * N) / 2, X = i => ox + i * cw;
      const bfs = cw < 15 ? 10.5 : cw < 20 ? 12 : 14;
      svg.setAttribute("width", W); svg.setAttribute("height", H);

      const dd = a => {
        const x0 = X(a.j) + (cw < 16 ? 1 : 2), x1 = X(a.k) - (cw < 16 ? 1 : 2), hh = hU * Math.sqrt(a.k - a.j);
        return `M${x0},${base} C${x0},${base - hh * 1.33} ${x1},${base - hh * 1.33} ${x1},${base}`;
      };
      this.arcD = dd;
      let o = `<line x1="${X(0)}" x2="${X(N)}" y1="${base}" y2="${base}" stroke="var(--rule)"/>`;
      const winOrder = new Map(path.map((q, idx) => [q[0] + ":" + q[1], idx]));
      for (const a of shown.slice().sort((a, b) => {
        const sa = on.has(a.j + ":" + a.k) ? 1 : 0, sb = on.has(b.j + ":" + b.k) ? 1 : 0;
        if (sa !== sb) return sa - sb;
        if (sa) return (winOrder.get(a.j + ":" + a.k) ?? 0) - (winOrder.get(b.j + ":" + b.k) ?? 0);
        return 0;
      })) {
        const sel = on.has(a.j + ":" + a.k);
        o += `<path${sel ? ' class="ir-win"' : ""} d="${dd(a)}" fill="none" stroke="${sel ? "var(--orange)" : "var(--faint)"}" stroke-width="${sel ? 2.6 : 1.15}" stroke-linecap="round" pointer-events="none"/>`;
        o += `<path data-i="${shown.indexOf(a)}" d="${dd(a)}" fill="none" stroke="transparent" stroke-width="12" pointer-events="stroke" style="cursor:pointer"/>`;
      }
      for (const q of path) o += `<line class="ir-cut" x1="${X(q[1])}" x2="${X(q[1])}" y1="${base}" y2="${base + 22}" stroke="var(--orange)" stroke-width="1.3"/>`;
      for (let i = 0; i < N; i++) o += `<text x="${(X(i) + X(i + 1)) / 2}" y="${base + 17}" text-anchor="middle" font-size="${bfs}" font-family="${MONO}" fill="var(--ink)">${esc(byteLabel(this.raw[i]))}</text>`;
      svg.innerHTML = o + `<g class="hil" pointer-events="none"></g>`;

      svg.querySelectorAll("path[data-i]").forEach(p => {
        const a = shown[+p.dataset.i];
        p.addEventListener("pointerenter", e => { if (e.pointerType === "touch" || isTouch()) return; this.finishIntro(); this.hover = a; this.paintHi(); this.drawScore(); });
        p.addEventListener("pointerleave", e => { if (e.pointerType === "touch" || isTouch()) return; this.hover = null; this.paintHi(); this.drawScore(); });
        p.addEventListener("click", () => {
          if (!isTouch()) return;
          this.finishIntro();
          this.hover = this.hover === a ? null : a;
          this.paintHi(); this.drawScore();
        });
      });

      const chips = (segs, cls) => segs.map((q, i) => `<span class="ir-tok ${cls}${i % 2}" data-span="${q[0]}:${q[1]}">${visHtml(show(this.raw.subarray(q[0], q[1])))}</span>`).join("");
      $(".ir-chosen").innerHTML = chips(path, "o");
      const Toks = this.index.tokenizers;
      const refIds = this.noInterp ? [this.pair.a] : [this.pair.a, this.pair.b];
      $(".ir-refs").innerHTML = refIds.map(r => `<span>${esc(Toks[r].label)}: <span class="ir-toks">${chips(this.T.reference[r], "r")}</span></span>`).join("");

      this.paintHi();
      this.drawScore();
    }
    paintHi() {
      const g = this.el.querySelector(".ir-surface svg g.hil");
      const a = this.hover;
      if (g) {
        let h = "";
        if (a) {
          if (a.c) h += `<path d="${this.arcD(a.c)}" fill="none" stroke="var(--violet)" stroke-width="3.2" stroke-linecap="round"/>`;
          h += `<path d="${this.arcD(a)}" fill="none" stroke="var(--orange)" stroke-width="3.4" stroke-linecap="round"/>`;
        }
        g.innerHTML = h;
      }
      this.el.querySelectorAll(".ir-chosen .ir-tok").forEach(el => {
        el.classList.toggle("hi", !!(a && el.dataset.span === a.j + ":" + a.k));
      });
    }
    drawScore() {
      const box = this.el.querySelector(".ir-score"), a = this.hover || this.defaultHighlight;
      if (!a) { box.innerHTML = ""; return; }
      const c = a.c;
      const prefix = this.hover ? "" : `<span style="color:var(--muted);font-size:12px">Example (${isTouch() ? "tap" : "hover"} any arc):</span>`;
      const ctxPart = c
        ? `<span>+</span><span>context after <code style="outline:1.5px solid var(--violet)">${esc(c.str)}</code> <span class="ir-num v">${sgn(a.dot)}</span></span>`
        : `<span style="color:var(--muted)">(start of text, no prior context)</span>`;
      box.innerHTML = `<div class="ir-score-main">${prefix}<code>${esc(a.str)}</code><span>→</span><span>base <span class="ir-num o">${sgn(a.ro[0])}</span></span>${ctxPart}<span>=</span><span class="ir-num">${sgn(a.psi)}</span></div>`;
    }
  }

  function init() {
    if (!document.getElementById("ints-reconstruct-css")) {
      const st = document.createElement("style"); st.id = "ints-reconstruct-css"; st.textContent = CSS; document.head.append(st);
    }
    document.querySelectorAll(".ints-bfs:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      const base = el.dataset.src.endsWith("/") ? el.dataset.src : el.dataset.src + "/";
      loadBundle(base).then(bundle => new BfsWidget(el, bundle));
    });
    document.querySelectorAll(".ints-ucg:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      const base = el.dataset.src.endsWith("/") ? el.dataset.src : el.dataset.src + "/";
      loadBundle(base).then(bundle => new UcgWidget(el, bundle));
    });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
