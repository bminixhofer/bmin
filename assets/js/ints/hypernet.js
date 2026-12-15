// High-level EPHN contrast widget of the INTs post: <div class="ints-hypernet l-page"></div>.
// Contrasts a standard fixed embedding table (ID -> row lookup, which fails on newly invented tokens)
// against an Embedding Prediction Hypernetwork f_φ (original pieces -> predicted embedding, which works
// for any unseen token and materialises back into a static table after training).
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--faint:#4a4a46;--rule:#33332f;--bg:#1c1c1d;--card:#232325;--purple:#b493d6;--purplebg:#2d2638;--cell0:#3a3146;--cell1:#9c7cc0;--red:#d98a80;--redbg:#3a2522;--green:#8cc06f;--greenbg:#212b1c";
  const CSS = `
.ints-hypernet{--ink:#1f1f1d;--muted:#6b6b66;--faint:#cfcfca;--rule:#e4e4e0;--bg:#fff;--card:#f7f7f4;--purple:#9673a6;--purplebg:#eee6f6;--cell0:#ece2f3;--cell1:#9e78bd;--red:#b5494a;--redbg:#f8e7e6;--green:#4E8C3B;--greenbg:#e6f1e3;color:var(--ink);font-size:14px;line-height:1.45;margin:1.35rem 0 1.55rem;position:relative}
html[data-theme=dark] .ints-hypernet{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-hypernet[data-auto-theme]{${DARK}}}
.ints-hypernet *{box-sizing:border-box;min-width:0}
.ih-box{border:1.5px solid var(--purple);border-radius:10px;background:var(--bg);padding:14px 16px}
.ih-head{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;margin-bottom:11px;padding-bottom:10px;border-bottom:1px solid var(--rule)}
.ih-title{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap}
.ih-dot-hd{width:9px;height:9px;border-radius:50%;background:var(--purple);flex:none}
.ih-title b{font-size:15px}
.ih-title sub{font-size:10px;font-style:normal}
.ih-api{font-family:"Noto Sans Mono",ui-monospace,monospace;font-size:12px;color:var(--muted);background:var(--card);border:1px solid var(--rule);border-radius:5px;padding:1px 6px}
.ih-mini{display:inline-flex;align-items:center;padding:3px 6px;border:1px solid var(--rule);border-radius:7px;background:var(--card);cursor:pointer;flex:none;transition:border-color .15s}
.ih-mini:hover{border-color:var(--purple)}
.ih-mini svg{display:block;width:118px;height:34px}

.ih-bar{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;margin-bottom:12px}
.ih-bar-lbl{font-size:12.5px;color:var(--muted);white-space:nowrap}
.ih-pills{display:flex;flex-wrap:wrap;gap:6px}
.ih-pill{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:12.5px;padding:4px 10px;border-radius:999px;border:1px solid var(--rule);background:var(--bg);color:var(--muted);cursor:pointer;outline:none;transition:border-color .12s,background .12s,color .12s}
.ih-pill:hover{border-color:var(--faint);color:var(--ink)}
.ih-pill:focus-visible{outline:2px solid var(--purple);outline-offset:2px}
.ih-pill[aria-pressed=true]{background:var(--purplebg);color:var(--ink);border-color:var(--purple);font-weight:600}
.ih-pill .m{font-family:"Noto Sans Mono",ui-monospace,monospace;color:var(--ink);font-weight:600}
.ih-pill .tag{font-size:10.5px;padding:0.5px 6px;border-radius:999px;background:color-mix(in srgb,var(--purple) 18%,var(--bg));color:var(--purple);font-weight:600}
.ih-pill .tag.orig{background:var(--card);color:var(--muted);border:1px solid var(--rule);font-weight:500}
.ih-pill[aria-pressed=true] .tag{background:var(--purple);color:var(--bg)}
.ih-pill[aria-pressed=true] .tag.orig{background:var(--bg);color:var(--ink);border-color:color-mix(in srgb,var(--purple) 45%,var(--rule))}
.ih-sp{opacity:.48}

.ih-grid{display:grid;grid-template-columns:minmax(0,424fr) minmax(0,480fr);gap:18px;align-items:stretch}
.ih-grid.stack{grid-template-columns:minmax(0,1fr)}
.ih-col{display:flex;flex-direction:column;gap:8px}
.ih-col.ephn{border-left:1px solid var(--rule);padding-left:18px}
.ih-grid.stack .ih-col.ephn{border-left:0;padding-left:0;border-top:1px solid var(--rule);padding-top:14px}
.ih-col-hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ih-col-hd b{font-size:13.5px}
.ih-col-hd span{font-size:11.5px;color:var(--muted)}
.ih-viz{flex:1;display:flex;align-items:center}
.ih-viz svg{display:block;width:100%;height:auto}
.ints-hypernet.ih-swap .ih-viz,.ints-hypernet.ih-swap .ih-status{animation:ih-fade .22s ease both}
@keyframes ih-fade{from{opacity:.45}to{opacity:1}}
.ints-hypernet svg text{font-family:inherit;fill:var(--ink)}
.ints-hypernet svg .m{font-family:"Noto Sans Mono",ui-monospace,monospace}

.ih-status{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:5px 9px;border-radius:7px;line-height:1.35}
.ih-status.miss{background:var(--redbg);color:var(--red);font-weight:600}
.ih-status.ok{background:var(--greenbg);color:var(--green);font-weight:600}
.ih-status.pu{background:var(--purplebg);color:var(--ink)}
.ih-status.pu b{color:var(--purple)}
.ih-cap{font-size:12px;color:var(--muted);margin:10px 0 0;padding-top:9px;border-top:1px solid var(--rule);line-height:1.45}
`;

  const EXAMPLES = [
    {
      surface: " vocabularies",
      pieces: [" vocab", "ular", "ies"],
      inOrig: false,
      tableRows: ["␣the", "␣vocab", "ular", "ies", "ing"],
      seed: 19,
    },
    {
      surface: " the",
      pieces: [" the"],
      inOrig: true,
      id: 279,
      tableRows: ["a", "␣the", "␣vocab", "ular", "ies"],
      hitRow: 1,
      seed: 7,
    },
    {
      surface: " hypernetwork",
      pieces: [" hyper", "network"],
      inOrig: false,
      tableRows: ["␣the", "␣hyper", "network", "␣token", "izers"],
      seed: 73,
    },
    {
      surface: " serendipity",
      pieces: [" ser", "end", "ip", "ity"],
      inOrig: false,
      tableRows: ["␣the", "␣ser", "end", "ip", "ity"],
      seed: 41,
    },
  ];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vis = s => s.replace(/ /g, "␣");
  const visHtml = s => esc(vis(s)).replace(/␣/g, '<span class="ih-sp">␣</span>');
  const pieceSeed = s => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return (h % 99991) + 1;
  };
  const cells = (seed, n) => { let s = seed; return Array.from({ length: n }, () => (s = s * 16807 % 2147483647) / 2147483647); };
  const cellFill = v => `color-mix(in srgb,var(--cell1) ${Math.round(v * 100)}%,var(--cell0))`;

  function vecCells(x, y, n, w, h, gap, seed) {
    return cells(seed, n).map((v, i) =>
      `<rect x="${x + i * (w + gap)}" y="${y}" width="${w}" height="${h}" rx="2" fill="${cellFill(v)}"/>`
    ).join("");
  }

  function arrow(x0, y0, x1, y1, col) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const ex = x1 - 5.5 * Math.cos(ang), ey = y1 - 5.5 * Math.sin(ang);
    const p = [
      [x1, y1],
      [x1 - 8 * Math.cos(ang - 0.45), y1 - 8 * Math.sin(ang - 0.45)],
      [x1 - 8 * Math.cos(ang + 0.45), y1 - 8 * Math.sin(ang + 0.45)],
    ].map(q => q.map(v => v.toFixed(1)).join(",")).join(" ");
    return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="1.7"/>`
      + `<polygon points="${p}" fill="${col}"/>`;
  }

  class Widget {
    constructor(el) {
      this.el = el;
      this.idx = 0;
      this.swapTimer = 0;
      const noRefs = el.dataset.noRefs === "1";
      const miniHtml = noRefs ? "" : `<button type="button" class="ih-mini" title="Position in the INT LLM pipeline — click to view overview" aria-label="Jump to pipeline overview">
    <svg viewBox="0 0 132 38" aria-hidden="true">
      <rect x="1.5" y="1" width="63.5" height="31.5" rx="3" fill="none" stroke="var(--rule)" stroke-width="0.9"/>
      <rect x="67" y="1" width="42" height="31.5" rx="3" fill="none" stroke="var(--rule)" stroke-width="0.9"/>
      <path d="M21 9.5H25M42 9.5H51V19M12.5 4V2H57V19M21 24.5H46M63 24.5H69M86 24.5H90M107 24.5H112M120.5 30V35.5H23V12H21" fill="none" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="4" y="4" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="25" y="4" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="4" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="46" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="69" y="19" width="17" height="11" rx="2" fill="var(--purple)" stroke="var(--purple)" stroke-width="1.4"/>
      <rect x="90" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
      <rect x="112" y="19" width="17" height="11" rx="2" fill="var(--bg)" stroke="var(--faint)" stroke-width="0.9"/>
    </svg>
  </button>`;
      el.innerHTML = `<div class="ih-box">
