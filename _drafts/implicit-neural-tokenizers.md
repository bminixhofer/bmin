---
layout: distill
title: Implicit Neural Tokenizers
description: Neural Surrogates for Subword Tokenizers
giscus_comments: false
date: 2026-12-03
image: ""

toc:
  - name: Jointly Adapting the LLM and the Tokenizer
  - name: The Tokenizer Space
  - name: Representing a Tokenizer
  - name: How does End-to-End Training Work?
    subsections:
      - name: Embedding Prediction Hypernetwork
  - name: Subsuming Tokenizer Transfer
  - name: Conclusion

_styles: >
  @import url("https://fonts.googleapis.com/css2?family=Noto+Sans+Mono&family=Noto+Sans+Thai&display=swap");
  table.ints-res{width:auto !important;border-collapse:collapse;font-size:15px;margin:8px 0 4px;font-variant-numeric:tabular-nums}
  table.ints-res th, table.ints-res td{padding:4px 12px;text-align:right;border-bottom:1px solid var(--global-divider-color)}
  table.ints-res th:first-child, table.ints-res td:first-child{text-align:left;padding-left:0}
  table.ints-res thead th{font-weight:400;font-size:13px;color:var(--global-text-color-light)}
  table.ints-res thead tr:first-child th{font-weight:700;font-size:14px;color:var(--global-text-color);border-bottom:0;text-align:center}
  table.ints-res .k{font-size:13px;color:var(--global-text-color-light)}
  .ints-note{font-size:14px !important;color:var(--global-text-color-light) !important}
---


