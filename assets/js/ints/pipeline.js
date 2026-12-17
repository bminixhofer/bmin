// Unified Figure 1 of the INTs post: <div class="ints-pipeline l-page"></div>.
// Top: Subword LLM <-> INT LLM architecture diagram where each INT component sits over a
// peeking ghost of the Subword LLM component it replaces.
// Bottom: The corresponding training loop code, switched by the same toggle and bidirectionally
// linked on hover/click to the five parts of the diagram (space, vocab, tok, emb, tf).
(function () {
  const DARK = "--ink:#e8e8e4;--muted:#a3a39d;--bg:#1c1c1d;--rule:#33332f;--card:#232325;--grey:#6a6a65;--greyink:#bdbdb6;--arrow:#8a8a84;--red:#d98a80;--redz:#3a2522;--green:#8cc06f;--greenfill:#2c3f24;--greenz:#212b1c;--neutralz:#262628;--teal:#6fb8b2;--tealfill:#1f3433;--orange:#e0975f;--orangefill:#3e2c1f;--orangelt:#7a5236;--purple:#b493d6;--purplefill:#2d2638;--cell0:#3a3146;--cell1:#9c7cc0;--blue:#7fa6dc;--bluetext:#9dbbe6;--bluefill:#1f2a3a;--bluez:#1b2230;--tint:14%;--tint-hi:28%";
  const CSS = `
.ints-pipeline{--ink:#1f1f1d;--muted:#6b6b66;--bg:#fff;--rule:#e4e4e0;--card:#f7f7f4;--grey:#a2a29d;--greyink:#55554f;--arrow:#8d8d88;--red:#b5494a;--redz:#f8e7e6;--green:#4E8C3B;--greenfill:#CFEBC0;--greenz:#e6f1e3;--neutralz:#f1f1ef;--teal:#2F7C77;--tealfill:#CDE8E6;--orange:#A9571F;--orangefill:#F3DBC8;--orangelt:#dfb594;--purple:#9673a6;--purplefill:#e1d5e7;--cell0:#ece2f3;--cell1:#a787c2;--blue:#6c8ebf;--bluetext:#3F5F8F;--bluefill:#dae8fc;--bluez:#eaf0f9;--tint:9%;--tint-hi:21%;color:var(--ink);font-size:14px;line-height:1.4;margin:1.15rem 0 1.35rem;position:relative}
html[data-theme=dark] .ints-pipeline{${DARK}}
@media (prefers-color-scheme:dark){html:not([data-theme]) .ints-pipeline[data-auto-theme]{${DARK}}}
.ints-pipeline *{box-sizing:border-box}
.ip-top{display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;margin-bottom:6px}
.ip-top-left{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap}
.ip-seg{display:inline-flex;border:1px solid var(--rule);border-radius:999px;padding:2px;background:var(--card)}
.ip-seg button{font:inherit;font-size:13px;font-weight:600;border:0;background:none;color:var(--muted);padding:4px 13px;border-radius:999px;cursor:pointer}
.ip-seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.ip-sub{font-size:12.5px;color:var(--muted)}
.ip-hint{font-size:12px;color:var(--muted)}
.ip-wrap{position:relative}
.ip-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
.ip-scroll svg{display:block;width:100%;min-width:640px;height:auto}
.ip-fade{display:none;position:absolute;top:0;right:0;bottom:0;width:34px;pointer-events:none;background:linear-gradient(to right,transparent,var(--bg))}
.ip-scroll-hint{display:none;font-size:12px;color:var(--muted);text-align:right;margin-top:4px}
.ip-wrap.can-scroll .ip-fade,.ip-wrap.can-scroll .ip-scroll-hint{display:block}
.ints-pipeline svg text{fill:var(--ink);font-family:inherit;font-size:15px}
.ints-pipeline svg .m{font-family:"Noto Sans Mono",ui-monospace,monospace}
.ints-pipeline svg .h{font-size:15.5px;font-weight:700}
.ints-pipeline [data-tip]{cursor:default}
.ints-pipeline [data-link]{cursor:pointer}
.ints-pipeline .ip-panel,.ints-pipeline .ip-flow{transition:filter .15s,opacity .15s}
.ints-pipeline.has-hi .ip-panel,.ints-pipeline.has-hi .ip-flow{opacity:.28}
.ints-pipeline.has-hi .ip-panel.is-hi{opacity:1;filter:drop-shadow(0 4px 14px rgba(0,0,0,.24))}
.ints-pipeline.has-hi .ip-flow.is-hi{opacity:1}
.ints-pipeline .ip-f.is-peeking{cursor:pointer}
.ints-pipeline .ip-f.is-peeking:hover .ip-f-peek{fill:var(--ink)}
.ip-tip{position:absolute;z-index:5;max-width:265px;background:var(--bg);border:1px solid var(--rule);border-radius:8px;padding:7px 10px;font-size:13px;line-height:1.4;box-shadow:0 4px 16px rgba(0,0,0,.14);pointer-events:none}
.ip-tip .jump{display:block;margin-top:4px;font-size:11.5px;color:var(--muted)}
.ip-inspect{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px;padding:8px 11px;border:1px solid var(--rule);border-radius:8px;background:var(--card);font-size:13px;line-height:1.4}
.ip-inspect[hidden]{display:none}
.ip-inspect-txt{flex:1;min-width:180px}
.ip-inspect-act{display:inline-flex;align-items:center;gap:6px;flex:none}
.ip-inspect-btn{font:inherit;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;border:1px solid var(--ink);background:var(--ink);color:var(--bg);cursor:pointer;text-decoration:none !important;white-space:nowrap}
.ip-inspect-close{font:inherit;font-size:15px;line-height:1;width:24px;height:24px;border-radius:50%;border:1px solid var(--rule);background:var(--bg);color:var(--muted);cursor:pointer;display:grid;place-items:center}

.ip-code-card{margin-top:8px;border:1px solid var(--rule);border-radius:10px;background:var(--bg);overflow:hidden}
.ip-code{margin:0 !important;padding:8px 0 !important;border:0 !important;border-radius:0 !important;background:transparent !important;font:12.5px/1.5 "Noto Sans Mono",ui-monospace,monospace !important;overflow-x:auto}
.ints-pipeline.is-mobile .ip-code{font-size:11px !important;line-height:1.55 !important}
.ints-pipeline.is-mobile .ip-line{padding:1px 10px}
.ints-pipeline.is-mobile .ip-c{display:none}
.ip-line{display:block;padding:0.5px 14px 0.5px 14px;border-left:4px solid transparent;white-space:pre;transition:background .12s,opacity .12s,border-left-color .12s}
.ip-line[data-href]{cursor:pointer}
.ip-line.has-k{background:color-mix(in srgb,var(--lc) var(--tint),var(--bg));border-left-color:var(--lc)}
.ints-pipeline.has-hi .ip-line{opacity:.30}
.ints-pipeline.has-hi .ip-line.is-hi{opacity:1;background:color-mix(in srgb,var(--lc,var(--ink)) var(--tint-hi),var(--bg));border-left-color:var(--lc,var(--ink))}
.ip-c{color:var(--muted)}
.ints-pipeline .ip-code a{text-decoration:none !important;border-bottom:1.5px solid currentColor;padding-bottom:0.5px;font-weight:600}
.ints-pipeline .ip-code a:hover{opacity:.78}
.ip-code .k-space{color:var(--green) !important;font-weight:600}
.ip-code .k-vocab{color:var(--teal) !important;font-weight:600}
.ip-code .k-tok{color:var(--orange) !important;font-weight:600}
.ip-code .k-emb{color:var(--purple) !important;font-weight:600}
.ip-code .k-tf{color:var(--bluetext) !important;font-weight:600}
.ip-code .k-fixed{color:var(--greyink) !important;font-weight:600}
`;

  const COL = k => 15 + k * 204, CW = 180, W = 1230, H = 442;
  const B = {
    space: [COL(0), 38, CW, 126],
    vocab: [COL(1), 38, CW, 126],
    tok: [COL(2), 202, CW, 152],
    emb: [COL(3), 202, CW, 152],
    tf: [COL(4), 202, CW, 152],
    inp: [COL(0), 232, CW, 92],
    out: [COL(5), 208, CW, 140],
  };
  const WORD = "strawberry", TOKS = ["str", "aw", "berry"], KEYS = ["space", "vocab", "tok", "emb"];
  const SW = [0.06, 0.28, 0.5, 0.72], T = 2.4;
  const PEEK = 22;
  const PEEK_LABEL = {
    space: "replaces fixed tokenizer",
    vocab: "replaces fixed vocabulary",
    tok: "replaces BPE, Unigram, …",
    emb: "replaces embedding table",
  };
  const TIPS = {
    space0: "The tokenizer is chosen once, before training.",
    vocab0: "A fixed list of tokens.",
    tok0: "A fixed algorithm splits the bytes into tokens of the vocabulary.",
    emb0: "One learned vector per vocabulary entry.",
    space1: "Every point e is a tokenizer. RL moves e.",
    vocab1: "The vocabulary at e, found by breadth-first search over bytes.",
    tok1: "Splits the bytes into tokens of that vocabulary, conditioned on e.",
    emb1: "The vocabulary changes with e, so a hypernetwork predicts each token's embedding.",
    space1s: "What replaces the fixed tokenizer choice so RL can search over tokenizers?",
    vocab1s: "How can a neural module produce a discrete vocabulary?",
    tok1s: "How can a neural module split bytes into tokens of that vocabulary?",
    emb1s: "How does the LLM embed tokens when the vocabulary changes every step?",
    tf: "The LLM (unchanged; reads ordinary subword tokens).",
  };
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const backOut = x => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;
  const mix = (a, b, p) => `color-mix(in srgb,var(${b}) ${(100 * cl(p)).toFixed(1)}%,var(${a}))`;

  const rect = (x, y, w, h, r, st, cls = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${cls ? ` class="${cls}"` : ""} style="${st}"/>`;
  const text = (s, x, y, st = "", cls = "") => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ""} style="${st}">${s}</text>`;
  const circ = (x, y, r, st) => `<circle cx="${x}" cy="${y}" r="${r}" style="${st}"/>`;
  const panel = (k, stroke, fill, cls = "") => rect(0, 0, B[k][2], B[k][3], 10, `fill:${fill};stroke:var(${stroke});stroke-width:2`, cls);
  const head = (s, c = "--ink") => text(s, 12, 23, `fill:var(${c})`, "h");
  const sym = (f, sub) => `<tspan style="font-style:italic">${f}</tspan><tspan dy="4" style="font-size:11px">${sub}</tspan><tspan dy="-4"> </tspan>`;
  const chips = (x, y, c) => TOKS.map(s => { const w = s.length * 7.8 + 10, o = rect(x, y - 14, w, 20, 4, `fill:var(--bg);stroke:var(${c});stroke-width:1.5`) + text(s, x + 5, y, "font-size:13px", "m"); x += w + 5; return o; }).join("");
  const head3 = (x1, y1, a, c) => {
    const p = [[x1, y1], [x1 - 10 * Math.cos(a - .45), y1 - 10 * Math.sin(a - .45)], [x1 - 10 * Math.cos(a + .45), y1 - 10 * Math.sin(a + .45)]];
    return `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(",")).join(" ")}" style="fill:var(${c})"/>`;
  };
  const arrow = (pts, c, dash, cls = "") => {
    const [a, b] = pts.slice(-2), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), e = [b[0] - 6 * Math.cos(ang), b[1] - 6 * Math.sin(ang)];
    return `<g${cls ? ` class="${cls}"` : ""}><polyline points="${pts.slice(0, -1).concat([e]).join(" ")}" style="fill:none;stroke:var(${c});stroke-width:2${dash ? ";stroke-dasharray:7 5" : ""}"/>${head3(b[0], b[1], ang, c)}</g>`;
  };
  const cells = (seed, n) => { let s = seed; return Array.from({ length: n }, () => (s = s * 16807 % 2147483647) / 2147483647); };
  const cell = v => `fill:${mix("--cell0", "--cell1", v)}`;
  const bytes = (x0, y, pitch, r, fs, stroke) => [...WORD].map((ch, k) => circ(x0 + k * pitch, y, r, `fill:var(--bg);stroke:var(${stroke});stroke-width:1.3`)
    + text(ch, x0 + k * pitch, y + fs * .36, `font-size:${fs}px;text-anchor:middle`, "m")).join("");

  const fixedBox = (k, stroke, fill, body) => {
    const h = B[k][3];
    return panel(k, stroke, fill, "ip-f-rect")
      + `<g class="ip-f-body">${body}</g>`
      + text(PEEK_LABEL[k], CW / 2, h - 7, "font-size:11px;fill:var(--muted);text-anchor:middle;font-style:italic", "ip-f-peek");
  };
  const fixed = {
    space: () => fixedBox("space", "--grey", "var(--bg)", head("tokenizer space", "--greyink")
      + [["GPT-2", .04], ["Llama", 1], ["Gemma", .04]].map(([n, v], k) => rect(22 + k * 46, 94 - v * 52, 26, Math.max(v * 52, 2), 1, `fill:var(${k === 1 ? "--greyink" : "--grey"})`)
        + text(n, 35 + k * 46, 111, "font-size:11.5px;fill:var(--muted);text-anchor:middle")).join("") + text("…", 165, 111, "font-size:12px;fill:var(--muted);text-anchor:middle")),
    vocab: () => fixedBox("vocab", "--grey", "var(--bg)", head("vocabulary", "--greyink") + text("{aw, berry,", 20, 68, "", "m") + text(" str, …}", 20, 91, "", "m")),
    tok: () => fixedBox("tok", "--grey", "var(--bg)", head("BPE, Unigram, …", "--greyink")
      + ["[st]rawberry", "[str]awberry", "[str][aw]berry"].map((s, i) => text(s, 22, 48 + i * 19, "font-size:13px", "m")).join("") + text("⋮", 22, 108, "fill:var(--muted)") + chips(16, 138, "--grey")),
    emb: () => fixedBox("emb", "--purple", mix("--bg", "--purplefill", .9), head("embedding table")
      + cells(7, 30).map((v, i) => rect(25 + (i % 6) * 22, 40 + Math.floor(i / 6) * 20, 19, 16, 2, cell(v))).join("")),
  };

  const TRIE = [["ε", 100, 42, -1], ["s", 62, 65, 0], ["a", 100, 65, 0], ["b", 138, 65, 0], ["t", 62, 88, 1], ["w", 100, 88, 2], ["e", 138, 88, 3], ["r", 62, 111, 4], ["r", 138, 111, 6]];
  const cx = k => 21 + k * 15.4, xb = k => cx(k) - 7.7, YB = 98;
  const arc = ([i, j], c, w) => `<path d="M${xb(i)} ${YB - 10} Q${(xb(i) + xb(j)) / 2} ${YB - 10 - (j - i) * 11.5} ${xb(j)} ${YB - 10}" style="fill:none;stroke:var(${c});stroke-width:${w}"/>`;
  const DOTS = [[-62, -26], [58, -30], [-66, 28], [64, 34], [-20, 38], [72, 2], [10, -36], [-44, 6]];
  const int = {
    space: () => panel("space", "--green", mix("--bg", "--greenfill", .85)) + head("tokenizer space")
      + DOTS.map(([dx, dy]) => circ(92 + dx, 78 + dy, 3.1, "fill:var(--green);opacity:.55")).join("")
      + `<g class="ip-e"><ellipse cx="84" cy="80" rx="38" ry="20" transform="rotate(-18 84 80)" style="fill:none;stroke:var(--green);stroke-width:1.6"/>`
      + `<ellipse cx="84" cy="80" rx="19" ry="10" transform="rotate(-18 84 80)" style="fill:none;stroke:var(--green);stroke-width:1.6"/>`
      + circ(84, 80, 5, "fill:var(--ink)") + text("e", 92, 74, "font-style:italic;font-weight:700") + "</g>",
    vocab: () => panel("vocab", "--teal", mix("--bg", "--tealfill", .85)) + text(sym("F", "θ") + "vocabulary", 12, 23, "", "h")
      + text("BFS", 12, 48, "font-size:11px;fill:var(--teal)") + arrow([[22, 54], [22, 116]], "--teal")
      + TRIE.map(([s, x, y, p], i) => `<g class="ip-tn" data-i="${i}">${p >= 0 ? `<line x1="${TRIE[p][1]}" y1="${TRIE[p][2]}" x2="${x}" y2="${y}" style="stroke:var(--teal);stroke-width:1.6"/>` : ""}</g>`).join("")
      + TRIE.map(([s, x, y], i) => `<g class="ip-tn" data-i="${i}">${circ(x, y, 8.8, `fill:var(${i ? "--bg" : "--teal"});stroke:var(--teal);stroke-width:1.6`)}${text(s, x, y + 3.8, `font-size:11.5px;text-anchor:middle;${i ? "" : "fill:var(--bg)"}`, "m")}</g>`).join(""),
    tok: () => panel("tok", "--orange", mix("--bg", "--orangefill", .85)) + text(sym("G", "θ") + "Uni-context-gram", 10, 23, "font-size:14px", "h")
      + [[0, 2], [0, 5], [2, 5], [5, 7], [7, 10], [3, 7], [0, 3], [3, 5], [5, 10]].map(r => arc(r, "--orangelt", 1.5)).join("")
      + [[0, 3], [3, 5], [5, 10]].map(r => arc(r, "--orange", 3)).join("") + bytes(21, YB, 15.4, 6.8, 10, "--orange") + chips(16, 138, "--orange"),
    emb: () => panel("emb", "--purple", mix("--bg", "--purplefill", .9)) + text(sym("f", "φ") + "hypernetwork", 12, 23, "", "h")
      + TOKS.map((s, k) => {
        const y = 56 + k * 34, w = s.length * 7.8 + 10, v = cells(99 + k, 4);
        return rect(14, y - 14, w, 20, 4, "fill:var(--bg);stroke:var(--purple);stroke-width:1.5") + text(s, 19, y, "font-size:13px", "m")
          + arrow([[70, y - 4], [94, y - 4]], "--arrow") + v.map((q, c) => rect(102 + c * 18, y - 13, 15, 18, 2, cell(q))).join("");
      }).join(""),
  };
  const sketchOverlay = (k, stroke) => {
    const [, , w, h] = B[k];
    const cy = k === "space" || k === "vocab" ? h * 0.58 + 18 : h * 0.56 + 18;
    return text("?", w / 2, cy, `font-size:66px;font-weight:800;text-anchor:middle;fill:var(${stroke});paint-order:stroke;stroke:var(--bg);stroke-width:10px;stroke-linejoin:round;filter:drop-shadow(0 2px 6px rgba(0,0,0,.16))`);
  };
  const SKETCH_STYLE = {
    space: ["--green", "--greenfill"],
    vocab: ["--teal", "--tealfill"],
    tok: ["--orange", "--orangefill"],
    emb: ["--purple", "--purplefill"],
  };
  const sketch = {
    space: () => sketchOverlay("space", "--green"),
    vocab: () => sketchOverlay("vocab", "--teal"),
    tok: () => sketchOverlay("tok", "--orange"),
    emb: () => sketchOverlay("emb", "--purple"),
  };
  const other = {
    tf: () => panel("tf", "--blue", mix("--bg", "--bluefill", .9)) + head("Transformer")
      + [0, 1, 2, 3].map(k => rect(26, 35 + k * 15, 128, 10, 4, "fill:var(--bg);stroke:var(--blue);stroke-width:1.5")).join("")
      + arrow([[90, 117], [90, 96]], "--arrow") + chips(16, 138, "--grey"),
    inp: () => panel("inp", "--greyink", "var(--bg)") + text("input bytes", CW / 2, 28, "text-anchor:middle", "h") + bytes(14, 62, 16.9, 7.8, 11, "--greyink"),
    out: () => panel("out", "--greyink", "var(--bg)") + text("output bytes", CW / 2, 26, "text-anchor:middle", "h")
      + [["_is", 1], ["_has", .45], [".", .15]].map(([s, v], k) => text(s, 18, 54 + k * 23, "", "m") + rect(70, 41 + k * 23, 92 * v, 14, 2, "fill:var(--greyink)")).join("")
      + text("generated one token at a time", CW / 2, 127, "font-size:11px;font-style:italic;fill:var(--muted);text-anchor:middle"),
  };
  const RW = [[COL(5) + CW / 2, 350], [COL(5) + CW / 2, 428], [COL(1) - 10, 428], [COL(1) - 10, 138], [COL(0) + CW + 1, 138]];
  const RW_SKETCH = [[COL(5) + CW / 2, 350], [COL(5) + CW / 2, 428], [309, 428], [309, 406]];
  const isTouchDevice = () => matchMedia("(hover: none), (pointer: coarse)").matches;

  function buildIntCode(L) {
    return [
      { part: "space", add: 1, lc: "var(--green)", g: "+", href: L.space, html: `<a class="k-space" href="${L.space}">μ</a>, Σ = <a class="k-space" href="${L.space}">μ_ref</a>, Σ_0                                <span class="ip-c"># start at the LLM's own tokenizer</span>` },
      { g: " ", html: `for texts in task_data:` },
      { part: "space", add: 1, lc: "var(--green)", g: "+", href: L.rl, html: `    rewards = []` },
      { part: "space", add: 1, lc: "var(--green)", g: "+", href: L.rl, html: `    for <span class="k-space">e_i</span>, texts_i in zip(sample(N(<span class="k-space">μ</span>, Σ), B), split(texts, B)):` },
      { part: "space", add: 1, lc: "var(--green)", g: "+", href: L.rl, html: `        with no_grad(): base = <span class="k-tf">llm.loss</span>(orig.encode(texts_i))` },
      { part: "vocab", add: 1, lc: "var(--teal)", g: "+", href: L.vocab, html: `        <span class="k-vocab">vocab</span>  = <a class="k-vocab" href="${L.vocab}">F_θ</a>(<span class="k-space">e_i</span>)                          <span class="ip-c"># vocabulary via BFS over bytes</span>` },
      { part: "tok", add: 1, lc: "var(--orange)", g: "+", href: L.tok, html: `        <span class="k-tok">tokens</span> = <a class="k-tok" href="${L.tok}">G_θ</a>(texts_i, <span class="k-vocab">vocab</span>, <span class="k-space">e_i</span>)          <span class="ip-c"># Uni-context-gram encoding</span>` },
      { part: "emb", add: 1, lc: "var(--purple)", g: "+", href: L.emb, html: `        <span class="k-emb">emb</span>    = <a class="k-emb" href="${L.emb}">f_φ</a>(<span class="k-vocab">vocab</span>, <span class="k-space">e_i</span>)                   <span class="ip-c"># hypernetwork token embeddings</span>` },
      { part: "tf", lc: "var(--blue)", g: " ", html: `        loss   = <span class="k-tf">llm.loss</span>(<span class="k-tok">tokens</span>, <span class="k-emb">emb</span>)             <span class="ip-c"># Transformer forward pass</span>` },
      { part: "space", add: 1, lc: "var(--green)", g: "+", href: L.rl, html: `        rewards.append((<span class="k-space">e_i</span>, log(base / loss)))` },
      { part: "tf", lc: "var(--blue)", g: " ", html: `        <span class="k-tf">loss.backward()</span>                            <span class="ip-c"># backprop into Transformer &amp; f_φ</span>` },
      { part: "space", add: 1, lc: "var(--green)", g: "+", href: L.rl, html: `    <span class="k-space">μ</span>, Σ = <a class="k-space" href="${L.rl}">update_rl</a>(<span class="k-space">μ</span>, Σ, rewards)                <span class="ip-c"># natural policy gradient (xNES)</span>` },
      { part: "tf", lc: "var(--blue)", g: " ", html: `    <span class="k-tf">optimizer.step()</span>` },
    ];
  }

  function buildFixedCode() {
    return [
      { part: "space", lc: "var(--grey)", g: " ", html: `<span class="k-fixed">tok</span>   = fixed_tokenizer("Llama 3")           <span class="ip-c"># chosen once, stays frozen</span>` },
      { part: "vocab", lc: "var(--grey)", g: " ", html: `<span class="k-fixed">vocab</span> = tok.vocab                            <span class="ip-c"># fixed list of tokens</span>` },
      { part: "emb", lc: "var(--purple)", g: " ", html: `<span class="k-emb">emb</span>   = llm.emb_table                        <span class="ip-c"># one learned vector per token</span>` },
      { g: " ", html: `` },
      { g: " ", html: `for texts in task_data:` },
      { part: "tok", lc: "var(--grey)", g: " ", html: `    <span class="k-fixed">tokens</span> = tok.encode(texts)               <span class="ip-c"># BPE, Unigram, …</span>` },
      { part: "tf", lc: "var(--blue)", g: " ", html: `    loss   = <span class="k-tf">llm.loss</span>(<span class="k-fixed">tokens</span>, <span class="k-emb">emb</span>)           <span class="ip-c"># Transformer forward pass</span>` },
      { part: "tf", lc: "var(--blue)", g: " ", html: `    <span class="k-tf">loss.backward()</span>                          <span class="ip-c"># backprop into Transformer &amp; emb</span>` },
      { part: "tf", lc: "var(--blue)", g: " ", html: `    <span class="k-tf">optimizer.step()</span>` },
    ];
  }

  class Widget {
    constructor(el) {
      const sketchMode = el.dataset.sketch === "1";
      const noCode = el.dataset.noCode === "1" || sketchMode;
      Object.assign(this, { el, sketch: sketchMode, noCode, mode: el.dataset.mode === "fixed" ? 0 : 1, t: 0, raf: 0, last: 0, hi: null, mobile: false, pinned: null });
      this.t = this.mode ? T : 0;
      this.links = {
        space: el.dataset.linkSpace || "#the-tokenizer-embedding-space",
        vocab: el.dataset.linkVocab || "#representing-a-tokenizer",
        tok: el.dataset.linkTok || "#representing-a-tokenizer",
        emb: el.dataset.linkEmb || "#embedding-prediction-hypernetwork",
        rl: el.dataset.linkRl || "#how-does-end-to-end-training-work",
      };
      const mode1Label = this.sketch ? "Hypothetical end-to-end trainable LLM" : "INT LLM";
      el.innerHTML = `
<div class="ip-top">
  <div class="ip-top-left">
    <div class="ip-seg" role="group" aria-label="Model"><button data-m="0">Subword LLM</button><button data-m="1">${mode1Label}</button></div>
    <span class="ip-sub"></span>
  </div>
  <span class="ip-hint"></span>
</div>
<div class="ip-wrap"><div class="ip-scroll"></div><div class="ip-fade"></div><div class="ip-scroll-hint">swipe diagram →</div></div>
<div class="ip-inspect" hidden></div>
${this.noCode ? "" : '<div class="ip-code-card"><pre class="ip-code"><code></code></pre></div>'}
<div class="ip-tip" hidden></div>`;

      const $ = s => el.querySelector(s);
      el.querySelectorAll(".ip-seg button").forEach(b => b.addEventListener("click", () => {
        this.userInteracted = true; clearTimeout(this.autoTimer);
        this.clearInspect();
        this.set({ mode: +b.dataset.m });
      }));

      // Dismiss mobile inspect bar when tapping outside the widget.
      document.addEventListener("pointerdown", e => {
        if (this.pinned && !el.contains(e.target)) this.clearInspect();
      });

      const sc = $(".ip-scroll"), wrap = $(".ip-wrap");
      const checkScroll = () => wrap.classList.toggle("can-scroll", sc.scrollWidth - sc.clientWidth - sc.scrollLeft > 8);
      this.checkScroll = checkScroll;
      sc.addEventListener("scroll", checkScroll, { passive: true });

      const hintText = touch => {
        if (this.noCode) {
          return touch
            ? "Tap a box to inspect"
            : "Hover a box to inspect · click to jump to its section";
        }
        return touch
          ? "Tap a part to highlight & inspect"
          : "Hover diagram or code to link parts · click to jump to section";
      };
      const syncLayout = () => {
        const mob = el.clientWidth > 0 && el.clientWidth < 680;
        const touch = isTouchDevice() || mob;
        $(".ip-hint").textContent = hintText(touch);
        if (mob !== this.mobile) {
          this.mobile = mob;
          el.classList.toggle("is-mobile", mob);
          this.syncCodeHeight();
        }
        checkScroll();
      };
      new ResizeObserver(syncLayout).observe(el);

      el.intsPipeline = { set: s => this.set(s) };

      this.mobile = el.clientWidth > 0 && el.clientWidth < 680;
      el.classList.toggle("is-mobile", this.mobile);
      $(".ip-hint").textContent = hintText(isTouchDevice() || this.mobile);
      this.buildDiagram();
      this.syncCodeHeight();

      const targetMode = el.dataset.mode === "fixed" ? 0 : 1;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.userInteracted = false;
      this.autoTimer = 0;
      if (targetMode === 1 && !reduced && "IntersectionObserver" in window) {
        this.set({ mode: 0, instant: true });
        const delay = this.sketch ? 850 : 350;
        const thresh = this.sketch ? 0.5 : 0.28;
        const io = new IntersectionObserver(entries => {
          const visible = entries.some(e => e.isIntersecting);
          if (!visible) {
            clearTimeout(this.autoTimer);
            this.autoTimer = 0;
            return;
          }
          if (this.userInteracted || this.autoTimer) return;
          this.autoTimer = setTimeout(() => {
            this.autoTimer = 0;
            if (this.userInteracted) return;
            io.disconnect();
            this.set({ mode: 1 });
          }, delay);
        }, { threshold: thresh });
        io.observe(el);
      } else {
        this.set({ mode: targetMode, instant: true });
      }
      checkScroll();
    }

    syncCodeHeight() {
      if (this.noCode) return;
      const codeBox = this.el.querySelector(".ip-code");
      if (!codeBox) return;
      const prevMode = this.mode;
      codeBox.style.minHeight = "";
      this.mode = 1;
      this.renderCode();
      const h = codeBox.offsetHeight;
      this.mode = prevMode;
      this.renderCode();
      if (h > 0) codeBox.style.minHeight = h + "px";
    }

    buildDiagram() {
      const el = this.el, $ = s => el.querySelector(s), sc = $(".ip-scroll"), tip = $(".ip-tip");
      const g = (k, body, extra = "") => `<g transform="translate(${B[k][0]} ${B[k][1]})"><g ${extra}>${body}</g></g>`;
      const xe = COL(3) + CW / 2, xt = COL(4) + CW / 2, xo = COL(5) + CW / 2;
      const spX = COL(0) + CW / 2, tokLeft = COL(2) + CW * 0.38, tokRight = COL(2) + CW * 0.68;
      sc.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Subword LLM versus INT LLM">
<rect class="ip-zl" x="5" y="10" width="608" height="394" rx="14"/>
<rect x="617" y="10" width="404" height="394" rx="14" style="fill:var(--bluez)"/>
<rect class="ip-zr" x="5" y="10" width="608" height="394" rx="14" style="fill:none;stroke:var(--red);stroke-width:2.5"/>
<rect class="ip-zg" x="5" y="10" width="608" height="394" rx="14" style="fill:none;stroke:var(--green);stroke-width:2.5"/>
${text("external, fixed", 18, 394, "font-weight:700;fill:var(--red)", "ip-l0")}${text("trained with RL", 18, 394, "font-weight:700;fill:var(--green)", "ip-l1")}
${text("trained with backprop", 630, 394, "font-weight:700;fill:var(--bluetext)")}
${arrow([[COL(0) + CW + 2, 101], [COL(1) - 2, 101]], "--arrow")}
${arrow([[spX, 36], [spX, 22], [tokRight, 22], [tokRight, 200]], "--arrow", 1, "ip-st0")}
${arrow([[spX, 36], [spX, 22], [tokRight, 22], [tokRight, 200]], "--green", 1, "ip-st1")}
${arrow([[COL(1) + CW + 2, 101], [tokLeft, 101], [tokLeft, 200]], "--arrow", 1)}
${arrow([[COL(0) + CW + 2, 278], [COL(2) - 2, 278]], "--arrow")}
${[2, 3, 4].map(k => arrow([[COL(k) + CW + 2, 278], [COL(k + 1) - 2, 278]], "--arrow")).join("")}
<g class="ip-flow" data-k="tf">${arrow([[xo, 206], [xo, 150], [xt, 150], [xt, 200]], "--blue", 1)}${arrow([[xt, 150], [xe, 150], [xe, 200]], "--blue", 1)}
${text("backprop", (xe + xt) / 2, 141, "font-weight:700;fill:var(--bluetext);text-anchor:middle")}</g>
${KEYS.map(k => g(k, fixed[k](), `class="ip-f ip-panel" data-k="${k}" data-tip="${k}${this.sketch ? "1s" : "0"}"`) + g(k, (this.sketch ? sketch[k] : int[k])(), `class="ip-i ip-panel" data-k="${k}" data-tip="${k}${this.sketch ? "1s" : "1"}"`)).join("")}
${g("tf", other.tf(), `class="ip-panel" data-k="tf" data-tip="tf"`)}${g("inp", other.inp())}${g("out", other.out())}
<g class="ip-flow" data-k="${this.sketch ? "space vocab tok" : "space"}"><polyline class="ip-rw" style="fill:none;stroke:var(--green);stroke-width:2.5;stroke-dasharray:8 6"/><g class="ip-rwh"></g>
${text("reward from the LLM, via RL", this.sketch ? (309 + xo) / 2 : (COL(1) + xo) / 2, 421, "font-weight:700;fill:var(--green);text-anchor:middle", "ip-rwl")}</g>
</svg>`;

      el.querySelectorAll("[data-tip]").forEach(p => {
        const k = p.dataset.k, isFixed = p.classList.contains("ip-f");
        const link = el.dataset["link" + k[0].toUpperCase() + k.slice(1)];
        if (link) p.dataset.link = link;
        let downPt = null, downType = "mouse";
        p.addEventListener("pointerdown", e => { downPt = [e.clientX, e.clientY]; downType = e.pointerType || "mouse"; });
        p.addEventListener("click", e => {
          if (downPt && Math.hypot(e.clientX - downPt[0], e.clientY - downPt[1]) > 6) return;
          const peeking = !this.sketch && isFixed && this.mode === 1;
          const touchLike = downType === "touch" || isTouchDevice() || this.mobile;
          const tipKey = this.sketch && this.mode === 0 && k !== "tf" ? k + "0" : p.dataset.tip;
          if (touchLike) {
            const key = `${k}:${peeking ? "peek" : "main"}`;
            if (this.pinned === key) { this.clearInspect(); return; }
            this.showInspect(key, k, TIPS[tipKey], peeking ? null : link, peeking);
            return;
          }
          if (peeking) { this.set({ mode: 0 }); return; }
          if (link) location.hash = link.replace(/^#/, "");
        });
        p.addEventListener("pointerenter", e => {
          if (e.pointerType === "touch" || isTouchDevice()) return;
          this.setHighlight(k);
        });
        p.addEventListener("pointermove", e => {
          if (e.pointerType === "touch" || isTouchDevice()) return;
          const peeking = !this.sketch && isFixed && this.mode === 1;
          const tipKey = this.sketch && this.mode === 0 && k !== "tf" ? k + "0" : p.dataset.tip;
          tip.innerHTML = peeking
            ? `${TIPS[tipKey]}<span class="jump">Click to switch to Subword LLM</span>`
            : TIPS[tipKey] + (link ? '<span class="jump">Click to jump to section ↓</span>' : "");
          tip.hidden = false;
          const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          tip.style.left = Math.max(4, Math.min(x + 14, el.clientWidth - tip.offsetWidth - 4)) + "px";
          tip.style.top = y + 18 + "px";
        });
        p.addEventListener("pointerleave", e => {
          if (e.pointerType === "touch" || isTouchDevice()) return;
          tip.hidden = true;
          if (!this.pinned) this.setHighlight(null);
        });
      });

      this.f = KEYS.map(k => $(`.ip-f[data-k=${k}]`));
      this.i = KEYS.map(k => $(`.ip-i[data-k=${k}]`));
      if (this.hi) this.setHighlight(this.hi);
    }

    showInspect(pinKey, part, textStr, link, isPeeking) {
      this.pinned = pinKey;
      this.setHighlight(part);
      const bar = this.el.querySelector(".ip-inspect");
      let act = "";
      if (isPeeking) {
        act = `<button type="button" class="ip-inspect-btn" data-act="subword">Switch to Subword LLM</button>`;
      } else if (link) {
        act = `<a class="ip-inspect-btn" href="${link}">Jump to section ↓</a>`;
      }
      bar.innerHTML = `<span class="ip-inspect-txt">${textStr}</span><span class="ip-inspect-act">${act}<button type="button" class="ip-inspect-close" aria-label="Close">×</button></span>`;
      bar.hidden = false;
      const sw = bar.querySelector("[data-act=subword]");
      if (sw) sw.addEventListener("click", () => { this.clearInspect(); this.set({ mode: 0 }); });
      bar.querySelector(".ip-inspect-close").addEventListener("click", () => this.clearInspect());
    }

    clearInspect() {
      this.pinned = null;
      const bar = this.el.querySelector(".ip-inspect");
      if (bar) bar.hidden = true;
      this.setHighlight(null);
    }

    setHighlight(part) {
      this.hi = part;
      this.el.classList.toggle("has-hi", !!part);
      this.el.querySelectorAll(".ip-panel,.ip-flow").forEach(p => {
        const ks = (p.dataset.k || "").split(" ");
        p.classList.toggle("is-hi", !!part && ks.includes(part));
      });
      this.el.querySelectorAll(".ip-line").forEach(l => l.classList.toggle("is-hi", !!part && l.dataset.part === part));
    }

    renderCode() {
      if (this.noCode) return;
      const lines = this.mode ? buildIntCode(this.links) : buildFixedCode();
      const codeEl = this.el.querySelector(".ip-code code");
      if (!codeEl) return;
      codeEl.innerHTML = lines.map(l => {
        const cls = ["ip-line", l.part ? "has-k" : ""].filter(Boolean).join(" ");
        const style = l.lc ? ` style="--lc:${l.lc}"` : "";
        const href = l.href || (l.part && this.links[l.part]) || "";
        const attr = (l.part ? ` data-part="${l.part}"` : "") + (href ? ` data-href="${href}"` : "");
        return `<span class="${cls}"${attr}${style}>${l.html}</span>`;
      }).join("");
      codeEl.querySelectorAll(".ip-line[data-part]").forEach(row => {
        const part = row.dataset.part, href = row.dataset.href;
        let downPt = null, downType = "mouse";
        row.addEventListener("pointerdown", e => { downPt = [e.clientX, e.clientY]; downType = e.pointerType || "mouse"; });
        row.addEventListener("pointerenter", e => {
          if (e.pointerType === "touch" || isTouchDevice()) return;
          this.setHighlight(part);
        });
        row.addEventListener("pointerleave", e => {
          if (e.pointerType === "touch" || isTouchDevice()) return;
          if (!this.pinned) this.setHighlight(null);
        });
        row.addEventListener("click", e => {
          const touchLike = downType === "touch" || isTouchDevice() || this.mobile;
          if (downPt && Math.hypot(e.clientX - downPt[0], e.clientY - downPt[1]) > 6) { e.preventDefault(); return; }
          if (touchLike) {
            e.preventDefault();
            const key = `code:${part}`;
            if (this.pinned === key) { this.clearInspect(); return; }
            const tipKey = part === "tf" ? "tf" : part + (this.mode ? "1" : "0");
            this.showInspect(key, part, TIPS[tipKey] || "", href, false);
            return;
          }
          if (e.target.closest("a")) return;
          if (href) location.hash = href.replace(/^#/, "");
        });
      });
      if (this.hi) this.setHighlight(this.hi);
    }

    set({ mode, instant }) {
      if (mode === undefined) return;
      this.mode = mode;
      this.el.querySelectorAll(".ip-seg button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.m === mode)));
      this.el.querySelector(".ip-sub").textContent = mode
        ? (this.sketch ? "what needs to change to train with RL?" : "trainable end-to-end")
        : "tokenizer fixed, LLM trainable";
      this.renderCode();
      if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.t = mode ? T : 0;
        this.render();
        return;
      }
      cancelAnimationFrame(this.raf); this.last = 0;
      const step = now => {
        const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : 0; this.last = now;
        this.t = this.mode ? Math.min(T, this.t + dt) : Math.max(0, this.t - 2.0 * dt);
        this.render();
        if (this.t !== (this.mode ? T : 0)) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }

    render() {
      const t = this.t, $ = s => this.el.querySelector(s);
      KEYS.forEach((k, i) => {
        const out = sm((t - SW[i]) / .45), inn = cl((t - SW[i] - .12) / .55), f = this.f[i], n = this.i[i];
        const fRect = f.querySelector(".ip-f-rect"), fBody = f.querySelector(".ip-f-body"), fPeek = f.querySelector(".ip-f-peek");
        if (this.sketch) {
          const [sc, sf] = SKETCH_STYLE[k];
          f.setAttribute("transform", "translate(0 0)");
          f.classList.remove("is-peeking");
          fBody.style.opacity = (1 - 0.38 * out).toFixed(3);
          fPeek.style.opacity = "0";
          fRect.style.fill = out > 0.01 ? mix(k === "emb" ? "--purplefill" : "--bg", sf, k === "emb" ? 0.9 : 0.30 * out) : (k === "emb" ? mix("--bg", "--purplefill", .9) : "var(--bg)");
          fRect.style.stroke = out > 0.35 ? `var(${sc})` : (k === "emb" ? "var(--purple)" : "var(--grey)");
          fRect.style.strokeDasharray = out > 0.35 ? "7 5" : "";
          fRect.style.opacity = "1";

          n.setAttribute("transform", `translate(0 ${(-16 * (1 - backOut(inn))).toFixed(1)})`);
          n.style.opacity = sm(inn * 3.5);
          n.style.visibility = inn <= 0 ? "hidden" : "visible";
          return;
        }
        f.setAttribute("transform", `translate(0 ${(PEEK * out).toFixed(1)})`);
        f.classList.toggle("is-peeking", out > 0.5);
        fBody.style.opacity = (1 - out).toFixed(3);
        fPeek.style.opacity = sm((out - .35) / .65).toFixed(3);
        fRect.style.fill = out > 0.01 ? mix("--bg", "--card", out) : (k === "emb" ? mix("--bg", "--purplefill", .9) : "var(--bg)");
        fRect.style.strokeDasharray = out > 0.35 ? "4 3" : "";
        fRect.style.opacity = (1 - 0.2 * out).toFixed(3);

        n.setAttribute("transform", `translate(0 ${(-28 * (1 - backOut(inn))).toFixed(1)})`);
        n.style.opacity = sm(inn * 3.5);
        n.style.visibility = inn <= 0 ? "hidden" : "visible";
      });
      const shown = 1 + Math.floor(8.99 * sm((t - SW[1] - .35) / .65));
      this.el.querySelectorAll(".ip-tn").forEach(g => { g.style.opacity = +g.dataset.i < shown ? 1 : 0; });
      const neutral = sm((t - .9) / .35), rl = sm((t - 1.1) / .75), green = sm((t - 1.8) / .35), mv = sm((t - 1.8) / .6);
      $(".ip-zl").style.fill = green > 0 ? mix("--neutralz", "--greenz", green) : mix("--redz", "--neutralz", neutral);
      $(".ip-zr").style.opacity = 1 - neutral; $(".ip-zg").style.opacity = green;
      $(".ip-l0").style.opacity = 1 - neutral; $(".ip-l1").style.opacity = green;
      $(".ip-st0").style.opacity = 1 - green; $(".ip-st1").style.opacity = green;
      const ipE = $(".ip-e");
      if (ipE) ipE.setAttribute("transform", `translate(${(16 * mv).toFixed(1)} ${(-8 * mv).toFixed(1)})`);
      const pts = partial(this.sketch ? RW_SKETCH : RW, rl);
      $(".ip-rw").setAttribute("points", rl > 0 ? pts.join(" ") : "");
      const [a, b] = pts.slice(-2);
      $(".ip-rwh").innerHTML = rl > 0 ? head3(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), "--green") : "";
      $(".ip-rwl").style.opacity = sm((t - 1.5) / .35);
    }
  }

  function partial(path, p) {
    const len = path.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - path[i][0], q[1] - path[i][1]), 0);
    let left = p * len; const pts = [path[0]];
    for (let k = 1; k < path.length; k++) {
      const [x0, y0] = path[k - 1], [x1, y1] = path[k], L = Math.hypot(x1 - x0, y1 - y0);
      if (left <= L) { const f = left / L; pts.push([x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]); break; }
      pts.push(path[k]); left -= L;
    }
    if (pts.length < 2) pts.push([path[0][0], path[0][1] + .01]);
    return pts;
  }

  // Compact 1-row intro diagram for v2 (`data-sketch="1"`):
  // input bytes -> [ Subword Tokenizer (fixed -> RL?) ] -> [ Embedding Table ] -> [ Transformer ] -> output bytes
  class SketchWidget {
    constructor(el) {
      Object.assign(this, { el, mode: 0, t: 0, raf: 0, last: 0, hi: null, mobile: false, pinned: null, userInteracted: false, autoTimer: 0 });
      this.links = {
        tok: el.dataset.linkTok || "#representing-a-tokenizer",
        emb: el.dataset.linkEmb || "#embedding-prediction-hypernetwork",
        rl: el.dataset.linkRl || "#how-could-we-train-a-subword-tokenizer-end-to-end",
      };
      el.innerHTML = `
<div class="ip-top">
  <div class="ip-top-left">
    <div class="ip-seg" role="group" aria-label="Model"><button data-m="0">Subword LLM</button><button data-m="1">Trainable Tokenizer?</button></div>
    <span class="ip-sub"></span>
  </div>
  <span class="ip-hint"></span>
</div>
<div class="ip-wrap"><div class="ip-scroll"></div><div class="ip-fade"></div><div class="ip-scroll-hint">swipe diagram →</div></div>
<div class="ip-inspect" hidden></div>
<div class="ip-tip" hidden></div>`;

      const $ = s => el.querySelector(s);
      el.querySelectorAll(".ip-seg button").forEach(b => b.addEventListener("click", () => {
        this.userInteracted = true; clearTimeout(this.autoTimer); this.autoTimer = 0;
        this.clearInspect();
        this.set({ mode: +b.dataset.m });
      }));
      document.addEventListener("pointerdown", e => {
        if (this.pinned && !el.contains(e.target)) this.clearInspect();
      });

      const sc = $(".ip-scroll"), wrap = $(".ip-wrap");
      const checkScroll = () => wrap.classList.toggle("can-scroll", sc.scrollWidth - sc.clientWidth - sc.scrollLeft > 8);
      this.checkScroll = checkScroll;
      sc.addEventListener("scroll", checkScroll, { passive: true });

      const syncLayout = () => {
        const mob = el.clientWidth > 0 && el.clientWidth < 680;
        const touch = isTouchDevice() || mob;
        $(".ip-hint").textContent = touch ? "Tap any box to inspect" : "Hover any box to inspect";
        if (mob !== this.mobile) { this.mobile = mob; el.classList.toggle("is-mobile", mob); }
        checkScroll();
      };
      new ResizeObserver(syncLayout).observe(el);
      this.mobile = el.clientWidth > 0 && el.clientWidth < 680;
      el.classList.toggle("is-mobile", this.mobile);
      $(".ip-hint").textContent = (isTouchDevice() || this.mobile) ? "Tap any box to inspect" : "Hover any box to inspect";

      this.buildDiagram();
      el.intsPipeline = { set: s => this.set(s) };

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && "IntersectionObserver" in window) {
        this.set({ mode: 0, instant: true });
        const io = new IntersectionObserver(entries => {
          const visible = entries.some(e => e.isIntersecting);
          if (!visible) { clearTimeout(this.autoTimer); this.autoTimer = 0; return; }
          if (this.userInteracted || this.autoTimer) return;
          this.autoTimer = setTimeout(() => {
            this.autoTimer = 0;
            if (this.userInteracted) return;
            io.disconnect();
            this.set({ mode: 1 });
          }, 850);
        }, { threshold: 0.5 });
        io.observe(el);
      } else {
        this.set({ mode: 1, instant: true });
      }
      checkScroll();
    }

    buildDiagram() {
      const el = this.el, $ = s => el.querySelector(s), sc = $(".ip-scroll"), tip = $(".ip-tip");
      const SW_W = 1040, SW_H = 292;
      const box = (x, y, w, h, stroke, fill, body, extra = "") =>
        `<g transform="translate(${x} ${y})"><g ${extra}>${rect(0, 0, w, h, 10, `fill:${fill};stroke:var(${stroke});stroke-width:2`)}${body}</g></g>`;
      const embCells = cells(7, 25).map((v, i) => rect(19 + (i % 5) * 25, 42 + Math.floor(i / 5) * 19, 21, 15, 2, cell(v))).join("");
      const tokBody = head("Subword Tokenizer", "--ink")
        + rect(14, 34, 184, 34, 6, "fill:var(--card);stroke:var(--rule);stroke-width:1.2")
        + text("vocab:", 22, 48, "font-size:10.5px;fill:var(--muted)")
        + text("{aw, berry, str, …}", 22, 62, "font-size:12px", "m")
        + text("BPE, Unigram, …", 106, 92, "font-size:12.5px;fill:var(--muted);text-anchor:middle", "m")
        + arrow([[106, 98], [106, 116]], "--arrow")
        + chips(47, 137, "--grey");
      const tokQ = `<g class="sk-q" transform="translate(106 75)">`
        + `<text x="0" y="38" style="font-size:112px;font-weight:800;fill:var(--green);text-anchor:middle;paint-order:stroke;stroke:var(--bg);stroke-width:12px;stroke-linejoin:round;filter:drop-shadow(0 2px 6px rgba(0,0,0,.16))">?</text></g>`;
      const tfBody = head("Transformer")
        + [0, 1, 2, 3].map(k => rect(20, 38 + k * 16, 120, 10, 4, "fill:var(--bg);stroke:var(--blue);stroke-width:1.5")).join("")
        + arrow([[80, 118], [80, 100]], "--arrow")
        + chips(21, 137, "--grey");
      const inpBody = text("input bytes", 84, 28, "text-anchor:middle", "h") + bytes(13, 62, 15.8, 7.2, 10.5, "--greyink");
      const outBody = text("output bytes", 80, 26, "text-anchor:middle", "h")
        + [["_is", 1], ["_has", .45], [".", .15]].map(([s, v], k) => text(s, 14, 54 + k * 23, "font-size:14px", "m") + rect(64, 41 + k * 23, 82 * v, 14, 2, "fill:var(--greyink)")).join("")
        + text("generated one token at a time", 80, 123, "font-size:10px;font-style:italic;fill:var(--muted);text-anchor:middle");

      const xe = 486 + 80, xt = 672 + 80, xo = 864 + 80;
      this.rwPath = [[xo, 206], [xo, 276], [334, 276], [334, 250]];

      sc.innerHTML = `<svg viewBox="0 0 ${SW_W} ${SW_H}" role="img" aria-label="Subword LLM versus trainable tokenizer with RL">
<rect class="sk-zl" x="210" y="42" width="248" height="206" rx="14"/>
<rect x="468" y="42" width="380" height="206" rx="14" style="fill:var(--bluez)"/>
<rect class="sk-zr" x="210" y="42" width="248" height="206" rx="14" style="fill:none;stroke:var(--red);stroke-width:2.5"/>
<rect class="sk-zg" x="210" y="42" width="248" height="206" rx="14" style="fill:none;stroke:var(--green);stroke-width:2.5"/>
${text("external, fixed", 224, 238, "font-weight:700;font-size:14.5px;fill:var(--red)", "sk-l0")}
${text("trained with RL?", 224, 238, "font-weight:700;font-size:14.5px;fill:var(--green)", "sk-l1")}
${text("trained with backprop", 482, 238, "font-weight:700;font-size:14.5px;fill:var(--bluetext)")}
${arrow([[182, 138], [226, 138]], "--arrow")}
${arrow([[442, 138], [484, 138]], "--arrow")}
${arrow([[648, 138], [670, 138]], "--arrow")}
${arrow([[834, 138], [862, 138]], "--arrow")}
<g class="ip-flow" data-k="tf">${arrow([[xo, 70], [xo, 24], [xt, 24], [xt, 62]], "--blue", 1)}${arrow([[xt, 24], [xe, 24], [xe, 62]], "--blue", 1)}
${text("backprop", (xe + xt) / 2, 16, "font-weight:700;font-size:14.5px;fill:var(--bluetext);text-anchor:middle")}</g>
${box(14, 92, 168, 92, "--greyink", "var(--bg)", inpBody)}
<g transform="translate(228 64)"><g class="ip-panel sk-tok" data-k="tok" data-tip="tok">${rect(0, 0, 212, 150, 10, "fill:var(--bg);stroke:var(--grey);stroke-width:2", "sk-tok-rect")}<g class="sk-tok-body">${tokBody}</g>${tokQ}</g></g>
${box(486, 64, 160, 150, "--purple", mix("--bg", "--purplefill", .9), head("Embedding Table") + embCells, `class="ip-panel" data-k="emb" data-tip="emb"`)}
${box(672, 64, 160, 150, "--blue", mix("--bg", "--bluefill", .9), tfBody, `class="ip-panel" data-k="tf" data-tip="tf"`)}
${box(864, 72, 160, 134, "--greyink", "var(--bg)", outBody)}
<g class="ip-flow" data-k="tok"><polyline class="sk-rw" style="fill:none;stroke:var(--green);stroke-width:2.5;stroke-dasharray:8 6"/><g class="sk-rwh"></g>
${text("reward from the LLM, via RL", (334 + xo) / 2, 269, "font-weight:700;font-size:14.5px;fill:var(--green);text-anchor:middle", "sk-rwl")}</g>
</svg>`;

      const SK_TIPS = {
        tok0: "Fixed vocabulary and splitting algorithm (BPE, Unigram, …), chosen once before training.",
        tok1: "A subword tokenizer trained with RL from the LLM's loss.",
        emb: "One learned vector per vocabulary entry, trained with backprop.",
        tf: "The Transformer LLM backbone, unchanged.",
      };
      el.querySelectorAll("[data-tip]").forEach(p => {
        const k = p.dataset.k;
        const getTip = () => k === "tok" ? (this.mode ? SK_TIPS.tok1 : SK_TIPS.tok0) : SK_TIPS[k];
        let downPt = null, downType = "mouse";
        p.addEventListener("pointerdown", e => { downPt = [e.clientX, e.clientY]; downType = e.pointerType || "mouse"; });
        p.addEventListener("click", e => {
          if (downPt && Math.hypot(e.clientX - downPt[0], e.clientY - downPt[1]) > 6) return;
          const touchLike = downType === "touch" || isTouchDevice() || this.mobile;
          if (!touchLike) return;
          if (this.pinned === k) { this.clearInspect(); return; }
          this.pinned = k;
          this.setHighlight(k);
          const bar = $(".ip-inspect");
          bar.innerHTML = `<span class="ip-inspect-txt">${getTip()}</span><span class="ip-inspect-act"><button type="button" class="ip-inspect-close" aria-label="Close">×</button></span>`;
          bar.hidden = false;
          bar.querySelector(".ip-inspect-close").addEventListener("click", () => this.clearInspect());
        });
        p.addEventListener("pointerenter", e => { if (e.pointerType === "touch" || isTouchDevice()) return; this.setHighlight(k); });
        p.addEventListener("pointermove", e => {
          if (e.pointerType === "touch" || isTouchDevice()) return;
          tip.textContent = getTip();
          tip.hidden = false;
          const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          tip.style.left = Math.max(4, Math.min(x + 14, el.clientWidth - tip.offsetWidth - 4)) + "px";
          tip.style.top = y + 18 + "px";
        });
        p.addEventListener("pointerleave", e => { if (e.pointerType === "touch" || isTouchDevice()) return; tip.hidden = true; if (!this.pinned) this.setHighlight(null); });
      });
    }

    clearInspect() {
      this.pinned = null;
      const bar = this.el.querySelector(".ip-inspect");
      if (bar) bar.hidden = true;
      this.setHighlight(null);
    }

    setHighlight(part) {
      this.hi = part;
      this.el.classList.toggle("has-hi", !!part);
      this.el.querySelectorAll(".ip-panel,.ip-flow").forEach(p => {
        p.classList.toggle("is-hi", !!part && p.dataset.k === part);
      });
    }

    set({ mode, instant }) {
      if (mode === undefined) return;
      this.mode = mode;
      this.el.querySelectorAll(".ip-seg button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.m === mode)));
      this.el.querySelector(".ip-sub").textContent = mode ? "how do we train the tokenizer with RL?" : "tokenizer fixed, LLM trainable";
      const dur = 1.25;
      if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.t = mode ? dur : 0;
        this.render();
        return;
      }
      cancelAnimationFrame(this.raf); this.last = 0;
      const step = now => {
        const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : 0; this.last = now;
        this.t = this.mode ? Math.min(dur, this.t + dt) : Math.max(0, this.t - 2.0 * dt);
        this.render();
        if (this.t !== (this.mode ? dur : 0)) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }

    render() {
      const t = this.t, $ = s => this.el.querySelector(s);
      const fade = sm(t / 0.45);
      const rl = sm((t - 0.25) / 0.7);
      const green = sm((t - 0.45) / 0.45);
      const qPop = cl((t - 0.55) / 0.45);

      $(".sk-zl").style.fill = green > 0 ? mix("--neutralz", "--greenz", green) : mix("--redz", "--neutralz", fade);
      $(".sk-zr").style.opacity = 1 - fade;
      $(".sk-zg").style.opacity = green;
      $(".sk-l0").style.opacity = 1 - fade;
      $(".sk-l1").style.opacity = green;

      const tr = $(".sk-tok-rect");
      tr.style.stroke = green > 0.35 ? "var(--green)" : "var(--grey)";
      tr.style.strokeDasharray = green > 0.35 ? "7 5" : "";
      tr.style.fill = green > 0.01 ? mix("--bg", "--greenfill", 0.35 * green) : "var(--bg)";
      $(".sk-tok-body").style.opacity = (1 - 0.65 * green).toFixed(3);

      const q = $(".sk-q");
      q.style.opacity = sm(qPop * 2.4);
      const s = 0.6 + 0.4 * backOut(qPop);
      q.setAttribute("transform", `translate(106 75) scale(${s.toFixed(3)})`);

      const pts = partial(this.rwPath, rl);
      $(".sk-rw").setAttribute("points", rl > 0 ? pts.join(" ") : "");
      const [a, b] = pts.slice(-2);
      $(".sk-rwh").innerHTML = rl > 0 ? head3(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), "--green") : "";
      $(".sk-rwl").style.opacity = sm((t - 0.5) / 0.4);
    }
  }

  function boot() {
    if (!document.getElementById("ints-pipeline-css")) { const s = document.createElement("style"); s.id = "ints-pipeline-css"; s.textContent = CSS; document.head.appendChild(s); }
    document.querySelectorAll(".ints-pipeline:not([data-ready])").forEach(el => {
      el.dataset.ready = "1";
      if (el.dataset.sketch === "1") new SketchWidget(el);
      else new Widget(el);
    });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
