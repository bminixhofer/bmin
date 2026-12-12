// Tokenizer transfer figure of the INTs post: <div class="ints-transfer l-page" data-src="/assets/json/ints/transfer.json"></div>.
// Paper Figure 3 (transfer_origtok.pdf) rendered as crisp light/dark-aware interactive SVGs:
// Left: Compression (tokens per byte, lower = better) vs. mean accuracy (%) across Greek, Korean, Turkish, and Hebrew.
// Right: Robustness when Qwen3's original tokenizer is swapped back in after training.
// Hovering a language highlights it across both panels simultaneously.
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--faint:#4a4a46;--rule:#33332f;--bg:#1c1c1d;--card:#232325;--pop:#262628;--green:#6fa856;--greenink:#11170e;--orig:#4c4c48;--origink:#e8e8e4;--manual:#8b8b84;--manualink:#1c1c1d";
  const CSS = `
.ints-transfer{--ink:#1f1f1d;--muted:#6b6b66;--faint:#cfcfca;--rule:#e4e4e0;--bg:#fff;--card:#f7f7f4;--pop:#fff;--green:#4E8C3B;--greenink:#fff;--orig:#d4d4ce;--origink:#2a2a26;--manual:#8c8c86;--manualink:#fff;color:var(--ink);font-size:14px;line-height:1.45;margin:1.5rem 0;position:relative}
html[data-theme=dark] .ints-transfer{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-transfer[data-auto-theme]{${DARK}}}
.ints-transfer *{box-sizing:border-box;min-width:0}
.ix-grid{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,0.94fr);gap:18px;align-items:stretch}
.ix-grid.stack{grid-template-columns:minmax(0,1fr)}
.ix-panel{background:var(--bg);border:1px solid var(--rule);border-radius:10px;padding:12px 14px 10px;display:flex;flex-direction:column}
.ix-h{font-size:13.5px;font-weight:700;margin:0 0 2px}
.ix-sub{font-size:12px;color:var(--muted);margin:0 0 6px}
.ix-panel svg{display:block;width:100%;height:auto;flex:1}
.ints-transfer svg text{font-family:inherit;fill:var(--ink)}
.ints-transfer svg .ax{font-size:11px;fill:var(--muted)}
.ints-transfer svg .lbl{font-size:12px;font-weight:600;fill:var(--ink)}
.ints-transfer svg .hint{font-size:10.5px;fill:var(--muted)}
.ints-transfer svg .leg{font-size:10.5px;fill:var(--ink)}
.ints-transfer svg .val{font-size:10.5px;font-weight:600;font-variant-numeric:tabular-nums}
.ints-transfer [data-lang]{cursor:pointer;transition:opacity .15s}
.ints-transfer.dim [data-lang]{opacity:.25}
.ints-transfer.dim [data-lang].hi{opacity:1}
.ix-cap{font-size:12px;color:var(--muted);margin:8px 0 0;line-height:1.45}
.ix-tip{position:absolute;z-index:6;max-width:280px;background:var(--pop);border:1px solid var(--rule);border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.45;box-shadow:0 6px 20px rgba(0,0,0,.14);pointer-events:none}
.ix-tip b{color:var(--ink)}
.ix-tip .k{color:var(--muted)}
`;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  class Widget {
    constructor(el, d) {
      this.el = el; this.d = d;
      el.innerHTML = `<div class="ix-grid">
  <div class="ix-panel">
    <div class="ix-h">Compression vs. accuracy per language</div>
    <div class="ix-sub">Tokens per byte on held-out text vs. mean accuracy (Belebele, Global-MMLU, INCLUDE)</div>
    <svg class="ix-left" viewBox="0 0 470 330" role="img" aria-label="Compression versus accuracy per language"></svg>
  </div>
  <div class="ix-panel">
    <div class="ix-h">Robustness to swapping to the original tokenizer</div>
    <div class="ix-sub">Mean accuracy after replacing the learned or manual tokenizer with Qwen3's original</div>
    <svg class="ix-right" viewBox="0 0 440 330" role="img" aria-label="Accuracy when swapping back to the original tokenizer"></svg>
  </div>
</div>
<p class="ix-cap">Error bars on the right show ±1 SE (approx. 1 point on the left). Hover any language to highlight it across both panels.</p>
<div class="ix-tip" hidden></div>`;
      this.tip = el.querySelector(".ix-tip");
      this.drawLeft();
      this.drawRight();
      this.bindHover();
      new ResizeObserver(() => el.querySelector(".ix-grid").classList.toggle("stack", el.clientWidth < 720)).observe(el);
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.revealed = reduced || !("IntersectionObserver" in window);
      if (!this.revealed) {
        this.prepReveal();
        const io = new IntersectionObserver(entries => {
          if (!entries.some(e => e.isIntersecting)) return;
          io.disconnect();
          this.animateReveal();
        }, { threshold: 0.35 });
        io.observe(el);
      }
    }
    prepReveal() {
      this.el.querySelectorAll(".ix-arr").forEach(l => {
        const x1 = +l.getAttribute("x1"), y1 = +l.getAttribute("y1"), x2 = +l.getAttribute("x2"), y2 = +l.getAttribute("y2");
        l.dataset.x2 = String(x2); l.dataset.y2 = String(y2);
        l.setAttribute("x2", String(x1)); l.setAttribute("y2", String(y1));
        l.style.opacity = "0";
      });
      this.el.querySelectorAll(".ix-end").forEach(c => { c.style.opacity = "0"; });
      this.el.querySelectorAll(".ix-bar").forEach(r => {
        r.dataset.y = r.getAttribute("y"); r.dataset.h = r.getAttribute("height");
        const base = +r.dataset.y + +r.dataset.h;
        r.setAttribute("y", String(base)); r.setAttribute("height", "0");
      });
      this.el.querySelectorAll(".ix-bar-meta").forEach(m => { m.style.opacity = "0"; });
    }
    animateReveal() {
      if (this.revealed) return;
      const arrs = [...this.el.querySelectorAll(".ix-arr")];
      const ends = [...this.el.querySelectorAll(".ix-end")];
      const bars = [...this.el.querySelectorAll(".ix-bar")];
      const metas = [...this.el.querySelectorAll(".ix-bar-meta")];
      const dur = 950, t0 = performance.now();
      const tick = now => {
        if (this.revealed) return;
        const p = Math.min(1, (now - t0) / dur);
        arrs.forEach((l, i) => {
          const gi = Math.floor(i / 2);
          const u = Math.max(0, Math.min(1, (p - gi * 0.08) / 0.62));
          const ease = 1 - (1 - u) ** 3;
          const x1 = +l.getAttribute("x1"), y1 = +l.getAttribute("y1");
          const x2 = +l.dataset.x2, y2 = +l.dataset.y2;
          l.setAttribute("x2", (x1 + (x2 - x1) * ease).toFixed(1));
          l.setAttribute("y2", (y1 + (y2 - y1) * ease).toFixed(1));
          l.style.opacity = u > 0.01 ? "1" : "0";
          if (ends[i]) ends[i].style.opacity = u > 0.72 ? Math.min(1, (u - 0.72) / 0.28).toFixed(2) : "0";
        });
        bars.forEach((r, i) => {
          const gi = Math.floor(i / 3);
          const u = Math.max(0, Math.min(1, (p - 0.12 - gi * 0.07) / 0.62));
          const ease = 1 - (1 - u) ** 3;
          const ty = +r.dataset.y, th = +r.dataset.h, base = ty + th;
          const ch = th * ease;
          r.setAttribute("y", (base - ch).toFixed(1));
          r.setAttribute("height", ch.toFixed(1));
        });
        const mp = Math.max(0, Math.min(1, (p - 0.65) / 0.35));
        metas.forEach(m => { m.style.opacity = mp.toFixed(2); });
        if (p < 1) this.revealRaf = requestAnimationFrame(tick);
        else this.finishReveal();
      };
      this.revealRaf = requestAnimationFrame(tick);
    }
    finishReveal() {
      if (this.revealed) return;
      this.revealed = true;
      cancelAnimationFrame(this.revealRaf);
      this.el.querySelectorAll(".ix-arr").forEach(l => {
        if (l.dataset.x2) { l.setAttribute("x2", l.dataset.x2); l.setAttribute("y2", l.dataset.y2); }
        l.style.opacity = "";
      });
      this.el.querySelectorAll(".ix-end").forEach(c => { c.style.opacity = ""; });
      this.el.querySelectorAll(".ix-bar").forEach(r => {
        if (r.dataset.y) { r.setAttribute("y", r.dataset.y); r.setAttribute("height", r.dataset.h); }
      });
      this.el.querySelectorAll(".ix-bar-meta").forEach(m => { m.style.opacity = ""; });
    }

    drawLeft() {
      const svg = this.el.querySelector(".ix-left"), L = this.d.languages;
      const ml = 46, mr = 18, mt = 14, mb = 40, W = 470, H = 330;
      const pw = W - ml - mr, ph = H - mt - mb;
      const xMin = 0.08, xMax = 0.535, yMin = 45.5, yMax = 56.6;
      const X = v => ml + (v - xMin) / (xMax - xMin) * pw;
      const Y = v => mt + (1 - (v - yMin) / (yMax - yMin)) * ph;

      let s = `<defs>
        <marker id="ix-ag" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto"><path d="M1 1.5L8.5 5L1 8.5z" fill="var(--green)"/></marker>
        <marker id="ix-am" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto"><path d="M1 1.5L8.5 5L1 8.5z" fill="var(--manual)"/></marker>
        <marker id="ix-ah" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1.5L8.5 5L1 8.5z" fill="var(--muted)"/></marker>
      </defs>`;

      // axes & horizontal grid
      for (const y of [46, 48, 50, 52, 54, 56]) {
        const py = Y(y);
        s += `<line x1="${ml}" y1="${py.toFixed(1)}" x2="${W - mr}" y2="${py.toFixed(1)}" stroke="var(--rule)" stroke-width="1"/>`;
        s += `<text class="ax" x="${ml - 7}" y="${(py + 3.5).toFixed(1)}" text-anchor="end">${y}</text>`;
      }
      for (const x of [0.1, 0.2, 0.3, 0.4, 0.5]) {
        const px = X(x);
        s += `<line x1="${px.toFixed(1)}" y1="${H - mb}" x2="${px.toFixed(1)}" y2="${H - mb + 4}" stroke="var(--faint)"/>`;
        s += `<text class="ax" x="${px.toFixed(1)}" y="${H - mb + 16}" text-anchor="middle">${x.toFixed(2).slice(1)}</text>`;
      }
      s += `<line x1="${ml}" y1="${mt}" x2="${ml}" y2="${H - mb}" stroke="var(--faint)"/>`;
      s += `<line x1="${ml}" y1="${H - mb}" x2="${W - mr}" y2="${H - mb}" stroke="var(--faint)"/>`;
      s += `<text class="ax" x="${(ml + pw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">Tokens per byte</text>`;
      s += `<text class="ax" transform="translate(13,${(mt + ph / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">Mean accuracy (%)</text>`;

      // directional cues matching paper Figure 3 (left = more compression, up = higher accuracy)
      s += `<line x1="${X(0.37).toFixed(1)}" y1="${Y(45.88).toFixed(1)}" x2="${X(0.24).toFixed(1)}" y2="${Y(45.88).toFixed(1)}" stroke="var(--muted)" stroke-width="1.2" marker-end="url(#ix-ah)"/>`;
      s += `<text class="hint" x="${X(0.305).toFixed(1)}" y="${(Y(45.88) - 5).toFixed(1)}" text-anchor="middle">more compression</text>`;
      s += `<line x1="${X(0.092).toFixed(1)}" y1="${Y(49.3).toFixed(1)}" x2="${X(0.092).toFixed(1)}" y2="${Y(52.5).toFixed(1)}" stroke="var(--muted)" stroke-width="1.2" marker-end="url(#ix-ah)"/>`;
      s += `<text class="hint" transform="translate(${(X(0.092) + 12).toFixed(1)},${Y(50.9).toFixed(1)}) rotate(-90)" text-anchor="middle">higher accuracy</text>`;

      // top-left in-panel legend matching paper Figure 3 (tucked clear of Korean)
      const lx0 = ml + 7, ly0 = mt + 8;
      s += `<path d="M${lx0 + 4.5} ${ly0 - 3}l6 6M${lx0 + 10.5} ${ly0 - 3}l-6 6" stroke="var(--ink)" stroke-width="1.7" stroke-linecap="round"/>`;
      s += `<text class="leg" x="${lx0 + 21}" y="${ly0 + 3.5}">Original model</text>`;
      s += `<line x1="${lx0}" y1="${ly0 + 15}" x2="${lx0 + 16}" y2="${ly0 + 15}" stroke="var(--manual)" stroke-width="1.5" stroke-dasharray="3 2.5"/>`;
      s += `<circle cx="${lx0 + 8}" cy="${ly0 + 15}" r="3.2" fill="var(--bg)" stroke="var(--manual)" stroke-width="1.6"/>`;
      s += `<text class="leg" x="${lx0 + 21}" y="${ly0 + 18.5}">Manual transfer (BPE 128k)</text>`;
      s += `<line x1="${lx0}" y1="${ly0 + 30}" x2="${lx0 + 16}" y2="${ly0 + 30}" stroke="var(--green)" stroke-width="2.1"/>`;
      s += `<circle cx="${lx0 + 8}" cy="${ly0 + 30}" r="3.6" fill="var(--green)"/>`;
      s += `<text class="leg" x="${lx0 + 21}" y="${ly0 + 33.5}">Learned tokenizer</text>`;

      const shorten = (x0, y0, x1, y1, d0, d1) => {
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
        return [x0 + dx * d0 / len, y0 + dy * d0 / len, x1 - dx * d1 / len, y1 - dy * d1 / len];
      };
      const lblOff = { Korean: [9, 4, "start"], Hebrew: [0, -10, "middle"], Turkish: [9, 4, "start"], Greek: [9, 4, "start"] };

      for (const r of L) {
        const ox = X(r.orig.tpb), oy = Y(r.orig.acc);
        const mx = X(r.manual.tpb), my = Y(r.manual.acc);
        const lx = X(r.learned.tpb), ly = Y(r.learned.acc);
        const [m0, m1, m2, m3] = shorten(ox, oy, mx, my, 5.5, 7.5);
        const [l0, l1, l2, l3] = shorten(ox, oy, lx, ly, 5.5, 7.5);
        const [dx, dy, anc] = lblOff[r.lang] || [9, 4, "start"];
        s += `<g data-lang="${r.lang}">`;
        s += `<line class="ix-arr" x1="${m0.toFixed(1)}" y1="${m1.toFixed(1)}" x2="${m2.toFixed(1)}" y2="${m3.toFixed(1)}" stroke="var(--manual)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ix-am)"/>`;
        s += `<line class="ix-arr" x1="${l0.toFixed(1)}" y1="${l1.toFixed(1)}" x2="${l2.toFixed(1)}" y2="${l3.toFixed(1)}" stroke="var(--green)" stroke-width="2.3" marker-end="url(#ix-ag)"/>`;
        s += `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="transparent" stroke-width="16"/>`;
        s += `<circle class="ix-end" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.1" fill="var(--bg)" stroke="var(--manual)" stroke-width="1.8"/>`;
        s += `<circle class="ix-end" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.6" fill="var(--green)" stroke="var(--bg)" stroke-width="1.3"/>`;
        s += `<path d="M${(ox - 4).toFixed(1)} ${(oy - 4).toFixed(1)}l8 8M${(ox + 4).toFixed(1)} ${(oy - 4).toFixed(1)}l-8 8" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>`;
        s += `<text class="lbl" x="${(ox + dx).toFixed(1)}" y="${(oy + dy).toFixed(1)}" text-anchor="${anc}">${esc(r.lang)}</text>`;
        s += `</g>`;
      }
      svg.innerHTML = s;
    }

    drawRight() {
      const svg = this.el.querySelector(".ix-right"), L = this.d.languages;
      const ml = 48, mr = 14, mt = 14, mb = 40, W = 440, H = 330;
      const pw = W - ml - mr, ph = H - mt - mb;
      const yMin = this.d.chance, yMax = 62.5;
      const Y = v => mt + (1 - (v - yMin) / (yMax - yMin)) * ph;

      let s = "";
      for (const y of [30, 40, 50, 60]) {
        const py = Y(y);
        s += `<line x1="${ml}" y1="${py.toFixed(1)}" x2="${W - mr}" y2="${py.toFixed(1)}" stroke="var(--rule)" stroke-width="1"/>`;
        s += `<text class="ax" x="${ml - 7}" y="${(py + 3.5).toFixed(1)}" text-anchor="end">${y}</text>`;
      }
      s += `<text class="ax" x="${ml - 7}" y="${H - mb + 3.5}" text-anchor="end">chance</text>`;
      s += `<line x1="${ml}" y1="${mt}" x2="${ml}" y2="${H - mb}" stroke="var(--faint)"/>`;
      s += `<line x1="${ml}" y1="${H - mb}" x2="${W - mr}" y2="${H - mb}" stroke="var(--faint)"/>`;
      s += `<text class="ax" transform="translate(13,${(mt + ph / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">Mean accuracy (%)</text>`;

      // top inline legend matching paper Figure 3
      const legItems = [["Original model", "var(--orig)"], ["Manual transfer", "var(--manual)"], ["Learned tokenizer", "var(--green)"]];
      let lx = ml + 12;
      for (const [label, col] of legItems) {
        s += `<rect x="${lx}" y="${mt + 2}" width="9.5" height="9.5" rx="1.5" fill="${col}"/>`;
        s += `<text class="leg" x="${lx + 14}" y="${mt + 10.5}">${label}</text>`;
        lx += label.length * 6.0 + 25;
      }

      const gw = pw / L.length, bw = Math.min(25, (gw - 20) / 3), gap = 2.5;
      L.forEach((r, gi) => {
        const cx = ml + (gi + 0.5) * gw;
        const bars = [
          { key: "orig", acc: r.orig.swap_acc, se: r.orig.swap_se, fill: "var(--orig)", tfill: "var(--origink)", bold: false },
          { key: "manual", acc: r.manual.swap_acc, se: r.manual.swap_se, fill: "var(--manual)", tfill: "var(--manualink)", bold: false },
          { key: "learned", acc: r.learned.swap_acc, se: r.learned.swap_se, fill: "var(--green)", tfill: "var(--greenink)", bold: true },
        ];
        s += `<g data-lang="${r.lang}">`;
        s += `<rect x="${(cx - gw / 2 + 4).toFixed(1)}" y="${mt}" width="${(gw - 8).toFixed(1)}" height="${ph}" fill="transparent"/>`;
        bars.forEach((b, bi) => {
          const x = cx + (bi - 1.5) * bw + (bi - 1) * gap;
          const y = Y(b.acc), bh = Math.max(2, H - mb - y);
          const yLo = Y(Math.max(yMin, b.acc - b.se)), yHi = Y(Math.min(yMax, b.acc + b.se));
          s += `<rect class="ix-bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${b.fill}"/>`;
          s += `<line class="ix-bar-meta" x1="${(x + bw / 2).toFixed(1)}" y1="${yLo.toFixed(1)}" x2="${(x + bw / 2).toFixed(1)}" y2="${yHi.toFixed(1)}" stroke="var(--ink)" stroke-width="1.3"/>`;
          // rotated value label inside bar (matching paper Figure 3)
          const ty = Math.min(H - mb - 18, yLo + 18);
          s += `<text class="val ix-bar-meta" transform="translate(${(x + bw / 2 + 3.5).toFixed(1)},${ty.toFixed(1)}) rotate(-90)" text-anchor="middle" style="fill:${b.tfill};font-weight:${b.bold ? 700 : 500}">${b.acc.toFixed(1)}</text>`;
        });
        s += `<text class="lbl" x="${cx.toFixed(1)}" y="${H - mb + 18}" text-anchor="middle">${esc(r.lang)}</text>`;
        s += `</g>`;
      });
      svg.innerHTML = s;
    }

    bindHover() {
      const byLang = Object.fromEntries(this.d.languages.map(r => [r.lang, r]));
      const setHi = lang => {
        this.el.classList.toggle("dim", !!lang);
        this.el.querySelectorAll("[data-lang]").forEach(g => g.classList.toggle("hi", g.dataset.lang === lang));
      };
      this.el.querySelectorAll("[data-lang]").forEach(g => {
        const lang = g.dataset.lang, r = byLang[lang];
        g.addEventListener("pointerenter", () => { this.finishReveal(); setHi(lang); });
        g.addEventListener("pointermove", e => {
          const cut = Math.round((1 - r.learned.tpb / r.orig.tpb) * 100);
          this.tip.innerHTML = `<b>${esc(lang)}</b> <span class="k">(−${cut}% tokens, ${r.orig.tpb.toFixed(2)} → ${r.learned.tpb.toFixed(2)} tok/B)</span><br>`
            + `<span class="k">Own tokenizer:</span> INT <b>${r.learned.acc.toFixed(1)}%</b> (${r.learned.tpb.toFixed(2)}) · Manual ${r.manual.acc.toFixed(1)}% (${r.manual.tpb.toFixed(2)})<br>`
            + `<span class="k">Swapped to Qwen3:</span> INT <b>${r.learned.swap_acc.toFixed(1)}%</b> · Manual ${r.manual.swap_acc.toFixed(1)}% <span class="k">(orig ${r.orig.acc.toFixed(1)}%)</span>`;
          this.tip.hidden = false;
          const er = this.el.getBoundingClientRect();
          let left = e.clientX - er.left + 14, top = e.clientY - er.top + 16;
          if (left + this.tip.offsetWidth > er.width) left = Math.max(4, e.clientX - er.left - this.tip.offsetWidth - 14);
          if (top + this.tip.offsetHeight > er.height) top = Math.max(4, e.clientY - er.top - this.tip.offsetHeight - 12);
          this.tip.style.left = left + "px"; this.tip.style.top = top + "px";
        });
        g.addEventListener("pointerleave", () => { setHi(null); this.tip.hidden = true; });
      });
    }
  }

  function boot() {
    if (!document.getElementById("ints-transfer-css")) { const s = document.createElement("style"); s.id = "ints-transfer-css"; s.textContent = CSS; document.head.appendChild(s); }
    document.querySelectorAll(".ints-transfer:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      fetch(el.dataset.src).then(r => r.json()).then(d => new Widget(el, d));
    });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
