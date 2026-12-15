---
layout: distill
title: Implicit Neural Tokenizers
description: Neural Surrogates for Subword Tokenizers
giscus_comments: false
date: 2026-12-14
image: ""

toc:
  - name: How Could We Train a Subword Tokenizer End-to-End?
  - name: Representing a Tokenizer
    subsections:
      - name: Vocabulary
      - name: Tokenization Function
  - name: The Tokenizer Space
  - name: Embedding Prediction Hypernetwork
    subsections:
      - name: Putting It All Together
  - name: Results
    subsections:
      - name: Task Specialization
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

Frontier LLMs still use a subword tokenizer (often a variant of [BPE](https://aclanthology.org/P16-1162/) or [Unigram](https://aclanthology.org/P18-1007/)) to convert text into tokens. The subword tokenizer — being an external, non-neural component — is typically created once ahead of LLM pretraining and then kept unchanged. The tokenizer design tradeoffs are therefore chosen for pretraining (usually on general English text), optimising for maximal efficiency of this stage. This comes at the expense of other domains and languages, and can even generally come at the expense of inference!<d-footnote>Pretraining optimises for training FLOPs on a broad web mix, whereas inference is often memory-bandwidth-bound and sensitive to sequence length (KV cache, decode steps) as well as output-head size. A vocabulary tuned for pretraining compute is not necessarily optimal for serving latency or downstream test-time workloads like coding and reasoning.</d-footnote> This rigidity of subword tokenizers has motivated a whole line of work on manually adapting the tokenizer later to achieve a set of tradeoffs better suited to the use case the LLM is deployed for.<d-footnote>Methods for tokenizer transfer, e.g. <a href="https://aclanthology.org/2022.naacl-main.293/">WECHSEL</a>, <a href="https://aclanthology.org/2023.emnlp-main.829/">FOCUS</a>, and <a href="https://arxiv.org/abs/2405.07883">ZeTT</a>.</d-footnote> 

We just released **Implicit Neural Tokenizers (INTs)** ([paper], [code], [models]) to make the subword tokenizer an end-to-end trainable neural module instead. This makes the full LLM + tokenizer system trainable end-to-end from raw data. For example, INTs allow dropping in a trainable neural module (a so-called *neural surrogate*) as a replacement to any existing pretrained LLM's tokenizer, train them jointly, and convert the result back into an ordinary subword tokenizer for serving. For example, here is Llama-3.2-1B learning its own tokenizer on code completion:

<div class="ints-teaser l-page" data-src="/assets/json/ints/trajectory/"></div>

How do we make an external subword tokenizer trainable without changing the Transformer backbone? Below is the high-level picture: instead of applying the subword tokenizer as an external preprocessing step outside of the training loop, we want to close the loop and train it with reinforcement learning (RL) alongside the LLM.

<div class="ints-pipeline l-page" data-sketch="1"></div>

We'll start from what we need for end-to-end training to work in general, then build each part we need to make it work: representing the tokenizer neurally, structuring a space of tokenizers for RL to search, and making the new tokenizers compatible with the LLM. We'll then look at results across tasks and languages. Although we experiment with adapting existing language models and their tokenizers, INTs could even be used to train a tokenizer and a language model together from scratch!

# How Could We Train a Subword Tokenizer End-to-End?

Let's get the notation out of the way first: a subword tokenizer consists of a vocabulary $$\mathcal{V}$$ (a set of tokens) and a way to segment text into a sequence of these tokens; we call this the *tokenization function* $$T$$, and the resulting token sequences $$\tau$$.

Why hasn't learning a subword tokenizer end-to-end already been done? The key problem is the discreteness of the tokenizer: an item is either in the vocabulary $$\mathcal{V}$$, or it isn't, and a token either occurs at some index in $$\tau$$, or does not occur there. This makes it hard to obtain gradient signal: the tokenization step is not differentiable, so we can't just backpropagate.

When we can't obtain gradients via backpropagation, a standard alternative is reinforcement learning via *policy gradients*: treat the tokenizer as a stochastic policy, sample discrete tokenizers from it, evaluate how well the LLM does under each sampled tokenizer, and reinforce the tokenizers that achieve lower loss. Specifically, at each training step, we can sample $$B$$ tokenizers and $$b$$ texts for each tokenizer, split the texts assigned to each respective tokenizer into token sequences $$\tau$$, and score the samples by the log ratio of the LLM's loss under the original tokenizer to its loss under the sampled tokenizer on the same texts:<d-footnote>The LLM's loss under the original tokenizer acts as a <em>baseline</em> here; because the baseline is evaluated on the exact same text and the loss is the total sequence NLL, the byte count cancels in the ratio, so no conversion to bits-per-byte is needed. For training from scratch, we could use a different baseline, such as a small auxiliary byte-level model as in <a href="https://openreview.net/forum?id=0rXBwsTWDB">Dauncey et al.</a>'s work.</d-footnote>

$$
R(\tau, \mathcal{V}) = \log \frac{\mathcal{L}_{\text{LM}}(\tau^{\text{ref}}, \mathcal{V}^{\text{ref}})}{\mathcal{L}_{\text{LM}}(\tau, \mathcal{V})}.
$$

Every training step, we could then update the tokenizer policy to improve on this reward, as well as update the LLM with backpropagation to minimise its loss. If we sample different texts for the different tokenizers, training is no less data efficient than conventional LLM fine-tuning. We only need one extra forward pass over the LLM to compute the baseline (reward under the original tokenizer) for every text; since we do not need the backward pass for the baseline (and the backward pass cost is roughly 2x the forward pass), training therefore costs around $$4/3$$ of conventional LLM fine-tuning (2 forward + 1 backward vs. 1 forward + 1 backward).

This gives us an end-to-end training loop without too much complexity. But we glossed over a critical detail! We can't only not obtain gradients through backpropagation for subword tokenizers, we can't even obtain policy gradients: policy gradients require us to be able to define a probability distribution over tokenizers which we can sample tokenizers from and where we can compute the likelihood of any sampled tokenizer. This is so that we can increase the likelihood of good tokenizers (those achieving high rewards), and decrease the likelihood of bad tokenizers (those achieving low rewards). Fixed vocabulary lists do not allow us to do this, and although some tokenization functions (like Unigram) define a probability distribution over segmentations, others (like BPE, which is currently very popular) do not.

We'll start by exploring how we can define probability distributions with tractable likelihoods over tokenizers by making them neural networks. We'll then discuss how we narrow the search space to make RL effective, and how we can make the learned tokenizers compatible with any off-the-shelf LLM. Let's open up the tokenizer and build each piece one by one.

# Representing a Tokenizer

Recall that a subword tokenizer is a pair $$(\mathcal{V}, T)$$: a finite vocabulary $$\mathcal{V}$$ of strings (which we'll view as [UTF-8](https://en.wikipedia.org/wiki/UTF-8) byte sequences) and a tokenization function $$T$$ that maps any text (also a UTF-8 byte sequence) to tokens in our vocabulary. We'll come up with a neural network architecture that allows us to assign likelihoods to every vocabulary and tokenization function based on some learned parameters (the neural network weights). This neural network is what we call an *Implicit Neural Tokenizer (INT)*. We can then adjust the INT parameters to improve the tokenizer. 

## Vocabulary

To represent the vocabulary, we treat it as a [prefix trie](https://en.wikipedia.org/wiki/Trie), which is a tree where, starting from the root, every node we traverse represents adding one byte to a token. We also keep track of one bit of extra state per node which tells us whether the prefix up until this point makes up a complete token in our vocabulary. We then train a small neural network over bytes<d-footnote>One of the fun parts of this project was designing this network, since its recurrent state has to be extremely compact for branching BFS reconstruction to be fast enough (a Transformer KV cache would bottleneck on state copies). We therefore use a GRU projected down into a tiny 64-dimensional state, paired with SwiGLU MLPs and shared per-layer embeddings (Appendix D.1 in the paper).</d-footnote> to predict, for every byte prefix, whether it is a complete token and which next bytes extend it. This allows us to reconstruct the vocabulary by breadth-first search (BFS), starting from the root and following the neural-network-predicted decisions. Because every trie decision is predicted as a probability, we now have a neural (and, if we sample the decisions based on their probability, probabilistic) representation of a discrete vocabulary. You can watch the BFS reconstruct GPT-2's vocabulary below.

<div class="ints-bfs l-page" data-no-interp="1" data-no-refs="1" data-src="/assets/json/ints/reconstruct/"></div>

## Tokenization Function

For the tokenization function, we introduce a new formulation we call **Uni-context-gram**, building on Unigram. Unigram stores a scalar score $$s(t)$$ for every token and picks the segmentation whose token scores add up highest. If token $$t$$ is a candidate at position $$j$$ of the text $$x$$, its score is

$$
\psi_{\text{Unigram}}(t, j | x) = s(t)
$$

And we can choose the segmentation

$$
T(x) = \arg\max_{\tau \in \mathcal{S}_{\mathcal{V}}(x)} \sum_{(t, j) \in \tau} \psi(t, j \mid x),
$$

where $$\mathcal{S}_{\mathcal{V}}(x)$$ is the set of valid segmentations of $$x$$ into tokens from $$\mathcal{V}$$ (and replacing $$\arg\max$$ with a softmax over segmentation scores gives a probability distribution we can sample from with tractable likelihoods).

Uni-context-gram keeps this additive form, but adds two extra components: a *feature vector* $$k_1(t)$$ that contains a $$c$$-dimensional representation of the token (where $$c$$ is a hyperparameter; we use $$c = 8$$ in practice), and a $$c$$-dimensional *context vector* $$k_2(x_{<j})$$ that encodes the text preceding the candidate token span. The token score is then

$$
\psi_{\text{Uni-context-gram}}(t, j | x) = s(t) + k_1(t)^\top k_2(x_{<j})
$$

The extra term allows adapting the token score based on preceding context, which Unigram cannot do, making Uni-context-gram expressive enough to represent essentially arbitrary subword tokenizers (including, most importantly, BPE tokenizers).<d-footnote>Consider for example a tiny BPE tokenizer with vocabulary {<code>a</code>, <code>b</code>, <code>aa</code>, <code>ba</code>} that merges (<code>a</code>, <code>a</code>) before (<code>b</code>, <code>a</code>), so <code>ba</code> maps to (<code>ba</code>) while <code>baaa</code> maps to (<code>b</code>, <code>aa</code>, <code>a</code>). Unigram would need <em>s</em>(<code>ba</code>) &gt; <em>s</em>(<code>b</code>) + <em>s</em>(<code>a</code>) for <code>ba</code>, yet <em>s</em>(<code>b</code>) + <em>s</em>(<code>aa</code>) + <em>s</em>(<code>a</code>) &gt; <em>s</em>(<code>ba</code>) + <em>s</em>(<code>aa</code>) for <code>baaa</code>, which cancels to the exact opposite inequality. In the paper, we prove that with a large enough context dimension (<em>c</em> ≥ |<em>V</em>|), Uni-context-gram expresses <strong>exactly</strong> the class of <em>prefix-consistent</em> tokenization functions. That covers BPE, <a href="https://aclanthology.org/N19-1423/">WordPiece</a>, and Unigram under one unified model.</d-footnote>

Ideally, we want to compute and cache all three quantities ($$s$$, $$k_1$$, $$k_2$$) once during the vocabulary BFS so that tokenizing text afterwards does not need a neural network at all. For the scalar score $$s$$ and token feature vector $$k_1$$, this is straightforward: both depend only on the token itself, so extra heads on the INT backbone (the same one we use for the vocabulary reconstruction!) can predict them from the same representations already computed during the vocabulary BFS. The context vector $$k_2(x_{<j})$$ is trickier since the preceding context $$x_{<j}$$ can have arbitrary length. To keep the set of possible contexts finite and cacheable, we approximate $$x_{<j}$$ by its longest suffix in the vocabulary. Although this loses some information, $$k_2$$ is now also indexed by vocabulary tokens and can be predicted by one more head during BFS and cached alongside $$s$$ and $$k_1$$. Tokenizing text after reconstruction then requires no neural network, only Viterbi decoding,<d-footnote>Standard Viterbi decoding can be used because <em>k</em><sub>2</sub>(<em>x</em><sub>&lt;<em>j</em></sub>) depends only on the input bytes preceding position <em>j</em> (not on how those bytes were segmented, as it would for example in a Bigram model).</d-footnote> as in Unigram! See below how Uni-context-gram scores give rise to text segmentations.

<div class="ints-ucg l-page" data-no-interp="1" data-no-refs="1" data-src="/assets/json/ints/reconstruct/"></div>

# The Tokenizer Space

We now have a neural parameterization of both the vocabulary and the tokenization function of a subword tokenizer. This lets us compute likelihoods and sample vocabularies and tokenization functions. So are we done? Not quite! If you're familiar with RL, you won't be surprised to hear that we run into the feared *credit assignment problem*: for any training example, we just get a single reward that tells us how good our sampled vocabulary and tokenization function were. Knowing which of the thousands to hundreds of thousands of involved sampling decisions (resulting strings in the vocabulary, and tokens in the sampled segmentation) was responsible is very hard! We have the same kind of problem when we train language models with RL (like [RLHF](https://arxiv.org/abs/2203.02155) or [RLVR](https://arxiv.org/abs/2411.15124)). However, in the LLM case, we have an extremely strong prior over language (our pretrained language model!). This prior narrows the search space enough for RL to work extremely well, despite sparse credit assignment, since almost all probability mass is already concentrated on sensible responses; RL only has to pick out which plausible trajectories work better, rather than discover language from scratch.

We therefore build a *prior over tokenizers* to also make RL with sparse rewards effective here. We train a single neural network with the parameters $$\theta$$ to emulate 1,000 existing subword tokenizers from the Hugging Face Hub. Each tokenizer gets a 64-dimensional embedding $$e$$, and the model is tasked with jointly learning $$e$$ and $$\theta$$ to best reconstruct every one of the 1,000 tokenizers. The resulting embedding space gives us a strong prior over useful tokenizers, and thereby vastly narrows the search space: if we define some probabilistic policy (e.g., a Gaussian) over the embedding space of a trained INT, it will assign much higher likelihoods to realistic tokenizers like the ones it has seen in its training data than to ones with, say, arbitrary nonsensical collections of strings for the vocabulary. You can look at the tokenizer embedding space that our 1,000 reference tokenizers give rise to below.

<div class="ints-space l-page" data-no-refs="1" data-src="/assets/json/ints/space.json"></div>

In our trained INT, each of the 1,000 reference embeddings closely reproduces its original tokenizer.<d-footnote>See Appendix B in the paper for details.</d-footnote> We find that in practice, even though there is no explicit term to encourage this, the tokenizer embedding space allows smooth **interpolation** between vocabularies rather than jumping discretely as well as **generalisation** to new tokenizers.<d-footnote>See Appendix I in the paper for details.</d-footnote>

# Embedding Prediction Hypernetwork

We are now very close to being able to do effective RL over tokenizers, however, changing the tokenizer every step creates one problem you might have been wondering about: every sampled tokenizer has its own vocabulary, so we cannot keep a fixed lookup table of input and output embeddings as we usually do, since then we would not be able to assign any embeddings to tokens which were unseen by the original LLM. To solve this problem, we use an embedding prediction hypernetwork (EPHN) $$f_\phi$$ to predict an embedding for every token in the reconstructed vocabulary.

<div class="ints-hypernet l-page" data-no-refs="1"></div>

This builds on my earlier work on EPHNs from [Zero-Shot Tokenizer Transfer (ZeTT)](https://arxiv.org/abs/2405.07883) and [Approximate Likelihood Matching (ALM)](https://arxiv.org/abs/2503.20083), where we used a small Transformer hypernetwork to predict new token embeddings from their decomposition under the original tokenizer. In our case, however, sampling multiple tokenizers at every step means we need to predict embeddings for every token of every sampled vocabulary, which makes a Transformer EPHN too slow. We therefore switch to a much lighter architecture built on [Hash Embeddings](https://proceedings.neurips.cc/paper_files/paper/2017/file/f0f6ba4b5e0000340312d33c212c3ae8-Paper.pdf): for any token $$t$$, it is split into pieces using the original tokenizer, anchored on the mean of those original embeddings, and adjusted with a learned correction based on hashed prefix n-grams of those pieces plus per-piece lookup tables.<d-footnote>Although hash embeddings were introduced a while ago, they have seen a recent resurgence for token n-gram embeddings (for example, via DeepSeek's <a href="https://aclanthology.org/2026.acl-long.226/">Engram</a> module and <a href="https://arxiv.org/abs/2601.21204">LongCat-Flash-Lite</a>). Our hash hypernetwork follows this trend.</d-footnote> After training, the hypernetwork can be run a final time to materialise the embedding table for the final vocabulary, and then discarded.

## Putting It All Together

We can now finally do effective RL over tokenizers: at each step, we sample a batch of tokenizer embeddings from a Gaussian $$\mathcal{N}(\mu, \Sigma)$$ around the current tokenizer embedding, starting at the point $$\mu^{\text{ref}}$$ corresponding to the tokenizer the LLM used for pretraining.<d-footnote>Both Llama-3.2 and Qwen3 are among the 1,000 reference tokenizers.</d-footnote> The mean and covariance $$(\mu, \Sigma)$$ are then updated with a natural policy gradient,<d-footnote>Specifically, <a href="https://dl.acm.org/doi/10.1145/1830483.1830557">xNES</a>; you can think of this as REINFORCE, where we can do a little better than usual since our policy is Gaussian.</d-footnote> while the LLM and the embedding prediction hypernetwork train by ordinary backpropagation on those same losses. In practice, deterministically reconstructing the vocabulary and the tokenization function has lower variance than sampling them, so for most experiments we only search the 64-dimensional tokenizer embedding space with RL, instead of searching the full joint embedding + vocabulary + tokenization function space.<d-footnote>The full joint optimization with policy gradients is also an option; see Appendix J in the paper.</d-footnote>

Below is the complete INT LLM pipeline alongside its training loop. Toggle between a standard Subword LLM and an INT LLM and hover any box or line of code to see how the pieces fit together. Once training finishes, we take the mode of the final policy, materialise its vocabulary, Uni-context-gram parameters, and embedding table one last time, and discard the neural surrogate and hypernetwork.

<div class="ints-pipeline l-page" data-link-space="#the-tokenizer-space" data-link-vocab="#vocabulary" data-link-tok="#tokenization-function" data-link-emb="#embedding-prediction-hypernetwork" data-link-rl="#how-could-we-train-a-subword-tokenizer-end-to-end"></div>

# Results

## Task Specialization

For pretraining, the LLM's original subword tokenizer is probably already not a bad choice, since this is what it is primarily designed for.<d-footnote>At least as far as static subword tokenizers go, which INTs also are. Dynamic tokenization, as in Latent Tokenization Language Models (discussed below), may still have headroom.</d-footnote> Making the tokenizer trainable is therefore most immediately useful when adapting a pretrained LLM to a specific use case. This is the setting we experiment in first: we let the tokenizer of Llama-3.2-1B and Qwen3-1.7B adapt together with the LLM on four tasks where we expect tokenization to make a difference:

- **Character understanding** ([CUTE](https://aclanthology.org/2024.emnlp-main.177/)): spelling and character manipulation inside words, where subword tokens hide individual letters, such as in the famous 'how many r's are there in "strawberry"?'.
- **Maths** ([GSM-Hard](https://arxiv.org/abs/2211.10435)): arithmetic, where individual digits are important.
- **Long context** ([OOLONG](https://openreview.net/forum?id=HmhG2Hl8G8) with noise): answering questions over long English documents interleaved with distractor text to test whether the tokenizer compresses the irrelevant distractor information without explicit pressure to do so.
- **Code** ([HumanEval-FIM](https://arxiv.org/abs/2207.14255)): fill-in-the-middle Python completion where cutting at an arbitrary character often lands inside a token, triggering the [Prompt Boundary Problem](https://openreview.net/forum?id=zGej22CBnS).

In every setting, we compare conventional fine-tuning for 2,000 steps with the model's original tokenizer fixed<d-footnote>For fairness, the fixed-tokenizer baseline also uses the embedding prediction hypernetwork rather than static embeddings; in practice, this generally performs better than static embeddings.</d-footnote> against replacing it with an INT initialised at the same tokenizer and then trained jointly with the LLM. See below how the INT embedding moves through the embedding space (coloured dots are the sampled embeddings $$e_i$$ at each step, and the curve follows the policy mean $$\mu$$), and how its vocabulary size, compression rate, and task score change over time.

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

## Subsuming Tokenizer Transfer

So far, we only tested adapting the tokenizer end-to-end to make the LLM more capable on the target domain. But our RL reward can be any quantity! We can also use it to optimise both capabilities and efficiency (i.e., incentivise fewer tokens). This is where manual tokenizer transfer would often be used, where we (i) train a new subword tokenizer on a corpus of the target domain, (ii) heuristically initialise (or predict) an embedding table for the new vocabulary,<d-footnote>For example, mean initialisation, <a href="https://aclanthology.org/2022.naacl-main.293/">WECHSEL</a>, <a href="https://aclanthology.org/2023.emnlp-main.829/">FOCUS</a>, or hypernetworks such as <a href="https://arxiv.org/abs/2405.07883">ZeTT</a>.</d-footnote> and (iii) continue training the LLM to adapt to the new tokenizer. With an INT, all three steps collapse into a single end-to-end training run simply by adding a compression term to the reward (where $$\lvert \tau \rvert$$ is the sequence length in tokens):

$$
R'(\tau, \mathcal{V}) = \log \frac{\mathcal{L}_{\text{LM}}(\tau^{\text{ref}}, \mathcal{V}^{\text{ref}})}{\mathcal{L}_{\text{LM}}(\tau, \mathcal{V})} + \lambda \log \frac{|\tau^{\text{ref}}|}{|\tau|}.
$$

We tested this on Qwen3-1.7B for improving efficiency on Greek, Korean, Turkish, and Hebrew, comparing end-to-end INT training against manual transfer to a specifically trained BPE tokenizer for each language. Using the first ingredient from my [post on language model retrofitting](/retrofitting/) ([**self-distillation**](/retrofitting/#self-distillation)), both runs train the LLM (with LoRA) and hypernetwork via cross-tokenizer distillation from the original model with [Approximate Likelihood Matching (ALM)](https://arxiv.org/abs/2503.20083).

<div class="ints-transfer l-page" data-src="/assets/json/ints/transfer.json"></div>

End-to-end training with an INT more than halves tokens per byte on average at the same downstream accuracy<d-footnote>Mean accuracy across the Belebele, Global-MMLU, and INCLUDE benchmarks.</d-footnote> (49.7 vs. 49.4, compared to 51.2 for the original model), coming close to purpose-trained BPE tokenizers without ever running a separate tokenizer-training step.

On the right-hand panel, we see what happens if we swap Qwen3's original tokenizer *back in* after training. Manual transfer replaces the tokenizer all at once and loses 8 points on average (up to 15 points on Greek) when switched back. With an INT, training starts at Qwen3's tokenizer and moves away gradually, so the LLM sees many intermediate tokenizations along the way. This appears to make the procedure substantially less destructive, so the model retains almost all of its accuracy under the original tokenizer (this is an instance of [*architecture-space graduality*](/retrofitting/#architecture-space-graduality)).

# Conclusion

With INTs, we aimed to expand our collective horizons on subword tokenizers: they don't have to be completely detached from the LLM; we can make them a neural module, and we can even train them end-to-end! 

INTs share a goal with **Latent Tokenization Language Models (LTLMs)** such as [DTP](https://aclanthology.org/2023.acl-long.353/), [BLT](https://aclanthology.org/2025.acl-long.453/), [H-Net](https://openreview.net/forum?id=ZbfLR9NbNF), and [Bolmo](https://arxiv.org/abs/2512.15586). LTLMs also aim to remove the external subword tokenizer module and ideally<d-footnote>Not every LTLM architecture allows end-to-end training, but DTP, H-Net, and <a href="https://openreview.net/forum?id=0rXBwsTWDB">Dauncey et al.</a>'s method do.</d-footnote> make tokenization trainable end-to-end. They face the same discreteness problem, and obtain gradients through tricks such as stochastic reparametrisation (DTP), incorporating continuous boundary probabilities in the forward pass (H-Net), or reinforcement learning (<a href="https://openreview.net/forum?id=0rXBwsTWDB">Dauncey et al.</a>). In one respect, LTLMs have it easier: they only learn where to place boundaries (the tokenization function), not which segments form complete tokens (the vocabulary); under LTLMs, any segment is a valid token. However, through this decision, LTLMs convert the LLM backbone to a hierarchical model over bytes and latent tokens. In contrast, INTs enable end-to-end learnable tokenization without the hierarchical backbone. This is attractive primarily since the hierarchy inherent to LTLMs makes serving difficult,<d-footnote>Existing inference stacks are ill-equipped to serve LTLMs efficiently because of the <b>batching problem</b>: in the case of batches of size greater than one, we need to decide between either batching on the outer sequence (bytes), and having batches of variable size over latent tokens, or to batch on latent tokens and create variable-size batches over bytes; both are problematic. It is not clear whether there exist algorithms that could solve the batching problem of current LTLMs for today's hardware, or whether LTLMs still need changes to the architecture and/or inference hardware to serve them efficiently.</d-footnote> and keeping the subword LLM backbone maintains its proven effectiveness in capabilities and scalability.

I'm very excited to see more research mapping out the space between subword LLMs, INT LLMs, and LTLMs. We share some ideas in the paper on improving INTs further which could be a good starting point. Our code, trained INTs, and paper with full details are public.

This is joint work with Clara Meister, Omer Goldman, Anna Korhonen, and Edoardo M. Ponti.

[Paper] · [Code] · [Models]

### Acknowledgments

Thanks to Hannah Sterz for feedback on the blog post draft, and to Monica Sekoyan and Philip Whittington for feedback on the paper draft. This research was generously supported by Cloud TPUs from Google's TPU Research Cloud (TRC).

<script src="/assets/js/ints/teaser.js"></script>
<script src="/assets/js/ints/pipeline.js"></script>
<script src="/assets/js/ints/reconstruct.js"></script>
<script src="/assets/js/ints/space.js"></script>
<script src="/assets/js/ints/hypernet.js"></script>
<script src="/assets/js/ints/trajectory.js"></script>
<script src="/assets/js/ints/transfer.js"></script>
