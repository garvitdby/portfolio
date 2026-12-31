---
title: 'How I Built CryptoCop: A Crypto Risk Score That Shows Its Evidence'
date: '2026-12-29'
summary: 'I created CryptoCop to score crypto wallets from public data. The situation, the task, what I built, and what the tests showed.'
thumbnail: './cryptocop-risk-score.png'
thumbnailAlt: 'A wallet linked to a mixer and to a fast-forwarding pattern, next to a score of 50 made of two findings, 45 and 10.'
---

I created [CryptoCop](https://cryptocop.garvitdubey.me), a free tool that checks a crypto wallet and explains every point of its risk score. This is the story in four parts: the situation, the task, the action and the result.

## Situation

Most blockchains are public. Anyone can look up a wallet and read its transfers. Working out what those transfers mean is harder. An address does not say who owns it, and the money may have crossed several chains on the way.

Risk tools answer with a number. If a wallet scores 72, the next question is why. Without an answer, an investigator cannot check the number, challenge it or put it in a report.

## Task

I set myself one rule: **every point of the score must name its reason and, where one exists, the transaction or path behind it.**

Three more goals followed from it:

- **Cover many chains.** Money moves between them, so one chain is not enough.
- **Keep any AI text honest.** A summary may only repeat what the engine found.
- **Run for free.** No paid server and no paid data.

## Action

### One format for 11 chains

CryptoCop scans 11 chains, including Ethereum, Bitcoin, Solana and TRON. Each one describes a transfer differently. Ethereum moves a balance from one account to another. Bitcoin spends old outputs and creates new ones, so one transaction can have many inputs. A Solana transaction can involve many accounts and instructions.

An adapter for each data source converts its records into one shared format: sender, receiver, amount, asset, time and transaction hash. Every later step works on that format.

Two kinds of record are kept out of the score:

- **Unverified tokens.** Anyone can create a token and make it appear in a stranger's history. Only native coins and an allowlist of known tokens count.
- **Zero-value token transfers.** Address-poisoning scams use these to fake a link between two wallets.

Without this filter, a stranger could raise your score by sending you junk.

### Labels that give transfers meaning

A transfer matters more when we know who is on the other side. CryptoCop checks addresses against about 9,000 labels. They include 1,065 addresses from the US Treasury's OFAC sanctions list, 657 exchange wallets from eth-labels, and public phishing and exploit lists. Each label keeps its source and the date it was retrieved.

Some links have to be inferred:

- **Shared spending.** When a Bitcoin transaction spends from several addresses at once, they probably have the same owner (Meiklejohn et al., 2013).
- **Deposit addresses.** Exchanges often give each customer an address that forwards funds to the exchange. Finding one shows where the money went and who else used it (Victor, 2020).
- **Peel chains.** A large sum moves through a series of fresh addresses, with a small payment leaving at each step.

These are strong hints, not proof. Some privacy tools combine inputs from different people on purpose, which breaks the first rule.

### A score that adds up in the open

Each type of finding has a fixed weight.

| Finding | Weight |
|---|---|
| The wallet itself is sanctioned | 100 |
| Direct transfers with a sanctioned address | 75 |
| Direct transfers with a scam or hack address | 55 |
| Direct transfers with a mixer | 45 |
| Sanctioned address two hops away | 35 |
| Most incoming funds forwarded within 24 hours | 10 |

Weights are combined rather than added. Each finding removes a share of the remaining distance to 100:

```text
score = 100 × (1 − (1 − w1) × (1 − w2) × ...)
```

Take a wallet that used a mixer (0.45) and quickly forwards its funds (0.10). The formula gives 100 × (1 − 0.55 × 0.90) = 50.5, and CryptoCop shows 50. Each type of finding counts once, at its strongest, so fifty transfers with the same mixer do not push a wallet to 100.

Behaviour needs extra care. An exchange receives from many people and pays out quickly, which can look like laundering. For known services, these patterns are reported but not scored. If an unlabelled wallet scores on behaviour alone, the report says so.

These weights are judgement calls, written with an AI coding assistant. They were not learned from data, and the score is not the probability of a crime. I later lowered one of them after a test, described in the result.

### Testing a neural network before trusting one

Transactions form a graph, so a graph neural network looks like a natural fit. I tested the idea on the Elliptic dataset (Weber et al., 2019), which has about 204,000 Bitcoin transactions, some labelled licit or illicit. The models trained on the earlier time steps and were tested on the later ones.

| Model | Precision | Recall | F1 (illicit) |
|---|---|---|---|
| Logistic Regression | 0.292 | 0.652 | 0.404 |
| Graph Convolutional Network (GCN) | 0.733 | 0.491 | 0.588 |
| Random Forest | 0.893 | 0.725 | **0.800** |
| Random Forest + GCN embeddings | 0.879 | 0.719 | 0.791 |

Random Forest won clearly, as it did in the original paper. Adding what the GCN had learned did not help in my run, while the paper found a small gain. These results come from a single run with one random seed.

The more useful result came later in the timeline. After a dark market shut down at step 43, Random Forest's F1 fell to 0.027 and the GCN's to 0.008. The original paper reports the same kind of collapse. The models had learned how crime looked before the shutdown, and then it changed.

Elliptic's features are also anonymised, so a model trained on them cannot score a real wallet. The live score therefore uses rules that can be read and checked.

### An AI summary that gets checked

CryptoCop can also write a short summary with a language model. The model sees only the computed findings, never the raw chain data. Code then checks the text. If it contains an address, a number or a score that is not in the findings, it is rejected and the model gets one more try. If that fails too, no summary is shown.

The check has a limit. It catches a made-up number, but not a misleading sentence built from correct ones. The findings stay on the page so the reader can compare.

### No server to pay for

The engine began in Python. To avoid paying for a server, I ported it to JavaScript so it runs in the visitor's browser. A small Cloudflare Worker hides the API keys, limits requests and caches responses for a short time.

Two versions of the same logic can drift apart. A shared set of 51 test cases runs through both, and the results have to match.

## Result

CryptoCop is [live](https://cryptocop.garvitdubey.me). It scans 11 chains, gives a reason for every point and runs on a free plan.

To see how well the rules work, I ran a small test on Ethereum with each wallet's own label hidden.

The first run showed a problem. Fast forwarding had a weight of 25, enough for a Medium score by itself, and 21 of 40 random wallets scored Medium or above. The rule matched 19 of those 40, and only 43 of 113 sanctioned, hack and scam wallets. Many ordinary wallets forward funds quickly too.

I lowered the weight to 10. Because I picked that number on the first sample, I checked it on a second one with no wallets in common. These are the results with the new weight:

| Wallets | High (50+) | Medium or above (20+) |
|---|---|---|
| First sample, 113 sanctioned, hack and scam | 42 | 50 |
| First sample, 40 random | 1 | 4 |
| Second sample, 110 sanctioned, hack and scam | 49 | 52 |
| Second sample, 39 random | 0 | 4 |

In the second sample, the old weight would have put 24 of the 39 random wallets at Medium or above. The change has a cost. Some risky wallets dropped from Medium to Low: 24 in the first sample and 17 in the second. The number of High scores stayed the same.

The score also leans on its labels. When I hid every other label of the same entity too, only 14 of the 113 and 15 of the 110 still scored High. The test covered one chain and up to 1,000 records per source, without the bridge and deposit checks, and the random wallets were unlabelled rather than proven clean.

### What it cannot tell you

- **A low score is not a clean bill of health.** It means little or nothing was found in the history that was scanned, using the labels available.
- **Some trails end.** Monero hides the sender, receiver and amount, so CryptoCop checks only the address itself.
- **History can be partial.** Free data sources have limits, and the report says when they apply.
- **An address is not a person.** Linking the two usually takes an exchange's records and a legal request.

CryptoCop is a place to start an investigation. Its job is to show the evidence clearly enough for someone else to check it.

## References

1. Weber, M., et al. (2019). [Anti-Money Laundering in Bitcoin: Experimenting with Graph Convolutional Networks for Financial Forensics](https://arxiv.org/abs/1908.02591). KDD 2019 Workshop on Anomaly Detection in Finance.
2. Meiklejohn, S., et al. (2013). [A Fistful of Bitcoins: Characterizing Payments Among Men with No Names](https://doi.org/10.1145/2504730.2504747). IMC 2013.
3. Victor, F. (2020). [Address Clustering Heuristics for Ethereum](https://doi.org/10.1007/978-3-030-51280-4_33). Financial Cryptography and Data Security 2020.