Every frontier LLM still processes text through a subword tokenizer (typically some variant of [BPE](https://aclanthology.org/P16-1162/) or [Unigram](https://aclanthology.org/P18-1007/)) that is built once before training starts. Since the tokenizer is an external module, it is not easy to adapt later,<d-footnote>This motivated a whole line of work on tokenizer transfer, e.g. <a href="https://aclanthology.org/2022.naacl-main.293/">WECHSEL</a>, <a href="https://aclanthology.org/2023.emnlp-main.829/">FOCUS</a>, and <a href="https://arxiv.org/abs/2405.07883">ZeTT</a>.</d-footnote> and not necessarily well suited to every task the LLM is assigned to solve. Famously, many LLM quirks trace back to the tokenizer: for example models that cannot spell or count the *r*'s in *strawberry*, non-English languages paying a 'token tax`, and completions that break when a prompt ends halfway through a token or ends with whitespace.

Perhaps the most promising option in recent years has been to replace subword tokenization with byte-level **Latent Tokenization Language Models (LTLMs)** such as [DTP](https://aclanthology.org/2023.acl-long.353/), [BLT](https://aclanthology.org/2025.acl-long.453/), [H-Net](https://openreview.net/forum?id=ZbfLR9NbNF), and [Bolmo](https://arxiv.org/abs/2512.15586). These models operate over raw UTF-8 bytes, pool them into latent *patches* inside the network, run a global Transformer over these pooled patches, and then finally depool back to bytes. LTLMs are exciting, particularly since they can allow learning tokenization end-to-end through a next-byte prediction loss, as in DTP and H-Net. However, they also come with a new set of drawbacks: current LTLMs are not always ahead of subword models on general tasks, potentially harder to scale, and it is very unclear whether they can be served efficiently on today's hardware.<d-footnote>Because an LTLM's hierarchical structure creates two or more sequences of hidden states with different lengths for every example, existing inference stacks are ill-equipped to serve them efficiently. It is not clear whether this is just an issue with the current inference software (i.e., whether there exist algorithms that could serve LTLMs efficiently on today's hardware), or whether LTLMs still need changes to the architecture, or in the worst case even inference hardware, to make them work efficiently.</d-footnote> This last problem in particular is far from solved, and it is likely what keeps LTLMs from gaining traction.

So, currently the field looks binary: a frozen subword tokenizer that is easy to serve, or a hierarchical byte-level model that learns tokenization end-to-end but is hard to serve and potentially harder to scale. However, LTLMs like H-Net and DTP in fact bundle two ideas together: (i) **changing the backbone into a hierarchy from bytes to latent tokens** and (ii) **making tokenization trainable**. While (i) is what causes the inference problem, (ii) is what addresses the rigidity at the core of many of the problems with subword tokenizers. In current subword LLMs, this rigitdy means that we have to usually have to choose a set of tradeoffs that makes pretraining maximally efficient (i.e., performing very well on general English text); the downside is that specialized domains and other languages get left behind.

**Implicit Neural Tokenizers (INTs)** decouple (i) and (ii). An INT is a neural surrogate for a subword tokenizer that makes tokenization trainable end-to-end without changing the backbone LLM architecture. Concretely, it is a neural network pretrained on existing subword tokenizers to map each one to an embedding vector $$e$$, and able to reconstruct a complete tokenizer back from any $$e$$. You can think of it as a 'Tokenizer2Vec', analogous to [Word2Vec](https://arxiv.org/abs/1301.3781)! Starting from any pretrained LLM's tokenizer, training can now move $$e$$ continuously through tokenizer space alongside the model's weights, and the system becomes fully neural from bytes to bytes. Once training finishes, the learned tokenizer is materialised back into a static subword tokenizer, so the LLM keeps the serving properties of a standard subword LLM.

<div class="ints-pipeline l-page" data-link-space="#the-tokenizer-space" data-link-vocab="#representing-a-tokenizer" data-link-tok="#representing-a-tokenizer" data-link-emb="#embedding-prediction-hypernetwork" data-link-rl="#how-does-end-to-end-training-work"></div>

We'll start by looking at what happens when the tokenizer adapts alongside an LLM. The rest of the post looks into how an INT LLM works piece by piece; clicking any part of the figure above jumps straight to its section.

# Jointly Adapting the LLM and the Tokenizer

Making a subword tokenizer trainable is most immediately useful when adapting an *existing* pretrained LLM: every weight in the network already adapts during fine-tuning or retrofitting, so why shouldn't the tokenizer adapt alongside it? There is a catch though: a pretrained LLM has seen trillions of tokens under its original tokenizer, creating a deep *local minimum* around it. We test whether joint training of the language model and the tokenizer can overcome this local minimum through experiments on Llama-3.2-1B and Qwen3-1.7B across four tasks where we expect different optima:

- **Character understanding** ([CUTE](https://aclanthology.org/2024.emnlp-main.177/)): spelling and character manipulation inside words, where subword tokens hide individual letters.
- **Maths** ([GSM-Hard](https://arxiv.org/abs/2211.10435)): arithmetic where multi-digit tokens can cause problems with digit-by-digit calculation.
- **Long context** ([OOLONG](https://openreview.net/forum?id=HmhG2Hl8G8) with noise): answering questions over long English documents interleaved with distractor text to test whether the tokenizer compresses the irrelevant distractor information without explicit pressure to do so.
- **Code** ([HumanEval-FIM](https://arxiv.org/abs/2207.14255)): fill-in-the-middle Python completion where cutting at an arbitrary character often lands inside a token, triggering the [Prompt Boundary Problem](https://openreview.net/forum?id=zGej22CBnS).

In every setting, we compare fine-tuning for 2,000 steps with the model's original tokenizer fixed<d-footnote>For fairness, the fixed-tokenizer baseline also uses the embedding prediction hypernetwork (described below) rather than static embeddings; in practice, this generally performs better than static embeddings.</d-footnote> against replacing it with an INT initialised at that same tokenizer and trained jointly with the LLM.

<div class="ints-trajectory l-page" data-src="/assets/json/ints/trajectory/"></div>

Starting from the exact same point in tokenizer space, each task pushes the tokenizer somewhere different, escaping the local minimum around its pretrained tokenizer! On character understanding, the tokenizer collapses to nearly byte-level early in training so every letter is its own token. On maths, Llama's tokenizer shifts from chunks of up to three digits to one token per digit. On long context, the tokenizer merges the irrelevant filler into longer tokens, packing more bytes into each token so the model wastes less context and compute on noise. And on code, Llama's vocabulary shrinks from 128k down to 19k tokens: shorter tokens make it less likely that a cut lands inside one, alleviating the Prompt Boundary Problem, while staying well above byte level so the LLM is not dragged too far from its pretrained tokenization.

<table class="ints-res">
<thead>
<tr>
<th></th>
<th colspan="2">Llama-3.2-1B</th>
<th colspan="2">Qwen3-1.7B</th>
</tr>
<tr>
<th>Task</th>
<th>fixed</th>
<th>learned</th>
<th>fixed</th>
<th>learned</th>
</tr>
</thead>
<tbody>
<tr>
<td>Character understanding <span class="k">acc.</span></td>
<td>76.3</td>
<td><b>92.1</b></td>
<td>81.2</td>
<td><b>92.3</b></td>
</tr>
<tr>
<td>Long context <span class="k">acc.</span></td>
<td>70.7</td>
<td>70.6</td>
<td>75.9</td>
<td><b>78.0</b></td>
</tr>
<tr>
<td>Maths <span class="k">exact match</span></td>
<td>14.0</td>
<td><b>22.6</b></td>
<td><b>44.6</b></td>
<td>42.4</td>
</tr>
<tr>
<td>Code <span class="k">pass@1</span></td>
<td>20.3</td>
<td><b>32.5</b></td>
<td>26.1</td>
<td><b>41.2</b></td>
</tr>
</tbody>
</table>

<p class="ints-note">Mean over three seeds; bold where a score is ahead by more than two standard errors of the difference.</p>

Overall, the learned tokenizer comes out ahead in task score in six of the eight settings. On Llama's long-context task the two are tied, and on maths with Qwen the fixed tokenizer is slightly ahead. This is a nice sanity check, since Qwen's original tokenizer *already* splits numbers into single digits, so we would expect no headroom from changes to the tokenizer here.

# The Tokenizer Space

Before getting into the internals of an INT, it's worth asking: why hasn't learning a subword tokenizer end-to-end already been done?

Let's compare the problem to latent tokenization. In an LTLM, there is no explicit vocabulary. The LTLM only predicts token *boundaries* on the input string, and the vocabulary, the set of possible spans between boundaries, remains implicit. Even on a 10,000-byte string there are about $$10^{3{,}010}$$ possible boundary assignments, which is large, but local and sequential.<d-footnote>We can also usually obtain signal that decomposes along the sequence in some way, like in H-Net and <a href="https://openreview.net/forum?id=0rXBwsTWDB">Dauncey et al.</a>'s work.</d-footnote> Learning a static subword tokenizer end-to-end is much harder because you also have to represent and search over the vocabulary itself. Even for a modest vocabulary of 32,000 tokens of length at most 4 bytes, there are roughly $$10^{178{,}039}$$ possible vocabularies, and no clear way to assign credit to individual sampled tokens.<d-footnote>Specifically, C(256 + 256<sup>2</sup> + 256<sup>3</sup> + 256<sup>4</sup>, 32,000) ≈ 1.07 × 10<sup>178,039</sup>, compared to 2<sup>9,999</sup> ≈ 10<sup>3,010</sup> boundary assignments on a 10,000-byte string (since the final boundary is fixed).</d-footnote> Prior work sidestepped this by restricting the search to selecting among [13 pre-defined tokenizers](https://openreview.net/forum?id=syvdPYbdTI).

INTs explore the space between 13 hand-picked choices and $$>10^{100{,}000}$$ unconstrained vocabularies. Rather than searching blindly over arbitrary sets of byte strings, we first build a continuous **prior over useful tokenizers**. Every pair $$(\theta, e)$$ defines a tokenizer in the INT's *tokenizer space*. We train a single neural network $$\theta$$ to emulate 1,000 existing subword tokenizers at once: the 772 most-liked distinct text tokenizers on the Hugging Face Hub,<d-footnote>After filtering out degenerate and behaviourally duplicate tokenizers.</d-footnote> plus 228 monolingual tokenizers from [Goldfish](https://arxiv.org/abs/2408.10441) to broaden language coverage. Each tokenizer gets a 64-dimensional embedding $$e$$, learned jointly with $$\theta$$. The INT network is trained to reproduce both its vocabulary and the way it splits text.

<div class="ints-space l-page" data-src="/assets/json/ints/space.json"></div>

Once $$\theta$$ is trained, fixing it leaves a 64-dimensional *tokenizer embedding space* of $$e$$ vectors. Each of the 1,000 reference embeddings closely reproduces its original tokenizer and can act as a neural drop-in replacement for the LLM's subword tokenizer.<d-footnote>See Appendix B in the paper for details.</d-footnote> We find that in practice, even though there is no explicit term to encourage this, the tokenizer embedding space allows smooth **interpolation** between vocabularies rather than jumping discretely as well as **generalisation** to new tokenizers.<d-footnote>See Appendix I in the paper for details.</d-footnote> End-to-end training searches this space, starting at the LLM's tokenizer (both Llama-3.2 and Qwen3 are among the 1,000 reference tokenizers).

# Representing a Tokenizer

A bit more formally, a subword tokenizer is a pair $$(\mathcal{V}, T)$$: a finite vocabulary of byte strings and a tokenization function that maps any byte sequence to tokens in that vocabulary. Given a tokenizer embedding $$e$$, the INT reconstructs both parts, $$F_\theta(e) \approx \mathcal{V}$$ and $$G_\theta(e) \approx T$$, from output heads on a small backbone neural network.<d-footnote>One of the fun parts of this project was designing this network, since its recurrent state has to be extremely compact for branching BFS reconstruction to be fast enough (a Transformer KV cache would bottleneck on state copies). We therefore use a GRU projected down into a tiny 64-dimensional state, paired with SwiGLU MLPs and shared per-layer embeddings (Appendix D.1 in the paper).</d-footnote>

The vocabulary $$F_\theta(e)$$ is reconstructed by breadth-first search (BFS) over its prefix trie. Starting from the 256 single bytes, the network looks at each prefix reached so far and two heads predict (i) which next bytes extend that prefix in the trie and (ii) whether an interior node is itself a token.<d-footnote>Leaves of the prefix trie are always tokens, so only interior nodes are labelled by the token head. That makes the mapping from edge and token predictions to vocabularies one-to-one, which is needed to define a proper probability distribution over vocabularies. A small head on <em>e</em> also classifies the tokenizer's text normaliser (such as NFKC), so <em>e</em> characterises the entire tokenizer.</d-footnote> BFS follows every predicted extension depth by depth until none remain, and the tokens found along the way form the vocabulary. You can watch the BFS and interpolate between the vocabulary of GPT-2 and XLM-R below.

<div class="ints-bfs l-page" data-src="/assets/json/ints/reconstruct/"></div>

For the tokenization function $$G_\theta(e)$$, we introduce a new formulation we call **Uni-context-gram**, building on Unigram. Plain Unigram stores a scalar score $$s(t)$$ for every token and picks the segmentation whose token scores add up highest. Uni-context-gram keeps this additive form, but changes the score of a candidate token $$t$$ starting at byte position $$j$$ to a scalar score (like Unigram) *plus* a bilinear context term $$k_1(t, e)^\top k_2(x_{<j}, e)$$ between a *feature vector* for $$t$$ and a *context vector* for the bytes $$x_{<j}$$ preceding it.

The context term lets Uni-context-gram represent essentially arbitrary subword tokenizers (including, most importantly, BPE), which Unigram cannot.<d-footnote>Consider a tiny BPE tokenizer with vocabulary {<code>a</code>, <code>b</code>, <code>aa</code>, <code>ba</code>} that merges (<code>a</code>, <code>a</code>) before (<code>b</code>, <code>a</code>), so <code>ba</code> maps to (<code>ba</code>) while <code>baaa</code> maps to (<code>b</code>, <code>aa</code>, <code>a</code>). Unigram would need <em>s</em>(<code>ba</code>) &gt; <em>s</em>(<code>b</code>) + <em>s</em>(<code>a</code>) for <code>ba</code>, yet <em>s</em>(<code>b</code>) + <em>s</em>(<code>aa</code>) + <em>s</em>(<code>a</code>) &gt; <em>s</em>(<code>ba</code>) + <em>s</em>(<code>aa</code>) for <code>baaa</code>, which cancels to the exact opposite inequality. In the paper, we prove that with a large enough context dimension (<em>c</em> ≥ |<em>V</em>|), Uni-context-gram expresses <strong>exactly</strong> the class of <em>prefix-consistent</em> tokenization functions—meaning any tokenizer where truncating a canonical tokenization at a token boundary yields the canonical tokenization of the truncated prefix. That covers BPE, <a href="https://aclanthology.org/N19-1423/">WordPiece</a>, and Unigram in their standard forms under one unified model.</d-footnote>

In practice, $$k_2(x_{<j}, e)$$ is read from the longest suffix of $$x_{<j}$$ that is in the vocabulary. Every quantity ($$s$$, $$k_1$$, $$k_2$$) is therefore predicted per vocabulary token from extra heads on the same backbone network used for the vocabulary BFS, so reconstructing the tokenization function costs almost nothing extra. Importantly, tokenizing text after reconstruction also requires no neural network, only Viterbi decoding,<d-footnote>Because <em>k</em><sub>2</sub>(<em>x</em><sub>&lt;<em>j</em></sub>, <em>e</em>) depends only on the raw input bytes preceding position <em>j</em>—not on how those bytes were segmented—the score of each candidate token span is independent of earlier segmentation choices, so standard exact Viterbi decoding applies directly.</d-footnote> since we can cache the scores!

<div class="ints-ucg l-page" data-src="/assets/json/ints/reconstruct/"></div>

# How does End-to-End Training Work?

Reconstructing a vocabulary and choosing a segmentation both involve discrete decisions: a string is either in $$\mathcal{V}$$ or not, and a text is split one way or another. To obtain gradients for $$e$$ through those discrete choices, we treat the tokenizer as a stochastic policy and train it with policy gradients through reinforcement learning.

At each step, we sample a batch of tokenizers from a Gaussian $$\mathcal{N}(\mu, \Sigma)$$ around the current tokenizer embedding, starting at the tokenizer $$\mu_{\text{ref}}$$ that the LLM was pretrained with. We run the LLM on the batch as each sampled tokenizer splits its texts into token sequences $$\tau$$, and score each sample by the log ratio of the LLM's total sequence loss (summed NLL) under the original tokenizer to its loss under the sampled tokenizer on the same texts:<d-footnote>Because the baseline is evaluated on the exact same text and the loss is the total sequence NLL, the byte count cancels in the ratio—no conversion to bits-per-byte is needed. The log ratio is also more stable than a raw difference between the two losses, since it is invariant to multiplicative differences in loss scale across texts of different length and difficulty.</d-footnote>

$$
R(\tau, \mathcal{V}) = \log \frac{\mathcal{L}_{\text{LM}}(\tau^{\text{ref}}, \mathcal{V}^{\text{ref}})}{\mathcal{L}_{\text{LM}}(\tau, \mathcal{V})}.
$$

The mean and covariance $$(\mu, \Sigma)$$ are then updated with a natural policy gradient,<d-footnote>Specifically, <a href="https://dl.acm.org/doi/10.1145/1830483.1830557">xNES</a>; you can think of this as REINFORCE, where we can do a little better than usual since our policy is Gaussian.</d-footnote> while the LLM and the embedding hypernetwork train by ordinary backpropagation on those same losses.

In general, making BFS edge/token decisions and segmentations stochastic (via a temperature $$\beta > 0$$) lets the policy gradient update the INT backbone weights $$\theta$$ alongside $$e$$, exploring the full tokenizer space. In practice, deterministic reconstruction ($$\beta \to 0$$) has lower variance, so for most experiments we keep $$\theta$$ fixed at $$\theta_0$$ and RL searches the 64-dimensional embedding space.<d-footnote>Sampling is also an option; see Appendix J in the paper.</d-footnote> The coloured dots in the [results figure](#jointly-adapting-the-llm-and-the-tokenizer) are the sampled embeddings $$e_i$$ at each step, and the curve traces $$\mu$$.

One important aspect of end-to-end training is the geometry of the embedding space: moving some Euclidean distance in $$e$$<d-footnote>For example, sampling from an isotropic Gaussian around the current tokenizer embedding.</d-footnote> does *not* necessarily change how the current task's text is tokenized. A direction in embedding space might mostly affect Cyrillic or Thai tokens, doing almost nothing on English code and leaving RL on a flat reward landscape. To fix this, we fit a small ridge regression on a sample of the task's texts before training, mapping embedding offsets near $$\mu_{\text{ref}}$$ to actual token-boundary changes, and initialise $$\Sigma$$ to put exploration mass along directions that *actually move boundaries on the task*.<d-footnote>See Appendix G in the paper for details.</d-footnote>

Since tokenizer reconstruction for step $$t$$ overlaps with the previous step's update, and each sampled tokenizer processes its own slice of the batch, the only real overhead over standard fixed-tokenizer fine-tuning at the same batch size is the extra forward pass under the original tokenizer for the baseline. Training therefore takes roughly $$4/3$$ of the standard subword LLM compute (one extra forward pass alongside a forward and backward pass).

## Embedding Prediction Hypernetwork

Changing the tokenizer every step creates an obvious problem: every sampled tokenizer has its own vocabulary, so the LLM cannot keep a fixed lookup table of input and output embeddings. Instead, we use an embedding prediction hypernetwork (EPHN) $$f_\phi$$ to predict an embedding for every token in the reconstructed vocabulary.

<div class="ints-hypernet l-page"></div>

I have been trying to make EPHNs a thing for a while. In my earlier work on [Zero-Shot Tokenizer Transfer (ZeTT)](https://arxiv.org/abs/2405.07883) and [Approximate Likelihood Matching (ALM)](https://arxiv.org/abs/2503.20083), we used a small Transformer hypernetwork to predict new token embeddings from their decomposition under the original tokenizer. In our case, however, sampling multiple tokenizers at every step means we need to predict embeddings for every token of every sampled vocabulary, which makes a Transformer EPHN too slow. We therefore switch to a much lighter architecture built on [Hash Embeddings](https://proceedings.neurips.cc/paper_files/paper/2017/file/f0f6ba4b5e0000340312d33c212c3ae8-Paper.pdf): for any token $$t$$, it is split into pieces using the original tokenizer, anchored on the mean of those original embeddings, and adjusted with a learned correction based on hashed prefix n-grams of those pieces plus per-piece lookup tables.<d-footnote>Although hash embeddings were introduced a while ago, they have seen a recent resurgence for token n-gram embeddings—for example via DeepSeek's <a href="https://aclanthology.org/2026.acl-long.226/">Engram</a> module and <a href="https://arxiv.org/abs/2601.21204">LongCat-Flash-Lite</a>. Our hash hypernetwork follows this trend.</d-footnote> After training, the hypernetwork can be run a final time to materialise the embedding table for the final vocabulary, and then discarded.

# Subsuming Tokenizer Transfer

INTs can also be used to improve on the capability--efificency Pareto front on a domain. Usually, improvements on this front could be attained via tokenizer transfer in a three-step pipeline: (i) train a new subword tokenizer on a corpus of the target domain, (ii) heuristically initialise (or predict) embeddings for the new vocabulary, and (iii) continue training the LLM to adapt to it.

With an INT, all three steps collapse into a single end-to-end training run simply by adding a compression term to the reward (where $$|\tau|$$ is the sequence length in tokens):

$$
R'(\tau, \mathcal{V}) = \log \frac{\mathcal{L}_{\text{LM}}(\tau^{\text{ref}}, \mathcal{V}^{\text{ref}})}{\mathcal{L}_{\text{LM}}(\tau, \mathcal{V})} + \lambda \log \frac{|\tau^{\text{ref}}|}{|\tau|}.
$$

We tested this on Qwen3-1.7B on transfer to Greek, Korean, Turkish, and Hebrew, comparing end-to-end INT training against manual transfer to a purpose-trained BPE tokenizer for each language. Drawing on the first ingredient from my [earlier post on language model retrofitting](/retrofitting/)—**self-distillation**—both runs train the LLM (with LoRA) and hypernetwork via pure cross-tokenizer distillation from the original model using [Approximate Likelihood Matching (ALM)](https://arxiv.org/abs/2503.20083) rather than plain next-token prediction, which preserves the model's existing capabilities much better.

<div class="ints-transfer l-page" data-src="/assets/json/ints/transfer.json"></div>

End-to-end training with an INT more than halves tokens per byte on average—coming close to purpose-trained BPE tokenizers without ever running a separate tokenizer-training step—at the same downstream accuracy<d-footnote>Mean accuracy across Belebele, Global-MMLU, and INCLUDE.</d-footnote> (49.7 vs. 49.4, compared to 51.2 for the original model).

The right-hand panel highlights another point, which connects directly to the second retrofitting ingredient: **architecture-space graduality**. What happens if we swap Qwen3's original tokenizer *back in* after training? Manual transfer replaces the tokenizer in one abrupt jump, and loses 8 points on average (up to 15 points on Greek) when switched back. The INT, by contrast, starts at Qwen3's tokenizer and moves away gradually, exposing the LLM to a whole spectrum of intermediate tokenizations. This graduality appears to result in a substantially less destructive procedure, letting the model retain almost all of its accuracy under the original tokenizer. In a sense, the INT gets architecture-space graduality for free, letting optimisation pick the gradual path through tokenizer space itself.

# Conclusion

With INTs, we aimed to show that text tokenizers do not have to be either an external subword tokenizer or a latent boundary prediction module. The INT + LLM combination puts one data point in between. I'm very excited to see additional points in this space! INTs are already useful to keep the standard subword Transformer and its serving stack, while making the tokenizer itself trainable end-to-end. I believe there are many ways to improve them further. For example, replacing the single sequence-level reward scalar with denser credit assignment, and relaxing the dependence on a prior shaped by 1,000 existing tokenizers. Outside text, other modalities stuck with external tokenizers (such as audio) seem like natural places to try the same idea. Personally, I am also quite excited by the unified neural representation of tokenizers that INTs provide. This unified representation could be useful to methods that interact with the tokenizer ecosystem (such as tokenizer transfer and cross-tokenizer distillation) where it could replace methods tuned to specific tokenization algorithms with methods over INTs that can represent arbitrary prefix-consistent tokenizers.

Our code, trained INTs, and paper with full details are public.

[Paper] · [Code] · [Models]

<script src="/assets/js/ints/pipeline.js"></script>
<script src="/assets/js/ints/trajectory.js"></script>
<script src="/assets/js/ints/space.js"></script>
<script src="/assets/js/ints/reconstruct.js"></script>
<script src="/assets/js/ints/hypernet.js"></script>
<script src="/assets/js/ints/transfer.js"></script>
