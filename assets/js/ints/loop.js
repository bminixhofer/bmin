// Interactive training-loop diff widget of the INTs post: <div class="ints-loop-widget l-body-outset"></div>.
// Toggles between a 6-line standard LLM fine-tuning loop and the 10-line INT loop, highlighting the four
// tokenizer-side additions as clickable color-coded links to the sections that unpack them.
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--rule:#33332f;--bg:#1c1c1d;--card:#232325;--green:#8cc06f;--teal:#6fb8b2;--orange:#e0975f;--purple:#b493d6;--blue:#7fa6dc;--diffbg:rgba(140,192,111,.10)";
  const CSS = `
.ints-loop-widget{--ink:#1f1f1d;--muted:#6b6b66;--rule:#e4e4e0;--bg:#fff;--card:#f7f7f4;--green:#4E8C3B;--teal:#2F7C77;--orange:#A9571F;--purple:#9673a6;--blue:#3F5F8F;--diffbg:rgba(78,140,59,.07);color:var(--ink);font-size:14px;line-height:1.45;margin:1.25rem 0 1.6rem}
html[data-theme=dark] .ints-loop-widget{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-loop-widget[data-auto-theme]{${DARK}}}
.ints-loop-widget *{box-sizing:border-box}
.ilw-card{border:1px solid var(--rule);border-radius:10px;background:var(--card);overflow:hidden}
.ilw-head{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;padding:9px 14px;border-bottom:1px solid var(--rule);background:var(--bg)}
.ilw-seg{display:inline-flex;border:1px solid var(--rule);border-radius:999px;padding:2px;background:var(--card)}
.ilw-seg button{font:inherit;font-size:13px;font-weight:600;border:0;background:none;color:var(--muted);padding:4px 13px;border-radius:999px;cursor:pointer}
.ilw-seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.ilw-hint{font-size:12.5px;color:var(--muted)}
.ilw-code{margin:0 !important;padding:10px 0 !important;border:0 !important;border-radius:0 !important;background:transparent !important;font:13px/1.68 "Noto Sans Mono",ui-monospace,monospace !important;overflow-x:auto}
.ilw-line{display:block;padding:0 16px 0 12px;border-left:3px solid transparent;white-space:pre}
.ilw-line.add{background:var(--diffbg);border-left-color:var(--lc,var(--green))}
.ilw-line.rem{opacity:.82}
.ilw-g{display:inline-block;width:18px;user-select:none;color:var(--muted);font-weight:600}
.ilw-line.add .ilw-g{color:var(--lc,var(--green))}
.ilw-c{color:var(--muted)}
.ints-loop-widget a{text-decoration:none !important;border-bottom:1.5px solid currentColor;padding-bottom:0.5px;font-weight:600}
.ints-loop-widget a:hover{opacity:.78}
.k-space{color:var(--green) !important;font-weight:600}
.k-vocab{color:var(--teal) !important;font-weight:600}
.k-tok{color:var(--orange) !important;font-weight:600}
.k-emb{color:var(--purple) !important;font-weight:600}
.k-llm{color:var(--blue) !important;font-weight:600}
.ilw-foot{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:8px 14px;border-top:1px solid var(--rule);background:var(--bg);font-size:12px;color:var(--muted)}
.ilw-pill{display:inline-flex;align-items:center;gap:5px;color:var(--ink) !important;border-bottom:0 !important;font-weight:500 !important}
.ilw-pill i{width:8px;height:8px;border-radius:50%;display:inline-block}
`;

  function buildIntLines(L) {
    return [
      { cls: "", g: " ", html: `<span class="k-llm">llm</span> = load("Llama-3.2-1B")                  <span class="ilw-c"># pretrained LLM</span>` },
      { cls: "add", lc: "var(--green)", g: "+", html: `<a class="k-space" href="${L.space}">e</a>, Σ = <a class="k-space" href="${L.space}">embedding</a>["Llama 3"], Σ0           <span class="ilw-c"># start at the LLM's own tokenizer</span>` },
      { cls: "", g: " ", html: `for step in range(2000):` },
      { cls: "", g: " ", html: `    texts = next(task_data)` },
      { cls: "add", lc: "var(--green)", g: "+", html: `    base = <span class="k-llm">llm.loss</span>(llama3.encode(texts))   <span class="ilw-c"># original tokenizer as baseline</span>` },
      { cls: "add", lc: "var(--green)", g: "+", html: `    samples = []` },
      { cls: "add", lc: "var(--green)", g: "+", html: `    for i in range(16):` },
      { cls: "add", lc: "var(--green)", g: "+", html: `        <span class="k-space">e_i</span> = <span class="k-space">e</span> + Σ½ @ randn(64)            <span class="ilw-c"># a tokenizer near e</span>` },
      { cls: "add", lc: "var(--teal)", g: "+", html: `        tok = <a class="k-vocab" href="${L.int}">INT</a>(<span class="k-space">e_i</span>)                      <span class="ilw-c"># vocabulary (F_θ) &amp; encoder (G_θ)</span>` },
      { cls: "add", lc: "var(--purple)", g: "+", html: `        <span class="k-emb">emb</span> = <a class="k-emb" href="${L.emb}">f_φ</a>(<span class="k-vocab">tok.vocab</span>, <span class="k-space">e_i</span>)           <span class="ilw-c"># input embedding for every token</span>` },
      { cls: "", g: " ", html: `        loss = <span class="k-llm">llm.loss</span>(<a class="k-tok" href="${L.int}">tok.encode</a>(texts), <span class="k-emb">emb</span>)` },
      { cls: "add", lc: "var(--green)", g: "+", html: `        samples.append((<span class="k-space">e_i</span>, log(base / loss)))` },
      { cls: "", g: " ", html: `        <span class="k-llm">loss.backward()</span>                     <span class="ilw-c"># gradients for the LLM and f_φ</span>` },
      { cls: "add", lc: "var(--green)", g: "+", html: `    <span class="k-space">e</span>, Σ = <a class="k-space" href="${L.rl}">policy_gradient_update</a>(<span class="k-space">e</span>, Σ, samples)  <span class="ilw-c"># natural policy gradient (xNES)</span>` },
      { cls: "", g: " ", html: `    <span class="k-llm">optimizer.step()</span>` },
    ];
  }

  function buildFixedLines() {
    return [
      { cls: "", g: " ", html: `<span class="k-llm">llm</span> = load("Llama-3.2-1B")                  <span class="ilw-c"># start from a pretrained LLM</span>` },
      { cls: "rem", g: " ", html: `tok = llm.tokenizer                         <span class="ilw-c"># stays frozen during fine-tuning</span>` },
      { cls: "", g: " ", html: `for step in range(2000):` },
      { cls: "", g: " ", html: `    texts = next(task_data)` },
      { cls: "", g: " ", html: `    loss = <span class="k-llm">llm.loss</span>(tok.encode(texts), llm.emb_table)` },
      { cls: "", g: " ", html: `    <span class="k-llm">loss.backward()</span>                         <span class="ilw-c"># gradients only reach LLM weights</span>` },
      { cls: "", g: " ", html: `    <span class="k-llm">optimizer.step()</span>` },
    ];
  }

  class Widget {
    constructor(el) {
      this.el = el;
      this.mode = el.dataset.mode === "fixed" ? "fixed" : "int";
      this.links = {
        space: el.dataset.linkSpace || "#training-the-int-on-1-000-tokenizers",
        int: el.dataset.linkInt || "#one-network-any-tokenizer",
        rl: el.dataset.linkRl || "#learning-the-tokenizer-end-to-end",
        emb: el.dataset.linkEmb || "#embeddings-for-tokens-the-llm-has-never-seen",
      };
      el.innerHTML = `<div class="ilw-card">
  <div class="ilw-head">
    <div class="ilw-seg" role="group" aria-label="Training loop">
      <button data-m="fixed">Standard LLM</button>
      <button data-m="int">INT LLM</button>
    </div>
    <span class="ilw-hint"></span>
  </div>
  <pre class="ilw-code"><code></code></pre>
  <div class="ilw-foot">
    <span>Jump to part:</span>
    <a class="ilw-pill" href="${this.links.space}"><i style="background:var(--green)"></i>tokenizer space (e)</a>
    <a class="ilw-pill" href="${this.links.int}"><i style="background:var(--teal)"></i>INT(e) vocab &amp; encode</a>
    <a class="ilw-pill" href="${this.links.emb}"><i style="background:var(--purple)"></i>f_φ hypernetwork</a>
    <a class="ilw-pill" href="${this.links.rl}"><i style="background:var(--green)"></i>trajectories</a>
  </div>
</div>`;
      el.querySelectorAll(".ilw-seg button").forEach(b => b.addEventListener("click", () => {
        this.mode = b.dataset.m;
        this.render();
      }));
      this.render();
    }
    render() {
      const isInt = this.mode === "int";
      this.el.querySelectorAll(".ilw-seg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === this.mode)));
      this.el.querySelector(".ilw-hint").textContent = isInt
        ? "Highlighted lines add RL over tokenizer space alongside standard backprop"
        : "Standard fine-tuning: the pretrained tokenizer stays frozen";
      const lines = isInt ? buildIntLines(this.links) : buildFixedLines();
      this.el.querySelector("code").innerHTML = lines.map(l =>
        `<span class="ilw-line${l.cls ? " " + l.cls : ""}"${l.lc ? ` style="--lc:${l.lc}"` : ""}><span class="ilw-g">${l.g}</span>${l.html}</span>`
      ).join("");
    }
  }

  function boot() {
    if (!document.getElementById("ints-loop-widget-css")) {
      const s = document.createElement("style"); s.id = "ints-loop-widget-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    document.querySelectorAll(".ints-loop-widget:not([data-ready])").forEach(el => { el.dataset.ready = "1"; new Widget(el); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