<div class="ih-head">
  <div class="ih-title"><span class="ih-dot-hd"></span><b><i>f</i><sub>φ</sub> embedding prediction hypernetwork</b>${noRefs ? "" : '<span class="ih-api">emb = f_φ(vocab, e)</span>'}</div>
  ${miniHtml}
</div>
<div class="ih-bar">
  <span class="ih-bar-lbl">Try a token:</span>
  <div class="ih-pills" role="group" aria-label="Example tokens">${EXAMPLES.map((ex, i) =>
    `<button type="button" class="ih-pill" data-i="${i}" aria-pressed="${i === 0}"><span class="m">${visHtml(ex.surface)}</span><span class="tag${ex.inOrig ? " orig" : ""}">${ex.inOrig ? "in vocab" : "new"}</span></button>`
  ).join("")}</div>
</div>
<div class="ih-grid">
  <div class="ih-col std">
    <div class="ih-col-hd"><b>Standard embedding table</b><span>fixed lookup: id → row</span></div>
    <div class="ih-viz ih-std-viz"></div>
    <div class="ih-std-status"></div>
  </div>
  <div class="ih-col ephn">
    <div class="ih-col-hd"><b>Embedding prediction hypernetwork</b><span>learned function: original pieces → vector</span></div>
    <div class="ih-viz ih-ephn-viz"></div>
    <div class="ih-ephn-status"></div>
  </div>
