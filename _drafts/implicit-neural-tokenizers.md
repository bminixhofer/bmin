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

Frontier LLMs still use a subword tokenizer (often a variant of [BPE](https://aclanthology.org/P16-1162/) or [Unigram](https://aclanthology.org/P18-1007/)) to convert text into tokens. The subword tokenizer — being an external, non-neural component — is typically created once ahead of LLM pretraining and then kept unchanged. The tokenizer design tradeoffs are therefore chosen for pretraining (usually on general English text), optimising for maximal efficiency of this stage. This comes at the expense of other domains and languages, and has motivated a whole line of work on manually adapting the tokenizer later to achieve a set of tradeoffs better suited to the intended LLM use case.<d-footnote>Methods for tokenizer transfer, e.g. <a href="https://aclanthology.org/2022.naacl-main.293/">WECHSEL</a>, <a href="https://aclanthology.org/2023.emnlp-main.829/">FOCUS</a>, and <a href="https://arxiv.org/abs/2405.07883">ZeTT</a>.</d-footnote> We just released **Implicit Neural Tokenizers (INTs)** ([paper], [code], [models]) to make the subword tokenizer a neural module that is trainable end-to-end alongside the LLM instead.

INTs share a goal with **Latent Tokenization Language Models (LTLMs)** such as [DTP](https://aclanthology.org/2023.acl-long.353/), [BLT](https://aclanthology.org/2025.acl-long.453/), [H-Net](https://openreview.net/forum?id=ZbfLR9NbNF), and [Bolmo](https://arxiv.org/abs/2512.15586). LTLMs also aim to remove the external subword tokenizer module and ideally<d-footnote>Not every LTLM architecture allows end-to-end training, but DTP, H-Net, and <a href="https://openreview.net/forum?id=0rXBwsTWDB">Dauncey et al.</a>'s method do.</d-footnote> make tokenization trainable end-to-end. However, at the same time, LTLMs convert the LLM backbone to a hierarchical model over bytes and latent tokens. INTs enable end-to-end learnable tokenization without the hierarchical backbone. This is attractive primarily since the hierarchy inherent to LTLMs makes serving difficult,<d-footnote>Existing inference stacks are ill-equipped to serve LTLMs efficiently because of the <b>batching problem</b>: in the case of batches of size greater than one, we need to decide between either batching on the outer sequence (bytes), and having batches of variable size over latent tokens, or to batch on latent tokens and create variable-size batches over bytes; both are problematic. It is not clear whether there exist algorithms that could solve the batching problem of current LTLMs for today's hardware, or whether LTLMs still need changes to the architecture and/or inference hardware to serve them efficiently.</d-footnote> and keeping the subword LLM backbone maintains its proven effectiveness in capabilities and scalability.

INTs are neural surrogates for subword tokenizers. They have the same API as subword tokenizers, consisting of a vocabulary and a tokenization function to split text into tokens. However, instead of being defined by a list of strings for the vocabulary and a merge list (BPE) or a set of scores (Unigram) for the tokenization function, INTs define a subword tokenizer by an embedding vector $$e$$. We train INTs to jointly learn vectors $$e$$ and parameters $$\theta$$ to reconstruct the corresponding tokenizer over 1,000 existing subword tokenizers from the Hugging Face Hub. Starting from any pretrained LLM's tokenizer, we can drop in an INT as the replacement (needing only changes to the way we compute the LLM's embeddings, for which we will use an [**embedding prediction hypernetwork**](#embedding-prediction-hypernetwork), which we'll discuss later). We can then train the LLM and the tokenizer together by moving $$e$$ through the tokenizer embedding space via an RL reward and updating the LLM parameters as usual via backpropagation. Once training finishes, we can materialise the INT back to a regular (non-neural) subword tokenizer, so serving is identical to serving a standard subword LLM. See below how an INT can replace the original subword tokenizer, and click on any part to jump straight to its section!

<div class="ints-pipeline l-page" data-link-space="#the-tokenizer-space" data-link-vocab="#representing-a-tokenizer" data-link-tok="#representing-a-tokenizer" data-link-emb="#embedding-prediction-hypernetwork" data-link-rl="#how-does-end-to-end-training-work"></div>

We'll start by looking at what happens when we let a pretrained LLM decide how to adapt its tokenizer across four different tasks, and then go through how INTs work piece by piece.

# Jointly Adapting the LLM and the Tokenizer

For pretraining, the LLM's original subword tokenizer is probably already not a bad choice, since this is what it is primarily designed for.<d-footnote>At least as far as static subword tokenizers go, which INTs also are. Dynamic tokenization, as in LTLMs, may still have headroom.</d-footnote> Making the tokenizer trainable is therefore most immediately useful when adapting a pretrained LLM to a specific use case. This is the setting we experiment in: we let the tokenizer of Llama-3.2-1B and Qwen3-1.7B adapt together with the LLM on four tasks where we expect tokenization to make a difference:

- **Character understanding** ([CUTE](https://aclanthology.org/2024.emnlp-main.177/)): spelling and character manipulation inside words, where subword tokens hide individual letters, such as in the famous 'how many r's are there in "strawberry"?'.
- **Maths** ([GSM-Hard](https://arxiv.org/abs/2211.10435)): arithmetic, where individual digits are important.
- **Long context** ([OOLONG](https://openreview.net/forum?id=HmhG2Hl8G8) with noise): answering questions over long English documents interleaved with distractor text to test whether the tokenizer compresses the irrelevant distractor information without explicit pressure to do so.
- **Code** ([HumanEval-FIM](https://arxiv.org/abs/2207.14255)): fill-in-the-middle Python completion where cutting at an arbitrary character often lands inside a token, triggering the [Prompt Boundary Problem](https://openreview.net/forum?id=zGej22CBnS).

In every setting, we compare conventional fine-tuning for 2,000 steps with the model's original tokenizer fixed<d-footnote>For fairness, the fixed-tokenizer baseline also uses the embedding prediction hypernetwork (described below) rather than static embeddings; in practice, this generally performs better than static embeddings.</d-footnote> against replacing it with an INT initialised at the same tokenizer and then trained jointly with the LLM. See below how the INT embedding moves through the embedding space, and how its vocabulary size, compression rate, and task score change over time.

<div class="ints-trajectory l-page" data-src="/assets/json/ints/trajectory/"></div>

Starting from the same tokenizer embedding $$e$$, each task moves the tokenizer in a very different direction! On character understanding, the tokenizer converges to nearly byte-level early in training so every letter is its own token. On maths, Llama's tokenizer shifts to make every digit its own token. In contrast, on the long context task the tokenizer learns to increase compression by merging irrelevant filler into longer tokens. On code, Llama's vocabulary shrinks from 128k down to 19k tokens: shorter tokens make it less likely that a cut lands inside a token (helping with the Prompt Boundary Problem), while still staying well above byte level so the LLM does not have to move too far from its pretrained tokenization.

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
<td>70.8</td>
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

Overall, the learned tokenizer improves task performance in six of the eight settings, with substantial gains even though both models have seen trillions of tokens under their original tokenizers. On Llama's long-context task the two are tied, and on maths with Qwen the fixed tokenizer is slightly ahead (here, Qwen's original tokenizer already splits numbers into single digits, so we did not expect improvements).

# The Tokenizer Space

Why hasn't learning a subword tokenizer end-to-end already been done? The key problem is the discreteness of the tokenizer: an item is either in the vocabulary, or it isn't, and a token boundary either exists after a character, or does not exist. This makes it hard to obtain gradient signal: the tokenization step is not differentiable, so we can't just backpropagate. This problem exists in LTLMs as well, but there are tricks to still obtain a gradient.<d-footnote>Either through stochastic reparametrisation (DTP), incorporating the continuous boundary probabilities in the forward pass (H-Net), or Reinforcement Learning (Dauncey et al.).</d-footnote> However, LTLMs have it easier: they only learn the tokenization function (where to place boundaries), and do not learn an explicit vocabulary. Every placed boundary conceivably has some impact on the task performance, so it does not seem too difficult to learn. On the other hand, we can have on the order of thousands to hundreds of thousands of strings in the vocabulary, and it is quite hard to tell which of those were useful, or even relevant, for any particular example! This means credit assignment is much harder for vocabularies, making them difficult to learn end-to-end.

INTs address this problem by first building a continuous **prior over useful tokenizers**. We train a single neural network with parameters $$\theta$$ to emulate 1,000 existing subword tokenizers. Each tokenizer gets a 64-dimensional embedding $$e$$, and the model is tasked with jointly learning $$e$$ and $$\theta$$ to best reconstruct every one of the 1,000 tokenizers from its embedding (this includes separate ways to construct the vocabulary and the tokenization function, which we'll look at in a second). For now, the key takeaway is that INTs put subword tokenizers into a continuous embedding space, which suddenly makes it possible to make incremental changes and to effectively optimise over the (fundamentally discrete) tokenizers! You can look at the tokenizer embedding space that our 1,000 reference tokenizers give rise to below.

<div class="ints-space l-page" data-src="/assets/json/ints/space.json"></div>

Each of the 1,000 reference embeddings closely reproduces its original tokenizer.<d-footnote>See Appendix B in the paper for details.</d-footnote> We find that in practice, even though there is no explicit term to encourage this, the tokenizer embedding space allows smooth **interpolation** between vocabularies rather than jumping discretely as well as **generalisation** to new tokenizers.<d-footnote>See Appendix I in the paper for details.</d-footnote> End-to-end training then searches this space, starting at the point $$e$$ corresponding to the tokenizer the LLM used for pretraining.<d-footnote>Both Llama-3.2 and Qwen3 are among the 1,000 reference tokenizers.</d-footnote>

# Representing a Tokenizer

A bit more formally, a subword tokenizer is a pair $$(\mathcal{V}, T)$$: a finite vocabulary of byte strings and a tokenization function that maps any byte sequence to tokens in that vocabulary. Given a tokenizer embedding $$e$$, the INT reconstructs both parts, $$F_\theta(e) \approx \mathcal{V}$$ and $$G_\theta(e) \approx T$$, from output heads on a small backbone neural network.<d-footnote>One of the fun parts of this project was designing this network, since its recurrent state has to be extremely compact for branching BFS reconstruction to be fast enough (a Transformer KV cache would bottleneck on state copies). We therefore use a GRU projected down into a tiny 64-dimensional state, paired with SwiGLU MLPs and shared per-layer embeddings (Appendix D.1 in the paper).</d-footnote>

We treat the vocabulary as a [prefix trie](https://en.wikipedia.org/wiki/Trie), which is a tree where, starting from the root, every node we traverse represents adding one byte to a token. We also keep track of one bit of extra state per node which tells us whether the prefix up until this point makes up a complete token in our vocabulary. We train the INT backbone (conditioned on $$e$$) with two classification heads that predict, for the current prefix, whether it is a complete token and which next bytes extend it. This allows us to reconstruct the vocabulary $$F_\theta(e)$$ by breadth-first search (BFS), starting from the root and following the neural-network-predicted decisions. You can watch the BFS and interpolate between the vocabulary of GPT-2 and XLM-R below.

<div class="ints-bfs l-page" data-src="/assets/json/ints/reconstruct/"></div>

For the tokenization function $$G_\theta(e)$$, we introduce a new formulation we call **Uni-context-gram**, building on Unigram. Unigram stores a scalar score $$s(t)$$ for every token and picks the segmentation whose token scores add up highest. Uni-context-gram keeps this additive form, but scores a candidate token $$t$$ starting at byte position $$j$$ as $$s(t, e) + k_1(t, e)^\top k_2(x_{<j}, e)$$: a scalar score (like Unigram) *plus* a bilinear term between a *feature vector* for $$t$$ and a *context vector* for the preceding bytes $$x_{<j}$$. This extra term allows adapting the token score based on preceding context, which Unigram cannot do, making Uni-context-gram expressive enough to represent essentially arbitrary subword tokenizers (including, most importantly, BPE tokenizers).<d-footnote>Consider for example a tiny BPE tokenizer with vocabulary {<code>a</code>, <code>b</code>, <code>aa</code>, <code>ba</code>} that merges (<code>a</code>, <code>a</code>) before (<code>b</code>, <code>a</code>), so <code>ba</code> maps to (<code>ba</code>) while <code>baaa</code> maps to (<code>b</code>, <code>aa</code>, <code>a</code>). Unigram would need <em>s</em>(<code>ba</code>) &gt; <em>s</em>(<code>b</code>) + <em>s</em>(<code>a</code>) for <code>ba</code>, yet <em>s</em>(<code>b</code>) + <em>s</em>(<code>aa</code>) + <em>s</em>(<code>a</code>) &gt; <em>s</em>(<code>ba</code>) + <em>s</em>(<code>aa</code>) for <code>baaa</code>, which cancels to the exact opposite inequality. In the paper, we prove that with a large enough context dimension (<em>c</em> ≥ |<em>V</em>|), Uni-context-gram expresses <strong>exactly</strong> the class of <em>prefix-consistent</em> tokenization functions. That covers BPE, <a href="https://aclanthology.org/N19-1423/">WordPiece</a>, and Unigram under one unified model.</d-footnote>

Ideally, we want to compute and cache all three quantities ($$s$$, $$k_1$$, $$k_2$$) once during the vocabulary BFS so that tokenizing text afterwards does not need a neural network at all. For the scalar score $$s$$ and token feature vector $$k_1$$, this is straightforward: both depend only on the token itself, so extra heads on the INT backbone can predict them from the same representations already computed during BFS. The context vector $$k_2(x_{<j}, e)$$ is trickier since the preceding context $$x_{<j}$$ can have arbitrary length. To keep the set of possible contexts finite and cacheable, we approximate $$x_{<j}$$ by its longest suffix in the vocabulary. Although this loses some information, $$k_2$$ is now also indexed by vocabulary tokens and can be predicted by one more head during BFS and cached alongside $$s$$ and $$k_1$$. Tokenizing text after reconstruction then requires no neural network, only Viterbi decoding,<d-footnote>Standard Viterbi decoding can be used because <em>k</em><sub>2</sub>(<em>x</em><sub>&lt;<em>j</em></sub>, <em>e</em>) depends only on the input bytes preceding position <em>j</em> (not on how those bytes were segmented, as it would for example in a Bigram model).</d-footnote> as in Unigram! See below how Uni-context-gram scores give rise to text segmentations, and interpolate between the GPT-2 and XLM-R tokenization functions.

<div class="ints-ucg l-page" data-src="/assets/json/ints/reconstruct/"></div>

# How does End-to-End Training Work?

To obtain gradients for the tokenizer embedding $$e$$, we treat the tokenizer as a stochastic policy and train it with policy gradients through reinforcement learning.

At each step, we sample a batch of tokenizers from a Gaussian $$\mathcal{N}(\mu, \Sigma)$$ around the current tokenizer embedding, starting at the tokenizer $$\mu^{\text{ref}}$$ that the LLM was pretrained with. We run the LLM on the batch as each sampled tokenizer splits its texts into token sequences $$\tau$$, and score each sample by the log ratio of the LLM's loss under the original tokenizer to its loss under the sampled tokenizer on the same texts:<d-footnote>Because the baseline is evaluated on the exact same text and the loss is the total sequence NLL, the byte count cancels in the ratio, so no conversion to bits-per-byte is needed.</d-footnote>

$$
R(\tau, \mathcal{V}) = \log \frac{\mathcal{L}_{\text{LM}}(\tau^{\text{ref}}, \mathcal{V}^{\text{ref}})}{\mathcal{L}_{\text{LM}}(\tau, \mathcal{V})}.
$$

The mean and covariance $$(\mu, \Sigma)$$ are then updated with a natural policy gradient,<d-footnote>Specifically, <a href="https://dl.acm.org/doi/10.1145/1830483.1830557">xNES</a>; you can think of this as REINFORCE, where we can do a little better than usual since our policy is Gaussian.</d-footnote> while the LLM and the [embedding prediction hypernetwork](#embedding-prediction-hypernetwork) (which we'll discuss just below!) train by ordinary backpropagation on those same losses.

When we train INTs, we choose a tokenizer batch size $$B$$, and a text batch size $$b$$. Every training step, we then sample $$B$$ tokenizers through the current policy, and allocate $$\lfloor b / B \rfloor$$ texts to every tokenizer, computing the above reward for every tokenizer in the batch and updating the policy, as well as updating the LLM with backpropagation to minimise its next-token negative log-likelihood. Since we sample different texts for the different tokenizers, training is no less data efficient than conventional LLM fine-tuning. We only need one extra forward pass over the LLM to compute the baseline (reward under the original tokenizer) for every text; since we do not need the backward pass for the baseline (and the backward pass cost is roughly 2x the forward pass), training therefore costs around $$4/3$$ of conventional LLM fine-tuning (2 forward + 1 backward vs. 1 forward + 1 backward).

In general, making BFS edge/token decisions and segmentations stochastic (via a temperature $$\beta > 0$$) lets the policy gradient update the INT backbone weights $$\theta$$ alongside $$e$$, exploring the full tokenizer space. In practice, deterministic reconstruction ($$\beta \to 0$$) has lower variance, so for most experiments we keep $$\theta$$ fixed after pretraining and RL searches only the 64-dimensional embedding space.<d-footnote>Sampling is also an option; see Appendix J in the paper.</d-footnote> The coloured dots in the [results figure](#jointly-adapting-the-llm-and-the-tokenizer) are the sampled embeddings $$e_i$$ at each step, and the curve follows the current policy mean $$\mu$$, which we take as the final learned tokenizer after training.

## Embedding Prediction Hypernetwork

Changing the tokenizer every step creates an obvious problem, which you might have been wondering about already: every sampled tokenizer has its own vocabulary, so the LLM cannot keep a fixed lookup table of input and output embeddings. To solve this problem, we use an embedding prediction hypernetwork (EPHN) $$f_\phi$$ to predict an embedding for every token in the reconstructed vocabulary.

<div class="ints-hypernet l-page"></div>

This builds on my earlier work on EPHNs from [Zero-Shot Tokenizer Transfer (ZeTT)](https://arxiv.org/abs/2405.07883) and [Approximate Likelihood Matching (ALM)](https://arxiv.org/abs/2503.20083), where we used a small Transformer hypernetwork to predict new token embeddings from their decomposition under the original tokenizer. In our case, however, sampling multiple tokenizers at every step means we need to predict embeddings for every token of every sampled vocabulary, which makes a Transformer EPHN too slow. We therefore switch to a much lighter architecture built on [Hash Embeddings](https://proceedings.neurips.cc/paper_files/paper/2017/file/f0f6ba4b5e0000340312d33c212c3ae8-Paper.pdf): for any token $$t$$, it is split into pieces using the original tokenizer, anchored on the mean of those original embeddings, and adjusted with a learned correction based on hashed prefix n-grams of those pieces plus per-piece lookup tables.<d-footnote>Although hash embeddings were introduced a while ago, they have seen a recent resurgence for token n-gram embeddings (for example, via DeepSeek's <a href="https://aclanthology.org/2026.acl-long.226/">Engram</a> module and <a href="https://arxiv.org/abs/2601.21204">LongCat-Flash-Lite</a>). Our hash hypernetwork follows this trend.</d-footnote> After training, the hypernetwork can be run a final time to materialise the embedding table for the final vocabulary, and then discarded.

# Subsuming Tokenizer Transfer

So far, we only tested adapting the tokenizer end-to-end to make the LLM more capable on the target domain. But our RL reward can be any quantity! We can also use it to optimise both capabilities and efficiency (i.e., incentivise fewer tokens). This is where manual tokenizer transfer would often be used, where we (i) train a new subword tokenizer on a corpus of the target domain, (ii) heuristically initialise (or predict) an embedding table for the new vocabulary,<d-footnote>For example, mean initialisation, <a href="https://aclanthology.org/2022.naacl-main.293/">WECHSEL</a>, <a href="https://aclanthology.org/2023.emnlp-main.829/">FOCUS</a>, or hypernetworks such as <a href="https://arxiv.org/abs/2405.07883">ZeTT</a>.</d-footnote> and (iii) continue training the LLM to adapt to the new tokenizer. With an INT, all three steps collapse into a single end-to-end training run simply by adding a compression term to the reward (where $$\lvert \tau \rvert$$ is the sequence length in tokens):

$$
R'(\tau, \mathcal{V}) = \log \frac{\mathcal{L}_{\text{LM}}(\tau^{\text{ref}}, \mathcal{V}^{\text{ref}})}{\mathcal{L}_{\text{LM}}(\tau, \mathcal{V})} + \lambda \log \frac{|\tau^{\text{ref}}|}{|\tau|}.
$$

We tested this on Qwen3-1.7B for improving efficiency on Greek, Korean, Turkish, and Hebrew, comparing end-to-end INT training against manual transfer to a specifically trained BPE tokenizer for each language. Using the first ingredient from my [post on language model retrofitting](/retrofitting/) ([**self-distillation**](/retrofitting/#self-distillation)), both runs train the LLM (with LoRA) and hypernetwork via cross-tokenizer distillation from the original model with [Approximate Likelihood Matching (ALM)](https://arxiv.org/abs/2503.20083).

<div class="ints-transfer l-page" data-src="/assets/json/ints/transfer.json"></div>

End-to-end training with an INT more than halves tokens per byte on average at the same downstream accuracy<d-footnote>Mean accuracy across the Belebele, Global-MMLU, and INCLUDE benchmarks.</d-footnote> (49.7 vs. 49.4, compared to 51.2 for the original model), coming close to purpose-trained BPE tokenizers without ever running a separate tokenizer-training step.

On the right-hand panel, we see what happens if we swap Qwen3's original tokenizer *back in* after training. Manual transfer replaces the tokenizer all at once and loses 8 points on average (up to 15 points on Greek) when switched back. With an INT, training starts at Qwen3's tokenizer and moves away gradually, so the LLM sees many intermediate tokenizations along the way. This appears to make the procedure substantially less destructive, so the model retains almost all of its accuracy under the original tokenizer (this is an instance of [*architecture-space graduality*](/retrofitting/#architecture-space-graduality)).

# Conclusion

With INTs, we aimed to expand our collective horizons on subword tokenizers: they don't have to be completely detached from the LLM; we can make them a neural module, and we can even train them end-to-end. I'm very excited to see more research in this direction, mapping out the space between subword LLMs, INT LLMs, and LTLMs. We share some ideas in the paper on improving INTs further which could be a good starting point. Our code, trained INTs, and paper with full details are public!

This is joint work with Clara Meister, Omer Goldman, Anna Korhonen, and Edoardo M. Ponti.

[Paper] · [Code] · [Models]

### Acknowledgments

Thanks to Hannah Sterz for feedback on the blog post draft, and to Monica Sekoyan and Philip Whittington for feedback on the paper draft. This research was generously supported by Cloud TPUs from Google's TPU Research Cloud (TRC).

<script src="/assets/js/ints/pipeline.js"></script>
<script src="/assets/js/ints/trajectory.js"></script>
<script src="/assets/js/ints/space.js"></script>
<script src="/assets/js/ints/reconstruct.js"></script>
<script src="/assets/js/ints/hypernet.js"></script>
<script src="/assets/js/ints/transfer.js"></script>