</div>
<p class="ih-cap">A fixed embedding table maps token IDs to rows, so tokens outside the original vocabulary have no entry, even when their pieces are in the table. An EPHN predicts an embedding from those original pieces instead, and runs once after training to materialise a standard table.</p>
</div>`;

      const $ = s => el.querySelector(s);
      const miniBtn = $(".ih-mini");
      if (miniBtn) miniBtn.addEventListener("click", () => {
        const p = document.querySelector(".ints-pipeline");
        if (p) p.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      el.querySelectorAll(".ih-pill").forEach(b => b.addEventListener("click", () => {
        const next = +b.dataset.i;
        if (next === this.idx) return;
        this.idx = next;
        this.render(true);
      }));
      new ResizeObserver(() => $(".ih-grid").classList.toggle("stack", el.clientWidth < 740)).observe(el);
      this.render(false);
    }

    render(animate) {
      const ex = EXAMPLES[this.idx];
      this.el.querySelectorAll(".ih-pill").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.i === this.idx)));
      this.drawStd(ex);
      this.drawEphn(ex);
      if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        clearTimeout(this.swapTimer);
        this.el.classList.remove("ih-swap");
        void this.el.offsetWidth;
        this.el.classList.add("ih-swap");
        this.swapTimer = setTimeout(() => this.el.classList.remove("ih-swap"), 250);
      }
    }

    drawStd(ex) {
      const W = 424, H = 186, cy = 94;
      const tokStr = vis(ex.surface), tokW = Math.max(58, Math.min(112, tokStr.length * 6.8 + 16));
      const tx = 4, tabX = 166, tabY = 12, rowH = 25, tabW = 156, tabH = 162;
      const pieceSet = new Set(ex.pieces.map(vis));
      let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Standard embedding table lookup">`;

      // Input token chip
      const chipStroke = ex.inOrig ? "var(--muted)" : "var(--purple)";
      const chipFill = ex.inOrig ? "var(--card)" : "var(--purplebg)";
      s += `<rect x="${tx}" y="${cy - 14}" width="${tokW}" height="28" rx="6" fill="${chipFill}" stroke="${chipStroke}" stroke-width="1.6"/>`;
      s += `<text class="m" x="${tx + tokW / 2}" y="${cy + 4}" text-anchor="middle" font-size="${tokStr.length > 12 ? 10.5 : 11.5}" font-weight="600">${esc(tokStr)}</text>`;

      // Fixed embedding table box
      s += `<rect x="${tabX}" y="${tabY}" width="${tabW}" height="${tabH}" rx="8" fill="var(--card)" stroke="var(--rule)" stroke-width="1.3"/>`;
      s += `<text x="${tabX + tabW / 2}" y="${tabY + 15}" text-anchor="middle" font-size="10.5" fill="var(--muted)" font-weight="600">frozen vocab (|V| × d)</text>`;

      ex.tableRows.forEach((rowTok, ri) => {
        const ry = tabY + 23 + ri * rowH;
        const hit = ex.inOrig && ex.hitRow === ri;
        const isPiece = !ex.inOrig && pieceSet.has(rowTok);
        if (hit) {
          s += `<rect x="${tabX + 4}" y="${ry - 1}" width="${tabW - 8}" height="${rowH - 2}" rx="4" fill="var(--greenbg)" stroke="var(--green)" stroke-width="1.4"/>`;
        } else if (isPiece) {
          s += `<rect x="${tabX + 4}" y="${ry - 1}" width="${tabW - 8}" height="${rowH - 2}" rx="4" fill="var(--bg)" stroke="var(--rule)" stroke-width="1" stroke-dasharray="3 2"/>`;
        }
        s += `<text class="m" x="${tabX + 10}" y="${ry + 14.5}" font-size="10.5" fill="${hit ? "var(--ink)" : "var(--muted)"}" font-weight="${hit ? 700 : 400}">${esc(rowTok)}</text>`;
        s += vecCells(tabX + 62, ry + 5, 5, 14, 12, 3, pieceSeed(rowTok));
      });
      s += `<text x="${tabX + tabW / 2}" y="${tabY + tabH - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">⋮</text>`;

      const ox = tabX + tabW + 30;
      if (ex.inOrig) {
        const hitY = tabY + 23 + ex.hitRow * rowH + 11;
        s += arrow(tx + tokW + 4, cy, tabX - 3, hitY, "var(--green)");
        s += `<text class="m" x="${((tx + tokW + tabX) / 2).toFixed(1)}" y="${(Math.min(cy, hitY) - 6).toFixed(1)}" text-anchor="middle" font-size="10" fill="var(--muted)">id=${ex.id}</text>`;
        s += arrow(tabX + tabW + 3, hitY, ox - 4, hitY, "var(--green)");
        s += `<rect x="${ox}" y="${hitY - 13}" width="66" height="26" rx="6" fill="var(--bg)" stroke="var(--green)" stroke-width="1.6"/>`;
        s += vecCells(ox + 5, hitY - 7.5, 4, 12, 15, 2.5, pieceSeed(tokStr));
        s += `<text x="${ox + 33}" y="${hitY + 26}" text-anchor="middle" font-size="10.5" fill="var(--muted)">row ${ex.id}</text>`;
      } else {
        const mx = tabX - 22;
        s += `<line x1="${tx + tokW + 4}" y1="${cy}" x2="${mx - 10}" y2="${cy}" stroke="var(--red)" stroke-width="1.7" stroke-dasharray="4 3"/>`;
        s += `<circle cx="${mx}" cy="${cy}" r="9" fill="var(--redbg)" stroke="var(--red)" stroke-width="1.6"/>`;
        s += `<path d="M${mx - 3.5} ${cy - 3.5}l7 7M${mx + 3.5} ${cy - 3.5}l-7 7" stroke="var(--red)" stroke-width="1.8" stroke-linecap="round"/>`;
        s += `<rect x="${ox}" y="${cy - 13}" width="66" height="26" rx="6" fill="var(--redbg)" stroke="var(--red)" stroke-width="1.3" stroke-dasharray="4 3"/>`;
        s += `<text x="${ox + 33}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--red)">no row</text>`;
      }

      s += `</svg>`;
      this.el.querySelector(".ih-std-viz").innerHTML = s;
      const st = this.el.querySelector(".ih-std-status");
      if (ex.inOrig) {
        st.className = "ih-std-status ih-status ok";
        st.textContent = `✓ In table (id ${ex.id}): direct row lookup.`;
      } else {
        st.className = "ih-std-status ih-status miss";
        st.textContent = `✗ "${tokStr}" is not in the table; only its pieces are.`;
      }
    }

    drawEphn(ex) {
      const W = 480, H = 186, cy = 94;
      const tokStr = vis(ex.surface), tokW = Math.max(58, Math.min(112, tokStr.length * 6.8 + 16));
      const tx = 4, pcs = ex.pieces;
      const px = 142, pW = 104;
      const fx = 276, fW = 102, fH = 70;
      const ox = 408;
      let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Embedding prediction hypernetwork">`;

      // Input token chip
      const chipStroke = ex.inOrig ? "var(--muted)" : "var(--purple)";
      const chipFill = ex.inOrig ? "var(--card)" : "var(--purplebg)";
      s += `<rect x="${tx}" y="${cy - 14}" width="${tokW}" height="28" rx="6" fill="${chipFill}" stroke="${chipStroke}" stroke-width="1.6"/>`;
      s += `<text class="m" x="${tx + tokW / 2}" y="${cy + 4}" text-anchor="middle" font-size="${tokStr.length > 12 ? 10.5 : 11.5}" font-weight="600">${esc(tokStr)}</text>`;

      // Original pieces column (matching vector colors from the left frozen table)
      const step = pcs.length <= 3 ? 32 : 26;
      const totalH = (pcs.length - 1) * step;
      const startY = cy - totalH / 2;
      s += `<text x="${px + pW / 2}" y="${Math.max(13, startY - 19)}" text-anchor="middle" font-size="10.5" fill="var(--muted)" font-weight="600">original pieces</text>`;

      pcs.forEach((p, i) => {
        const py = startY + i * step;
        const pStr = vis(p);
        s += `<path d="M${tx + tokW + 3} ${cy} C${tx + tokW + 16} ${cy} ${px - 16} ${py} ${px - 3} ${py}" fill="none" stroke="var(--faint)" stroke-width="1.4"/>`;
        s += `<rect x="${px}" y="${py - 10.5}" width="${pW}" height="21" rx="5" fill="var(--card)" stroke="var(--rule)" stroke-width="1.2"/>`;
        s += `<text class="m" x="${px + 8}" y="${py + 3.5}" font-size="10.5" fill="var(--ink)">${esc(pStr)}</text>`;
        s += vecCells(px + 58, py - 5.5, 3, 11, 11, 2.5, pieceSeed(pStr));
        s += `<path d="M${px + pW + 2} ${py} C${px + pW + 16} ${py} ${fx - 16} ${cy} ${fx - 4} ${cy}" fill="none" stroke="var(--purple)" stroke-width="1.5" opacity=".8"/>`;
      });

      // f_φ hypernetwork box
      s += `<rect x="${fx}" y="${cy - fH / 2}" width="${fW}" height="${fH}" rx="9" fill="var(--purplebg)" stroke="var(--purple)" stroke-width="1.8"/>`;
      s += `<text x="${fx + fW / 2}" y="${cy - 8}" text-anchor="middle" font-size="14" font-weight="700"><tspan font-style="italic">f</tspan><tspan dy="3" font-size="10">φ</tspan><tspan dy="-3"> (EPHN)</tspan></text>`;
      s += `<text x="${fx + fW / 2}" y="${cy + 10}" text-anchor="middle" font-size="10" fill="var(--muted)">mean anchor +</text>`;
      s += `<text x="${fx + fW / 2}" y="${cy + 22}" text-anchor="middle" font-size="10" fill="var(--muted)">learned delta</text>`;

      // Output predicted vector (identical geometry to left output box)
      s += arrow(fx + fW + 3, cy, ox - 4, cy, "var(--purple)");
      s += `<rect x="${ox}" y="${cy - 13}" width="66" height="26" rx="6" fill="var(--bg)" stroke="var(--purple)" stroke-width="1.7"/>`;
      s += vecCells(ox + 5, cy - 7.5, 4, 12, 15, 2.5, ex.inOrig ? pieceSeed(tokStr) : ex.seed + 99);
      s += `<text x="${ox + 33}" y="${cy + 26}" text-anchor="middle" font-size="10.5" fill="var(--muted)">predicted emb</text>`;

      s += `</svg>`;
      this.el.querySelector(".ih-ephn-viz").innerHTML = s;
      const st = this.el.querySelector(".ih-ephn-status");
      st.className = "ih-ephn-status ih-status pu";
      st.innerHTML = ex.inOrig
        ? `✓ Starts from the original row (zero correction at step 0).`
        : `✓ Predicts a vector from ${pcs.length} original piece embeddings.`;
    }
  }

  function boot() {
    if (!document.getElementById("ints-hypernet-css")) {
      const s = document.createElement("style"); s.id = "ints-hypernet-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    document.querySelectorAll(".ints-hypernet:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      new Widget(el);
    });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
